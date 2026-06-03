import {
  ChatInputCommandInteraction,
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits,
} from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("checkban")
  .setDescription("Check details of a ban by ban ID")
  .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
  .setDMPermission(false)
  .addStringOption((option) =>
    option
      .setName("banid")
      .setRequired(true)
      .setDescription("Ban ID to look up"),
  );

export async function execute(interaction: ChatInputCommandInteraction) {
  const banId = interaction.options.getString("banid", true);

  const resp = await fetch(
    `${process.env.SERVER_URL}/${process.env.RESOURCE_NAME}/checkBan`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.ANTICHEAT_SECRET}`,
      },
      body: JSON.stringify({ banId }),
    },
  );

  if (resp.status === 404) {
    const embed = new EmbedBuilder()
      .setColor("Yellow")
      .setTitle("Not Found")
      .setDescription(`No ban found with ID **${banId}**.`);
    return await interaction.reply({ embeds: [embed] });
  }

  if (!resp.ok) {
    const embed = new EmbedBuilder()
      .setColor("Red")
      .setTitle("Error")
      .setDescription("Could not retrieve ban info. Try again later.");
    return await interaction.reply({ embeds: [embed] });
  }

  const info = await resp.json();

  const embed = new EmbedBuilder()
    .setColor("Orange")
    .setTitle(`Ban #${info.banId}`)
    .addFields(
      { name: "Reason", value: info.reason, inline: false },
      { name: "Banned At", value: info.bannedAt, inline: true },
      { name: "License", value: info.license, inline: true },
      { name: "Discord ID", value: info.discordId ?? "N/A", inline: true },
    );
  return await interaction.reply({ embeds: [embed] });
}
