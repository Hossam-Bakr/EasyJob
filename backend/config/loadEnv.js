const path = require("path");
const dotenv = require("dotenv");

const backendRoot = path.join(__dirname, "..");

function loadEnv() {
  dotenv.config({ path: path.join(backendRoot, ".env") });
  dotenv.config({ path: path.join(backendRoot, "config.env") });
}

module.exports = loadEnv;
