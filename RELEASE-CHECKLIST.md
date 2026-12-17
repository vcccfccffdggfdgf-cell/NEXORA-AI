# Qalam release checklist: PWA and Google Play

**Status at audit:** Qalam is a static web application with a Cloudflare Pages Function. It is not a native Android application and has not been packaged, signed, or submitted to Google Play.

## Current readiness

- [x] Web app manifest exists; this branch adds a stable app ID/scope, language/direction, and a matching dark theme.
- [x] Service worker caches the static app shell and falls back to cached documents/assets while offline.
- [x] API responses are excluded from service-worker caching; offline mode cannot provide AI replies.
- [ ] Provide and test production-quality raster launcher assets (including a 512×512 Play listing icon and Android adaptive icon assets). The current project has an SVG icon only.
- [ ] Test install prompts, standalone display, status/navigation bars, safe areas, keyboard behavior, Android back behavior, and offline recovery on supported Android devices and small screens.
- [ ] Decide whether TWA is a suitable wrapper. It requires control of the published HTTPS origin, a generated Android project, signing-key management, and a verified Digital Asset Links file at `/.well-known/assetlinks.json`. A failed verification falls back to a browser Custom Tab.
- [ ] If packaging as a TWA, produce and test a signed Android App Bundle/APK with Bubblewrap or a maintained equivalent. The wrapper is still a web app in a native shell, not a fully native rewrite.
- [ ] Add a verified publisher/support contact and review the privacy notice against actual Cloudflare and Gemini configuration, retention, and jurisdictional requirements. The current notice accurately describes the preview but explicitly has no configured contact.
- [ ] Complete Play Console App content, content rating, target audience, permissions, privacy policy, and Data safety declarations based on the actual release build and every SDK/service in use. AI prompts leave the device and are transmitted through Qalam's server function to Gemini; this must be reflected in the appropriate disclosures.
- [ ] Configure Cloudflare rate limiting, provider quotas, and budget alerts for the unauthenticated public chat endpoint before broad release. Same-origin checks and request-size limits do not provide authentication or stop non-browser clients.
- [ ] As of December 17, 2026, Android's official target API page says new apps and updates submitted from August 31, 2026 must target Android 16 / API 36 or higher (subject to listed platform exceptions). Confirm the requirement again at release.
- [ ] Complete device-level accessibility, performance, security, network-failure, install/update, and local-data deletion tests. No Android emulator/device test was performed in this audit.

## Account owner / guardian

Google's current Play Console getting-started page says an account holder must be at least 18, pay a one-time US$25 registration fee (payment options vary by location), and complete identity verification. Personal accounts also have testing and Android-device verification requirements. If the intended publisher is under 18, a parent or guardian who is at least 18 must own/manage the developer account and handle the agreements, identity/fee requirements, testing, and any required legal or financial responsibilities. Do not share identity documents or payment details in the app or repository.

## Sources (official)

- [Get started with Play Console](https://support.google.com/googleplay/android-developer/answer/6112435?hl=en)
- [Provide information for Google Play's Data safety section](https://support.google.com/googleplay/android-developer/answer/10787469?hl=en)
- [Trusted Web Activity quick start](https://developer.chrome.com/docs/android/trusted-web-activity/quick-start)
- [Google Play target API level requirement](https://developer.android.com/google/play/requirements/target-sdk)
