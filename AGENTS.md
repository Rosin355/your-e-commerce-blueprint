# Architecture rules

- Integrate Product Editor releases as an explicit Admin-only delta on the current published baseline; preserve unrelated archive and storefront files to avoid stale snapshot regressions.
- Initial V3 sheet generation makes one provider call and derives SEO/tag candidates locally; targeted revisions alone invoke additional AI so operator consent matches consumption.
- Mount one SSNTL Toaster at the application root and route Admin operation feedback through operationFeedback, so progress and receipts cannot duplicate notification surfaces.
- Automatic cost reads have error-only feedback; explicit refresh owns its receipt, while catalog query signals delimit the shared Island so cancelled reads never display stale errors.

- Legacy privileged export, enrichment, image, collection and connection tools must await `denyUnlessAdmin` before reading input or contacting providers; it delegates to the existing verified-token/database-admin-role check to preserve staff access without trusting client claims.
- Security endpoint regression tests execute actual handlers with closed synthetic providers; production mutations and paid AI must never be used to validate an authorization fix.
- Role predicates allow only self checks, verified service-role claims, or the postgres session identity; use session_user rather than SECURITY DEFINER current_user to prevent owner-based authorization bypass.
- Confirmed-fact descriptions use evidence-indexed editorial sections rendered through the shared HTML sanitizer; provider failures fail closed and invalid sections are excluded with typed reviewer warnings, because AI proposals must remain separate from manually approved drafts.
- Gallery/format reads use a lean paginated Shopify query after the existing scoped grant and family identity checks; mutation snapshots retain their stricter completeness limits to avoid requiring shipping data for display.
- New drafts require per-field botanical acknowledgement, local persisted-field read-back and registry-derived metafields with paginated live definitions and post-create read-back; recovery compares only with existing scoped approval and no new sync grant or create, because draft success must not hide omissions or imply publication.
- The private Woo archive uses service-only RPCs, verified current Auth identities, dedicated per-user archive grants and committed audit read-back; direct table grants remain revoked to prevent bypassing the archive handler.
- Archive-only releases use the verified public frontend baseline plus the archive delta; unpublished editor source is preserved separately rather than silently shipped with an unrelated release.- Historical Woo archive import from the Admin UI is owner-only, checked server-side by a pinned owner UUID + grant + admin role RPC; the CSV is parsed in-browser and only 5 minimized fields are sent, to avoid storing source files anywhere.

- V3 article citations are per source atom (stable analyzeFacts index) and validated sentence by sentence; raw-output audits are never re-validated, so coverage and provider-omission metrics cannot be inflated by row sharing or validator rejections.

- Botanical workspace documents and immutable revisions remain separate from synchronizable product values; the verified Edge gates and transactional budget protect editing without Shopify side effects.
- Enable the authorized botanical frontend through one shared flag with an explicit false rollback override; keep the server workspace flag independent so UI rollback does not remove drafts or accounting.
- Candidate migrations imported from GitHub are kept as unexecuted reference copies under docs/release until applied with the Lovable migration tool; drizzle/migrations is writable only by applying.

- Transfer botanical revisions through a separate field-by-field projection with the source draft identity as the catalog request key; this preserves manual values and recovers the same Shopify operation without duplicate creation.
- Derive contextual workflow guidance from saved revision, pending proposals and existing capabilities; retain the product identity on catalog return and require an empty-by-default field selection before Shopify sends, so guidance cannot imply approval or synchronization.
- Lifecycle preview omits shipping profiles from its preliminary snapshot, while mutations retain them; a read-only channel check must not require unrelated shipping access.

- Cross-author access to private botanical drafts lives in a separate Admin-role, select-only module with a closed request shape; the editor workspace owner checks stay untouched so oversight can never become a write or impersonation path.

- Editorial category reads and writes run through one dedicated module on a single pinned Shopify API version and never load price, inventory or shipping data; category access must not depend on unrelated provider scopes.
