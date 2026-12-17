import { DEFAULT_SETTINGS, normalizeSettings, domainIsBlocked } from "./policy.js";

(() => {
  const COVER = "sg-covered";
  let settings = normalizeSettings(DEFAULT_SETTINGS);
  let observer = null;
  const selector = "img,picture,video,audio,iframe,canvas,object,embed,svg,[style*=background]";

  function cover(element) {
    if (!(element instanceof Element) || element.dataset.safariguardCovered === "true") return;
    element.dataset.safariguardCovered = "true";
    element.classList.add(COVER);
  }

  function scan(root = document) {
    if (!settings.enabled) return;
    if (domainIsBlocked(location.hostname, settings.blockedDomains)) {
      cover(document.documentElement);
      return;
    }

    // Until a validated on-device classifier exists, both modes fail closed.
    // Adult mode must never silently treat an unclassified image as safe.
    if (root instanceof Element && root.matches(selector)) cover(root);
    root.querySelectorAll?.(selector).forEach(cover);

    // CSS backgrounds are media too. Cover the owning element when a computed
    // background image is present, including backgrounds from accessible stylesheets.
    const candidates = root === document
      ? document.querySelectorAll("*")
      : root.querySelectorAll?.("*") || [];
    for (const element of candidates) {
      try {
        if (getComputedStyle(element).backgroundImage !== "none") cover(element);
      } catch {
        // If inspection fails, do not infer that the element is safe.
        cover(element);
      }
    }

    if (!observer && document.documentElement) {
      observer = new MutationObserver(records => {
        for (const record of records) {
          if (record.type === "attributes") scan(record.target.parentElement || document);
          for (const node of record.addedNodes) if (node instanceof Element) scan(node);
        }
      });
      observer.observe(document.documentElement, {
        subtree: true, childList: true, attributes: true,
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
