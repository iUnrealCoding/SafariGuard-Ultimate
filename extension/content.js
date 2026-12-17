import { DEFAULT_SETTINGS, normalizeSettings, domainIsBlocked } from "./policy.js";

(() => {
  const COVER = "sg-covered";
  let settings = normalizeSettings(DEFAULT_SETTINGS);
  let observer = null;

  function cover(element) {
    if (!(element instanceof Element) || element.dataset.safariguardCovered === "true") return;
    element.dataset.safariguardCovered = "true";
    element.classList.add(COVER);
  }

  const mediaSelector = "img,picture,video,audio,iframe,canvas,object,embed,svg,[style*=background]";

  function scan(root = document) {
    if (!settings.enabled) return;
    if (domainIsBlocked(location.hostname, settings.blockedDomains)) {
      cover(document.documentElement);
      return;
    }

    if (settings.mode === "strict") {
      if (root instanceof Element && root.matches(mediaSelector)) cover(root);
      root.querySelectorAll?.(mediaSelector).forEach(cover);

      // Also catch background images declared in external stylesheets.
      const candidates = root === document
        ? document.querySelectorAll("*")
        : root.querySelectorAll?.("*") || [];
      for (const element of candidates) {
        try {
          if (getComputedStyle(element).backgroundImage !== "none") cover(element);
        } catch {
          cover(element);
        }
      }
    } else {
      root.querySelectorAll?.("video,audio,iframe,canvas,object,embed,svg").forEach(cover);
    }

    if (!observer && document.documentElement) {
      observer = new MutationObserver(records => {
        for (const record of records) {
          if (record.type === "attributes") scan(record.target.parentElement || document);
          for (const node of record.addedNodes) if (node instanceof Element) scan(node);
        }
      });
      observer.observe(document.documentElement, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ["src", "srcset", "style", "class"]
      });
    }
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
      document.querySelectorAll("[data-safariguard-covered]").forEach(element => {
        element.classList.remove(COVER);
        delete element.dataset.safariguardCovered;
      });
      scan();
    }
  });

  load();
})();
