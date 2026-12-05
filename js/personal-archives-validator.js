export const PERSONAL_ARCHIVES_SCHEMA_VERSION = 1;

export const PERSONAL_ARCHIVES_STATUSES = Object.freeze([
  'available', 'incomplete', 'missing', 'unknown', 'withheld', 'none', 'not-applicable'
]);

export const PERSONAL_ARCHIVES_SECTIONS = Object.freeze([
  'personal-dossier', 'personal-history', 'competencies', 'augmentations',
  'equipment', 'connections', 'personal-notes', 'photographs'
]);

const IDENTIFIER = /^[a-z0-9][a-z0-9-]*$/;
const ASSET_PATH = /^assets\/[^\\\r\n]+\.webp$/i;
const PERSONAL_FILE_PATH = /^data\/characters\/([a-z0-9][a-z0-9-]*)\.json$/;

function cloneErrors(errors) {
  return errors.map((error) => ({ ...error }));
}

export function createValidationResult(valid = true, errors = []) {
  return Object.freeze({ valid: Boolean(valid), errors: cloneErrors(errors) });
}

function error(errors, code, path, message, characterId) {
  errors.push({ code, path, message, ...(characterId ? { characterId } : {}) });
}

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function requiredObject(value, path, label, errors, characterId) {
  if (!isObject(value)) {
    error(errors, 'PA_TYPE_OBJECT', path, `${label} must be a JSON object.`, characterId);
    return false;
  }
  return true;
}

function validateIdentifier(value, path, errors, characterId) {
  if (typeof value !== 'string' || !IDENTIFIER.test(value)) {
    error(errors, 'PA_INVALID_IDENTIFIER', path, 'Identifier must use lowercase letters, digits and hyphen separators.', characterId);
  }
}

function validateRequiredText(value, path, errors, characterId) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    error(errors, 'PA_INVALID_TEXT', path, 'Required text must be a non-whitespace string.', characterId);
  }
}

function validateAssetReference(value, path, errors, characterId) {
  if (typeof value !== 'string' || !ASSET_PATH.test(value)) {
    error(errors, 'PA_INVALID_ASSET_PATH', path, 'Artwork reference must be a relative WebP asset path.', characterId);
  }
}

export function validateStatusEnvelope(envelope, path, errors, characterId, valueValidator = null) {
  if (!requiredObject(envelope, path, 'Status envelope', errors, characterId)) return;
  if (!PERSONAL_ARCHIVES_STATUSES.includes(envelope.status)) {
    error(errors, 'PA_UNSUPPORTED_STATUS', `${path}.status`, 'Unsupported information status.', characterId);
    return;
  }

  const status = envelope.status;
  if (status === 'available') {
    if (!Object.prototype.hasOwnProperty.call(envelope, 'value')) {
      error(errors, 'PA_STATUS_VALUE_REQUIRED', `${path}.value`, 'Available information requires a value.', characterId);
    } else if (valueValidator) {
      valueValidator(envelope.value, `${path}.value`, errors, characterId);
    }
  } else if (status === 'incomplete') {
    if (Object.prototype.hasOwnProperty.call(envelope, 'value') && valueValidator) {
      valueValidator(envelope.value, `${path}.value`, errors, characterId);
    }
  } else if (Object.prototype.hasOwnProperty.call(envelope, 'value')) {
    error(errors, 'PA_STATUS_VALUE_FORBIDDEN', `${path}.value`, `${status} information must not contain a value.`, characterId);
  }
}

function validateTextValue(value, path, errors, characterId) {
  validateRequiredText(value, path, errors, characterId);
}

function validateStringArray(value, path, errors, characterId) {
  if (!Array.isArray(value) || value.some((item) => typeof item !== 'string' || item.trim() === '')) {
    error(errors, 'PA_INVALID_STRING_ARRAY', path, 'Value must be an array of non-whitespace strings.', characterId);
  }
}

function validateAge(value, path, errors, characterId) {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 0 || value > 999) {
    error(errors, 'PA_INVALID_AGE', path, 'Age must be an integer from 0 through 999.', characterId);
  }
}

