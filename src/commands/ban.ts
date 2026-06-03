import "dotenv/config";

import {
  ChatInputCommandInteraction,
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits,
} from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("ban")
  .setDescription("Ban a player on the server with their server ID")
  .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
  .setDMPermission(false)
  .addIntegerOption((option) =>
    option
      .setName("playerid")
      .setRequired(true)
      .setDescription("Server ID of the player to ban"),
  )
  .addStringOption((option) =>
    option
      .setName("reason")
      .setRequired(false)
      .setDescription("Ban reason (optional)"),
  );

export async function execute(interaction: ChatInputCommandInteraction) {
  const playerId = interaction.options.getInteger("playerid", true);
  const reason =
    interaction.options.getString("reason") ?? "No reason provided";

  const resp = await fetch(
    `${process.env.SERVER_URL}/${process.env.RESOURCE_NAME}/ban`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.ANTICHEAT_SECRET}`,
      },
      body: JSON.stringify({ reason, playerId }),
    },
  );

  if (!resp.ok) {
    const embed = new EmbedBuilder()
      .setColor("Red")
      .setTitle("Error")
      .setDescription(
        `Player could not be banned. Make sure the player is online and try again.`,
      );

    return await interaction.reply({ embeds: [embed] });
  }

  const embed = new EmbedBuilder()
    .setColor("Green")
    .setTitle("Player Banned")
    .setDescription(
      `User with server ID **${playerId}** has been banned.\n**Reason:** ${reason}`,
    );

  return await interaction.reply({ embeds: [embed] });
}
