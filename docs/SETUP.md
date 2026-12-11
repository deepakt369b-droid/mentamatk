# Setup

## Prerequisites

- Node 20+ (or Bun; both `package-lock.json` and `bun.lock` exist — pick one package manager and stick with it)
- Supabase (Lovable Cloud) project credentials

## Environment

| Variable | Where used | Purpose |
|---|---|---|
| `VITE_SUPABASE_URL` / `VITE_SUPABASE_PUBLISHABLE_KEY` | browser client (`src/integrations/supabase/client.ts`) | Public data reads |
| `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` | server-only (`client.server.ts`) | Inquiry inserts, admin writes (bypass RLS) |
| `MEDIA_PROVIDER` | `src/lib/media.ts` | `supabase` (default) or `cloudinary` |
| `LOVABLE_DB_MIGRATION_URL` | `drizzle.config.ts` | DDL migrations |

## Run

```bash
npm install
npm run dev        # dev server at http://localhost:8080
npm run build      # production build (nitro → Cloudflare Workers)
npm run preview
npm test           # vitest run
npm run lint       # eslint
npm run format     # prettier
```

## Deploy

Cloudflare Workers via `@lovable.dev/vite-tanstack-config` (nitro cloudflare preset). There is no `wrangler.toml`; deploy runs through the Lovable pipeline. Do not add `ssr.external`, `resolve.external`, or compression plugins to `vite.config.ts` — the SSR entry is `src/server.ts` (error wrapper).

## Database changes

1. Edit `drizzle/schema.ts` (fix the `drizzle-sequel/pg` import typo to `drizzle-orm/pg-core` first if generating new migrations).
2. Generate + apply with drizzle-kit using `LOVABLE_DB_MIGRATION_URL`.
3. RLS policies live in the migration SQL — new tables need policies in the same migration.

Related: `docs/DATABASE.md`, `docs/ARCHITECTURE.md`.

## Seeded content

After the schema migrations, apply `drizzle/migrations/0004_blog_seed_posts.sql` to get the three starter articles on `/insights`.
