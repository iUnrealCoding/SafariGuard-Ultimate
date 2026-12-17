import { DEFAULT_SETTINGS, normalizeSettings, normalizeDomain } from "./policy.js";

const enabled = document.querySelector("#enabled");
const domains = document.querySelector("#domains");
const saveButton = document.querySelector("#save");
const status = document.querySelector("#status");

async function init() {
  try {
    const data = await browser.storage.local.get("settings");
    const settings = normalizeSettings(data.settings || DEFAULT_SETTINGS);
    enabled.checked = settings.enabled;
    domains.value = settings.blockedDomains.join("\n");
    status.textContent = "Settings loaded from this device.";
  } catch {
    status.textContent = "Could not load settings. Check Safari extension permissions.";
    saveButton.disabled = true;
    enabled.disabled = true;
    domains.disabled = true;
  }
}

saveButton.addEventListener("click", async () => {
  saveButton.disabled = true;
  status.textContent = "Saving…";
  try {
    const entries = domains.value.split(/\r?\n/);
    const invalidCount = entries.filter(value => value.trim() && !normalizeDomain(value)).length;
    const settings = normalizeSettings({
      enabled: enabled.checked,
      blockedDomains: entries
    });
    await browser.storage.local.set({ settings });
    status.textContent = invalidCount
      ? `Saved. Ignored ${invalidCount} invalid domain entr${invalidCount === 1 ? "y" : "ies"}.`
      : "Saved on this device.";
  } catch {
    status.textContent = "Could not save settings. Try again.";
  } finally {
    saveButton.disabled = false;
  }
});

init();
