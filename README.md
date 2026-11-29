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
.github/                 Persistent development instructions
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
.nojekyll                Prevent Jekyll processing on GitHub Pages
```

## Local development

Serve the repository through a static HTTP server. From the repository root:

```powershell
python -m http.server 8000
```

Open `http://localhost:8000/`. ES modules should not be expected to work reliably through `file://` URLs.

## GitHub Pages

The project is intended for GitHub Pages project-level hosting at a repository path such as `/CitiesWithoutNumbers/`. Links and asset references are relative. `.nojekyll` keeps static files available without Jekyll processing.

Do not assume absolute filesystem or repository URLs. The owner must explicitly approve any deployment, commit, or push.

## Campaign data

Campaign content is kept separately in `data/*.json`. Phase 1 collections are valid, empty placeholders and do not invent campaign lore. Add confirmed public campaign content only.

## Current status

**Phase 1 — Project foundation** is implemented:

- Directory structure and persistent instructions
- Minimal room foundation page
- Initial CSS and JavaScript modules
- Empty campaign JSON collections
- Planning and validation documentation

Interactive hotspots, the scrapbook, animations, campaign databases, and character interfaces are intentionally deferred to later roadmap phases.

## Contribution guidelines

- Read `.github/copilot-instructions.md` and the documents in `docs/` before changing implementation.
- Preserve existing files and original artwork.
- Keep presentation, behavior, and campaign data separated.
- Use semantic HTML, accessible controls, and relative paths.
- Never invent lore or publish credentials or private information.
- Validate HTML, CSS, JavaScript, JSON, asset references, local HTTP serving, and GitHub Pages compatibility.
- Stop at the scope of the active phase.
