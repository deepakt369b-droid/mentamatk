# Scroll verification — 24 November 2026

## Verified

- Playwright WebKit (Safari's engine), desktop 1196 × 1214 and phone 390 × 844.
- All 15 populated public pages: home, about, service index, all eight actual service detail URLs, regulatory landscape, insights index, gallery, contact.
- Thirty page/viewport checks: scrolling throughout each page, fully opaque reading content, no document horizontal overflow, no page runtime errors.
- Reduced motion enabled and disabled during each visit: pinned sections revert, text remains visible, transforms reset, motion restarts when allowed. The globe becomes stationary.
- Native wheel input moves the page, globe and horizontal regulator sequence in WebKit.
- Service-to-service client navigation and contact field focus work.
- Short desktop 1196 × 700: oversized regulator section uses accessible native horizontal scrolling rather than pinning.
- Reduced-motion desktop regulator groups become a static two-column grid; phone accordions remain operable.
- Four motion lifecycle tests, one menu scroll-lock regression test and nine validation tests pass; preview reports build OK.
- Re-ran all thirty page/viewport checks after shared navigation and pin-resize fixes.
- Short-screen mobile menu scrolls to the consultation link; changing to desktop closes it and releases body scrolling.
- Regulatory pinning reacts to live viewport-height changes; browser back navigation and contact validation work without submitting records.

## Refinements

- WebKit uses native momentum scrolling, without a competing smooth-scroll engine.
- Motion contexts react to preference changes and clean up on navigation.
- Text and controls stay readable throughout; movement and progress lines carry list effects.
- Smaller headline and image movements, stable globe viewport sizing, no animated image drop shadow.
- Refresh trigger measurements after fonts, images and accordion layout changes.
- Menu content has its own scroll area; its scroll lock is released on navigation and desktop resizing.
- Pinning switches to native scrolling when the viewport becomes too short, not only at initial load.

## Rule and full public-flow inventory

Visitors' motion preferences must apply everywhere without hiding text or preventing access to content.

| Place                                                                                                          | Code review and observed status                                                                                                                                                                                 |
| -------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Home: opening headline, globe, proof points, service counter, regulators, engagement, sectors, differentiators | Read route and shared components; ran desktop/phone scrolling and live preference changes. Follows rule.                                                                                                        |
| About: headline, vision/mission, values, leadership                                                            | Read and ran both viewports/preferences. Follows rule.                                                                                                                                                          |
| Service index and all eight detail pages, including next-service navigation and methodology steps              | Read and ran actual service URLs plus client navigation. Follows rule.                                                                                                                                          |
| Regulatory page: desktop horizontal track, short-window native scroller, phone accordions                      | Read and ran both layouts, live resize and live preferences. Fixed live pin-height switching.                                                                                                                   |
| Insights index and article headline/body/cover                                                                 | Read both routes and PostBody; ran empty index. Shared reversible hooks follow rule by code; published article remains unverified.                                                                              |
| Gallery: caption rows, lazy photos/parallax, empty state                                                       | Read route; ran empty state. Shared reversible hooks follow rule by code; actual photos remain unverified.                                                                                                      |
| Contact: detail links, form, validation, success/error block, optional map                                     | Read entire route; ran focus and validation, not a new inquiry. Parent motion remains readable. Map has no app-owned scroll animation.                                                                          |
| Shared header/mobile menu, footer, links/buttons, skip link                                                    | Read all code and CSS. Fixed inaccessible short-screen menu and resize scroll lock; exercised menu and link navigation. CSS transitions respect reduced motion.                                                 |
| Shared page/section headings, WordReveal, Sections, GlobeJourney, motion lifecycle                             | Read and exercised through public routes. Reversible motion and static reduced-motion fallback follow rule.                                                                                                     |
| Root scroll wrapper and router restoration                                                                     | Read both; ran client navigation and browser back. Native WebKit scrolling follows rule.                                                                                                                        |
| Shared notifications and analytics                                                                             | Read Toaster wrapper and Tracking. Toaster uses the global reduced-motion CSS; analytics renders no UI or scroll effects. Actual success notification was not triggered.                                        |
| Backend functions, text/XML endpoints, database jobs                                                           | Searched function/server and migration inventories: no app-owned scroll or motion logic; the rule is handled in public presentation code. No backend, permission, setting or stored-record changes were needed. |

Authentication and staff-only screens are outside the requested public-page scope and were not changed or claimed as verified.

## Not verified

- Actual Safari releases on macOS or iOS hardware: this environment provides WebKit, not Apple devices. Device frame pacing and Safari browser-toolbar behavior still need hardware checks.
- Gallery photo motion and article detail/cover motion with published content: the gallery and insights indexes are currently empty. No company content or test records were invented or published.
