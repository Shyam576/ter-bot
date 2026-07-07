# TER Discord Bot

A Discord bot that reports the current TER gold token price on demand (`/ter`) and sends alerts when the price crosses configured buy/sell thresholds.

## Features

- `/ter` slash command — fetches and displays the current TER buy (ask) and sell (bid) prices.
- Scheduled price checks (via `node-cron`) that post an alert to a channel:
  - BUY alert when the **ask price** (what you'd pay to buy) drops to/below `BUY_ALERT_PRICE`.
  - SELL alert when the **bid price** (what you'd receive selling) rises to/above `SELL_ALERT_PRICE`.
- Spam prevention — repeated alerts of the same type are not resent; only a state change (BUY → SELL → NORMAL) triggers a new message. State is persisted to `state.json`.

## 1. Create a Discord bot

1. Go to the [Discord Developer Portal](https://discord.com/developers/applications) and click **New Application**.
2. Under **Bot**, click **Reset Token** to generate a token. Copy it — this is your `DISCORD_TOKEN`. Never commit or print this value.
3. Under **General Information**, copy the **Application ID** — this is your `DISCORD_CLIENT_ID`.
4. Under **Bot**, enable no privileged intents (this bot only needs default Guilds intent).

### Bot permissions

When generating the invite link (OAuth2 → URL Generator), select:

- **Scopes**: `bot`, `applications.commands`
- **Bot permissions**:
  - Send Messages
  - View Channels
  - Use Slash Commands

Open the generated URL and invite the bot to your server.

### Getting the channel ID

In Discord, enable **Developer Mode** (User Settings → Advanced → Developer Mode). Right-click the channel you want alerts posted to and choose **Copy Channel ID**. This is your `DISCORD_CHANNEL_ID`.

## 2. Configure environment variables

Copy the example file and fill in your values:

```bash
cp .env.example .env
```

| Variable | Description | Default |
|---|---|---|
| `DISCORD_TOKEN` | Bot token from the Developer Portal | — (required) |
| `DISCORD_CLIENT_ID` | Application ID from the Developer Portal | — (required) |
| `DISCORD_CHANNEL_ID` | Channel ID where alerts are posted | — (required) |
| `TER_API_URL` | TER price API endpoint | — (required) |
| `BUY_ALERT_PRICE` | Alert when price falls to/below this | `130` |
| `SELL_ALERT_PRICE` | Alert when price rises to/above this | `145` |
| `CHECK_CRON` | Cron schedule for automatic checks | `*/30 * * * *` |

`.env` is git-ignored — never commit it.

## 3. Install dependencies

```bash
npm install
```

## 4. Run locally

```bash
npm start
```

For auto-restart on file changes during development:

```bash
npm run dev
```

On startup the bot registers the `/ter` slash command, logs in, and runs an immediate price check, then continues checking on the `CHECK_CRON` schedule.

## 5. Run with Docker

```bash
docker build -t ter-discord-bot .
docker run --env-file .env ter-discord-bot
```

Note: `state.json` is written inside the container's filesystem. For persistence across container restarts, mount a volume, e.g.:

```bash
docker run --env-file .env -v $(pwd)/state.json:/app/state.json ter-discord-bot
```

## Using `/ter`

In any channel the bot has access to, type `/ter`. The bot replies with an embed showing the current price, configured thresholds, and the check timestamp.

## TER API response shape

`https://api.ter.bt/prices` returns multiple currency-denominated products, e.g.:

```json
{
  "prices": [
    { "product_symbol": "TERBTN", "ask_price": 1280444, "bid_price": 1248476, "tradeable": true, "spread": 31968, "effective_at": "2026-07-07T05:45:52Z" },
    { "product_symbol": "TERINR", "ask_price": 1280444, "bid_price": 1248476, "tradeable": true, "spread": 31968, "effective_at": "2026-07-07T05:45:53Z" },
    { "product_symbol": "TERUSD", "ask_price": 13363, "bid_price": 13118, "tradeable": true, "spread": 245, "effective_at": "2026-07-07T05:45:53Z" }
  ]
}
```

Prices are integers scaled by `10000` (e.g. `1248476` → Nu. 124.8476). The bot tracks the **`TERBTN`** product's `ask_price` (buy price) and `bid_price` (sell price).

All extraction logic lives in one function:

```
src/ter-api.js → extractTerPrices(apiResponse)
```

If the API shape, scale factor, or tracked product changes, edit only this function (and the `PRICE_SCALE` / `TRACKED_PRODUCT_SYMBOL` constants above it) — no other file needs to change.

## Alert behavior

- Ask price (buy) ≤ `BUY_ALERT_PRICE` → 🟡 Buy Range Alert (only sent once per transition into BUY state).
- Bid price (sell) ≥ `SELL_ALERT_PRICE` → 🟢 Price Alert (only sent once per transition into SELL state).
- Price between thresholds → state resets to `NORMAL`, logged to console, no Discord message.
- State is tracked in `state.json` (git-ignored, created automatically).

## Project structure

```
src/
  index.js          bot entrypoint: login, command handling, cron scheduling
  config.js         env var loading + validation
  ter-api.js        TER API fetch + price extraction (edit extractTerPrice here)
  discord.js         Discord client, slash command registration, embeds
  alert-service.js  price check + alert decision logic
  state-store.js    file-based state persistence (state.json)
```
# ter-bot
