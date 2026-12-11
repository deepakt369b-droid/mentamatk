# HANDOFF â€” MÃ«ntamark Web Platform

**Project:** MÃ«ntamark Global Consulting FZC LLC â€” public compliance advisory website + CMS  
**Platform:** TanStack Start v1 on Cloudflare Workers (Lovable Cloud Postgres + RLS)  
**Handed to:** Production maintenance / next development cycle  
**Date:** 25 November 2026

---

## 1. What was built

- **Public site:** 11 routes (home, about, services index + 8 detail pages, regulatory landscape, insights index + article, gallery, contact)
- **CMS:** `/admin` with blogs, gallery, SEO & tracking settings, inquiries; roles `super_admin` / `editor`
- **Design system:** `src/styles.css` (oklch tokens), editorial/Unslop direction, GSAP + ScrollTrigger motion
- **Data:** posts, gallery_items, site_settings (id=1), inquiries, user_roles
- **Auth:** Lovable Cloud auth + `user_roles` table + `has_role()` / `is_staff` server-side checks

## 2. Key files

| File                          | Purpose                                                    |
| ----------------------------- | ---------------------------------------------------------- |
| `src/lib/content.ts`          | Single source of truth for all factual company copy        |
| `src/lib/validation.ts`       | Zod schemas + regex for tracking IDs, inquiries, slugs     |
| `src/lib/public.functions.ts` | Read-only public server fns + inquiry submit (server-side) |
| `src/lib/motion.ts`           | `useScrollMotion`, `useLenis`, `useGlobeJourney`           |
| `src/styles.css`              | Design tokens + utilities (btn, field, link-underline)     |
| `src/components/site/`        | Site-specific: header, footer, hero, sections, globe       |
| `src/components/ui/`          | Radix-based primitives                                     |
| `src/routes/`                 | File-based TanStack Start routes                           |
| `src/routes/_authenticated/`  | Admin screens                                              |

## 3. Outstanding / pending items`n| Item                             | Status          | Blocker                                             |\n| -------------------------------- | --------------- | --------------------------------------------------- |\n| Download brochure CTA            | Done            | Part of hartregie.nl UI pattern integration`n| FAQ Section                      | Done            | Part of hartregie.nl UI pattern integration`n| Key Figures section              | Done            | Part of hartregie.nl UI pattern integration`n|

| Item                             | Status          | Blocker                                             |
| -------------------------------- | --------------- | --------------------------------------------------- |
| Email delivery of inquiries      | Not implemented | Needs verified sender domain (Resend/SMTP)          |
| Cloudflare Turnstile             | Not implemented | Needs site/secret keys                              |
| Published article motion         | Unverified      | No published article content (would invent content) |
| Gallery photo motion             | Unverified      | No gallery content (would invent content)           |
| Actual Safari macOS/iOS hardware | Not checked     | WebKit available, not Apple hardware                |

## 4. How to develop

```sh
git clone <repository-url>
cd <repository-name>
npm i          # or bun i
npm run dev    # vite dev
npm run build  # vite build
npm run test   # vitest run
npm run lint   # eslint .
```

Environment variables required: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, service-role client configured in `@/integrations/supabase/client.server.ts`.

## 5. How content changes

- **Company facts:** edit only `src/lib/content.ts` â€” never invent stats/testimonials
- **CMS content:** via `/admin` (blog posts, gallery, settings, inquiries)
- **Design tokens:** `src/styles.css` â€” brand palette, spacing, radii, durations
- **Editorial rules:** `docs/DESIGN.md` â€” no gradients/orbs/emojis/sparkles/icon-circle grids
- **Motion rules:** `src/lib/motion.ts` + `docs/SCROLL-VERIFICATION.md`

## 6. Testing standard

All future changes follow `META_PROMPT.md`:

- TDD: write failing unit/integration test first, then implement
- Unit tests: `src/**/*.test.{ts,tsx}` with vitest + jsdom + testing-library
- Integration tests: cover full user flows (contact submit, navigation, CMS write paths)
- Run `npm run test` before any merge

## 7. Deployment

- Platform: Lovable Cloud / TanStack Start on Cloudflare Workers
- Build: `vite build` â†’ static + SSR assets
- RLS policies and migrations managed via Lovable (do not edit `supabase/migrations/` or `drizzle/` by hand)

## 8. Contacts

- Client: MÃ«ntamark Global Consulting FZC LLC, SPC Sharjah, UAE
- Email: info@mentamark.com
- Phone: +971 56 181 9482

