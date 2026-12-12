# Test Strategy

## Approach
Testing is risk-based. Initial focus is static serving, asset integrity, JSON validity, relative paths, and accessibility foundations. Automated browser testing is planned for later phases but Playwright is not installed or configured during Phase 1.

## Functional testing
- Entry point loads with HTTP, not only `file://`.
- The room image loads from its relative path.
- Module initialization does not generate console errors.
- Empty JSON files parse successfully.

## Navigation and keyboard testing
- Skip link and navigation controls are reachable.
- Keyboard focus is visible.
- Future room objects will have an equivalent text navigation path.

## Responsive and cross-browser testing
Test representative desktop, tablet, and mobile widths in current Chromium, Firefox, and WebKit-capable environments.

## Accessibility
Conduct manual keyboard review and automated structural checks. Confirm names, headings, contrast, focus visibility, reduced motion, and touch target suitability.

## Touch interaction
Future interaction testing will cover tap, no-hover behavior, and accidental-touch prevention.

## Asset and data validation
- Preserve and verify the original PNG.
- Check every relative asset reference.
- Validate UTF-8 and JSON syntax.
- Test missing JSON or assets using graceful fallback behavior in later implementations.

## GitHub Pages compatibility
Serve at a project-style `/CitiesWithoutNumbers/` path and verify assets and modules.

## Performance and regression
Check image payload, module count, and layout stability. Re-run prior acceptance checks after later feature changes.

## Test architecture
- Node.js 24 native runner for unit tests.
- Playwright for browser, integration and responsive testing.
- Axe-core for automated accessibility rule checks.
- Playwright visual snapshots for future approved-baseline comparisons.
- GitHub Actions executes unit and applicable browser suites for pushes and pull requests targeting `main`.

## Test directories
`tests/unit`, `tests/functional`, `tests/integration`, `tests/accessibility`, `tests/visual` and `tests/fixtures` isolate each test concern.

## Execution
```powershell
npm ci
npm run test:unit
npm run test:functional
npm run test:integration
npm run test:a11y
npm run test:responsive
npm run test:visual
npm test
npx playwright install --with-deps chromium firefox webkit
```

The Playwright configuration starts Python's lightweight static HTTP server on port 4173 and stops or reuses it automatically.

## Responsive coverage
Desktop Chromium validates 1280×720, 1366×768, 1920×1080, 2560×1440, 3440×1440, 1024×768, 768×1024, 390×844 and 844×390. Boundary tests cover 1023×599, 1024×600 and 1024×599 behavior.

## Browser coverage
Desktop Chromium, Desktop Firefox and Desktop WebKit plus Mobile Chromium and Mobile WebKit emulation are configured. Run Microsoft Edge explicitly with `npx playwright test --project='Desktop Chromium' --channel=msedge` where Edge is installed. Emulation and browser engines do not replace actual Safari or physical-device validation.

## Visual regression
Visual baselines require a human-reviewed, stable reference environment. Windows baselines must not be compared with Linux baselines. Existing baselines may not be automatically regenerated. Initial visual tests report pending baseline approval unless approved snapshots are present.

## Phase 3.1 stabilization coverage
- Desktop geometry assertions use intrinsic 1670×942 dimensions and cross-multiplication browser pixel-rounding tolerance.
- Mobile assertions validate full-height artwork and permitted horizontal cropping.
- Shared hamburger regression validates canvas dimensions remain unchanged when navigation expands.
- Approved calibrated coordinates are checked against the six enabled destinations: Computer, Scrapbook, Datapad, Kitsune Sculpture, Bed and City View.
- Visual candidates are captured for human review without automated baseline approval.

## Requirements traceability
Automated test names reference stable requirement identifiers. Current coverage is concentrated on responsive modes, hotspot validation, enabled destinations, viewer behavior, debug mode, accessibility and subpath loading. Manual inspection is still needed for exact artwork calibration, Safari behavior, physical touch behavior and complete WCAG conformance.

## Risk-based acceptance
- **REQ-DESKTOP:** artwork containment, native ratio and no desktop scrolling.
- **REQ-MOBILE:** hamburger state, enabled destinations and viewer behavior.
- **REQ-HOTSPOT:** normalized coordinates, unique IDs and enabled states.
- **REQ-VIEWER:** close/Escape, loading/empty/error states and focus fallback.
- **REQ-DATA:** valid and failed JSON handling.
- **REQ-DEBUG:** visible-only debug diagnostics and reserved-state reporting.
- **REQ-A11Y:** automated Axe checks plus manual keyboard and screen-reader review.
- **REQ-DEPLOY:** GitHub Pages-style subpath loading.

