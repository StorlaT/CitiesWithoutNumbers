# Requirements

## Functional requirements — confirmed
- **FR-001:** The project shall provide an HTML entry point for the Vespor room experience.
- **FR-002:** The landing page shall display `assets/backgrounds/vespor-room.png` without modifying the source image.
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
- **REQ-DESKTOP-002:** The desktop artwork shall preserve its 3:2 aspect ratio and native resolution limit.
- **REQ-MOBILE-001:** Mobile viewports shall use a decorative artwork header and accessible hamburger navigation.
- **REQ-MOBILE-002:** Mobile navigation shall include only enabled hotspots and shall close after selection.
- **REQ-RESPONSIVE-001:** Desktop mode begins at 1024 CSS pixels wide and 600 CSS pixels tall; all other dimensions use mobile mode.
- **REQ-RESPONSIVE-002:** Interaction mode shall reevaluate after resize without closing active content.
- **REQ-HOTSPOT-001:** Hotspot identifiers, labels, descriptions, mappings, normalized boundaries and enabled states shall be validated.
- **REQ-HOTSPOT-002:** Computer, Scrapbook and Datapad shall be the only enabled destinations.
- **REQ-VIEWER-001:** Desktop and mobile activation shall share one accessible modal viewer with loading, empty and error states.
- **REQ-VIEWER-002:** Escape and close controls shall dismiss the viewer and restore appropriate focus.
- **REQ-DATA-001:** Campaign and hotspot records shall load through relative JSON requests with validation and safe text rendering.
- **REQ-DEBUG-001:** `?debug=true` shall expose boundaries, states and normalized pointer coordinates only in debug mode.
- **REQ-A11Y-001:** Desktop and mobile interactions shall support keyboard, touch and WCAG 2.2 AA-oriented semantics.
- **REQ-DEPLOY-001:** Production behavior shall remain directly deployable with relative paths and no build step.

## Verified/confirmed additions
- Bed and Kitsune Sculpture are reserved and disabled.
- City View is reserved and disabled.
- Framed Photographs are not an independent hotspot.
