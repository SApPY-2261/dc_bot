const mineflayer = require("mineflayer");
const colors = require("colors");
const request = require("request");

const eventshook = process.env["eventshook"]

/**
 * @param {mineflayer.Bot} bot
 */

module.exports = (bot) => {
  bot.once("spawn", () => {
    console.log(`[${new Date().toLocaleTimeString().gray}] [${bot.username.yellow}] ${`Spawned`.green}`);
    bot.chat("hello")
  });
  bot.on("playerJoined", async (player) => {
    try {
      const URL = eventshook;
      if (!URL) return; // no webhook configured -> skip

      const payload = {
        content: null,
        embeds: [
          {
            title: `**Player Joined**`,
            description: `**USERNAME: ${player.username}**\n **PING: ${player.ping}ms**\n **UUID: ${player.uuid}**`,
            color: "RANDOM",
            footer: {
              text: `${new Date().toLocaleTimeString()}`,
            },
            thumbnail: {
              url: `https://mc-heads.net/head/${player.username}`,
            },
          },
        ],
        attachments: [],
      };

      request.post(URL, { json: payload }, (err, res, body) => {
        if (err) return console.warn("spawnEvent webhook error:", err && err.message ? err.message : err);
        if (res && res.statusCode >= 400) console.warn("spawnEvent webhook returned status", res.statusCode, body);
      });
    } catch (err) {
      console.error("spawnEvent handler error:", err && err.stack ? err.stack : err);
    }
  });
};
