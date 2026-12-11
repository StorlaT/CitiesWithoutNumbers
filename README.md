# Cities Without Numbers — Vespor's Room

An immersive, accessible campaign-documentation website for Vespor's apartment in a *Cities Without Number* tabletop roleplaying campaign. The room artwork is intended to become the primary point-and-click navigation interface.

Vespor uses they/them pronouns. This repository contains public campaign documentation only; no private or sensitive information should be committed.

## Technology

- HTML5
- CSS3
- Vanilla JavaScript ES modules
- JSON campaign data
- Static GitHub Pages hosting
- No frontend framework, backend, database, or build step in the current phase

## Project structure

```text
.github/                 Development instructions and GitHub Actions workflows
assets/backgrounds/      Preserved room artwork
assets/characters/       Future character media
assets/scrapbook/        Future scrapbook media
assets/objects/          Future interactive-object media
assets/icons/            Future interface icons
css/                     Global, room, and scrapbook styles
data/                    Campaign JSON collections
docs/                    Design, requirements, architecture, roadmap, and testing
js/                      ES module entry and feature modules
tests/                   Future automated and manual test assets
index.html               Static foundation entry point
.nojekyll                Legacy branch-publishing marker
```

## Local development

Serve the repository through a static HTTP server. From the repository root:

```powershell
python -m http.server 8000
```

Open `http://localhost:8000/`. ES modules should not be expected to work reliably through `file://` URLs.

## GitHub Pages

The project is intended for GitHub Pages project-level hosting at a repository path such as `/CitiesWithoutNumbers/`. Links and asset references are relative. The Pages workflow packages only `index.html`, `assets/`, `css/`, `data/` and `js/` without Jekyll processing. Tests, fixtures and review tooling are not included in that deployment artifact.

Do not assume absolute filesystem or repository URLs. The owner must explicitly approve any deployment, commit, or push.

## Campaign data

Campaign content is kept separately in `data/*.json`. Phase 1 collections are valid, empty placeholders and do not invent campaign lore. Add confirmed public campaign content only.

## Current status

The immersive apartment and scrapbook implementation are present:

- Desktop Journey room with calibrated, enabled hotspots
- Journey Lite hamburger navigation and single-page scrapbook presentation
- Physical two-page scrapbook spreads with 1300 ms page-turn animations
- Photograph enlargement, Escape dismissal and focus restoration
- Responsive, keyboard, accessibility and cross-browser test coverage
- Stage 7 regression stabilization and runtime modernization in progress

Unfinished destinations remain intentionally out of scope. Add confirmed public campaign content only; do not invent placeholder lore.

## Contribution guidelines

- Read `.github/copilot-instructions.md` and the documents in `docs/` before changing implementation.
- Preserve existing files and original artwork.
- Keep presentation, behavior, and campaign data separated.
- Use semantic HTML, accessible controls, and relative paths.
- Never invent lore or publish credentials or private information.
- Validate HTML, CSS, JavaScript, JSON, asset references, local HTTP serving, and GitHub Pages compatibility.
- Stop at the scope of the active phase.

## Experience modes

Desktop mode activates at viewport widths of at least 1024 CSS pixels and heights of at least 600 CSS pixels. It shows the complete native 1670×942 apartment artwork, enabled point-and-click hotspots and collapsed hamburger navigation anchored over the apartment canvas.

All other dimensions use mobile mode. The artwork is decorative, hotspots are inactive, and an accessible hamburger menu provides enabled navigation destinations.

## Hotspot configuration

`data/hotspots.json` is the interaction source of truth. Computer, Scrapbook, Datapad, Kitsune Sculpture, Bed and City View are enabled. Calibrated normalized coordinates remain unchanged. Framed Photographs has no independent hotspot.

## Testing

Node.js 24 and npm 11 are required for test tooling.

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

Visual regression baselines require human approval. Testing dependencies are development-only; the Pages workflow copies static production files without compiling the application.
