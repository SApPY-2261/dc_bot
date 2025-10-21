/**
 * @file Mine command
 * @author OBNinjaa
 * @since 1.0.0
 */

const bot = require(`../../index`);
const { prefix, successColor, errorColor, infoColor } = require("./../../config.json");
const { EmbedBuilder } = require("discord.js");
const { pathfinder } = require("mineflayer-pathfinder");
const collectBlock = require('mineflayer-collectblock').plugin;

bot.loadPlugin(pathfinder);
bot.loadPlugin(collectBlock);

const miningState = {
  active: false
};

module.exports = {
  name: "mine",
  description: "Make the bot mine blocks for you.",
  aliases: ["collect", "gather"],
  usage: "<block_name> [count]",
  cooldown: 5,
  args: true,
  category: "automation",
  miningState: miningState,

  /**
   * @description Executes when the command is called by command handler.
   * @author OBNinjaa
   * @param {Object} message The Message Object of the command.
   * @param {String[]} args The Message Content of the received message seperated by spaces (' ') in an array, this excludes prefix and command/alias itself.
   */

  async execute(message, args) {
    const blockName = args[0].toLowerCase();
    const count = args[1] ? parseInt(args[1]) : null;

    if (count !== null && (isNaN(count) || count < 1)) {
      const errorEmbed = new EmbedBuilder();
      errorEmbed.setColor(errorColor);
      errorEmbed.setTitle(`**Invalid Count**`);
      errorEmbed.addFields({ name: "Error", value: "Please provide a valid number greater than 0." });
      return message.channel.send({ embeds: [errorEmbed] });
    }

    const mcData = require('minecraft-data')(bot.version);
    const blockType = mcData.blocksByName[blockName];

    if (!blockType) {
      const errorEmbed = new EmbedBuilder();
      errorEmbed.setColor(errorColor);
      errorEmbed.setTitle(`**Invalid Block Type**`);
      errorEmbed.addFields({ 
        name: "Block not found!", 
        value: `**${blockName}** is not a valid block name.\nExample: \`${prefix}mine diamond_ore 5\`` 
      });
      return message.channel.send({ embeds: [errorEmbed] });
    }

    miningState.active = true;
    
    const startEmbed = new EmbedBuilder();
    startEmbed.setColor(infoColor);
    startEmbed.setTitle("⛏️ **Mining Started!**");
    startEmbed.addFields(
      { name: "Block Type", value: `**${blockName}**`, inline: true },
      { name: "Target", value: count ? `**${count}** blocks` : "**Continuous**", inline: true }
    );
    startEmbed.setDescription(`**${bot.username}** is now mining **${blockName}**...\nUse \`${prefix}stop\` to stop mining.`);
    
    await message.channel.send({ embeds: [startEmbed] });

    let minedCount = 0;

    while (miningState.active) {
      const block = bot.findBlock({
        matching: blockType.id,
        maxDistance: 64
      });

      if (block) {
        try {
          await bot.collectBlock.collect(block);
          minedCount++;
          
          if (count && minedCount >= count) {
            miningState.active = false;
            const successEmbed = new EmbedBuilder();
            successEmbed.setColor(successColor);
            successEmbed.setTitle("✅ **Mining Complete!**");
            successEmbed.addFields({
              name: "Success",
              value: `Successfully mined **${minedCount}** **${blockName}** block(s)!`
            });
            return message.channel.send({ embeds: [successEmbed] });
          }
        } catch (err) {
          console.error('Mining error:', err.message);
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      } else {
        miningState.active = false;
        const noBlockEmbed = new EmbedBuilder();
        noBlockEmbed.setColor(infoColor);
        noBlockEmbed.setTitle("⛏️ **Mining Stopped**");
        noBlockEmbed.addFields({
          name: "No blocks found",
          value: `No **${blockName}** found nearby. Mined **${minedCount}** block(s) total.`
        });
        return message.channel.send({ embeds: [noBlockEmbed] });
      }

      await new Promise(resolve => setTimeout(resolve, 500));
    }

    if (!miningState.active && minedCount > 0) {
      const stoppedEmbed = new EmbedBuilder();
      stoppedEmbed.setColor(infoColor);
      stoppedEmbed.setTitle("⛏️ **Mining Stopped**");
      stoppedEmbed.addFields({
        name: "Stopped",
        value: `Mining stopped. Mined **${minedCount}** **${blockName}** block(s).`
      });
      return message.channel.send({ embeds: [stoppedEmbed] });
    }
  },
};

