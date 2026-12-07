import SwiftUI

@main
struct SORAPlayerApp: App {
    var body: some Scene {
        WindowGroup {
            ZStack {
                Color(red: 0.06, green: 0.06, blue: 0.09).ignoresSafeArea()
                PlayerHostView()
            }
            .preferredColorScheme(.dark)
            .statusBarHidden(false)
        }
    }
}
