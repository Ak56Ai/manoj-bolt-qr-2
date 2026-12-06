# sharing

Time-limited, revocable share links and QR codes.

- Dashboard tab "Share QR" (order 0): pick a level (Contact / Short bio / Full resume), pick an expiry, generate a QR for `{origin}/s/{token}`, copy or download it, and manage active shares (view counts, revoke).
- Public route `/s/:token`: fetches **only** through the `get_shared_profile` RPC and renders the owner's chosen template via `core/ui/BiodataViewer`, with the shared-level badge and the shared action bar.
- Links stop working automatically at expiry or when revoked; tokens live in the `share_tokens` table (owner-scoped RLS, no public access).
- Database functions: `create_share_token` (authenticated only, max 30/hour/user) and `get_shared_profile` (public). The permanent `/p/:publicId` link returns contact-level data only.
