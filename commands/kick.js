'use strict';

const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { canModerateTarget } = require('../utils/permissions');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('kick')
    .setDescription('Kick a member from the server')
    .addUserOption((o) => o.setName('user').setDescription('Member to kick').setRequired(true))
    .addStringOption((o) => o.setName('reason').setDescription('Reason for the kick'))
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers),

  async execute(interaction) {
    const targetUser = interaction.options.getUser('user', true);
    const reason = interaction.options.getString('reason') || 'No reason provided';
    const target = await interaction.guild.members.fetch(targetUser.id).catch(() => null);

    if (!target) {
      return interaction.reply({ content: 'That user is not in this server.', ephemeral: true });
    }
    if (!interaction.guild.members.me.permissions.has(PermissionFlagsBits.KickMembers)) {
      return interaction.reply({ content: 'I need the **Kick Members** permission.', ephemeral: true });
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
    if (!target.kickable) {
      return interaction.reply({ content: 'I cannot kick that member (role hierarchy).', ephemeral: true });
    }

    await target.kick(`${reason} | by ${interaction.user.tag}`);
    return interaction.reply({ content: `Kicked **${targetUser.tag}**. Reason: ${reason}` });
  },
};
