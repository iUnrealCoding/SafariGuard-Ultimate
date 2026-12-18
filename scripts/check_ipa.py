#!/usr/bin/env python3
import json
import plistlib
import sys
import zipfile

path = sys.argv[1]
with zipfile.ZipFile(path) as ipa:
    names = set(ipa.namelist())
    apps = [n for n in names if n.startswith("Payload/") and n.endswith(".app/Info.plist") and ".appex/" not in n]
    if len(apps) != 1:
        raise SystemExit(f"Expected one top-level app Info.plist, found {len(apps)}")
    app_info_path = apps[0]
    app_root = app_info_path[:-len("Info.plist")]
    app_plist = plistlib.loads(ipa.read(app_info_path))
    app_executable = app_plist.get("CFBundleExecutable")
    if not app_executable or app_root + app_executable not in names:
        raise SystemExit("Main app executable is missing from IPA")
    if not app_plist.get("CFBundleIdentifier"):
        raise SystemExit("App Info.plist has no bundle identifier")

    extensions = [n for n in names if n.startswith(app_root) and ".appex/Info.plist" in n]
    if len(extensions) != 1:
        raise SystemExit(f"Expected one embedded Safari extension, found {len(extensions)}")
    extension_info_path = extensions[0]
    extension_root = extension_info_path[:-len("Info.plist")]
    extension_plist = plistlib.loads(ipa.read(extension_info_path))
    extension_executable = extension_plist.get("CFBundleExecutable")
    if not extension_executable or extension_root + extension_executable not in names:
        raise SystemExit("Safari extension executable is missing from IPA")
    if extension_plist.get("NSExtension", {}).get("NSExtensionPointIdentifier") != "com.apple.Safari.web-extension":
        raise SystemExit("Embedded extension point is not Safari Web Extension")
    if not extension_plist.get("CFBundleIdentifier"):
        raise SystemExit("Extension Info.plist has no bundle identifier")

    # After esbuild, classifier.js is bundled into content.js, but source-level resources
    # still require the standard extension UI and style files.
    required = [
        "manifest.json", "content.js", "styles.css", "ui.css",
        "popup.html", "popup.js", "options.html", "options.js"
    ]
    missing = [resource for resource in required if extension_root + resource not in names]
    if missing:
        raise SystemExit("Safari extension resources missing from IPA: " + ", ".join(missing))
    manifest = json.loads(ipa.read(extension_root + "manifest.json"))
    if manifest.get("manifest_version") != 3:
        raise SystemExit("Embedded Safari extension manifest is not version 3")
    if not manifest.get("host_permissions") or "<all_urls>" not in manifest["host_permissions"]:
        raise SystemExit("Embedded extension does not request site access")
    if not any(item.get("run_at") == "document_start" and item.get("all_frames") is True
               for item in manifest.get("content_scripts", [])):
        raise SystemExit("Embedded extension is not configured for early all-frame injection")

    content = ipa.read(extension_root + "content.js").decode("utf-8", errors="ignore")
    if "sg-covered" not in content:
        raise SystemExit("Bundled content script is missing cover class wiring")
    if "MobileNetV2" not in content and "nsfwjs" not in content.lower():
        raise SystemExit("Bundled content script does not appear to include the NSFW classifier")

print("IPA app executable, extension executable, manifest, classifier bundle, and required web resources checks passed.")
