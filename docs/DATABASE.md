# Database

Supabase (Lovable Cloud) Postgres. Drizzle owns DDL; runtime access is through Supabase JS clients (there is no Drizzle client in `src/`).

## Schema

`drizzle/schema.ts` defines:

| Table | Purpose | Notable columns |
|---|---|---|
| `posts` | Insights articles | `slug` (unique), `status` (draft/published), `cover_url`, SEO fields |
| `gallery_items` | Gallery images | `image_url`, `photo_key`, `sort_order`, `is_published`, `category` |
| `team_members` | Leadership | `name`, `role`, `bio`, `photo_url`, `photo_key`, `sort_order`, `published` |
| `site_settings` | Singleton row id=1 | `gtm_id`, `ga4_id`, `meta_pixel_id`, `bing_verification`, `google_verification`, `google_maps_embed_url` |
| `inquiries` | Contact submissions | `full_name`, `email`, `sector` (FI/DNFBP), `service_interest`, `delivery_status`, `ip_hash` |
| `user_roles` | RBAC | `app_role` enum: `super_admin` \| `editor` |

## Migrations

`drizzle/migrations/`:

- `0000_mentamark_cms.sql` — tables, `app_role`, `user_roles`, `has_role()`/`is_staff()` security-definer SQL functions, RLS policies, first-signup-becomes-super_admin trigger, `touch_updated_at` triggers.
- `0001_media_policies.sql`, `0002_tighten_public_reads.sql`, `0003_team_media.sql` — media bucket + read tightening.

Config in `drizzle.config.ts` (dialect postgresql, out `./drizzle/migrations`, URL from `LOVABLE_DB_MIGRATION_URL`).

## RLS model

- Public (anon): SELECT only on published rows (`posts.status='published'`, `team_members.published`, `gallery_items.is_published`); INSERT on `inquiries`; no reads of inquiries; no `site_settings.contact_recipient_email` exposure (public server function omits the column explicitly).
- Staff (`is_staff()`): full read/write on CMS tables.
- `site_settings` writes: `super_admin` only.

## Known issue

`drizzle/schema.ts` imports from `drizzle-sequel/pg` — likely a typo of `drizzle-orm/pg-core`. The generated migration SQL is correct; fix the import before generating new migrations.

Related: `docs/AUTH.md`, `docs/API.md`, `docs/SECURITY.md`.

## Seed content

`drizzle/migrations/0004_blog_seed_posts.sql` inserts three published articles for `/insights`. It is idempotent (`on conflict (slug) do nothing`). Every fact in the articles comes from the Company Profile. Apply it with the same mechanism as the other migrations; the blog list stays empty until it is applied.
