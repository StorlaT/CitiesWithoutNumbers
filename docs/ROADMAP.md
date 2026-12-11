# Roadmap

1. **Website foundation** — Static structure, documentation and empty campaign data.
2. **Core interaction engine** — Room rendering, normalized hotspots and shared object viewer.
3. **Apartment experience, responsive navigation and quality engineering** — Desktop/mobile modes and automated testing foundation.
4. **Datapad — Character card collection** — Confirmed character cards, biographies and statistics.
5. **Scrapbook — Campaign memories** — Page-turning scrapbook and confirmed photographs or keepsakes.
6. **Computer — Mission logs and archives** — Mission, contract, intelligence, contacts and faction views.
7. **City view — Advertisements and world-building** — Confirmed fictional locations and environmental records.
8. **Bed — Purpose to be determined** — Reserved for future confirmed use.
9. **Visual polish, comprehensive regression and exploratory testing** — Refined presentation and QA.

Automated testing accompanies every development phase. Phase 9 does not defer test implementation until the end of development.

## Definition of Done
- Acceptance criteria implemented and requirements documented.
- Applicable unit, functional, integration, accessibility and responsive tests added or updated.
- Existing regression suites executed and failures investigated.
- Desktop and mobile behavior validated.
- No unintended console errors or unhandled exceptions.
- Requirements traceability maintained.
- Documentation and assumptions updated.
- Visual changes reviewed by a human before approval.
- Human review and commit approval remain explicit external actions.

## Phase 4 structure
- 4.0 Scrapbook asset preparation — completed by the campaign owner.
- 4.1 Core scrapbook engine — completed.
- 4.2 Physical scrapbook presentation — outer cover, rings, spine and physical material effects.
- 4.3 Animations and interactive enhancements — page turns, opening/closing motion and swipe gestures.
- 4.4 Final validation and documentation — comprehensive review and approved release readiness.

## Stage 7 stabilization and modernization
- 7.0 regression stabilization: in progress until the complete local suite passes; obsolete geometry and dialog expectations are to be documented only with verified evidence.
- 7.1 runtime modernization: Node.js 24/npm 11 are supported locally and in GitHub Actions.
- 7.2 cleanup: preserve the approved animation geometry and timing; remove only confirmed obsolete CSS and JavaScript.
- Stage 8 hosted and manual sign-off remain pending until an authorized commit and push and explicit human visual approval.

## DP-01 physical datapad housing
- DP-01.1 implemented the approved 1586×992 physical artwork shell separately from future screen applications.
- Datapad hotspot and hamburger navigation use the shared viewer lifecycle.
- The inactive screen is aligned with the artwork opening and Journey Lite retains the simplified 16:10 shell.
- DP-01.2 confirmed the apartment artwork is 1670×942 and synchronized desktop geometry to that native ratio.
- Independent home button artwork, illuminated indicators and character application UI remain out of scope.
- Final visual approval remains a human action.

## DP-02 digital application shell
- Standby, active and reset lifecycle implemented behind the shared datapad viewer.
- CSS-generated octagonal capacitive control uses standby, hover, focus, pressed and active states.
- Neutral home and informational archive views establish reusable navigation and digital design tokens.
- Journey and Journey Lite share one application state engine and preserve destinations across viewport transitions.
- Character dossiers, biometrics, NetLink, character databases and future screen effects remain deferred.

## DP-02.1 portrait Journey Lite
- Portrait orientation now uses a vertically oriented CSS housing with bottom-centred purple capacitive control.
- Landscape Journey Lite retains the horizontal left-rail concept.
- Application header and hardware control remain stationary while content scrolls natively.
- Shared application state and destination persist across portrait/landscape transitions.
- Deferred dossiers, biometrics, NetLink, character database and audio remain outside DP-02.1.

## DP-02.2 unified artwork housing
- All desktop, tablet and phone modes use `assets/datapad/datapad-housing.webp`.
- Portrait Journey Lite derives its geometry from a 90-degree counterclockwise artwork rotation.
- The CSS-generated Journey Lite housing and duplicate mobile control have been removed.
- One semantic capacitive control, one application instance and one physical housing remain.
- Character dossiers, biometric startup, NetLink and deferred screen effects remain outside scope.

## DP-02.3 responsive stylesheet consolidation
- Datapad CSS is separated into shared design, hardware, desktop, landscape and portrait sections.
- Desktop, portrait and landscape layout values are independently configurable through scoped custom properties.
- Desktop and portrait panel margins, header spacing and panel/navigation spacing have been stabilized.
- Unified portrait control geometry and symbol sizing no longer rely on duplicate rules or `!important` declarations.
- Further dossier, biometric, NetLink and character functionality remains deferred.

