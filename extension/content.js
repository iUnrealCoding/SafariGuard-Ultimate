import { DEFAULT_SETTINGS, normalizeSettings, domainIsBlocked } from "./policy.js";

(() => {
  const COVER = "sg-covered";
  let settings = normalizeSettings(DEFAULT_SETTINGS);
  const observedRoots = new WeakSet();
  const selector = "img,picture,video,audio,iframe,canvas,object,embed,svg,[style*=background]";

  function cover(element) {
    if (!(element instanceof Element) || element.dataset.safariguardCovered === "true") return;
    element.dataset.safariguardCovered = "true";
    element.classList.add(COVER);
  }

  function hasBackgroundImage(element) {
    for (const pseudo of [null, "::before", "::after"]) {
      try {
        if (getComputedStyle(element, pseudo).backgroundImage !== "none") return true;
      } catch {
        return true;
      }
    }
    return false;
  }

  function observe(root) {
    if (observedRoots.has(root)) return;
    observedRoots.add(root);
    try {
      const observer = new MutationObserver(records => {
        for (const record of records) {
          if (record.type === "attributes") scan(record.target);
          for (const node of record.addedNodes) if (node instanceof Element) scan(node);
        }
      });
      observer.observe(root, {
        subtree: true, childList: true, attributes: true,
        attributeFilter: ["src", "srcset", "style", "class"]
      });
    } catch {
      // An inaccessible document/shadow root remains untrusted.
    }
  }

  function clearCovers(root = document) {
    const covered = [];
    if (root instanceof Element && root.hasAttribute("data-safariguard-covered")) covered.push(root);
    root.querySelectorAll?.("[data-safariguard-covered]").forEach(element => covered.push(element));
    for (const element of covered) {
      element.classList.remove(COVER);
      delete element.dataset.safariguardCovered;
    }
    const hosts = root.querySelectorAll?.("*") || [];
    for (const host of hosts) if (host.shadowRoot) clearCovers(host.shadowRoot);
  }

  function scan(root = document) {
    if (!settings.enabled) return;
    if (domainIsBlocked(location.hostname, settings.blockedDomains)) {
      cover(document.documentElement);
      return;
    }

    const elements = [];
    if (root instanceof Element) elements.push(root);
    if (root.querySelectorAll) elements.push(...root.querySelectorAll("*"));

    for (const element of elements) {
      if (element.matches(selector)) cover(element);
      if (hasBackgroundImage(element)) cover(element);
      if (element.shadowRoot) {
        observe(element.shadowRoot);
        scan(element.shadowRoot);
      }
    }

    if (root === document && document.documentElement) observe(document.documentElement);
    else if (root instanceof ShadowRoot) observe(root);
  }

  async function load() {
    try {
      const data = await browser.storage.local.get("settings");
      settings = normalizeSettings(data.settings || DEFAULT_SETTINGS);
    } catch {
      settings = normalizeSettings(DEFAULT_SETTINGS);
    }
    scan();
  }

  browser.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.settings) {
      settings = normalizeSettings(changes.settings.newValue);
      clearCovers();
      scan();
    }
  });

  // Re-scan after stylesheets and late-loading resources become available.
  window.addEventListener("load", () => scan(), { once: true });
  document.addEventListener("DOMContentLoaded", () => scan(), { once: true });
  load();
})();
