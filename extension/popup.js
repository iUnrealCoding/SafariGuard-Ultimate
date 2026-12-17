import { DEFAULT_SETTINGS, normalizeSettings } from "./policy.js";

const enabled = document.querySelector("#enabled");
const status = document.querySelector("#status");
const strictnessLine = document.querySelector("#strictnessLine");

function labelStrictness(value) {
  const v = String(value || "maximum");
  return v.charAt(0).toUpperCase() + v.slice(1);
}

async function init() {
  try {
    const data = await browser.storage.local.get("settings");
    const settings = normalizeSettings(data.settings || DEFAULT_SETTINGS);
    enabled.checked = settings.enabled;
    status.textContent = settings.enabled ? "Protection enabled" : "Protection paused";
    strictnessLine.textContent = `Strictness: ${labelStrictness(settings.strictness)} · Classifier ${settings.classifierEnabled ? "on" : "off"}`;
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
