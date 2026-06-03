import "dotenv/config";

import {
  ChatInputCommandInteraction,
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits,
} from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("banlist")
  .setDescription("Show the number of active bans on the server")
  .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
  .setDMPermission(false);

export async function execute(interaction: ChatInputCommandInteraction) {
  const resp = await fetch(
    `${process.env.SERVER_URL}/${process.env.RESOURCE_NAME}/banlist`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${process.env.ANTICHEAT_SECRET}`,
      },
    },
  );

  if (!resp.ok) {
    const embed = new EmbedBuilder()
      .setColor("Red")
      .setTitle("Error")
      .setDescription("Could not retrieve ban list. Try again later.");
    return await interaction.reply({ embeds: [embed] });
  }

  const { banCount } = await resp.json();

  const embed = new EmbedBuilder()
    .setColor("Blue")
    .setTitle("Ban List")
    .setDescription(
      `There are currently **${banCount}** active bans on the server.`,
    );
  return await interaction.reply({ embeds: [embed] });
}
