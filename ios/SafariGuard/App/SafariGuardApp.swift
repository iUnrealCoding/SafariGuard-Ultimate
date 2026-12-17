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
                        Text("Private, on-device Safari media filtering")
                            .font(.headline)
                            .foregroundStyle(.secondary)
                    }

                    GroupBox {
                        VStack(alignment: .leading, spacing: 8) {
                            Label("Protection status", systemImage: "shield.lefthalf.filled")
                                .font(.headline)
                            Text("Safari extension installed")
                                .font(.subheadline.weight(.semibold))
                            Text("This app cannot read Safari's extension toggle directly. Confirm that SafariGuard is enabled in iOS Settings.")
                                .font(.footnote)
                                .foregroundStyle(.secondary)
                        }
                        .frame(maxWidth: .infinity, alignment: .leading)
                    }

                    VStack(alignment: .leading, spacing: 12) {
                        Text("Setup")
                            .font(.title2.bold())
                        setupStep("1", "Open Settings → Apps → Safari → Extensions.")
                        setupStep("2", "Enable SafariGuard and grant website access.")
                        setupStep("3", "Open Safari, tap the page menu, then SafariGuard to open its controls.")
                        setupStep("4", "Use Settings and blocked sites to maintain your domain blocklist.")
                    }

                    GroupBox {
                        VStack(alignment: .leading, spacing: 8) {
                            Label("Current filtering behavior", systemImage: "eye.slash")
                                .font(.headline)
                            Text("Strict mode covers detected images, video, audio elements, frames, SVG, canvas, and CSS background media. It can hide ordinary photos and graphics.")
                            Text("A validated clothing-aware classifier is not integrated. Bikinis, lingerie, underwear, and revealing outfits are not individually recognized yet. The app does not claim otherwise.")
                                .font(.footnote)
                                .foregroundStyle(.secondary)
                        }
                        .frame(maxWidth: .infinity, alignment: .leading)
                    }

                    VStack(alignment: .leading, spacing: 6) {
                        Label("Privacy", systemImage: "lock.shield")
                            .font(.headline)
                        Text("Page media is processed locally by the extension. The current build does not send images to a remote classifier or include analytics telemetry.")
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
