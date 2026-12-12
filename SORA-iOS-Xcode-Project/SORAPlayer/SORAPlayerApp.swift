import SwiftUI

@main
struct SORAPlayerApp: App {
    var body: some Scene {
        WindowGroup {
            ZStack {
                Color.black.ignoresSafeArea()
                PlayerHostView()
            }
            .preferredColorScheme(.dark)
            .statusBarHidden(false)
        }
    }
}
