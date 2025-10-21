/**
 * @file Dynamic help command
 * @author OBNinjaa
 * @since 1.0.0
 */

const { prefix, successColor, errorColor, infoColor } = require("./../../config.json");
const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "help",
  description: "List all commands of bot or info about a specific command.",
  aliases: ["commands", "h"],
  usage: "[command name]",
  cooldown: 5,
  category: "information",

  /**
   * @description Executes when the command is called by command handler.
   * @author OBNinjaa
   * @param {Object} message The Message Object of the command.
   * @param {String[]} args The Message Content of the received message seperated by spaces (' ') in an array, this excludes prefix and command/alias itself.
   */

  execute(message, args) {
    const { commands } = message.client;

    if (!args.length) {
      /**
       * @type {Object}
       * @description Help command embed object
       */

      let helpEmbed = new EmbedBuilder();
      helpEmbed.setColor(infoColor);
      helpEmbed.setThumbnail(message.client.user.displayAvatarURL());
      helpEmbed.setURL(process.env.URL);
      helpEmbed.setTitle("List of all my commands");
      helpEmbed.setDescription("`" + commands.map((command) => command.name).join("`, `") + "`");

      helpEmbed.addFields(
        { name: "Usage", value: `\nYou can send \`${prefix}help [command name]\` for info on a specific command!` },
        { name: "Quick Links", value: `\n[**Support Server**](Discord link) \n[**GitHub**](Github)` }
      );
      return message.channel.send({ embeds: [helpEmbed] });
    }

    /**
     * @type {String}
     * @description First argument in lower case
     */

    const name = args[0].toLowerCase();

    /**
     * @type {Object}
     * @description The command object
     */

    const command = commands.get(name) || commands.find((c) => c.aliases && c.aliases.includes(name));

    if (!command) {
      return message.reply({ content: "That's not a valid command!" });
    }

    /**
     * @type {Object}
     * @description Embed of Help command for a specific command.
     */

    let commandEmbed = new EmbedBuilder().setColor(infoColor).setTitle(`Command: ${command.name}`);

    if (command.description) commandEmbed.setDescription(`${command.description}`);

    const fields = [];
    if (command.aliases) {
      fields.push({ name: "Aliases", value: `\`${command.aliases.join(", ")}\``, inline: true });
      fields.push({ name: "Cooldown", value: `${command.cooldown || 3} second(s)`, inline: true });
    }
    if (command.usage) fields.push({ name: "Usage", value: `\`${prefix}${command.name} ${command.usage}\``, inline: true });
    
    if (fields.length > 0) commandEmbed.addFields(fields);

    message.channel.send({ embeds: [commandEmbed] });
  },
};