function validateHeight(value, path, errors, characterId) {
  if (!isObject(value) || typeof value.centimeters !== 'number' || !Number.isFinite(value.centimeters) || value.centimeters <= 0) {
    error(errors, 'PA_INVALID_HEIGHT', path, 'Height must contain a positive finite centimeters measurement.', characterId);
  }
}

function validateDate(value, path, errors, characterId) {
  if (!isObject(value)) {
    error(errors, 'PA_INVALID_DATE', path, 'Date must be a partial-date object.', characterId);
    return;
  }
  if (!Number.isInteger(value.year) || value.year < 1 || value.year > 9999) {
    error(errors, 'PA_INVALID_DATE_YEAR', `${path}.year`, 'Partial date year must be an integer from 1 through 9999.', characterId);
  }
  if (value.month !== undefined && (!Number.isInteger(value.month) || value.month < 1 || value.month > 12)) {
    error(errors, 'PA_INVALID_DATE_MONTH', `${path}.month`, 'Partial date month must be an integer from 1 through 12.', characterId);
  }
  if (value.day !== undefined) {
    const days = value.month ? new Date(Date.UTC(value.year || 2000, value.month, 0)).getUTCDate() : 31;
    if (!Number.isInteger(value.day) || value.day < 1 || value.day > days) {
      error(errors, 'PA_INVALID_DATE_DAY', `${path}.day`, 'Partial date day is invalid for the supplied month/year.', characterId);
    }
  }
}

function validateStatusCollection(value, path, errors, characterId) {
  if (!isObject(value)) {
    error(errors, 'PA_TYPE_OBJECT', path, 'Section collection must be a JSON object.', characterId);
    return;
  }
  if (!PERSONAL_ARCHIVES_STATUSES.includes(value.status)) {
    error(errors, 'PA_UNSUPPORTED_STATUS', `${path}.status`, 'Unsupported section information status.', characterId);
  }
  if (value.status === 'available' || value.status === 'incomplete') {
    if (!Array.isArray(value.value)) {
      error(errors, 'PA_STATUS_COLLECTION_VALUE', `${path}.value`, 'Available or incomplete collection status requires an array value.', characterId);
    }
  } else if (Object.prototype.hasOwnProperty.call(value, 'value')) {
    error(errors, 'PA_STATUS_VALUE_FORBIDDEN', `${path}.value`, 'A collection with this status must not contain a value.', characterId);
  }
}

function validatePhotographs(value, path, errors, characterId) {
  validateStatusCollection(value, path, errors, characterId);
  if (!Array.isArray(value.value) || value.status === 'missing' || value.status === 'unknown' || value.status === 'none' || value.status === 'withheld' || value.status === 'not-applicable') return;
  value.value.forEach((photo, index) => {
    const photoPath = `${path}.value[${index}]`;
    if (!isObject(photo)) return error(errors, 'PA_TYPE_OBJECT', photoPath, 'Photograph record must be a JSON object.', characterId);
    validateIdentifier(photo.id, `${photoPath}.id`, errors, characterId);
    validateAssetReference(photo.photograph, `${photoPath}.photograph`, errors, characterId);
    if (photo.thumbnail !== undefined) validateAssetReference(photo.thumbnail, `${photoPath}.thumbnail`, errors, characterId);
    validateRequiredText(photo.alt, `${photoPath}.alt`, errors, characterId);
  });
}

function validateConnections(value, path, errors, characterId) {
  validateStatusCollection(value, path, errors, characterId);
  if (!Array.isArray(value.value)) return;
  value.value.forEach((connection, index) => {
    const connectionPath = `${path}.value[${index}]`;
    if (!isObject(connection)) return error(errors, 'PA_TYPE_OBJECT', connectionPath, 'Connection record must be a JSON object.', characterId);
    validateIdentifier(connection.id, `${connectionPath}.id`, errors, characterId);
    validateRequiredText(connection.name, `${connectionPath}.name`, errors, characterId);
    validateRequiredText(connection.relationship, `${connectionPath}.relationship`, errors, characterId);
    validateRequiredText(connection.description, `${connectionPath}.description`, errors, characterId);
    if (connection.personalFileReference !== undefined) validateIdentifier(connection.personalFileReference, `${connectionPath}.personalFileReference`, errors, characterId);
  });
}

