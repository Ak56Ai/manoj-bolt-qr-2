# Project memory

## Product intent & audience

- BioQR: digital resume / contact-sharing profile platform (Vite + React).
- Users build modular biodata profiles and share public links (QR implied by name).
- Audience: individuals wanting a shareable digital identity with privacy controls.
- Full product site: marketing homepage, How to Use, Connect with People, Share QR docs, Integrations (public links/API), Jobs, Pricing, About Us — 5–6+ sections per page.
- Resume PDF download is a core feature, available from public profile pages and shared-link viewer.
- User wants resume templates to look like www.resume.io-style polished designs; Classic template redesigned to match a user-provided reference image.
- Public `/p/...` profile pages must render as a full resume (education, work experience, about, website/location, contacts, social links, selected template), not contact-only.

## Brand personality & voice

- Professional, modern, production-grade polish; not template-like.
- Cohesive product via shared site header (mobile menu) and footer.
- Concise UI copy; errors surfaced clearly to users.

## Visual design & UX direction

- Lime-and-black palette for site; Classic resume template: two-column layout with dark sidebar, circular profile photo/initials, yellow accent line, uppercase section headings, timeline-style Experience/Education entries.
- Dashboard sections (registry pattern): Basic Info (completion %, square avatar), Social Links (URL hints, reordering), Education, Work Experience (entry cap 20), Resume PDF tab.
- Marketing pages: hero, feature grids, CTAs, step-by-step guides, plan comparison tables, team/values sections.
- Responsive, accessible patterns; production-quality visuals throughout.

## Decisions, constraints & rationale

- Supabase backend with RLS and ownership policies; callable helpers and inherited privileges locked down.
- Public-profile RPC intentionally callable without login (accepted warning).
- Public profile RPC updated to return visible resume sections (education, work history, etc.) alongside contact data; viewer respects owner visibility settings — hidden/empty sections are omitted.
- Local SQL directory not written; migrations applied via the database migration tool only.
- Avatar upload size/type limits enforced server-side.
- Password-reset flow surfaces errors to the user.
- Auth provider separated from exported hook (Fast Refresh fix).
- Shared model type layer; modular registry pattern for dashboard sections.
- PDF: generated in-browser via a PDF library, code-split so it loads only on download. Classic PDF export matches live template style; content flows across multiple pages (no fixed one-page limit); footer shows actual page number. Shared footer API callers updated for compatibility.
- Verify Lucide icon names exist (nonexistent e.g. `CheckClock` caused a dashboard crash); removed unused calendar icon after redesign.
- TS checks, lint (4 harmless dev-mode warnings), and production build pass cleanly.

## Open questions & assumptions

- Other resume templates (beyond Classic) may need similar resume.io-style redesigns and multi-page support — not yet requested explicitly.
- QR code generation/sharing mechanism not confirmed beyond naming and a "Share QR" docs page.
- Exact avatar size/type limits not specified.
- Profile visibility toggle scope (field-level vs section-level) partially confirmed: education/work visibility is respected on public pages; finer field-level scope not detailed.
- Pricing page content appears placeholder/marketing copy — billing backend not confirmed.