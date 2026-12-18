# Project status — v1.3.0 best practical stack

## Stack (all active together)

1. **Fail-closed media covering** — images, videos, iframes, canvases, backgrounds start black
2. **Expanded adult domain blocklist** — high-risk hosts fully covered
3. **Allowlist** — optional trusted sites skip covering
4. **URL/path heuristics** — strong adult tokens in image URLs block immediately
5. **NSFWJS MobileNetV2Mid** — multi-signal local classifier (Porn / Hentai / Sexy + combined score)
6. **Strictness presets** — Maximum (default) / Balanced / Soft
7. **Visible-only classification** — IntersectionObserver prioritizes near-viewport images

## Limits

- Not clothing-aware
- Not undeletable
- Pair with Screen Time + DNS for system-wide strength

## IPA

[Download latest unsigned IPA](https://github.com/iUnrealCoding/SafariGuard-Ultimate/releases/latest/download/SafariGuard-unsigned.ipa)
