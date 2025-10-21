# Mineflayer Discord Bot

## Overview

This project is a Discord bot that controls a Minecraft bot using the Mineflayer library. It enables users to control a Minecraft bot through Discord commands, bridging communication between Discord and Minecraft servers. The bot can perform various tasks including movement, combat, mining, teleportation, and relaying messages between Discord and Minecraft.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Bot Architecture
The application uses a dual-bot architecture:
- **Minecraft Bot**: Built with Mineflayer library to connect to Minecraft servers and perform in-game actions
- **Discord Bot**: Built with Discord.js v14 to handle Discord commands and interactions

The system uses an event-driven architecture where both bots communicate through shared state and event handlers.

### Command System
Commands are organized in a modular structure with categories:
- **Automation**: Commands for bot automation (attack, goto, mine)
- **Information**: Status and help commands (help, status, uptime, location)
- **Miscellaneous**: Utility commands (bridge/send messages, teleport)

Each command module exports a standardized structure with:
- Name, description, aliases
- Usage instructions and cooldown
- Execute function that receives message and arguments

### Event Handling
The bot implements separate event handlers for Discord and Minecraft:

**Discord Events**:
- `messageCreate`: Handles command parsing and execution with prefix-based command detection
- `onReady`: Initializes bot status and sets activity rotation

**Minecraft Events**:
- `acceptTeleport`: Auto-accepts teleport requests from whitelisted users
- `autoEat`: Automatically consumes food when hunger is low
- `deathEvent`: Detects and reports player deaths
- `messageEvent`: Relays Minecraft chat to Discord via webhooks
- `spawnEvent`: Handles bot spawn and player join events
- `errorEvent`: Manages connection errors and recovery

### Plugin System
Mineflayer plugins extend bot functionality:
- **pathfinder**: Navigation and movement
- **armor-manager**: Automatic armor management
- **pvp**: Combat capabilities
- **collectblock**: Block collection and mining

Plugins are dynamically loaded at runtime through `bot.loadPlugin()` calls.

### Message Bridging
The system implements bidirectional message bridging:
- Minecraft → Discord: Uses Discord webhooks to send chat messages and events
- Discord → Minecraft: Commands relay messages through `bot.chat()`

### Configuration Management
Configuration uses a hybrid approach:
- `config.json`: Stores server connection details, bot settings, and embed colors
- Environment variables: Stores sensitive data (Discord token, webhook URLs, channel IDs)

### Authentication & Authorization
- Minecraft authentication supports both online and offline (cracked) modes via `auth` config
- Discord command execution checks for bot status and guild membership
- Teleport whitelist restricts auto-accept to specified owners

### State Management
Bot state is maintained through:
- Shared bot instance exported from `index.js`
- Command cooldown tracking via Discord.js Collections
- In-memory tracking of bot status (health, food, XP)

### Auto-Features
- **Auto-eat**: Monitors food level and automatically consumes food from inventory when below threshold
- **Auto-equip**: Automatically equips swords and shields when picked up
- **Auto-accept teleports**: Accepts teleport requests from whitelisted users
- **Entity tracking**: Bot looks at nearby players when idle

## External Dependencies

### Core Libraries
- **mineflayer** (v4.33.0): Minecraft bot framework for connecting to and controlling Minecraft clients
- **discord.js** (v14.23.2): Discord API wrapper for bot functionality
- **@discordjs/rest** (v2.6.0): REST API client for Discord interactions

### Mineflayer Plugins
- **mineflayer-pathfinder** (v2.4.5): Advanced pathfinding and navigation
- **mineflayer-pvp** (v1.3.2): Player vs Player combat capabilities
- **mineflayer-armor-manager** (v2.0.1): Automatic armor equipping and management
- **mineflayer-collectblock** (v1.6.0): Block mining and collection

### Utilities
- **colors** (v1.4.0): Console output colorization
- **request** (v2.88.2): HTTP client for webhook requests
- **minecraft-data**: Minecraft game data for block/item information

### APIs & Services
- **Discord Webhooks**: Used for sending Minecraft chat and events to Discord channels (configured via environment variables `messagehook` and `eventshook`)
- **Crafatar API**: Provides Minecraft player head renders for embeds (`https://crafatar.com` and `https://mc-heads.net`)
- **Minecraft Servers**: Connects to any Minecraft server (configured in `config.json`)

### Environment Variables
- `token`: Discord bot token
- `messagehook`: Discord webhook URL for Minecraft chat messages
- `eventshook`: Discord webhook URL for Minecraft events (deaths, joins)
- `Deadpool_cmd`: Discord channel ID for bot ready messages