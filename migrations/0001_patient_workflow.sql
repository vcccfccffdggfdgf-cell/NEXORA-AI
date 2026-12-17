PRAGMA foreign_keys = ON;

BEGIN TRANSACTION;

CREATE TABLE IF NOT EXISTS patient_requests (
  id TEXT PRIMARY KEY,
  conversation_id TEXT REFERENCES patient_conversations(id) ON DELETE SET NULL,
  request_type TEXT NOT NULL CHECK (request_type IN ('appointment', 'callback', 'message')),
  patient_name_ciphertext TEXT NOT NULL,
  contact_method TEXT NOT NULL CHECK (contact_method IN ('phone', 'email')),
  contact_ciphertext TEXT NOT NULL,
  preferred_at_utc TEXT,
  message_ciphertext TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'declined', 'needs_follow_up', 'closed')),
  manager_note_ciphertext TEXT,
  reviewed_by TEXT,
  reviewed_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS patient_conversations (
  id TEXT PRIMARY KEY,
  access_token_hash TEXT NOT NULL UNIQUE,
  patient_name_ciphertext TEXT,
  contact_ciphertext TEXT,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'human_takeover', 'closed')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  closed_at TEXT
);

CREATE TABLE IF NOT EXISTS conversation_messages (
  id TEXT PRIMARY KEY,
  conversation_id TEXT NOT NULL REFERENCES patient_conversations(id) ON DELETE CASCADE,
  sender_type TEXT NOT NULL CHECK (sender_type IN ('patient', 'assistant', 'staff')),
  body_ciphertext TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS appointments (
  id TEXT PRIMARY KEY,
  request_id TEXT NOT NULL UNIQUE REFERENCES patient_requests(id) ON DELETE RESTRICT,
  starts_at_utc TEXT NOT NULL,
  ends_at_utc TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled', 'completed', 'no_show')),
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  CHECK (starts_at_utc < ends_at_utc)
);

CREATE TABLE IF NOT EXISTS manager_audit_events (
  id TEXT PRIMARY KEY,
  actor_email TEXT NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('request_approved', 'request_declined', 'request_follow_up', 'conversation_assigned', 'conversation_taken_over', 'conversation_closed', 'appointment_confirmed', 'appointment_cancelled')),
  target_type TEXT NOT NULL CHECK (target_type IN ('request', 'conversation', 'appointment')),
  target_id TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_patient_requests_status_created
  ON patient_requests(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_patient_requests_conversation
  ON patient_requests(conversation_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_patient_conversations_status_updated
  ON patient_conversations(status, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_conversation_messages_conversation_created
  ON conversation_messages(conversation_id, created_at ASC);
CREATE INDEX IF NOT EXISTS idx_appointments_start_status
  ON appointments(starts_at_utc, status);
CREATE INDEX IF NOT EXISTS idx_manager_audit_target
  ON manager_audit_events(target_type, target_id, created_at DESC);

CREATE TRIGGER IF NOT EXISTS appointments_prevent_overlap_insert
BEFORE INSERT ON appointments
WHEN NEW.status = 'confirmed'
BEGIN
  SELECT RAISE(ABORT, 'appointment_time_conflict')
  WHERE EXISTS (
    SELECT 1 FROM appointments existing
    WHERE existing.status = 'confirmed'
      AND NEW.starts_at_utc < existing.ends_at_utc
      AND existing.starts_at_utc < NEW.ends_at_utc
  );
END;

CREATE TRIGGER IF NOT EXISTS appointments_prevent_overlap_update
BEFORE UPDATE OF starts_at_utc, ends_at_utc, status ON appointments
WHEN NEW.status = 'confirmed'
BEGIN
  SELECT RAISE(ABORT, 'appointment_time_conflict')
  WHERE EXISTS (
    SELECT 1 FROM appointments existing
    WHERE existing.id <> NEW.id
      AND existing.status = 'confirmed'
      AND NEW.starts_at_utc < existing.ends_at_utc
      AND existing.starts_at_utc < NEW.ends_at_utc
  );
END;

COMMIT;
