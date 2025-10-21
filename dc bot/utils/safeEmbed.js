const { EmbedBuilder } = require("discord.js");

function sanitizeEmbed(input) {
  // Accept either an EmbedBuilder or a plain object
  let raw = {};
  if (!input) return new EmbedBuilder();
  if (typeof input.toJSON === "function") {
    try {
      raw = input.toJSON();
    } catch (e) {
      raw = {};
    }
  } else if (typeof input === "object") {
    raw = input;
  }

  const out = new EmbedBuilder();

  if (raw.title && String(raw.title).trim().length > 0) out.setTitle(String(raw.title).trim());
  if (raw.description && String(raw.description).trim().length > 0) out.setDescription(String(raw.description).trim());
  if (raw.color) {
    try { out.setColor(raw.color); } catch (e) { /* ignore invalid color */ }
  }
  if (raw.url && String(raw.url).trim().length > 0) out.setURL(String(raw.url).trim());

  if (raw.thumbnail && raw.thumbnail.url && String(raw.thumbnail.url).trim().length > 0) {
    try { out.setThumbnail(String(raw.thumbnail.url).trim()); } catch (e) {}
  }

  if (raw.author && raw.author.name && String(raw.author.name).trim().length > 0) {
    out.setAuthor({
      name: String(raw.author.name).trim(),
      iconURL: raw.author.iconURL || null,
      url: raw.author.url || null,
    });
  }

  if (raw.footer && raw.footer.text && String(raw.footer.text).trim().length > 0) {
    out.setFooter({ text: String(raw.footer.text).trim(), iconURL: raw.footer.iconURL || null });
  }

  if (Array.isArray(raw.fields)) {
    const safeFields = raw.fields
      .filter((f) => f && f.name && String(f.name).trim().length > 0 && f.value && String(f.value).trim().length > 0)
      .map((f) => ({ name: String(f.name).trim(), value: String(f.value).trim(), inline: !!f.inline }));
    if (safeFields.length) out.addFields(safeFields);
  }

  if (raw.timestamp) {
    try { out.setTimestamp(raw.timestamp); } catch (e) { /* ignore invalid timestamp */ }
  }

  return out;
}

module.exports = { sanitizeEmbed };
