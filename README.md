# Qalam

Qalam is a lightweight, mobile-first AI workspace.

## Deployment

The frontend is a static web app and the AI endpoint is a Cloudflare Pages Function at `functions/api/chat.js`.

Set the `GEMINI_API_KEY` secret in the Cloudflare Pages project settings before using the AI chat endpoint.

## Current scope

- AI chat through the Cloudflare Pages Function.
- Local conversation history, tasks, projects, and file metadata.
- Local-only patient and customer conversation demos for testing.
- Real email, calendar, SMS, and phone integrations are not enabled yet.

Do not enter real patient information into the demo screens.

## Privacy and release preparation

- The current preview data-handling notice is in [`privacy.html`](privacy.html).
- PWA, Trusted Web Activity, and Google Play preparation requirements are tracked in [`RELEASE-CHECKLIST.md`](RELEASE-CHECKLIST.md).
- The public chat endpoint applies request validation and same-origin checks, but it has no user authentication or server-side rate limiting. Configure Cloudflare controls, Gemini quotas, and budget alerts before broad public release.
