const bot = require(`../../index`);
const { prefix, successColor, errorColor, infoColor } = require("./../../config.json");
const { EmbedBuilder } = require("discord.js");

const { pathfinder, Movements } = require("mineflayer-pathfinder");
const { GoalFollow } = require("mineflayer-pathfinder").goals;

bot.loadPlugin(pathfinder);

const followingState = { active: false };

module.exports = {
  name: "follow",
  description: "Follow a player until stopped.",
  aliases: ["track"],
  usage: "<player> [distance]",
  cooldown: 5,
  args: true,
  category: "automation",
  followingState,

  async execute(message, args) {
    const username = args[0];
  const distance = args[1] ? Math.max(1, parseInt(args[1], 10)) : 2;
  const maxDistance = 200; // max distance in blocks before giving up
  const followTimeoutMs = 5 * 60 * 1000; // 5 minutes default follow timeout

    // find player
    let player = bot.players[username] || Object.values(bot.players).find((p) => p && p.username && p.username.toLowerCase() === username.toLowerCase());
    if (!player || !player.entity) {
      return message.reply(`Player **${username}** not found or not loaded on the server.`);
    }

    const mcData = require("minecraft-data")(bot.version);
    const defaultMove = new Movements(bot, mcData);
    defaultMove.canDig = true;
    defaultMove.allowFreeMotion = true;
    bot.pathfinder.setMovements(defaultMove);

    followingState.active = true;

    const startEmbed = new EmbedBuilder();
    startEmbed.setColor(infoColor);
    startEmbed.setTitle("Following Started");
    startEmbed.setDescription(`**${bot.username}** is now following **${player.username}** at distance **${distance}**. Use \`${prefix}stop\` to stop.`);
    await message.channel.send({ embeds: [startEmbed] });

    try {
      bot.pathfinder.setGoal(new GoalFollow(player.entity, distance), true);
    } catch (err) {
      followingState.active = false;
      console.error("Failed to set follow goal:", err);
      return message.channel.send(`Failed to start following ${player.username}: ${err.message}`);
    }

    // when the player logs out or is no longer tracked, stop following
    const onPlayerLeft = (usernameLeft) => {
      if (!followingState.active) return;
      if (usernameLeft === player.username) {
        followingState.active = false;
        try { bot.pathfinder.setGoal(null); } catch (e) {}
        message.channel.send(`${bot.username} stopped following ${player.username} (player left).`);
      }
    };

    bot.on('playerLeft', onPlayerLeft);

    // periodically check distance and timeout
    const followStart = Date.now();
    const checkInterval = setInterval(() => {
      try {
        if (!followingState.active) {
          clearInterval(checkInterval);
          return;
        }

        const p = player.entity;
        if (!p) {
          // player unloaded or out of range
          followingState.active = false;
          clearInterval(checkInterval);
          try { bot.pathfinder.setGoal(null); } catch (e) {}
          message.channel.send(`${bot.username} lost track of **${player.username}**. Try again when they're nearby.`);
          return;
        }

        const dist = bot.entity.position.distanceTo(p.position);
        if (dist > maxDistance) {
          followingState.active = false;
          clearInterval(checkInterval);
          try { bot.pathfinder.setGoal(null); } catch (e) {}
          message.channel.send(`${bot.username} stopped following ${player.username} — target moved too far (>${maxDistance} blocks). Use \`${prefix}follow ${player.username}\` to retry closer to them.`);
          return;
        }

        if (Date.now() - followStart > followTimeoutMs) {
          followingState.active = false;
          clearInterval(checkInterval);
          try { bot.pathfinder.setGoal(null); } catch (e) {}
          message.channel.send(`${bot.username} stopped following ${player.username} — timed out after ${Math.round(followTimeoutMs/60000)} minutes.`);
          return;
        }
      } catch (err) {
        console.error("Error in follow checkInterval:", err);
      }
    }, 3000);

    // store listener reference and interval so stop can remove them
    followingState._onPlayerLeft = onPlayerLeft;
    followingState._checkInterval = checkInterval;

    return;
  },
};
