# Discord Moderation & Role Bot

A ready-to-deploy Discord moderation bot. Kick, ban, timeout, warn, purge, self-assign roles, and reaction-role panels — with role-hierarchy safety checks.

**No coding required.** Everything is configured through `.env` and `config.json`.


> RootBench **Lite** (free) — moderation & roles.
>
> Not affiliated with or endorsed by Discord Inc.

## Upgrade to Pro

Pro adds:

- SQLite (default) or Postgres storage instead of flat JSON files
- Live mod-log channel embeds
- Queryable audit trail with `/modlog`
- Docker, docker-compose, Railway, and Render deploy configs

**[Get Moderation & Roles Bot Pro — $15](https://rootbench.gumroad.com/l/tafxbn)**

Browse the [full RootBench store](https://rootbench.gumroad.com) or grab every Pro bot in the [All-Access Bundle — $39](https://rootbench.gumroad.com/l/mtlwwp).

## Features

| Command | What it does |
|---------|--------------|
| `/kick` | Kick a member (permission + role hierarchy checks) |
| `/ban` | Ban a member; optionally delete 0–7 days of message history |
| `/timeout` | Timeout a member (`30s`, `10m`, `2h`, `1d`, max 28d) |
| `/warn` | Issue a warning stored in `data/warnings.json` |
| `/warnings list` | List a member's warnings |
| `/warnings clear` | Clear a member's warnings |
| `/purge` | Bulk-delete 1–100 recent messages |
| `/role add` / `/role remove` | Self-assign / remove a safe role |
| `/role panel` | Post a reaction-role embed (mods) |

Optional: DM members when warned/kicked/banned (toggled in `config.json`).

## Quick Start (15 minutes)

### 1. Create the Discord application

1. Open the [Discord Developer Portal](https://discord.com/developers/applications) and click **New Application**. Name it (e.g. "Mod Bot") → **Create**.
2. Open the **Bot** tab → **Add Bot** → **Reset Token** → copy the token. Keep it secret.
3. Still on the Bot tab, enable **Privileged Gateway Intents**:
   - **Server Members Intent** ✓
4. Open **OAuth2 → URL Generator**:
   - Scopes: `bot`, `applications.commands`
   - Bot permissions: Kick Members, Ban Members, Moderate Members, Manage Messages, Manage Roles, Send Messages, Embed Links, Add Reactions, Read Message History, View Channels
5. Copy the generated URL and open it in your browser. Pick your server → **Authorize**.
6. On **OAuth2 → General**, copy the **Client ID**.

**Invite link with the exact permissions integer** (replace `YOUR_CLIENT_ID`):

```
https://discord.com/api/oauth2/authorize?client_id=YOUR_CLIENT_ID&permissions=1099780116486&scope=bot%20applications.commands
```

Permissions integer: `1099780116486`

### 2. Fill in your config

```bash
cp .env.example .env
cp config.example.json config.json
```

Edit `.env` — paste your token and Client ID:

```
DISCORD_TOKEN=paste_token_here
CLIENT_ID=paste_client_id_here
GUILD_ID=paste_your_server_id_here
```

(Tip: enable Developer Mode in Discord → right-click your server → Copy Server ID for `GUILD_ID`.)

Edit `config.json` only if you want custom colors/messages. Defaults work out of the box.

### 3. Install, deploy commands, start

```bash
npm install
npm run deploy
npm start
```

You should see `Logged in as YourBot#1234`. Try `/kick` (or any command) in your server.

## Hosting 24/7 (cheap options)

| Option | Notes |
|--------|-------|
| **Railway** | Connect the repo or upload files, set env vars in the dashboard, deploy. Free tier works for light use. |
| **Pterodactyl / Discord bot host** | Upload the folder, set startup to `node index.js`, add env vars. |
| **Cheap VPS** (Hetzner, DigitalOcean, Oracle free tier) | Install Node 18+, `npm install`, then run with `pm2 start index.js --name mod-bot` so it restarts on crash/reboot. |
| **Your PC** | Fine for testing. The bot goes offline when your PC sleeps. |

Keep `.env` and `config.json` **only on the host** — never commit them.

## Config reference

### `.env`

| Variable | Required | Description |
|----------|----------|-------------|
| `DISCORD_TOKEN` | Yes | Bot token from the Developer Portal |
| `CLIENT_ID` | Yes | Application / Client ID |
| `GUILD_ID` | No | If set, slash commands deploy instantly to that one server |

### `config.json` (copy from `config.example.json`)

| Key | Type | Description |
|-----|------|-------------|
| `embedColor` | hex string | Color used in embeds (default `#ED4245`) |
| `modLogChannelId` | string | Optional channel ID for mod-action logs |
| `allowedSelfRoles` | string[] | Role IDs members may self-assign via `/role`. Empty = any role below the bot. |
| `reactionRolesPersist` | bool | Keep reaction-role panels across restarts (default true) |
| `messages.warnDm` / `kickDm` / `banDm` | string | DM templates. `{guild}` and `{reason}` are replaced. |
| `features.dmOnWarn` / `dmOnKick` / `dmOnBan` | bool | Send DMs on those actions |
| `features.reactionRoles` | bool | Enable `/role panel` |

## Troubleshooting

| Problem | Fix |
|---------|-----|
| `Missing DISCORD_TOKEN` | Copy `.env.example` → `.env` and paste your token |
| Commands don't appear | Run `npm run deploy`. With no `GUILD_ID`, global deploy can take up to 1 hour. |
| Bot can't kick/ban | Move the bot's role **above** the roles it needs to moderate. Grant it the matching permissions. |
| `Disallowed intent` | Enable **Server Members Intent** on the Bot tab in the Developer Portal |
| Reaction roles do nothing | Make sure the bot's role is above the role being assigned, and it has **Manage Roles** |

## Scripts

| Script | What it does |
|--------|----------------|
| `npm start` | Run the bot |
| `npm run deploy` | Register slash commands with Discord |
| `npm run check` | Syntax-check every `.js` file |
| `npm test` | Run unit tests (no Discord connection) |

## License

MIT — free to use, modify, and share. See `LICENSE`.