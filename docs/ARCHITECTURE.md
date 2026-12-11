# Architecture

## Application architecture
This is a static, data-oriented website served directly by GitHub Pages. The browser loads HTML, CSS, JavaScript modules, campaign JSON, and public assets. No server-side application or database is used.

## Responsibilities
- `index.html`: document structure and initial accessible entry point.
- `css/main.css`: global tokens, reset, focus, and shared motion behavior.
- `css/room.css`: apartment presentation and responsive layout.
- `css/scrapbook.css`: scrapbook-specific styles reserved for later work.
- `js/main.js`: module bootstrap only.
- `js/room.js`: room initialization and, later, room interactions.
- `js/scrapbook.js`: future scrapbook behavior.
- `data/*.json`: campaign content and record collections.
- `assets/`: public static images and media.
- `docs/`: architecture and planning decisions.

## Campaign data management
Campaign collections are separate JSON files. Initial structures use explicit collection objects and must remain empty until confirmed campaign content is available. Future modules should fetch files relative to the document and handle loading and validation failures gracefully.

## Assets
Assets are grouped by purpose. Original artwork remains untouched. Relative URLs allow the repository to work beneath a GitHub Pages project path.

## GitHub Pages constraints
- Use relative or base-aware paths, not absolute repository paths.
- The application has no compilation step. The Pages workflow packages an allowlist of `index.html`, `assets/`, `css/`, `data/` and `js/` for deployment without Jekyll processing.
- Tests, fixtures, documentation and development review tools are excluded from the Pages artifact, but repository content itself must still be treated as potentially public.
- ES modules require normal static MIME handling and HTTP serving; `file://` serving is not supported for module loading.

## Extensibility
Later features should add modules and CSS selectively rather than moving into monolithic files. Campaign schemas should be documented before content is introduced. Shared state should remain small and explicit.

## Security and privacy
No authentication or secrets are implemented. All data deployed to GitHub Pages is public. Future remote or collaborative features require a separate security design. Render JSON content as text and avoid unsafe HTML injection.

## Phase 2 implementation additions
- `data/hotspots.json` is the single source of truth for room interaction boundaries and content views.
- `js/room.js` validates and renders hotspots, creates an accessible text-navigation list, and keeps boundaries aligned to the artwork.
- `js/data-loader.js` provides JSON loading and basic schema validation utilities.
- `js/object-viewer.js` provides a reusable modal viewer with loading, empty, error, and close behavior.
- `js/debug.js` enables normalized coordinate diagnostics only when `?debug=true` is present.
- Hotspots use normalized coordinates on the native 1670×942 room canvas and remain independent of browser viewport dimensions.
- The approved apartment artwork is intrinsically 1670×942.

## Phase 3 architecture
- `RESPONSIVE_MODE` in `js/room.js` centralizes the 1024×600 desktop threshold.
- `selectInteractionMode()` is reusable and unit-testable without DOM dependencies.
- Desktop hotspots and mobile hamburger entries derive from the same enabled entries in `data/hotspots.json`.
- Disabled hotspots are not rendered in normal desktop or mobile navigation. Reserved boundaries remain available only for debug calibration.
- The shared `<dialog>` viewer owns modal focus, Escape dismissal, loading/empty/error rendering and activation restoration.
- The production site remains a static ES module application. Testing dependencies are development-only and excluded from deployment behavior.

## Phase 3.1 stabilization
- The approved apartment artwork is intrinsically 1670×942.
- Mobile uses full viewport height with centered proportional artwork and permitted horizontal crop.
- Desktop and mobile share hamburger navigation generated from enabled hotspot configuration.

## Scrapbook architecture — Phase 4.1
- `data/scrapbook.json` is the publication source for title, presentation assets and ordered memories.
- `js/scrapbook.js` owns configuration validation, spread calculations, mobile views, navigation state and rendering.
- `js/object-viewer.js` retains modal lifecycle ownership and lazily initializes the scrapbook engine only when opened.
- Desktop spreads pair enabled memories sequentially and insert an unnumbered blank facing page for odd collections.
- Mobile views contain the title page and enabled memories only.
- Reading-position mapping is independent of rendered controls and recalculated on mode changes.

## Scrapbook physical presentation — Phase 4.2
- Physical book structure is rendered by CSS components in `css/scrapbook.css`.
- `scrapbook-inside-cover.webp` is reused only as the decorative fabric lining and inside-cover image surface.
- The DOM separates cover, lining, parchment stack, pages, spine, rings and page corners.
- No physical components are baked into memory images.
- Page-corner controls are semantic buttons and preserve arrow-key navigation.
- Page-turn animations, swipe gestures and physical flipping are intentionally excluded.

