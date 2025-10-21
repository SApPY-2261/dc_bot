// uptime.js

// This file is used to display the uptime of the bot.

const { EmbedBuilder } = require("discord.js");
// const Date
module.exports = {
  name: "uptime",
  description: "Displays the uptime of the bot.",
  aliases: ["up"],
  usage: "uptime",
  cooldown: 5,
  category: "information",
  execute(message, args) {
    const client = message.client;
    const now = Date.now();
    const uptimeMs = client.uptime || 0;
    const startedAt = new Date(now - uptimeMs);
    // settings guard
    let es = { footertext: "", footericon: null };
    if (client.settings && typeof client.settings.get === "function") {
      try { es = client.settings.get(message.guild.id, "embed") || es; } catch (e) {}
    }
    const { sanitizeEmbed } = require("../../utils/safeEmbed");

    const raw = {
      title: "Bot Uptime",
      description: `The bot has been online for: \`${msToTime(uptimeMs)}\` (since ${startedAt.toLocaleString()})`,
      color: "#00FF00",
    };

    if (client.user && typeof client.user.displayAvatarURL === 'function') {
      try {
        const url = client.user.displayAvatarURL();
        if (url) raw.thumbnail = { url };
      } catch (e) {}
    }

    if (es && es.footertext && es.footertext.toString().trim().length > 0) {
      raw.footer = { text: es.footertext, iconURL: es.footericon || null };
    }

    const embed = sanitizeEmbed(raw);
    
    // const uptime = process.uptime();
    // const days = Math.floor(uptime / 86400);
    // const hours = Math.floor((uptime % 86400) / 3600);
    // const minutes = Math.floor((uptime % 3600) / 60);
    // const seconds = Math.floor(uptime % 60);
    // const embed = new EmbedBuilder()
    //   .setColor("RED")
    //   .setTitle("Bot Uptime")
    //   .setDescription(`The bot has been up for ${days} days, ${hours} hours, ${minutes} minutes, and ${seconds} seconds.`)
    //   .setTimestamp();
    
    // message.channel.send({ embeds: [embed] });
    // message.reply doesn't support ephemeral in classic messages; send normal reply
    message.reply({ embeds: [embed] });
  }
}

function msToTime(duration) {
  const seconds = Math.floor((duration / 1000) % 60);
  const minutes = Math.floor((duration / (1000 * 60)) % 60);
  const hours = Math.floor((duration / (1000 * 60 * 60)) % 24);
  const days = Math.floor(duration / (1000 * 60 * 60 * 24));

  const parts = [];
  if (days) parts.push(`${days}d`);
  if (hours) parts.push(`${hours}h`);
  if (minutes) parts.push(`${minutes}m`);
  parts.push(`${seconds}s`);
  return parts.join(" ");
}