# TDR — Technical Design Record

Stack adapted from the spec (Next.js/D1/R2/KV/Better Auth/Cloudinary) to the project platform:

| Spec                         | Implemented                                                                             |
| ---------------------------- | --------------------------------------------------------------------------------------- |
| Next.js 15 + OpenNext        | TanStack Start v1 on Cloudflare Workers                                                 |
| D1 + Drizzle, KV             | Lovable Cloud Postgres with RLS                                                         |
| R2 ISR cache / revalidateTag | SSR per request + TanStack Query invalidation                                           |
| Better Auth RBAC             | Lovable Cloud auth + `user_roles` table + `has_role()`                                  |
| Cloudinary signed uploads    | Private `media` storage bucket, role-gated upload, long-lived signed URLs               |
| Resend email                 | Inquiries stored in DB (status STORED); email delivery pending a verified sender domain |
| Turnstile                    | Honeypot + per-IP (hashed) rate limit, 5 / 10 min; Turnstile pending keys               |

## Motion

`src/lib/motion.ts`: GSAP + ScrollTrigger via `gsap.matchMedia`; desktop ≥1024px pinned `[data-pin]` chapters with `[data-step]` + `[data-progress]`, Lenis synced to gsap.ticker; mobile `ScrollTrigger.batch` 250ms power2.out; reduced-motion skips all motion. Only transform/opacity/clip-path animate.

## Data

Tables: posts, gallery_items, site_settings (single row id=1), inquiries, user_roles.

## Production hardening

### Scrollbar styling

All overflow containers carry styled scrollbars (WebKit thin thumb + Firefox `scrollbar-width: thin`), per `docs/DESIGN.md` scrollbar tokens. Applied to mobile menu (`#mobile-nav`) and regulatory horizontal track (`[data-hscroll]`).

### Meta prompt & TDD

All prompts converted to `META_PROMPT.md` meta prompt for review before implementation. TDD mandatory: failing unit + integration tests written first, then implementation. Tests live in `src/**/*.test.{ts,tsx}`; run via `npm run test`.

### Unslop audit

Zero unstyled scrollbars; zero gradients/orbs/emojis/sparkles/icon-in-circle grids outside DESIGN exceptions. Editorial layouts verified across all public routes at desktop + phone, reduced motion on/off (see `docs/SCROLL-VERIFICATION.md`).