## Scrapbook photograph viewer — Phase 4.2.1
- Memory entries may include optional `fullImage` WebP paths beneath `assets/scrapbook/photos/`.
- The photograph viewer is a nested modal layer owned by `ScrapbookEngine`, not a competing object viewer.
- Escape closes the photograph first, then closes the scrapbook on a subsequent Escape.
- Missing originals fall back to the configured decorated memory image.

## DP-01 datapad architecture
- `css/datapad.css` owns only the physical housing presentation.
- `js/datapad.js` renders the reusable inactive hardware shell and is independent of future software applications.
- `js/object-viewer.js` owns dialog lifecycle and selects the datapad shell for the existing `datapad` hotspot.
- Future screen applications should replace or supplement `DatapadShell.render()` without changing the shared viewer lifecycle or hotspot coordinates.

## DP-01.1 approved housing integration
- `assets/datapad/datapad-housing.webp` is the native 1586×992 artwork source. Its rendered aspect ratio is 1586 / 992 (1.59879:1).
- Pixel transparency is partly transparent/partly transparent in the WebP canvas. The visible housing reaches the full canvas width and height, so the containing image uses no crop or external margin normalization.
- The desktop datapad screen uses normalized coordinates on the complete 1586×992 canvas, but implementation-authoritative values are maintained in `css/datapad.css` and `js/datapad.js`, not inferred from historical DP-01.1 proposals.
- The approved current screen is rectangular and is masked by the original housing artwork; it is not restored by a screen chamfer clip-path.
- The unified housing uses no separate Journey Lite housing markup or duplicate control instances.
- Vespor portrait, emblem and nameplate assets exist and are not used in the inactive datapad housing; they require Personal Archives integration decisions and no DP-03.0 production implementation.

## Stage 7 runtime
- Node.js 24 and npm 11 are the supported local and GitHub Actions runtimes.
- Playwright remains a development-only dependency.
- GitHub Actions uses maintained checkout, setup-node and upload-artifact releases.

## DP-01.2 apartment geometry stabilization
- The committed apartment image was 1670×941; the current approved update is 1670×942.
- The production desktop canvas and intrinsic HTML dimensions now synchronize to 1670×942.
- The one-pixel height change was the sole reproduced cause of the six responsive failures.
- Existing normalized hotspot coordinates and boundaries remain unchanged pending separate human approval.

## DP-02 digital application shell
- `js/datapad-app.js` owns standby/active application state, destination state and neutral application DOM rendering.
- `js/datapad.js` owns physical shell composition, normalized capacitive-control geometry and shared control activation for Journey and Journey Lite.
- The shared application instance moves between desktop and lite screen containers during media-query transitions. It is not re-created, so destination and lifecycle state remain preserved.
- Viewer closure calls `DatapadShell.reset()`, which clears application state and returns all controls to standby power appearance.
- The capacitive control is a semantic button with power/home SVG geometry. It occupies normalized left-recess coordinates within the 1586×992 housing canvas; no separate button artwork is used.
- Character dossiers, authentication, NetLink and character data remain outside DP-02.

## DP-02.1 portrait Journey Lite
- Journey Lite uses orientation-aware CSS: portrait viewports use a 2:3 CSS housing with a screen above a bottom control rail; landscape viewports retain the left control rail.
- The datapad application moves as one DOM instance between presentation containers. State and destination remain in `DatapadApp` and are not reinitialized during orientation changes.
- Portrait `.datapad-app__header` remains outside the scrollable `.datapad-app__content` region. The content region uses native vertical overflow and `overscroll-behavior: contain`.
- The portrait visible control remains proportional and octagonal. DP-02.5 separated it from a centred 44 × 44 CSS-pixel semantic hit area so narrow portraits preserve target usability.
- Desktop 1586×992 housing and control geometry are unchanged.

## DP-02.2 unified artwork housing
- `assets/datapad/datapad-housing.webp` is the sole physical datapad component at 1586×992.
- Desktop and landscape tablet/lite use the native landscape orientation.
- Portrait presentation rotates only the housing `<img>` 90 degrees counterclockwise; the application remains upright.
- Landscape screen geometry is `{ x: 0.1513, y: 0.1109, width: 0.7919, height: 0.7560 }`; landscape control geometry is `{ x: 0.0465, y: 0.4390, width: 0.0790, height: 0.0790 }`.
- Counterclockwise portrait rect geometry uses `x'=y`, `y'=1-x-w`, `width'=h`, `height'=w`. Polygon points use `x'=y`, `y'=1-x`.
- A single `.datapad__control` instance supplies standby/active power and home interaction in all modes. Obsolete CSS/mobile lite housing markup and duplicate controls were removed.

