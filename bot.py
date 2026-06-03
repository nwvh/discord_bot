import os

import aiohttp
import discord
from discord import app_commands
from discord.ext import commands
from dotenv import load_dotenv


load_dotenv()

TOKEN = os.getenv("BOT_TOKEN")
GUILD_ID = os.getenv("GUILD_ID")
SERVER_URL = os.getenv("SERVER_URL", "").rstrip("/")
RESOURCE_NAME = os.getenv("RESOURCE_NAME", "").strip("/")
SECRET = os.getenv("ANTICHEAT_SECRET")

if not TOKEN:
    print("BOT_TOKEN chyba v .env")
    raise SystemExit

intents = discord.Intents.default()
intents.guilds = True
intents.members = True

bot = commands.Bot(command_prefix="!", intents=intents)
synced = False


async def call_api(method, action, data=None):
    url = f"{SERVER_URL}/{RESOURCE_NAME}/{action}"
    headers = {"Authorization": f"Bearer {SECRET}"}

    if data is not None:
        headers["Content-Type"] = "application/json"

    try:
        async with aiohttp.ClientSession() as session:
            if method == "GET":
                resp = await session.get(url, headers=headers)
            else:
                resp = await session.post(url, headers=headers, json=data)

            json_data = None
            try:
                json_data = await resp.json(content_type=None)
            except Exception:
                pass

            return resp.status, json_data
    except Exception as e:
        print("API error:", e)
        return 0, None


def make_error(text):
    return discord.Embed(
        title="Error",
        description=text,
        color=discord.Color.red(),
    )


async def reply_error(interaction, text):
    embed = make_error(text)

    if interaction.response.is_done():
        await interaction.followup.send(embed=embed)
    else:
        await interaction.response.send_message(embed=embed)


@bot.event
async def on_ready():
    global synced

    if not synced:
        print("Started refreshing application (/) commands.")

        if GUILD_ID:
            guild = discord.Object(id=int(GUILD_ID))
            bot.tree.copy_global_to(guild=guild)
            await bot.tree.sync(guild=guild)
        else:
            await bot.tree.sync()

        synced = True
        print("Successfully reloaded application (/) commands.")

    await bot.change_presence(
        activity=discord.Game(name="ac.wx0.dev"),
        status=discord.Status.idle,
    )

    print("\033[31mWX Anticheat Discord Bot\033[0m")
    print(f"Logged in as {bot.user}!")


@bot.event
async def on_member_join(member):
    print("Member joined:", member)


@bot.tree.command(
    name="ban",
    description="Ban a player on the server with their server ID",
)
@app_commands.default_permissions(ban_members=True)
@app_commands.guild_only()
@app_commands.describe(
    playerid="Server ID of the player to ban",
    reason="Ban reason (optional)",
)
async def ban(interaction, playerid: int, reason: str = None):
    await interaction.response.defer(thinking=True)

    if reason is None:
        reason = "No reason provided"

    status, _ = await call_api(
        "POST",
        "ban",
        {"playerId": playerid, "reason": reason},
    )

    if status < 200 or status >= 300:
        await interaction.followup.send(
            embed=make_error(
                "Player could not be banned. Make sure the player is online and try again.",
            ),
        )
        return

    embed = discord.Embed(
        title="Player Banned",
        description=f"User with server ID **{playerid}** has been banned.\n**Reason:** {reason}",
        color=discord.Color.green(),
    )
    await interaction.followup.send(embed=embed)


@bot.tree.command(name="unban", description="Unban a player by their ban ID")
@app_commands.default_permissions(ban_members=True)
@app_commands.guild_only()
@app_commands.describe(banid="Ban ID to unban")
async def unban(interaction, banid: str):
    await interaction.response.defer(thinking=True)

    status, _ = await call_api("POST", "unban", {"banId": banid})

    if status < 200 or status >= 300:
        await interaction.followup.send(
            embed=make_error(
                "Player could not be unbanned. Make sure the ban ID is valid and try again.",
            ),
        )
        return

    embed = discord.Embed(
        title="Player Unbanned",
        description=f"Ban **{banid}** has been removed.",
        color=discord.Color.green(),
    )
    await interaction.followup.send(embed=embed)


@bot.tree.command(
    name="banlist",
    description="Show the number of active bans on the server",
)
@app_commands.default_permissions(ban_members=True)
@app_commands.guild_only()
async def banlist(interaction):
    await interaction.response.defer(thinking=True)

    status, data = await call_api("GET", "banlist")

    if status < 200 or status >= 300:
        await interaction.followup.send(
            embed=make_error("Could not retrieve ban list. Try again later."),
        )
        return

    ban_count = "N/A"
    if data:
        ban_count = data.get("banCount", "N/A")

    embed = discord.Embed(
        title="Ban List",
        description=f"There are currently **{ban_count}** active bans on the server.",
        color=discord.Color.blue(),
    )
    await interaction.followup.send(embed=embed)


@bot.tree.command(name="checkban", description="Check details of a ban by ban ID")
@app_commands.default_permissions(ban_members=True)
@app_commands.guild_only()
@app_commands.describe(banid="Ban ID to look up")
async def checkban(interaction, banid: str):
    await interaction.response.defer(thinking=True)

    status, data = await call_api("POST", "checkBan", {"banId": banid})

    if status == 404:
        embed = discord.Embed(
            title="Not Found",
            description=f"No ban found with ID **{banid}**.",
            color=discord.Color.yellow(),
        )
        await interaction.followup.send(embed=embed)
        return

    if status < 200 or status >= 300:
        await interaction.followup.send(
            embed=make_error("Could not retrieve ban info. Try again later."),
        )
        return

    if data is None:
        data = {}

    embed = discord.Embed(
        title=f"Ban #{data.get('banId', banid)}",
        color=discord.Color.orange(),
    )
    embed.add_field(name="Reason", value=str(data.get("reason", "N/A")), inline=False)
    embed.add_field(name="Banned At", value=str(data.get("bannedAt", "N/A")), inline=True)
    embed.add_field(name="License", value=str(data.get("license", "N/A")), inline=True)
    embed.add_field(
        name="Discord ID",
        value=str(data.get("discordId") or "N/A"),
        inline=True,
    )
    await interaction.followup.send(embed=embed)


@bot.tree.error
async def command_error(interaction, error):
    print("Command error:", error)
    await reply_error(interaction, "Unexpected error while running this command.")


bot.run(TOKEN)
