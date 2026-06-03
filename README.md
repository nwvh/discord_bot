# WX Anti-Cheat Discord Bot

A Discord bot that bridges to a **FiveM anticheat resource**, allowing server moderators to manage bans directly from Discord — no need to be in-game or use the server console.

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
- A FiveM server running the `wx_anticheat` resource (or a compatible anticheat exposing the same HTTP endpoints)

## Installation

```sh
git clone https://github.com/nwvh/wx_blacklistbot/
cd wx_blacklistbot
npm install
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
| `ANTICHEAT_SECRET` | Shared secret used to authenticate API requests | (generate via [cryp.to](https://cryp.to/)) |

## Usage

```sh
npm start
```

The bot will:
1. Register all slash commands with your Discord server
2. Connect to Discord's Gateway
3. Log a startup banner and set its presence to `ac.wx0.dev`

For production, consider using a process manager:

```sh
npm install -g pm2
pm2 start --name wx-bot "npm start"
pm2 save
```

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

The bot expects these endpoints on the FiveM server:

| Bot Command | Method | Endpoint | Request Body |
|---|---|---|---|
| `/ban` | `POST` | `/{resource}/ban` | `{ playerId, reason }` |
| `/unban` | `POST` | `/{resource}/unban` | `{ banId }` |
| `/banlist` | `GET` | `/{resource}/banlist` | — |
| `/checkban` | `POST` | `/{resource}/checkBan` | `{ banId }` |

All requests carry an `Authorization: Bearer <ANTICHEAT_SECRET>` header.

## TODO

- [ ] Blacklist check on guild member join (see `src/listeners/onJoin.ts`)
- [ ] Full localization support
- [ ] Code cleanup & error-logging improvements

## License

ISC
