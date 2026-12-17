import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const securitySource = await readFile(new URL("../functions/_shared/security.js", import.meta.url), "utf8");
const securityUrl = `data:text/javascript;base64,${Buffer.from(securitySource).toString("base64")}`;
const security = await import(securityUrl);
const { encryptPatientValue } = security;
const requestSource = await readFile(new URL("../functions/api/patient/requests.js", import.meta.url), "utf8");
const statusSource = await readFile(new URL("../functions/api/patient/requests/[id].js", import.meta.url), "utf8");
const managerSource = await readFile(new URL("../functions/api/manager/requests.js", import.meta.url), "utf8");
const loadRoute = async (source, importPath) => import(`data:text/javascript;base64,${Buffer.from(source.replace(`from "${importPath}"`, `from "${securityUrl}"`)).toString("base64")}`);
const patientRequests = await loadRoute(requestSource, "../../_shared/security.js");
const patientStatus = await loadRoute(statusSource, "../../../_shared/security.js");
const managerRequests = await loadRoute(managerSource, "../../_shared/security.js");

const encryptionKey = Buffer.alloc(32, 11).toString("base64");
const rateLimitKey = Buffer.alloc(32, 13).toString("base64");
const teamDomain = "qalam-api-test.cloudflareaccess.com";
const audience = "qalam-api-test-audience";
const accessEnv = {
  CF_ACCESS_TEAM_DOMAIN: teamDomain,
  CF_ACCESS_AUD: audience,
  CF_ACCESS_ALLOWED_EMAILS: "dentist@example.test",
  PATIENT_DATA_ENCRYPTION_KEY: encryptionKey,
  PATIENT_RATE_LIMIT_KEY: rateLimitKey
};
const keyPair = await crypto.subtle.generateKey(
  { name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" },
  true,
  ["sign", "verify"]
);
const publicJwk = { ...(await crypto.subtle.exportKey("jwk", keyPair.publicKey)), kid: "qalam-api-test-kid", alg: "RS256", use: "sig" };
const nowIso = new Date().toISOString();
const futureIso = new Date(Date.now() + 86400000).toISOString().replace(".000Z", "Z");

function dataUrl(source) { return `data:text/javascript;base64,${Buffer.from(source).toString("base64")}`; }
function mockRateLimiter(success = true, onLimit = () => {}) {
  return { async limit({ key }) { onLimit(key); return { success }; } };
}
function mockDb({ run = { success: true }, first = null, all = [], batch = null, schemaError = null } = {}) {
  const calls = [];
  return {
    calls,
    prepare(sql) {
      return {
        async all() {
          if (schemaError) throw schemaError;
          return { results: [] };
        },
        bind(...values) {
          const statement = { sql, values };
          calls.push(statement);
          return {
            ...statement,
            async run() { return run; },
            async first() { return first; },
            async all() { return { results: all }; }
          };
        }
      };
    },
    async batch(statements) {
      return batch ? batch(statements) : statements.map(() => ({ meta: { changes: 1 } }));
    }
  };
}
function patientPayload(overrides = {}) {
  return {
    requestType: "appointment",
    patientName: "Synthetic Patient",
    contactMethod: "phone",
    contactValue: "+15551234567",
    preferredAtUtc: futureIso,
    message: "General appointment request",
    ...overrides
  };
}
function publicRequest(payload, { origin = "https://clinic.example", ip = "203.0.113.8" } = {}) {
  return new Request("https://clinic.example/api/patient/requests", {
    method: "POST",
    headers: { origin, "content-type": "application/json", "cf-connecting-ip": ip },
    body: JSON.stringify(payload)
  });
}
async function managerToken(email = "dentist@example.test") {
  const encode = value => Buffer.from(value).toString("base64url");
  const header = encode(JSON.stringify({ alg: "RS256", kid: publicJwk.kid, typ: "JWT" }));
  const payload = encode(JSON.stringify({ iss: `https://${teamDomain}`, aud: audience, exp: Math.floor(Date.now() / 1000) + 600, email }));
  const value = `${header}.${payload}`;
  const signature = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", keyPair.privateKey, new TextEncoder().encode(value));
  return `${value}.${encode(new Uint8Array(signature))}`;
}
function managerEnv(db) {
  return {
    ...accessEnv,
    DB: db,
    PATIENT_REQUEST_LIMITER: mockRateLimiter(),
  };
}

// Bind one synthetic Access signing-key set for the entire test module.
const originalFetch = globalThis.fetch;
globalThis.fetch = async url => {
  if (String(url) === `https://${teamDomain}/cdn-cgi/access/certs`) return Response.json({ keys: [publicJwk] });
  return originalFetch(url);
};
test.after(() => { globalThis.fetch = originalFetch; });

test("public appointment request stores encrypted fields and returns a private status cookie", async () => {
  let rateKey = "";
  const db = mockDb();
  const env = {
    ...accessEnv,
    DB: db,
    PATIENT_REQUEST_LIMITER: mockRateLimiter(true, key => { rateKey = key; })
  };
  const response = await patientRequests.onRequest({ request: publicRequest(patientPayload()), env });
  assert.equal(response.status, 201);
  assert.equal(response.headers.get("cache-control"), "no-store, private");
  const cookie = response.headers.get("set-cookie");
  assert.match(cookie, /HttpOnly; Secure; SameSite=Strict/);
  assert.match(cookie, /Path=\/api\/patient\/requests\/[0-9a-f-]+/);
  const body = await response.json();
  assert.equal(body.status, "pending");
  assert.match(body.message, /not a confirmed appointment/i);
  assert.ok(!JSON.stringify(body).includes("Synthetic Patient"));
  assert.ok(rateKey && !rateKey.includes("203.0.113.8"));
  assert.equal(db.calls.length, 1);
  assert.ok(!db.calls[0].values.includes("Synthetic Patient"));
  assert.equal(await security.decryptPatientValue(db.calls[0].values[3], env), "Synthetic Patient");
  assert.equal(await security.decryptPatientValue(db.calls[0].values[5], env), "+15551234567");
  assert.equal(await security.decryptPatientValue(db.calls[0].values[7], env), "General appointment request");
});

test("public endpoint fails closed for cross-origin, unconfigured, or rate-limited requests", async () => {
  const db = mockDb();
  const wrongOrigin = await patientRequests.onRequest({ request: publicRequest(patientPayload(), { origin: "https://attacker.example" }), env: { ...accessEnv, DB: db, PATIENT_REQUEST_LIMITER: mockRateLimiter() } });
  assert.equal(wrongOrigin.status, 403);
  const missingRateLimit = await patientRequests.onRequest({ request: publicRequest(patientPayload()), env: { ...accessEnv, DB: db } });
  assert.equal(missingRateLimit.status, 503);
  const blocked = await patientRequests.onRequest({ request: publicRequest(patientPayload()), env: { ...accessEnv, DB: db, PATIENT_REQUEST_LIMITER: mockRateLimiter(false) } });
  assert.equal(blocked.status, 429);
  assert.equal(db.calls.length, 0);
});

test("patient request route returns a clear 503 until migration 0002 adds access_token_hash", async () => {
  const db = mockDb({ schemaError: new Error("no such column: access_token_hash") });
  const response = await patientRequests.onRequest({
    request: publicRequest(patientPayload()),
    env: { ...accessEnv, DB: db, PATIENT_REQUEST_LIMITER: mockRateLimiter() }
  });
  assert.equal(response.status, 503);
  assert.match((await response.json()).error, /Apply migrations 0001 and 0002/);
  assert.equal(db.calls.length, 0);
});

test("public request validation rejects malformed contact, impossible date, and non-text notes", async () => {
  const env = { ...accessEnv, DB: mockDb(), PATIENT_REQUEST_LIMITER: mockRateLimiter() };
  const badContact = await patientRequests.onRequest({ request: publicRequest(patientPayload({ contactValue: "not a phone" })), env });
  assert.equal(badContact.status, 400);
  const badDate = await patientRequests.onRequest({ request: publicRequest(patientPayload({ preferredAtUtc: "2027-02-31T10:00:00Z" })), env });
  assert.equal(badDate.status, 400);
  const badMessage = await patientRequests.onRequest({ request: publicRequest(patientPayload({ message: { injection: true } })), env });
  assert.equal(badMessage.status, 400);
});

test("patient status endpoint requires the path-scoped secret cookie and returns only status metadata", async () => {
  const id = "123e4567-e89b-42d3-a456-426614174000";
  const token = "synthetic-private-token";
  const tokenHash = Buffer.from(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token))).toString("base64url");
  const db = mockDb({ first: { id, request_type: "appointment", status: "pending", preferred_at_utc: futureIso, appointment_at_utc: null, created_at: nowIso, reviewed_at: null } });
  const response = await patientStatus.onRequest({
    request: new Request(`https://clinic.example/api/patient/requests/${id}`, { headers: { cookie: `qalam_request_${id}=${token}` } }),
    env: { DB: db }, params: { id }
  });
  assert.equal(response.status, 200);
  assert.equal(db.calls[0].values[1], tokenHash);
  const body = await response.json();
  assert.deepEqual(body, { requestId: id, requestType: "appointment", status: "pending", preferredAtUtc: futureIso, appointmentAtUtc: null, createdAt: nowIso, reviewedAt: null });
  const noCookie = await patientStatus.onRequest({ request: new Request(`https://clinic.example/api/patient/requests/${id}`), env: { DB: db }, params: { id } });
  assert.equal(noCookie.status, 404);
});

