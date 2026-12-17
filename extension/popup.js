import { DEFAULT_SETTINGS, normalizeSettings } from "./policy.js";

const enabled = document.querySelector("#enabled");
const mode = document.querySelector("#mode");
const status = document.querySelector("#status");

async function init() {
  try {
    const data = await browser.storage.local.get("settings");
    const settings = normalizeSettings(data.settings || DEFAULT_SETTINGS);
    enabled.checked = settings.enabled;
    mode.value = "strict";
    mode.disabled = true;
    status.textContent = settings.enabled ? "Protection enabled" : "Protection paused";
  } catch {
    status.textContent = "Could not read settings. Open SafariGuard settings and try again.";
    enabled.disabled = true;
  }
}

async function save() {
  enabled.disabled = true;
  try {
    const data = await browser.storage.local.get("settings");
    const settings = normalizeSettings({ ...data.settings, enabled: enabled.checked });
    await browser.storage.local.set({ settings });
    status.textContent = settings.enabled ? "Protection enabled" : "Protection paused";
  } catch {
    status.textContent = "Could not save settings. Try again.";
  } finally {
    enabled.disabled = false;
  }
}

enabled.addEventListener("change", save);
init();