## Gherkin acceptance examples
```gherkin
Feature: Static project foundation

  Scenario: The landing page loads over HTTP
    Given the project is served from a static HTTP server
    When a visitor opens the site root
    Then the Vespor room page is displayed
    And no JavaScript module import error is reported

  Scenario: The room artwork is available
    Given the page is opened through project-level hosting
    When the room section is rendered
    Then vespor-room.webp loads through a relative path

  Scenario: Future data is absent rather than fabricated
    Given a campaign JSON file has no confirmed records
    When its contents are viewed
    Then it contains an empty valid collection
```

## Intentional skipped tests
- Desktop-only tests skip Mobile Chromium and Mobile WebKit projects.
- Mobile tests run only in applicable mobile projects or Desktop Chromium for deterministic emulation; unrelated desktop-engine copies are skipped.
- The complete responsive matrix runs once in Desktop Chromium; Firefox and WebKit use representative responsive coverage.
- Existing visual baseline tests skip all projects except their documented reference project until human-approved baselines exist.
- Visual candidate tests run only in the representative Chromium or Mobile Chromium project identified by candidate type.
- Microsoft Edge uses a local channel project and is not installed or executed by GitHub Actions Linux runners.

## Stage 7 geometry validation
- The active apartment WebP is intrinsically 1670×942.
- Desktop CSS sizing uses 1670 / 942 and `object-fit: contain`.
- Desktop geometry verification uses intrinsic 1670×942 dimensions and cross-multiplication rounding tolerance.

## Stage 7 baseline
- Single-worker Playwright execution is retained for deterministic staged validation.
- Desktop geometry verification uses intrinsic 1670×942 dimensions and cross-multiplication rounding tolerance.
- Scrapbook closing tests wait for turn completion and temporary animation-layer removal.
- Visual baselines are not approved or regenerated without human authorization.

## DP-01 datapad coverage
- Approved 1586×992 housing artwork loading and native 1586 / 992 proportion.
- Desktop/tablet artwork containment and inactive-screen clipping.
- Reusable screen container remains separate from the physical housing image.
- Journey Lite 16:10 CSS mode and compatible lite-screen containment.
- Close control, Escape dismissal and focus restoration.
- Repeated opening and closing.
- Automated Axe checks for the open datapad dialog.
- Scrapbook and unrelated hotspot regressions remain part of the complete suite.
- Visual baselines are not approved or regenerated automatically; DP-01.1 geometry is human-reviewed.

## DP-02 datapad application coverage
- Standby activation, active home, repeated activation and viewer reset lifecycle.
- Keyboard and pointer activation plus accessible control names and pressed state.
- Secondary information navigation and return-home behavior.
- Desktop Journey and Journey Lite shared application state.
- Responsive destination preservation during portrait/landscape transitions.
- Physical control containment and existing housing/screen geometry regressions.

## DP-02.1 portrait and stabilization coverage
- Unit transitions cover standby activation, repeated activation, navigation and reset.
- Portrait Journey Lite asserts vertical orientation, viewport containment, bottom control centering and 44px-equivalent touch target sizing.
- Portrait active presentation asserts header containment and no horizontal application overflow.
- Portrait/landscape transitions assert that the active destination remains visible and no duplicate application instance is created.
- Desktop housing, control, panel and application geometry remain protected by existing datapad and accessibility tests.

## DP-02.2 unified housing coverage
- Exactly one housing `<img>`, one screen and one capacitive button are rendered.
- No obsolete CSS-generated Journey Lite housing or lite control nodes are present.
- Landscape uses the native 1586×992 artwork and approved normalized geometry.
- Portrait uses a counterclockwise artwork rotation and transformed screen/control coordinates.
- Purple hardware illumination remains independent from cyan application styling.
- Orientation transitions preserve the same control and application instances.

## DP-02.3 stylesheet and layout coverage
- Desktop tests verify balanced panel margins, physical control geometry and positive panel/navigation separation.
- Portrait tests verify equal rendered margins, header containment, control recess alignment and upright symbol sizing.
- Landscape tests verify compact application layout and internal vertical scrolling.
- Responsive tests verify artwork containment and presentation isolation without fixed `!important` control geometry.
- Visual baselines remain pending human approval.

