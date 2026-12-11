# DESIGN

Tokens in `src/styles.css` (oklch). Palette: brand #004d49, brand-deep #002a28, primary #068466, ink #000000, background #ffffff, signal #05d893. Roboto (300/400/500/700). Spacing s1–s8 = 8.32–127.64px. Radii 2 / 8.32 / 16.64 / 33.28px. Durations 200/250ms.
Unslop: no gradients, orbs, emojis, sparkles or icon-in-circle grids. Numbered editorial lists, hairline dividers, black editorial bands.
Editorial direction: exact, composed, accountable. Pages use quiet document references, ruled ledgers and chapter numbers inspired by supervisory working papers. `.doc-ref` is sentence-case metadata with tabular figures; avoid repeated uppercase micro-labels and equal-card grids.
Page composition: the supplied silver globe and UAE supervisory register are the two rich visual moments. Other sections stay typographic and content-led, with varied service, engagement, sector, leadership and article layouts.
Reference credit: audit method informed by Unslop by Damir Sokolovsky (@heydamir), CC BY 4.0, and UI/UX Pro Max design guidance.
States: `.btn` / `.field` utilities define default, hover, focus-visible, active, disabled, loading (`aria-busy`), error (`aria-invalid`).

## Scrollbar tokens (production requirement)

Every overflow container (`overflow-y-auto`, `overflow-x-auto`) must have an intentional, styled scrollbar — never an unstyled browser default.

WebKit:

- Track: `width/height 6px`, background transparent
- Thumb: `background oklch(0.78 0.01 180)` (ink-muted), `border-radius 3px`
- Thumb:hover: `background oklch(0.42 0.02 185)` (muted-foreground)
- Never `display: none` on scrollbars covering overflowing content

Firefox:

- `scrollbar-width: thin`
- `scrollbar-color: oklch(0.78 0.01 180) transparent`

Applied to:

- Mobile navigation menu (`#mobile-nav`, `overflow-y-auto`)
- Regulatory matrix horizontal track (`[data-hscroll]`, `overflow-x-auto`)
- Any Radix scroll-area or overflow container added in future

## Reduced motion & scrollbars

Scrollbar styling is presentational only; it must not animate or move under `prefers-reduced-motion: reduce`. Scrollbar geometry remains stable.
