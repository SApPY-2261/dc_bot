const mineflayer = require("mineflayer");
const colors = require("colors");

/**
 * @param {mineflayer.Bot} bot
 */

module.exports = (bot) => {
  bot.on("error", (err) => {
    console.clear();
    if (err && err.code === "ECONNREFUSED") {
      console.log(`[${colors.red("ERROR")}] ${err.code} ${err.message}`);
      return;
    }
    if (err && err.code === "ETIMEDOUT") {
      console.log(`[${colors.red("ERROR")}] ${err.code} ${err.message}`);
      return;
    }
    // fallback: log full error
    console.error("Bot error:", err && err.stack ? err.stack : err);
    // do not call process.exit here — allow the main initialize() reconnect logic to handle reconnection
  });
};
