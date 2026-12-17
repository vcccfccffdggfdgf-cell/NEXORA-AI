import { encryptPatientValue, enforcePatientRateLimit, errorResponse, HttpError, jsonResponse, requirePatientWorkflowSchema } from "../../_shared/security.js";

const MAX_BODY_BYTES = 4096;
const MAX_REQUEST_DAYS = 180;
const encoder = new TextEncoder();

function sameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try { return new URL(origin).origin === new URL(request.url).origin; }
  catch { return false; }
}

function validText(value, min, max) {
  return typeof value === "string" && value.trim().length >= min && value.trim().length <= max &&
    !/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(value);
}

function parsePreferredAt(value) {
  if (typeof value !== "string") return null;
  const match = value.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?Z$/);
  if (!match) return null;
  const milliseconds = Date.parse(value);
  const canonicalInput = `${match[1]}T${match[2]}:${match[3]}:${match[4] || "00"}.${(match[5] || "").padEnd(3, "0")}Z`;
  if (!Number.isFinite(milliseconds) || new Date(milliseconds).toISOString() !== canonicalInput) return null;
  const now = Date.now();
  if (milliseconds <= now || milliseconds > now + MAX_REQUEST_DAYS * 86400000) return null;
  return new Date(milliseconds).toISOString().replace(".000Z", "Z");
}

function base64url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function sha256(value) {
  return base64url(new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(value))));
}

export async function onRequest({ request, env }) {
  try {
    if (request.method !== "POST") return jsonResponse({ error: "Method not allowed." }, 405, { Allow: "POST" });
    if (!sameOrigin(request)) throw new HttpError(403, "This request must come from the Qalam website.");
    if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get("content-type") || "")) {
      throw new HttpError(415, "Send the request as JSON.");
    }
    if (!env?.DB || typeof env.DB.prepare !== "function") throw new HttpError(503, "Patient requests are not configured yet.");
    await requirePatientWorkflowSchema(env.DB);
    const declaredLength = Number(request.headers.get("content-length") || 0);
    if (declaredLength > MAX_BODY_BYTES) throw new HttpError(413, "Request is too large.");
    const raw = await request.text();
    if (encoder.encode(raw).byteLength > MAX_BODY_BYTES) throw new HttpError(413, "Request is too large.");
    let body;
    try { body = JSON.parse(raw); } catch { throw new HttpError(400, "Invalid request body."); }
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new HttpError(400, "Invalid request body.");

    const requestType = body.requestType;
    const patientName = typeof body.patientName === "string" ? body.patientName.trim() : "";
    const contactMethod = body.contactMethod;
    const contactValue = typeof body.contactValue === "string" ? body.contactValue.trim() : "";
    if (body.message != null && typeof body.message !== "string") throw new HttpError(400, "The optional note must be plain text.");
    const message = typeof body.message === "string" ? body.message.trim() : "";
    if (!["appointment", "callback", "message"].includes(requestType)) throw new HttpError(400, "Choose a valid request type.");
    if (!validText(patientName, 2, 80)) throw new HttpError(400, "Enter a name between 2 and 80 characters.");
    if (!["phone", "email"].includes(contactMethod)) throw new HttpError(400, "Choose a phone number or email address.");
    if (contactMethod === "phone" && !/^\+?[0-9][0-9 ()-]{5,22}$/.test(contactValue)) throw new HttpError(400, "Enter a valid phone number.");
    if (contactMethod === "email" && (contactValue.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactValue))) throw new HttpError(400, "Enter a valid email address.");
    if (message && !validText(message, 1, 500)) throw new HttpError(400, "Keep the optional note under 500 characters.");

    let preferredAtUtc = null;
    if (requestType === "appointment") {
      preferredAtUtc = parsePreferredAt(body.preferredAtUtc);
      if (!preferredAtUtc) throw new HttpError(400, "Choose a future preferred time within the next 180 days. This is a request, not a confirmed appointment.");
    }

    await enforcePatientRateLimit(request, env);
    const id = crypto.randomUUID();
    const accessToken = base64url(crypto.getRandomValues(new Uint8Array(32)));
    const tokenHash = await sha256(accessToken);
    const now = new Date().toISOString();
    const patientNameCiphertext = await encryptPatientValue(patientName, env);
    const contactCiphertext = await encryptPatientValue(contactValue, env);
    const messageCiphertext = message ? await encryptPatientValue(message, env) : null;

    const result = await env.DB.prepare(`
      INSERT INTO patient_requests (
        id, access_token_hash, request_type, patient_name_ciphertext, contact_method,
        contact_ciphertext, preferred_at_utc, message_ciphertext, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)
    `).bind(id, tokenHash, requestType, patientNameCiphertext, contactMethod, contactCiphertext,
      preferredAtUtc, messageCiphertext, now, now).run();
    if (result?.success === false) throw new Error("Patient request insert failed.");

    const cookie = `qalam_request_${id}=${accessToken}; HttpOnly; Secure; SameSite=Strict; Path=/api/patient/requests/${id}; Max-Age=2592000`;
    return jsonResponse({
      ok: true,
      requestId: id,
      status: "pending",
      statusUrl: `/api/patient/requests/${id}`,
      message: "Your request was recorded for clinic review. This is not a confirmed appointment, and no external message has been sent."
    }, 201, { "Set-Cookie": cookie });
  } catch (error) {
    return errorResponse(error);
  }
}
