# Testing & QA

## Stack

- Vitest 4 + jsdom + Testing Library. Config: `vitest.config.ts` (globals on, setup `src/test/setup.ts`, include `src/**/*.{test,spec}.{ts,tsx}`, `@` alias).
- `npm test` → `vitest run`; `npm run test:watch` → `vitest`.

## Test files

| File | Covers |
|---|---|
| `src/test/app-routing.test.tsx` | Route resolution |
| `src/components/site/Home.test.tsx` | Home page render |
| `src/components/site/Contact.integration.test.tsx` | Contact form flow |
| `src/components/site/FAQ.test.tsx` | FAQ accordion |
| `src/components/site/KeyFigures.test.tsx` | Proof-point cards |
| `src/components/site/SiteHeader.test.tsx` | Header/nav |
| `src/lib/motion.test.tsx` | Motion data-attribute wiring |
| `src/lib/seo.test.ts` | `pageMeta` output |
| `src/lib/utils.test.ts`, `src/lib/validation.test.ts` | Helpers and schemas |

Current state (7 Dec 2026): 10 files, 41 tests, all passing. Type check still reports errors in `admin.team.tsx` and `listTeam` (`team_members` is missing from the generated Supabase types).

## Browser QA (agent-browser, value-based)

Checklist used for every motion/content change:

1. Routes return 200: `/`, `/about`, `/contact`, `/regulatory-landscape`, `/services/<slug>`.
2. `document.querySelectorAll('[data-globe] canvas').length === 1` after `/` → `/about` → `/` (double-mount regression).
3. Globe tween sampling at scroll 0 / 300 / overlay-end: opacity 1 → ~0.7 → 0, rotation 0° → −120°, wrapper transform matches the scrub position.
4. Globe cost: `window.__globeStats` → `glyphs: 27`, `verts: ~50000`, `frameMs` under 3.
5. Engagement pin (viewport at least 900px tall): the `[data-pin]` section has class `is-pinned`, stays at `top: 80`, exactly one `[data-step]` has opacity 1, `[data-pin-counter]` advances 01 → 05.
6. Console: open a fresh browser session first; the buffer keeps old errors.
7. Canonical: `curl -s localhost:8080/<route> | grep canonical` must return one link on every public route.
4. Console free of errors (TanStack code-split warnings are noise, not errors).
5. Headings/text read via `innerText` — no screenshots.

## Accessibility

- `prefers-reduced-motion`: all GSAP work sits inside `gsap.matchMedia` and reverts on live changes; the globe keeps a slow idle spin only.
- Sticky globe overlay is `pointer-events-none` and `aria-hidden`; text sits at z-10 above it.
- Accordion buttons expose `aria-expanded`.

## Manual pass

- Safari/WebKit: `docs/SCROLL-VERIFICATION.md` holds the 30-point QA log. Real macOS/iOS Safari checks for the sticky overlay are still pending (see `roadmap.md`).

Related: `docs/DEBUGGING.md`, `docs/MCP.md`.
