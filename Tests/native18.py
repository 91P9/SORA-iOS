"""Run pure Swift from the shipping file against offline fixtures on the macOS builder."""
from pathlib import Path
import subprocess, tempfile, sys
root = Path(__file__).resolve().parents[1]
native = (root/'SORA-iOS-Xcode-Project/SORAPlayer/PlayerHostView.swift').read_text()
def section(start, end):
    pos = native.index(start)
    return native[pos:native.index(end, pos)]
policy = (root/'SORA-iOS-Xcode-Project/SORAPlayer/Navigation19.swift').read_text()
code = "import Foundation\n" + policy[policy.index('enum NavigationPolicy19'):policy.index('struct CatalogGroup19')] + "\nstruct Offline {\n"
code += section("    enum ProxyKind:", "    // Public SOCKS5")
code += section("    private struct Health: Codable", "    private let healthKey")
code += section("    private func accepted(code:", "    private final class FeedResults")
code += '''
    func check() {
        for raw in ["127.0.0.1:8080", "192.168.1.1:80", "169.254.1.1:80", "user:pw@1.2.3.4:80", "1.2.3.4:0", "1.2.3.4:65536", "bad"] {
            precondition(Endpoint(raw) == nil)
        }
        precondition(Endpoint("socks5h://1.2.3.4:1080")?.key == "socks5://1.2.3.4:1080")
        precondition(Endpoint("http://1.2.3.4:80")?.kind == .http)
        let now = Date()
        let fast = Health(successes: 4, latency: 0.1, updated: now)
        let slow = Health(successes: 4, latency: 3, updated: now)
        precondition(fast.rank(at: now) > slow.rank(at: now))
        precondition(fast.tier(at: now) == 0 && Health(failures: 5, updated: now).tier(at: now) == 2)
        precondition(fast.tier(at: now.addingTimeInterval(86400 * 7)) == 1)
        func valid(_ data: String, _ mime: String = "text/html", _ media: Bool = false, _ status: Int = 200) -> Bool {
            accepted(code: status, data: Data(data.utf8), mime: mime, media: media)
        }
        precondition(!valid("  ") && !valid("<html><head></head><body> </body></html>"))
        precondition(!valid("an error occurred in the Server Components render"))
        precondition(!valid("<html>error</html>", "text/html", true))
        precondition(!valid("x", "image/jpeg") && !valid("x", "text/html", false, 407))
        precondition(valid("<main>Episodes</main>") && valid("#EXTM3U", "application/vnd.apple.mpegurl", true))
        precondition(!valid("الخدمة غير متاحة"))
        precondition(!valid("<!doctype html><html>gateway</html>", "application/octet-stream", true))
        precondition(NavigationPolicy19.publicPage(URL(string: "https://show.test/watch?ep=40")!))
        for address in ["https://show.test/login", "https://show.test/watch?token=private","https://show.test/user?access_token=foo","https://account.example.net/", "http://show.test/", "https://user:pass@show.test/"] {
            precondition(!NavigationPolicy19.publicPage(URL(string: address)!))
        }
        precondition(NavigationPolicy19.episode(URL(string:"https://show.test/series/?ep=1&utm_source=share#t=120")!) == "https://show.test/series?ep=1")
        print("Offline Swift checks passed")
    }
}
Offline().check()
'''
if '--extract-only' in sys.argv:
    print('Generated Swift fixture bytes',len(code.encode()))
else:
    with tempfile.TemporaryDirectory() as directory:
        p = Path(directory)/'main.swift'
        p.write_text(code)
        subprocess.run(['swift',str(p)],check=True)
