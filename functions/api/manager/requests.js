import { decryptPatientValue, encryptPatientValue, errorResponse, HttpError, jsonResponse, requireManager, requirePatientWorkflowSchema } from "../../_shared/security.js";

const MAX_BODY_BYTES = 4096;
const encoder = new TextEncoder();
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function sameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try { return new URL(origin).origin === new URL(request.url).origin; }
  catch { return false; }
}

function validUtc(value, allowPast = false) {
  if (typeof value !== "string") return false;
  const match = value.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?Z$/);
  if (!match) return false;
  const time = Date.parse(value);
  const canonicalInput = `${match[1]}T${match[2]}:${match[3]}:${match[4] || "00"}.${(match[5] || "").padEnd(3, "0")}Z`;
  return Number.isFinite(time) && new Date(time).toISOString() === canonicalInput &&
    (allowPast || time > Date.now());
}

async function readJson(request) {
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get("content-type") || "")) throw new HttpError(415, "Send the request as JSON.");
  const declaredLength = Number(request.headers.get("content-length") || 0);
  if (declaredLength > MAX_BODY_BYTES) throw new HttpError(413, "Request is too large.");
  const raw = await request.text();
  if (encoder.encode(raw).byteLength > MAX_BODY_BYTES) throw new HttpError(413, "Request is too large.");
  try {
    const body = JSON.parse(raw);
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("Invalid object.");
    return body;
  } catch { throw new HttpError(400, "Invalid request body."); }
}

