'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { canModerateTarget, parseDurationMs } = require('../utils/permissions');

describe('canModerateTarget', () => {
  it('blocks self-moderation', () => {
    const r = canModerateTarget({
      actorHighestPosition: 5,
      targetHighestPosition: 1,
      actorIsOwner: false,
      targetIsOwner: false,
      actorId: 'a',
      targetId: 'a',
    });
    assert.equal(r.ok, false);
  });

  it('blocks moderating the owner', () => {
    const r = canModerateTarget({
      actorHighestPosition: 10,
      targetHighestPosition: 0,
      actorIsOwner: false,
      targetIsOwner: true,
      actorId: 'a',
      targetId: 'owner',
    });
    assert.equal(r.ok, false);
  });

  it('allows owner to moderate anyone (non-self)', () => {
    const r = canModerateTarget({
      actorHighestPosition: 0,
      targetHighestPosition: 50,
      actorIsOwner: true,
      targetIsOwner: false,
      actorId: 'owner',
      targetId: 'u',
    });
    assert.equal(r.ok, true);
  });

  it('blocks equal or lower role hierarchy', () => {
    const r = canModerateTarget({
      actorHighestPosition: 3,
      targetHighestPosition: 3,
      actorIsOwner: false,
      targetIsOwner: false,
      actorId: 'a',
      targetId: 'b',
    });
    assert.equal(r.ok, false);
  });
});

describe('parseDurationMs', () => {
  it('parses common units', () => {
    assert.equal(parseDurationMs('30s'), 30_000);
    assert.equal(parseDurationMs('10m'), 600_000);
    assert.equal(parseDurationMs('2h'), 7_200_000);
    assert.equal(parseDurationMs('1d'), 86_400_000);
  });

  it('rejects invalid input', () => {
    assert.equal(parseDurationMs(''), null);
    assert.equal(parseDurationMs('abc'), null);
    assert.equal(parseDurationMs('0m'), null);
  });
});
