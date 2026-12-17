# Patient workflow: implementation and setup status

## Current status

The D1 schema in `migrations/0001_patient_workflow.sql` is a **prepared migration only**. It is not applied to any Cloudflare database, and the application does not yet create patient requests or expose a manager inbox from these tables. Existing patient/demo screens still use browser-local demo data. Do not treat them as a clinic system.

The schema is designed to store patient names, contact details, message bodies, and manager notes only in application-encrypted columns. `functions/_shared/security.js` now provides authenticated AES-256-GCM field encryption/decryption, Cloudflare Access RS256 JWT verification with exact email allowlisting, and non-cacheable JSON response helpers. No patient/manager API route uses those helpers yet. Never put plaintext personal details into logs, URLs, analytics, or browser local storage. Conversation content may include health information even when the interface asks patients not to provide it.

## Intended patient and manager flow

1. A patient starts a conversation or submits an appointment/callback request on a public web page.
2. The application returns a private random access token for that patient session; only a one-way hash belongs in D1. The patient can request help without installing an app.
3. Qalam may provide general information, but does not diagnose, prescribe, confirm a time, or replace a dentist. Appointment requests remain pending until a staff member explicitly reviews them.
4. An authenticated, authorized manager reviews the request, approves/declines/follows up, and confirms an appointment only after checking clinic availability. Each decision is recorded in `manager_audit_events`.
5. Real phone calls, WhatsApp/SMS, email, or automated outbound notifications remain unavailable until a provider is selected, configured, and tested. Nothing should claim an external message was sent unless the provider confirms it.

## Required before real-data use

- A D1 binding named `DB`, with the migration reviewed and applied by the project owner.
- A server-only `PATIENT_DATA_ENCRYPTION_KEY` with cryptographically random 256-bit material. Keep it out of Git and the browser bundle; define a key rotation and backup procedure.
- A staff authentication layer with backend verification and an explicit allowlist/role policy. Hiding manager pages in the browser is not authorization.
- Rate limiting/abuse controls, request validation, CSRF/origin protections where applicable, no-store responses, retention/deletion policy, and security/privacy review.
- The clinic's verified name, contact details, timezone, hours, appointment durations, and human escalation route.
- A privacy notice reviewed against actual providers, deployment configuration, retention, and applicable requirements.

## Server-side configuration contract (not configured here)

- `PATIENT_DATA_ENCRYPTION_KEY`: base64 encoding of exactly 32 cryptographically random bytes; generate outside the repository (for example, `openssl rand -base64 32`). Store as a server secret and make a secure backup before use. Losing it makes encrypted patient data unreadable.
- `CF_ACCESS_TEAM_DOMAIN`: the team's `*.cloudflareaccess.com` hostname, without `https://` or a path.
- `CF_ACCESS_AUD`: the exact Access Application audience tag for the protected manager API.
- `CF_ACCESS_ALLOWED_EMAILS`: comma-separated exact manager email addresses; no wildcard is accepted. Access JWTs are signature/issuer/audience/time checked before this list is applied.
- The Pages Function must receive Cloudflare's `Cf-Access-Jwt-Assertion` header and a D1 `DB` binding. Configure the Access application so public patient routes remain public while manager routes are protected.

Cloudflare configuration and deployment have intentionally not been changed. Until the API, authentication, migration, privacy controls, and clinical review are complete, use synthetic data only and do not enter real patient records.
