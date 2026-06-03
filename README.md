# WX Anticheat Discord Bot

A Python Discord bot that bridges to a FiveM anticheat resource, allowing server moderators to manage bans directly from Discord.

## Features

| Command | Description | Permission |
|---|---|---|
| `/ban <playerid> [reason]` | Ban a player by their in-game server ID | `Ban Members` |
| `/unban <banid>` | Remove a ban by its ID | `Ban Members` |
| `/banlist` | Show total active bans on the server | `Ban Members` |
| `/checkban <banid>` | Look up full details of a specific ban | `Ban Members` |

All commands reply with color-coded embeds.

## Tech Stack

- Python 3.10+
- discord.py 2.x
- aiohttp
- python-dotenv

## Installation

Windows PowerShell:

```sh
git clone https://github.com/nwvh/discord_bot/
cd discord_bot
py -m venv .venv
.\.venv\Scripts\python -m pip install -r requirements.txt
.\.venv\Scripts\python bot.py
```

Linux/macOS:

```sh
python3 -m venv .venv
./.venv/bin/python -m pip install -r requirements.txt
./.venv/bin/python bot.py
```

## Configuration

Copy the environment template and fill in your values:

```sh
copy .env.example .env
```

On Linux/macOS:

```sh
cp .env.example .env
```

| Variable | Description | Example |
|---|---|---|
| `BOT_TOKEN` | Discord bot token from the Developer Portal | `MTIwNzcw...` |
| `GUILD_ID` | Discord server ID where slash commands should be registered | `1124446695841865789` |
| `CLIENT_ID` | Discord application client ID, kept for compatibility with the original env file | `1207701220920262686` |
| `SERVER_URL` | Base URL of the FiveM server | `http://localhost:30120` |
| `RESOURCE_NAME` | Name of the anticheat resource on the FiveM server | `wx_anticheat` |
| `ANTICHEAT_SECRET` | Shared secret used to authenticate API requests | `your-generated-secret` |

The Python bot uses `BOT_TOKEN`, `GUILD_ID`, `SERVER_URL`, `RESOURCE_NAME`, and `ANTICHEAT_SECRET`. `CLIENT_ID` is left in the env template so existing `.env` files do not need to be reshaped.

## Usage

Windows PowerShell:

```sh
.\.venv\Scripts\python bot.py
```

Linux/macOS:

```sh
./.venv/bin/python bot.py
```

The bot will:

1. Register slash commands in the guild configured by `GUILD_ID`.
2. Connect to Discord.
3. Set its presence to `ac.wx0.dev`.

## API Endpoints

The bot calls these endpoints on the FiveM server exposed by WX Anticheat:

| Bot Command | Method | Endpoint | Request Body |
|---|---|---|---|
| `/ban` | `POST` | `/{resource}/ban` | `{ playerId, reason }` |
| `/unban` | `POST` | `/{resource}/unban` | `{ banId }` |
| `/banlist` | `GET` | `/{resource}/banlist` | - |
| `/checkban` | `POST` | `/{resource}/checkBan` | `{ banId }` |

All requests carry an `Authorization: Bearer <ANTICHEAT_SECRET>` header.

## License

GNU General Public License v3.0 - see [LICENSE](LICENSE).
