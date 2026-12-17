# Install on iPhone using Windows and AltStore

SafariGuard must first be built on a macOS GitHub Actions runner. Windows cannot compile the native iOS app or Safari extension.

1. Open the [SafariGuard Actions page](https://github.com/iUnrealCoding/SafariGuard-Ultimate/actions).
2. Open the latest successful **SafariGuard unsigned IPA** run.
3. Download the `SafariGuard-unsigned-ipa` artifact and extract `SafariGuard-unsigned.ipa`.
4. Install AltServer on Windows from the official AltStore site and connect the iPhone by USB.
5. Use AltServer to install AltStore on the iPhone. Trust the developer profile if iOS asks.
6. In AltStore, choose the downloaded IPA and install SafariGuard.
7. On the iPhone, open Settings → Apps → Safari → Extensions and enable SafariGuard.
8. Open Safari's More menu, select SafariGuard, and grant website access. Choose access for all websites if Safari offers that option, or grant access to each site you want protected.
9. Open the extension's Settings and blocked sites page to manage your local blocklist.

The IPA from Actions is unsigned. AltStore must sign it with your Apple ID. A free Apple ID signature normally expires after about seven days and must be refreshed through AltServer. Keep AltServer available on the same Wi-Fi network or reconnect by USB when refreshing.

If AltStore reports that the app or embedded extension cannot be provisioned, the current Apple ID provisioning profile does not support the required extension. Apple's Safari extension development instructions also describe device testing through Xcode with an Apple Developer Program membership. A successful unsigned CI archive does not prove that a particular sideloading profile can activate the extension.

After installation, test on a harmless page with ordinary images first. Current Strict mode covers detected media broadly and can hide harmless images. This build does not have the requested clothing-aware classifier.
