/*
# Enable pgcrypto for share-token generation

1. Plain-English summary
The `create_share_token` function generates a random 48-character URL-safe
token using `gen_random_bytes`, which is provided by the `pgcrypto` extension.
This migration enables that extension so token creation works.

2. Changes
- CREATE EXTENSION IF NOT EXISTS pgcrypto (trusted, no data changes).
*/

CREATE EXTENSION IF NOT EXISTS pgcrypto;
