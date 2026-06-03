import { type Client } from "discord.js";

export default (client: Client): void => {
  client.on("guildMemberAdd", (member) => {
    console.log("Member joined:", member.user.tag);
  });
};
