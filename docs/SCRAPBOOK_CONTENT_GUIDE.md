# Scrapbook Content Guide

## Image preparation
1. Prepare a square image, because scrapbook memory and presentation surfaces use square artwork.
2. Export to WebP and preserve transparency where the original needs it.
3. Name presentation assets with the `scrapbook-` prefix and lowercase hyphen-separated words.
4. Place prepared files in `assets/scrapbook/`.

## Published memory example
Edit `data/scrapbook.json` and add one entry:

```json
{
  "id": "eighth-memory",
  "title": "An Eighth Memory",
  "image": "assets/scrapbook/scrapbook-eighth-memory.webp",
  "description": "A meaningful accessible description of the photograph.",
  "enabled": true
}
```

Do not add HTML, CSS or JavaScript for a normal scrapbook entry.

## Configuration operations
- Reorder: move the object in the `pages` array.
- Disable: set `enabled` to false.
- Re-enable: set `enabled` to true.
- Remove: delete the object from `pages`.
- Replace artwork: keep the same filename and replace the file, or update the JSON path when using a new filename.
- Change presentation: update `presentation.insideCover`, `presentation.titlePage` or `presentation.blankPage`.

## Adding an eighth memory
A collection of seven memories produces one blank page beside memory seven. Adding an eighth enabled entry replaces that blank page with the eighth memory on the right; a ninth entry begins a new memory spread.

## Validation
Run `npm run test:unit` and `npm run test:functional -- --project="Desktop Chromium"`. Serve locally through `python -m http.server 8000` and open `http://localhost:8000/`.

## Publishing
Commit confirmed public campaign content and push only with explicit approval. GitHub Pages serves relative assets directly. Replacing an existing file may require a hard refresh because browser caching can retain the former image.

## Original photographs
Add an optional `fullImage` property for a memory:

```json
"fullImage": "assets/scrapbook/photos/example-original.webp"
```

When configured, selecting the decorated memory artwork opens the standalone photograph. If the photograph is missing or invalid, the decorated memory artwork is used as fallback. Omitting `fullImage` also uses the decorated memory artwork.