## DP-02.5 product-owner closure
- DP-02.5 was formally accepted on 2026-12-04 by product-owner authorization.
- Visual acceptance, physical-device acceptance and final certification gates are complete.
- Desktop, portrait and landscape datapad baselines are accepted.
- The phase is closed; DP-03 remains unstarted and requires separate explicit authorization.

## DP-03.0 Personal Archives requirements and architecture
- Requirements, architecture, character schema and implementation planning are documented without production implementation.
- Personal Archives prioritizes Character Directory, Personal Files and mandatory Personal Dossier before DP-04.
- Vespor and Aura are the initial character scope; NPC and additional player-character integration remain deferred.
- Existing Vespor portrait, emblem and nameplate assets require implementation-phase validation.
- Aura lacks an established Personal Archives artwork set.
- The approved implementation sequence is DP-03.1 through DP-03.10, followed by DP-04.

## DP-03.1 character data schema implementation and validation
- Machine-readable directory and Personal File JSON Schemas are implemented under `schemas/`.
- Reusable dependency-free validation utilities and diagnostics are implemented in `js/personal-archives-validator.js`.
- The production directory remains empty and schema-versioned; no Vespor or Aura campaign records are populated.
- Synthetic fixtures and unit tests cover statuses, subsections, integrity, artwork, boundaries and privacy-safe diagnostics.
- DP-03.1 remains implementation-complete pending product-owner acceptance and human regression review.

## DP-03.2 Personal Archives application shell
- The existing datapad operating system exposes one Personal Archives entry.
- The shell, application header, directory location, loading/empty/error states and lifecycle integration are implemented.
- Populated Character Directory rendering and Personal File navigation remain deferred to DP-03.3 and later phases.
- Product-owner visual acceptance remains pending; technical implementation is complete.

## DP-03.2.1 application navigation and responsive refinement
- Personal Archives uses persistent header, scrollable content and persistent footer layout.
- The bottom-left semantic Back control displays `‹ BACK` and uses at least a 44 × 44-pixel target.
- Existing hardware Home and datapad lifecycle behavior remain unchanged.
- Desktop, landscape and portrait evidence is captured; product-owner navigation acceptance remains pending.

## DP-03.2.3 persistent System Activity Layer
- Persistent operating-system status ownership is separated from replaceable application rendering.
- Centralized status labels, colours and animation mappings support current activity states and future configuration.
- Stationary desktop and compact responsive geometry is implemented with reduced-motion support.
- Identity, stationary-geometry and representative mobile browser tests accompany implementation.
- Product-owner visual acceptance remains pending before DP-03.2.4 or DP-03.3 authorization.

## DP-03.2.3.1-R1 responsive layout and activity synchronization remediation
- Portrait and narrow-portrait geometry, shared header ownership and 12px portrait content spacing are implemented.
- The shared portrait header uses a 5rem minimum height with content-driven growth and no rigid maximum height.
- Deterministic unit and functional synchronization tests cover loading withholding, success, genuine failures and stale cancellation.
- Targeted geometry passes in Desktop Chromium, Mobile Chromium and Mobile WebKit.
- The complete rerun passed 274 Playwright scenarios with 248 intentional skips and no reported failures.
- Increased-text, complete visual-evidence review and product-owner visual acceptance remain pending.

## DP-03.2.4 Digital Reconstruction Transition Engine
- A reusable, application-agnostic reconstruction engine is implemented and integrated with Personal Archives.
- The engine derives visual progress from System Activity lifecycle state and uses presentation readiness for final resolution.
- Complete unit and six-browser engineering verification passed.
- Product-owner desktop, Journey Lite and physical-device performance acceptance is complete.
- The next authorized implementation is DP-03.3 Character Directory.

## Known hosted WebKit issue resolution
- `CWN-KI-001` records two isolated GitHub Actions Desktop WebKit Scrapbook navigation stability failures.
- Local targeted certification is 8/8 passing, the subsequent standard hosted workflow passed, and the product owner's native Safari MacBook verification was successful.
- The issue is resolved as non-reproducible; no production defect or original root cause was confirmed.
- The documented reopening criteria remain active.

## DP-03.3 Character Directory
- The Character Directory implementation consumes the existing empty production character index.
- Publication filtering, display order, row rendering, Identity Mark fallback and selection intent are implemented.
- Personal File rendering remains deferred to DP-03.4.
- Engineering certification passed: 115 unit; 321 Playwright passes, 261 skips, zero failures.
- Product-owner desktop, mobile and physical-device visual acceptance was pending at the engineering checkpoint.

### DP-03.3 certification update
- On December 11, 2026, the product owner accepted VR-001 through VR-009, including desktop, mobile and physical-device review.
- Keyboard focus and scroll preservation were corrected after explicit authorization and verified in the targeted directory regression. Production Identity Mark artwork verification is deferred to DP-03.7 and DP-03.8.
- Final certification remains conditional on the repository checkpoint and hosted regression and deployment verification. DP-03.4 requires separate authorization.
