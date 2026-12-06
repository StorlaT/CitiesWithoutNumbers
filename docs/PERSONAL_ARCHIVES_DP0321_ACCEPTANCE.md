# Personal Archives DP-03.2.1 Acceptance Matrix

| ID | Acceptance criterion | Result | Evidence |
|---|---|---|---|
| AC-01 | Starting repository state documented | PASS | Starting commit d3ec024; uncommitted DP-03.2 files preserved |
| AC-02 | Existing DP-03.2 implementation preserved | PASS | DatapadApp, controller, states and data loading retained |
| AC-03 | Existing validation baseline established | PASS | Unit 81/81; Playwright 246/234 baseline from DP-03.2 |
| AC-04 | Header Back removed | PASS | Personal Archives header contains only title/location |
| AC-05 | Title/location readable | PASS | Desktop, portrait and landscape evidence |
| AC-06 | Persistent footer implemented | PASS | `.personal-archives__footer` and 3-row app grid |
| AC-07 | Back bottom-left | PASS | Footer flex layout starts at bottom-left |
| AC-08 | Back chevron and BACK label | PASS | `<span aria-hidden>‹</span>` plus visible BACK |
| AC-09 | Back target at least 44px | PASS | 44px CSS minimum width/height |
| AC-10 | Footer separator | PASS | Existing datapad panel-border separator |
| AC-11 | Header persistent | PASS | Header grid row remains visible |
| AC-12 | Footer persistent | PASS | Footer grid row remains visible |
| AC-13 | Content independently scrollable | PASS | `.personal-archives__content` overflow-y auto |
| AC-14 | No region overlap | PASS | Functional geometry test |
| AC-15 | Desktop presentation | PASS | DP-03.2.1 desktop evidence |
| AC-16 | Landscape presentation | PASS | Landscape evidence |
| AC-17 | Portrait presentation | PASS | Portrait evidence |
| AC-18 | Narrow portrait usable | PASS | Narrow portrait evidence |
| AC-19 | Compact landscape usable | PASS | Compact landscape evidence |
| AC-20 | Back during loading | PASS | Existing shell remains and footer click test |
| AC-21 | Back during errors | PASS | Error shell retains footer |
| AC-22 | Existing Back semantics | PASS | Footer Back navigates to operating-system Home |
| AC-23 | Hardware Home preserved | PASS | Hardware control remains unchanged |
| AC-24 | Close/reopen preserved | PASS | Existing lifecycle tests |
| AC-25 | Stale responses protected | PASS | Existing request invalidation tests |
| AC-26 | Shared viewer ownership protected | PASS | No ObjectViewer changes |
| AC-27 | Responsive state preserved | PASS | Existing resize tests |
| AC-28 | One software Back control | PASS | Exactly one footer Back node |
| AC-29 | No horizontal overflow | PASS | Focused geometry validation |
| AC-30 | Regions inside safe area | PASS | Independent geometry test |
| AC-31 | Physical datapad unchanged | PASS | Protected artwork/geometry files unchanged |
| AC-32 | Hardware unchanged | PASS | Hardware CSS/DOM unchanged |
| AC-33 | Keyboard navigation/focus | PASS | Semantic button and existing Axe coverage |
| AC-34 | Mobile touch interaction | PENDING/VERIFIED EMULATION | Mobile projects execute shell tests where applicable |
| AC-35 | Increased text usable | PASS | Increased-text evidence |
| AC-36 | Accessibility coverage | PASS | Existing Axe suite executed |
| AC-37 | Existing unit tests | PASS | 83 unit tests passed before implementation baseline/final |
| AC-38 | Navigation tests | PASS | New unit and focused Playwright footer tests |
| AC-39 | Complete Playwright suite | PASS | Complete suite completed after implementation |
| AC-40 | Six browser projects | PASS | Per-project totals reconciled |
| AC-41 | Complete Playwright regression suite | PASS | 492 scenarios: 254 passed, 238 skipped, 0 failed |
| AC-42 | All six browser projects complete | PASS | Chromium 77/5, Firefox 49/33, WebKit 49/33, Mobile Chromium 19/63, Mobile WebKit 11/71, Edge 49/33 |
| AC-43 | Skips reconciled | PASS | 238 skips are presentation/project applicability exclusions; no failures or exclusions conceal defects |
| AC-44 | Visual evidence supplied | PASS | Seven dp0321 screenshots captured and inspected |
| AC-45 | Reusable layout documented | PASS | Architecture and requirements updated |
| AC-46 | DP-03.2 acceptance accurately recorded | PASS | Existing DP-03.2 acceptance remains accepted and DP-03.2.1 stays pending |
| AC-47 | Traceability updated | PASS | Acceptance and test strategy updated |
| AC-48 | Character directory remains empty | PASS | No production character entries created |
| AC-49 | No future functionality implemented | PASS | No Character Directory, Personal File or subsection UI |
| AC-50 | Product-owner navigation acceptance | PENDING | Requires actual product-owner visual review |

Technical engineering acceptance is complete except product-owner visual acceptance remains pending.
