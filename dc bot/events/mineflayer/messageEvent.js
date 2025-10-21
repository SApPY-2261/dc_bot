const mineflayer = require("mineflayer");
const colors = require("colors");
const request = require("request");

const { host } = require("../../config.json");
const messagehook = process.env["messagehook"];

// Auto auth configuration (set these in your .env if you want automatic login/register)
const LOGIN_PASSWORD = process.env.LOGIN_PASSWORD || null;
const REGISTER_PASSWORD = process.env.REGISTER_PASSWORD || null;
const AUTO_AUTH = String(process.env.AUTO_AUTH || "false").toLowerCase() === "true"; // must opt-in
const AUTH_COOLDOWN_MS = parseInt(process.env.AUTH_COOLDOWN_MS, 10) || 10000; // 10s default
let _lastAuthAt = 0;


/**
 * @param {mineflayer.Bot} bot
 */

module.exports = (bot) => {
  bot.on("chat", (username, message) => {
    try {
      // ignore join/leave notifications and bot's own messages
      if (!message) return;
      const lower = message.toLowerCase();
      if (lower.includes("joined the game") || lower.includes("left the game")) return;
      if (username === bot.username) return;
      if (lower.includes("http")) return;

      console.log(`[${new Date().toLocaleTimeString().gray}] [${username.yellow}] ${message.green}`);

      // Auto-auth: only respond if enough time passed since last attempt
      const now = Date.now();
      const isLoginCmd = lower.includes("/login");
      const isRegisterCmd = lower.includes("/register");


      // Post to webhook (if configured)
      if (messagehook) {
        const URL = messagehook;
        const payload = {
          content: null,
          embeds: [
            {
              title: `**${host.toUpperCase()}**`,
              description: `**${username}** : **${message}**`,
              color: 16276813,
              footer: {
                text: `${new Date().toLocaleTimeString()}`,
              },
              thumbnail: {
                url: `https://mc-heads.net/head/${username}`,
              },
            },
          ],
          attachments: [],
        };

        // use callback to catch request errors that would otherwise crash the process
        request.post(URL, { json: payload }, (err, res, body) => {
          if (err) return console.warn("Webhook post error:", err && err.message ? err.message : err);
          if (res && res.statusCode && res.statusCode >= 400) console.warn("Webhook returned status", res.statusCode, body);
        });
      }
    } catch (err) {
      console.error("messageEvent handler error:", err && err.stack ? err.stack : err);
    }
  });

  
  // Listen for those as well and attempt auto-auth when appropriate.
  bot.on("messagestr", (message, position, jsonMsg) => {
    try {
      if (!message) return;
      const lower = message.toLowerCase();

      if  (lower.includes('/register <password> <password>')) {  
        console.log(`[${new Date().toLocaleTimeString().gray}] [${bot.username.yellow}] ${message.green}`);
        console.log(`registering using password: ${REGISTER_PASSWORD}`);
        bot.chat(`/register ${REGISTER_PASSWORD} ${REGISTER_PASSWORD}`);
      }
      if (lower.includes('/register <password>')) {
        console.log(`[${new Date().toLocaleTimeString().gray}] [${bot.username.yellow}] ${message.green}`);
        console.log(`registering using password: ${REGISTER_PASSWORD}`);
        bot.chat(`/register ${REGISTER_PASSWORD}`);
      }
      if (lower.includes('login')) {
        console.log(`[${new Date().toLocaleTimeString().gray}] [${bot.username.yellow}] ${message.green}`);
        console.log(`logging in using password: ${LOGIN_PASSWORD}`);
        bot.chat(`/login ${LOGIN_PASSWORD}`);
      }

      const now = Date.now();
      

      // Detect common register/login prompts (loose matching)
      const asksLogin = /(?:please\s+)?(?:use\s+)?\/?login\b|you need to log in|you must log in/i.test(lower);
      const asksRegister = /(?:please\s+)?(?:use\s+)?\/?register\b|you need to register|you must register/i.test(lower);

  if (now - _lastAuthAt <= AUTH_COOLDOWN_MS) return; // cooldown

      if (asksLogin && LOGIN_PASSWORD) {
        if (AUTO_AUTH) bot.chat(`/login ${LOGIN_PASSWORD}`);
        _lastAuthAt = now;
        console.log(`[${new Date().toLocaleTimeString().gray}] Auto-sent /login (system prompt detected)`);
        return;
      }

      if (asksRegister && REGISTER_PASSWORD) {
        if (AUTO_AUTH) bot.chat(`/register ${REGISTER_PASSWORD}`);
        _lastAuthAt = now;
        console.log(`[${new Date().toLocaleTimeString().gray}] Auto-sent /register (system prompt detected)`);
        return;
      }
    } catch (err) {
      console.error("messagestr handler error:", err && err.stack ? err.stack : err);
    }
  });
};
