import { DEFAULT_SETTINGS, normalizeSettings, domainIsBlocked, shouldCoverMedia } from "./policy.js";

(() => {
  const COVER = "sg-covered";
  let settings = normalizeSettings(DEFAULT_SETTINGS);
  const observedRoots = new WeakSet();
  const pendingScans = new Set();
  let scanFramePending = false;

  function cover(element) {
    if (!(element instanceof Element) || element.dataset.safariguardCovered === "true") return;
    element.dataset.safariguardCovered = "true";
    element.classList.add(COVER);
  }

  function isStylesheetNode(node) {
    if (!(node instanceof Element)) return false;
    const tag = node.tagName.toLowerCase();
    return tag === "style" || (tag === "link" && node.relList.contains("stylesheet"));
  }

  function hasImageValue(value) {
    return typeof value === "string" && value.length > 0 && value !== "none";
  }

  function hasBackgroundImage(element) {
    for (const pseudo of [null, "::before", "::after"]) {
      try {
        const style = getComputedStyle(element, pseudo);
        const generatedImage = Boolean(pseudo && /^url\(/i.test(style.content || ""));
        if (
          hasImageValue(style.backgroundImage) ||
          hasImageValue(style.maskImage) ||
          hasImageValue(style.webkitMaskImage) ||
          hasImageValue(style.borderImageSource) ||
          hasImageValue(style.listStyleImage) ||
          generatedImage
        ) return true;
      } catch {
        // If computed style is inaccessible, keep scanning its explicit media type.
      }
    }
    return false;
  }

  function kindFor(element, background) {
    if (background) return "background";
    const tag = element.tagName.toLowerCase();
    if (tag === "img" || (tag === "input" && element.type === "image")) return "image";
    if (tag === "picture") return "picture";
    if (tag === "video") return "video";
    if (tag === "audio") return "audio";
    if (tag === "iframe") return "iframe";
    if (tag === "canvas") return "canvas";
    if (tag === "object") return "object";
    if (tag === "embed") return "embed";
    if (tag === "svg") return "svg";
    return "";
  }

  function scheduleScan(node) {
    if (node === document || node instanceof Element || node instanceof ShadowRoot) pendingScans.add(node);
    if (scanFramePending) return;
    scanFramePending = true;
    window.requestAnimationFrame(() => {
      scanFramePending = false;
      const batch = [...pendingScans];
      pendingScans.clear();
      if (batch.length > 24) {
        scan();
        return;
      }
      for (const root of batch) scan(root);
    });
  }

  function observe(root) {
    if (observedRoots.has(root)) return;
    observedRoots.add(root);
    try {
      const observer = new MutationObserver(records => {
        for (const record of records) {
          if (record.type === "attributes") {
            if (isStylesheetNode(record.target)) scheduleScan(document);
            else scheduleScan(record.target);
          }
          if (record.type === "characterData" && record.target.parentElement?.tagName === "STYLE") {
            scheduleScan(document);
          }
          for (const node of record.addedNodes) {
            if (!(node instanceof Element)) continue;
            if (isStylesheetNode(node)) scheduleScan(document);
            else scheduleScan(node);
          }
        }
      });
      observer.observe(root, {
        subtree: true,
        childList: true,
        characterData: true,
        attributes: true,
        attributeFilter: ["src", "srcset", "style", "class", "href", "rel", "media"]
      });
    } catch {
      // Closed or inaccessible roots cannot be observed by a page script.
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
      const background = hasBackgroundImage(element);
      const mediaKind = kindFor(element, background);
      if (mediaKind && shouldCoverMedia({ settings, hostname: location.hostname, mediaKind })) cover(element);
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
    clearCovers();
    scan();
  }

  browser.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.settings) {
      settings = normalizeSettings(changes.settings.newValue);
      clearCovers();
      scan();
    }
  });

  document.addEventListener("load", event => {
    if (isStylesheetNode(event.target)) scheduleScan(document);
  }, true);
  document.addEventListener("pointerover", event => scheduleScan(event.target), true);
  document.addEventListener("focusin", event => scheduleScan(event.target), true);
  window.addEventListener("resize", () => scheduleScan(document), { passive: true });
  window.addEventListener("load", () => scan(), { once: true });
  document.addEventListener("DOMContentLoaded", () => scan(), { once: true });
  scan();
  load();
})();
