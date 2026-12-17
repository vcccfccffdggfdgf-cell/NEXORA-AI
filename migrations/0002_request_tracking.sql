BEGIN TRANSACTION;

ALTER TABLE patient_requests ADD COLUMN access_token_hash TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_patient_requests_access_token
  ON patient_requests(access_token_hash);

CREATE TRIGGER IF NOT EXISTS appointments_require_approved_request
BEFORE INSERT ON appointments
BEGIN
  SELECT RAISE(ABORT, 'request_not_approved')
  WHERE (SELECT status FROM patient_requests WHERE id = NEW.request_id) <> 'approved';
END;

COMMIT;