test("patient status returns the confirmed appointment time separately from the preference", async () => {
  const id = "123e4567-e89b-42d3-a456-426614174003";
  const confirmedAt = new Date(Date.now() + 86400000).toISOString().replace(".000Z", "Z");
  const db = mockDb({ first: { id, request_type: "appointment", status: "approved", preferred_at_utc: futureIso, appointment_at_utc: confirmedAt, created_at: nowIso, reviewed_at: nowIso } });
  const response = await patientStatus.onRequest({
    request: new Request(`https://clinic.example/api/patient/requests/${id}`, { headers: { cookie: `qalam_request_${id}=synthetic-private-token` } }),
    env: { DB: db }, params: { id }
  });
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.preferredAtUtc, futureIso);
  assert.equal(body.appointmentAtUtc, confirmedAt);
});

test("manager inbox decrypts records only after verified Access authorization", async () => {
  const env = managerEnv(null);
  const row = {
    id: "123e4567-e89b-42d3-a456-426614174000", request_type: "callback",
    patient_name_ciphertext: await encryptPatientValue("Synthetic Patient", env), contact_method: "email",
    contact_ciphertext: await encryptPatientValue("patient@example.test", env), preferred_at_utc: null,
    message_ciphertext: await encryptPatientValue("Please call about a general inquiry", env),
    status: "pending", manager_note_ciphertext: null, reviewed_by: null, reviewed_at: null, created_at: nowIso, updated_at: nowIso
  };
  env.DB = mockDb({ all: [row] });
  const response = await managerRequests.onRequest({
    request: new Request("https://clinic.example/api/manager/requests", { headers: { "cf-access-jwt-assertion": await managerToken() } }), env
  });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store, private");
  const body = await response.json();
  assert.equal(body.viewer, "dentist@example.test");
  assert.equal(body.requests[0].patientName, "Synthetic Patient");
  assert.equal(body.requests[0].contactValue, "patient@example.test");
  assert.equal(body.requests[0].message, "Please call about a general inquiry");
  const denied = await managerRequests.onRequest({ request: new Request("https://clinic.example/api/manager/requests"), env });
  assert.equal(denied.status, 401);
});

