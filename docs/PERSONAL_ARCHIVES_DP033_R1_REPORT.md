# DP-03.3-R1 Character Directory Visual Refinement Report

## Approved implementation
The empty Character Directory panel now displays only `NO RECORDS FOUND`. The redundant `The Character Directory is empty.` paragraph is removed, and the panel height follows the remaining heading and existing padding.

The populated directory, Identity Marks, row geometry, navigation, timing profiles and physical Datapad presentation remain unchanged.

## Visual review
- Local gallery: `visual-candidates/dp033-character-directory/index.html`
- Desktop, Journey Lite, portrait, landscape, narrow, fallback, error, increased-text, hover and focus candidates are included.
- Synthetic directory data is fictional and used only for fixture/request interception or the development review server.
- These historical gallery and review-tool artifacts remain local and are excluded from the checkpoint; they are not available in a fresh checkout.

## Before and after evidence
- Before: `visual-candidates/dp033-character-directory/dp033-empty-before.png`
- After: `visual-candidates/dp033-character-directory/dp033-empty.png`

## Physical-device review
The temporary review server serves the synthetic fixture for `/data/characters.json` while preserving `data/characters.json`.

Windows PowerShell:
1. In the repository, run `node ci-artifacts/serve-dp033-review.cjs`.
2. Determine the `Physical-device address` printed by the server, or run `Get-NetIPAddress -AddressFamily IPv4`.
3. On a device on the same network, open the printed address, for example `http://192.168.1.50:4174`.
4. Open the Datapad, activate Personal Archives and inspect the populated Character Directory.
5. Test portrait and landscape by rotating the phone.
6. Press `Ctrl+C` in PowerShell to stop the server.
7. Verify `data/characters.json` still contains `{ "schemaVersion": 1, "characters": [] }`.

Firewall prompts may require allowing Node.js on the private network. No Windows firewall or network settings are changed automatically.

The server is a local-only development mechanism; it is not registered as a production route or fixture switch.

## CWN-KI-001
The known issue remains `Resolved — Non-reproducible`.
- Native Safari manual verification succeeded on MacBook.
- Local and subsequent hosted Desktop WebKit verification passed.
- Historical hosted failure evidence remains preserved.
- The original root cause remains undetermined.
- Reopening criteria remain active.

## Outstanding product-owner acceptance
Historical status at the time of R1; all items below were subsequently approved by the product owner on December 11, 2026:
- Populated desktop directory.
- Populated mobile portrait and landscape directories.
- Identity Mark dimensions.
- Neutral fallback.
- Directory row geometry and interaction.
- Physical-device presentation.

## Limitations
- Product-owner visual acceptance is not inferred from screenshots or automated assertions.
- The development server is not designed for public internet exposure.
- Later reconciliation found that the fixture has only two published rows and no successfully loaded Identity Mark artwork. The before-image was overwritten; the gallery includes a desktop screenshot in its mobile section.

## Regression results
- Unit: 115 passed, 0 failed, exit code 0.
- Playwright: 321 passed, 261 skipped, 0 failed/interrupted/unexecuted.
- Integration: passed.
- Accessibility: passed.
- Visual: passed.
- Desktop and mobile empty-state assertions passed across applicable desktop projects.

## Final-source manifest
See `ci-artifacts/dp033-r1-final-source-manifest.txt`.
Fingerprint: `a82ccd2a6d9684e16a4f7cc3010b60bd7e8a78b4439d6927892206e7e0ff65e5`.
