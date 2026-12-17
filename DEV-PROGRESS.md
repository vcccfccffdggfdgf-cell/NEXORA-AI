# Qalam development progress

Last updated: 2026-12-17
Working branch: `main`

## Initial audit snapshot

- The repository is a static, mobile-first web application (`index.html`, `app.js`, `business.js` and CSS files) with a Cloudflare Pages Function at `functions/api/chat.js` and a parallel Netlify chat function.
- No package manifest, automated test suite, SQL migration/schema, or tracked Cloudflare D1 configuration was present in the checked-out repository.
- `README.md` states that chat history, tasks, projects and file metadata are local; patient/customer screens are demos; external email/calendar/SMS/phone integrations are not enabled. It also documents that the public chat endpoint has no user authentication or server-side rate limiting.
- `INSTALL-AR.txt` likewise says there is no login or cloud sync and warns against entering real patient information.
- The checked-out `main` branch was clean at start, at commit `352e045`.
- No Cloudflare settings, secrets, databases, or deployment were accessed or modified.

## Completed stages

### Stage 1 — assistant identity and health-safety instructions

- Added truthful Qalam creator identity (Ahmed Aziz) to the server-side Gemini system instructions.
- Added instructions against medical diagnosis/prescribing, with referral to qualified professionals and local emergency services for urgent cases.
- Made those identity and safety requirements explicitly non-overridable by client custom instructions.
- Added a Node built-in regression test that mocks Gemini and verifies the system instructions and function response.
- Tests: `node --test tests/chat-function.test.mjs` (1 passed); `node --check functions/api/chat.js` (passed); `git diff --check` (passed).
- Implementation commit: `4042ba551ed489c72de22fcc602bd8dcc0374e68`.
- GitHub push: confirmed on `origin/main`; fetched remote SHA matched the local SHA.
- Live Gemini/provider behavior was not tested; the automated test uses mocked network responses.

### Stage 2 — exclude failed assistant replies from model context

- Added `chat-history.js` to construct valid Gemini conversation context and omit stored assistant messages marked `failed` or `disconnected`.
- Preserved the memory-off behavior (only the latest valid turn is sent), loaded the helper before `app.js`, and included it in the service-worker shell cache with cache version `qalam-shell-v64`.
- Added tests for failed-response filtering and memory-off behavior.
- Tests: `node --test tests/*.test.mjs` (3 passed); syntax checks for `chat-history.js`, `app.js`, `service-worker.js`, and `functions/api/chat.js` passed; `git diff --check` passed.
- Implementation commit: `d693700a20c082650d1d8408861e38bbbf96e970`.
- GitHub push: confirmed on `origin/main`; fetched remote SHA matched the local SHA.

### Stage 3 — patient workflow data foundation

- Added `migrations/0001_patient_workflow.sql` with patient request/conversation/message/appointment/audit tables, constrained states, indexes, foreign keys, and database triggers that reject overlapping confirmed appointments.
- Added `PATIENT-WORKFLOW-SETUP.md` documenting the intended patient-to-manager review flow and clearly stating that this migration is not applied and that real patient data must not be used yet.
- Tests: executed the migration against an in-memory SQLite database; validated constraints, appointment overlap rejection, and cancellation/rebooking behavior. `git diff --check` passed.
- Implementation commit: `54d60194ac2be365a10374b3e619ed9d4d4f45e4`.
- GitHub push: confirmed on `origin/main`; fetched remote SHA matched the local SHA. No Cloudflare database was accessed.

## Remaining known gaps

- No real staff authentication, backend authorization, D1-backed records, manager inbox, or server-persisted conversation history was found in the repository during the initial scan.
- Public endpoint rate limiting/authentication and live provider configuration need separate work and infrastructure-owner attention; do not claim they exist.
- Real email, calendar, messaging, and telephony providers are not configured according to the repository documentation.
- Broader cross-device/device-level tests and Android installation tests remain undone.

## Exact next task

Implement the server-side security foundation required by the new schema: AES-256-GCM field encryption, strict Cloudflare Access JWT verification plus manager email authorization, and no-store response helpers. Add focused tests using synthetic data, run syntax/tests, commit and push that stage, and update this progress record before adding public request or manager UI routes.
