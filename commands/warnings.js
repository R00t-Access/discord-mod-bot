'use strict';

const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('warnings')
    .setDescription('View or clear warnings for a member')
    .addSubcommand((s) =>
      s
        .setName('list')
        .setDescription('List warnings for a member')
        .addUserOption((o) => o.setName('user').setDescription('Member').setRequired(true)),
    )
    .addSubcommand((s) =>
      s
        .setName('clear')
        .setDescription('Clear all warnings for a member')
        .addUserOption((o) => o.setName('user').setDescription('Member').setRequired(true)),
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const targetUser = interaction.options.getUser('user', true);

    if (sub === 'list') {
      const warnings = interaction.client.warnings.list(interaction.guildId, targetUser.id);
      if (warnings.length === 0) {
        return interaction.reply({ content: `**${targetUser.tag}** has no warnings.`, ephemeral: true });
      }
      const lines = warnings
        .slice(-10)
        .map((w) => `• \`${w.id}\` — ${w.reason} (<t:${Math.floor(w.createdAt / 1000)}:R>)`)
        .join('\n');
      const embed = new EmbedBuilder()
        .setColor(0xf1c40f)
        .setTitle(`Warnings for ${targetUser.tag}`)
        .setDescription(lines)
        .setFooter({ text: `${warnings.length} total` });
      return interaction.reply({ embeds: [embed], ephemeral: true });
    }

    if (sub === 'clear') {
      const count = interaction.client.warnings.clear(interaction.guildId, targetUser.id);
      return interaction.reply({ content: `Cleared **${count}** warning(s) for **${targetUser.tag}**.` });
    }
  },
};
