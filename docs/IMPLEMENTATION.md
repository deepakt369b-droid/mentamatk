# Implementation status

Living tracker. Historical decisions live in `docs/MEMORY.md`; the plan source is `roadmap.md`.

## Done

- Editorial redesign of all public routes; content single-sourced in `src/lib/content.ts`.
- Scroll system in `src/lib/motion.ts` (GSAP matchMedia, reduced-motion revert, WebKit-safe native scrolling; QA log in `docs/SCROLL-VERIFICATION.md`).
- Three.js globe: procedural textures, InstancedMesh wordmark ring, 23.5° axial tilt, scroll-velocity spin boost, sticky overlay stage on desktop that travels with scroll and releases after KeyFigures.
- Globe lifecycle: async mount guarded by a `disposed` flag, leftover canvases removed before mount, `ScrollTrigger.refresh()` after late mount — navigating away and back shows exactly one globe with working motion.
- SEO: per-route `head()` with canonical + JSON-LD (Organization, Person, Service, FAQPage), `sitemap.xml` and `robots.txt` server routes.
- CMS: Supabase tables + RLS (see `docs/DATABASE.md`), admin screens, media provider abstraction (see `docs/INTEGRATIONS.md`).
- Content refresh aligned to the Company Profile PDF: proof points (70+ / Ex-Regulator / End-to-End), section titles, service blurbs, full leadership bios, closing CTA.

## Done, 7 Dec 2026 revamp

- Wordmark rebuilt as merged extruded glass geometry (see `docs/ARCHITECTURE.md`).
- Hero reduced to headline, one support line and two buttons.
- Tinted-card layout replaced by rules and columns across home, About, Services and Regulatory landscape.
- Engagement chapter pins and steps through 01–05.
- Team section: lanyard badge rail (`team-lanyard-rail`) with initials discs on home; full bios on `/about`.
- Blog: three seed articles in migration `0004`, reading time, `BlogPosting` JSON-LD.
- Canonical URLs fixed on every route.
- Tests: 41 passing.

## Waiting on the client

- Approved testimonial quotes (section renders nothing until then).
- Confirmation of the four job titles in `leadership[].role`; they are derived, not verbatim from the profile.
- Applying migration `0004_blog_seed_posts.sql`.

## In progress / known issues

- `admin.team.tsx` type errors (Supabase row type vs `TeamMember[]`) — pre-existing.
- Some server functions still use `.inputValidator()`; migrate to `.validator()` if the deprecation warning appears.
- Real macOS/iOS Safari verification of the sticky globe overlay (see `roadmap.md`).

## Pending

- Cloudinary provider implementation (`src/lib/media.ts` stub).
- Article/gallery scroll effects from `roadmap.md`.

Related: `docs/FEATURE-DEVELOPMENT.md`, `docs/TESTING-QA.md`.
