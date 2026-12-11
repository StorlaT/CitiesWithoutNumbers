# DP-03.3-R1 Character Directory Acceptance Preparation Report

## Start Here

- **Local visual gallery:** `visual-candidates/dp033-character-directory/index.html`
- **Desktop review URL:** `http://127.0.0.1:4174`
- **Physical-device review URL:** use the private address printed by the server.
- **Synthetic directory route:** `http://127.0.0.1:4174/data/characters.json`

The review server is not currently running. When started, it serves the application with the synthetic fixture `tests/fixtures/personal-archives/directory-dp033-multiple.json`; it does not modify `data/characters.json`. It listens on all network interfaces and should be used only on a trusted network.

## Existing Deliverables Verified

- Updated empty-state implementation is present.
- Static visual gallery exists locally, but its mobile section includes a desktop screenshot, and the earlier before-image was overwritten.
- Populated desktop and mobile candidates are present.
- Neutral and broken Identity Mark fallback candidates are present.
- Physical-device fixture server is present but stopped.
- Known issue CWN-KI-001 remains resolved — non-reproducible.
- Complete unit and browser evidence exists.
- R1 final-source manifest and fingerprint exist.

The fixture has only two published rows, no successfully loaded Identity Mark artwork, and insufficient rows to demonstrate a long scrolling list. The earlier completeness claim was incorrect.
The gallery and temporary capture/review tools are retained locally but excluded from the repository checkpoint; their references in this historical report describe local evidence, not files available in a fresh checkout.

## Interactive Review Environment

PowerShell start command:

```powershell
node ci-artifacts\serve-dp033-review.cjs
```

Stop command:

```text
Press Ctrl+C in the server terminal.
```

Determine the mobile-accessible address:

```powershell
Get-NetIPAddress -AddressFamily IPv4
```

Use the private IPv4 address printed by the server.

The synthetic fixture server uses port `4174` and may be changed with `DP033_REVIEW_PORT`.

## Manual Desktop Checklist

- Identity Mark size and clarity.
- Character name typography.
- 64px or naturally expanded row height.
- Navigation chevron.
- Row separators.
- Hover and pressed states.
- Keyboard focus.
- Independent scrolling.
- Back, hardware Home and external Close behavior.

## Manual Mobile Portrait Checklist

- 36px Identity Mark size.
- Character name readability.
- 56px or naturally expanded row density.
- Touch interaction.
- Long-name wrapping.
- Independent content scrolling.
- Header/footer containment.

## Manual Mobile Landscape Checklist

- Available content space.
- Row presentation.
- Touch interaction.
- Header/footer containment.
- Hardware control accessibility.

## Manual Orientation and Fallback Checklist

- Directory remains populated.
- Character ordering remains unchanged.
- No unnecessary retrieval or reconstruction restart.
- Neutral fallback remains visually neutral.
- Broken and missing marks remain aligned and selectable.
- Back, Home, Close and scrolling remain functional.

## Updated Acceptance Register

| ID | Requirement | Status |
|---|---|---|
| VR-001 | Desktop empty-state presentation | Accepted |
| VR-002 | Removal of redundant empty-state description | Accepted |
| VR-003 | Populated desktop directory | Accepted |
| VR-004 | Populated mobile portrait | Accepted |
| VR-005 | Populated mobile landscape | Accepted |
| VR-006 | Identity Mark dimensions | Accepted |
| VR-007 | Neutral Identity Mark fallback | Accepted |
| VR-008 | Directory row geometry and interaction | Accepted |
| VR-009 | Physical-device presentation | Accepted |

The product owner supplied final desktop, mobile and physical-device approval on December 11, 2026. Production Identity Mark artwork verification is deferred to DP-03.7 and DP-03.8.

## Regression Reconciliation

- Unit: 115 passed, 0 failed, exit code 0.
- Playwright: 321 passed, 261 skipped, 0 failed/interrupted/unexecuted.
- Integration: passed.
- Accessibility: passed.
- Visual: passed.
- Final R1 source fingerprint: `a82ccd2a6d9684e16a4f7cc3010b60bd7e8a78b4439d6927892206e7e0ff65e5`.
- R1 manifest: `ci-artifacts/dp033-r1-final-source-manifest.txt`.

The listed R1 manifest entries and aggregate fingerprint were verified on December 11, 2026. The manifest is selective rather than a complete repository inventory. A later targeted check found keyboard focus lost on row selection; an explicitly authorized fix and populated-directory Axe test have since passed. The configured visual candidate captures are not pixel-comparison tests.

## Known Issue

CWN-KI-001 remains **Resolved — Non-reproducible**:
- Native Safari manual verification succeeded.
- Local and subsequent hosted Desktop WebKit verification passed.
- Historical hosted failure evidence remains preserved.
- The original root cause remains undetermined.
- Reopening criteria remain active.

## Production Integrity

- `data/characters.json` remains `{ "schemaVersion": 1, "characters": [] }`.
- No production character records or synthetic fixture switch were introduced.
- At preparation time, no commit, push or deployment was performed.

## Changed File Inventory

DP-03.3-R1 implementation and preparation add or change:
- `js/datapad-app.js`
- `css/datapad.css`
- `tests/functional/datapad.spec.js`
- `ci-artifacts/serve-dp033-review.cjs`
- `ci-artifacts/capture-dp033.cjs`
- `visual-candidates/dp033-character-directory/index.html`
- `visual-candidates/dp033-character-directory/*.png`
- DP-03.3 acceptance/report/documentation files.
