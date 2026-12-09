# Project memory

## Product intent & audience

- BioQR: shared-identity platform with a two-folder monorepo — mobile app (working) and web app (Vite + React); both use the same Supabase database via identical `.env` Supabase variables.
- Core flow: user signs up, builds a biodata profile (personal details, work experience, education), and shares via QR/link at three tiers: contact card, short bio, full resume. Viewers can save contact, call/WhatsApp/email.
- Users can download resume as PDF, save QR codes, and preview profile picture in a pop-up.
- Full product site: marketing homepage, How to Use, Connect with People, Share QR docs, Integrations, Jobs, Pricing, About Us.

## Brand personality & voice

- Professional, modern, production-grade polish; not template-like.
- Cohesive product via shared site header (mobile menu) and footer.
- Concise UI copy; errors surfaced clearly to users.

## Visual design & UX direction

- Lime-and-black palette for site; Classic resume template: two-column layout, dark sidebar, circular photo/initials, yellow accent line, uppercase headings, timeline-style entries.
- Dashboard sections (registry pattern): Basic Info (completion %, avatar), Social Links (reordering), Education, Work Experience (cap 20), Resume PDF tab.
- QR Share UX: "Permanent (never expires)" checkbox beside Generate; permanent shares show green "Permanent" badge and "Never expires" instead of countdown. Active shares list has Show/Hide QR toggle (inline QR with Download PNG / Open) plus revoke.
- Resume PDF tab: three preview buttons ("Show my full resume" / "short bio" / "contact card") opening pop-ups with real saved data, respecting visibility settings; header previously had "Preview my biodata", now a neutral "Open public link".
- Responsive, accessible patterns; production-quality visuals throughout.

## Decisions, constraints & rationale

- Web and mobile apps share one Supabase database (all 14+ migrations applied: profiles, social links, education, work experience, templates, sharing tokens, public-profile viewing); DB changes propagate to both apps automatically.
- Added DB fields for father's name and pin code (previously absent — resolved); both save and flow to public profiles, shared links, and PDF.
- QR links support permanent (no expiry) option in addition to the three time-limited tiers.
- "Other" selections in Education and Social Links let users type a custom name (course name / platform name); typed value displays on the resume and reopens for editing.
- Work Experience: "Key roles & achievements" panel below description — user can add multiple one-line highlights ("Add line"); rendered as bullets on resume templates and PDF (also added to Modern template so all free templates show highlights).
- PDF generated in-browser, code-split; multi-page flow, footer shows real page numbers. Previews let users verify multi-page output before download.
- Production build and type check pass cleanly on web app.
- Web project has a Vercel deployment config; user once said "deploy on worker" (hosting target ambiguous); env vars must also be set in hosting dashboard.
- Public-profile RPC callable without login (accepted warning); viewer respects owner visibility settings, hidden/empty sections omitted.
- Avatar upload size/type limits enforced server-side; auth provider separated from exported hook (Fast Refresh fix).
- Shared model type layer; modular registry pattern for dashboard sections.
- Verify Lucide icon names exist (nonexistent icons caused crashes).

## Open questions & assumptions

- Mobile app editing screens lack inputs for father's name, pin code, and highlights — web-only for now; may need parity later.
- Deployment target unclear ("on worker"); Vercel config exists — may need clarification.
- Exact avatar size/type limits not specified.
- Field-level visibility scope beyond section-level not detailed.
- Pricing page content appears placeholder — billing backend not confirmed.
- Non-Classic resume templates may need resume.io-style redesigns — not yet requested.