## DP-02.3 responsive stylesheet consolidation
- `css/datapad.css` is organized into shared design, shared hardware, desktop Journey, landscape Journey Lite, portrait Journey Lite and accessibility sections.
- Desktop, landscape and portrait layouts use presentation-specific CSS custom properties for header, content, panel and typography spacing.
- The application content uses a symmetric grid layout with a deliberate panel/navigation gap.
- The portrait housing retains the approved 159.879% width and counterclockwise 90-degree artwork transform.
- The single capacitive control has no fixed `!important` geometry overrides. Portrait control and symbol sizing are scoped to portrait media rules.
- Obsolete separate Journey Lite markup and styling are excluded from the unified housing architecture.

## DP-02.4 responsive state and hardware stabilization
- `ObjectViewer` owns explicit `activeOwner` identity for datapad, scrapbook, placeholder and generic objects. Only the active owner may render or handle resize callbacks.
- Opening or closing a viewer increments the open-request identity and invalidates obsolete asynchronous fetch or scrapbook render operations.
- Resize dispatch is centralized in `ObjectViewer`; applications preserve existing DOM instances, state and destination while CSS handles presentation transitions.
- The scrapbook is guarded by an ownership predicate and cancels pending page-turn or resize work when inactive.
- Datapad hardware distinguishes standby, powered-on illumination, hover, keyboard focus and temporary pointer/keyboard press feedback. `aria-pressed` is omitted because the control is a momentary navigation action.
- Temporary diagnostic portrait outlines and obsolete screen chamfer declarations are excluded; the screen remains rectangular and is masked by the original housing artwork.
- Desktop and compact-landscape use calibrated screen coverage and independent safe areas. Portrait uses the approved 11.09%/5.68%/76.60%/80.32% coverage and 43.90%/87.45%/12.63% control geometry.

## DP-02.5 final regression and accessibility certification
- The single semantic `.datapad__control` button retains the approved action name and momentary navigation semantics.
- A pseudo-element 44 × 44 CSS-pixel interactive target is centred on the approved proportional visible control.
- `.datapad__control__surface` is decorative and carries the octagonal visible geometry, resting illumination, hover illumination and temporary press styling.
- No duplicate semantic control or application instance is introduced.
- Viewer ownership remains explicit, resize dispatch is centralized, and close operations invalidate pending open requests.
- Orientation remains unrestricted; all desktop, landscape and portrait presentations preserve state and destination.
- Product-owner visual approval, physical-device acceptance and final DP-02.5 certification were granted on 2026-12-04.
- Automated testing is technical evidence only; product-owner acceptance is the separate authorization for phase closure.
- DP-02.5 visual evidence and approved presentations are accepted. DP-03 remains blocked until explicit separate authorization.

## DP-03.0 Personal Archives architecture readiness
- Personal Archives will integrate as a destination within `DatapadApp`/`DatapadShell`; it will not introduce a second datapad shell or shared viewer owner.
- Production character rendering and data loading remain deferred to DP-03.1 onward.
- Character data uses individual JSON records with a centralized index. `data/characters.json` is currently empty and requires migration/compatibility assessment in DP-03.1.
- Vespor portrait, emblem and nameplate assets exist; Aura Personal Archives artwork is not established.
- The approved architecture and schema are documented in dedicated Personal Archives documents.

## DP-03.1 character data implementation
- `schemas/personal-archives-directory.schema.json` and `schemas/personal-archives-file.schema.json` define machine-readable schema structure using JSON Schema 2020-12.
- `js/personal-archives-validator.js` provides dependency-free structural and cross-record validation with stable diagnostics and input immutability.
- `data/characters.json` remains an empty, schema-versioned compatibility directory.
- Synthetic fixtures and unit tests are isolated beneath `tests/fixtures/personal-archives/` and `tests/unit/personal-archives.test.js`.
- No application shell, renderer, controller, populated character record or visible datapad behavior was introduced.

## DP-03.2 Personal Archives application shell
- `DatapadApp` owns the Personal Archives destination and one authoritative datapad application state.
- `js/personal-archives.js` owns directory loading, empty/error state and request invalidation for the shell only.
- `data/characters.json` remains an empty production directory and is loaded through `validateDirectory`.
- The application header stays inside the existing datapad safe area and provides Back and directory location information.
- Character Directory entries, Personal Files, identity headers and subsection navigation remain deferred.

