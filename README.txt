# Qalam

Qalam is a lightweight, mobile-first AI workspace.

## Deployment

- Frontend: static web app.
- AI endpoint: Cloudflare Pages Function at `functions/api/chat.js`.
- Required secret: `GEMINI_API_KEY` in the Cloudflare Pages project settings.

## Current capabilities

- AI chat through the Cloudflare Pages Function.
- Local conversation history, search, and export.
- Local tasks, projects, appointments, and file metadata.
- Local email drafts; drafts are not sent.
- Demo-only customer and patient communication screens.

## Limitations

- This version does not include sign-in or cloud synchronization.
- Email, calendar, SMS, WhatsApp, and phone integrations are not connected.
- Files with TXT, CSV, JSON, and MD extensions can be read; PDF, Word, Excel, and image files are stored without content analysis.
- Do not enter real patient information into demo screens.