## DP-02.5 certification coverage
- Narrow portrait viewports verify a 44 × 44-pixel independent interactive target, one semantic hardware button and activation outside the visible octagonal surface.
- Scrapbook-to-datapad, datapad-to-scrapbook and other shared-destination ownership sequences verify stale applications cannot replace active content.
- Delayed scrapbook loading is intercepted and must not overwrite active datapad content after close or resize.
- The responsive matrix includes both sides of the 1024 × 600 Journey breakpoint, portrait/landscape transitions and repeated resizing.
- Hardware tests verify resting power/home identity, hover, touch press, pointer cancellation, keyboard activation, temporary compression and momentary accessible semantics.
- Existing visual baselines remain pending human approval; DP-02.5 evidence is not a new visual approval.
- The desktop, portrait and landscape DP-02.5 visual baselines and physical-device presentation are accepted by the product owner on 2026-12-04.
- Automated visual evidence remains distinct from product-owner acceptance and is not fabricated or treated as a substitute.

## DP-03.0 Personal Archives planning coverage
- DP-03.0 introduces no future automated test implementation or functional test behavior.
- The baseline unit suite and complete configured browser suite establish that documentation-only work does not regress existing behavior.
- Future phases require unit schema validation, functional directory/file navigation, responsive layout, Axe accessibility and six-browser integration coverage.
- Traceability is maintained through stable `PA-REQ-*` identifiers and `DP-03.1` through `DP-03.10` phase mappings.

## DP-03.1 schema validation coverage
- Unit tests validate an empty and populated directory, minimal and complete Personal Files, status combinations and all optional subsections.
- Negative coverage includes unsupported schemas, identifiers, publication values, section configuration, dates, measurements, quantities, references and withheld values.
- Cross-record tests validate duplicate IDs, identity/name consistency, published references and optional asset availability.
- Synthetic fixtures are excluded from the production directory and contain no campaign character information.

## DP-03.2 application shell coverage
- Unit tests cover Personal Archives state transitions, loading, empty, invalid and stale-request lifecycle behavior.
- Functional tests cover desktop entry, loading, empty/error states, responsive transitions and close/reopen/Home behavior.
- Geometry tests verify shell headers and content remain inside the existing datapad safe area.
- Accessibility tests verify the application entry, heading, status regions, Back action and visible shell structure.
- No new browser exclusions or production character fixtures are introduced.

## DP-03.2.1 footer navigation coverage
- Functional tests verify exactly one footer Back control and no header Back control.
- Geometry tests verify header/content/footer containment, no overlap and 44 × 44-pixel Back bounds.
- Scroll tests verify persistent header/footer positioning and reachable content.
- Mobile and desktop evidence verify portrait, landscape, narrow, compact and increased-text layouts.
- Product-owner visual acceptance remains separate from automated evidence.

## DP-03.2.3 persistent status coverage
- Unit tests cover centralized status labels, colours, animation mappings, ready/error states and future configuration.
- Functional tests verify exactly one status element remains mounted and retains DOM identity through navigation and resize.
- Rendered geometry tests verify bullet size, bullet position, text start, reserved region and header containment across all status-message lengths.
- Representative portrait and landscape tests execute under Desktop Chromium, Mobile Chromium and Mobile WebKit where configured.
- Reduced-motion behavior and accessible live-region behavior remain required in functional and accessibility suites.

## DP-03.2.3.1 portrait refinement and synchronization coverage
- `DP-03231-001` verifies title/location/status separation, 8px portrait bullet, positive separator clearance, 12px header-to-content spacing, narrow 320×568 portrait geometry, footer bounds and Back target geometry.
- R1 synchronization coverage verifies slow loading, fast completion withholding, synchronized `SYSTEM READY`, and immediate `DATA ERROR` presentation.
- Unit coverage verifies fast-operation minimum duration, slow actual completion, reduced motion, stale completion and cancellation protection.
- Complete six-project regression, increased-text certification and product-owner visual acceptance remain required before R1 can be declared fully accepted.

