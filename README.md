# SORA iOS 14

Open `SORA-iOS-Xcode-Project/SORAPlayer.xcodeproj` in Xcode. Select SORAPlayer and an iPhone simulator. For devices choose a signing team. The project builds directly from source. The archived ZIPs and versioned overrides at the repository root are historical only.

- Swift host and WebKit bridges live in SORAPlayer. The bundle identifier and persisted data keys remain unchanged.
- Resources/index.html owns the local catalog. Discovery.js mounts the section rail, library filters and on-device search. sora86.js coordinates the local shell and saved state.
- Resources/browser.js provides the shared player geometry, playback controls and episode reporting. shieldEarly.js runs at document start.
- design/Sora.svg is the editable mark. The two opaque AppIcon60 PNGs are included in the target.
- Tests/shell.cjs uses Playwright and fixture origins. Run from a temporary folder with the contents of Resources and shell.cjs, Chrome and playwright-core 1.55 installed, and RUNNER_TEMP set to a directory containing views/. See the workflow for exact commands.

The workflow builds the unsigned IPA and launches a separate simulator build. The simulator screenshot is a launch smoke test. Web tests do not certify third-party streams, network services, native gestures or the Photos picker.
