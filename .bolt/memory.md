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
- **Templates & Catalog merged into one "Templates" tab**: all 18 designs fetched from database, each card renders a live preview of the theme's stored HTML/CSS with sample data, grouped by Contact card / Short bio / Resume. Free designs show "Use this template"; premium show "Add to cart" with price.
- QR Share UX: "Permanent (never expires)" checkbox beside Generate; permanent shares show green "Permanent" badge and "Never expires" instead of countdown. Active shares rows have View, Share (phone share sheet / copy link), and Remove (renamed from Revoke), plus Show/Hide QR toggle with inline QR and Download PNG.
- Resume PDF tab: three preview buttons (full resume / short bio / contact card) opening pop-ups with real saved data, respecting visibility settings; header button is a neutral "Open public link".
- Responsive, accessible patterns; production-quality visuals throughout.

## Decisions, constraints & rationale

- Web and mobile share one Supabase database (all 14+ migrations applied: profiles, social links, education, work experience, templates, sharing tokens, public-profile viewing); DB changes propagate to both apps.
- Added DB fields for father's name and pin code; both save and flow to public profiles, shared links, and PDF.
- **Permanent QR root cause fixed**: DB expiry column was NOT NULL, so permanent links (no expiry) always failed; constraint relaxed and permanent generation verified working signed-in on web and mobile.
- **Mobile permanent QR made real**: previously faked with 10-year expiry; now sends true permanent flag, shows Permanent badge, offline Quick QR supports never-expiring links; mobile share rows have Show QR, View, Share, Remove.
- Themes/templates are DB-stored (HTML+CSS per template; all 18 verified to have both) and rendered as live previews.
- "Other" selections in Education and Social Links let users type a custom name (course/platform); typed value displays on resume and reopens for editing.
- Work Experience: "Key roles & achievements" panel — multiple one-line highlights ("Add line"); rendered as bullets on all free templates including Modern.
- PDF generated in-browser, code-split; multi-page flow, footer with real page numbers.
- Public-profile RPC callable without login (accepted warning); viewer respects owner visibility settings, hidden/empty sections omitted.
- Avatar upload size/type limits enforced server-side; auth provider separated from exported hook (Fast Refresh fix).
- Shared model type layer; modular registry pattern for dashboard sections.
- Verify Lucide icon names exist (nonexistent icons caused crashes).
- Web and mobile both pass typecheck/build cleanly; DB sanity checks done on permanent shares and stored themes. Mobile could not be run on-device — runtime QR/share screens should be spot-checked in Expo preview.

## Open questions & assumptions

- Mobile app editing screens lack inputs for father's name, pin code, and highlights — web-only for now; may need parity later.
- Deployment target unclear ("on worker"); Vercel config exists — may need clarification; env vars must be set in hosting dashboard.
- Exact avatar size/type limits not specified.
- Field-level visibility scope beyond section-level not detailed.
- Pricing page content appears placeholder; billing backend not confirmed (premium templates show "Add to cart" — cart/checkout flow status unverified).
- Mobile app runtime behavior (on-device QR generation, share sheet, Quick QR) not physically tested — user asked for full feature testing; recommend Expo preview verification.
- Non-Classic resume templates may need resume.io-style redesigns — not yet requested.