const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
  EmbedBuilder,
} = require("discord.js");
const config = require("./config");

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

const TER_COMMAND = new SlashCommandBuilder()
  .setName("ter")
  .setDescription("Get the current TER gold price");

async function registerSlashCommands() {
  const rest = new REST({ version: "10" }).setToken(config.discordToken);
  await rest.put(Routes.applicationCommands(config.discordClientId), {
    body: [TER_COMMAND.toJSON()],
  });
}

function buildPriceEmbed(prices) {
  return new EmbedBuilder()
    .setTitle("🥇 TER Gold Price")
    .addFields(
      { name: "Buy Price (ask)", value: `Nu. ${prices.askPrice.toFixed(2)}`, inline: true },
      { name: "Sell Price (bid)", value: `Nu. ${prices.bidPrice.toFixed(2)}`, inline: true },
      { name: "Buy Alert", value: `Nu. ${config.buyAlertPrice}`, inline: true },
      { name: "Sell Alert", value: `Nu. ${config.sellAlertPrice}`, inline: true },
      { name: "Last Checked", value: new Date().toLocaleString(), inline: false }
    )
    .setColor(0xffd700);
}

function buildAlertEmbed(type, prices) {
  if (type === "BUY") {
    return new EmbedBuilder()
      .setTitle("🟡 TER Buy Range Alert")
      .setDescription(
        `Buy Price: Nu. ${prices.askPrice.toFixed(2)}\nThis is below your watch price of Nu. ${config.buyAlertPrice}.`
      )
      .setColor(0xffcc00);
  }

  if (type === "SELL") {
    return new EmbedBuilder()
      .setTitle("🟢 TER Price Alert")
      .setDescription(
        `Sell Price: Nu. ${prices.bidPrice.toFixed(2)}\nThis is above your watch price of Nu. ${config.sellAlertPrice}.`
      )
      .setColor(0x2ecc71);
  }

  return new EmbedBuilder()
    .setTitle("🔵 TER Price Check")
    .setDescription(
      `Buy Price: Nu. ${prices.askPrice.toFixed(2)}\nSell Price: Nu. ${prices.bidPrice.toFixed(2)}\nBoth are within your watch range (Nu. ${config.buyAlertPrice} – Nu. ${config.sellAlertPrice}).`
    )
    .setColor(0x3498db);
}

async function sendAlertToChannel(type, prices) {
  try {
    const channel = await client.channels.fetch(config.discordChannelId);
    if (!channel) {
      console.error(`Could not find Discord channel with ID ${config.discordChannelId}`);
      return;
    }
    await channel.send({ embeds: [buildAlertEmbed(type, prices)] });
  } catch (err) {
    console.error(`Failed to send alert to Discord channel: ${err.message}`);
  }
}

module.exports = {
  client,
  registerSlashCommands,
  buildPriceEmbed,
  buildAlertEmbed,
  sendAlertToChannel,
};
