/**
 * @file Goto command
 * @author OBNinjaa
 * @since 1.0.0
 */

const bot = require(`../../index`);
const { prefix, successColor, errorColor, infoColor } = require("./../../config.json");
const { EmbedBuilder } = require("discord.js");

const { pathfinder, Movements } = require("mineflayer-pathfinder");
const { GoalBlock, GoalFollow, GoalNear } = require("mineflayer-pathfinder").goals;

bot.loadPlugin(pathfinder);

module.exports = {
  name: "goto",
  description: "This commands allows you to move the bot to a different location.",
  aliases: ["path", "move"],
  usage: "-150 50 -2400",
  cooldown: 5,
  args: true,
  category: "automation",

  /**
   * @description Executes when the command is called by command handler.
   * @author OBNinjaa
   * @param {Object} message The Message Object of the command.
   * @param {String[]} args The Message Content of the received message seperated by spaces (' ') in an array, this excludes prefix and command/alias itself.
   */

  async execute(message, args) {
    // If the user provided 3 numeric arguments, treat as coordinates.
    const maybeCoords = args;
    const isCoords = maybeCoords.length === 3 && maybeCoords.every((v) => !isNaN(Number(v)));

    let pathEmbed = new EmbedBuilder();
    pathEmbed.setColor(successColor);

    const mcData = require("minecraft-data")(bot.version);
    const defaultMove = new Movements(bot, mcData);
    defaultMove.canDig = true;
    defaultMove.allowFreeMotion = true;
    defaultMove.scafoldingBlocks.push(mcData.itemsByName["dirt"].id);
    bot.pathfinder.setMovements(defaultMove);

    if (!isCoords) {
      // treat as player username -> one-off goto near the player's current position
      const username = args.join(" ").trim();
      // try direct lookup or case-insensitive search
      let player = bot.players[username] || Object.values(bot.players).find((p) => p && p.username && p.username.toLowerCase() === username.toLowerCase());
      if (!player || !player.entity) {
        return message.reply(`Player **${username}** not found or not loaded on the server.`);
      }

      const radius = 2; // stop when within 2 blocks
      const adjustIntervalMs = 2000; // check every 2s and adjust if player moved
      const maxDurationMs = 60000; // default give-up after 60s

      pathEmbed.setTitle("Pathfinding: Going to Player");
      pathEmbed.setDescription(`**${bot.username}** is moving to **${player.username}**'s current location (stops within ${radius} blocks). Will adjust if player moves.`);
      await message.channel.send({ embeds: [pathEmbed] });

      let startTime = Date.now();
      let lastPos = player.entity.position.clone();

      // set initial goal
      try {
        bot.pathfinder.setGoal(new GoalNear(Math.floor(lastPos.x), Math.floor(lastPos.y), Math.floor(lastPos.z), radius));
      } catch (err) {
        console.error("Failed to set GoalNear:", err);
        return message.channel.send(`Failed to path to player ${player.username}: ${err.message}`);
      }

      // interval to adjust goal if player moves
      const adjustInterval = setInterval(() => {
        try {
          // give up if exceeded duration
          if (Date.now() - startTime > maxDurationMs) {
            clearInterval(adjustInterval);
            try { bot.pathfinder.setGoal(null); } catch (e) {}
            return message.channel.send(`${bot.username} stopped trying to reach ${player.username} (timed out after ${Math.round(maxDurationMs/1000)}s). You can use \`${prefix}follow ${player.username}\` to continuously follow.`);
          }

          const p = player.entity;
          if (!p) {
            // player entity not available anymore
            clearInterval(adjustInterval);
            try { bot.pathfinder.setGoal(null); } catch (e) {}
            return message.channel.send(`Lost track of player **${player.username}** while pathing. Try again when they're nearby.`);
          }

          const moved = p.position.distanceTo(lastPos) > 0.9; // ~1 block
          if (moved) {
            lastPos = p.position.clone();
            try {
              bot.pathfinder.setGoal(new GoalNear(Math.floor(lastPos.x), Math.floor(lastPos.y), Math.floor(lastPos.z), radius));
            } catch (e) {
              console.warn("Failed to update GoalNear while adjusting:", e && e.message ? e.message : e);
            }
          }
        } catch (ex) {
          console.error("Error in dynamic goto adjustInterval:", ex);
        }
      }, adjustIntervalMs);

      // when goal reached, send confirmation and clear interval/goal
      const onReached = () => {
        clearInterval(adjustInterval);
        let successEmbed = new EmbedBuilder();
        successEmbed.setColor(successColor);
        successEmbed.setTitle("Arrived near player");
        successEmbed.setDescription(`**${bot.username}** has reached near **${player.username}**.`);
        message.channel.send({ embeds: [successEmbed] });
        try { bot.pathfinder.setGoal(null); } catch (e) {}
      };

      bot.once("goal_reached", onReached);

      // ensure cleanup if player leaves before arrive
      const onPlayerLeft = (usernameLeft) => {
        if (usernameLeft === player.username) {
          clearInterval(adjustInterval);
          bot.removeListener('goal_reached', onReached);
          try { bot.pathfinder.setGoal(null); } catch (e) {}
          return message.channel.send(`Player **${player.username}** left the server/world while ${bot.username} was en route. Try again when they're back.`);
        }
      };

      bot.on('playerLeft', onPlayerLeft);

      // cleanup after done or timeout — ensure we remove the playerLeft listener when done
      const cleanup = () => {
        clearInterval(adjustInterval);
        bot.removeListener('playerLeft', onPlayerLeft);
        bot.removeListener('goal_reached', onReached);
      };

      // attach cleanup to both the reached and timeout messages above via wrappers
      // (we've already clearedInterval where appropriate). Also set a safety timeout to auto-clean.
      setTimeout(() => {
        cleanup();
      }, maxDurationMs + 2000);

      return;
    }

    // Coordinates mode
    const myPath = maybeCoords.map((v) => Number(v));
    pathEmbed.setTitle("Pathfinding Started!");
    pathEmbed
      .setDescription(`**${bot.username}** is now moving to the location that you specified.\nYou can use \`${prefix}location\` to check the current path.`)
      .addFields({ name: `Path currently set:`, value: `\n**X:** ${myPath[0]} \n**Y:** ${myPath[1]} \n**Z:** ${myPath[2]}` });

    try {
      bot.pathfinder.setGoal(new GoalBlock(myPath[0], myPath[1], myPath[2]));
    } catch (err) {
      console.error("Failed to set goal:", err);
      return message.channel.send(`Failed to set path: ${err.message}`);
    }

    await message.channel.send({ embeds: [pathEmbed] });

    // Use once to avoid stacking multiple listeners
    bot.once("goal_reached", () => {
      let successEmbed = new EmbedBuilder();
      successEmbed.setColor(successColor);
      successEmbed.setTitle("Pathfinding Completed!");
      successEmbed.setDescription(`**${bot.username}** has reached the location that you specified.\nYou can use \`${prefix}location\` to check if the location the bot is at is correct.`);
      return message.channel.send({ embeds: [successEmbed] });
    });
  },
};