## DP-03.2.1 application navigation refinement
- Personal Archives uses persistent header, independently scrollable content and persistent footer regions.
- The `.personal-archives` application state uses `grid-template-rows: auto minmax(0, 1fr) auto`.
- The application Back control is a single semantic button in `.personal-archives__footer` with visible `<`/BACK text.
- Footer Back returns to the existing operating-system Home and remains independent of the hardware Home control.
- The 44 × 44-pixel minimum target is presentation-specific and does not alter physical datapad controls.
- Future datapad applications may adopt the header/content/footer convention without changing physical shell ownership.

## DP-03.2.3 persistent System Activity Layer
- `DatapadApp` owns one persistent `.datapad-system-status` operating-system element for the active datapad session.
- The status element is a direct sibling of `.datapad-app__host`; application headers and replaceable application content cannot recreate or remove it.
- `SystemActivityController` remains authoritative for state, messages, timing, cancellation and stale-run protection.
- `SYSTEM_ACTIVITY_PRESENTATION` centrally maps status labels, functional colours and gentle-pulse behaviour.
- The reserved status region uses a fixed bullet column and left-aligned message region across application navigation and responsive changes.
- Desktop uses a header-right status region; portrait presentations use a reserved compact header row.
- Reduced motion disables decorative pulse and colour transitions while preserving status content and cancellation behavior.
- The persistent layer is independent of future application transition effects and does not implement Digital Reconstruction.

## DP-03.2.3.1-R1 portrait and synchronization remediation
- `.datapad-app__header` is the shared portrait header owner; application-specific Personal Archives CSS does not define a competing fixed header dimension.
- Portrait header sizing uses a 5rem shared minimum, content-derived row sizing and no rigid maximum height.
- Persistent System Activity remains a sibling of replaceable application content; it is not moved into an application header.
- Personal Archives final content is presentation-gated by `SystemActivityController` completion, preserving loading state until the minimum presentation duration or actual completion.
- Genuine directory failures enter `DATA ERROR` immediately; stale and cancelled runs cannot restore final content or status.
- Future transition effects must consume the authoritative activity/presentation-ready state rather than introduce independent completion timers.

## DP-03.2.4 Digital Reconstruction Transition Engine
- `js/digital-reconstruction.js` owns only transition lifecycle, reveal progress, the cyan scanning line, temporary focus treatment and cleanup.
- `SystemActivityController` remains authoritative for activity state, nominal stages, presentation readiness, errors and cancellation.
- `DatapadApp` connects Personal Archives navigation to a reconstruction operation and preserves `presentationReady` as the only successful final-content gate.
- Reconstruction targets are replaceable application header/content regions; persistent status and physical shell regions remain outside the target.
- Future applications may opt in by supplying an incoming target and consuming controller identity/readiness. They must not create independent timers or status/activity controllers.

## DP-03.2.4.1 fluid reconstruction remediation
- Reconstruction visual progress derives from elapsed requestAnimationFrame time, not System Activity stage keyframes.
- Nominal progress reaches a 95% holding boundary over 1200ms and resolves only from authoritative presentation readiness.
- One normalized progress value controls the line position and content reveal.
- Stable target geometry is cached and recalculated on initialization or viewport refresh instead of every frame.
- Mobile projects execute success, cancellation and error reconstruction tests; no mobile-only reconstruction implementation is introduced.

## DP-03.2.4.2 reconstruction synchronization
- Personal Archives normal loading stages are INITIALIZING at 0ms, RETRIEVING DATA at 400ms and PROCESSING at 800ms.
- VERIFYING DATA remains retained in shared System Activity vocabulary but is not part of the normal Personal Archives sequence.
- RETRIEVING DATA uses orange and PROCESSING uses green; SYSTEM READY remains cyan and DATA ERROR remains red.
- Reconstruction progress remains elapsed-time based and is resolved only by authoritative presentation readiness.
- Independent success cleanup delay and reconstruction CSS interpolation are not used to synchronize final presentation.

## DP-03.2.4.3 presentation timing profiles
- `js/presentation-timing.js` is authoritative for 1800ms Journey and 1200ms Journey Lite durations.
- DatapadApp selects the profile once per operation from the existing desktop/mobile viewport threshold.
- Retrieving and processing offsets derive from one-third and two-thirds of the selected duration.
- Both controllers consume the selected profile and orientation changes do not replace it within an active operation.
