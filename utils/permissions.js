'use strict';

/**
 * Pure permission helpers used by moderation commands.
 * Kept free of discord.js so they can be unit-tested.
 */

function canModerateTarget({ actorHighestPosition, targetHighestPosition, actorIsOwner, targetIsOwner, actorId, targetId }) {
  if (actorId === targetId) {
    return { ok: false, reason: 'You cannot moderate yourself.' };
  }
  if (targetIsOwner) {
    return { ok: false, reason: 'You cannot moderate the server owner.' };
  }
  if (actorIsOwner) {
    return { ok: true };
  }
  if (actorHighestPosition <= targetHighestPosition) {
    return { ok: false, reason: 'You cannot moderate a member with an equal or higher role.' };
  }
  return { ok: true };
}

function parseDurationMs(input) {
  if (!input || typeof input !== 'string') return null;
  const match = input.trim().match(/^(\d+)\s*(s|m|h|d)$/i);
  if (!match) return null;
  const n = Number(match[1]);
  if (!Number.isFinite(n) || n <= 0) return null;
  const unit = match[2].toLowerCase();
  const multipliers = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 };
  return n * multipliers[unit];
}

module.exports = {
  canModerateTarget,
  parseDurationMs,
};
