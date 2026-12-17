import { DEFAULT_SETTINGS, normalizeSettings, normalizeDomain } from "./policy.js";

const enabled = document.querySelector("#enabled");
const classifierEnabled = document.querySelector("#classifierEnabled");
const strictness = document.querySelector("#strictness");
const domains = document.querySelector("#domains");
const allowed = document.querySelector("#allowed");
const saveButton = document.querySelector("#save");
const status = document.querySelector("#status");

function linesToList(text) {
  return String(text || "").split(/\r?\n/);
}

async function init() {
  try {
    const data = await browser.storage.local.get("settings");
    const settings = normalizeSettings(data.settings || DEFAULT_SETTINGS);
    enabled.checked = settings.enabled;
    classifierEnabled.checked = settings.classifierEnabled;
    strictness.value = settings.strictness || "maximum";
    domains.value = settings.blockedDomains.join("\n");
    allowed.value = (settings.allowedDomains || []).join("\n");
    status.textContent = "Settings loaded from this device.";
  } catch {
    status.textContent = "Could not load settings. Check Safari extension permissions.";
    saveButton.disabled = true;
    enabled.disabled = true;
    classifierEnabled.disabled = true;
    strictness.disabled = true;
    domains.disabled = true;
    allowed.disabled = true;
  }
}

saveButton.addEventListener("click", async () => {
  saveButton.disabled = true;
  status.textContent = "Saving…";
  try {
    const blockedEntries = linesToList(domains.value);
    const allowedEntries = linesToList(allowed.value);
    const invalidBlocked = blockedEntries.filter(v => v.trim() && !normalizeDomain(v)).length;
    const invalidAllowed = allowedEntries.filter(v => v.trim() && !normalizeDomain(v)).length;
    const settings = normalizeSettings({
      enabled: enabled.checked,
      classifierEnabled: classifierEnabled.checked,
      strictness: strictness.value,
      blockedDomains: blockedEntries,
      allowedDomains: allowedEntries
    });
    await browser.storage.local.set({ settings });
    const ignored = invalidBlocked + invalidAllowed;
    status.textContent = ignored
      ? `Saved. Ignored ${ignored} invalid domain entr${ignored === 1 ? "y" : "ies"}.`
      : "Saved on this device.";
  } catch {
    status.textContent = "Could not save settings. Try again.";
  } finally {
    saveButton.disabled = false;
  }
});

init();
