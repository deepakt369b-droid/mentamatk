# Méntämark Global Consulting — Website + CMS

Build the scroll-animated corporate site and protected admin CMS described in the spec, using only the company facts from the document (no invented stats or testimonials) and the hartregie.nl-style token system (Roboto; deep teal #004d49 / #002a28, green #068466, black, white, mint #05d893).

## Stack adaptation (important)

The spec names Next.js + Cloudflare D1/R2/KV + Better Auth. This project runs on TanStack Start (deployed to Cloudflare Workers) with Lovable Cloud, so the equivalents are:

- Database, login (admin / editor roles), file storage -> Lovable Cloud (replaces D1, KV, R2, Better Auth, Cloudinary)
- Contact emails -> Lovable built-in email (Resend can be swapped in later with an API key)
- Turnstile -> added later once you supply site/secret keys; until then: honeypot + rate limit
- GitHub Actions / wrangler / OpenNext config -> not needed; Lovable publishes and syncs to GitHub
  Everything else (design rules, motion rules, content, SEO, security) is followed as written.

## Phase 1 — Docs

`/docs` with PRD, TDR (adapted stack), DESIGN, SECURITY, SEO, MEMORY (ADR log + execution tracker).

## Phase 2 — Design system

Tokens in `src/styles.css` (oklch versions of the spec palette, spacing 8.32–127.64px, radii 2–33.28px, 200/250ms durations). Roboto via head link. Unslop rules: no gradients/orbs/emojis/icon-in-circle grids; numbered editorial type, hairline dividers; buttons/inputs with all 7 states.

## Phase 3 — Public site (routes, each with own SEO head)

- `/` — black hero, proof points, pinned 01–08 service index, regulatory matrix, pinned 5-step engagement, sectors, 6 differentiators, CTA
- `/about` — vision, mission, values, leadership (4 profiles, Person schema)
- `/services` + `/services/$slug` (8 pages; Gap Assessment page has pinned 5-stage remediation flow)
- `/regulatory-landscape` — full matrix (accordions on mobile)
- `/insights` + `/insights/$slug` (blog from CMS, Article schema)
- `/gallery`, `/contact` (form -> stored inquiry + email to recipient, Google Map embed from settings)
- Sitemap and robots server routes; ProfessionalService/Organization JSON-LD; Bing/Google verification metas and GTM/GA4/Meta Pixel loaded only from validated IDs in settings.

Motion: GSAP + ScrollTrigger + Lenis on desktop (≥1024px) with pinned chapters; native scroll + batch reveals on mobile; transform/opacity/clip-path only; full reduced-motion fallback.

## Phase 4 — Admin CMS (`/admin`, sign-in required)

- Roles: super_admin, editor (separate roles table)
- Blogs: create/edit/publish, cover image upload, slug, SEO fields
- Gallery: upload, caption, order
- SEO & Tracking (super_admin): site title/description, GTM, GA4, Meta Pixel, Bing, Google verification, Maps embed, contact recipient email — all strictly validated (no raw script fields)
- Inquiries: list, view, delivery status
- Security headers (CSP, HSTS, frame, referrer) via server middleware; input validation with Zod everywhere.

## Phase 5 — Verification

Tests for validation rules (tracking ID formats, contact form), Playwright checks of desktop + mobile + admin flow, accessibility pass; results logged in MEMORY.md.

## Technical details

- Tables: posts, gallery_items, site_settings (single row), inquiries, user_roles (+ has_role function), RLS: public reads only published posts/gallery; inquiries insert via server function only; admin writes gated by role.
- Storage bucket `media` (public read, role-gated write).
- First admin: you sign up, then I grant super_admin to that account.
