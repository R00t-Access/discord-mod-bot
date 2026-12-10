'use strict';

const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { canModerateTarget } = require('../utils/permissions');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('warn')
    .setDescription('Warn a member (stored in the warnings log)')
    .addUserOption((o) => o.setName('user').setDescription('Member to warn').setRequired(true))
    .addStringOption((o) => o.setName('reason').setDescription('Reason for the warning').setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  async execute(interaction) {
    const targetUser = interaction.options.getUser('user', true);
    const reason = interaction.options.getString('reason', true);
    const target = await interaction.guild.members.fetch(targetUser.id).catch(() => null);

    if (!target) {
      return interaction.reply({ content: 'That user is not in this server.', ephemeral: true });
    }

    const check = canModerateTarget({
      actorHighestPosition: interaction.member.roles.highest.position,
      targetHighestPosition: target.roles.highest.position,
      actorIsOwner: interaction.guild.ownerId === interaction.user.id,
      targetIsOwner: interaction.guild.ownerId === target.id,
      actorId: interaction.user.id,
      targetId: target.id,
    });
    if (!check.ok) {
      return interaction.reply({ content: check.reason, ephemeral: true });
    }

    const { warning, count } = interaction.client.warnings.add(interaction.guildId, target.id, {
      reason,
      moderatorId: interaction.user.id,
    });

    const embed = new EmbedBuilder()
      .setColor(0xe67e22)
      .setTitle('Warning issued')
      .setDescription(`**${targetUser.tag}** has been warned.`)
      .addFields(
        { name: 'Reason', value: reason },
        { name: 'Warning ID', value: warning.id, inline: true },
        { name: 'Total warnings', value: String(count), inline: true },
      )
      .setTimestamp();

    return interaction.reply({ embeds: [embed] });
  },
};
