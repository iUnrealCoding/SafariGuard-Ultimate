import { DEFAULT_SETTINGS, normalizeSettings } from "./policy.js";
const enabled = document.querySelector("#enabled");
const mode = document.querySelector("#mode");
const domains = document.querySelector("#domains");
const status = document.querySelector("#status");
async function init() {
  const data = await browser.storage.local.get("settings");
  const s = normalizeSettings(data.settings || DEFAULT_SETTINGS);
  enabled.checked = s.enabled;
  mode.value = s.mode;
  domains.value = s.blockedDomains.join("\n");
}
document.querySelector("#save").addEventListener("click", async () => {
  const settings = normalizeSettings({
    enabled: enabled.checked,
    mode: mode.value,
    blockedDomains: domains.value.split(/\r?\n/)
  });
  await browser.storage.local.set({ settings });
  status.textContent = "Saved on this device.";
});
init().catch(() => { status.textContent = "Could not load settings."; });