function validateStructuredRecords(value, path, errors, characterId, sectionId) {
  validateStatusCollection(value, path, errors, characterId);
  if (!Array.isArray(value.value)) return;
  value.value.forEach((record, index) => {
    const recordPath = `${path}.value[${index}]`;
    if (!isObject(record)) return error(errors, 'PA_TYPE_OBJECT', recordPath, 'Subsection record must be a JSON object.', characterId);
    validateIdentifier(record.id, `${recordPath}.id`, errors, characterId);
    validateRequiredText(record.name, `${recordPath}.name`, errors, characterId);

    if (sectionId === 'competencies') {
      validateRequiredText(record.category, `${recordPath}.category`, errors, characterId);
      validateRequiredText(record.description, `${recordPath}.description`, errors, characterId);
      if (record.icon !== undefined) validateAssetReference(record.icon, `${recordPath}.icon`, errors, characterId);
    } else {
      validateRequiredText(record.category, `${recordPath}.category`, errors, characterId);
      validateRequiredText(record.description, `${recordPath}.description`, errors, characterId);
      if (record.photograph !== undefined) validateAssetReference(record.photograph, `${recordPath}.photograph`, errors, characterId);
      if (record.quantity !== undefined && (!Number.isInteger(record.quantity) || record.quantity < 0)) {
        error(errors, 'PA_INVALID_QUANTITY', `${recordPath}.quantity`, 'Quantity must be a non-negative integer.', characterId);
      }
    }
  });
}

function validatePersonalHistory(value, path, errors, characterId) {
  if (!isObject(value)) return error(errors, 'PA_TYPE_OBJECT', path, 'Personal History must be a JSON object.', characterId);
  for (const key of ['narrative', 'events']) {
    if (value[key] !== undefined) {
      validateStatusEnvelope(value[key], `${path}.${key}`, errors, characterId, key === 'narrative'
        ? (narrative, narrativePath, resultErrors, id) => {
            if (!Array.isArray(narrative) || narrative.some((paragraph) => typeof paragraph !== 'string' || paragraph.trim() === '')) {
              error(resultErrors, 'PA_INVALID_NARRATIVE', narrativePath, 'Narrative must be an array of non-whitespace paragraphs.', id);
            }
          }
        : null);
    }
  }
  if (value.status !== undefined) validateStatusCollection(value, path, errors, characterId);
  if (Array.isArray(value.events?.value)) {
    value.events.value.forEach((event, index) => {
      const eventPath = `${path}.events.value[${index}]`;
      if (!isObject(event)) return error(errors, 'PA_TYPE_OBJECT', eventPath, 'History event must be a JSON object.', characterId);
      validateIdentifier(event.id, `${eventPath}.id`, errors, characterId);
      validateRequiredText(event.title, `${eventPath}.title`, errors, characterId);
      validateStringArray(event.description, `${eventPath}.description`, errors, characterId);
      if (event.date !== undefined) validateDate(event.date, `${eventPath}.date`, errors, characterId);
      if (Array.isArray(event.photographs)) event.photographs.forEach((reference, photoIndex) => validateAssetReference(reference, `${eventPath}.photographs[${photoIndex}]`, errors, characterId));
    });
  }
}

function validatePersonalNotes(value, path, errors, characterId) {
  validateStatusCollection(value, path, errors, characterId);
  if (!Array.isArray(value.value)) return;
  value.value.forEach((note, index) => {
    const notePath = `${path}.value[${index}]`;
    if (!isObject(note)) return error(errors, 'PA_TYPE_OBJECT', notePath, 'Personal Note record must be a JSON object.', characterId);
    validateIdentifier(note.id, `${notePath}.id`, errors, characterId);
    if (!Array.isArray(note.narrative) || note.narrative.length === 0 || note.narrative.some((paragraph) => typeof paragraph !== 'string' || paragraph.trim() === '')) {
      error(errors, 'PA_INVALID_NARRATIVE', `${notePath}.narrative`, 'Personal Note narrative must be an array of non-whitespace paragraphs.', characterId);
    }
    if (note.date !== undefined) validateDate(note.date, `${notePath}.date`, errors, characterId);
  });
}

