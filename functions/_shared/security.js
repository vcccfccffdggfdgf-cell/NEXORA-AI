const textEncoder = new TextEncoder();
const ACCESS_JWKS_TTL_MS = 10 * 60 * 1000;
const ACCESS_CLOCK_SKEW_SECONDS = 60;
const ACCESS_TIMEOUT_MS = 5000;
let cachedAccessKeys = { domain: "", keys: [], expiresAt: 0 };
let cachedEncryptionKey = { encoded: "", key: null };
let cachedRateLimitKey = { encoded: "", key: null };

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.name = "HttpError";
    this.status = status;
  }
}

function decodeBase64Url(value) {
  if (typeof value !== "string" || !/^[A-Za-z0-9_-]+$/.test(value)) throw new Error("Invalid base64url value.");
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(base64 + "=".repeat((4 - base64.length % 4) % 4));
  return Uint8Array.from(binary, character => character.charCodeAt(0));
}

function encodeBase64Url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

export function jsonResponse(body, status = 200, extraHeaders = {}) {
  return Response.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store, private",
      "Pragma": "no-cache",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
      ...extraHeaders
    }
  });
}

async function getEncryptionKey(env) {
  const encoded = env?.PATIENT_DATA_ENCRYPTION_KEY;
  if (typeof encoded !== "string" || !encoded) throw new HttpError(503, "Patient data encryption is not configured.");
  if (cachedEncryptionKey.encoded === encoded && cachedEncryptionKey.key) return cachedEncryptionKey.key;
  let raw;
  try {
    if (!/^[A-Za-z0-9+/]{43}=$/.test(encoded)) throw new Error("Invalid key encoding.");
    const binary = atob(encoded);
    raw = Uint8Array.from(binary, character => character.charCodeAt(0));
  } catch {
    throw new HttpError(503, "Patient data encryption key must be base64-encoded 256-bit material.");
  }
  if (raw.byteLength !== 32) throw new HttpError(503, "Patient data encryption key must be exactly 256 bits.");
  const key = await crypto.subtle.importKey("raw", raw, { name: "AES-GCM" }, false, ["encrypt", "decrypt"]);
  cachedEncryptionKey = { encoded, key };
  return key;
}

export async function encryptPatientValue(value, env) {
  if (typeof value !== "string") throw new TypeError("Encrypted values must be strings.");
  const key = await getEncryptionKey(env);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: textEncoder.encode("qalam-patient-v1"), tagLength: 128 },
    key,
    textEncoder.encode(value)
  );
  return `v1.${encodeBase64Url(iv)}.${encodeBase64Url(new Uint8Array(ciphertext))}`;
}

export async function decryptPatientValue(value, env) {
  if (typeof value !== "string") throw new TypeError("Encrypted values must be strings.");
  const parts = value.split(".");
  if (parts.length !== 3 || parts[0] !== "v1") throw new HttpError(500, "Stored patient data uses an unsupported encryption format.");
  const key = await getEncryptionKey(env);
  try {
    const plaintext = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: decodeBase64Url(parts[1]), additionalData: textEncoder.encode("qalam-patient-v1"), tagLength: 128 },
      key,
      decodeBase64Url(parts[2])
    );
    return new TextDecoder().decode(plaintext);
  } catch {
    throw new HttpError(500, "Stored patient data could not be decrypted.");
  }
}

async function accessKeysFor(domain) {
  if (cachedAccessKeys.domain === domain && cachedAccessKeys.expiresAt > Date.now() && cachedAccessKeys.keys.length) {
    return cachedAccessKeys.keys;
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ACCESS_TIMEOUT_MS);
  try {
    const response = await fetch(`https://${domain}/cdn-cgi/access/certs`, { signal: controller.signal });
    if (!response.ok) throw new Error(`Access key service returned ${response.status}.`);
    const body = await response.json();
    if (!Array.isArray(body.keys) || !body.keys.length) throw new Error("Access key service returned no keys.");
    cachedAccessKeys = { domain, keys: body.keys, expiresAt: Date.now() + ACCESS_JWKS_TTL_MS };
    return body.keys;
  } finally {
    clearTimeout(timer);
  }
}

function parseJwt(token) {
  const parts = token.split(".");
  if (parts.length !== 3) throw new Error("Malformed JWT.");
  const header = JSON.parse(new TextDecoder().decode(decodeBase64Url(parts[0])));
  const claims = JSON.parse(new TextDecoder().decode(decodeBase64Url(parts[1])));
  if (header.alg !== "RS256" || typeof header.kid !== "string") throw new Error("Unsupported JWT signing algorithm.");
  return { parts, header, claims };
}

