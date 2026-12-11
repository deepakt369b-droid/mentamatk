# API (server functions)

All server functions live in `src/lib/public.functions.ts` (public, anon) and `src/lib/admin.functions.ts` (authenticated). They are TanStack `createServerFn` handlers; the browser never touches the database directly for writes.

## Public functions

| Function | Method | Input validation | Behaviour |
|---|---|---|---|
| `getSiteSettings` | GET | — | Settings row id=1; explicitly omits `contact_recipient_email` |
| `listPublishedPosts` | GET | — | Published posts, limit 100, newest first; adds `reading_minutes` (words / 200) and never returns `body` |
| `getPublishedPost` | GET | `.inputValidator` (zod: slug 1–120 chars) | Single published post by slug |
| `listGallery` | GET | — | Gallery items ordered by `sort_order` |
| `submitInquiry` | POST | `.inputValidator` = `inquirySchema.parse` | Honeypot `website` must be empty; SHA-256 hashed-IP rate limit (5 per 10 min, `cf-connecting-ip`/`x-forwarded-for`); inserts via dynamically imported `supabaseAdmin`; sets `delivery_status: "STORED"` |
| `getOrigin` | GET | — | Request origin (honours `x-forwarded-host` on localhost) |
| `listTeam` | GET | — | Published `team_members` by `sort_order` |
| `listLatestPosts` | GET | `.inputValidator` (optional limit 1–100) | Recent published posts |
| `getTeamMember` | GET | `.inputValidator` (`{id}`) | Single team member |

## Admin functions

| Function | Method | Guard | Behaviour |
|---|---|---|---|
| `updateSiteSettings` | POST | `.middleware([requireSupabaseAuth])` + `siteSettingsSchema.parse` | Writes `site_settings` id=1 through the user's authenticated client; RLS restricts to `super_admin` |

## Validation schemas (`src/lib/validation.ts`)

- Tracking-ID regexes: `GTM_RE` (`GTM-[A-Z0-9]{4,10}`), `GA4_RE` (`G-[A-Z0-9]{6,12}`), `PIXEL_RE`, `VERIFY_RE`, `MAPS_RE` (strict Google Maps embed URL).
- `siteSettingsSchema` / `SiteSettingsInput`, `inquirySchema` / `InquiryInput` (includes the honeypot and the FI/DNFBP sector enum), `slugify()`.

## Notes

- `.inputValidator()` is the current TanStack API; some handlers still use it while newer code may use `.validator()` — if the framework deprecation warning appears at build time, migrate the remaining call sites.
- Media uploads go through `src/lib/admin-hooks.ts` (`uploadMedia`) using the provider in `src/lib/media.ts`.

Related: `docs/DATABASE.md`, `docs/AUTH.md`, `docs/INTEGRATIONS.md`.
