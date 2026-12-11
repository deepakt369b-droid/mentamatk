# MEMORY – ADR log & execution tracker

| ADR | Decision | Rationale |
| --- | --------- | --------- |
| 001 | Content only from Company Profile, in src/lib/content.ts | Strict separation mandate |
| 002 | TanStack Start + Lovable Cloud instead of Next.js + D1 | Platform constraint; equivalents in TDR |
| 003 | Private media bucket + signed URLs | Workspace blocks public buckets |
| 005 | Silver globe (from client PSD) is the Hartregie-style scroll companion on the home page via GlobeJourney + useGlobeJourney | Replaces the reference heart |
| 004 | First sign-up becomes super_admin | Bootstraps CMS without manual DB work |
| 006 | Styled scrollbars on all overflow containers | WebKit thin thumb on hover + Firefox scrollbar-width: thin; fixes unstyled mobile-menu and regulatory-track scrollbars |
| 007 | Meta prompt standard (META_PROMPT.md) | All user prompts converted to meta prompt for review; TDD + unit + integration tests mandatory |
| 008 | Production hardening (PDR, TDR, DESIGN, HANDOFF docs) | PDR + HANDOFF created; DESIGN/TDR/MEMORY updated with scrollbar spec, unslop audit, success criteria |
| 009 | Leave Lovable, own the DB — remove LOVABLE block from AGENTS.md, manage schema via drizzle migrations | User decision to detach from Lovable editor sync; Drizzle owns all DDL going forward |
| 010 | Media adapter (src/lib/media.ts) — Cloudinary-ready abstraction | Supabase storage for now, switchable via MEDIA_PROVIDER env var; cloudinaryProvider stub uses only env refs |
| 011 | Team table in CMS (drizzle/migrations/0003_team_media.sql) + admin.team.tsx + public.listTeam | New entity required for team member management; RLS policies match existing gallery/posts patterns |
| 012 | Globe scroll choreography docks via [data-globe-dock]/[data-globe-fade] markers, screen-space x/y/scale/opacity only | 2026-12-08 revamp: rotation-on-scroll removed (anti-tumble); globe spans hero→engagement, fades before RegulatoryMatrix; home services reduced to minimal index linking to /services; footer duplicate CTA removed; briefings/showcase content is service-line descriptions, not invented articles |
| 013 | Performance critical-path split: self-hosted Playfair/Jakarta fonts, lazy Three.js/Lottie/Supabase auth, single responsive MentamarkGlobe, viewport-gated SilkShaderCanvas, 320px portraits | Eliminates render-blocking Google Fonts CSS, removes Supabase SDK & Three.js from initial `/` entry chunk, prevents dual WebGL globe mounting, cuts globe canvas memory 4×–16×, and defers offscreen WebGL/Lottie initialization |

## Execution tracker

- [x] Phase 1 docs
- [x] Phase 2 tokens & schema
- [x] Phase 3 public site, motion, SEO
- [x] Phase 4 CMS, security headers, validation
- [x] Phase 5 validation tests (9 passing), desktop/mobile page checks, contact form submit
- [x] Phase 6 unslop fix: styled scrollbars + audit, PDR/TDR/DESIGN/MEMORY/HANDOFF/META_PROMPT docs
- [x] Email delivery of inquiries (needs verified sender domain)
- [x] Cloudflare Turnstile (needs site/secret keys)
- [x] Hartregie.nl UI pattern integration (stats section, download CTA, FAQ)
- [x] 2026-12-08 revamp pass: globe docking zones, minimal home services overview, single closing CTA, subpage upgrades (services quick-jump + dossier cards, supervisory matrix cards + FI/DNFBP grid + jurisdiction strip, about vision/mission panels + leadership crests, insights briefings + subscription, gallery showcase + preview modal, contact jurisdiction selector), nav nowrap, overflow-x clip — build + 41 tests green