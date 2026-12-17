#!/usr/bin/env python3
import plistlib
import sys
import zipfile

path = sys.argv[1]
with zipfile.ZipFile(path) as ipa:
    names = ipa.namelist()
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
    point = extension_plist.get("NSExtension", {}).get("NSExtensionPointIdentifier")
    if point != "com.apple.Safari.web-extension":
        raise SystemExit(f"Unexpected extension point: {point!r}")
    if not extension_plist.get("CFBundleIdentifier"):
        raise SystemExit("Extension Info.plist has no bundle identifier")

print("IPA app executable, embedded extension executable, and extension point checks passed.")
