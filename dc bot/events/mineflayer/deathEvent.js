const mineflayer = require("mineflayer");
const colors = require("colors");
const request = require("request");

const { host } = require("../../config.json");
const eventshook = process.env["eventshook"]

/**
 * @param {mineflayer.Bot} bot
 */

module.exports = (bot) => {
  bot.on("messagestr", (message, messagePosition, jsonMsg) => {
    if (jsonMsg.json.translate === "death.attack.player") {
      try {
        const URL = eventshook;
        if (!URL) return;

        const payload = {
          content: null,
          embeds: [
            {
              title: `**${jsonMsg.json.with[0].insertion} Killed**`,
              description: `**${message}**`,
              color: 16276813,
              footer: {
                text: `${new Date().toLocaleTimeString()}`,
              },
              thumbnail: {
                url: `https://mc-heads.net/head/${jsonMsg.json.with[0].insertion}`,
              },
            },
          ],
          attachments: [],
        };

        request.post(URL, { json: payload }, (err, res, body) => {
          if (err) return console.warn("deathEvent webhook error:", err && err.message ? err.message : err);
          if (res && res.statusCode >= 400) console.warn("deathEvent webhook returned status", res.statusCode, body);
        });
      } catch (err) {
        console.error("deathEvent handler error:", err && err.stack ? err.stack : err);
      }
    }

    if (jsonMsg.json.translate === "chat.type.admin") {
      try {
        const URL = eventshook;
        if (!URL) return;

        const payload = {
          content: null,
          embeds: [
            {
              title: `**OP Killed ${jsonMsg.json.with[0].insertion}**`,
              description: `**${message}**`,
              color: 16276813,
              footer: {
                text: `${new Date().toLocaleTimeString()}`,
              },
              thumbnail: {
                url: `https://mc-heads.net/head/${jsonMsg.json.with[0].insertion}`,
              },
            },
          ],
          attachments: [],
        };

        request.post(URL, { json: payload }, (err, res, body) => {
          if (err) return console.warn("deathEvent admin webhook error:", err && err.message ? err.message : err);
          if (res && res.statusCode >= 400) console.warn("deathEvent admin webhook returned status", res.statusCode, body);
        });
      } catch (err) {
        console.error("deathEvent admin handler error:", err && err.stack ? err.stack : err);
      }
    }
  });
};
