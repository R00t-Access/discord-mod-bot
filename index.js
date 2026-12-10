'use strict';

require('dotenv').config();

const fs = require('fs');
const path = require('path');
const {
  Client,
  Collection,
  GatewayIntentBits,
  Partials,
  Events,
} = require('discord.js');
const { WarningsStore } = require('./utils/warningsStore');
const { loadConfig, parseColor } = require('./utils/config');

const token = process.env.DISCORD_TOKEN;
if (!token) {
  console.error('Missing DISCORD_TOKEN. Copy .env.example to .env and fill it in.');
  process.exit(1);
}

const config = loadConfig(__dirname);

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMessageReactions,
  ],
  partials: [Partials.Message, Partials.Channel, Partials.Reaction],
});

client.config = config;
client.embedColor = parseColor(config.embedColor, 0xed4245);
client.commands = new Collection();
client.warnings = new WarningsStore(path.join(__dirname, 'data', 'warnings.json'));
client.reactionRoles = new Map();

const commandsPath = path.join(__dirname, 'commands');
for (const file of fs.readdirSync(commandsPath).filter((f) => f.endsWith('.js'))) {
  const command = require(path.join(commandsPath, file));
  if (command.data && command.execute) {
    client.commands.set(command.data.name, command);
  }
}

client.once(Events.ClientReady, (c) => {
  console.log(`Logged in as ${c.user.tag}`);
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;
  const command = client.commands.get(interaction.commandName);
  if (!command) return;
  try {
    await command.execute(interaction);
  } catch (err) {
    console.error(err);
    const payload = { content: 'Something went wrong running that command.', ephemeral: true };
    if (interaction.replied || interaction.deferred) await interaction.followUp(payload);
    else await interaction.reply(payload);
  }
});

async function handleReaction(reaction, user, add) {
  if (user.bot) return;
  if (reaction.partial) {
    try {
      await reaction.fetch();
    } catch {
      return;
    }
  }
  const mapping = client.reactionRoles.get(reaction.message.id);
  if (!mapping) return;
  if (reaction.emoji.name !== mapping.emoji && reaction.emoji.toString() !== mapping.emoji) return;

  const guild = reaction.message.guild;
  if (!guild) return;
  const member = await guild.members.fetch(user.id).catch(() => null);
  if (!member) return;
  try {
    if (add) await member.roles.add(mapping.roleId, 'Reaction role');
    else await member.roles.remove(mapping.roleId, 'Reaction role removed');
  } catch (err) {
    console.error('Failed to update reaction role:', err.message);
  }
}

if (config.features?.reactionRoles !== false) {
  client.on(Events.MessageReactionAdd, (reaction, user) => handleReaction(reaction, user, true));
  client.on(Events.MessageReactionRemove, (reaction, user) => handleReaction(reaction, user, false));
}

client.login(token);
