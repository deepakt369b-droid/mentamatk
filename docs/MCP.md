# MCP connections

MCP servers configured for this workspace, and what they do.

## Active

| Server | Tools | Used for |
|---|---|---|
| `agent-browser` (CLI skill, not MCP) | `open`, `eval`, `console`, `errors`, `set viewport` | Site verification without screenshots: reading rendered text, measuring globe geometry, sampling transforms/opacity during scroll, regression tests (canvas count after navigation) |
| `token-savior` | `get_full_context`, `find_symbol`, `search_codebase`, `replace_symbol_source`, … | Symbol-level code navigation and structural edits when available |
| `web_reader` / `WebFetch` | fetch + summarise | Reading the Lovable reference site and external docs |

## Known-flaky

| Server | Symptom | Fix |
|---|---|---|
| `plugin:anet:anet` | `CONNECTION_CLOSED: "sh" is not recognized…` on session start | Windows shell PATH issue for the plugin launcher; reconnect or ignore — no site functionality depends on it |

## Conventions

- Verification is value-based, not screenshot-based: measure `getBoundingClientRect`, computed `transform`/`opacity`, canvas counts, and console output through `agent-browser eval`.
- Plan mode blocks `agent-browser` (it drives a browser); run verification after plan approval.

Related: `docs/TESTING-QA.md`.
