console.clear();
console.log('[startup] index.js beginning startup');

// Load environment variables from .env
try {
  require("dotenv").config();
  console.log('[startup] loaded .env');
} catch (e) {
  console.warn('[startup] dotenv failed to load (continuing):', e && e.message ? e.message : e);
}

let keep_alive;
try {
  keep_alive = require("./keep_alive.js");
  console.log('[startup] keep_alive module loaded');
} catch (e) {
  console.warn('[startup] keep_alive failed to load (continuing):', e && e.message ? e.message : e);
}
const mineflayer = require("mineflayer");
const colors = require("colors");
const path = require("path");
const fs = require("fs");


const { Client, Collection, GatewayIntentBits } = require("discord.js");
const { REST } = require("@discordjs/rest");
const { Routes } = require("discord-api-types/v9");

if (
  Number(process.version.slice(1).split(".")[0]) < 10 &&
  Number(process.version.slice(1).split(".")[0]) < 4
) {
  throw new Error(
    "You must be using node version 10.4.0 or higher to use this bot.",
  );
}

const config = require("./config.json");
const { host, port, version, auth, username, password } = config;
// Accept either TOKEN (preferred) or token (legacy)
const token = process.env.TOKEN || process.env.token;

function ScriptsLoad(bot) {
  const EVENTS_DIR = path.join(__dirname, "/events/mineflayer");

  const pluginFiles = fs.readdirSync(EVENTS_DIR).filter((x) => x.endsWith(".js"));
  const plugins = [];
  for (const pluginName of pluginFiles) {
    console.log(
      `[${new Date().toLocaleTimeString().gray}] ${`Loading mineflayer plugin: ${pluginName}`.yellow}`,
    );
    try {
      const plugin = require(path.join(EVENTS_DIR, pluginName));
      plugins.push({ name: pluginName, plugin });
    } catch (err) {
      console.error(`Failed to load plugin ${pluginName}:`, err && err.stack ? err.stack : err);
    }
  }

  bot.on("physicsTick", () => {
    // skip physics handling until plugins are loaded
    if (!bot.pluginsReady) return;
    try {
      // defensive checks: pvp or pathfinder plugin may not be loaded yet or available
      if (bot.pvp && bot.pvp.target) return;
      if (bot.pathfinder && typeof bot.pathfinder.isMoving === "function" && bot.pathfinder.isMoving()) return;
      const filter = (e) => e.type === "player" && e.position.distanceTo(bot.entity.position) < 5;
      const entity = bot.nearestEntity(filter);
      if (entity) bot.lookAt(entity.position.offset(0, entity.height, 0));
    } catch (err) {
      // log and ignore transient errors during physics ticks
      console.warn("physicsTick handler error:", err && err.message ? err.message : err);
    }
  });

  // load plugin functions into the bot
  bot.loadPlugins(plugins.map((p) => p.plugin));

  // mark plugins as ready and log summary
  bot.pluginsReady = true;
  console.log(
    `[${new Date().toLocaleTimeString().gray}] ${`Loaded ${plugins.length} events: ${plugins
      .map((p) => p.name)
      .join(", ")}`.green}`,
  );
}

function initialize() {
  let bot = mineflayer.createBot({
    host: host,
    version: version,
    port: port || null,
    auth: auth,
    username: username,
    password: password || null,
    hideErrors: true,
    physicsEnabled: true,
    viewDistance: "far",
  });

  module.exports = bot;
  try {
    ScriptsLoad(bot);
  } catch (err) {
    console.error('[startup] ScriptsLoad error:', err && err.stack ? err.stack : err);
  }

  bot.on("end", (reason) => {
    console.log(
      `[${new Date().toLocaleTimeString().gray}] ${`Disconnected`.red}`,
      colors.yellow(`Attempting to reconnect in 10 seconds ${reason}`),
    );
    setTimeout(() => initialize(), 10000);
  });
  bot.on("kicked", (reason) => {
    console.log(reason);
  });
  bot.on("error", (err) => console.log(err));
}

console.log('[startup] starting mineflayer initialize');
try {
  initialize();
  console.log('[startup] mineflayer initialize returned');
} catch (e) {
  console.error('[startup] initialize threw:', e && e.stack ? e.stack : e);
}

console.log('[startup] creating Discord client');
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

/**
 * @description All event files of the event handler.
 * @type {String[]}
 */

const eventFiles = fs
  .readdirSync(path.join(__dirname, "events", "discord"))
  .filter((file) => file.endsWith(".js"));

for (const file of eventFiles) {
  const event = require(path.join(__dirname, "events", "discord", file));
  if (event.once) {
    client.once(event.name, (...args) => event.execute(...args, client));
  } else {
    client.on(
      event.name,
      async (...args) => await event.execute(...args, client),
    );
  }
}
client.commands = new Collection();
client.slashCommands = new Collection();
client.buttonCommands = new Collection();
client.selectCommands = new Collection();
client.contextCommands = new Collection();
client.cooldowns = new Collection();
client.triggers = new Collection();

/**
 * @type {String[]}
 * @description All command categories aka folders.
 */

const commandFolders = fs.readdirSync(path.join(__dirname, "commands"));

for (const folder of commandFolders) {
  const commandFiles = fs
    .readdirSync(path.join(__dirname, "commands", folder))
    .filter((file) => file.endsWith(".js"));
  for (const file of commandFiles) {
    const command = require(path.join(__dirname, "commands", folder, file));
    client.commands.set(command.name, command);
  }
}

// Validate token before attempting login to surface clearer errors
if (!token || typeof token !== "string" || token.trim().length === 0 || token.includes("YOUR_DISCORD_BOT_TOKEN_HERE")) {
  console.error("Discord token is missing or invalid. Please set TOKEN in your .env (no quotes) or in the environment.");
  // don't hard exit here; just warn and continue so other features can run
} else {
  (async () => {
    try {
      await client.login(token);
      console.log('[startup] Discord client logged in');
    } catch (err) {
      console.error("Failed to login to Discord:", err && err.stack ? err.stack : err);
    }
  })();
}

module.exports = client;
