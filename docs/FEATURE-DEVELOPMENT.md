# Feature development guide

How to extend the site without breaking the rules in `AGENTS.md`.

## Add a public route

1. Create `src/routes/<name>.tsx` with `createFileRoute("/<name>")`.
2. Export a `head()` returning `meta: pageMeta(title, description)` from `src/lib/seo.ts`, a `link` canonical, and JSON-LD in `scripts` (note: the key is `scripts`, not `script`).
3. Add the route to `sitemap[.]xml.ts` if it should be indexed.

## Add a home-page section

1. Put the copy in `src/lib/content.ts` first — never inline facts in components and never invent stats.
2. Build the section as a component in `src/components/site/Sections.tsx` (or a new file) using the tokens/classes already in use (`container-x`, `py-s7`, `SectionHead`, `WordReveal`).
3. Animate with the data attributes only: `data-scrub`, `data-scrub-bar`, `data-words`/`data-word`, `data-pin`, `data-step`, `data-progress`, `data-clip`. Motion CSS/JS lives only in `src/lib/motion.ts`.
4. Animate `transform`, `opacity`, `clip-path` only.

## Add a service

1. Append to `services` in `src/lib/content.ts` (fields: `no`, `slug`, `title`, `summary`, `plainSummary`, `whoItsFor`, `outcome`, `relatedServices`, `regulators`, `items`, optional `steps`).
2. `/services/$slug`, the register on the home page, the sitemap and the per-service JSON-LD pick it up automatically.

## Add a CMS-backed field

1. Column in `drizzle/schema.ts` + migration (include RLS policies).
2. If it produces a tracking ID or embed URL, add a strict regex to `src/lib/validation.ts` and validate in `siteSettingsSchema` — the `Tracking` component renders IDs only when they match.
3. Expose reads through a server function in `src/lib/public.functions.ts`; never read from the browser client on public pages.

## Touching the globe

- `MentamarkGlobe.tsx` owns the Three.js scene. Keep the dynamic `import("three")`. The wordmark is merged extruded geometry: do not split it back into one mesh per glyph.
- The wrapper `[data-globe]` is animated by `useGlobeJourney` only. The scene listens for `globe-scroll-velocity` on `window` — velocity in px/s, used as a spin boost.
- There are two globe mounts on the home page (desktop overlay and inline mobile). Only the visible one builds a scene, because mounting waits for a non-zero size.
- After any layout-affecting change to the overlay/stage, verify the scroll trigger measures correctly (late mount calls `ScrollTrigger.refresh()`).

## Copy rules

- Plain, specific sentences. No em-dash pivots, "not X but Y" constructions, or slogan triplets.
- PDF facts stay verbatim; only connective copy is rewritten.

Related: `docs/ARCHITECTURE.md`, `docs/DEBUGGING.md`.

## Section layout rules

- No tinted rounded panels for lists. Structure comes from rules, columns and type scale.
- Section padding: `py-s8 lg:py-s10`. Display sizes: 72 / 48 / 32 / 24 / 20 / 16 / 14.
- Motion attributes: `data-reveal` (rise and fade once), `data-clip` (headline wipe), `data-stagger` (children stagger), `data-pin` with `[data-step]`, `[data-progress]`, `[data-pin-counter]` (pinned chapter).

## Pinned chapter

Add `data-pin` to a section, `data-step` to each step, `data-progress` to a 1px line and `data-pin-counter` to the counter. The pin only engages when the section plus 80px fits the viewport; otherwise it renders as a plain list. Keep pinned chapters under about 650px tall.

## Testimonials

`testimonials` in `content.ts` renders only entries with `approved: true`. Never set `approved` on a quote the named person has not confirmed.

## Team section (home)

`TeamLanyardRail` in `src/components/ui/team-lanyard-rail.tsx` renders the leadership as lanyard badges on a rail. Hover, focus or tap a badge to turn it to the back. Feed it `role`, `expertise` and `tags` from `content.ts`; full bios belong on `/about`.

Adapted from the registry item: brand ribbon colours, initials discs instead of stock photos or a silhouette, and no decorative QR code, barcode or background pattern.

## Icons

Use `src/components/icons/nvidia.tsx` (NVIDIA GUI Icons) for every icon on public pages. One size, 16px. Icons take the colour of the text role next to them; the active step in a pinned chapter turns amber. Add an icon only where it names something (a service, a regulator group, a step), never before every heading or inside a tinted square.