## DP-03.2.4 Digital Reconstruction coverage
- Unit tests cover lifecycle, operation identity, monotonic progress, cancellation, error, obsolete updates and reduced motion.
- Desktop functional tests cover success, immediate Back cancellation and immediate validation-error cleanup.
- Visual evidence covers 25/50/75/complete, portrait, landscape, narrow, compact, reduced motion and error presentations.
- Complete six-browser regression and accessibility coverage are required against the final source fingerprint.

## DP-03.2.4.1 fluid reconstruction and scrapbook regression
- Unit tests verify elapsed-time progress, continuous advancement, 95% slow-operation holding and stale callback cancellation.
- Functional tests run reconstruction success, Back cancellation and DATA ERROR cleanup in Desktop Chromium, Mobile Chromium and Mobile WebKit.
- `DP-03231-R1-002` restores 200% text containment coverage and the red DATA ERROR bullet assertion is restored.
- Scrapbook unit and functional fixtures derive expected counts/navigation from the authoritative ten-memory configuration.

## DP-03.2.4.2 timing and presentation coverage
- Unit tests verify 0/400/800ms stage offsets, orange/green presentation mappings and retained VERIFYING DATA capability.
- Functional tests verify reconstruction success/cancellation/error, red DATA ERROR, mobile coverage and 200% text containment.
- Full browser projects verify protected datapad, scrapbook and viewer behavior against the exact final implementation.

## DP-03.2.4.3 presentation profile coverage
- Unit tests verify Journey 1800ms, Journey Lite 1200ms and derived one-third/two-thirds stage offsets.
- DatapadApp integration tests verify profile selection at operation start and profile preservation during resize.
- Browser totals reconcile to 301 passed from the sum of individual browser logs, not the earlier incorrect monolithic 300 passed aggregate.

## Hosted functional artifact preservation
- GitHub Actions preserves the Playwright report and `test-results/` immediately after `npm run test:functional`.
- The dedicated functional artifact step uses `if: always()` so traces, error-context files and failure diagnostics survive functional-suite failure.
- The existing combined visual/test artifact upload remains unchanged.
- This is diagnostic artifact collection only; Playwright browser projects, worker count, retries, assertions, exclusions and timeouts remain unchanged.
- CWN-KI-001 was previously resolved as non-reproducible after successful product-owner native Safari manual verification; it is now reopened for the recurrent hosted failure. Historical evidence and reopening criteria remain preserved.

## DP-03.3 Character Directory coverage
- Unit coverage verifies published filtering, configured ordering, all-unpublished empty state, selection intent and reset behavior.
- Functional coverage verifies populated and empty directories, keyboard selection, fallback marks and responsive containment.
- Synthetic fixtures remain outside production content.
- Local visual candidates include desktop, mobile, empty, fallback, focus, increased-text and error cases, but the gallery has labeling and before-image limitations documented in the R1 report.

## DP-03.3-R1 empty-state refinement coverage
- Automated assertions verify `NO RECORDS FOUND`, absence of the redundant paragraph and an empty-only status panel variant.
- Existing loading, error, SYSTEM READY and responsive containment coverage remains unchanged.
- The complete suite result is 115 unit passed and 321 Playwright passed, 261 skipped, zero failures.

## DP-03.3 certification reconciliation
- Following product-owner authorization, `DP-033-103` verifies Enter and Space keep focus, Tab reaches the next row and selection preserves directory scroll position. Before the fix, the focused row was replaced and focus moved to the document body.
- `DP-033-A11Y` runs Axe against a populated directory in all six projects. The focused run produced 26 passes and 10 configured mobile skips; this is separate from the historical complete R1 run.
- The Pages workflow deploys an allowlisted static artifact; verify its production files, relative subpath serving and absence of test fixtures and development review tools. The repository itself is not a private data store.

## DP-03.3-CERT-R3 Scrapbook lifecycle coverage
- `DP-033-R3-001` through `DP-033-R3-007` use controlled decode and animation promises with the actual viewer and DOM to verify immediate turning state, pending decode, animation, navigation and cleanup, cancellation, closure, replacement, stale completion, errors and reduced motion.
- Individual image decode rejection retains the existing settled-and-continue behavior; animation rejection verifies logged recovery. Controlled animation completion is supplemented by the existing unmodified real-animation `REQ-SCRAPBOOK-102` and `REQ-SCRAPBOOK-103` tests.
- No timeout, retry, browser project, worker, assertion or exclusion was changed. The historical hosted failure remains unresolved until independently verified or accepted; passing local tests do not establish its cause.
