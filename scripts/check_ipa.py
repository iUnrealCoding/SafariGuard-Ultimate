#!/usr/bin/env python3
import plistlib
import sys
import zipfile
path = sys.argv[1]
with zipfile.ZipFile(path) as ipa:
    names = ipa.namelist()
    apps = [n for n in names if n.startswith("Payload/") and n.endswith(".app/Info.plist")]
    if not apps:
        raise SystemExit("IPA is missing Payload/*.app/Info.plist")
    app_plist = plistlib.loads(ipa.read(apps[0]))
    if "CFBundleIdentifier" not in app_plist:
        raise SystemExit("App Info.plist has no bundle identifier")
    extensions = [n for n in names if ".appex/Info.plist" in n]
    if not extensions:
        raise SystemExit("IPA is missing the Safari Web Extension appex")
    ext_plist = plistlib.loads(ipa.read(extensions[0]))
    point = ext_plist.get("NSExtension", {}).get("NSExtensionPointIdentifier")
    if point != "com.apple.Safari.web-extension":
        raise SystemExit(f"Unexpected extension point: {point!r}")
print("IPA structure check passed.")