function publicRequest(row, patientName, contactValue, message, managerNote) {
  return {
    id: row.id,
    requestType: row.request_type,
    patientName,
    contactMethod: row.contact_method,
    contactValue,
    preferredAtUtc: row.preferred_at_utc,
    message,
    status: row.status,
    managerNote,
    reviewedBy: row.reviewed_by,
    reviewedAt: row.reviewed_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export async function onRequest({ request, env }) {
  try {
    const manager = await requireManager(request, env);
    if (!env?.DB || typeof env.DB.prepare !== "function") throw new HttpError(503, "Manager requests are not configured yet.");
    await requirePatientWorkflowSchema(env.DB);

    if (request.method === "GET") {
      const url = new URL(request.url);
      const requestedStatus = url.searchParams.get("status");
      const allowedStatuses = new Set(["pending", "approved", "declined", "needs_follow_up", "closed"]);
      if (requestedStatus && !allowedStatuses.has(requestedStatus)) throw new HttpError(400, "Invalid request status filter.");
      const limitValue = Number(url.searchParams.get("limit") || 50);
      if (!Number.isInteger(limitValue) || limitValue < 1 || limitValue > 100) throw new HttpError(400, "Limit must be between 1 and 100.");
      const sql = `SELECT id, request_type, patient_name_ciphertext, contact_method, contact_ciphertext, preferred_at_utc,
                   message_ciphertext, status, manager_note_ciphertext, reviewed_by, reviewed_at, created_at, updated_at
                   FROM patient_requests ${requestedStatus ? "WHERE status = ?" : ""} ORDER BY created_at DESC LIMIT ?`;
      const query = requestedStatus ? env.DB.prepare(sql).bind(requestedStatus, limitValue) : env.DB.prepare(sql).bind(limitValue);
      const result = await query.all();
      const rows = Array.isArray(result?.results) ? result.results : [];
      const requests = await Promise.all(rows.map(async row => publicRequest(
        row,
        await decryptPatientValue(row.patient_name_ciphertext, env),
        await decryptPatientValue(row.contact_ciphertext, env),
        row.message_ciphertext ? await decryptPatientValue(row.message_ciphertext, env) : "",
        row.manager_note_ciphertext ? await decryptPatientValue(row.manager_note_ciphertext, env) : ""
      )));
      return jsonResponse({ requests, viewer: manager.email });
    }

    if (request.method !== "POST") return jsonResponse({ error: "Method not allowed." }, 405, { Allow: "GET, POST" });
    if (!sameOrigin(request)) throw new HttpError(403, "This action must come from the Qalam manager workspace.");
    const body = await readJson(request);
    const requestId = typeof body.requestId === "string" ? body.requestId : "";
    if (!UUID_PATTERN.test(requestId)) throw new HttpError(400, "Invalid request identifier.");
    const action = body.action;
    const nextStatus = { approve: "approved", decline: "declined", needs_follow_up: "needs_follow_up" }[action];
    const auditAction = { approve: "request_approved", decline: "request_declined", needs_follow_up: "request_follow_up" }[action];
    if (!nextStatus) throw new HttpError(400, "Choose approve, decline, or needs_follow_up.");
    const note = body.note == null ? "" : body.note;
    if (typeof note !== "string" || note.length > 500 || /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(note)) {
      throw new HttpError(400, "Keep the internal note under 500 characters.");
    }

    const existing = await env.DB.prepare("SELECT id, request_type, status FROM patient_requests WHERE id = ?").bind(requestId).first();
    if (!existing) throw new HttpError(404, "Request not found.");
    if (!["pending", "needs_follow_up"].includes(existing.status)) throw new HttpError(409, "This request has already been reviewed.");

    let appointment = null;
    if (action === "approve" && existing.request_type === "appointment") {
      if (!validUtc(body.scheduledAtUtc)) throw new HttpError(400, "Choose a future appointment time before confirming this request.");
      const duration = Number(body.durationMinutes);
      if (!Number.isInteger(duration) || duration < 10 || duration > 240) throw new HttpError(400, "Appointment duration must be between 10 and 240 minutes.");
      const startsAt = new Date(body.scheduledAtUtc).toISOString().replace(".000Z", "Z");
      const endsAt = new Date(Date.parse(startsAt) + duration * 60000).toISOString().replace(".000Z", "Z");
      appointment = { id: crypto.randomUUID(), startsAt, endsAt };
    }

    const now = new Date().toISOString();
    const noteCiphertext = note.trim() ? await encryptPatientValue(note.trim(), env) : null;
    const statements = [env.DB.prepare(`
      UPDATE patient_requests
      SET status = ?, manager_note_ciphertext = ?, reviewed_by = ?, reviewed_at = ?, updated_at = ?
      WHERE id = ? AND status IN ('pending', 'needs_follow_up')
    `).bind(nextStatus, noteCiphertext, manager.email, now, now, requestId)];
    if (appointment) {
      statements.push(env.DB.prepare(`
        INSERT INTO appointments (id, request_id, starts_at_utc, ends_at_utc, status, created_by, created_at, updated_at)
        VALUES (?, ?, ?, ?, 'confirmed', ?, ?, ?)
      `).bind(appointment.id, requestId, appointment.startsAt, appointment.endsAt, manager.email, now, now));
    }
    statements.push(env.DB.prepare(`
      INSERT INTO manager_audit_events (id, actor_email, action, target_type, target_id, created_at)
      SELECT ?, ?, ?, 'request', ?, ?
      WHERE EXISTS (SELECT 1 FROM patient_requests WHERE id = ? AND status = ? AND reviewed_by = ? AND reviewed_at = ?)
    `).bind(crypto.randomUUID(), manager.email, auditAction, requestId, now, requestId, nextStatus, manager.email, now));

    let results;
    try { results = await env.DB.batch(statements); }
    catch (error) {
      const detail = String(error?.message || "");
      if (detail.includes("appointment_time_conflict")) throw new HttpError(409, "That time conflicts with another confirmed appointment.");
      if (detail.includes("request_not_approved")) throw new HttpError(409, "The request changed before it could be confirmed.");
      throw error;
    }
    const changed = Number(results?.[0]?.meta?.changes ?? results?.[0]?.meta?.rows_written ?? 0);
    if (changed !== 1) throw new HttpError(409, "The request changed before it could be reviewed. Refresh the list and try again.");
    return jsonResponse({
      ok: true,
      requestId,
      status: nextStatus,
      appointment: appointment ? { startsAtUtc: appointment.startsAt, endsAtUtc: appointment.endsAt } : null,
      externalContactSent: false,
      message: appointment ? "Appointment confirmed in Qalam. No SMS, email, WhatsApp, or phone call was sent." : "Request status updated in Qalam. No external contact was sent."
    });
  } catch (error) {
    return errorResponse(error);
  }
}