export async function requireManager(request, env) {
  const domain = String(env?.CF_ACCESS_TEAM_DOMAIN || "").trim().toLowerCase();
  const audience = String(env?.CF_ACCESS_AUD || "").trim();
  const allowedEmails = String(env?.CF_ACCESS_ALLOWED_EMAILS || "").split(",").map(value => value.trim().toLowerCase()).filter(Boolean);
  if (!/^[a-z0-9.-]+\.cloudflareaccess\.com$/.test(domain) || !audience || !allowedEmails.length) {
    throw new HttpError(503, "Manager access is not configured.");
  }
  const token = request.headers.get("cf-access-jwt-assertion");
  if (!token || token.length > 12000) throw new HttpError(401, "Manager authentication is required.");

  let parsed;
  try { parsed = parseJwt(token); }
  catch { throw new HttpError(401, "Manager authentication token is invalid."); }

  try {
    const keyData = (await accessKeysFor(domain)).find(key => key.kid === parsed.header.kid);
    if (!keyData) throw new Error("No matching signing key.");
    const publicKey = await crypto.subtle.importKey("jwk", keyData, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
    const signatureIsValid = await crypto.subtle.verify(
      "RSASSA-PKCS1-v1_5",
      publicKey,
      decodeBase64Url(parsed.parts[2]),
      textEncoder.encode(`${parsed.parts[0]}.${parsed.parts[1]}`)
    );
    if (!signatureIsValid) throw new Error("Invalid signature.");
  } catch (error) {
    if (error instanceof HttpError) throw error;
    throw new HttpError(401, "Manager authentication could not be verified.");
  }

  const now = Math.floor(Date.now() / 1000);
  const claims = parsed.claims;
  const claimAudiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (claims.iss !== `https://${domain}` || !claimAudiences.includes(audience) ||
      !Number.isFinite(claims.exp) || claims.exp <= now ||
      (claims.nbf != null && (!Number.isFinite(claims.nbf) || claims.nbf > now + ACCESS_CLOCK_SKEW_SECONDS))) {
    throw new HttpError(401, "Manager authentication token has expired or is not valid for this application.");
  }

  const email = typeof claims.email === "string" ? claims.email.trim().toLowerCase() : "";
  if (!email || !allowedEmails.includes(email)) throw new HttpError(403, "This account is not authorized to manage patient records.");
  return { email };
}

export function errorResponse(error) {
  if (error instanceof HttpError) return jsonResponse({ error: error.message }, error.status);
  return jsonResponse({ error: "The request could not be completed." }, 500);
}

export async function requirePatientWorkflowSchema(db) {
  if (!db || typeof db.prepare !== "function") throw new HttpError(503, "Patient request storage is not configured.");
  try {
    await db.prepare("SELECT access_token_hash FROM patient_requests LIMIT 0").all();
  } catch {
    throw new HttpError(503, "Patient request storage is not ready. Apply migrations 0001 and 0002 before enabling this workflow.");
  }
}

export async function enforcePatientRateLimit(request, env) {
  if (!env?.PATIENT_REQUEST_LIMITER || typeof env.PATIENT_REQUEST_LIMITER.limit !== "function") {
    throw new HttpError(503, "Patient request protection is not configured.");
  }
  const ip = request.headers.get("cf-connecting-ip");
  if (!ip || ip.length > 64) throw new HttpError(503, "Patient request protection is not available.");
  const encoded = env.PATIENT_RATE_LIMIT_KEY;
  if (typeof encoded !== "string" || !/^[A-Za-z0-9+/]{43}=$/.test(encoded)) {
    throw new HttpError(503, "Patient request protection is not configured.");
  }
  try {
    if (cachedRateLimitKey.encoded !== encoded || !cachedRateLimitKey.key) {
      const raw = Uint8Array.from(atob(encoded), character => character.charCodeAt(0));
      if (raw.byteLength !== 32) throw new Error("Invalid rate-limit key size.");
      const key = await crypto.subtle.importKey("raw", raw, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
      cachedRateLimitKey = { encoded, key };
    }
    const digest = await crypto.subtle.sign("HMAC", cachedRateLimitKey.key, textEncoder.encode(`qalam-public-request-v1:${ip}`));
    const result = await env.PATIENT_REQUEST_LIMITER.limit({ key: encodeBase64Url(new Uint8Array(digest)) });
    if (!result || result.success !== true) throw new HttpError(429, "Too many requests. Please wait and try again.");
  } catch (error) {
    if (error instanceof HttpError) throw error;
    throw new HttpError(503, "Patient request protection is temporarily unavailable.");
  }
}
