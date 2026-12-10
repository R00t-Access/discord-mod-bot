# discord-mod-bot

Portfolio Discord **moderation & role** bot built with [discord.js](https://discord.js.org/) v14.

Kick, ban, timeout, warn (JSON log), purge messages, self-assign roles, and reaction-role panels — with proper permission and hierarchy checks.

> Demo / proof-of-work project for freelance Discord bot gigs. MIT licensed.

## Features

| Command | Description |
|---------|-------------|
| `/kick` | Kick a member (permission + role hierarchy checks) |
| `/ban` | Ban a member, optional message-history delete (0–7 days) |
| `/timeout` | Timeout a member (`30s`, `10m`, `2h`, `1d`, max 28d) |
| `/warn` | Issue a warning stored in `data/warnings.json` |
| `/warnings list` | List a member's warnings |
| `/warnings clear` | Clear a member's warnings |
| `/purge` | Bulk-delete 1–100 recent messages |
| `/role add` / `/role remove` | Self-assign / remove a safe role |
| `/role panel` | Post a reaction-role embed (mods) |

## Setup

### 1. Create a Discord application

1. Open the [Discord Developer Portal](https://discord.com/developers/applications) → **New Application**.
2. Under **Bot**, click **Add Bot** → **Reset Token** → copy the token.
3. Enable these **Privileged Gateway Intents**:
   - **Server Members Intent** (needed for moderation targets)
4. Under **OAuth2 → URL Generator**:
   - Scopes: `bot`, `applications.commands`
   - Bot permissions: `Kick Members`, `Ban Members`, `Moderate Members`, `Manage Messages`, `Manage Roles`, `Send Messages`, `Embed Links`, `Add Reactions`, `Read Message History`
5. Open the generated invite URL and add the bot to your server.
6. Copy the **Application ID** (OAuth2 → General).

### 2. Configure

```bash
cp .env.example .env
```

Edit `.env`:

```
DISCORD_TOKEN=your_bot_token_here
CLIENT_ID=your_application_client_id_here
# GUILD_ID=optional_dev_guild_for_fast_command_deploy
```

**Never commit `.env`.** It is gitignored.

### 3. Install & deploy commands

```bash
npm install
npm run deploy
```

Guild deploy (when `GUILD_ID` is set) is instant. Global deploy can take up to ~1 hour.

### 4. Run

```bash
npm start
```

## Project layout

```
commands/          Slash command modules
utils/             Pure helpers (warnings store, permission checks)
data/              Runtime JSON (gitignored)
test/              Unit tests for pure logic
deploy-commands.js Registers slash commands
index.js           Bot entrypoint
```

## Scripts

| Script | What it does |
|--------|----------------|
| `npm start` | Run the bot |
| `npm run deploy` | Register slash commands |
| `npm run check` | Syntax-check every `.js` file |
| `npm test` | Run unit tests (no Discord connection) |

## License

MIT
