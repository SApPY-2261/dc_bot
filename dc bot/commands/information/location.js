/**
 * @file Location command - shows the bot's current position and context
 */

const bot = require("./../../index");
const { prefix, infoColor } = require("./../../config.json");
const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "location",
  description: "Show the bot's current in-game location (coordinates, world).",
  aliases: ["loc", "pos"],
  usage: "",
  cooldown: 3,
  args: false,
  category: "information",

  execute(message, args) {
    if (!bot || !bot.entity) {
      return message.channel.send("The bot is not spawned in the world yet.");
    }

    const pos = bot.entity.position;
    const x = pos.x.toFixed(2);
    const y = pos.y.toFixed(2);
    const z = pos.z.toFixed(2);

    const { sanitizeEmbed } = require("../../utils/safeEmbed");
    const raw = {
      title: `Location for ${bot.username}`,
      description: `Use ${prefix}goto <x> <y> <z> to send the bot somewhere.`,
      color: infoColor,
      fields: [
        { name: "Coordinates", value: `X: **${x}**\nY: **${y}**\nZ: **${z}**`, inline: true },
        { name: "World / Version", value: `Version: **${bot.version || "unknown"}**`, inline: true },
      ],
    };

    if (process.env.URL) {
      raw.fields.push({ name: "Map Link", value: `[Open location](${process.env.URL})` });
    }

    const embed = sanitizeEmbed(raw);
    return message.channel.send({ embeds: [embed] });
  },
};
