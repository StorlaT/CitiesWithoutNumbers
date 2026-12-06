# Personal Archives DP-03.1 Implementation Status

## Implemented
- Machine-readable JSON Schema 2020-12 directory definition.
- Machine-readable JSON Schema 2020-12 Personal File definition.
- Schema version `1`.
- Dependency-free reusable JavaScript validation utilities.
- Directory and Personal File structural validation.
- Cross-record integrity validation.
- Standardized status and subsection validation.
- Synthetic fixtures covering valid, incomplete, missing, withheld, absent and populated records.
- 45 DP-03.1 unit tests.

## Data structures
- Production directory remains `data/characters.json` with `schemaVersion: 1` and an empty `characters` array.
- Individual records will use `data/characters/<id>.json`.
- Directory entries reference `assets/datapad/characters/<id>/emblem.webp` when an Identity Mark exists.

## Schema standard
JSON Schema draft 2020-12 is used for documented machine-readable structure. Repository-native JavaScript validation provides deterministic diagnostics and cross-record integrity. This avoids a new runtime dependency and build pipeline.

## Validation result contract
```js
{
  valid: boolean,
  errors: [{
    code: "stable-code",
    path: "affected.data.path",
    message: "Human-readable explanation",
    characterId: "optional-character-id"
  }]
}
```

Errors identify stable codes, affected paths and character context where available. Withheld values are not included.

## Structural versus integrity validation
- JSON Schema and JavaScript structural validation establish types, required properties and status/value relationships.
- Cross-record validation establishes duplicate IDs, record identity, display-name consistency, file references, published targets and optional asset availability.
- Structural asset validation checks relative path format.
- Asset availability verification is optional and callable by integrity validation.

## Compatibility
`data/characters.json` preserves the existing `characters` array while adding schema version metadata. No existing consumer loads character records beyond its empty placeholder state, so no runtime loading behavior is changed.

## Limitations
- Machine-readable schemas are documentation and validation artifacts, not a runtime DOM Schema loader.
- Production Vespor and Aura Personal Files are not populated.
- Cross-record validation does not load files from disk; it accepts already-loaded records by character ID.
- Asset availability verification depends on an injected repository-aware existence function.

## Out of scope
Application shell, directory rendering, Personal File rendering, subsection navigation, artwork fallback UI, photographs UI and populated campaign records remain deferred.

## DP-03.2.1 navigation refinement
- Personal Archives now uses header, independently scrollable content and persistent footer regions.
- The footer contains the single semantic Back control with visible `‹ BACK` text and a 44 × 44-pixel minimum target.
- Header Back navigation was removed.
- Existing software Back, hardware Home, close/reopen and stale-request behavior remain intact.
- Unit coverage increased to 83 tests. Focused Desktop Chromium datapad coverage passed 29/29.
- Seven dp0321 evidence images document desktop, landscape, portrait, narrow, compact, scroll and increased-text presentations.
