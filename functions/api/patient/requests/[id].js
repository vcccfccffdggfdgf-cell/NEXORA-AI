import { errorResponse, HttpError, jsonResponse, requirePatientWorkflowSchema } from "../../../_shared/security.js";

function base64url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function hashToken(token) {
  return base64url(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token))));
}

function cookieValue(request, name) {
  const cookies = request.headers.get("cookie") || "";
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = cookies.match(new RegExp(`(?:^|;\\s*)${escaped}=([^;]+)`));
  return match ? match[1] : null;
}

export async function onRequest({ request, env, params }) {
  try {
    if (request.method !== "GET") return jsonResponse({ error: "Method not allowed." }, 405, { Allow: "GET" });
    if (!env?.DB || typeof env.DB.prepare !== "function") throw new HttpError(503, "Patient request status is not configured yet.");
    await requirePatientWorkflowSchema(env.DB);
    const id = String(params?.id || "");
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
      throw new HttpError(404, "Request not found.");
    }
    const token = cookieValue(request, `qalam_request_${id}`);
    if (!token || token.length > 100) throw new HttpError(404, "Request not found.");
    const tokenHash = await hashToken(token);
    const row = await env.DB.prepare(`
      SELECT patient_requests.id, request_type, patient_requests.status, preferred_at_utc, created_at, reviewed_at,
             appointments.starts_at_utc AS appointment_at_utc
      FROM patient_requests LEFT JOIN appointments
        ON appointments.request_id = patient_requests.id AND appointments.status = 'confirmed'
      WHERE patient_requests.id = ? AND access_token_hash = ?
    `).bind(id, tokenHash).first();
    if (!row) throw new HttpError(404, "Request not found.");
    return jsonResponse({
      requestId: row.id,
      requestType: row.request_type,
      status: row.status,
      preferredAtUtc: row.preferred_at_utc,
      appointmentAtUtc: row.appointment_at_utc || null,
      createdAt: row.created_at,
      reviewedAt: row.reviewed_at
    });
  } catch (error) {
    return errorResponse(error);
  }
}
