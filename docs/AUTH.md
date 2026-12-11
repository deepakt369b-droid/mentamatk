# Auth & access control

## Public site

No auth. All public reads go through `src/lib/public.functions.ts` with the publishable (anon) Supabase key; RLS is the gate.

## Admin (`/admin`)

- Route tree `src/routes/_authenticated/` — `route.tsx` sets `ssr: false` and runs `beforeLoad`: `supabase.auth.getUser()`; no user → `redirect({ to: "/auth" })`. The user object is returned in route context.
- `/auth` (`src/routes/auth.tsx`) is the public sign-in route.
- Screens: `/admin` (index), `/admin/gallery`, `/admin/inquiries`, `/admin/posts`, `/admin/settings`, `/admin/team`.

## Roles

Database-level RBAC (no role logic in app code):

- `app_role` enum: `super_admin`, `editor`.
- `user_roles` table + `has_role()` / `is_staff()` security-definer SQL functions (migration `0000_mentamark_cms.sql`).
- First sign-up automatically becomes `super_admin` (bootstrap trigger) — lock this down after the first admin exists.
- Server-side enforcement: `requireSupabaseAuth` (`src/integrations/supabase/auth-middleware.ts`) validates the JWT from the `authorization` header on admin server functions; row-level security does the role checks.

## Session handling

- Browser client (`src/integrations/supabase/client.ts`): `persistSession` + `autoRefreshToken`; custom fetch sets `apikey`, strips opaque-key Bearer headers, and on the server rewrites the public URL to `SUPABASE_URL`.
- Server admin client (`client.server.ts`): `SUPABASE_SERVICE_ROLE_KEY`, bypasses RLS. Must only be dynamically imported inside server handlers — never ship it to the browser.

Related: `docs/SECURITY.md`, `docs/DATABASE.md`.
