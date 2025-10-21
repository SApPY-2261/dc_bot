/**
 * @file Ready Event File.
 * @author OBNinjaa
 * @since 1.0.0
 */

const bot = require(`../../index`);
const colors = require("colors");
const { Activity } = require("discord.js");
const { ActivityType } = require("discord-api-types/v10");

module.exports = {
  name: "clientReady",
  once: true,

  /**
   * @description Executes the block of code when client is ready (bot initialization)
   * @param {Object} client Main Application Client
   */
  execute(client) {
    const channelID = process.env['Deadpool_cmd']
    const channel = client.channels.cache.get(channelID);
    if (!channel) return console.error("The channel does not exist!");
    channel.send("Here I am!");
    console.log(`[${new Date().toLocaleTimeString().gray}] [${client.user.tag.yellow}] ${`Discord bot ready!`.green}`);
    const statuses = [`Created by SApPY`, `dsc.gg/mineflayer`];
    setInterval(() => {
      client.user.setActivity(statuses[Math.floor(Math.random() * statuses.length)], {
        type: 1,
        url: "https://m.youtube.com/watch?v=EwWMV9RGfcQ&pp=ygUFZGhlZXQ%3D",
      });
    }, 5000);
    /*client.user.setActivity("Youtube", {
      type: ActivityType.Streaming,
    })*/
  },
};
