# PDR — Product Design Requirements

**Client:** Mëntamark Global Consulting FZC LLC (SPC, Sharjah, UAE)
**Product:** Public compliance advisory website + CMS (`/admin`)
**Status:** Production target
**Design authority:** `docs/DESIGN.md` (tokens + editorial direction), `src/lib/content.ts` (all factual copy)

---

## 1. Product purpose

A professional, inspection-ready digital presence for a UAE regulatory compliance and risk advisory firm. The site must convey exactness, composure, and accountability — never marketing flourish. Every factual claim originates from the Company Profile in `src/lib/content.ts`. No invented testimonials, stats, or claims.

## 2. Audience

- UAE Financial Institutions (banks, exchange houses, finance companies, PSPs/fintechs, insurers, securities firms, VASPs)
- UAE DNFBPs (real estate brokers, precious metals/stones dealers, auditors/accountants, corporate service providers, lawyers/notaries)
- Regulators and supervisors (CBUAE, FIU, EOCN, SCA, DFSA, FSRA, VARA, MoE, MoJ)

## 3. Public pages

| Route                   | Purpose                                                                                          | Key sections                                        |
| ----------------------- | ------------------------------------------------------------------------------------------------ | --------------------------------------------------- |
| `/`                     | Hero + proof points + service index + regulatory matrix + engagement + sectors + differentiators | GlobeJourney scroll companion, pinned chapters      |
| `/about`                | Vision, mission, values, leadership register                                                     | Person JSON-LD                                      |
| `/services`             | Eight service disciplines                                                                        | Service register with sticky counter                |
| `/services/$slug`       | Service detail                                                                                   | Methodology steps, next-service navigation          |
| `/regulatory-landscape` | UAE supervisory register                                                                         | Horizontal track (desktop), accordions (phone)      |
| `/insights`             | Published blog index                                                                             | Empty-state safe                                    |
| `/insights/$slug`       | Article detail                                                                                   | Safe markdown body                                  |
| `/gallery`              | Engagement photos                                                                                | Parallax images, caption rows, empty-state safe     |
| `/contact`              | Inquiry form + direct contact + map                                                              | Honeypot, Zod validation, rate limit, STORED status |

## 4. CMS (`/admin`)

Roles: `super_admin`, `editor`. First signed-up account becomes `super_admin`.

- Blogs (posts), Gallery items, SEO & Tracking settings, Inquiries
- All tracking values validated by regex in `src/lib/validation.ts`; no raw script fields
- Role-gated uploads via private media bucket + signed URLs

## 5. Design principles (Unslop-aligned)

- **No gradients, orbs, emojis, sparkles, icon-in-circle grids, or equal-card grids**
- Numbered editorial lists, hairline dividers, black editorial bands
- `.doc-ref` sentence-case metadata with tabular figures; avoid repeated uppercase micro-labels
- Two rich visual moments only: supplied silver globe + UAE supervisory register
- All other sections typographic and content-led
- Varied layouts per section (service, engagement, sector, leadership, article)
- States: `.btn` / `.field` define default, hover, focus-visible, active, disabled, loading (`aria-busy`), error (`aria-invalid`)

## 6. Motion & accessibility

- GSAP + ScrollTrigger via `src/lib/motion.ts`; desktop ≥1024px pinned `[data-pin]` chapters; mobile `ScrollTrigger.batch`
- Native WebKit scrolling (no Lenis on Safari); reduced-motion skips all motion
- Only transform/opacity/clip-path animate
- Motion contexts revert on live reduced-motion changes; clean up on navigation
- Skip link, focus management, scroll lock released on navigation/desktop resize

## 7. Scrollbar requirements (production fix)

- All overflow containers (`overflow-y-auto`, `overflow-x-auto`) must have styled, intentional scrollbars
- WebKit: thin track, subtle thumb on hover, never invisible on content that overflows
- Firefox: `scrollbar-width: thin`, `scrollbar-color` matching ink-border/ink-muted
- Never hide scrollbars on content that needs them; `overscroll-behavior: contain` on horizontal tracks

## 8. Non-goals

- No invented testimonials, stats, or claims
- No Next.js/D1/R2/Cloudinary (platform is TanStack Start + Lovable Cloud Postgres)
- Email delivery pending verified sender domain (inquiries stored as `STORED`)
- Cloudflare Turnstile pending site/secret keys (honeypot + rate limit in place)

---

## 9. Success criteria (production)

| Criterion           | Measure                                                                                             |
| ------------------- | --------------------------------------------------------------------------------------------------- |
| Build               | `npm run build` exits 0, no type errors                                                             |
| Lint                | `npm run lint` exits 0                                                                              |
| Tests               | `npm run test` — all unit + integration tests pass                                                  |
| Unslop audit        | 0 unstyled scrollbars; 0 gradients/orbs/emojis/sparkles/icon-circle grids outside DESIGN exceptions |
| Scroll verification | All populated public pages checked in WebKit desktop + phone, reduced motion on/off                 |
| Mobile menu         | Scroll lock released on desktop transition and navigation                                           |
