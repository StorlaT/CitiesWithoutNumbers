import test from 'node:test';
import assert from 'node:assert/strict';

import {
  PersonalArchivesController,
  PERSONAL_ARCHIVES_LOADING_STATE,
  getPublishedCharacters
} from '../../js/personal-archives.js';
import { transitionDatapadState } from '../../js/datapad-app.js';

test('DP-032-001 initial controller state is directory idle', () => {
  const controller = new PersonalArchivesController();
  assert.deepEqual(controller.getState(), {
    destination: 'personal-archives',
    archiveLocation: 'directory',
    selectedCharacterId: null,
    selectedSectionId: null,
    loadingState: PERSONAL_ARCHIVES_LOADING_STATE.idle,
    directory: null,
    error: null
  });
});

test('DP-032-002 transition enters Personal Archives directory', () => {
  assert.deepEqual(transitionDatapadState('active', 'personal-archives', 'navigate'), {
    state: 'active', destination: 'personal-archives'
  });
});

test('DP-032-003 empty directory transitions through loading to empty', async () => {
  const states = [];
  const controller = new PersonalArchivesController({
    fetchDirectory: async () => ({ schemaVersion: 1, characters: [] })
  });
  await controller.open((state) => states.push(state.loadingState));
  assert.deepEqual(states, ['loading', 'empty']);
  assert.equal(controller.getState().loadingState, 'empty');
});

test('DP-032-004 populated directory reaches ready state', async () => {
  const controller = new PersonalArchivesController({
    fetchDirectory: async () => ({
      schemaVersion: 1,
      characters: [{
        id: 'synthetic-test', displayName: 'Synthetic Test', personalFile: 'data/characters/synthetic-test.json',
        published: true, displayOrder: 1
      }]
    })
  });
  await controller.open(() => {});
  assert.equal(controller.getState().loadingState, 'ready');
});

test('DP-032-005 invalid directory reaches error state', async () => {
  const controller = new PersonalArchivesController({
    fetchDirectory: async () => ({ schemaVersion: 99, characters: [] })
  });
  await controller.open(() => {});
  assert.equal(controller.getState().loadingState, 'error');
  assert.equal(controller.getState().error.title, 'INVALID DIRECTORY');
});

test('DP-032-006 malformed directory shape reaches error state', async () => {
  const controller = new PersonalArchivesController({
    fetchDirectory: async () => ({ characters: 'invalid' })
  });
  await controller.open(() => {});
  assert.equal(controller.getState().loadingState, 'error');
});

test('DP-032-007 fetch failure reaches directory unavailable state', async () => {
  const controller = new PersonalArchivesController({
    fetchDirectory: async () => { throw new Error('Synthetic network failure'); }
  });
  await controller.open(() => {});
  assert.equal(controller.getState().loadingState, 'error');
  assert.equal(controller.getState().error.title, 'DIRECTORY UNAVAILABLE');
});

test('DP-032-008 obsolete successful response cannot restore closed state', async () => {
  let resolveResponse;
  const controller = new PersonalArchivesController({
    fetchDirectory: () => new Promise((resolve) => { resolveResponse = resolve; })
  });
  const openPromise = controller.open(() => {});
  controller.reset();
  resolveResponse({ schemaVersion: 1, characters: [] });
  await openPromise;
  assert.equal(controller.getState().loadingState, 'idle');
  assert.equal(controller.getState().directory, null);
});

test('DP-032-009 obsolete failed response cannot restore error state', async () => {
  let rejectResponse;
  const controller = new PersonalArchivesController({
    fetchDirectory: () => new Promise((resolve, reject) => { rejectResponse = reject; })
  });
  const openPromise = controller.open(() => {});
  controller.invalidate();
  rejectResponse(new Error('Obsolete failure'));
  await openPromise;
  assert.equal(controller.getState().loadingState, 'loading');
  assert.equal(controller.getState().error, null);
});

test('DP-032-010 reset clears directory, error and state', async () => {
  const controller = new PersonalArchivesController({
    fetchDirectory: async () => ({ schemaVersion: 1, characters: [] })
  });
  await controller.open(() => {});
  controller.reset();
  assert.equal(controller.getState().loadingState, 'idle');
  assert.equal(controller.getState().directory, null);
  assert.equal(controller.getState().error, null);
});

