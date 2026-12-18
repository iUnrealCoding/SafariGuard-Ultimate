import SwiftUI

@main
struct SafariGuardApp: App {
    var body: some Scene {
        WindowGroup {
            ContentView()
        }
    }
}

struct ContentView: View {
    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 22) {
                    VStack(alignment: .leading, spacing: 10) {
                        Image(systemName: "hand.raised.square.fill")
                            .font(.system(size: 48))
                            .foregroundStyle(.tint)
                        Text("SafariGuard Ultimate")
                            .font(.largeTitle.bold())
                        Text("Maximum stacked local Safari protection")
                            .font(.headline)
                            .foregroundStyle(.secondary)
                    }

                    GroupBox {
                        VStack(alignment: .leading, spacing: 8) {
                            Label("Activate the extension", systemImage: "shield.lefthalf.filled")
                                .font(.headline)
                            Text("Open Settings → Apps → Safari → Extensions, enable SafariGuard, and grant website access (All Websites recommended).")
                                .font(.footnote)
                                .foregroundStyle(.secondary)
                        }
                        .frame(maxWidth: .infinity, alignment: .leading)
                    }

                    VStack(alignment: .leading, spacing: 12) {
                        Text("Setup")
                            .font(.title2.bold())
                        setupStep("1", "Enable SafariGuard in Safari Extensions and allow website access.")
                        setupStep("2", "Keep Strictness on Maximum (default) in extension Settings.")
                        setupStep("3", "Add extra adult domains to the blocklist if needed; use the allowlist only for trusted sites.")
                        setupStep("4", "For strongest device-wide coverage, also enable Screen Time → Content & Privacy → Limit Adult Websites and a family DNS filter (for example Cloudflare 1.1.1.3 or CleanBrowsing).")
                    }

                    GroupBox {
                        VStack(alignment: .leading, spacing: 8) {
                            Label("What this build does", systemImage: "eye.slash")
                                .font(.headline)
                            Text("Media starts covered (fail-closed). A local NSFWJS MobileNetV2Mid classifier may reveal images classified as safe. Explicit, ambiguous, or unreadable media stay covered. Adult domain lists and URL heuristics add extra signals.")
                            Text("This is not clothing-aware (bikini vs ordinary clothes). It cannot make itself undeletable. Pair with Screen Time and DNS for maximum practical protection.")
                                .font(.footnote)
                                .foregroundStyle(.secondary)
                        }
                        .frame(maxWidth: .infinity, alignment: .leading)
                    }

                    VStack(alignment: .leading, spacing: 6) {
                        Label("Privacy", systemImage: "lock.shield")
                            .font(.headline)
                        Text("Classification runs on-device in the extension. SafariGuard does not upload page images to a moderation API. Model weights may be loaded by the NSFWJS runtime on first use unless fully vendored offline.")
                            .font(.footnote)
                            .foregroundStyle(.secondary)
                    }
                }
                .padding()
            }
            .navigationTitle("SafariGuard")
            .navigationBarTitleDisplayMode(.inline)
        }
    }

    private func setupStep(_ number: String, _ detail: String) -> some View {
        HStack(alignment: .top, spacing: 12) {
            Text(number)
                .font(.headline.monospacedDigit())
                .frame(width: 28, height: 28)
                .background(.tint.opacity(0.14), in: Circle())
            Text(detail)
                .font(.body)
        }
    }
}
