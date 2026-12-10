'use strict';

const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { canModerateTarget, parseDurationMs } = require('../utils/permissions');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('timeout')
    .setDescription('Timeout (mute) a member for a duration')
    .addUserOption((o) => o.setName('user').setDescription('Member to timeout').setRequired(true))
    .addStringOption((o) =>
      o.setName('duration').setDescription('Duration like 10m, 1h, 1d (max 28d)').setRequired(true),
    )
    .addStringOption((o) => o.setName('reason').setDescription('Reason for the timeout'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  async execute(interaction) {
    const targetUser = interaction.options.getUser('user', true);
    const durationRaw = interaction.options.getString('duration', true);
    const reason = interaction.options.getString('reason') || 'No reason provided';
    const ms = parseDurationMs(durationRaw);

    if (!ms) {
      return interaction.reply({
        content: 'Invalid duration. Use formats like `30s`, `10m`, `2h`, `1d` (max 28 days).',
        ephemeral: true,
      });
    }
    if (ms > 28 * 86_400_000) {
      return interaction.reply({ content: 'Discord timeouts cannot exceed 28 days.', ephemeral: true });
    }

    const target = await interaction.guild.members.fetch(targetUser.id).catch(() => null);
    if (!target) {
      return interaction.reply({ content: 'That user is not in this server.', ephemeral: true });
    }
    if (!interaction.guild.members.me.permissions.has(PermissionFlagsBits.ModerateMembers)) {
      return interaction.reply({ content: 'I need the **Moderate Members** permission.', ephemeral: true });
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
    if (!target.moderatable) {
      return interaction.reply({ content: 'I cannot timeout that member (role hierarchy).', ephemeral: true });
    }

    await target.timeout(ms, `${reason} | by ${interaction.user.tag}`);
    return interaction.reply({
      content: `Timed out **${targetUser.tag}** for \`${durationRaw}\`. Reason: ${reason}`,
    });
  },
};