test('DP-032-011 newer request supersedes older request', async () => {
  const responses = [];
  const controller = new PersonalArchivesController({
    fetchDirectory: () => new Promise((resolve) => responses.push(resolve))
  });
  const first = controller.open(() => {});
  const second = controller.open(() => {});
  responses[1]({ schemaVersion: 1, characters: [] });
  await second;
  responses[0]({ schemaVersion: 1, characters: [{ id: 'obsolete', displayName: 'Obsolete', personalFile: 'data/characters/obsolete.json', published: true, displayOrder: 1 }] });
  await first;
  assert.equal(controller.getState().loadingState, 'empty');
});

test('DP-0321-001 footer Back uses existing home navigation semantics', () => {
  assert.deepEqual(transitionDatapadState('active', 'home', 'navigate'), {
    state: 'active', destination: 'home'
  });
});

test('DP-0321-002 hardware and footer navigation remain independent', () => {
  assert.deepEqual(transitionDatapadState('active', 'personal-archives', 'navigate'), {
    state: 'active', destination: 'personal-archives'
  });
  assert.deepEqual(transitionDatapadState('active', 'home', 'navigate'), {
    state: 'active', destination: 'home'
  });
});

test('DP-032-012 reset returns to standby transition contract', () => {
  assert.deepEqual(transitionDatapadState('active', 'personal-archives', 'reset'), {
    state: 'standby', destination: 'home'
  });

  test('DP-033-001 published characters are filtered and configured in display order', () => {
    const directory = {
      schemaVersion: 1,
      characters: [
        { id: 'third', displayName: 'Third', published: true, displayOrder: 3 },
        { id: 'hidden', displayName: 'Hidden', published: false, displayOrder: 1 },
        { id: 'first', displayName: 'First', published: true, displayOrder: 1 },
        { id: 'second', displayName: 'Second', published: true, displayOrder: 2 }
      ]
    };

    assert.deepEqual(getPublishedCharacters(directory).map((character) => character.id), ['first', 'second', 'third']);
  });

  test('DP-033-002 all-unpublished directory is a successful empty state', async () => {
    const controller = new PersonalArchivesController({
      fetchDirectory: async () => ({
        schemaVersion: 1,
        characters: [
          { id: 'hidden', displayName: 'Hidden', personalFile: 'data/characters/hidden.json', published: false, displayOrder: 1 }
        ]
      })
    });

    await controller.open(() => {});
    assert.equal(controller.getState().loadingState, PERSONAL_ARCHIVES_LOADING_STATE.empty);
  });

  test('DP-033-003 character selection stores a deterministic published identifier', () => {
    const controller = new PersonalArchivesController();
    controller.directory = {
      schemaVersion: 1,
      characters: [
        { id: 'ember-test', displayName: 'Ember Test', personalFile: 'data/characters/ember-test.json', published: true, displayOrder: 1 }
      ]
    };

    assert.equal(controller.selectCharacter('ember-test'), true);
    assert.equal(controller.getState().selectedCharacterId, 'ember-test');
    assert.equal(controller.selectCharacter('missing'), false);
  });

  test('DP-033-004 unpublished character selection is rejected', () => {
    const controller = new PersonalArchivesController();
    controller.directory = {
      schemaVersion: 1,
      characters: [
        { id: 'hidden', displayName: 'Hidden', personalFile: 'data/characters/hidden.json', published: false, displayOrder: 1 }
      ]
    };

    assert.equal(controller.selectCharacter('hidden'), false);
    assert.equal(controller.getState().selectedCharacterId, null);
  });

  test('DP-033-005 reset clears character selection', () => {
    const controller = new PersonalArchivesController();
    controller.directory = {
      schemaVersion: 1,
      characters: [
        { id: 'ember-test', displayName: 'Ember Test', personalFile: 'data/characters/ember-test.json', published: true, displayOrder: 1 }
      ]
    };
    controller.selectCharacter('ember-test');
    controller.reset();
    assert.equal(controller.getState().selectedCharacterId, null);
  });
});
