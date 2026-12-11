# Project memory

## Product intent & audience

- BioQR: shared-identity platform, two-folder monorepo — mobile app (Expo/React Native) and web app (Vite + React) — both hitting the same Supabase database via identical `.env` Supabase variables.
- Core flow: sign up → build biodata profile (personal details, work experience, education) → share via QR/link at three tiers: contact card, short bio, full resume. Viewers can save contact, call/WhatsApp/email.
- Users download resume as PDF, save QR codes, preview profile picture in pop-up.
- Full product site: marketing homepage, How to Use, Connect with People, Share QR docs, Integrations, Jobs, Pricing, About Us.

## Brand personality & voice

- Professional, modern, production-grade polish; not template-like.
- Cohesive product via shared site header (mobile menu) and footer.
- Concise UI copy; errors surfaced clearly to users.

## Visual design & UX direction

- Lime-and-black palette for site; Classic resume template: two-column layout, dark sidebar, circular photo/initials, yellow accent line, uppercase headings, timeline-style entries.
- Dashboard sections (registry pattern): Basic Info (completion %, avatar), Social Links (reordering), Education, Work Experience (cap 20), Resume PDF tab.
- Templates & Catalog merged into one "Templates" tab (web); mobile Templates screen now also renders live previews of each design from stored HTML/CSS with sample data, with "Use this design" for free templates.
- QR Share UX: permanent-share checkbox, green "Permanent" badge, "Never expires" instead of countdown; share rows have View, Share, Remove; Show/Hide QR toggle with inline QR and Download PNG.
- Resume PDF tab: three preview buttons (full resume / short bio / contact card) opening pop-ups with real saved data, respecting visibility settings.
- Responsive, accessible patterns; production-quality visuals throughout.

## Decisions, constraints & rationale

- Web and mobile share one Supabase database (all 14+ migrations applied); DB changes propagate to both apps.
- Added DB fields for father's name and pin code; flow through public profiles, links, and PDF.
- **Permanent QR fixed**: DB expiry column was NOT NULL so permanent links always failed; constraint relaxed, verified working on web and mobile. Mobile now sends true permanent flag (previously faked with 10-year expiry); offline Quick QR supports never-expiring links.
- Themes/templates DB-stored as HTML+CSS (all 18 verified complete) and rendered as live previews.
- "Other" selections in Education/Social Links allow custom typed names; displayed on resume and editable.
- Work Experience: "Key roles & achievements" multiple one-line highlights, rendered as bullets on free templates.
- PDF generated in-browser, code-split; multi-page with real page-number footer.
- Public-profile RPC callable without login; viewer respects owner visibility settings.
- **Mobile themed sharing (latest)**: QR scans now render the chooser's selected design at all three share levels (no plain fallback); "Share PDF" on viewing builds PDF in the subject's chosen theme; new "Share my card (PDF)" on Show QR screen shares owner's biodata as themed PDF via phone share sheet — design shared directly rather than URL-only.
- Auth provider separated from exported hook (Fast Refresh fix); shared model type layer; verify Lucide icon names exist (crashes otherwise).
- Web and mobile both pass typecheck/build; DB sanity checks done on permanent shares and stored themes.

## Open questions & assumptions

- Mobile editing screens lack inputs for father's name, pin code, and highlights — web-only; may need parity later.
- Deployment target unclear ("on worker"); Vercel config exists — may need clarification; env vars must be set in hosting dashboard.
- Exact avatar size/type limits not specified.
- Field-level visibility scope beyond section-level not detailed.
- Pricing page content placeholder; billing/checkout backend unconfirmed.
- Mobile themed previews and PDF share verified by code/types only — on-device share sheet behavior and themed-preview rendering should be spot-checked in Expo preview.
- Non-Classic resume templates may need resume.io-style redesigns — not yet requested.