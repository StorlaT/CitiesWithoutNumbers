# Requirements

## Functional requirements — confirmed
- **FR-001:** The project shall provide an HTML entry point for the Vespor room experience.
- **FR-002:** The landing page shall display `assets/backgrounds/vespor-room.webp` without modifying the source image.
- **FR-003:** Campaign content shall be stored separately from presentation logic.
- **FR-004:** The foundation shall provide semantic navigation that remains available without room hotspots.
- **FR-005:** JavaScript shall use ES modules where appropriate.
- **FR-006:** The static project shall operate under GitHub Pages project-level relative URLs.
- **FR-007:** Empty campaign datasets shall be valid JSON and shall not contain invented lore.

## Non-functional requirements — confirmed
- **NFR-001:** The site shall use HTML5, CSS3, and vanilla JavaScript.
- **NFR-002:** The site shall not require a backend or database in the current phase.
- **NFR-003:** The project shall support desktop, tablet, and mobile layouts.
- **NFR-004:** UTF-8 shall be used for text assets.
- **NFR-005:** Interactive foundations shall support keyboard focus and accessible names.
- **NFR-006:** Motion must respect `prefers-reduced-motion`.
- **NFR-007:** Original artwork shall not be converted, cropped, resized, or overwritten by implementation work.
- **NFR-008:** Deployed campaign content shall be treated as public.

## Proposed future requirements
- **PF-001:** Scrapbook interactions shall display campaign photographs and memories.
- **PF-002:** Journal interactions shall display session logs and reflections.
- **PF-003:** Datapad interactions shall display contacts and communications.
- **PF-004:** Terminal interactions shall display missions, factions, and intelligence.
- **PF-005:** Framed photographs shall link to character profiles.
- **PF-006:** Kitsune and character areas shall display Vespor's profile.
- **PF-007:** The window shall expose city locations and districts.
- **PF-008:** Character cards shall present biographies and statistics after real campaign data exists.

## Phase 3 stable requirements
- **REQ-DESKTOP-001:** Desktop viewport widths and heights shall contain the complete apartment without normal page scrolling.
- **REQ-DESKTOP-002:** The desktop artwork shall preserve the native 1670×942 aspect ratio and permit proportional upscaling.
- **REQ-MOBILE-001:** Mobile viewports shall use a decorative artwork header and accessible hamburger navigation.
- **REQ-MOBILE-002:** Mobile navigation shall include only enabled hotspots and shall close after selection.
- **REQ-RESPONSIVE-001:** Desktop mode begins at 1024 CSS pixels wide and 600 CSS pixels tall; all other dimensions use mobile mode.
- **REQ-RESPONSIVE-002:** Interaction mode shall reevaluate after resize without closing active content.
- **REQ-HOTSPOT-001:** Hotspot identifiers, labels, descriptions, mappings, normalized boundaries and enabled states shall be validated.
- **REQ-HOTSPOT-002:** Computer, Scrapbook, Datapad, Kitsune Sculpture, Bed and City View shall be the only enabled destinations.
- **REQ-VIEWER-001:** Desktop and mobile activation shall share one accessible modal viewer with loading, empty and error states.
- **REQ-VIEWER-002:** Escape and close controls shall dismiss the viewer and restore appropriate focus.
- **REQ-DATA-001:** Campaign and hotspot records shall load through relative JSON requests with validation and safe text rendering.
- **REQ-DEBUG-001:** `?debug=true` shall expose boundaries, states and normalized pointer coordinates only in debug mode.
- **REQ-A11Y-001:** Desktop and mobile interactions shall support keyboard, touch and WCAG 2.2 AA-oriented semantics.
- **REQ-DEPLOY-001:** Production behavior shall remain directly deployable with relative paths and no build step.

## Verified/confirmed additions
- All six approved hotspots are enabled; Framed Photographs remain decorative.

## Phase 4.1 confirmed scrapbook requirements
- **REQ-SCRAPBOOK-001:** The scrapbook configuration shall be valid, versioned JSON with presentation assets and ordered memories.
- **REQ-SCRAPBOOK-002:** Only enabled memories shall receive page numbers or navigate in published spreads.
- **REQ-SCRAPBOOK-003:** Desktop shall render opening, paired memory and closing spreads.
- **REQ-SCRAPBOOK-004:** Odd desktop memories shall receive an automatic unnumbered blank facing page.
- **REQ-SCRAPBOOK-005:** Mobile shall render the title page and enabled memories without covers or blank faces.
- **REQ-SCRAPBOOK-006:** Scrapbook state shall remain independent from room hotspot state.
- **REQ-SCRAPBOOK-007:** Missing files and malformed configuration shall produce accessible fallback states.

