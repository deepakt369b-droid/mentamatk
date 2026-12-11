# Méntämark Global Consulting — Site & CMS

Public site + CMS for Méntämark Global Consulting FZC LLC (UAE AML/CFT compliance advisory). TanStack Start + React 19 + Tailwind v4 + Three.js + GSAP, Supabase (Lovable Cloud) with RLS, deployed to Cloudflare Workers.

## Documentation index

| Doc | Contents |
|---|---|
| `docs/PRD.md` | Product requirements |
| `docs/PDR.md` | Product design requirements |
| `docs/TDR.md` | Technical design record (spec → implemented stack) |
| `docs/ARCHITECTURE.md` | Stack, request flow, route tree, home-page choreography |
| `docs/DATABASE.md` | Drizzle schema, migrations, RLS model |
| `docs/API.md` | Server functions and validation schemas |
| `docs/AUTH.md` | Admin auth, roles, session handling |
| `docs/INTEGRATIONS.md` | Supabase, media provider, contact form, tracking IDs |
| `docs/SETUP.md` | Prerequisites, env vars, run/deploy/DB changes |
| `docs/IMPLEMENTATION.md` | Status tracker |
| `docs/FEATURE-DEVELOPMENT.md` | How to add routes, sections, services, CMS fields |
| `docs/TESTING-QA.md` | Vitest setup, browser QA checklist, accessibility |
| `docs/DEBUGGING.md` | Known failure modes and fixes |
| `docs/MCP.md` | MCP servers and browser-verification conventions |
| `docs/DESIGN.md` | Design tokens and editorial direction |
| `docs/SECURITY.md` | RLS, validation, CSP |
| `docs/SEO.md` | Meta, JSON-LD, sitemap |
| `docs/MEMORY.md` | ADR log — read before work (see AGENTS.md) |
| `docs/HANDOFF.md` | Handoff summary |
| `docs/SCROLL-VERIFICATION.md` | WebKit scroll QA log |
| `roadmap.md` | Pending work |
| `META_PROMPT.md` | Meta-prompt standard |

Project rules: see `AGENTS.md`. Company facts live only in `src/lib/content.ts`.

## Development

Original scaffold built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/df555a44-0d66-4106-bac7-fe20f3080fbf).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Third-party notices

- **Icons:** [NVIDIA GUI Icons](https://github.com/NVIDIA/icons), Copyright (c) 2026 NVIDIA CORPORATION & AFFILIATES, licensed CC-BY-4.0. Vendored in `src/components/icons/nvidia.tsx`. "NVIDIA" is a trademark of NVIDIA Corporation.
- **Wordmark outlines:** Roboto Black, licensed under the Apache License 2.0. Path data in `src/components/site/wordmarkPaths.ts`.
