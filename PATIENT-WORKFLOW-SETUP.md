# Patient workflow: implementation and setup status

## Current status

The repository includes the patient portal, manager inbox, and API routes for submitting a request, checking status through a private cookie, and reviewing/approving requests through verified manager authorization. GitHub/project records state that migration `0001` was applied and D1 was bound as `DB` in a separate infrastructure-owner action; migration `0002` is still pending. Required encryption, rate-limit, and Access secrets/settings were not configured or verified in this coding session. The routes fail closed until their prerequisites are available. Do not treat these screens as a ready clinic system.

The schema stores patient names, contact details, message bodies, and manager notes only in application-encrypted columns. The API uses AES-256-GCM for those values; request tokens are stored as one-way hashes and sent to the patient's browser in path-scoped `HttpOnly`, `Secure`, `SameSite=Strict` cookies. Manager APIs verify Cloudflare Access RS256 JWT signatures, issuer, audience, expiry, and exact email allowlisting before reading records. API responses are non-cacheable. Never put plaintext personal details into logs, URLs, analytics, or browser local storage. Conversation content may include health information even when the interface asks patients not to provide it.

## Intended patient and manager flow

1. A patient starts a conversation or submits an appointment/callback request on a public web page.
2. The application returns a private random access token for that patient session; only a one-way hash belongs in D1. The patient can request help without installing an app.
3. Qalam may provide general information, but does not diagnose, prescribe, confirm a time, or replace a dentist. Appointment requests remain pending until a staff member explicitly reviews them.
4. An authenticated, authorized manager reviews the request, approves/declines/follows up, and confirms an appointment only after checking clinic availability. Each decision is recorded in `manager_audit_events`.
5. Real phone calls, WhatsApp/SMS, email, or automated outbound notifications remain unavailable until a provider is selected, configured, and tested. Nothing should claim an external message was sent unless the provider confirms it.

## Required before real-data use

- A D1 binding named `DB`, with migrations `0001_patient_workflow.sql` followed by `0002_request_tracking.sql` reviewed and applied by the project owner.
- A server-only `PATIENT_DATA_ENCRYPTION_KEY` with cryptographically random 256-bit material. Keep it out of Git and the browser bundle; define a key rotation and backup procedure.
- A Cloudflare Access application covering `/api/manager/*`, plus the server-side verification and exact email allowlist below. Hiding manager pages in the browser is not authorization.
- A Pages rate-limiting binding named `PATIENT_REQUEST_LIMITER` and `PATIENT_RATE_LIMIT_KEY` (base64 encoding of 32 random bytes); requests fail closed if either is missing. Request IPs are HMAC-hashed before reaching the binding.
- Request validation, same-origin checks, no-store responses, retention/deletion policy, abuse/security review, and verification of all Access/rate-limit policies.
- The clinic's verified name, contact details, timezone, hours, appointment durations, and human escalation route.
- A privacy notice reviewed against actual providers, deployment configuration, retention, and applicable requirements.

## Server-side configuration contract (not configured here)

- `PATIENT_DATA_ENCRYPTION_KEY`: base64 encoding of exactly 32 cryptographically random bytes; generate outside the repository (for example, `openssl rand -base64 32`). Store as a server secret and make a secure backup before use. Losing it makes encrypted patient data unreadable.
- `PATIENT_RATE_LIMIT_KEY`: a separate base64 encoding of exactly 32 random bytes for HMAC-hashing the edge IP used as a rate-limit key.
- `PATIENT_REQUEST_LIMITER`: a configured Pages rate-limiting binding. The route returns `503` rather than accepting public submissions if this binding or its HMAC key is unavailable; tune its threshold/window before launch.
- `CF_ACCESS_TEAM_DOMAIN`: the team's `*.cloudflareaccess.com` hostname, without `https://` or a path.
- `CF_ACCESS_AUD`: the exact Access Application audience tag for the protected manager API.
- `CF_ACCESS_ALLOWED_EMAILS`: comma-separated exact manager email addresses; no wildcard is accepted. Access JWTs are signature/issuer/audience/time checked before this list is applied.
- The Pages Function must receive Cloudflare's `Cf-Access-Jwt-Assertion` header and a D1 `DB` binding. Configure the Access application so public patient routes remain public while manager routes are protected.

Cloudflare configuration and deployment have intentionally not been changed in this coding session. Although migration `0001`/the `DB` binding are reported as applied externally, migration `0002` and required secrets, rate limiting, and Access policies remain unverified here. The public portal supports a request form and status lookup, not a live two-way patient chat. Until all setup items are configured, tested, privacy-reviewed, and approved by the clinic, use synthetic data only and do not enter real patient records. Approving a request records it in Qalam; it does not send SMS/email/WhatsApp or make a phone call. An appointment request is confirmed only if the manager selects a concrete time and the database accepts it without a conflict.
