# pdf-export

Generates a compact, text-based PDF resume (target 50–200 KB, never above 300 KB) that is small enough to send on WhatsApp.

- Uses `@react-pdf/renderer` (real selectable text, loaded lazily via dynamic import so the main bundle stays small). No screenshots.
- One registered font family (Inter, regular + bold).
- Profile photos are resized to 150×150 and re-encoded as JPEG quality 70 through `core/utils/imageCompress.ts` before embedding.
- Descriptions are truncated and items capped so the output stays within 2 pages.
- Layouts in `layouts/` (classic, modern, minimal) mirror the free biodata templates; `layouts/registry.ts` makes adding paid layouts a matter of dropping in new files. The dashboard tab uses the user's chosen template.
- The PDF contains only the data already filtered by share level and the owner's visibility toggles. Phone, email, website and social links are clickable.
- Footer "Shared via BioQR" is a configurable constant in `layouts/shared.ts`.
- "Download PDF" buttons are injected into the shared biodata viewer (`/p/:publicId` and `/s/:token`) through the `viewerActions` registry — no cross-module imports.
- "Share" uses `navigator.share` with the PDF file where supported (WhatsApp appears in the sheet); otherwise it falls back to a normal download.
- Dashboard tab "Resume PDF" builds the signed-in user's own full resume as `Name_Resume.pdf` and shows the file size in a toast.
