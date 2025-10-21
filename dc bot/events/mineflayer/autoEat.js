const mineflayer = require("mineflayer");
const colors = require("colors");

const config = require("../../config.json");
const { ownername } = config;

/**
 * @param {mineflayer.Bot} bot
 */

module.exports = (bot) => {
  let isEating = false;

  async function eatFood(foodNames) {
    try {
      const food = bot.inventory.items().find((item) => foodNames.includes(item.name));
      if (!food) {
        console.log(`[${new Date().toLocaleTimeString().gray}] [${bot.username.yellow}] ${`[Auto Eat] No food to eat...`.green}`);
        return;
      }

      // only eat when hungry
      if (typeof bot.food !== 'number' || bot.food >= 20) return;

      isEating = true;
      try {
        // equip may return a promise
        await bot.equip(food, "hand");
      } catch (e) {
        // ignore equip errors but log
        console.warn("Failed to equip food:", e && e.message ? e.message : e);
      }
      try {
        bot.activateItem();
      } catch (e) {
        console.warn("Failed to activate item:", e && e.message ? e.message : e);
      }
      console.log(`[${new Date().toLocaleTimeString().gray}] [${bot.username.yellow}] ${`Eating ${food.name}`.green}`);

      // schedule a conservative reset in case entitySwingArm isn't fired
      setTimeout(() => {
        isEating = false;
      }, 5000);
    } catch (err) {
      console.error("AutoEat error:", err && err.stack ? err.stack : err);
      isEating = false;
    }
  }
  const foodNames = [
    "golden_apple",
    "baked_potato",
    "carrot",
    "golden_carrot",
    "apple",
    "cooked_beef",
    "enchanted_golden_apple",
    "cooked_porkchop",
    "sweet_berries",
    "glow_berries",
    "pumpkin_pie",
    "melon_slice",
    "cooked_mutton",
    "rabbit_stew",
    "mushroom_stew",
  ];

  /*const foodNames = ["golden_apple", "apple", "cooked_beef"];*/

  bot.once("spawn", () => {
    // if in creative, disable auto-eat
    if (bot.game && bot.game.gameMode === "creative") return;

    bot.on("health", () => {
      try {
        if (typeof bot.food !== 'number') return;
        if (bot.food >= 20) {
          isEating = false;
          return;
        }
        if (bot.food <= 19 && !isEating) {
          eatFood(foodNames);
        }
      } catch (e) {
        console.error("Health handler error in autoEat:", e);
      }
    });
  });

  bot.on("entitySwingArm", (entity) => {
    if (entity === bot.entity && isEating) {
      isEating = false;
    }
  });
};
