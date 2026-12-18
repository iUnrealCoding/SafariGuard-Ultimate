import { DEFAULT_SETTINGS, normalizeSettings } from "./policy.js";

const enabled = document.querySelector("#enabled");
const status = document.querySelector("#status");
const detail = document.querySelector("#detail");

async function init() {
  try {
    const data = await browser.storage.local.get("settings");
    const settings = normalizeSettings(data.settings || DEFAULT_SETTINGS);
    enabled.checked = settings.enabled;
    status.textContent = settings.enabled ? "Protection enabled" : "Protection paused";
    detail.textContent = `${settings.filterMode === "selective" ? "Selective" : "Cover all"} · ${settings.strictness} · unknown→${settings.onUnknown}`;
  } catch {
    status.textContent = "Could not read settings.";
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
    status.textContent = "Could not save settings.";
  } finally {
    enabled.disabled = false;
  }
}

enabled.addEventListener("change", save);
init();
