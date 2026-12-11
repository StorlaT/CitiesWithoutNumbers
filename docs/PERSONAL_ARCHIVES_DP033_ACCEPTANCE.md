# Personal Archives DP-03.3 Character Directory Acceptance Matrix

Status: **Product-owner visual and physical-device acceptance recorded; authorized keyboard remediation verified; hosted deployment and checkpoint verification pending.**

## Baseline
- Starting branch: `main`
- Starting commit: `6dcee7174ba44d058d0fc9094b07f16d61d68ccc`
- Production directory: `data/characters.json`
- Production character entries: 0

## Engineering acceptance

| ID | Criterion | Status | Evidence |
|---|---|---|---|
| DP-033-AC-01 | Starting baseline verified | PASS | Git baseline and existing schema/controller review |
| DP-033-AC-02 | Existing character index consumed | PASS | `PersonalArchivesController.fetchDirectoryDefault()` loads `data/characters.json` |
| DP-033-AC-03 | Existing schema preserved | PASS | `validateDirectory` remains authoritative |
| DP-033-AC-04 | Existing validation integrated | PASS | Unit and controller validation coverage |
| DP-033-AC-05 | Directory data-driven | PASS | No character names, IDs or ordering rules hardcoded in renderer |
| DP-033-AC-06 | Published characters render | PASS | Functional DP-033-101 |
| DP-033-AC-07 | Unpublished excluded | PASS | Functional DP-033-101 |
| DP-033-AC-08 | Configured ordering | PASS | DP-033-001 |
| DP-033-AC-09 | Ordering deterministic | PASS | displayOrder then identifier tie resolution |
| DP-033-AC-10 | Individual records not retrieved | PASS | Directory fetch only |
| DP-033-AC-11 | Production directory remains empty | PASS | `data/characters.json` unchanged |
| DP-033-AC-12 | Synthetic fixtures excluded from production deployment | BLOCKED | An existing tracked fixture under `tests/fixtures` is publicly served by GitHub Pages; directory location alone does not exclude it |
| DP-033-AC-13 | Shared header preserved | PASS | Existing shared header render |
| DP-033-AC-14 | Persistent System Activity preserved | PASS | Existing status controller remains mounted |
| DP-033-AC-15 | Shared footer preserved | PASS | Existing footer and Back control |
| DP-033-AC-16 | Single-column directory | PASS | `.personal-archives__directory` implementation |
| DP-033-AC-17 | Identity colours preserved | PASS | Original image rendering; no recolour CSS |
| DP-033-AC-18 | Identity aspect ratios preserved | PASS | `object-fit: contain` |
| DP-033-AC-19 | Neutral fallback works | PASS | DP-033-104 |
| DP-033-AC-20 | Broken mark does not block selection | PASS | DP-033-104 |
| DP-033-AC-21 | Character names render | PASS | Data-driven row names |
| DP-033-AC-22 | Long and Unicode names supported | PASS | Overflow-wrap and Ω/long-name fixtures |
| DP-033-AC-23 | Empty presentation correct | PASS | `NO RECORDS FOUND` |
| DP-033-AC-24 | Invalid presentation correct | PASS | Existing INVALID/DIRECTORY UNAVAILABLE states |
| DP-033-AC-25 | Desktop contained | PASS | Targeted geometry coverage |
| DP-033-AC-26 | Landscape contained | PASS | DP-033-105 |
| DP-033-AC-27 | Portrait contained | PASS | DP-033-105 |
| DP-033-AC-28 | Narrow portrait contained | PASS | DP-033-105 |
| DP-033-AC-29 | 200% text usable | PASS | DP-033-105 |
| DP-033-AC-30 | Independent content scrolling | PASS | Existing `.personal-archives__content` overflow |
| DP-033-AC-31 | No horizontal overflow | PASS | DP-033-105 |
| DP-033-AC-32 | Complete row selectable | PASS | Semantic complete-row button |
| DP-033-AC-33 | 44px interaction targets | PASS | Row minimum and chevron geometry |
| DP-033-AC-34 | Keyboard navigation | PASS | After the authorized fix, DP-033-103 verifies focus after Enter and Space, subsequent Tab navigation and scroll preservation in the four desktop projects |
| DP-033-AC-35 | Touch navigation | ACCEPTED BY PRODUCT OWNER | Physical-device interaction approved on December 11, 2026; DP-03.3-specific functional tests skip mobile projects |
| DP-033-AC-36 | Visible focus | PASS | Existing focus-visible styling |
| DP-033-AC-37 | Meaningful accessible names | PASS | Character display-name accessible label |
| DP-033-AC-38 | Orientation state preserved | PASS | Existing controller/state and resize coverage |
| DP-033-AC-39 | Reconstruction reused | PASS | Existing DatapadApp lifecycle |
| DP-033-AC-40 | Timing profiles preserved | PASS | No timing changes |
| DP-033-AC-41 | Successful presentation synchronized | PASS | Existing readiness lifecycle |
| DP-033-AC-42 | Slow retrieval handled | PASS | Existing timed loading coverage |
| DP-033-AC-43 | Error handling preserved | PASS | Existing DATA ERROR and unavailable states |
| DP-033-AC-44 | Back cancellation | PASS | Existing lifecycle |
| DP-033-AC-45 | Home cancellation | PASS | Existing lifecycle |
| DP-033-AC-46 | Close cancellation | PASS | Existing lifecycle |
| DP-033-AC-47 | Stale results protected | PASS | Request identity and controller guards |
| DP-033-AC-48 | Reduced motion preserved | PASS | No new animation |
| DP-033-AC-49 | Selection intent established | PASS | `selectCharacter(characterId)` |
| DP-033-AC-50 | Personal Files excluded | PASS | No record retrieval/rendering |
| DP-033-AC-51 | Scrapbook preserved | PASS | Protected regression suite |
| DP-033-AC-52 | Datapad preserved | PASS | Protected regression suite |
| DP-033-AC-53 | Unit regression | PASS | 115 unit tests passed |
| DP-033-AC-54 | Natural unit exit | PASS | Unit runner exit code 0 |
| DP-033-AC-55 | Browser regression | PASS | 321 passed, 261 skipped, 0 failed/interrupted/unexecuted |
| DP-033-AC-56 | Accessibility | PASS WITH LIMITATIONS | Populated-directory Axe passes in all six projects and keyboard focus remediation passes; automated testing does not establish full WCAG conformance |
| DP-033-AC-57 | Visual regression | PARTIAL | Configured visual tests passed and product-owner directory review is accepted; candidate capture is not a pixel-comparison regression |
| DP-033-AC-58 | Inventory/skips reconciled | PASS | 582 scenarios: 321 passed, 261 intentional skips |
| DP-033-AC-59 | Final source established | PASS | `ci-artifacts/dp033-final-source-manifest.txt`, fingerprint `26994dac28874ee928a9200de550b55593f0be97ede53fae126ad6c01a7f1af1` |
| DP-033-AC-60 | Documentation | PASS | This matrix and implementation report |
| DP-033-AC-61 | Visual evidence | PASS | `visual-candidates/dp033-character-directory/` |
| DP-033-AC-62 | Desktop visual accepted | ACCEPTED | Product-owner approval, December 11, 2026 |
| DP-033-AC-63 | Mobile visual accepted | ACCEPTED | Product-owner approval of portrait and landscape, December 11, 2026 |
| DP-033-AC-64 | Marks/fallback accepted | ACCEPTED | Bounding boxes and neutral fallback approved; production artwork deferred to DP-03.7 and DP-03.8 |
| DP-033-AC-65 | Row geometry accepted | ACCEPTED | Product-owner approval, December 11, 2026 |
| DP-033-AC-66 | Physical-device accepted | ACCEPTED | Product-owner approval, December 11, 2026 |

