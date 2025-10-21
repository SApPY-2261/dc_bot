/**
 * @file Stop Command
 * @author OBNinjaa
 * @since 1.0.0
 */

const bot = require(`../../index`);
const { prefix, successColor, errorColor, infoColor } = require("./../../config.json");
const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "stop",
  description: "Stop the bot's current activity (mining, attacking, etc).",
  aliases: ["halt", "cancel"],
  usage: "",
  cooldown: 3,
  args: false,
  category: "automation",

  /**
   * @description Executes when the command is called by command handler.
   * @author OBNinjaa
   * @param {Object} message The Message Object of the command.
   * @param {String[]} args The Message Content of the received message seperated by spaces (' ') in an array, this excludes prefix and command/alias itself.
   */

  async execute(message, args) {
    const mineCommand = require('./mine.js');
    let activitiesStopped = [];
    
    if (mineCommand.miningState && mineCommand.miningState.active) {
      mineCommand.miningState.active = false;
      activitiesStopped.push("mining");
    }
    
    if (bot.pathfinder && bot.pathfinder.isMoving()) {
      bot.pathfinder.setGoal(null);
      activitiesStopped.push("pathfinding");
    }
    
    if (bot.pvp && bot.pvp.target) {
      bot.pvp.stop();
      activitiesStopped.push("combat");
    }

    const stopEmbed = new EmbedBuilder();
    stopEmbed.setColor(successColor);
    stopEmbed.setTitle("🛑 **Bot Stopped**");
    
    if (activitiesStopped.length > 0) {
      stopEmbed.setDescription(`**${bot.username}** has stopped: **${activitiesStopped.join(', ')}**`);
    } else {
      stopEmbed.setDescription(`**${bot.username}** is not currently doing anything.`);
    }

    // also stop following if follow command is active
    try {
      const followCommand = require('./follow.js');
      if (followCommand.followingState && followCommand.followingState.active) {
        followCommand.followingState.active = false;
        if (followCommand.followingState._onPlayerLeft) {
          bot.removeListener('playerLeft', followCommand.followingState._onPlayerLeft);
          delete followCommand.followingState._onPlayerLeft;
        }
        if (followCommand.followingState._checkInterval) {
          clearInterval(followCommand.followingState._checkInterval);
          delete followCommand.followingState._checkInterval;
        }
        // ensure pathfinder goal cleared
        try { bot.pathfinder.setGoal(null); } catch (e) {}
        activitiesStopped.push('following');
      }
    } catch (e) {
      // ignore if follow command not present
    }
    
    return message.channel.send({ embeds: [stopEmbed] });
  },
};
