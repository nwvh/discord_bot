import "dotenv/config";
import { Client } from "discord.js";
import ready from "./listeners/ready";
import { deployCommands } from "./deployCommands";
import * as commands from "./commands";

const client = new Client({
  intents: ["Guilds", "GuildMembers"],
});
ready(client);
deployCommands({ guildId: process.env.GUILD_ID || "" });

client.on("interactionCreate", async (interaction) => {
  if (!interaction.isChatInputCommand()) {
    return;
  }

  const { commandName } = interaction;
  if (commands.commands[commandName as keyof typeof commands.commands]) {
    commands.commands[commandName as keyof typeof commands.commands].execute(
      interaction,
    );
  }
});
client.login(process.env.BOT_TOKEN);
