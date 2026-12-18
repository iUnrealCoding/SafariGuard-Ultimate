import { DEFAULT_SETTINGS, normalizeSettings, normalizeDomain } from "./policy.js";

const enabled = document.querySelector("#enabled");
const classifierEnabled = document.querySelector("#classifierEnabled");
const filterMode = document.querySelector("#filterMode");
const strictness = document.querySelector("#strictness");
const onUnknown = document.querySelector("#onUnknown");
const cloudProvider = document.querySelector("#cloudProvider");
const cloudEndpoint = document.querySelector("#cloudEndpoint");
const cloudSecret = document.querySelector("#cloudSecret");
const cloudApiUser = document.querySelector("#cloudApiUser");
const cloudApiSecret = document.querySelector("#cloudApiSecret");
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
    filterMode.value = settings.filterMode;
    strictness.value = settings.strictness;
    onUnknown.value = settings.onUnknown;
    cloudProvider.value = settings.cloudProvider;
    cloudEndpoint.value = settings.cloudEndpoint || "";
    cloudSecret.value = settings.cloudSecret || "";
    cloudApiUser.value = settings.cloudApiUser || "";
    cloudApiSecret.value = settings.cloudApiSecret || "";
    domains.value = settings.blockedDomains.join("\n");
    allowed.value = (settings.allowedDomains || []).join("\n");
    status.textContent = "Settings loaded from this device.";
  } catch {
    status.textContent = "Could not load settings.";
    saveButton.disabled = true;
  }
}

saveButton.addEventListener("click", async () => {
  saveButton.disabled = true;
  status.textContent = "Saving…";
  try {
    const blockedEntries = linesToList(domains.value);
    const allowedEntries = linesToList(allowed.value);
    const invalid =
      blockedEntries.filter(v => v.trim() && !normalizeDomain(v)).length +
      allowedEntries.filter(v => v.trim() && !normalizeDomain(v)).length;
    const settings = normalizeSettings({
      enabled: enabled.checked,
      classifierEnabled: classifierEnabled.checked,
      filterMode: filterMode.value,
      strictness: strictness.value,
      onUnknown: onUnknown.value,
      cloudProvider: cloudProvider.value,
      cloudEndpoint: cloudEndpoint.value,
      cloudSecret: cloudSecret.value,
      cloudApiUser: cloudApiUser.value,
      cloudApiSecret: cloudApiSecret.value,
      blockedDomains: blockedEntries,
      allowedDomains: allowedEntries
    });
    await browser.storage.local.set({ settings });
    status.textContent = invalid
      ? `Saved. Ignored ${invalid} invalid domain entr${invalid === 1 ? "y" : "ies"}.`
      : "Saved on this device.";
  } catch {
    status.textContent = "Could not save settings.";
  } finally {
    saveButton.disabled = false;
  }
});

init();