test("manager appointment approval records status, appointment, and audit atomically without sending contact", async () => {
  const id = "123e4567-e89b-42d3-a456-426614174001";
  const db = mockDb({ first: { id, request_type: "appointment", status: "pending" } });
  const env = managerEnv(db);
  const scheduledAtUtc = new Date(Date.now() + 2 * 86400000).toISOString().replace(".000Z", "Z");
  const response = await managerRequests.onRequest({
    request: new Request("https://clinic.example/api/manager/requests", {
      method: "POST",
      headers: { origin: "https://clinic.example", "content-type": "application/json", "cf-access-jwt-assertion": await managerToken() },
      body: JSON.stringify({ requestId: id, action: "approve", scheduledAtUtc, durationMinutes: 30, note: "Synthetic review" })
    }), env
  });
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.status, "approved");
  assert.equal(body.externalContactSent, false);
  assert.match(body.message, /No SMS/);
  assert.equal(db.calls.length, 4); // request lookup plus three atomic D1 statements
  assert.match(db.calls[1].sql, /UPDATE patient_requests/);
  assert.match(db.calls[2].sql, /INSERT INTO appointments/);
  assert.match(db.calls[3].sql, /INSERT INTO manager_audit_events/);
});

test("appointment conflict leaves the request unchanged and is reported honestly", async () => {
  const id = "123e4567-e89b-42d3-a456-426614174002";
  const db = mockDb({ first: { id, request_type: "appointment", status: "pending" }, batch: async () => { throw new Error("appointment_time_conflict"); } });
  const scheduledAtUtc = new Date(Date.now() + 3 * 86400000).toISOString().replace(".000Z", "Z");
  const response = await managerRequests.onRequest({
    request: new Request("https://clinic.example/api/manager/requests", {
      method: "POST", headers: { origin: "https://clinic.example", "content-type": "application/json", "cf-access-jwt-assertion": await managerToken() },
      body: JSON.stringify({ requestId: id, action: "approve", scheduledAtUtc, durationMinutes: 30 })
    }), env: managerEnv(db)
  });
  assert.equal(response.status, 409);
  assert.match((await response.json()).error, /conflicts/i);
});
