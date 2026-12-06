# public-profile

Renders the permanent public biodata page at `/p/:publicId`.

- Fetches **only** through the `get_public_profile` RPC — never queries the profiles table directly.
- Resolves the visual template through the shared registry in `core/utils/templateRegistry` (default: classic). This module never imports `modules/templates`.
- Shows "Profile not available" for missing or inactive profiles, with a loading skeleton while fetching.
- Reuses `core/ui/BiodataViewer` for the template render, sticky mobile action bar (Save Contact .vcf, call/email/WhatsApp, social icon buttons, Share, signup link), Open Graph tags, and the ad banner.

> Note: the permanent `/p/` link returns **contact-level** data only (name, photo, headline, phone, visible social links). Time-limited richer sharing lives in `modules/sharing` via `/s/:token`.
