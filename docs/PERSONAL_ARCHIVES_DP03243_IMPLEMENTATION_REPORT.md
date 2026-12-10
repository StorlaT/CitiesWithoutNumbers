# DP-03.2.4.3 Implementation Report

## Implementation
- Centralized presentation timing is defined in `js/presentation-timing.js`.
- Journey uses 1800ms nominal presentation duration.
- Journey Lite uses 1200ms nominal presentation duration.
- RETRIEVING DATA occurs at one-third duration; PROCESSING occurs at two-thirds duration.
- DatapadApp selects the profile from the existing viewport threshold and passes it to SystemActivityController and DigitalReconstructionEngine.
- Orientation changes do not restart an active operation.

## Manual pacing adjustment
Change `PRESENTATION_TIMING.journey.durationMs` or `PRESENTATION_TIMING.journeyLite.durationMs` in `js/presentation-timing.js`. The stage offsets, reconstruction duration and readiness timing derive from the selected duration.

## Certification
- Unit: passing.
- Desktop Chromium: 87 passed, 5 skipped.
- Desktop Firefox: 58 passed, 34 skipped.
- Desktop WebKit: 58 passed, 34 skipped.
- Mobile Chromium: 24 passed, 68 skipped.
- Mobile WebKit: 16 passed, 76 skipped.
- Microsoft Edge: 58 passed, 34 skipped.
- Total: 301 passed, 251 skipped, 0 failed.

## Evidence
- `ci-artifacts/dp03243-timing.txt`
- `ci-artifacts/measure-dp03243-timing.cjs`
- `visual-candidates/dp03243-timing-profiles/`

## Source fingerprint
`3c60ea2f8b6c9aafc091815a2d5c8412fb3cd45cf92bf2c326ed12f5690ec8ea`

## Historical count reconciliation
The earlier monolithic aggregate of 300 passed is incorrect. Summing the individual browser project logs gives 301 passed and 251 skipped, with 0 failures.

## Final acceptance
Product-owner Journey, Journey Lite and physical-device pacing acceptance is complete:
- "timing is fixed"
- "everything is good from a manual regression we can move on"
