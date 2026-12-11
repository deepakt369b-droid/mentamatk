# SEO

- Each route sets its own title, description, og:* and twitter:* via `pageMeta()`.
- JSON-LD: ProfessionalService/Organization (root), Service (service pages), Person (about), Article (posts).
- `/sitemap.xml` (static + published posts) and `/robots.txt` (disallows /admin, /auth) are server routes.
- Google/Bing verification metas and GTM/GA4/Meta Pixel come from CMS settings.

## Update, 7 Dec 2026

- Canonical: every public route sets `links: [{ rel: "canonical" }]` in `head()`. The key is `links`; `link` renders nothing.
- JSON-LD by route: home `ProfessionalService` + `FAQPage`; `/about` `Person` × 4 + `BreadcrumbList`; `/services/$slug` `Service` + `BreadcrumbList`; `/insights/$slug` `BlogPosting` + `BreadcrumbList`; `/services`, `/insights`, `/regulatory-landscape` `BreadcrumbList`.
- `sitemap.xml` already lists all service slugs and published posts.

Not done: production Lighthouse run. In dev the hero headline is hidden by its reveal animation at first paint, so the recorded LCP element was an `h2`. Confirm on a production build.
