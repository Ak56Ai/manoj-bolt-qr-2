# BioQR Mobile – PRD / Work log

## Original problem
Scanning a BioQR code showed a white screen saying "page does not exist / QR removed", although Save Contact worked. Each share level must show only its own fields: Contact (name, phone, social links), Short bio (name, where they live, phone, social links, about), Full resume (everything). Keep the project structure as it is (Expo app plus Supabase, shared with the Vercel web app).

## Architecture (unchanged)
Expo Router app in /app/src/app, feature modules in /app/src/modules, Supabase RPCs get_shared_profile / get_public_profile / create_share_token.

## Done (Dec 2026)
- Root cause: the viewer opened https://manoj-bolt-qr-2.vercel.app/s/<token> in a WebView, and Vercel returns 404 for it because the web app has no rewrite for its single-page routes. The viewer now shows the profile directly in the app from the Supabase data.
- Added visibleForLevel() in profileData.ts, which keeps only the fields allowed for each share level. Save Contact, the PDF and the screen all use the filtered profile.
- Save Contact now also saves social links. The "Save anyway" option uses the shared save code.
- Updated the level descriptions in Show QR to match the new rules.
- Fixed the invalid iOS bundleIdentifier "manoj-bolt-qr-2.vercel.app/" to com.mg0425640.bioqr.
- The type check (tsc) passes and the Android JS bundle exports cleanly.

## Backlog
- P1 (web repo): add vercel.json rewrites `{ "source": "/(.*)", "destination": "/" }` so /s/:token links also open in a phone browser.
- P2: Replace Alert dialogs with in-app sheets.
