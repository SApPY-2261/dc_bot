/**
 * @file Attck Command
 * @author OBNinjaa
 * @since 1.0.0
 */

const bot = require(`../../index`);
const { prefix, successColor, errorColor, infoColor } = require("./../../config.json");
const { EmbedBuilder } = require("discord.js");

const armorManager = require('mineflayer-armor-manager');
const { pathfinder, Movements, goals } = require("mineflayer-pathfinder");
const pvp = require("mineflayer-pvp").plugin;


bot.loadPlugin(pathfinder);
bot.loadPlugin(armorManager);
bot.loadPlugin(pvp);

bot.on('playerCollect', (collector, itemDrop) => {
  if (collector !== bot.entity) return

  setTimeout(() => {
    const sword = bot.inventory.items().find(item => item.name.includes('sword'))
    if (sword) bot.equip(sword, 'hand')
  }, 150)
})

bot.on('playerCollect', (collector, itemDrop) => {
  if (collector !== bot.entity) return

  setTimeout(() => {
    const shield = bot.inventory.items().find(item => item.name.includes('shield'))
    if (shield) bot.equip(shield, 'off-hand')
  }, 250)
})


module.exports = {
  name: "attack",
  description: "This command allows you to attack a player.",
  aliases: ["pvp", "hunt"],
  usage: "SApPY",
  cooldown: 5,
  args: true,
  category: "automation",


  /**
   * @description Executes when the command is called by command handler.
   * @author OBNinjaa
   * @param {Object} message The Message Object of the command.
   * @param {String[]} args The Message Content of the received message seperated by spaces (' ') in an array, this excludes prefix and command/alias itself.
   */

  async execute(message, args) {
    const player = bot.players[args[0]];
    if (!player) {
      const errorEmbed = new EmbedBuilder();
      errorEmbed.setColor(errorColor);
      errorEmbed.setTitle(`**Invalid Username**`);
      errorEmbed.addFields({ name: "Player not found!", value: `\nPlease check the player's name and try again.` });
      return message.channel.send({ embeds: [errorEmbed] });
    }
    bot.on("stoppedAttacking", () => {
      const successEmbed = new EmbedBuilder();
      successEmbed.setColor(successColor);
      if (player.entity && player.entity.uuid) {
        successEmbed.setThumbnail(`https://crafatar.com/renders/head/${player.entity.uuid}?overlay`);
      }
      successEmbed.setTitle(`**Attack Stopped!**`);
      successEmbed.addFields({
        name: `**${bot.username}** has stopped attacking **${player.username}**!`,
        value: `\nYou can enter ${prefix}stats to check the bots health and other basic information.`
      });
      return message.channel.send({ embeds: [successEmbed] });
    });

    bot.setControlState('sprint', true);
    bot.pvp
      .attack(player.entity, (speed = 2))
   // bot.chat("Get ready to PvP in 3 seconds!")
    const sword = bot.inventory.items().find(item => item.name.includes('sword'))
    if (sword) bot.equip(sword, 'hand')
    const shield = bot.inventory.items().find(item => item.name.includes('shield'))
    if (shield) bot.equip(shield, 'off-hand')
    
      
      
      .then(() => {
        const successEmbed = new EmbedBuilder();
        successEmbed.setColor(successColor);
        if (player.entity && player.entity.uuid) {
          successEmbed.setThumbnail(`https://crafatar.com/renders/head/${player.entity.uuid}?overlay`);
        }
        successEmbed.setTitle(`**Attack Commenced!**`);
        successEmbed.addFields({
          name: `**${bot.username}** is now attacking **${player.username}**!`,
          value: `\nYou will be notified when **${player.username}** is dead.`
        });
        return message.channel.send({ embeds: [successEmbed] });
      })
      .catch((error) => {
        const errorEmbed = new EmbedBuilder();
        errorEmbed.setColor(errorColor);
        errorEmbed.setTitle(`**There was an error!**`);
        errorEmbed.addFields({ name: "An error occurred", value: `\n${error}` });
        return message.channel.send({ embeds: [errorEmbed] });
      });
  },
};
