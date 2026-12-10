'use strict';

const fs = require('fs');
const path = require('path');

/**
 * Simple JSON-backed warnings store keyed by guildId -> userId -> warnings[].
 * Pure helpers are exported for unit tests; file I/O is isolated here.
 */

function createEmptyStore() {
  return { guilds: {} };
}

function ensureGuild(store, guildId) {
  if (!store.guilds[guildId]) {
    store.guilds[guildId] = { users: {} };
  }
  return store.guilds[guildId];
}

function ensureUser(guild, userId) {
  if (!guild.users[userId]) {
    guild.users[userId] = { warnings: [] };
  }
  return guild.users[userId];
}

/**
 * Add a warning. Returns the new warning object and the updated count.
 */
function addWarning(store, guildId, userId, { reason, moderatorId, createdAt = Date.now() }) {
  const guild = ensureGuild(store, guildId);
  const user = ensureUser(guild, userId);
  const warning = {
    id: `${createdAt}-${Math.random().toString(36).slice(2, 8)}`,
    reason: reason || 'No reason provided',
    moderatorId,
    createdAt,
  };
  user.warnings.push(warning);
  return { warning, count: user.warnings.length };
}

function listWarnings(store, guildId, userId) {
  const guild = store.guilds[guildId];
  if (!guild) return [];
  const user = guild.users[userId];
  if (!user) return [];
  return [...user.warnings];
}

function clearWarnings(store, guildId, userId) {
  const guild = store.guilds[guildId];
  if (!guild || !guild.users[userId]) return 0;
  const count = guild.users[userId].warnings.length;
  guild.users[userId].warnings = [];
  return count;
}

function removeWarning(store, guildId, userId, warningId) {
  const guild = store.guilds[guildId];
  if (!guild || !guild.users[userId]) return false;
  const before = guild.users[userId].warnings.length;
  guild.users[userId].warnings = guild.users[userId].warnings.filter((w) => w.id !== warningId);
  return guild.users[userId].warnings.length < before;
}

class WarningsStore {
  constructor(filePath) {
    this.filePath = filePath;
    this.store = createEmptyStore();
    this.load();
  }

  load() {
    try {
      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, 'utf8');
        this.store = JSON.parse(raw);
        if (!this.store.guilds) this.store = createEmptyStore();
      }
    } catch {
      this.store = createEmptyStore();
    }
  }

  save() {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(this.filePath, JSON.stringify(this.store, null, 2), 'utf8');
  }

  add(guildId, userId, meta) {
    const result = addWarning(this.store, guildId, userId, meta);
    this.save();
    return result;
  }

  list(guildId, userId) {
    return listWarnings(this.store, guildId, userId);
  }

  clear(guildId, userId) {
    const count = clearWarnings(this.store, guildId, userId);
    this.save();
    return count;
  }

  remove(guildId, userId, warningId) {
    const ok = removeWarning(this.store, guildId, userId, warningId);
    if (ok) this.save();
    return ok;
  }
}

module.exports = {
  WarningsStore,
  createEmptyStore,
  addWarning,
  listWarnings,
  clearWarnings,
  removeWarning,
};
