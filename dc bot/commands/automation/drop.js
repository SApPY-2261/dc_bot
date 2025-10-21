const bot = require(`../../index`);
const {
  prefix,
  successColor,
  errorColor,
  infoColor,
} = require("./../../config.json");
const { EmbedBuilder } = require("discord.js");
const { pathfinder } = require("mineflayer-pathfinder");
const collectBlock = require("mineflayer-collectblock").plugin;

bot.loadPlugin(pathfinder);
bot.loadPlugin(collectBlock);

const droppingState = {
  active: false,
};

module.exports = {
  name: "drop",
  description: "Make the bot drop items for you.",
  aliases: ["throw", "discard"],
  usage: "<item_name> [count]",
  cooldown: 5,
  args: true,
  category: "automation",
  droppingState: droppingState,

  async execute(message, args) {
    const itemName = args[0].toLowerCase();
    const targetCount = args[1] ? parseInt(args[1], 10) : null;
    const mcData = require("minecraft-data")(bot.version);

    // allow item id or name
    const itemType = mcData.itemsByName[itemName] || mcData.items[parseInt(itemName, 10)];

    if (!itemType) {
      const errorEmbed = new EmbedBuilder();
      errorEmbed.setColor(errorColor);
      errorEmbed.setTitle(`**Invalid Item Type**`);
      errorEmbed.addFields({
        name: "Item not found!",
        value: `**${itemName}** is not a valid item name or id.\nExample: \`${prefix}drop diamond 5\``,
      });
      return message.channel.send({ embeds: [errorEmbed] });
    }

    // collect all stacks matching the item
    let stacks = bot.inventory.items().filter((it) => it.type === itemType.id);
    if (stacks.length === 0) {
      return message.channel.send(`**${bot.username}** has no **${itemName}** to drop!`);
    }

    droppingState.active = true;
    const startEmbed = new EmbedBuilder();
    startEmbed.setColor(infoColor);
    startEmbed.setTitle("**Dropping Started!**");
    startEmbed.addFields(
      { name: "Item Type", value: `**${itemType.displayName || itemName}**`, inline: true },
      {
        name: "Target",
        value: targetCount ? `**${targetCount}** items` : "**All matching items**",
        inline: true,
      },
    );
    startEmbed.setDescription(`**${bot.username}** is now dropping **${itemName}**... Use \`${prefix}stop\` to stop dropping.`);
    await message.channel.send({ embeds: [startEmbed] });

    let remainingToDrop = targetCount || stacks.reduce((s, it) => s + it.count, 0);
    let droppedCount = 0;

    for (const stack of stacks) {
      if (!droppingState.active) break;
      if (remainingToDrop <= 0) break;

      const shouldDrop = targetCount ? Math.min(stack.count, remainingToDrop) : stack.count;
      try {
        if (shouldDrop >= stack.count) {
          // toss whole stack
          await bot.tossStack(stack);
          droppedCount += stack.count;
          remainingToDrop -= stack.count;
        } else {
          // toss partial
          await bot.toss(stack.type, null, shouldDrop);
          droppedCount += shouldDrop;
          remainingToDrop -= shouldDrop;
        }
      } catch (err) {
        console.error("Error while tossing items:", err);
        droppingState.active = false;
        return message.channel.send(`Failed to drop items: ${err.message}`);
      }
    }

    droppingState.active = false;
    const successEmbed = new EmbedBuilder();
    successEmbed.setColor(successColor);
    successEmbed.setTitle("**Dropping Complete!**");
    successEmbed.addFields({ name: "Success", value: `Successfully dropped **${droppedCount}** **${itemName}** item(s)!` });
    return message.channel.send({ embeds: [successEmbed] });
  },
};
