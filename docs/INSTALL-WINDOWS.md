# Install on iPhone using Windows and AltStore

SafariGuard must first be built on a macOS GitHub Actions runner. Windows cannot compile the native iOS app or Safari extension.

1. Open the [SafariGuard Actions page](https://github.com/iUnrealCoding/SafariGuard-Ultimate/actions).
2. Open the latest successful **SafariGuard unsigned IPA** run.
3. Download the `SafariGuard-unsigned-ipa` artifact and extract `SafariGuard-unsigned.ipa`.
4. Install AltServer on Windows from the official AltStore site and connect the iPhone by USB.
5. Use AltServer to install AltStore on the iPhone. Trust the developer profile if iOS asks.
6. In AltStore, choose the downloaded IPA and install SafariGuard.
7. On the iPhone, open Settings → Apps → Safari → Extensions and enable SafariGuard. Grant website access only as needed.

The IPA from Actions is unsigned. AltStore must sign it with your Apple ID. A free Apple ID signature normally expires after about seven days and must be refreshed through AltServer. Keep AltServer available on the same Wi-Fi network or reconnect by USB when refreshing.

If AltStore reports that the app or embedded extension cannot be provisioned, the current Apple ID provisioning profile does not support the required extension. Do not treat the unsigned artifact as installable until this is resolved.
