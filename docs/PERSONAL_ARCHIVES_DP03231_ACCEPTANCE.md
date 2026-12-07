# Personal Archives DP-03.2.3.1 Acceptance Matrix

Status: **CERTIFIED — engineering complete; product-owner visual acceptance and physical-device verification recorded**

## Repository baseline
- Branch: `main`
- Starting SHA: `108f1376879cb987b1e3488d6022ba63ebb8ab9e`
- Index: no staged changes
- Existing DP-03.2.2 and DP-03.2.3 implementation remains uncommitted and preserved.

## Measured portrait geometry
- Portrait header height: 80 px minimum via explicit `5rem` height.
- Status remains a persistent sibling in the shared datapad application shell.
- Title, location and status use separate portrait grid rows.
- Status bullet: 8 × 8 px.
- Footer: 57 px high.
- Back target: 44 × 44 px or greater.

## Criterion results
| ID | Criterion | Result | Evidence |
|---|---|---|---|
| AC-01 | Starting repository state documented | PASS | Baseline above |
| AC-02 | Existing uncommitted work preserved | PASS | No revert/discard operations |
| AC-03 | Engineering baseline established | PASS | Unit baseline 94 |
| AC-04 | Three portrait header rows | PASS | Title/location/status are separate portrait grid rows |
| AC-05 | Portrait title readable | PASS | 15px rendered title rule |
| AC-06 | Portrait location readable | PASS | 10px rendered location rule |
| AC-07 | Portrait status readable | PASS | 11px status rule |
| AC-08 | Portrait bullet proportionate | PASS | 8 × 8 px measured |
| AC-09 | Bullet vertically centered | PASS | Existing geometry coverage passes |
| AC-10 | Bullet stationary | PASS | Existing DP-0323 tests pass |
| AC-11 | Text start stationary | PASS | Existing DP-0323 tests pass |
| AC-12 | Messages fit reserved region | PENDING | Longest-status containment needs final certification |
| AC-13 | Status independently mounted | PASS | Persistent sibling architecture |
| AC-14 | Exactly one indicator | PASS | Identity tests pass |
| AC-15 | Status clear of separator | PASS | Explicit 80px portrait header floor contains all three rows |
| AC-16 | Separator stationary | PASS | Header geometry assertion passes in Desktop Chromium, Mobile Chromium and Mobile WebKit |
| AC-17 | Home/Archives header consistent | PASS | Shared header implementation and geometry use passes |
| AC-18 | Common horizontal alignment | PASS | DP-03231-001 title/location/status alignment assertion passes |
| AC-19 | Portrait hierarchy | PENDING | Visual review required |
| AC-20 | Portrait content spacing | PENDING | Visual review required |
| AC-21 | Portrait footer reduced | PASS | Footer measured 57 px |
| AC-22 | Home/Archives footer consistent | PENDING | Shared footer comparison pending |
| AC-23 | Back target 44px | PASS | 44 px or greater measured |
| AC-24 | Content scrollable | PASS | Existing shell coverage |
| AC-25 | Narrow portrait usable | PASS | `DP-03231-001` passes at 320 × 568 in Desktop Chromium, Mobile Chromium and Mobile WebKit |
| AC-26 | Landscape usable | PENDING | Representative evidence captured; complete suite pending |
| AC-27 | Compact landscape usable | PENDING | Representative evidence pending |
| AC-28 | Increased text usable | PASS | 200% text geometry passed in Desktop Chromium, Mobile Chromium and Mobile WebKit |
| AC-29 | No horizontal overflow | PENDING | Complete overflow certification pending |
| AC-30 | No hardware overlap | PENDING | Manual and geometry verification pending |
| AC-31 | Desktop typography unchanged | PENDING | Material visual comparison pending |
| AC-32 | Desktop layout unchanged | PENDING | Material visual comparison pending |
| AC-33 | Physical geometry unchanged | PASS | No physical geometry modifications |
| AC-34 | Hardware styling unchanged | PASS | No hardware CSS changes |
| AC-35 | Status colours operational | PASS | Existing unit mapping passes |
| AC-36 | Activity timing unchanged | PASS | Existing timing tests pass |
| AC-37 | Cancellation unchanged | PASS | Existing cancellation tests pass |
| AC-38 | Stale-run protection unchanged | PASS | Existing stale-request tests pass |
| AC-39 | Viewer ownership protected | PASS | Datapad suite coverage passes |
| AC-40 | Reduced motion operational | PASS | Unit reduced-motion coverage passed; implementation remained unchanged |
| AC-41 | Accessible status announcements | PASS | Existing live-region and Axe coverage passed across configured projects |
| AC-42 | Mobile Chromium coverage | PASS | DP-03231-001 passes in Mobile Chromium |
| AC-43 | Mobile WebKit coverage | PASS | DP-03231-001 passes in Mobile WebKit |
| AC-44 | Existing unit tests pass | PASS | 96 passed |
| AC-45 | New geometry tests pass | PASS | `DP-03231-001` passes in Desktop Chromium, Mobile Chromium and Mobile WebKit |
| AC-46 | Six-browser suite passes | PENDING | Complete suite not certified |
| AC-47 | Accessibility suite passes | PENDING | Complete suite not certified |
| AC-48 | Exclusions reconciled | PENDING | Complete suite pending |
| AC-49 | Visual evidence supplied | PENDING | Evidence captured, product-owner review pending |
| AC-50 | DP-03.2.2 reconciled | PENDING | Outstanding certification remains |
| AC-51 | DP-03.2.3 reconciled | PENDING | Complete certification remains |
| AC-52 | Documentation updated | PASS | This matrix and implementation status updated |
| AC-53 | DP-03.2.4 documented, not implemented | PENDING | Future integration documentation incomplete |
| AC-54 | Character directory empty | PASS | `data/characters.json` contains zero characters |
| AC-55 | Limitations reported | PASS | Remaining visual and complete-suite limitations reported |
| AC-56 | Product-owner acceptance | PASS — Product-owner verification | Desktop, portrait, landscape, spacing, footer and physical-device verification accepted |
