const fs = require("fs");
const path = require("path");

const defaults = {
  APP_NAME: "Calculator - Elmu Koding",
  APP_SLUG: "calculator",
  APP_VERSION: "1.0.0",
  APP_DESCRIPTION: "A free calculator for Android, iOS, and the web.",
  APP_AUTHOR: "Fitra Ilyasa",
  APP_AUTHOR_EMAIL: "contact@elmukoding.com",
  APP_PUBLISHER: "Elmu Koding",
  EXPO_OWNER: "fitrailyasa12",
  ANDROID_PACKAGE: "com.elmukoding.calculator",
  IOS_BUNDLE_IDENTIFIER: "com.elmukoding.calculator",
  IOS_BUILD_NUMBER: "1",
  SITE_URL: "https://calculator.elmukoding.com",
  PRIVACY_POLICY_URL: "https://calculator.elmukoding.com/privacy-policy.html",
  TERMS_URL: "https://calculator.elmukoding.com/terms-and-conditions.html",
  CONTACT_EMAIL: "contact@elmukoding.com",
  EAS_PROJECT_ID: "59696758-c6de-449b-a794-9d76b46e1436",
  DOMAIN: "calculator.elmukoding.com",
  WEB_ROOT: "/var/www/calculator/dist",
  ACCENT_COLOR: "#dc143c",
  THEME_STORAGE_KEY: "calculator-theme",
  OFFLINE: "true",
};

function parseEnvFile(file) {
  if (!fs.existsSync(file)) return {};
  const values = {};
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const separator = trimmed.indexOf("=");
    if (separator === -1) continue;
    const key = trimmed.slice(0, separator).trim();
    let value = trimmed.slice(separator + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    values[key] = value;
  }
  return values;
}

function loadProjectEnv(root = path.join(__dirname, "..")) {
  const fromFiles = {
    ...defaults,
    ...parseEnvFile(path.join(root, ".env")),
  };
  const merged = { ...fromFiles };
  for (const key of Object.keys(defaults)) {
    const override = process.env[key];
    if (override && override.trim() !== "") merged[key] = override.trim();
  }
  merged.SITE_URL = merged.SITE_URL.replace(/\/+$/, "");
  if (!merged.DOMAIN) {
    merged.DOMAIN = new URL(merged.SITE_URL).hostname;
  }
  if (!/^#[0-9a-fA-F]{6}$/.test(merged.ACCENT_COLOR)) {
    merged.ACCENT_COLOR = defaults.ACCENT_COLOR;
  }
  if (!/^[a-z0-9][a-z0-9-]{0,40}$/.test(merged.THEME_STORAGE_KEY)) {
    merged.THEME_STORAGE_KEY = defaults.THEME_STORAGE_KEY;
  }
  if (merged.OFFLINE !== "true" && merged.OFFLINE !== "false") {
    merged.OFFLINE = defaults.OFFLINE;
  }
  return merged;
}

module.exports = { defaults, loadProjectEnv };
