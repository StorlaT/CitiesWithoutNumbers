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
- No build step is required in the foundation.
- `.nojekyll` prevents Jekyll processing.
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
- Hotspots use normalized coordinates on the 3:2 room canvas and are independent of browser viewport dimensions.
