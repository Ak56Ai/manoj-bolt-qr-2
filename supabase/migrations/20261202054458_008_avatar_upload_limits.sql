/*
# BioQR – Avatar upload limits

## Summary
Tightens the existing public `avatars` bucket so the storage layer enforces the same
limits as the profile photo picker. This protects the bucket even when a caller does
not use the app interface.

## Modified storage bucket
- `avatars`
  - Maximum file size: 2 MiB
  - Allowed content types: JPEG, PNG, WebP

## Security
- Existing per-user-folder upload policies remain unchanged.
- Public read remains enabled so published profile photos can render.
*/

UPDATE storage.buckets
SET file_size_limit = 2097152,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp']::text[]
WHERE id = 'avatars';
