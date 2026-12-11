# META PROMPT — Prompt Review Standard for Mëntamark

**Purpose:** Every prompt given to this agent is first converted into a structured meta prompt for review before implementation. The meta prompt must capture intent, scope, constraints, test strategy, and acceptance criteria.

**Location:** `META_PROMPT.md` (project root) — governs all AI-assisted work on this repository.

---

## 1. Meta prompt structure (required sections)

When a user submits a request, the agent must produce a meta prompt containing:

| Section                 | Required content                                                                                                         |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| **Intent**              | What the user wants, in their words, restated precisely                                                                  |
| **Scope**               | Files/routes/components touched; what is explicitly out of scope                                                         |
| **Constraints**         | Project rules from `AGENTS.md`, `docs/DESIGN.md`, Unslop editorial direction, content source (`src/lib/content.ts` only) |
| **Assumptions**         | Any gaps filled by the agent (e.g., missing referral URL → use existing design system)                                   |
| **Design decisions**    | Chosen approach and why; alternatives considered                                                                         |
| **Test strategy**       | Unit tests + integration tests written **before** implementation (TDD)                                                   |
| **Acceptance criteria** | Measurable conditions that define done                                                                                   |
| **Rollback / risk**     | What could break and how to revert                                                                                       |

## 2. Test Driven Development (mandatory)

Every implementation must follow TDD:

1. **Red:** Write a failing unit test covering the smallest behavior
2. **Red:** Write a failing integration test covering the user flow
3. **Green:** Implement the minimum code to pass both tests
4. **Refactor:** Clean up without breaking tests
5. **Repeat** for each behavior/edge case

**Test placement:** `src/**/*.test.{ts,tsx}` (vitest, jsdom, `@testing-library/react`)  
**Test runner:** `npm run test`  
**No code is considered complete without passing tests.**

### Unit test requirements

- Pure functions (validation, slugify, helpers): test valid, invalid, boundary, empty inputs
- Components: render, props, user interactions, aria attributes, loading/error states
- Motion: test that reduced-motion disables animation; test cleanup on unmount

### Integration test requirements

- Contact form: valid submit → stored + success toast; invalid → field errors; honeypot filled → rejected; rate limit → error
- Navigation: client route transitions; scroll lock released on desktop; skip link works
- Public pages: all routes render without runtime errors at desktop + phone viewports
- CMS write paths: super_admin only; editor restricted; validation errors return 400

## 3. Unslop constraints (non-negotiable)

- No gradients, orbs, emojis, sparkles, icon-in-circle grids, or equal-card grids
- Typographic, content-led layouts; numbered editorial lists; hairline dividers; black editorial bands
- `.doc-ref` sentence-case metadata with tabular figures
- All overflow containers must have styled scrollbars (WebKit thin thumb + Firefox `scrollbar-width: thin`)
- Only transform/opacity/clip-path animate
- Reduced motion reverts all motion; native WebKit scrolling on Safari

## 4. Content constraint

All factual copy comes exclusively from `src/lib/content.ts`. Never invent testimonials, stats, claims, or published content. Empty CMS states must remain empty until real content is added.

## 5. Review gate

Before any code change:

1. Agent writes the meta prompt
2. User reviews and approves (or corrects)
3. Agent writes failing tests (TDD red)
4. Agent implements to pass (TDD green)
5. Agent runs `npm run test`, `npm run lint`, `npm run build`
6. Changes committed only when all checks pass

---

## 6. Example meta prompt (template)

```
## Intent
[Restate user request precisely]

## Scope
[Files touched / out of scope]

## Constraints
[AGENTS.md + DESIGN.md rules that apply]

## Assumptions
[Gaps filled by agent]

## Design decisions
[Approach + rationale]

## Test strategy
[TDD: unit tests + integration tests to write first]

## Acceptance criteria
[Measurable done conditions]

## Risk / rollback
[What could break + revert plan]
```
