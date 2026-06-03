# WX Anti-Cheat Discord Bot

A Discord bot that bridges to a **FiveM anticheat resource**, allowing server moderators to manage bans directly from Discord — no need to be in-game or use the server console.

<img width="609" height="998" alt="image" src="https://github.com/user-attachments/assets/1a5a445c-33f9-4466-a6db-fbaead012361" />


## Features

| Command | Description | Permission |
|---|---|---|
| `/ban <playerId> [reason]` | Ban a player by their in-game server ID | `BanMembers` |
| `/unban <banId>` | Remove a ban by its ID | `BanMembers` |
| `/banlist` | Show total active bans on the server | `BanMembers` |
| `/checkban <banId>` | Look up full details of a specific ban | `BanMembers` |

All commands reply with colour-coded embeds (green = success, red = error, yellow = not found, orange = details).

## Tech Stack

- **Runtime:** Node.js 18+ (native `fetch`)
- **Language:** TypeScript 5.3
- **Discord Framework:** discord.js 14
- **Runner:** ts-node (10.9)

## Prerequisites

- Node.js **18** or newer
- npm **or** bun
- A [Discord application](https://discord.com/developers/applications) with a bot token
- A FiveM server with [WX AntiCheat](https://ac.wx0.dev)

## Installation

```sh
git clone https://github.com/nwvh/discord_bot/
cd discord_bot
npm install
npm run start
```

## Configuration

Copy the environment template and fill in your values:

```sh
cp .env.example .env
```

| Variable | Description | Example |
|---|---|---|
| `BOT_TOKEN` | Discord bot token from the Developer Portal | `MTIwNzcw...` |
| `GUILD_ID` | Discord server (guild) ID where the bot runs | `1124446695841865789` |
| `CLIENT_ID` | Discord application client ID | `1207701220920262686` |
| `SERVER_URL` | Base URL of the FiveM server | `http://localhost:30120` |
| `RESOURCE_NAME` | Name of the anticheat resource on the FiveM server | `wx_anticheat` |
| `ANTICHEAT_SECRET` | Shared secret used to authenticate API requests | (see below) |

### Generating the Anticheat Secret

The `ANTICHEAT_SECRET` must be a unique, random value that is shared between the bot and your FiveM server. Without a matching secret, the anticheat resource will reject the bot's requests.

1. Generate a strong random secret (64+ characters):
   ```sh
   node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"
   ```
   Or use an online generator like [randomkeygen.com](https://randomkeygen.com/secret-key).

2. Copy the generated value into your `.env` file:
   ```env
   ANTICHEAT_SECRET="your-generated-secret-here"
   ```

3. Add the **exact same value** to your FiveM server's `server.cfg`:
   ```cfg
   set wxac_bot_secret "your-generated-secret-here"
   ```

   > **Important:** The secret in `.env` and the `set wxac_bot_secret` convar in `server.cfg` must match exactly, or the bot's requests will be rejected.

## Usage

```sh
npm start
```

The bot will:
1. Register all slash commands with your Discord server
2. Connect to Discord's Gateway
3. Log a startup banner and set its presence to `ac.wx0.dev`

## Project Structure

```
├── src/
│   ├── Bot.ts                 # Entry point — client init, login, interaction handler
│   ├── deployCommands.ts      # Registers slash commands with Discord
│   ├── commands/
│   │   ├── index.ts           # Command registry
│   │   ├── ban.ts             # /ban command
│   │   ├── unban.ts           # /unban command
│   │   ├── banlist.ts         # /banlist command
│   │   └── checkban.ts        # /checkban command
│   └── listeners/
│       ├── ready.ts           # Client ready event (banner, presence)
│       └── onJoin.ts          # Guild member join (future use)
├── .env.example               # Environment variable template
├── package.json
└── tsconfig.json
```

## API Endpoints (FiveM-side)

The bot calls these endpoints on the FiveM server exposed by WX AntiCheat:

| Bot Command | Method | Endpoint | Request Body |
|---|---|---|---|
| `/ban` | `POST` | `/{resource}/ban` | `{ playerId, reason }` |
| `/unban` | `POST` | `/{resource}/unban` | `{ banId }` |
| `/banlist` | `GET` | `/{resource}/banlist` | — |
| `/checkban` | `POST` | `/{resource}/checkBan` | `{ banId }` |

All requests carry an `Authorization: Bearer <ANTICHEAT_SECRET>` header.

## License

GNU General Public License v3.0 — see [LICENSE](LICENSE).
