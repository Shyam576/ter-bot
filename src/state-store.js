const fs = require("fs");
const path = require("path");

const STATE_FILE = path.join(__dirname, "..", "state.json");

const DEFAULT_STATE = {
  lastAskPrice: null,
  lastBidPrice: null,
  lastAlertType: "NORMAL",
  lastAlertAt: null,
};

function readState() {
  try {
    const raw = fs.readFileSync(STATE_FILE, "utf8");
    return { ...DEFAULT_STATE, ...JSON.parse(raw) };
  } catch (err) {
    if (err.code === "ENOENT") {
      return { ...DEFAULT_STATE };
    }
    console.error(`Failed to read state.json, falling back to defaults: ${err.message}`);
    return { ...DEFAULT_STATE };
  }
}

function writeState(state) {
  try {
    fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), "utf8");
  } catch (err) {
    console.error(`Failed to write state.json: ${err.message}`);
  }
}

module.exports = { readState, writeState };
