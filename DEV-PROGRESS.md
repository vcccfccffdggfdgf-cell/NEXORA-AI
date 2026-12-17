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

## Remaining known gaps

- No real staff authentication, backend authorization, D1-backed records, manager inbox, or server-persisted conversation history was found in the repository during the initial scan.
- Public endpoint rate limiting/authentication and live provider configuration need separate work and infrastructure-owner attention; do not claim they exist.
- Real email, calendar, messaging, and telephony providers are not configured according to the repository documentation.
- Broader cross-device/device-level tests and Android installation tests remain undone.

## Exact next task

Audit the repository's client-side manager/patient data screens for unsafe real-data use and misleading claims, then improve the data-handling warning and empty-state behavior without adding fake records. Add a regression test if practical, run all checks, commit and push, and update this progress record before starting another stage.
