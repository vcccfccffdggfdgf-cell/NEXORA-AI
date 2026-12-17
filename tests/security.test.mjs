import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const source = await readFile(new URL("../functions/_shared/security.js", import.meta.url), "utf8");
const security = await import(`data:text/javascript;base64,${Buffer.from(source).toString("base64")}`);
const { decryptPatientValue, encryptPatientValue, jsonResponse, requireManager } = security;
const encryptionKey = Buffer.alloc(32, 7).toString("base64");
const teamDomain = "qalam-team.cloudflareaccess.com";
const audience = "qalam-test-access-aud";
const accessEnv = {
  CF_ACCESS_TEAM_DOMAIN: teamDomain,
  CF_ACCESS_AUD: audience,
  CF_ACCESS_ALLOWED_EMAILS: "dentist@example.test, manager@example.test"
};
const keyPair = await crypto.subtle.generateKey(
  { name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" },
  true,
  ["sign", "verify"]
);
const publicJwk = { ...(await crypto.subtle.exportKey("jwk", keyPair.publicKey)), kid: "test-key-1", alg: "RS256", use: "sig" };

function base64url(input) {
  return Buffer.from(input).toString("base64url");
}

async function makeToken({ email = "dentist@example.test", aud = audience, exp = Math.floor(Date.now() / 1000) + 600, iss = `https://${teamDomain}` } = {}) {
  const header = base64url(JSON.stringify({ alg: "RS256", kid: publicJwk.kid, typ: "JWT" }));
  const payload = base64url(JSON.stringify({ email, aud, iss, exp, nbf: Math.floor(Date.now() / 1000) - 5 }));
  const signed = `${header}.${payload}`;
  const signature = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", keyPair.privateKey, new TextEncoder().encode(signed));
  return `${signed}.${base64url(new Uint8Array(signature))}`;
}

function mockAccessKeys(t) {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async url => {
    assert.equal(String(url), `https://${teamDomain}/cdn-cgi/access/certs`);
    return Response.json({ keys: [publicJwk] });
  };
  t.after(() => { globalThis.fetch = originalFetch; });
}

test("AES-256-GCM encrypts, decrypts, and detects tampering", async () => {
  const cleartext = "Synthetic patient contact only";
  const encrypted = await encryptPatientValue(cleartext, { PATIENT_DATA_ENCRYPTION_KEY: encryptionKey });
  assert.match(encrypted, /^v1\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/);
  assert.ok(!encrypted.includes(cleartext));
  assert.equal(await decryptPatientValue(encrypted, { PATIENT_DATA_ENCRYPTION_KEY: encryptionKey }), cleartext);
  const parts = encrypted.split(".");
  parts[2] = `${parts[2].slice(0, -1)}${parts[2].endsWith("A") ? "B" : "A"}`;
  await assert.rejects(() => decryptPatientValue(parts.join("."), { PATIENT_DATA_ENCRYPTION_KEY: encryptionKey }), /could not be decrypted/);
});

test("encryption refuses missing or incorrectly sized server keys", async () => {
  await assert.rejects(() => encryptPatientValue("x", {}), error => error.status === 503);
  await assert.rejects(() => encryptPatientValue("x", { PATIENT_DATA_ENCRYPTION_KEY: Buffer.alloc(16, 1).toString("base64") }), error => error.status === 503);
});

test("manager JWT signature, issuer, audience, expiry, and email allowlist are enforced", async t => {
  mockAccessKeys(t);
  const token = await makeToken();
  const request = new Request("https://qalam.example/api/manager/requests", { headers: { "Cf-Access-Jwt-Assertion": token } });
  assert.deepEqual(await requireManager(request, accessEnv), { email: "dentist@example.test" });

  const unauthorized = new Request("https://qalam.example/api/manager/requests", { headers: { "cf-access-jwt-assertion": await makeToken({ email: "visitor@example.test" }) } });
  await assert.rejects(() => requireManager(unauthorized, accessEnv), error => error.status === 403);
  const badAudience = new Request("https://qalam.example/api/manager/requests", { headers: { "cf-access-jwt-assertion": await makeToken({ aud: "another-app" }) } });
  await assert.rejects(() => requireManager(badAudience, accessEnv), error => error.status === 401);
  const expired = new Request("https://qalam.example/api/manager/requests", { headers: { "cf-access-jwt-assertion": await makeToken({ exp: Math.floor(Date.now() / 1000) - 1 }) } });
  await assert.rejects(() => requireManager(expired, accessEnv), error => error.status === 401);
});

test("manager access fails closed when no Access configuration or token is present", async () => {
  await assert.rejects(() => requireManager(new Request("https://qalam.example"), {}), error => error.status === 503);
  await assert.rejects(() => requireManager(new Request("https://qalam.example"), accessEnv), error => error.status === 401);
});

test("JSON responses are explicitly non-cacheable", () => {
  const response = jsonResponse({ ok: true });
  assert.equal(response.headers.get("cache-control"), "no-store, private");
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
});