export function validateDirectory(payload) {
  const errors = [];
  if (!isObject(payload)) return createValidationResult(false, [{ code: 'PA_TYPE_OBJECT', path: '$', message: 'Directory must be a JSON object.' }]);
  if (payload.schemaVersion !== PERSONAL_ARCHIVES_SCHEMA_VERSION) {
    error(errors, 'PA_UNSUPPORTED_SCHEMA', 'schemaVersion', 'Directory schemaVersion must equal 1.', undefined);
  }
  if (!Array.isArray(payload.characters)) {
    error(errors, 'PA_TYPE_ARRAY', 'characters', 'Directory characters must be an array.');
    return createValidationResult(errors.length === 0, errors);
  }

  const ids = new Set();
  const orders = new Map();
  payload.characters.forEach((entry, index) => {
    const path = `characters[${index}]`;
    if (!isObject(entry)) {
      error(errors, 'PA_TYPE_OBJECT', path, 'Directory entry must be a JSON object.');
      return;
    }
    const characterId = typeof entry.id === 'string' ? entry.id : undefined;
    validateIdentifier(entry.id, `${path}.id`, errors, characterId);
    validateRequiredText(entry.displayName, `${path}.displayName`, errors, characterId);

    if (typeof entry.id === 'string') {
      if (ids.has(entry.id)) error(errors, 'PA_DUPLICATE_CHARACTER_ID', `${path}.id`, 'Directory character identifiers must be unique.', characterId);
      ids.add(entry.id);
    }

    if (typeof entry.personalFile !== 'string') {
      error(errors, 'PA_INVALID_RECORD_PATH', `${path}.personalFile`, 'Personal File reference must be a string.', characterId);
    } else {
      const match = PERSONAL_FILE_PATH.exec(entry.personalFile);
      if (!match) error(errors, 'PA_INVALID_RECORD_PATH', `${path}.personalFile`, 'Personal File reference must use data/characters/<id>.json.', characterId);
      else if (typeof entry.id === 'string' && match[1] !== entry.id) error(errors, 'PA_RECORD_ID_MISMATCH', `${path}.personalFile`, 'Personal File reference must match the directory character ID.', characterId);
    }

    if (entry.identityMark !== undefined) validateAssetReference(entry.identityMark, `${path}.identityMark`, errors, characterId);
    if (typeof entry.published !== 'boolean') error(errors, 'PA_INVALID_PUBLICATION', `${path}.published`, 'Publication visibility must be a boolean.', characterId);
    if (!Number.isInteger(entry.displayOrder) || entry.displayOrder < 1) {
      error(errors, 'PA_INVALID_DISPLAY_ORDER', `${path}.displayOrder`, 'Display order must be a positive integer.', characterId);
    } else if (orders.has(entry.displayOrder)) {
      error(errors, 'PA_DUPLICATE_DISPLAY_ORDER', `${path}.displayOrder`, 'Display order values must be unique.', characterId);
    } else {
      orders.set(entry.displayOrder, entry.id);
    }
  });

  return createValidationResult(errors.length === 0, errors);
}

