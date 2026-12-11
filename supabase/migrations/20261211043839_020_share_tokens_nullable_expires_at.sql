/*
# Allow permanent share tokens (make expires_at nullable)

1. Problem
- Tapping "Generate QR" with the "Permanent (never expires)" checkbox ticked
  always failed with "null value in column expires_at violates not-null constraint".
- Permanent links are modelled as expires_at = NULL, but the column was created
  NOT NULL in the original sharing migration and never relaxed.

2. Modified tables
- `share_tokens`: drop the NOT NULL constraint on `expires_at`.
  Row shape, data and existing tokens are untouched. All existing rows keep
  their expiry timestamps.

3. Why this is safe
- Dropping a NOT NULL constraint never loses data; it only permits the NULL
  marker that the permanent-share feature (migration 016) already expects.
- `get_shared_profile` treats NULL expires_at as never-expiring, and the UI
  shows "Permanent" / "Never expires" for those rows.
*/

ALTER TABLE share_tokens ALTER COLUMN expires_at DROP NOT NULL;
