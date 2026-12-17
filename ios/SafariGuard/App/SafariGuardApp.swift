import SwiftUI

@main struct SafariGuardApp: App {
    var body: some Scene { WindowGroup { ContentView() } }
}
struct ContentView: View {
    var body: some View {
        NavigationStack {
            VStack(alignment: .leading, spacing: 18) {
                Image(systemName: "hand.raised.square.fill").font(.system(size: 48))
                Text("SafariGuard Ultimate").font(.largeTitle.bold())
                Text("Local Safari content filtering").font(.headline)
                Text("Enable SafariGuard in Settings → Apps → Safari → Extensions. Use the extension popup or Settings page to change the mode and local domain blocklist.")
                Text("Strict mode currently covers all detected media. This is fail-closed behavior, not a claim that the app identifies every clothing category.")
                    .foregroundStyle(.secondary)
                Spacer()
            }.padding().navigationTitle("SafariGuard")
        }
    }
}
