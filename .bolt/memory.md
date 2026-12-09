# Project memory

## Product intent & audience

- BioQR: shared-identity platform with a two-folder monorepo — mobile app (already working) and web app (Vite + React); both must use the same Supabase database via identical `.env` Supabase variables.
- Core flow: user signs up, builds a biodata profile (personal details, work experience, education), and shares via QR/link at three visibility tiers: contact card, short bio, full resume. Viewers see name, phone, etc., can save contact, call/WhatsApp/email.
- Profile captures address/location data so users can be tracked by area (user mentioned parents' name, area, pin code).
- Users can download resume as PDF, save QR codes, and view/update profile picture in a pop-up.
- Full product site remains: marketing homepage, How to Use, Connect with People, Share QR docs, Integrations, Jobs, Pricing, About Us.

## Brand personality & voice

- Professional, modern, production-grade polish; not template-like.
- Cohesive product via shared site header (mobile menu) and footer.
- Concise UI copy; errors surfaced clearly to users.

## Visual design & UX direction

- Lime-and-black palette for site; Classic resume template: two-column layout, dark sidebar, circular photo/initials, yellow accent line, uppercase headings, timeline-style entries.
- Dashboard sections (registry pattern): Basic Info (completion %, avatar), Social Links (reordering), Education, Work Experience (cap 20), Resume PDF tab.
- Responsive, accessible patterns; production-quality visuals throughout.

## Decisions, constraints & rationale

- Web app's missing `.env` recreated with the same Supabase URL/key as the mobile app; both apps now share one database (all 14 migrations already applied — profiles, social links, education, work experience, templates, sharing tokens, public-profile viewing).
- Production build and type check pass cleanly on web app.
- DB lacks dedicated fields for parents' names and PIN code; user was told address can hold pin code, and that separate trackable fields can be added on request — awaiting confirmation.
- Web project has a Vercel deployment config; user said "deploy on worker" (hosting target ambiguous); env vars must also be set in hosting dashboard for production.
- QR share links are time-limited at three tiers (contact only / short bio / full resume).
- Public-profile RPC callable without login (accepted warning); viewer respects owner visibility settings, hidden/empty sections omitted.
- Local SQL directory not written; migrations applied via the database migration tool only.
- Avatar upload size/type limits enforced server-side; auth provider separated from exported hook (Fast Refresh fix).
- Shared model type layer; modular registry pattern for dashboard sections.
- PDF generated in-browser, code-split; multi-page flow, footer shows real page numbers.
- Verify Lucide icon names exist (nonexistent icons caused crashes).

## Open questions & assumptions

- Whether to add dedicated DB fields for parents' names and PIN code (for area-based filtering) — user has not confirmed.
- Deployment target unclear ("on worker"); Vercel config exists — may need clarification.
- Exact avatar size/type limits not specified.
- Field-level visibility scope beyond section-level not detailed.
- Pricing page content appears placeholder — billing backend not confirmed.
- Non-Classic resume templates may need resume.io-style redesigns — not yet requested.