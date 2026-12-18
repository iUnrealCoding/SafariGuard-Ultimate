import {
  DEFAULT_SETTINGS,
  normalizeSettings,
  domainIsBlocked,
  domainIsAllowed,
  shouldCoverMedia,
  shouldRevealFromClassification
} from "./policy.js";
import { classifyImageElement, warmClassifier } from "./classifier.js";

(() => {
  const COVER = "sg-covered";
  let settings = normalizeSettings(DEFAULT_SETTINGS);
  const observedRoots = new WeakSet();
  const pendingScans = new Set();
  const classifyScheduled = new WeakSet();
  let scanFramePending = false;
  let visibilityObserver = null;

  function cover(element) {
    if (!(element instanceof Element) || element.dataset.safariguardCovered === "true") return;
    if (element.dataset.safariguardSafe === "true") return;
    element.dataset.safariguardCovered = "true";
    element.classList.add(COVER);
  }

  function uncover(element) {
    if (!(element instanceof Element)) return;
    element.classList.remove(COVER);
    delete element.dataset.safariguardCovered;
    element.dataset.safariguardSafe = "true";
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
      } catch {}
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

  function ensureVisibilityObserver() {
    if (visibilityObserver || typeof IntersectionObserver !== "function") return;
    visibilityObserver = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target;
          if (el instanceof HTMLImageElement) runClassify(el);
          visibilityObserver.unobserve(el);
        }
      },
      { root: null, rootMargin: "240px 0px", threshold: 0.01 }
    );
  }

  async function runClassify(img) {
    if (!(img instanceof HTMLImageElement)) return;
    if (!settings.classifierEnabled) {
      // No classifier: in selective+reveal, show the image; otherwise keep covered
      if (shouldRevealFromClassification("unknown", settings)) {
        uncover(img);
        const picture = img.closest("picture");
        if (picture) uncover(picture);
      }
      return;
    }
    if (img.dataset.safariguardSafe === "true") return;

    if (!img.complete) {
      await new Promise(resolve => {
        const done = () => resolve();
        img.addEventListener("load", done, { once: true });
        img.addEventListener("error", done, { once: true });
        setTimeout(done, 2500);
      });
    }

    try {
      const decision = await classifyImageElement(img, {
        thresholds: settings.thresholds,
        cloudProvider: settings.cloudProvider,
        cloudApiUser: settings.cloudApiUser,
        cloudApiSecret: settings.cloudApiSecret
      });
      if (shouldRevealFromClassification(decision, settings)) {
        uncover(img);
        const picture = img.closest("picture");
        if (picture) uncover(picture);
      }
      // block → stays covered
    } catch {
      if (shouldRevealFromClassification("unknown", settings)) {
        uncover(img);
      }
    }
  }

  function scheduleClassify(img) {
    if (!(img instanceof HTMLImageElement)) return;
    if (img.dataset.safariguardSafe === "true") return;
    if (classifyScheduled.has(img)) return;
    classifyScheduled.add(img);

    ensureVisibilityObserver();
    if (visibilityObserver) visibilityObserver.observe(img);
    else runClassify(img);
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
    } catch {}
  }

  function clearCovers(root = document) {
    const covered = [];
    if (root instanceof Element && root.hasAttribute("data-safariguard-covered")) covered.push(root);
    root.querySelectorAll?.("[data-safariguard-covered]").forEach(element => covered.push(element));
    for (const element of covered) {
      element.classList.remove(COVER);
      delete element.dataset.safariguardCovered;
      delete element.dataset.safariguardSafe;
    }
    const hosts = root.querySelectorAll?.("*") || [];
    for (const host of hosts) if (host.shadowRoot) clearCovers(host.shadowRoot);
  }

  function scan(root = document) {
    if (!settings.enabled) return;

    if (domainIsAllowed(location.hostname, settings.allowedDomains)) {
      clearCovers(root);
      return;
    }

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
      if (mediaKind && shouldCoverMedia({ settings, hostname: location.hostname, mediaKind })) {
        if (element.dataset.safariguardSafe !== "true") {
          cover(element);
          if ((mediaKind === "image" || mediaKind === "picture") && element instanceof HTMLImageElement) {
            scheduleClassify(element);
          } else if (mediaKind === "picture") {
            const img = element.querySelector("img");
            if (img) scheduleClassify(img);
          }
        }
      }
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
    if (settings.classifierEnabled) warmClassifier();
  }

  browser.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.settings) {
      settings = normalizeSettings(changes.settings.newValue);
      clearCovers();
      scan();
      if (settings.classifierEnabled) warmClassifier();
    }
  });

  document.addEventListener("load", event => {
    if (isStylesheetNode(event.target)) scheduleScan(document);
    if (event.target instanceof HTMLImageElement) scheduleScan(event.target);
  }, true);
  document.addEventListener("pointerover", event => scheduleScan(event.target), true);
  document.addEventListener("focusin", event => scheduleScan(event.target), true);
  window.addEventListener("resize", () => scheduleScan(document), { passive: true });
  window.addEventListener("load", () => scan(), { once: true });
  document.addEventListener("DOMContentLoaded", () => scan(), { once: true });
  scan();
  load();
})();
