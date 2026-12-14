# SORA iOS 18.0 · 1801

This archive contains the Xcode project, its bundled resources and tests. It is a source build candidate. The 17.1.1 unsigned preview reuses the 17.0 (1701) executable and does not include the new native code.

The 17.1.1 hotfix moves the remaining time formatter into the shared scope so previously watched episodes render in both layouts.

## Build and tests

- Open SORA-iOS-Xcode-Project/SORAPlayer.xcodeproj in Xcode 26 or later, select SORAPlayer and an iPhone simulator. Choose an appropriate signing team for a phone. Keep the existing app identifier and signing identity to retain local data.
- Run node Tests/offline18.cjs for local JavaScript fixtures. Run python3 Tests/native18.py with Swift installed for offline native checks.
- The workflow in .github/workflows/build.yml can be started manually on GitHub Actions or on push to codex/sora-18.0. It runs fixtures, builds an unsigned IPA, launches a separate simulator build and exercises the shell using Chrome with mock data. The IPA still requires signing.
- The simulator screenshot checks launch only. A successful probe does not establish that an episode will play.

## Device acceptance checks

1. Launch with stored data from 17. In landscape, choose desktop in the catalog menu. Scroll sections with the rail fixed, open Library, Favorites, Search and Settings, then return to a catalog section. Check both safe areas. Tap Home again to scroll up. Rotate to portrait.
2. Test a known functioning HTTPS page first. With automatic recovery, document the result for an empty page, a bad gateway and a real video failure separately. Verify leaving the site cancels retries. A connection change can reload the page. Signed URLs, authentication, DRM and site errors may prevent playback or seeking. Avoid personal and payment details on public proxies.
3. Check quick and smart audit counts against details, then background and return. iOS controls background duration. The audit checks for an HTTPS 204 response. Site responses and playback are separate signals.
4. Open the same episode twice using tracking variants. Check one history record, latest position, poster priority and fallback. Scrub and check the nearest available captured still. Save a custom landscape track width, rotate and reopen. Verify speed hold, downward lock, skip and the iPhone player on a supported video.
5. Check that ad slots are hidden and normal episode taps are preserved. Verify the last working blocklist survives an invalid update.

## Preview limitations

17.1.1 includes bundled UI, player, history and early shield code. It delays new native site snapshots in landscape. The blank-page prompt requests the existing recovery path on a trusted tap only. Background tasks, proxy diagnostics, candidate ranking, true preview clipping and native ad-rule compilation improvements require a new native build.
