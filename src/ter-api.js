const config = require("./config");

// The live API returns prices as integers scaled by this factor
// (e.g. 1280444 represents Nu. 128.0444).
const PRICE_SCALE = 10000;

// The product symbol we track for Nu.-denominated alerts.
const TRACKED_PRODUCT_SYMBOL = "TERBTN";

/**
 * Actual API shape (https://api.ter.bt/prices):
 * { "prices": [ { "product_symbol": "TERBTN", "ask_price": 1280444, "bid_price": 1248476, ... }, ... ] }
 *
 * ask_price = price to buy TER, bid_price = price to sell TER.
 *
 * Edit this function if the API shape changes — every other module calls
 * fetchTerPrices() and never touches the raw response.
 */
function extractTerPrices(apiResponse) {
  if (apiResponse == null || !Array.isArray(apiResponse.prices)) {
    return null;
  }

  const product = apiResponse.prices.find(
    (entry) => entry && entry.product_symbol === TRACKED_PRODUCT_SYMBOL
  );

  if (
    !product ||
    typeof product.ask_price !== "number" ||
    typeof product.bid_price !== "number" ||
    Number.isNaN(product.ask_price) ||
    Number.isNaN(product.bid_price)
  ) {
    return null;
  }

  return {
    askPrice: product.ask_price / PRICE_SCALE,
    bidPrice: product.bid_price / PRICE_SCALE,
  };
}

async function fetchTerPrices() {
  let response;
  try {
    response = await fetch(config.terApiUrl);
  } catch (err) {
    throw new Error(`Failed to reach TER API at ${config.terApiUrl}: ${err.message}`);
  }

  if (!response.ok) {
    throw new Error(`TER API responded with status ${response.status} ${response.statusText}`);
  }

  let body;
  try {
    body = await response.json();
  } catch (err) {
    throw new Error(`TER API returned invalid JSON: ${err.message}`);
  }

  const prices = extractTerPrices(body);
  if (prices === null) {
    throw new Error(
      `Could not extract prices from TER API response. Update extractTerPrices() in src/ter-api.js. Raw response: ${JSON.stringify(body)}`
    );
  }

  return prices;
}

module.exports = { fetchTerPrices, extractTerPrices };
