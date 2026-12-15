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
