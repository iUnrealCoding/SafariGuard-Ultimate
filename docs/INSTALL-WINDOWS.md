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

The IPA from Actions is unsigned. AltStore must sign it with your Apple ID. A free Apple ID signature commonly expires after about seven days and must be refreshed through AltServer.

**Important signing limitation:** Apple's current [Safari Web Extension device-testing instructions](https://developer.apple.com/documentation/safariservices/running-your-safari-web-extension) state that testing on a physical iPhone requires Apple Developer Program membership. Therefore, a free-account AltStore signature is not a verified provisioning path for this Safari extension. A compatible developer provisioning profile may be required for both the containing app and embedded extension. Installing the app icon alone does not prove that SafariGuard can be enabled or run.

After installation, test on a harmless page with ordinary images first. Current Strict mode covers detected media broadly and can hide harmless images. This build does not have the requested clothing-aware classifier.

See [the physical-device acceptance test plan](DEVICE-TEST-PLAN.md) before treating the extension as operational.
