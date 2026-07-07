const config = require("./config");
const { fetchTerPrices } = require("./ter-api");
const { writeState } = require("./state-store");
const { sendAlertToChannel } = require("./discord");

// BUY watches the ask price (what you'd pay to buy TER).
// SELL watches the bid price (what you'd receive selling TER).
function classifyPrices({ askPrice, bidPrice }) {
  if (askPrice <= config.buyAlertPrice) return "BUY";
  if (bidPrice >= config.sellAlertPrice) return "SELL";
  return "NORMAL";
}

async function checkPriceAndAlert() {
  let prices;
  try {
    prices = await fetchTerPrices();
  } catch (err) {
    console.error(`Price check failed: ${err.message}`);
    return;
  }

  const alertType = classifyPrices(prices);

  console.log(
    `[${new Date().toISOString()}] TER price checked: buy Nu. ${prices.askPrice.toFixed(2)}, sell Nu. ${prices.bidPrice.toFixed(2)} (${alertType})`
  );

  // Notify every check, regardless of condition — color/title distinguish BUY/SELL/NORMAL.
  await sendAlertToChannel(alertType, prices);

  writeState({
    lastAskPrice: prices.askPrice,
    lastBidPrice: prices.bidPrice,
    lastAlertType: alertType,
    lastAlertAt: new Date().toISOString(),
  });
}

module.exports = { checkPriceAndAlert, classifyPrices };
