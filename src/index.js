const cron = require("node-cron");
const { Events } = require("discord.js");
const config = require("./config");
const { client, registerSlashCommands, buildPriceEmbed } = require("./discord");
const { fetchTerPrices } = require("./ter-api");
const { checkPriceAndAlert } = require("./alert-service");

async function handleTerCommand(interaction) {
  await interaction.deferReply();
  try {
    const prices = await fetchTerPrices();
    await interaction.editReply({ embeds: [buildPriceEmbed(prices)] });
  } catch (err) {
    console.error(`/ter command failed: ${err.message}`);
    await interaction.editReply("Sorry, I couldn't fetch the TER price right now. Please try again later.");
  }
}

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;
  if (interaction.commandName === "ter") {
    await handleTerCommand(interaction);
  }
});

client.once(Events.ClientReady, () => {
  console.log(`Logged in as ${client.user.tag}`);
  console.log(`Scheduled price checks: ${config.checkCron}`);

  cron.schedule(config.checkCron, () => {
    checkPriceAndAlert().catch((err) => {
      console.error(`Scheduled price check crashed: ${err.message}`);
    });
  });

  // Run one check on startup so alerts aren't delayed by the first cron tick.
  checkPriceAndAlert().catch((err) => {
    console.error(`Initial price check failed: ${err.message}`);
  });
});

async function main() {
  await registerSlashCommands();
  console.log("Slash commands registered.");
  await client.login(config.discordToken);
}

main().catch((err) => {
  console.error(`Fatal error starting bot: ${err.message}`);
  process.exit(1);
});
