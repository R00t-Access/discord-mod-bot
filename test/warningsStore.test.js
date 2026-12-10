'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const {
  createEmptyStore,
  addWarning,
  listWarnings,
  clearWarnings,
  removeWarning,
} = require('../utils/warningsStore');

describe('warningsStore', () => {
  it('adds and lists warnings', () => {
    const store = createEmptyStore();
    const { warning, count } = addWarning(store, 'g1', 'u1', {
      reason: 'spam',
      moderatorId: 'mod1',
      createdAt: 1000,
    });
    assert.equal(count, 1);
    assert.equal(warning.reason, 'spam');
    assert.equal(listWarnings(store, 'g1', 'u1').length, 1);
  });

  it('clears warnings', () => {
    const store = createEmptyStore();
    addWarning(store, 'g1', 'u1', { reason: 'a', moderatorId: 'm', createdAt: 1 });
    addWarning(store, 'g1', 'u1', { reason: 'b', moderatorId: 'm', createdAt: 2 });
    assert.equal(clearWarnings(store, 'g1', 'u1'), 2);
    assert.equal(listWarnings(store, 'g1', 'u1').length, 0);
  });

  it('removes a single warning by id', () => {
    const store = createEmptyStore();
    const { warning } = addWarning(store, 'g1', 'u1', { reason: 'x', moderatorId: 'm', createdAt: 1 });
    assert.equal(removeWarning(store, 'g1', 'u1', warning.id), true);
    assert.equal(listWarnings(store, 'g1', 'u1').length, 0);
  });

  it('isolates guilds and users', () => {
    const store = createEmptyStore();
    addWarning(store, 'g1', 'u1', { reason: 'a', moderatorId: 'm', createdAt: 1 });
    assert.equal(listWarnings(store, 'g2', 'u1').length, 0);
    assert.equal(listWarnings(store, 'g1', 'u2').length, 0);
  });
});
