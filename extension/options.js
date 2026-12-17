import { DEFAULT_SETTINGS, normalizeSettings } from "./policy.js";

const enabled = document.querySelector("#enabled");
const mode = document.querySelector("#mode");
const domains = document.querySelector("#domains");
const saveButton = document.querySelector("#save");
const status = document.querySelector("#status");

async function init() {
  try {
    const data = await browser.storage.local.get("settings");
    const settings = normalizeSettings(data.settings || DEFAULT_SETTINGS);
    enabled.checked = settings.enabled;
    mode.value = "strict";
    mode.disabled = true;
    domains.value = settings.blockedDomains.join("\n");
    status.textContent = "Settings loaded from this device.";
  } catch {
    status.textContent = "Could not load settings. Check Safari extension permissions.";
    saveButton.disabled = true;
  }
}

saveButton.addEventListener("click", async () => {
  saveButton.disabled = true;
  status.textContent = "Saving…";
  try {
    const settings = normalizeSettings({
      enabled: enabled.checked,
      blockedDomains: domains.value.split(/\r?\n/)
    });
    await browser.storage.local.set({ settings });
    status.textContent = "Saved on this device.";
  } catch {
    status.textContent = "Could not save settings. Try again.";
  } finally {
    saveButton.disabled = false;
  }
});

init();