## Phase 4.2.1 confirmed requirements
- **REQ-SCRAPBOOK-PHOTO-001:** Memory pages may reference an optional fullImage asset.
- **REQ-SCRAPBOOK-PHOTO-002:** Memory selection shall open a full-viewport photograph viewer.
- **REQ-SCRAPBOOK-PHOTO-003:** Photograph Escape dismissal shall restore scrapbook focus and preserve the reading position.
- **REQ-SCRAPBOOK-PHOTO-004:** Missing fullImage assets shall fall back to decorated memory artwork.
- **REQ-SCRAPBOOK-IMMERSIVE-001:** The scrapbook shall hide generic object-viewer chrome and use the physical book as the popup surface.

## DP-02.5 certified datapad requirements
- **REQ-DP025-001:** Exactly one semantic datapad hardware button shall expose the momentary activate or return-to-home action.
- **REQ-DP025-002:** The visible octagonal control shall remain separated from an independent pointer/touch hit area targeting at least 44 × 44 CSS pixels.
- **REQ-DP025-003:** The active viewer owner shall exclusively receive resize and asynchronous rendering operations.
- **REQ-DP025-004:** Datapad state and destination shall survive responsive transitions without recreating the application instance.
- **REQ-DP025-005:** Scrapbook reading position and active shared-viewer ownership shall survive resizing when the scrapbook remains active.
- **REQ-DP025-006:** Obsolete data and scrapbook requests shall not overwrite an active replacement viewer after close or reopening.

## DP-03 Personal Archives requirements
Personal Archives is a datapad application with a centralized Character Directory and data-driven Personal Files. Personal Dossier is mandatory; other subsections are independently configurable. The formal requirements, schema and implementation plan are authoritative in:
- `docs/PERSONAL_ARCHIVES_REQUIREMENTS.md`
- `docs/PERSONAL_ARCHIVES_SCHEMA.md`
- `docs/PERSONAL_ARCHIVES_ARCHITECTURE.md`
- `docs/PERSONAL_ARCHIVES_IMPLEMENTATION_PLAN.md`
- `docs/PERSONAL_ARCHIVES_TRACEABILITY.md`

No production Personal Archives component or character record is implemented by DP-03.0.

## DP-03.1 implemented character data foundations
- The centralized directory and Personal File structures have machine-readable JSON Schema definitions.
- Reusable dependency-free validation covers directory entries, Personal Files, statuses, sections, structured content and cross-record integrity.
- `data/characters.json` remains compatible and empty.
- Synthetic fixtures do not contain production campaign information.
- Application rendering and populated character records remain deferred.

## DP-03.2 implemented Personal Archives shell
- Personal Archives is exposed as the existing operating-system archive entry.
- The shell has a reusable application header, directory location and responsive content container.
- Loading, empty and technical error states are rendered accessibly.
- Hardware Home, close/reopen and viewer ownership remain established datapad responsibilities.
- Production character entries and individual Personal Files remain deferred.

## DP-03.2.1 application navigation refinement
- Personal Archives uses persistent application header and footer regions with independently scrollable content.
- Back is removed from the header and displayed in the bottom-left of the footer as `‹ BACK`.
- Back is a semantic control with a minimum 44 × 44-pixel interaction target.
- Header and footer remain inside the datapad safe area and do not overlay physical hardware.
- The layout convention is reusable by future datapad applications.

## DP-03.2.3 persistent System Activity Layer
- The datapad operating system owns exactly one persistent status indicator for the active session.
- Application rendering may replace the application host but must not recreate or replace the status element.
- Status messages use a reserved region with a stationary bullet and left-aligned, fixed text start position.
- Status colours and pulse behaviour are centralized and follow ready, active and error presentation rules.
- Desktop, landscape, portrait, narrow and increased-text presentations retain safe-area containment.
- Reduced-motion preferences preserve status and functional feedback while disabling decorative pulse and minimizing transitions.
- Product-owner visual acceptance remains pending; DP-03.2.2 outstanding acceptance is not implied to be complete.