## DP-03.3-R1 visual review register

| ID | Requirement | Disposition |
|---|---|---|
| VR-001 | Desktop empty-state presentation | Accepted |
| VR-002 | Remove redundant empty-state description | Accepted |
| VR-003 | Populated desktop directory | Accepted |
| VR-004 | Populated mobile portrait | Accepted |
| VR-005 | Populated mobile landscape | Accepted |
| VR-006 | Identity Mark dimensions | Accepted |
| VR-007 | Neutral Identity Mark fallback | Accepted |
| VR-008 | Directory row geometry and interaction | Accepted |
| VR-009 | Physical-device presentation | Accepted |

The product owner approved desktop, mobile portrait and landscape, and physical-device presentation and interaction on December 11, 2026. This includes typography, long-name wrapping, mark allocation and fallback, chevrons, spacing, touch, orientation and existing navigation controls. Actual production Identity Mark artwork will be visually verified in DP-03.7 and DP-03.8; this deferral is not a visual-acceptance blocker.

## DP-03.3-R1 engineering criteria

| ID | Acceptance criterion | Status | Evidence |
|---|---|---|---|
| DP-033-R1-AC-01 | Existing DP-03.3 implementation preserved | PASS | Only empty-state rendering and acceptance tooling changed |
| DP-033-R1-AC-02 | Redundant description removed | PASS | DP-032-101 asserts the secondary text absent |
| DP-033-R1-AC-03 | NO RECORDS FOUND preserved | PASS | Updated empty-state assertions |
| DP-033-R1-AC-04 | Empty panel height natural | PASS | Empty-only status variant removes the 6.5rem min-height |
| DP-033-R1-AC-05 | Empty state remains SYSTEM READY | PASS | Existing reconstruction lifecycle assertions |
| DP-033-R1-AC-06 | Technical errors preserved | PASS | Existing error assertions |
| DP-033-R1-AC-07 | Populated directory unchanged | PASS | No populated row CSS or markup changes |
| DP-033-R1-AC-08 | Visual gallery complete | LIMITATION | Gallery labels include desktop imagery in the mobile section; the before capture was overwritten and cannot independently establish the earlier state |
| DP-033-R1-AC-09 | Desktop review candidates | PASS | Desktop, empty, fallback, focus and hover candidates |
| DP-033-R1-AC-10 | Mobile review candidates | PASS | Portrait, narrow, landscape and scrollable candidates |
| DP-033-R1-AC-11 | Accessibility/error candidates | PASS | 200% text and invalid-directory candidates |
| DP-033-R1-AC-12 | Physical review mechanism | PASS | `ci-artifacts/serve-dp033-review.cjs` |
| DP-033-R1-AC-13 | Instructions documented | PASS | `PERSONAL_ARCHIVES_DP033_R1_REPORT.md` |
| DP-033-R1-AC-14 | Production directory empty | PASS | `data/characters.json` unchanged |
| DP-033-R1-AC-15 | No production fixture switch | PASS | Development server intercepts only locally |
| DP-033-R1-AC-16 | CWN-KI-001 disposition | PASS | Known issue is resolved non-reproducible |
| DP-033-R1-AC-17 | Complete unit regression | PASS | 115 passed, 0 failed, exit code 0 |
| DP-033-R1-AC-18 | Unit runner natural exit | PASS | Standalone node test process exits 0 |
| DP-033-R1-AC-19 | Complete browser regression | PASS | 321 passed, 261 skipped, 0 failed/interrupted/unexecuted |
| DP-033-R1-AC-20 | Integration/Axe/visual | PARTIAL | Configured suites passed at R1; populated-directory Axe was subsequently added and passed. Pixel-comparison visual regression is not established |
| DP-033-R1-AC-21 | Protected functionality | PASS | No protected behavior or fixtures changed |
| DP-033-R1-AC-22 | Final source manifest | PARTIAL | Listed entries and fingerprint `a82ccd2a6d9684e16a4f7cc3010b60bd7e8a78b4439d6927892206e7e0ff65e5` verified; manifest is selective |
| DP-033-R1-AC-23 | Acceptance documentation | PASS | R1 acceptance and report updated |
