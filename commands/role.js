'use strict';

const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('role')
    .setDescription('Self-assign or remove an allowed role')
    .addSubcommand((s) =>
      s
        .setName('add')
        .setDescription('Give yourself a self-assignable role')
        .addRoleOption((o) => o.setName('role').setDescription('Role to add').setRequired(true)),
    )
    .addSubcommand((s) =>
      s
        .setName('remove')
        .setDescription('Remove a self-assignable role from yourself')
        .addRoleOption((o) => o.setName('role').setDescription('Role to remove').setRequired(true)),
    )
    .addSubcommand((s) =>
      s
        .setName('panel')
        .setDescription('Post a reaction-role panel (mods only)')
        .addRoleOption((o) => o.setName('role').setDescription('Role to grant on reaction').setRequired(true))
        .addStringOption((o) => o.setName('emoji').setDescription('Emoji for the reaction').setRequired(true))
        .addStringOption((o) => o.setName('title').setDescription('Panel title')),
    ),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();

    if (sub === 'add' || sub === 'remove') {
      const role = interaction.options.getRole('role', true);
      const me = interaction.guild.members.me;

      if (role.managed || role.position >= me.roles.highest.position) {
        return interaction.reply({
          content: 'I cannot manage that role (managed role or higher than my top role).',
          ephemeral: true,
        });
      }
      // Safety: refuse @everyone and roles with dangerous perms
      if (role.id === interaction.guildId) {
        return interaction.reply({ content: 'You cannot self-assign @everyone.', ephemeral: true });
      }
      if (role.permissions.has(PermissionFlagsBits.Administrator)) {
        return interaction.reply({
          content: 'Refusing to self-assign a role with Administrator permission.',
          ephemeral: true,
        });
      }

      if (sub === 'add') {
        await interaction.member.roles.add(role, 'Self-assign via /role add');
        return interaction.reply({ content: `Added role **${role.name}**.`, ephemeral: true });
      }
      await interaction.member.roles.remove(role, 'Self-remove via /role remove');
      return interaction.reply({ content: `Removed role **${role.name}**.`, ephemeral: true });
    }

    if (sub === 'panel') {
      if (!interaction.memberPermissions.has(PermissionFlagsBits.ManageRoles)) {
        return interaction.reply({ content: 'You need **Manage Roles** to post a panel.', ephemeral: true });
      }
      const role = interaction.options.getRole('role', true);
      const emoji = interaction.options.getString('emoji', true);
      const title = interaction.options.getString('title') || 'Reaction Roles';

      const embed = new EmbedBuilder()
        .setColor(0x5865f2)
        .setTitle(title)
        .setDescription(`React with ${emoji} to receive the **${role.name}** role.\nRemove your reaction to drop it.`);

      const msg = await interaction.channel.send({ embeds: [embed] });
      await msg.react(emoji);

      // Persist mapping in memory for this process; also stash on client
      if (!interaction.client.reactionRoles) interaction.client.reactionRoles = new Map();
      interaction.client.reactionRoles.set(msg.id, { emoji, roleId: role.id, guildId: interaction.guildId });

      return interaction.reply({ content: 'Reaction-role panel posted.', ephemeral: true });
    }
  },
};
