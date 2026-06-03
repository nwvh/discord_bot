import "dotenv/config";

import {
  ChatInputCommandInteraction,
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits,
} from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("unban")
  .setDescription("Unban a player by their ban ID")
  .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
  .setDMPermission(false)
  .addStringOption((option) =>
    option.setName("banid").setRequired(true).setDescription("Ban ID to unban"),
  );

export async function execute(interaction: ChatInputCommandInteraction) {
  const banId = interaction.options.getString("banid", true);

  const resp = await fetch(
    `${process.env.SERVER_URL}/${process.env.RESOURCE_NAME}/unban`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.ANTICHEAT_SECRET}`,
      },
      body: JSON.stringify({ banId }),
    },
  );

  if (!resp.ok) {
    const embed = new EmbedBuilder()
      .setColor("Red")
      .setTitle("Error")
      .setDescription(
        "Player could not be unbanned. Make sure the ban ID is valid and try again.",
      );
    return await interaction.reply({ embeds: [embed] });
  }

  const embed = new EmbedBuilder()
    .setColor("Green")
    .setTitle("Player Unbanned")
    .setDescription(`Ban **${banId}** has been removed.`);
  return await interaction.reply({ embeds: [embed] });
}