export function validatePersonalFile(payload) {
  const errors = [];
  if (!isObject(payload)) return createValidationResult(false, [{ code: 'PA_TYPE_OBJECT', path: '$', message: 'Personal File must be a JSON object.' }]);
  if (payload.schemaVersion !== PERSONAL_ARCHIVES_SCHEMA_VERSION) {
    error(errors, 'PA_UNSUPPORTED_SCHEMA', 'schemaVersion', 'Personal File schemaVersion must equal 1.', payload.id);
  }
  validateIdentifier(payload.id, 'id', errors, payload.id);
  validateRequiredText(payload.displayName, 'displayName', errors, payload.id);

  if (!requiredObject(payload.artwork, 'artwork', 'Artwork', errors, payload.id)) {
    // continue without artwork-specific checks
  } else {
    for (const key of ['portrait', 'identityMark', 'nameplate']) {
      if (payload.artwork[key] !== undefined) validateAssetReference(payload.artwork[key], `artwork.${key}`, errors, payload.id);
    }
  }

  if (requiredObject(payload.identity, 'identity', 'Identity', errors, payload.id)) {
    const identity = payload.identity;
    validateStatusEnvelope(identity.name, 'identity.name', errors, payload.id, validateTextValue);
    validateStatusEnvelope(identity.pronouns, 'identity.pronouns', errors, payload.id, validateTextValue);
    validateStatusEnvelope(identity.occupation, 'identity.occupation', errors, payload.id, validateTextValue);
    validateStatusEnvelope(identity.profileSummary, 'identity.profileSummary', errors, payload.id, (value, path, resultErrors, id) => {
      if (!Array.isArray(value) || value.some((paragraph) => typeof paragraph !== 'string' || paragraph.trim() === '')) {
        error(resultErrors, 'PA_INVALID_NARRATIVE', path, 'Profile Summary must be an array of narrative paragraphs.', id);
      }
    });

    if (identity.aliases !== undefined) validateStatusEnvelope(identity.aliases, 'identity.aliases', errors, payload.id, validateStringArray);
    if (identity.age !== undefined) validateStatusEnvelope(identity.age, 'identity.age', errors, payload.id, validateAge);
    if (identity.dateOfBirth !== undefined) validateStatusEnvelope(identity.dateOfBirth, 'identity.dateOfBirth', errors, payload.id, validateDate);
    if (identity.height !== undefined) validateStatusEnvelope(identity.height, 'identity.height', errors, payload.id, validateHeight);
    if (identity.heritage !== undefined) validateStatusEnvelope(identity.heritage, 'identity.heritage', errors, payload.id, validateTextValue);
    if (identity.specializations !== undefined) validateStatusEnvelope(identity.specializations, 'identity.specializations', errors, payload.id, validateStringArray);
    if (identity.affiliations !== undefined) validateStatusEnvelope(identity.affiliations, 'identity.affiliations', errors, payload.id, validateStringArray);
    if (identity.residence !== undefined) validateStatusEnvelope(identity.residence, 'identity.residence', errors, payload.id, validateTextValue);
  }

  if (requiredObject(payload.sections, 'sections', 'Section configuration', errors, payload.id)) {
    const dossier = payload.sections['personal-dossier'];
    if (!isObject(dossier) || dossier.enabled !== true) {
      error(errors, 'PA_MISSING_MANDATORY_DOSSIER', 'sections.personal-dossier', 'Personal Dossier is mandatory and cannot be disabled.', payload.id);
    }
    for (const sectionId of Object.keys(payload.sections)) {
      if (!PERSONAL_ARCHIVES_SECTIONS.includes(sectionId)) {
        error(errors, 'PA_UNSUPPORTED_SUBSECTION', `sections.${sectionId}`, 'Unsupported subsection identifier.', payload.id);
      }
    }
  }

  if (requiredObject(payload.sectionContent, 'sectionContent', 'Section content', errors, payload.id)) {
    for (const sectionId of Object.keys(payload.sectionContent)) {
      if (!PERSONAL_ARCHIVES_SECTIONS.includes(sectionId)) {
        error(errors, 'PA_UNSUPPORTED_SUBSECTION', `sectionContent.${sectionId}`, 'Unsupported subsection content identifier.', payload.id);
      }
      const configured = payload.sections?.[sectionId];
      if (configured?.enabled === false) {
        error(errors, 'PA_DISABLED_SECTION_CONTENT', `sectionContent.${sectionId}`, 'Disabled subsections must not contain section content.', payload.id);
      }
    }

    for (const sectionId of PERSONAL_ARCHIVES_SECTIONS) {
      const subsection = payload.sectionContent[sectionId];
      if (subsection === undefined) continue;
      const subsectionPath = `sectionContent.${sectionId}`;
      if (sectionId === 'personal-dossier') validateKnownSubsection(subsection, subsectionPath, errors, payload.id);
      else if (sectionId === 'personal-history') validatePersonalHistory(subsection, subsectionPath, errors, payload.id);
      else if (sectionId === 'connections') validateConnections(subsection, subsectionPath, errors, payload.id);
      else if (sectionId === 'personal-notes') validatePersonalNotes(subsection, subsectionPath, errors, payload.id);
      else if (sectionId === 'photographs') validatePhotographs(subsection, subsectionPath, errors, payload.id);
      else validateStructuredRecords(subsection, subsectionPath, errors, payload.id, sectionId);
    }
  }

  if (payload.systemExtensions !== undefined) {
    if (!isObject(payload.systemExtensions) || typeof payload.systemExtensions.systemId !== 'string' || !isObject(payload.systemExtensions.properties)) {
      error(errors, 'PA_INVALID_SYSTEM_EXTENSIONS', 'systemExtensions', 'System extensions require systemId and an object properties map.', payload.id);
    }
  }

  return createValidationResult(errors.length === 0, errors);
}

