# marketing

Public-facing website pages (no sign-in required):

- `/` — homepage: hero, capability grid, share-level explainer, audience cards, trust strip, CTA.
- `/how-to-use` — four-step product tour, sharing modes, feature list, FAQ accordion.
- `/connect` — ways to share (messaging, events, meetings, communities), etiquette tips, related-feature grids.
- `/share-qr` — documentation for the Share QR tab: levels, expiry rules, workflow, security notes.
- `/integrations` — built-in and third-party integrations, open-standards explainer.
- `/jobs` — job-application toolkit: workflow, share levels for hiring, checklist.
- `/pricing` — free vs. premium plans, comparison table, FAQ-style feature grid.
- `/about` — mission, values, principles, links to other pages.

All pages share `core/ui/SiteLayout` (header nav, footer, hero, feature-grid and CTA building blocks). This module renders marketing content only — it never touches the database.
