require("dotenv").config();

const REQUIRED_VARS = [
  "DISCORD_TOKEN",
  "DISCORD_CLIENT_ID",
  "DISCORD_CHANNEL_ID",
  "TER_API_URL",
];

function requireEnv(name) {
  const value = process.env[name];
  if (!value || value.trim() === "") {
    throw new Error(
      `Missing required environment variable: ${name}. Check your .env file (see .env.example).`
    );
  }
  return value;
}

function validateEnv() {
  const missing = REQUIRED_VARS.filter((name) => !process.env[name] || process.env[name].trim() === "");
  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(", ")}. Check your .env file (see .env.example).`
    );
  }
}

validateEnv();

const config = {
  discordToken: requireEnv("DISCORD_TOKEN"),
  discordClientId: requireEnv("DISCORD_CLIENT_ID"),
  discordChannelId: requireEnv("DISCORD_CHANNEL_ID"),
  terApiUrl: requireEnv("TER_API_URL"),
  buyAlertPrice: Number(process.env.BUY_ALERT_PRICE || 130),
  sellAlertPrice: Number(process.env.SELL_ALERT_PRICE || 145),
  checkCron: process.env.CHECK_CRON || "*/30 * * * *",
};

if (Number.isNaN(config.buyAlertPrice) || Number.isNaN(config.sellAlertPrice)) {
  throw new Error("BUY_ALERT_PRICE and SELL_ALERT_PRICE must be valid numbers.");
}

module.exports = config;
