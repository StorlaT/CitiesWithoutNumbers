# Personal Archives Character Schema Specification

## Status
This is a formal architectural specification for DP-03.0. It is not a machine-readable production JSON Schema and no production character records are created by this phase.

## Schema version
Every Personal File requires an integer `schemaVersion`. The initial supported version is `1`.

## Directory index

```json
{
  "schemaVersion": 1,
  "characters": [
    {
      "id": "string-id",
      "displayName": "Character Name",
      "identityMark": "assets/datapad/characters/string-id/emblem.webp",
      "personalFile": "data/characters/string-id.json",
      "published": true,
      "displayOrder": 1
    }
  ]
}
```

Required: `schemaVersion`, `characters`, `id`, `displayName`, `personalFile`, `published`, `displayOrder`.
Optional: `identityMark`.
Validation: unique IDs and display order values, safe relative paths, all published entries resolve to valid Personal Files.

## Personal File

```json
{
  "schemaVersion": 1,
  "id": "vespor",
  "displayName": "Vespor",
  "artwork": {
    "portrait": "assets/datapad/characters/vespor/portrait.webp",
    "identityMark": "assets/datapad/characters/vespor/emblem.webp",
    "nameplate": "assets/datapad/characters/vespor/nameplate.webp"
  },
  "identity": {
    "name": { "status": "available", "value": "Vespor" },
    "aliases": { "status": "available", "value": ["Alias"] },
    "age": { "status": "available", "value": 27 },
    "dateOfBirth": { "status": "missing" },
    "pronouns": { "status": "available", "value": "they/them" },
    "height": { "status": "available", "value": { "centimeters": 170 } },
    "heritage": { "status": "missing" },
    "occupation": { "status": "available", "value": "Occupation" },
    "specializations": { "status": "available", "value": ["Specialization"] },
    "affiliations": { "status": "available", "value": ["Affiliation"] },
    "residence": { "status": "withheld" },
    "profileSummary": { "status": "available", "value": ["Narrative paragraph."] }
  },
  "sections": {
    "personal-dossier": { "enabled": true },
    "personal-history": { "enabled": true },
    "competencies": { "enabled": true },
    "augmentations": { "enabled": true },
    "equipment": { "enabled": true },
    "connections": { "enabled": true },
    "personal-notes": { "enabled": true },
    "photographs": { "enabled": true }
  },
  "sectionContent": {}
}
```

The object above is a structural valid-example shape, not approved Vespor or Aura campaign content.

## Information status envelope
Every status-bearing field is an object with `status` and optional `value`:

```json
{
  "status": "available",
  "value": "text"
}
```

Supported statuses:
- `available`
- `incomplete`
- `missing`
- `unknown`
- `withheld`
- `none`
- `not-applicable`

Rules:
- `available`: `value` required and type-valid.
- `incomplete`: `value` optional and may be partial.
- `missing`, `unknown`, `withheld`, `none`, `not-applicable`: `value` prohibited.
- Collection records use one of the section status semantics rather than empty arrays to imply unknown absence.

## Date representation
Use a partial-date string in ISO-8601-compatible components:

```json
{ "year": 2098, "month": 5, "day": 14 }
```

Omitted components indicate partial dates. Invalid combinations require rejection.

## Height representation
Prefer one explicit unit plus a stable internal number:

```json
{ "centimeters": 170 }
```

Implementation may support an explicitly approved optional `feetInches` property, but no unit conversion logic is required by the schema.

## Personal History

```json
{
  "narrative": { "status": "available", "value": ["Paragraph."] },
  "events": {
    "status": "available",
    "value": [
      {
        "id": "event-id",
        "title": "Event title",
        "date": { "year": 2098, "month": 5 },
        "description": ["Paragraph."] ,
        "photographs": ["assets/scrapbook/example.webp"]
      }
    ]
  }
}
```

## Competencies

```json
{
  "status": "available",
  "value": [
    {
      "id": "competency-id",
      "name": "Competency",
      "category": "Category",
      "description": "Description",
      "proficiency": "optional text",
      "rating": { "system": "optional-system", "value": "optional value" },
      "icon": "assets/icons/example.webp",
      "specializations": ["Specialization"]
    }
  ]
}
```

No skill calculation or advancement behavior is part of this schema.

## Augmentations

```json
{
  "status": "available",
  "value": [
    {
      "id": "augmentation-id",
      "name": "Augmentation",
      "category": "Category",
      "bodyLocation": "Location",
      "manufacturer": "Manufacturer",
      "model": "Model",
      "description": "Description",
      "capabilities": ["Capability"],
      "condition": "Condition",
      "photograph": "assets/path.webp",
      "technicalSpecifications": { "customKey": "customValue" }
    }
  ]
}
```

Confirmed absence uses `{ "status": "none" }`. Empty values do not infer absence.

## Equipment

```json
{
  "status": "available",
  "value": [
    {
      "id": "equipment-id",
      "name": "Equipment",
      "category": "Category",
      "manufacturer": "Manufacturer",
      "model": "Model",
      "description": "Description",
      "photograph": "assets/path.webp",
      "quantity": 1,
      "condition": "Condition",
      "technicalSpecifications": { "customKey": "customValue" }
    }
  ]
}
```

## Connections

```json
{
  "status": "available",
  "value": [
    {
      "id": "connection-id",
      "name": "Connection",
      "relationship": "Relationship",
      "organization": "Organization",
      "description": "Description",
      "identityMark": "assets/path.webp",
      "portrait": "assets/path.webp",
      "personalFileReference": "character-id"
    }
  ]
}
```

A connection with no `personalFileReference` is valid. A reference must resolve to a published character unless explicitly documented as unpublished and therefore non-navigable.

## Personal Notes

```json
{
  "status": "available",
  "value": [
    {
      "id": "note-id",
      "title": "Optional title",
      "date": { "year": 2098 },
      "author": "Vespor",
      "narrative": ["Paragraph."],
      "category": "Personal"
    }
  ]
}
```

## Photographs

```json
{
  "status": "available",
  "value": [
    {
      "id": "photo-id",
      "photograph": "assets/path.webp",
      "thumbnail": "assets/path-thumbnail.webp",
      "caption": "Caption",
      "date": { "year": 2098 },
      "location": "Location",
      "description": "Accessible image description",
      "alt": "Alternative text",
      "scrapbookReference": "aura-quiet-moment"
    }
  ]
}
```

## Technical specifications
System-specific properties must remain inside a typed extension map and must not alter generic renderers.

```json
{
  "systemExtensions": {
    "systemId": "cities-without-numbers",
    "properties": {
      "optionalSystemKey": "optional system value"
    }
  }
}
```

No game mechanic is implied. Unknown system extensions remain ignored only after schema validation, never silently discarded by character renderers.

## Invalid examples
Reject:
- available status without a valid value
- withheld status with a value
- augmentation/collection status omitted for a non-empty collection
- empty collection used as implicit confirmed absence
- missing Personal Dossier configuration
- disabled Personal Dossier
- duplicate character or record IDs
- unsupported schema version
- directory identity inconsistent with Personal File identity
- broken published cross-character references
- unsafe or unsupported artwork paths
