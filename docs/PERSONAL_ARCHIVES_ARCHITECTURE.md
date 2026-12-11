# Personal Archives Architecture

## Repository finding
The existing datapad is owned by `DatapadShell` and `DatapadApp`. `ObjectViewer` owns shared viewer selection and lifecycle. Personal Archives must integrate as a datapad destination and must not create a second physical shell or viewer owner.

## Authoritative data layout
Use individual character files with a centralized index:

```text
data/
├── characters.json
└── characters/
    ├── vespor.json
    └── aura.json
```

The existing `data/characters.json` currently contains an empty `characters` array and is therefore compatible with migration into the centralized directory index, but it must not be repurposed silently. DP-03.1 must establish the exact compatibility behavior.

## Directory index contract
Each index entry contains:
- `id`
- `displayName`
- `identityMark`
- `personalFile`
- `published`
- `displayOrder`

Optional directory-only artwork may reference an already-approved neutral or character mark. The complete record is not loaded for directory rendering.

## Individual Personal File contract
Each record contains:
- `schemaVersion`
- `id`
- `displayName`
- `artwork`
- `identity`
- `profileSummary`
- `sections`
- `sectionContent`

The directory display name and record display name are both authoritative fields but must validate equal. The Personal File path and published record reference must be consistent.

## Schema versioning
Use a semantic integer or explicitly documented string schema version. The first Personal Archives schema should be `1`. Unsupported versions are technical errors, not missing character information.

Validation will cover:
- required metadata and Personal Dossier
- unique character IDs
- unique/ordered directory entries
- supported subsection IDs
- exact relative subsection order
- status/value combinations
- section enablement/absence contradictions
- personal-file and directory identity consistency
- broken local and cross-character references
- artwork path safety and supported formats

## Component responsibilities
- **Physical datapad:** approved housing, screen and hardware target.
- **DatapadShell:** physical shell and hardware control lifecycle.
- **DatapadApp:** one datapad application destination and state owner.
- **Personal Archives Controller:** directory/file navigation and loading coordination.
- **Character Directory Renderer:** index-only directory rendering.
- **Personal File Controller:** character and subsection navigation.
- **Identity Header:** persistent character identity presentation.
- **Subsection Navigation:** desktop/landscape sidebar or portrait dropdown.
- **Section Renderers:** generic renderers for the eight approved subsections.
- **Character Data Repository:** index/file loading and validation boundaries.
- **Artwork resolver:** fallback selection and accessible image metadata.
- **Status presenter:** generated status labels and restrained visual treatment.

These responsibilities must remain small modules or clearly separated functions, not broad abstraction frameworks.

## Application state
The authoritative datapad state includes:
- `destination: "personal-archives"` or the established destination model
- `selectedCharacterId`
- `selectedSectionId`
- `navigationHistory`
- loading/error state

Desktop, landscape and portrait use the same state. Responsive CSS only changes navigation and layout, not state ownership.

Deterministic navigation behavior:
- Hardware activation activates or returns home under the existing approved lifecycle.
- Opening Personal Archives shows the Character Directory.
- Selecting a character opens Personal Dossier.
- Subsection selection does not reset character identity.
- Return to directory clears the selected Personal File context but does not reset the datapad.
- Following a published connection opens the referenced character and Personal Dossier or preserves an explicitly selected destination only if approved by implementation requirements.
- Closing resets datapad to standby. Reopening begins standby.

## Loading lifecycle
- Load the directory index once per application lifecycle or cache it in the repository.
- Load an individual Personal File on demand.
- Cancel or guard obsolete requests when character or directory context changes.
- Reuse `ObjectViewer.openRequestId`/active-owner concepts where appropriate; do not introduce a second viewer owner.
- Resize and orientation changes never start a character or file fetch solely as presentation behavior.
- Genuine fetch, schema and reference errors remain visible only for the active context.

## Information status representation
Statuses are field-level or collection-level. A value should exist only when status permits a value.

Examples:
- available: `{ "status": "available", "value": 27 }`
- incomplete: `{ "status": "incomplete", "value": "partial text" }`
- missing: `{ "status": "missing" }`
- unknown: `{ "status": "unknown" }`
- withheld: `{ "status": "withheld" }`
- none: `{ "status": "none" }`
- not-applicable: `{ "status": "not-applicable" }`

Validating rules:
- Available requires a valid value.
- Incomplete may contain a partial value.
- Missing, unknown, withheld, none and not-applicable do not require character text values and withheld must not include the undisclosed value.
- Confirmed absence must be explicit and cannot be inferred from an empty collection.

## Artwork repository
- Identity Marks: `assets/datapad/characters/<id>/emblem.webp`
- Portraits: `assets/datapad/characters/<id>/portrait.webp`
- Nameplates: `assets/datapad/characters/<id>/nameplate.webp`

These paths are recommended implementation conventions, not existing schema contracts. Vespor currently has all three assets. No Aura Personal Archives artwork is currently established.

## DP-03.3 Character Directory
- `PersonalArchivesController` owns directory loading, validation, published filtering, display ordering, stale-request protection and character selection intent.
- `getPublishedCharacters` is the only DP-03.3 publication/order transformation. It preserves displayOrder and resolves any equivalent-order tie by identifier deterministically.
- `DatapadApp` renders the directory through the existing Personal Archives destination, shared header/footer, persistent System Activity and Digital Reconstruction lifecycle.
- Directory rows are semantic complete-row buttons. They do not retrieve a Personal File or navigate away from the directory in DP-03.3.
- Selecting a row records selection intent without re-rendering the unchanged directory, preserving keyboard focus and the content scroll position.
- Identity Mark image failures are replaced locally with a neutral archive mark; missing and broken marks retain the same 48px/36px layout footprint.
- Directory content remains independently scrollable. CSS changes only layout and interaction presentation.

The scrapbook photograph viewer is a reusable implementation pattern but not necessarily the same DOM implementation. Reuse requires integration through the existing datapad ownership and modal lifecycle. A dedicated Personal Archives photograph view should not create a competing global viewer unless its lifecycle is explicitly subordinate to `ObjectViewer`.

## Privacy
No Personal Archives record or hidden property may contain intentionally withheld values. Public data is not private by implementation. Publication controls directory visibility only.
