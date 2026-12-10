'use strict';

const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { canModerateTarget } = require('../utils/permissions');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Ban a member from the server')
    .addUserOption((o) => o.setName('user').setDescription('Member to ban').setRequired(true))
    .addStringOption((o) => o.setName('reason').setDescription('Reason for the ban'))
    .addIntegerOption((o) =>
      o.setName('delete_days').setDescription('Delete message history (0–7 days)').setMinValue(0).setMaxValue(7),
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),

  async execute(interaction) {
    const targetUser = interaction.options.getUser('user', true);
    const reason = interaction.options.getString('reason') || 'No reason provided';
    const deleteDays = interaction.options.getInteger('delete_days') ?? 0;
    const target = await interaction.guild.members.fetch(targetUser.id).catch(() => null);

    if (!interaction.guild.members.me.permissions.has(PermissionFlagsBits.BanMembers)) {
      return interaction.reply({ content: 'I need the **Ban Members** permission.', ephemeral: true });
    }

    if (target) {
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
      if (!target.bannable) {
        return interaction.reply({ content: 'I cannot ban that member (role hierarchy).', ephemeral: true });
      }
    } else if (targetUser.id === interaction.user.id) {
      return interaction.reply({ content: 'You cannot ban yourself.', ephemeral: true });
    }

    await interaction.guild.members.ban(targetUser.id, {
      reason: `${reason} | by ${interaction.user.tag}`,
      deleteMessageSeconds: deleteDays * 24 * 60 * 60,
    });
    return interaction.reply({ content: `Banned **${targetUser.tag}**. Reason: ${reason}` });
  },
};