export function validateCrossRecordIntegrity(directory, records = {}, options = {}) {
  const errors = [];
  if (!isObject(directory) || !Array.isArray(directory.characters)) {
    return createValidationResult(false, [{ code: 'PA_INVALID_DIRECTORY', path: 'directory', message: 'Cross-record integrity requires a directory object with a characters array.' }]);
  }

  const assetExists = typeof options.assetExists === 'function' ? options.assetExists : null;
  const seen = new Map();

  directory.characters.forEach((entry, index) => {
    if (!isObject(entry)) return;
    const characterId = entry.id;
    if (typeof characterId !== 'string') return;
    seen.set(characterId, entry);

    const record = records[characterId];
    if (!record) {
      if (entry.published) error(errors, 'PA_MISSING_PERSONAL_FILE', `characters[${index}]`, 'Published directory entry must resolve to a Personal File.', characterId);
      return;
    }

    if (record.id !== entry.id) error(errors, 'PA_RECORD_ID_MISMATCH', 'id', 'Directory and Personal File IDs must match.', characterId);
    if (record.displayName !== entry.displayName) error(errors, 'PA_RECORD_NAME_MISMATCH', 'displayName', 'Directory and Personal File display names must match.', characterId);
    if (record.schemaVersion !== directory.schemaVersion) error(errors, 'PA_SCHEMA_VERSION_MISMATCH', 'schemaVersion', 'Directory and Personal File schema versions must match.', characterId);

    const referencedArtwork = record.artwork || {};
    for (const reference of [referencedArtwork.portrait, referencedArtwork.identityMark, referencedArtwork.nameplate]) {
      if (typeof reference === 'string' && assetExists && !assetExists(reference)) {
        error(errors, 'PA_MISSING_ARTWORK', 'artwork', 'Referenced artwork is unavailable; approved fallbacks may apply.', characterId);
      }
    }

    const connections = record.sectionContent?.connections;
    if (Array.isArray(connections?.value)) {
      for (const connection of connections.value) {
        if (typeof connection.personalFileReference === 'string') {
          const target = seen.get(connection.personalFileReference) || directory.characters.find((item) => item.id === connection.personalFileReference);
          if (!target) {
            error(errors, 'PA_BROKEN_CHARACTER_REFERENCE', 'sectionContent.connections', 'Cross-character Personal File reference is not a published directory entry.', characterId);
          } else if (target.published !== true) {
            error(errors, 'PA_UNPUBLISHED_CHARACTER_REFERENCE', 'sectionContent.connections', 'Cross-character reference must target a published character.', characterId);
          }
        }
      }
    }
  });

  return createValidationResult(errors.length === 0, errors);
}

export function validateCharacterData(directory, records = {}, options = {}) {
  const directoryResult = validateDirectory(directory);
  const fileResults = {};
  for (const [characterId, record] of Object.entries(records)) {
    fileResults[characterId] = validatePersonalFile(record);
  }
  const integrityResult = validateCrossRecordIntegrity(directory, records, options);

  const errors = [...directoryResult.errors, ...Object.values(fileResults).flatMap((result) => result.errors), ...integrityResult.errors];
  return createValidationResult(errors.length === 0, errors);
}

function validateKnownSubsection(value, path, errors, characterId) {
  if (!isObject(value)) {
    error(errors, 'PA_TYPE_OBJECT', path, 'Subsection content must be a JSON object.', characterId);
  }
}
