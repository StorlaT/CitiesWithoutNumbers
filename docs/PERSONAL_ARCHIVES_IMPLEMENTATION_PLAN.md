# Personal Archives Implementation Plan

## Phase sequence

### DP-03.1 — Character Data Schema Implementation and Validation
Objective: implement machine-readable schema artifacts and production-compatible validation utilities.
Scope: index/schema validation, status and section validation, reference/artwork checks and unit tests.
Exclusions: production character records, rendering, and application UI.
Completion gate: valid index and fixture records validate; invalid examples fail deterministically; no production character lore is added.

### DP-03.2 — Personal Archives Application Shell
Objective: integrate a Personal Archives destination into the existing datapad application shell.
Scope: destination state, directory/file state boundaries, loading states and shared lifecycle integration.
Exclusions: populated directory and character rendering beyond architectural placeholders.
Completion gate: destination preserves hardware, viewer ownership and close/reopen behavior.

### DP-03.3 — Character Directory
Objective: render directory entries from the centralized index.
Scope: publication filtering, display order, Identity Mark fallbacks and accessible open actions.
Exclusions: search/filter/sort.
Completion gate: index-only loading and keyboard/touch navigation pass responsive and accessibility tests.

### DP-03.4 — Personal File Navigation and Responsive Layout
Objective: establish desktop sidebar, landscape sidebar and portrait dropdown navigation.
Scope: persistent application/identity headers, independent section scrolling and responsive state preservation.
Exclusions: production character content beyond reference fixtures.
Completion gate: desktop, landscape and portrait layouts use one state and pass overflow/focus tests.

### DP-03.5 — Dynamic Personal Dossier Renderer
Objective: render the mandatory Personal Dossier from status-bearing fields.
Scope: identity/details/professional/residential/profile groups and portrait/nameplate/mark fallbacks.
Exclusions: optional subsection renderers.
Completion gate: generic dossier rendering works for data fixtures and all status states.

### DP-03.6 — Optional Subsection Rendering Framework
Objective: implement generic renderers for history, competencies, augmentations, equipment, connections, notes and photographs.
Scope: enabled/disabled states, status notices, empty states and cross-character navigation.
Exclusions: character-specific components and game mechanics.
Completion gate: one renderer framework handles representative data and references.

### DP-03.7 — Vespor Personal File Integration
Objective: integrate approved Vespor information and existing approved assets.
Scope: approved data, portrait, emblem, nameplate and any optional subsections approved for Vespor.
Exclusions: inventing missing lore or missing asset replacement.
Completion gate: product-owner accepts Vespor content and visual integration.

### DP-03.8 — Aura Personal File Integration
Objective: integrate approved Aura information and any approved artwork mapping.
Scope: an independent second Personal File that validates character independence.
Exclusions: treating existing scrapbook photography as an implicit Personal Archives portrait without approval.
Completion gate: product-owner accepts Aura content and artwork references.

### DP-03.9 — Visual Refinement and Acceptance
Objective: refine only within approved visual principles and existing datapad language.
Scope: responsive presentation, hierarchy, status treatment and artwork fallback.
Exclusions: redesign, approved geometry changes or character-specific recoloring of the OS.
Completion gate: product-owner visual acceptance.

### DP-03.10 — Full Regression and Accessibility Certification
Objective: execute complete data, integration, responsive and accessibility validation.
Scope: unit, functional, accessibility, integration and six-browser regression.
Completion gate: no mandatory failures; skips are justified and documented.

## Phase dependencies
DP-03.1 -> DP-03.2 -> DP-03.3 -> DP-03.4 -> DP-03.5 -> DP-03.6 -> DP-03.7 -> DP-03.8 -> DP-03.9 -> DP-03.10

## Cross-character navigation
Published Personal File references navigate to the target character and select Personal Dossier. Back navigation follows a deterministic history stack. Directory entry back navigation clears the file context. Closing datapad remains governed by existing reset lifecycle. Standalone connection records remain valid and do not create virtual directory entries.

## Test strategy
Every implementation phase adds unit and applicable functional/integration/accessibility coverage. Visual baselines require explicit human approval. Browser, responsive and skip accounting follow the existing six-project Playwright strategy.
