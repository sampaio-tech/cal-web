# Public catalog contract

The current build exports tool metadata only. Fetch /catalog/manifest.json with revalidation. Schema version 1 supplies a lowercase SHA-256 version and same-origin /catalog/objects/{version}.json path. Validate the exact UTF-8 response bytes against the digest and validate the schema before switching. Each tool has a stable id, locale, relative path and display name. The object is deterministic and cacheable for one year. The manifest must revalidate. Require origin ETag support and verify conditional GET and 304 behavior before enabling production traffic. A hash is a content identifier, not authentication.

Publish immutable objects first, verify their availability, then atomically replace the manifest. Retain previous objects for rollback and cached clients. Revalidate once per refresh with bounded retries and retain the last validated snapshot on error. The local generator writes the manifest after objects. No remote publisher or backend endpoint is configured.

Future food, recipe and exercise projections require a separate schema, source attribution, license, data version and stable identifiers. Keep per-100-gram nutrients separate from validated portion mappings. Mark unresolved recipe ingredients explicitly and omit incomplete totals. Link deterministically after ingestion. Exercise estimates need cited intensity data and population limits. Partition by locale and category with bounded cursor pages and search shards. Rebuild changed partitions and dependent recipes only.

Never include diaries, measurements, account identifiers, tokens, uploads or private references. Authorization, writes and ingestion remain server responsibilities.
