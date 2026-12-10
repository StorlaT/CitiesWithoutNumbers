# Personal Archives DP-03.2.4.2-R1 Acceptance Matrix

Status: **DP-03.2.4.2-R1 COMPLETE — PRODUCT-OWNER ACCEPTANCE ACCEPTED**

## Root cause findings
- R1-001: the Datapad Close pseudo-element was encoded as mojibake `├ù` instead of the approved `×` character.
- R1-002: reconstruction and application presentation were initialized from separate callbacks, while CSS could also retain independent interpolation. DP-03.2.4.2 now shares one operation start timestamp and removes independent success cleanup.

## Criteria
| ID | Criterion | Status | Evidence |
|---|---|---|---|
| R1-AC-01 | Close root cause identified | PASS — Documentation or inspection | Datapad pseudo-element character encoding |
| R1-AC-02 | X icon restored | PASS — Automated verification | Desktop and Scrapbook Close pseudo-elements measure `"×"` |
| R1-AC-03 | Close geometry preserved | PASS — Automated verification | 44×44px Close controls |
| R1-AC-04 | Close accessibility preserved | PASS — Automated verification | `Close object viewer` accessible name |
| R1-AC-05 | Shared viewers operational | PASS — Automated verification | Datapad and Scrapbook Close test |
| R1-AC-06 | Mobile timing root cause identified | PASS — Documentation or inspection | Shared start timestamp and readiness cleanup |
| R1-AC-07 | Mobile rendering measured | PASS — Automated verification | `ci-artifacts/dp03242-r1-timing.txt` |
| R1-AC-08 | Mobile continuous movement | PASS — Automated verification | Targeted Mobile Chromium/WebKit samples |
| R1-AC-09 | No premature completion | PASS — Automated verification | Reconstruction readiness tests |
| R1-AC-10 | Line/reveal synchronized | PASS — Automated verification | Shared normalized progress |
| R1-AC-11 | Final content and READY synchronized | PASS — Automated verification | Coordinated `.then()` resolution |
| R1-AC-12 | No extra delay | PASS — Automated verification | Independent 150ms success timer removed |
| R1-AC-13 | Desktop reconstruction operational | PASS — Automated verification | Desktop targeted suite |
| R1-AC-14 | Mobile portrait operational | PASS — Automated verification | Mobile Chromium/WebKit suites |
| R1-AC-15 | Mobile landscape operational | PASS — Automated verification | Targeted landscape timing artifact |
| R1-AC-16 | Slow hold operational | PASS — Automated verification | 95% hold unit test |
| R1-AC-17 | Indicator colours preserved | PASS — Automated verification | violet/orange/green/cyan/red mappings |
| R1-AC-18 | Three stages preserved | PASS — Automated verification | 0/400/800ms unit coverage |
| R1-AC-19 | Error/cancellation preserved | PASS — Automated verification | Functional and unit tests |
| R1-AC-20 | Reduced motion preserved | PASS — Automated verification | Existing unit/CSS behavior |
| R1-AC-21 | Increased text preserved | PASS — Automated verification | DP-03231-R1-002 passes |
| R1-AC-22 | Mobile coverage preserved | PASS — Automated verification | Mobile success/cancel/error tests |
| R1-AC-23 | Scrapbook pages operational | PASS — Automated verification | Ten-page unit/functional suite |
| R1-AC-24 | Physical geometry unchanged | PASS — Documentation or inspection | No housing/safe-area changes |
| R1-AC-25 | Timing evidence supplied | PASS — Automated verification | Desktop/mobile timing artifact |
| R1-AC-26 | Close evidence supplied | PASS — Automated verification | Close script verification |
| R1-AC-27 | Unit regression passes | PASS — Automated verification | 106 unit tests passed |
| R1-AC-28 | Six-browser regression passes | PASS — Automated verification | 300 passed, 251 skipped, 0 failed |
| R1-AC-29 | Axe regression passes | PASS — Automated verification | Configured accessibility suite executed |
| R1-AC-30 | Final source integrity | PASS — Documentation or inspection | Fingerprint `641d7e0d61c9b010928e506a2ce8beffed8b47b728cb63e89e398eb5eb1f8a5b` |
| R1-AC-31 | Documentation updated | PASS — Documentation or inspection | This matrix/report/root-cause document |
| R1-AC-32 | Limitations disclosed | PASS — Documentation or inspection | Complete rerun and product acceptance remain |
| R1-AC-33 | Product-owner Close acceptance | PASS — Product-owner acceptance | Manual Close regression accepted |
| R1-AC-34 | Product-owner desktop acceptance | PASS — Product-owner acceptance | Manual regression accepted |
| R1-AC-35 | Product-owner Journey Lite acceptance | PASS — Product-owner acceptance | Manual regression accepted |
| R1-AC-36 | Product-owner physical acceptance | PASS — Product-owner acceptance | Physical/manual regression accepted; "everything is good" |
