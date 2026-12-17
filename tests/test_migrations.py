import sqlite3
import unittest
import uuid
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class PatientWorkflowMigrationTests(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(":memory:")
        self.db.execute("PRAGMA foreign_keys = ON")
        self.db.executescript((ROOT / "migrations/0001_patient_workflow.sql").read_text())
        self.db.executescript((ROOT / "migrations/0002_request_tracking.sql").read_text())
        self.now = "2026-12-17T16:00:00Z"
        self.conversation_id = str(uuid.uuid4())
        self.db.execute(
            "INSERT INTO patient_conversations(id, access_token_hash, created_at, updated_at) VALUES (?, ?, ?, ?)",
            (self.conversation_id, "a" * 43, self.now, self.now),
        )
        self.first_request = self.add_request()
        self.second_request = self.add_request()

    def tearDown(self):
        self.db.close()

    def add_request(self):
        request_id = str(uuid.uuid4())
        self.db.execute(
            """INSERT INTO patient_requests
               (id, conversation_id, access_token_hash, request_type, patient_name_ciphertext,
                contact_method, contact_ciphertext, status, created_at, updated_at)
               VALUES (?, ?, ?, 'appointment', 'enc:name', 'phone', 'enc:contact', 'pending', ?, ?)""",
            (request_id, self.conversation_id, uuid.uuid4().hex + "x" * 11, self.now, self.now),
        )
        return request_id

    def add_appointment(self, request_id, starts_at, ends_at):
        appointment_id = str(uuid.uuid4())
        self.db.execute(
            """INSERT INTO appointments
               (id, request_id, starts_at_utc, ends_at_utc, status, created_by, created_at, updated_at)
               VALUES (?, ?, ?, ?, 'confirmed', 'manager@example.test', ?, ?)""",
            (appointment_id, request_id, starts_at, ends_at, self.now, self.now),
        )

    def test_pending_request_cannot_create_confirmed_appointment(self):
        with self.assertRaisesRegex(sqlite3.IntegrityError, "request_not_approved"):
            self.add_appointment(self.first_request, "2026-12-18T10:00:00Z", "2026-12-18T10:30:00Z")
        self.assertEqual(self.db.execute("SELECT status FROM patient_requests WHERE id = ?", (self.first_request,)).fetchone()[0], "pending")

    def test_confirmed_appointment_overlap_is_rejected(self):
        self.db.execute("UPDATE patient_requests SET status = 'approved' WHERE id = ?", (self.first_request,))
        self.db.execute("UPDATE patient_requests SET status = 'approved' WHERE id = ?", (self.second_request,))
        self.add_appointment(self.first_request, "2026-12-18T10:00:00Z", "2026-12-18T10:30:00Z")
        with self.assertRaisesRegex(sqlite3.IntegrityError, "appointment_time_conflict"):
            self.add_appointment(self.second_request, "2026-12-18T10:15:00Z", "2026-12-18T10:45:00Z")

    def test_cancelled_slot_can_be_rebooked_and_tracking_hash_is_unique(self):
        self.db.execute("UPDATE patient_requests SET status = 'approved' WHERE id = ?", (self.first_request,))
        self.db.execute("UPDATE patient_requests SET status = 'approved' WHERE id = ?", (self.second_request,))
        self.add_appointment(self.first_request, "2026-12-18T10:00:00Z", "2026-12-18T10:30:00Z")
        self.db.execute("UPDATE appointments SET status = 'cancelled' WHERE request_id = ?", (self.first_request,))
        self.add_appointment(self.second_request, "2026-12-18T10:15:00Z", "2026-12-18T10:45:00Z")
        self.db.execute("UPDATE patient_requests SET access_token_hash = ? WHERE id = ?", ("b" * 43, self.first_request))
        self.db.execute("UPDATE patient_requests SET access_token_hash = ? WHERE id = ?", ("a" * 43, self.second_request))
        with self.assertRaises(sqlite3.IntegrityError):
            self.db.execute("UPDATE patient_requests SET access_token_hash = ? WHERE id = ?", ("b" * 43, self.second_request))


if __name__ == "__main__":
    unittest.main()
