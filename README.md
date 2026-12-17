# Qalam

Qalam is a lightweight, mobile-first AI workspace with a dental-clinic patient request portal and a manager review inbox.

## Deployment

The frontend is a static web app and the AI endpoint is a Cloudflare Pages Function at `functions/api/chat.js`.

Set the `GEMINI_API_KEY` secret in the Cloudflare Pages project settings before using the AI chat endpoint.

## Current scope

- AI chat through the Cloudflare Pages Function.
- Local conversation history, tasks, projects, and file metadata.
- A patient portal for appointment, callback, and message requests, with private status lookup.
- An Access-authorized manager inbox for reviewing requests and confirming appointment times against database conflict checks.
- Real-time patient chat, email, SMS, WhatsApp, calendar, and phone integrations are not enabled.

The patient and manager interfaces are connected to server APIs, but this repository session did not configure the production secrets/bindings or apply migration `0002`. These routes fail closed until that setup is complete. Do not enter real patient information or treat the site as ready for clinical use.

## Privacy and release preparation

- The current preview data-handling notice is in [`privacy.html`](privacy.html).
- PWA, Trusted Web Activity, and Google Play preparation requirements are tracked in [`RELEASE-CHECKLIST.md`](RELEASE-CHECKLIST.md).
- The public chat endpoint applies request validation and same-origin checks, but it has no user authentication or server-side rate limiting. Configure Cloudflare controls, Gemini quotas, and budget alerts before broad public release.
- Review [`PATIENT-WORKFLOW-SETUP.md`](PATIENT-WORKFLOW-SETUP.md) before attempting to enable patient records. Configure all required secrets and access controls, apply migrations in order, and use synthetic data for testing until a privacy/security and clinic-operations review is complete.
