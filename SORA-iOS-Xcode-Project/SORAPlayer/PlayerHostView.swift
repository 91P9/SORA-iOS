import BackgroundTasks
import SwiftUI
import WebKit
import AVFoundation
import Network
import CryptoKit
import PhotosUI
import UniformTypeIdentifiers
import ImageIO

struct PlayerHostView: UIViewControllerRepresentable {
    func makeUIViewController(context: Context) -> BrowserController { BrowserController() }
    func updateUIViewController(_ uiViewController: BrowserController, context: Context) {}
}

final class BrowserController: UIViewController, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler, UIPopoverPresentationControllerDelegate, UIGestureRecognizerDelegate, PHPickerViewControllerDelegate, UIDocumentPickerDelegate {
    private var home: WKWebView!
    private var homeBackSnapshot: UIView?
    private var backPanInProgress = false

    private var browser: WKWebView!
    private var previews: SoraPreviewCapture?
    private let stack = UIStackView()
    private let bar = UIStackView()
    private let barContainer = UIView()
    private let glassBarBackground = UIVisualEffectView(effect: UIBlurEffect(style: .systemUltraThinMaterialDark))
    private let sourceDock = UIVisualEffectView(effect: UIBlurEffect(style: .systemUltraThinMaterialDark))
    private let sourceDockStack = UIStackView()
    private let dockSections = ["home", "recent", "search", "settings"]
    private let dockSelection = UIView()
    private var dockIndex: Int?
    private var resumeRequest: (url: URL, position: Double)?
    private var powerObservers20: [NSObjectProtocol] = []
    private var lastBrowserExit20: TimeInterval?
    private var lastHomeExit20: TimeInterval?
    private var zoomAllowed = true
    private var webDensity: CGFloat = 1
    private var recentPages: [URL: (url: URL, offset: CGPoint, at: Date)] = [:]
    private var restoreOffset: (url: URL, offset: CGPoint)?
    private var temporaryCompatibility = false
    private var returnedToCatalog = false
    private let pageSizesKey = "sora.pageSizes.19"

    private func rememberPage() {
        guard !browser.isHidden, let key = siteRoot, let url = browser.url,
              key.host == url.host, NavigationPolicy19.publicPage(url), !browser.isLoading else { return }
        recentPages[key] = (url, browser.scrollView.contentOffset, Date())
        if recentPages.count > 12, let oldest = recentPages.min(by: { $0.value.at < $1.value.at })?.key {
            recentPages.removeValue(forKey: oldest)
        }
    }

    override func didReceiveMemoryWarning() {
        super.didReceiveMemoryWarning()
        recentPages.removeAll()
        previews?.cancelPending20()
        if let browser, browser.isHidden { browser.loadHTMLString("", baseURL: nil); siteRoot = nil }
    }

    private func applyPageSize(_ url: URL?) {
        let sizes = UserDefaults.standard.dictionary(forKey: pageSizesKey) as? [String:Double] ?? [:]
        let value = sizes[url?.host?.lowercased() ?? ""].map { CGFloat($0) } ?? webDensity
        guard value.isFinite else { return }
        let target = min(1.8, max(0.45, value))
        if abs(browser.pageZoom - target) > 0.001 { browser.pageZoom = target }
    }

    @objc private func switchSite19() {
        guard !browser.isHidden, presentedViewController == nil else { return }
        home.evaluateJavaScript("window.soraPickerSnapshot19?.() || window.soraCatalogSnapshot()") { [weak self] result, _ in
            guard let self, !self.browser.isHidden, self.presentedViewController == nil,
                  let text = result as? String, let data = text.data(using: .utf8),
                  let groups = try? JSONDecoder().decode([CatalogGroup19].self, from: data) else { return }
            let picker = SitePicker19(groups: groups, selected: self.siteRoot) { [weak self] url in
                guard let self, !self.browser.isHidden, url != self.siteRoot else { return }
                self.open(url)
                self.home.callAsyncJavaScript("recordRecent(url)", arguments: ["url": url.absoluteString], in: nil, in: .page, completionHandler: nil)
            }
            let host = UIHostingController(rootView: picker)
            host.view.backgroundColor = .clear
            host.modalPresentationStyle = .pageSheet
            host.sheetPresentationController?.detents = [.medium(), .large()]
            host.sheetPresentationController?.prefersGrabberVisible = true
            self.present(host, animated: true)
        }
    }

    private func saveForLater19() {
        guard let url = browser.url, NavigationPolicy19.publicPage(url), url.path.count > 1 || url.query != nil else {
            notice("افتح صفحة العمل أو الحلقة أولًا"); return
        }
        let payload = ["url": url.absoluteString, "title": String((browser.title ?? url.host ?? "حلقة").prefix(180))]
        home.callAsyncJavaScript("return window.soraSaveLater19?.(item) ?? false", arguments: ["item":payload], in: nil, in: .page) { [weak self] result in
            let ok = (try? result.get()) as? Bool
            self?.notice(ok == true ? "حُفظت في المشاهدة لاحقًا" : "تعذّر الحفظ في المكتبة")
        }
    }

    @objc private func pullSite19(_ control: UIRefreshControl) {
        control.endRefreshing()
        if !cinema && !recoveryRunning { refresh() }
    }

    private var dockFeedback = UISelectionFeedbackGenerator()
    private var searchTasks: [String: Task<Void, Never>] = [:]
    private var backgroundWork: [String: UIBackgroundTaskIdentifier] = [:]
    private var interruptedAuditAction: String?
    private var proxyAuditSnapshot = ("idle", 0, 0, 0, 0)
    private var adRefreshState = "idle"
    private var adRefreshUserInitiated = false
    private lazy var searchSession: URLSession = {
        let config = URLSessionConfiguration.ephemeral
        config.httpShouldSetCookies = false
        config.httpCookieStorage = nil
        config.urlCredentialStorage = nil
        config.urlCache = nil
        config.timeoutIntervalForRequest = 12
        config.timeoutIntervalForResource = 15
        return URLSession(configuration: config, delegate: SoraSearchRedirectPolicy(), delegateQueue: nil)
    }()
    private let sourceDockRestore = UIButton(type: .system)
    private var sourceDockCollapsed = false
    private let titleLabel = UILabel()
    private weak var refreshButton: UIButton?
    private var refreshNavigation: WKNavigation?
    private var refreshWatchdog: DispatchWorkItem?
    private let chromeGlassKey99 = "sora.chromeGlass.v99"
    private var chromeGlassLevel99: CGFloat = 62
    private var cinema = false
    private var originalURL: URL?
    private var siteRoot: URL?
    private let automaticConnection = SORAAutomaticConnection()
    private var proxyFeedRefreshTimer: Timer?
    private var recoveryRunning = false
    private var proxyInUse = false
    private var recoveryCount = 0
    private var pageLoaded = false
    private var pendingPageURL: URL?
    private var pageGeneration = 0 {
        didSet { pendingStudy = nil; lastHTTPStudy = nil }
    }
    private let study = DiagnosticLog19()
    // Ephemeral correlation only. Clear on a distinct navigation or a new playback.
    private var pendingStudy: (id: UUID, key: String, reloading: Bool)?
    private var lastHTTPStudy: URL?

    private func showStudy19() {
        guard presentedViewController == nil else { return }
        let page = browser.isHidden ? nil : (pendingPageURL ?? browser.url)
        let view = StudyPanel19(log:study,page:page,viaProxy:page == nil ? nil : proxyInUse)
        let host = UIHostingController(rootView:view)
        host.modalPresentationStyle = .pageSheet
        host.sheetPresentationController?.detents = [.large()]
        host.sheetPresentationController?.prefersGrabberVisible = true
        present(host,animated:true) {
            #if targetEnvironment(simulator)
            if ProcessInfo.processInfo.arguments.contains("--sora-study-smoke"),
               let dir = FileManager.default.urls(for:.cachesDirectory,in:.userDomainMask).first {
                try? Data("visible".utf8).write(to:dir.appendingPathComponent("sora-study-visible"),options:.atomic)
            }
            #endif
        }
    }

    @discardableResult
    private func noteIssue(_ issue: Issue19, at url: URL? = nil) -> UUID? {
        guard study.enabled, !browser.isHidden else { return nil }
        return study.record(issue,url:url ?? pendingPageURL ?? browser.url,viaProxy:proxyInUse)
    }
    private var lastAssist17 = Date.distantPast
    private var lastMediaRecovery = Date.distantPast
    private var mediaRecoveryKey: String?
    private let session: URLSession = {
        let c = URLSessionConfiguration.ephemeral
        c.timeoutIntervalForRequest = 12; c.timeoutIntervalForResource = 18
        c.httpMaximumConnectionsPerHost = 2; c.httpShouldSetCookies = false
        return URLSession(configuration: c)
    }()
    // SORA 8.6: native WebKit resource filtering, independent from page JavaScript.
    // Only confirmed advertising hosts are matched. Streaming hosts, media URLs,
    // authentication and publisher domains are deliberately left untouched.
    private static let nativeAdHosts: Set<String> = [
        "2mdn.net",
        "a-ads.com",
        "a.mgid.com",
        "ad-delivery.net",
        "ad-maven.com",
        "ad.doubleclick.net",
        "adcash.com",
        "adcolony.com",
        "adexchangeclear.com",
        "adform.net",
        "adinplay.com",
        "adition.com",
        "adkernel.com",
        "admaven.com",
        "adnetworkperformance.com",
        "adnium.com",
        "adnxs.com",
        "adorika.net",
        "adpushup.com",
        "adroll.com",
        "ads.exoclick.com",
        "ads.facebook.com",
        "adservice.google.com",
        "adserver.adtech.de",
        "ads.pubmatic.com",
        "ads.tremorhub.com",
        "ads.yahoo.com",
        "adsafeprotected.com",
        "adsco.re",
        "adskeeper.co.uk",
        "adsmoloco.com",
        "adspop.me",
        "adsrvr.org",
        "adsterra.com",
        "adsterra.network",
        "adtng.com",
        "advertising.com",
        "adxadserv.com",
        "applovin.com",
        "applvn.com",
        "bidvertiser.com",
        "cdn.taboola.com",
        "chartboost.com",
        "clickadu.com",
        "clickaine.com",
        "clicktripz.com",
        "cpmstar.com",
        "criteo.com",
        "directadvert.ru",
        "doubleclick.net",
        "exoclick.com",
        "exosrv.com",
        "googleads.g.doubleclick.net",
        "googleadservices.com",
        "googlesyndication.com",
        "googletagservices.com",
        "highcpmrevenuegate.com",
        "hilltopads.com",
        "inmobi.com",
        "ironsrc.com",
        "juicyads.com",
        "media.net",
        "mgid.com",
        "magsrv.com",
        "monetag.com",
        "monetagcdn.com",
        "onclck.net",
        "onclckads.net",
        "onclicka.com",
        "onclickads.net",
        "onclickmega.com",
        "onetag-sys.com",
        "openx.net",
        "outbrain.com",
        "pagead2.googlesyndication.com",
        "popads.net",
        "popcash.net",
        "popunder.net",
        "popunderjs.com",
        "propellerads.com",
        "pubmatic.com",
        "pushground.com",
        "quantserve.com",
        "richads.com",
        "rubiconproject.com",
        "s.adroll.com",
        "serving-sys.com",
        "smartadserver.com",
        "static.ads-twitter.com",
        "taboola.com",
        "trafficjunky.net",
        "trafficstars.com",
        "unityads.unity3d.com",
        "vungle.com",
        "yllix.com",
        "zdtag.com",
        "zeropark.com"
    ]
    private static func isAdvertisingHost(_ hostname: String?) -> Bool {
        guard let name = hostname?.lowercased(), !name.isEmpty else { return false }
        return nativeAdHosts.contains(name) || nativeAdHosts.contains(where: { name.hasSuffix("." + $0) })
    }
    private let blockedDomainsKey = "sora.customBlockedDomains.v87"
    private let blockedPathsKey = "sora.customBlockedPaths.v88"
    private var customPaths: [String] { UserDefaults.standard.stringArray(forKey: blockedPathsKey) ?? [] }
    private var lastPopup: URL?
    private var shieldRevision = 0
    private var shieldReady = false
    private var activeShield: WKContentRuleList?
    private var customDomains: [String] { UserDefaults.standard.stringArray(forKey: blockedDomainsKey) ?? [] }
    private static func normalizedBlockDomain(_ raw: String) -> String? {
        let value = raw.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !value.isEmpty, value.utf8.count <= 16384 else { return nil }
        let address = value.hasPrefix("//") ? "https:" + value : (value.contains("://") ? value : "https://" + value)
        guard let components = URLComponents(string: address),
              ["http", "https"].contains(components.scheme?.lowercased() ?? ""),
              components.user == nil, components.password == nil,
              let host = components.url?.host?.lowercased().trimmingCharacters(in: CharacterSet(charactersIn: ".")),
              host.count <= 253, host.contains("."),
              host.split(separator: ".", omittingEmptySubsequences: false).allSatisfy({ label in
                  !label.isEmpty && label.count <= 63 && label.first != "-" && label.last != "-" &&
                  label.utf8.allSatisfy { (97...122).contains($0) || (48...57).contains($0) || $0 == 45 }
              }) else { return nil }
        return host
    }
    private func isBlockedHost(_ host: String?) -> Bool {
        guard let host = host?.lowercased().trimmingCharacters(in: CharacterSet(charactersIn: ".")) else { return false }
        return Self.isAdvertisingHost(host) || customDomains.contains { host == $0 || host.hasSuffix("." + $0) }
    }
    // Path rules omit query and fragment so rotating ad tokens do not evade the rule.
    private static func normalizedBlockPath(_ raw: String) -> String? {
        guard let host = normalizedBlockDomain(raw),
              let parts = URLComponents(string: raw.trimmingCharacters(in: .whitespacesAndNewlines)),
              ["http", "https"].contains(parts.scheme?.lowercased() ?? ""),
              parts.port == nil || parts.port == 80 || parts.port == 443 else { return nil }
        let path = parts.percentEncodedPath
        guard path.hasPrefix("/"), path.count > 1, path.utf8.count <= 512,
              path.utf8.allSatisfy({ $0 >= 33 && $0 <= 126 }) else { return nil }
        return host + path
    }
    private func isBlockedURL(_ url: URL?) -> Bool {
        guard let url = url else { return false }
        if isBlockedHost(url.host) { return true }
        guard let path = Self.normalizedBlockPath(url.absoluteString) else { return false }
        return customPaths.contains { path.lowercased().hasPrefix($0.lowercased()) }
    }
    private func rememberPopup(_ url: URL) {
        guard ["http", "https"].contains(url.scheme?.lowercased() ?? ""), Self.normalizedBlockDomain(url.absoluteString) != nil else { return }
        lastPopup = url
    }
    private func publishShield(_ message: String = "") {
        let popup = lastPopup.flatMap { Self.normalizedBlockPath($0.absoluteString) ?? Self.normalizedBlockDomain($0.absoluteString) } ?? ""
        home?.callAsyncJavaScript("window.soraBlocklistUpdate?.(domains,ready,message,paths,popup)", arguments: ["domains": customDomains, "ready": shieldReady && baselineShield != nil, "message": message, "paths": customPaths, "popup": popup], in: nil, in: .page, completionHandler: nil)
    }
    private func keepWorking(_ name: String, expiration: @escaping () -> Void) {
        guard backgroundWork[name] == nil else { return }
        let id = UIApplication.shared.beginBackgroundTask(withName: "SORA." + name) { [weak self] in
            self?.finishBackgroundWork(name)
            expiration()
        }
        if id != .invalid { backgroundWork[name] = id }
    }

    private func finishBackgroundWork(_ name: String) {
        if let id = backgroundWork.removeValue(forKey: name) { UIApplication.shared.endBackgroundTask(id) }
    }

    private func showActivity(_ text: String) {
        home?.callAsyncJavaScript("window.publishActivity112?.(text)", arguments: ["text":text],
                                  in: nil, in: .page, completionHandler: nil)
    }

    private var scanMode17 = ""
    private var task16: BGTask?
    private var registered16 = false
    private var scanID16: String { (Bundle.main.bundleIdentifier ?? "com.sora.animeatlas") + ".scan" }
    private func startActivity16() {
        guard #available(iOS 26.0, *), UIApplication.shared.applicationState == .active else { return }
        if !registered16 {
            registered16 = BGTaskScheduler.shared.register(forTaskWithIdentifier: scanID16, using: .main) { [weak self] task in
                guard let self, let job = task as? BGContinuedProcessingTask,
                      ["loading","running"].contains(self.proxyAuditSnapshot.0) else {
                    task.setTaskCompleted(success: false); return
                }
                self.task16 = job
                self.scanMode17 = "يدعم المتابعة بالخلفية"
                self.handleProxyAudit(["action":"status"])
                if job.progress.totalUnitCount <= 0 { job.progress.totalUnitCount = 100 }
                job.expirationHandler = { [weak self, weak job] in
                    DispatchQueue.main.async {
                        guard let self, let job, self.task16 === job else { return }
                        self.handleProxyAudit(["action":"cancel"])
                    }
                }
            }
        }
        guard registered16 else { return }
        let request = BGContinuedProcessingTaskRequest(identifier: scanID16, title: "SORA", subtitle: "فحص الاتصال")
        request.strategy = .fail
        do {
            try BGTaskScheduler.shared.submit(request)
            scanMode17 = "بانتظار موافقة النظام"
        } catch { scanMode17 = "داخل التطبيق · تعذّر تمديد وقت الخلفية" }
    }

    private func publishProxyAudit(_ state: String, total: Int, checked: Int, live: Int, quarantined: Int) {
        proxyAuditSnapshot = (state,total,checked,live,quarantined)
        if #available(iOS 26.0, *), let job = task16 as? BGContinuedProcessingTask {
            if total > 0 {
                job.progress.totalUnitCount = Int64(total)
                job.progress.completedUnitCount = Int64(checked)
            }
            if !["loading","running"].contains(state) {
                task16 = nil
                job.setTaskCompleted(success: state == "finished")
            }
        }
        if state != "loading" && state != "running" { finishBackgroundWork("proxies") }
        home?.callAsyncJavaScript("window.soraProxyAuditUpdate?.(state,total,checked,live,quarantined,mode,details)",
                                  arguments: ["mode": scanMode17, "details": automaticConnection.auditDetails.merging(["playback19": automaticConnection.verifiedRoutes]) { _, new in new }, "state": state, "total": total, "checked": checked, "live": live, "quarantined": quarantined],
                                  in: nil, in: .page, completionHandler: nil)
    }

    private func handleProxyAudit(_ body: Any) {
        guard let request = body as? [String: String], let action = request["action"] else { return }
        switch action {
        case "cancel":
            interruptedAuditAction = nil
            automaticConnection.cancelProxyAudit()
            publishProxyAudit("cancelled", total: 0, checked: 0, live: 0, quarantined: 0)
        case "start", "quick":
            guard !["loading","running"].contains(proxyAuditSnapshot.0) else { return }
            scanMode17 = "داخل التطبيق"
            interruptedAuditAction = nil
            if action == "start" { startActivity16() }
            keepWorking("proxies") { [weak self] in
                guard let self else { return }
                if self.task16 != nil { return }
                self.automaticConnection.pause16()
                self.interruptedAuditAction = action
                let (_,total,checked,live,quarantined) = self.proxyAuditSnapshot
                self.publishProxyAudit("paused", total: total, checked: checked, live: live, quarantined: quarantined)
            }
            automaticConnection.auditAllProxies(quick: action == "quick") { [weak self] state, total, checked, live, quarantined in
                self?.publishProxyAudit(state, total: total, checked: checked, live: live, quarantined: quarantined)
            }
        case "status":
            let (state,total,checked,live,quarantined) = proxyAuditSnapshot
            publishProxyAudit(state, total: total, checked: checked, live: live, quarantined: quarantined)
        case "manualList", "manualAdd", "manualRemove":
            let message = automaticConnection.updateManualProxy(action: action, value: request["value"] ?? "")
            home?.callAsyncJavaScript("window.soraManualProxies?.(values,message)",
                                      arguments: ["values":automaticConnection.manualProxies, "message":message],
                                      in: nil, in: .page, completionHandler: nil)
        default: break
        }
    }
    private var baselineShield: WKContentRuleList?
    private var baselineCompiling = false
    private let remoteAdHostsKey = "sora.remoteAdHosts.v96"
    private let remoteAdListUpdatedKey = "sora.remoteAdListUpdated.v96"
    private let remoteAdListURL = URL(string: "https://raw.githubusercontent.com/hagezi/dns-blocklists/main/wildcard/popupads-onlydomains.txt")!
    private let extraAdURL123 = URL(string: "https://adguardteam.github.io/AdGuardSDNSFilter/Filters/filter.txt")!
    private let extraAdHostsKey123 = "sora.adguardHosts123"
    private let extraAdUpdatedKey123 = "sora.adguardUpdated123"
    private let extraAdEnabledKey123 = "sora.adguardEnabled123"
    private var extraAdRefreshing123 = false
    private var extraAdEnabled123: Bool { UserDefaults.standard.bool(forKey: extraAdEnabledKey123) }
    private var extraAdHosts123: [String] {
        extraAdEnabled123 ? UserDefaults.standard.stringArray(forKey: extraAdHostsKey123) ?? [] : []
    }

    private func publishExtraAd123(_ message: String = "") {
        let last = (UserDefaults.standard.object(forKey: extraAdUpdatedKey123) as? Date)?.timeIntervalSince1970 ?? 0
        home?.callAsyncJavaScript("window.soraAdExtra123?.(enabled,busy,last,message)", arguments: [
            "enabled": extraAdEnabled123, "busy": extraAdRefreshing123, "last": last, "message": message
        ], in: nil, in: .page, completionHandler: nil)
    }

    private func refreshExtraAd123(force: Bool = false) {
        guard extraAdEnabled123, !extraAdRefreshing123 else { publishExtraAd123(); return }
        let updated = UserDefaults.standard.object(forKey: extraAdUpdatedKey123) as? Date ?? .distantPast
        guard force || Date().timeIntervalSince(updated) >= 43200 else { return }
        guard !baselineCompiling else {
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.6) { [weak self] in self?.refreshExtraAd123(force: force) }
            return
        }
        extraAdRefreshing123 = true
        publishExtraAd123()
        let request = URLRequest(url: extraAdURL123, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 12)
        session.dataTask(with: request) { [weak self] data, response, error in
            let status = (response as? HTTPURLResponse)?.statusCode ?? 0
            let hosts: [String]? = {
                guard error == nil, status == 200, let data, data.count <= 6_500_000,
                      let text = String(data: data, encoding: .utf8) else { return nil }
                var targets = Set<String>(), exceptions = Set<String>()
                for raw in text.split(whereSeparator: \.isNewline) {
                    let line = raw.trimmingCharacters(in: .whitespacesAndNewlines)
                    let exempt = line.hasPrefix("@@||")
                    guard exempt || line.hasPrefix("||") else { continue }
                    let parts = line.dropFirst(exempt ? 4 : 2).split(separator: "^", maxSplits: 1, omittingEmptySubsequences: false)
                    guard parts.count == 2, !parts[0].contains("*"),
                          let domain = Self.normalizedBlockDomain(String(parts[0])) else { continue }
                    if exempt { exceptions.insert(domain) }
                    else if parts[1].isEmpty { targets.insert(domain) }
                }
                let protected = Set(exceptions.flatMap { domain in
                    let parts = domain.split(separator: ".")
                    return parts.indices.dropLast().map { parts[$0...].joined(separator: ".") }
                })
                let safe = targets.filter { domain in
                    guard !protected.contains(domain) else { return false }
                    let parts = domain.split(separator: ".")
                    return !parts.indices.dropLast().contains { exceptions.contains(parts[$0...].joined(separator: ".")) }
                }
                return safe.count >= 100 ? Array(safe.sorted().prefix(6500)) : nil
            }()
            DispatchQueue.main.async {
                guard let self else { return }
                self.extraAdRefreshing123 = false
                guard self.extraAdEnabled123 else { self.publishExtraAd123(); return }
                if status == 410 {
                    UserDefaults.standard.removeObject(forKey: self.extraAdHostsKey123)
                    UserDefaults.standard.removeObject(forKey: self.extraAdUpdatedKey123)
                    UserDefaults.standard.set(false, forKey: self.extraAdEnabledKey123)
                    self.rebuildAdSources123()
                    self.publishExtraAd123("أوقف المصدر قائمته.")
                } else if let hosts {
                    self.rebuildAdSources123(extra: hosts) { [weak self] ok in
                        guard let self else { return }
                        if ok, self.extraAdEnabled123 {
                            UserDefaults.standard.set(hosts, forKey: self.extraAdHostsKey123)
                            UserDefaults.standard.set(Date(), forKey: self.extraAdUpdatedKey123)
                        }
                        self.publishExtraAd123(ok ? "" : "تعذر تركيب القواعد المحدّثة.")
                    }
                } else {
                    self.publishExtraAd123("تعذّر تحديث المصدر. تبقى القواعد المحفوظة فعّالة.")
                }
            }
        }.resume()
    }

    private func rebuildAdSources123(extra: [String]? = nil, completion: ((Bool) -> Void)? = nil) {
        guard !baselineCompiling else {
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.6) { [weak self] in
                self?.rebuildAdSources123(extra: extra, completion: completion)
            }
            return
        }
        let cache = UserDefaults.standard.stringArray(forKey: remoteAdHostsKey) ??
            UserDefaults.standard.stringArray(forKey: "sora.remoteAdHosts.v95") ?? []
        compileShield(cache, extra: extra) { completion?($0) }
    }

    nonisolated private static func domainShieldRule(_ hostname: String) -> [String: Any] {
        let escaped = NSRegularExpression.escapedPattern(for: hostname)
        return ["trigger": ["url-filter": "^https?://([^/:@?#]+\\.)?" + escaped + "[/:?#]"], "action": ["type": "block"]]
    }
    private func installBaselineShield() {
        guard baselineShield == nil, !baselineCompiling else { return }
        let cached = UserDefaults.standard.stringArray(forKey: remoteAdHostsKey) ??
            UserDefaults.standard.stringArray(forKey: "sora.remoteAdHosts.v95") ?? []
        compileShield(cached) { [weak self] ok in
            if !ok && !cached.isEmpty { self?.compileShield([]) { _ in } }
        }
    }

    private func compileShield(_ remote: [String], extra: [String]? = nil, completion: @escaping (Bool) -> Void) {
        // A baseline refresh and the optional filter can finish downloading together.
        // Serialize commits and keep the last good rules active throughout.
        guard !baselineCompiling else {
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.35) { [weak self] in
                self?.compileShield(remote, extra: extra, completion: completion)
            }
            return
        }
        baselineCompiling = true
        let builtIn = Self.nativeAdHosts
        let optional = extraAdEnabled123 ? (extra ?? extraAdHosts123) : []
        DispatchQueue.global(qos: .utility).async { [weak self] in
            let domains = Set(builtIn).union(remote).union(optional)
            let rules = domains.sorted().map { Self.domainShieldRule($0) }
            guard let payload = try? JSONSerialization.data(withJSONObject: rules, options: .sortedKeys),
                  let encoded = String(data: payload, encoding: .utf8) else {
                DispatchQueue.main.async { self?.baselineCompiling = false; completion(false) }
                return
            }
            let hash = SHA256.hash(data: payload).prefix(12).map { String(format: "%02x", $0) }.joined()
            let name = "sora-ad-shield-112-" + hash
            DispatchQueue.main.async {
                guard let self else { return }
                WKContentRuleListStore.default().compileContentRuleList(forIdentifier: name, encodedContentRuleList: encoded) { [weak self] list, _ in
                    DispatchQueue.main.async {
                        guard let self else { return }
                        self.baselineCompiling = false
                        guard let list else { completion(false); return }
                        let controller = self.browser.configuration.userContentController
                        if let old = self.baselineShield { controller.remove(old) }
                        controller.add(list)
                        self.baselineShield = list
                        self.publishShield()
                        completion(true)
                    }
                }
            }
        }
    }

    private func publishAdRefresh() {
        let last = (UserDefaults.standard.object(forKey: remoteAdListUpdatedKey) as? Date)?.timeIntervalSince1970 ?? 0
        home?.callAsyncJavaScript("window.soraAdRefresh112?.(state,last)",
                                  arguments: ["state":adRefreshState,"last":last], in: nil, in: .page, completionHandler: nil)
    }

    private func refreshRemoteAdShieldIfNeeded(force: Bool = false) {
        let last = (UserDefaults.standard.object(forKey: remoteAdListUpdatedKey) as? Date) ?? .distantPast
        if force { adRefreshUserInitiated = true }
        guard adRefreshState != "loading" else { publishAdRefresh(); return }
        guard !baselineCompiling else {
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) { [weak self] in self?.refreshRemoteAdShieldIfNeeded(force: force) }
            return
        }
        if !force { refreshExtraAd123() }
        guard force || Date().timeIntervalSince(last) >= 43200 else { return }
        adRefreshState = "loading"
        publishAdRefresh()
        keepWorking("ad-blocklist") { [weak self] in self?.showActivity("تحديث الحجب بانتظار الرجوع لسورا") }
        let request = URLRequest(url: remoteAdListURL, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 12)
        session.dataTask(with: request) { [weak self] data, response, error in
            var parsed = Set<String>()
            if error == nil, (response as? HTTPURLResponse)?.statusCode == 200,
               let data, data.count <= 6_500_000, let text = String(data: data, encoding: .utf8) {
                for raw in text.split(whereSeparator: \.isNewline).prefix(50000) {
                    let line = raw.trimmingCharacters(in: .whitespacesAndNewlines)
                    if !line.hasPrefix("#"), !line.hasPrefix("!"), let host = Self.normalizedBlockDomain(line) {
                        parsed.insert(host)
                    }
                    if parsed.count >= 25000 { break }
                }
            }
            let candidate = parsed.sorted()
            DispatchQueue.main.async {
                guard let self else { return }
                guard candidate.count >= 1000 else { self.finishAdRefresh(false); return }
                let previous = UserDefaults.standard.stringArray(forKey: self.remoteAdHostsKey)
                if candidate == previous, self.baselineShield != nil { self.finishAdRefresh(true); return }
                self.compileShield(candidate) { [weak self] ok in
                    guard let self else { return }
                    if ok { UserDefaults.standard.set(candidate, forKey: self.remoteAdHostsKey) }
                    self.finishAdRefresh(ok)
                }
            }
        }.resume()
    }

    private func finishAdRefresh(_ ok: Bool) {
        if ok { UserDefaults.standard.set(Date(), forKey: remoteAdListUpdatedKey) }
        finishBackgroundWork("ad-blocklist")
        if !ok { study.record(.filters) }
        adRefreshState = ok ? "finished" : "failed"
        publishAdRefresh()
        if adRefreshUserInitiated { showActivity(ok ? "اكتمل تحديث الحجب" : "تعذّر تحديث الحجب") }
        adRefreshUserInitiated = false
    }
    private func installNativeShield() {
        installBaselineShield()
        shieldRevision += 1
        let revision = shieldRevision
        shieldReady = false
        let controller = browser.configuration.userContentController
        // Remove the obsolete custom rules immediately. Native navigation still uses the saved list.
        if let previous = activeShield { controller.remove(previous); activeShield = nil }
        var rules = customDomains.sorted().map { Self.domainShieldRule($0) }
        for entry in customPaths {
            guard let slash = entry.firstIndex(of: "/") else { continue }
            let host = NSRegularExpression.escapedPattern(for: String(entry[..<slash]))
            let path = NSRegularExpression.escapedPattern(for: String(entry[slash...]))
            rules.append(["trigger": ["url-filter": "^https?://" + host + "(:[0-9]+)?" + path], "action": ["type": "block"]])
        }
        if rules.isEmpty { shieldReady = true; return }
        guard let payload = try? JSONSerialization.data(withJSONObject: rules),
              let encoded = String(data: payload, encoding: .utf8) else { return }
        WKContentRuleListStore.default().compileContentRuleList(
            forIdentifier: "sora-native-custom-93", encodedContentRuleList: encoded
        ) { [weak self] result, error in
            DispatchQueue.main.async {
                guard let self = self, revision == self.shieldRevision else { return }
                guard let result = result else {
                    self.publishShield("تعذر تحديث تصفية الموارد. حظر التنقل لا يزال يعمل.")
                    print("SORA AdShield rule compilation failed:", error as Any)
                    return
                }
                self.browser.configuration.userContentController.add(result)
                self.activeShield = result
                self.shieldReady = true
                self.publishShield("تم تحديث قواعد الحظر")
            }
        }
    }
    private func handleBlocklist(_ body: Any) {
        guard let request = body as? [String: String], let action = request["action"] else { return }
        if action == "list" { publishShield(); return }
        if action == "refreshStatus" { publishAdRefresh(); return }
        if action == "refresh" {
            refreshRemoteAdShieldIfNeeded(force: true)
            refreshExtraAd123(force: true)
            return
        }
        if action == "extraStatus" { publishExtraAd123(); return }
        if action == "enableExtra" || action == "disableExtra" {
            let enabled = action == "enableExtra"
            UserDefaults.standard.set(enabled, forKey: extraAdEnabledKey123)
            rebuildAdSources123()
            if enabled { refreshExtraAd123(force: true) }
            publishExtraAd123()
            return
        }
        if action == "removeStored" || action == "removeRelated" {
            guard let entry = request["value"], let type = request["type"],
                  ["domain", "path"].contains(type) else { return }
            var domains = customDomains
            var paths = customPaths
            guard (type == "domain" ? domains.contains(entry) : paths.contains(entry)) else {
                publishShield("القاعدة غير موجودة أو حُذفت مسبقًا"); return
            }
            let host = String(entry.split(separator: "/", maxSplits: 1)[0]).lowercased()
            if action == "removeRelated" {
                domains.removeAll { $0 == host || $0.hasSuffix("." + host) }
                paths.removeAll { path in
                    let name = String(path.split(separator: "/", maxSplits: 1)[0]).lowercased()
                    return name == host || name.hasSuffix("." + host)
                }
            } else if type == "domain" { domains.removeAll { $0 == entry } }
            else { paths.removeAll { $0 == entry } }
            UserDefaults.standard.set(domains.sorted(), forKey: blockedDomainsKey)
            UserDefaults.standard.set(paths.sorted(), forKey: blockedPathsKey)
            installNativeShield()
            let remaining = domains.contains { host == $0 || host.hasSuffix("." + $0) }
                || paths.contains { $0.hasPrefix(host + "/") }
            publishShield(remaining ? "تم حذف القاعدة؛ توجد قواعد مخصصة أخرى لهذا النطاق" : "تم حذف الحظر المخصص؛ جارٍ تحديث التصفية")
            return
        }
        if action == "edit" {
            guard let old = request["old"], let oldType = request["oldType"],
                  let raw = request["value"], let newType = request["type"],
                  ["domain", "path"].contains(oldType), ["domain", "path"].contains(newType) else { return }
            var domains = customDomains
            var paths = customPaths
            if oldType == "path" {
                guard paths.contains(old) else { publishShield("القاعدة غير موجودة"); return }
                paths.removeAll { $0 == old }
            } else {
                guard domains.contains(old) else { publishShield("القاعدة غير موجودة"); return }
                domains.removeAll { $0 == old }
            }
            // Validate the replacement before saving either list, preserving the original on error.
            if newType == "path" {
                guard let path = Self.normalizedBlockPath(raw) else { publishShield("أدخل رابطًا كاملًا يحتوي على مسار"); return }
                guard !paths.contains(path) else { publishShield("المسار موجود بالفعل"); return }
                guard paths.count < 200 else { publishShield("الحد الأقصى 200 مسار"); return }
                paths.append(path)
            } else {
                guard let host = Self.normalizedBlockDomain(raw) else { publishShield("أدخل نطاقًا صالحًا"); return }
                guard !Self.isAdvertisingHost(host) else { publishShield("هذا النطاق محظور تلقائيًا بالفعل"); return }
                guard !domains.contains(host) else { publishShield("النطاق موجود بالفعل"); return }
                guard domains.count < 200 else { publishShield("الحد الأقصى 200 نطاق"); return }
                domains.append(host)
            }
            UserDefaults.standard.set(domains.sorted(), forKey: blockedDomainsKey)
            UserDefaults.standard.set(paths.sorted(), forKey: blockedPathsKey)
            installNativeShield()
            publishShield("تم تعديل قاعدة الحظر وحفظها، جارٍ تحديث القواعد")
            return
        }
        if action == "addPath" || action == "removePath" {
            guard let raw = request["value"], let path = Self.normalizedBlockPath(raw) else { publishShield("أدخل رابطًا كاملًا يحتوي على مسار، وليس الصفحة الرئيسية"); return }
            var paths = customPaths
            if action == "addPath" {
                guard !paths.contains(path) else { publishShield("المسار موجود بالفعل"); return }
                guard paths.count < 200 else { publishShield("الحد الأقصى 200 مسار"); return }
                paths.append(path)
            } else { paths.removeAll { $0 == path } }
            UserDefaults.standard.set(paths.sorted(), forKey: blockedPathsKey)
            installNativeShield(); publishShield("تم الحفظ، جارٍ تحديث قواعد الحظر"); return
        }
        guard let raw = request["value"], let host = Self.normalizedBlockDomain(raw) else { publishShield("أدخل رابط HTTP أو HTTPS أو نطاقًا صالحًا"); return }
        var domains = customDomains
        if action == "add" {
            if Self.isAdvertisingHost(host) { publishShield("هذا النطاق محظور تلقائيًا بالفعل"); return }
            if domains.contains(host) { publishShield("النطاق موجود بالفعل"); return }
            guard domains.count < 200 else { publishShield("الحد الأقصى 200 نطاق"); return }
            domains.append(host)
        } else if action == "remove" { domains.removeAll { $0 == host } }
        else { return }
        UserDefaults.standard.set(domains.sorted(), forKey: blockedDomainsKey)
        installNativeShield()
        publishShield("تم الحفظ، جارٍ تحديث قواعد الحظر")
    }
    private var systemPower19: Bool {
        let info = ProcessInfo.processInfo
        return info.isLowPowerModeEnabled || info.thermalState == .serious || info.thermalState == .critical
    }

    // A document-start script also covers video frames created after the page loads.
    private func installPreferences19(on controller: WKUserContentController) {
        let prefix = "/*SORA19 preferences*/"
        let low = systemPower19 || UserDefaults.standard.bool(forKey: "sora.lowPower.19")
        let preset = UserDefaults.standard.string(forKey: "sora.studio.layout.v86") ?? "{}"
        guard let data = try? JSONSerialization.data(withJSONObject: ["preset":preset]),
              let json = String(data: data, encoding: .utf8) else { return }
        let autoNext = UserDefaults.standard.bool(forKey:"sora.autoNext20")
        let source = prefix + "window.__soraAutoNext20 = \(autoNext); window.__soraLowPower19 = \(low); window.__soraStudioNative = " + json + ";"
        let scripts = controller.userScripts
        if scripts.contains(where: { $0.source == source }) { return }
        controller.removeAllUserScripts()
        controller.addUserScript(WKUserScript(source: source, injectionTime: .atDocumentStart, forMainFrameOnly: false))
        for old in scripts where !old.source.hasPrefix(prefix) { controller.addUserScript(old) }
    }

    @objc private func refreshPreferences19() {
        guard let browser else { return }
        installPreferences19(on: browser.configuration.userContentController)
        let low = systemPower19 || UserDefaults.standard.bool(forKey: "sora.lowPower.19")
        browser.evaluateJavaScript("window.__soraLowPower19 = \(low)")
        home?.evaluateJavaScript("window.__soraSystemPower19 = \(systemPower19); window.soraPowerChanged19?.()")
    }

    private func makeWeb(homePage: Bool) -> WKWebView {
        let c = WKWebViewConfiguration()
        c.websiteDataStore = .default()
        c.ignoresViewportScaleLimits = !homePage
        c.allowsInlineMediaPlayback = true
        c.allowsPictureInPictureMediaPlayback = true
        c.allowsAirPlayForMediaPlayback = true
        c.mediaTypesRequiringUserActionForPlayback = []
        c.preferences.javaScriptCanOpenWindowsAutomatically = false
        c.userContentController.add(self, name: "soraOpen")
        c.userContentController.add(self, name: "soraMenu121")
        if homePage {
            c.userContentController.add(self, name: "soraSiteForm121")
            c.userContentController.add(self, name: "soraWallpaper123")
        }
        if homePage {
            c.userContentController.add(self, name: "soraPreview")
            let version = Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? "غير متاح"
            if let json = try? JSONSerialization.data(withJSONObject: ["version": version]), let payload = String(data: json, encoding: .utf8) {
                c.userContentController.addUserScript(WKUserScript(source: "window.__soraAppVersion=(" + payload + ").version;", injectionTime: .atDocumentStart, forMainFrameOnly: true))
            }
            c.userContentController.add(self, name: "soraHealth")
            c.userContentController.add(self, name: "soraHaptic")
            c.userContentController.add(self, name: "soraPreferences")
            c.userContentController.add(self, name: "soraChrome")
            c.userContentController.add(self, name: "soraBlocklist")
            c.userContentController.add(self, name: "soraProxyAudit")
            c.userContentController.add(self, name: "soraSearch")
            c.userContentController.add(self, name: "soraActivity")
            c.userContentController.add(self, name: "soraStudy19")
            c.userContentController.add(self, name: "soraZoom")
        } else {
            c.userContentController.add(self, name: "soraHistory")
            c.userContentController.add(self, name: "soraPopup")
            c.userContentController.add(self, name: "soraMedia")
        }
        if !homePage {
            c.userContentController.addUserScript(WKUserScript(source: "window.__soraNativeDock98 = true; window.__soraAssist18 = true;", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
        if !homePage { installPreferences19(on: c.userContentController) }
        else {
            c.userContentController.addUserScript(WKUserScript(source: "window.__soraSystemPower19 = \(systemPower19);", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
        if !homePage, let u = Bundle.main.url(forResource: "shieldEarly", withExtension: "js"), let s = try? String(contentsOf: u, encoding: .utf8) {
            c.userContentController.addUserScript(WKUserScript(source: s, injectionTime: .atDocumentStart, forMainFrameOnly: false))
        }
        if !homePage, let u = Bundle.main.url(forResource: "browser", withExtension: "js"), let s = try? String(contentsOf: u, encoding: .utf8) {
            c.userContentController.addUserScript(WKUserScript(source: s, injectionTime: .atDocumentEnd, forMainFrameOnly: false))
        }
        let w = WKWebView(frame: .zero, configuration: c)
        w.allowsBackForwardNavigationGestures = !homePage
        w.scrollView.delaysContentTouches = false
        w.navigationDelegate = self; w.uiDelegate = self
        w.scrollView.contentInsetAdjustmentBehavior = .never
        w.isOpaque = false; w.backgroundColor = UIColor(red: 0.06, green: 0.06, blue: 0.09, alpha: 1)
        w.scrollView.backgroundColor = UIColor(red: 0.06, green: 0.06, blue: 0.09, alpha: 1)
        return w
    }
    override func viewDidLoad() {
        super.viewDidLoad(); view.backgroundColor = UIColor(red: 0.06, green: 0.06, blue: 0.09, alpha: 1)
        chromeGlassLevel99 = CGFloat(UserDefaults.standard.object(forKey: chromeGlassKey99) as? Double ?? 62)
        automaticConnection.status = { [weak self] state, message in
            guard let self = self, self.home != nil else { return }
            self.home.callAsyncJavaScript("window.soraConnectionStatus?.(state,message)", arguments: ["state":state,"message":message], in: nil, in: .page, completionHandler: nil)
        }
        home = makeWeb(homePage: true); browser = makeWeb(homePage: false)
        let pull = UIRefreshControl()
        pull.addTarget(self, action: #selector(pullSite19(_:)), for: .valueChanged)
        browser.scrollView.refreshControl = pull
        previews = SoraPreviewCapture(host: view) { [weak self] url, image in
            self?.home.callAsyncJavaScript("window.soraPreviewResult?.(url,image)", arguments: ["url": url, "image": image ?? ""], in: nil, in: .page, completionHandler: nil)
        }
        installNativeShield()
        refreshNetworkSourcesIfNeeded()
        NotificationCenter.default.addObserver(self, selector: #selector(refreshNetworkSourcesIfNeeded), name: UIApplication.didBecomeActiveNotification, object: nil)
        for name in [Notification.Name.NSProcessInfoPowerStateDidChange, ProcessInfo.thermalStateDidChangeNotification] {
            powerObservers20.append(NotificationCenter.default.addObserver(forName: name, object: nil, queue: .main) { [weak self] _ in
                DispatchQueue.main.async { [weak self] in self?.refreshPreferences19() }
            })
        }
        proxyFeedRefreshTimer = Timer.scheduledTimer(withTimeInterval: 3600, repeats: true) { [weak self] _ in
            self?.refreshNetworkSourcesIfNeeded()
        }
        stack.axis = .vertical; stack.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(stack)
        NSLayoutConstraint.activate([stack.topAnchor.constraint(equalTo: view.topAnchor),stack.bottomAnchor.constraint(equalTo: view.bottomAnchor),stack.leadingAnchor.constraint(equalTo: view.leadingAnchor),stack.trailingAnchor.constraint(equalTo: view.trailingAnchor)])
        bar.axis = .horizontal; bar.alignment = .center; bar.spacing = 5; bar.isLayoutMarginsRelativeArrangement = true
        bar.layoutMargins = UIEdgeInsets(top: 3,left: 9,bottom: 3,right: 9)
        bar.backgroundColor = UIColor(red: 0.06, green: 0.06, blue: 0.09, alpha: 1)
        bar.layer.cornerRadius = 17
        bar.layer.cornerCurve = .continuous
        bar.clipsToBounds = true
        bar.layer.borderWidth = 0.5
        bar.layer.borderColor = UIColor.white.withAlphaComponent(0.16).cgColor
        glassBarBackground.isUserInteractionEnabled = false
        glassBarBackground.contentView.backgroundColor = UIColor(red: 0.09, green: 0.07, blue: 0.13, alpha: 0.30)
        glassBarBackground.translatesAutoresizingMaskIntoConstraints = false
        bar.insertSubview(glassBarBackground, at: 0)
        NSLayoutConstraint.activate([
            glassBarBackground.leadingAnchor.constraint(equalTo: bar.leadingAnchor),
            glassBarBackground.trailingAnchor.constraint(equalTo: bar.trailingAnchor),
            glassBarBackground.topAnchor.constraint(equalTo: bar.topAnchor),
            glassBarBackground.bottomAnchor.constraint(equalTo: bar.bottomAnchor)
        ])
        let more = control("ellipsis", "خيارات الموقع", nil)
        more.menu = UIMenu(children: [UIDeferredMenuElement.uncached { [weak self] complete in
            complete(self?.siteMenu() ?? [])
        }])
        more.showsMenuAsPrimaryAction = true
        let reload = control("arrow.clockwise", "تحديث", #selector(refresh))
        let back = control("chevron.right", "رجوع", #selector(goBack))
        refreshButton = reload
        titleLabel.text = "SORA"; titleLabel.textColor = .white; titleLabel.textAlignment = .center; titleLabel.font = .systemFont(ofSize: 16, weight: .semibold); titleLabel.lineBreakMode = .byTruncatingTail
        titleLabel.setContentCompressionResistancePriority(.defaultLow, for: .horizontal)
        titleLabel.isUserInteractionEnabled = true
        titleLabel.accessibilityTraits = .button
        titleLabel.accessibilityHint = "تبديل الموقع"
        titleLabel.addGestureRecognizer(UITapGestureRecognizer(target: self, action: #selector(switchSite19)))
        let catalogButton = control("square.grid.2x2", "العودة إلى سورا", #selector(showHomeSources))
        [more,reload,titleLabel,catalogButton,back].forEach { bar.addArrangedSubview($0) }
        // An opaque backing covers the entire rectangular region behind the rounded bar.
        // The bar itself remains clipped to a continuous rounded outline.
        barContainer.backgroundColor = UIColor(red: 0.06, green: 0.06, blue: 0.09, alpha: 1)
        bar.translatesAutoresizingMaskIntoConstraints = false
        barContainer.addSubview(bar)
        NSLayoutConstraint.activate([
            bar.topAnchor.constraint(equalTo: barContainer.topAnchor),
            bar.bottomAnchor.constraint(equalTo: barContainer.bottomAnchor),
            bar.leadingAnchor.constraint(equalTo: barContainer.leadingAnchor),
            bar.trailingAnchor.constraint(equalTo: barContainer.trailingAnchor)
        ])
        stack.addArrangedSubview(barContainer); stack.addArrangedSubview(home); stack.addArrangedSubview(browser); browser.isHidden = true
        barContainer.isHidden = true
        for edge in [UIRectEdge.right] {
            let back = UIScreenEdgePanGestureRecognizer(target: self, action: #selector(previewBack121(_:)))
            back.cancelsTouchesInView = true
            back.edges = edge
            back.delegate = self
            browser.addGestureRecognizer(back)
        }
        configureSourceDock()
        applyChromeGlass99(chromeGlassLevel99, tint: nil)
        if let u = Bundle.main.url(forResource: "index", withExtension: "html") { home.loadFileURL(u, allowingReadAccessTo: u.deletingLastPathComponent()) }
    }
    private func applyChromeGlass99(_ rawLevel: CGFloat, tint rawTint: String?) {
        let level = max(0, min(100, rawLevel))
        let tint: UIColor = {
            guard let rawTint else { return UIColor(red: 0.72, green: 0.60, blue: 0.90, alpha: 1) }
            let value = rawTint.trimmingCharacters(in: CharacterSet(charactersIn: "#"))
            guard value.count == 6, let hex = UInt32(value, radix: 16) else { return UIColor(red: 0.72, green: 0.60, blue: 0.90, alpha: 1) }
            return UIColor(red: CGFloat((hex >> 16) & 0xff) / 255, green: CGFloat((hex >> 8) & 0xff) / 255, blue: CGFloat(hex & 0xff) / 255, alpha: 1)
        }()
        let opacity = 0.76 - level * 0.0068
        var red: CGFloat = 0, green: CGFloat = 0, blue: CGFloat = 0, alpha: CGFloat = 0
        tint.getRed(&red, green: &green, blue: &blue, alpha: &alpha)
        let shade = UIColor(
            red: 0.07 + red * 0.10,
            green: 0.07 + green * 0.10,
            blue: 0.09 + blue * 0.10,
            alpha: opacity
        )
        for view in [glassBarBackground, sourceDock] {
            if #available(iOS 26.0, *) {
                if !(view.effect is UIGlassEffect) {
                    let effect = UIGlassEffect(style: .clear)
                    effect.isInteractive = true
                    view.effect = effect
                }
            } else if view.effect == nil {
                view.effect = UIBlurEffect(style: .systemUltraThinMaterialDark)
            }
            view.contentView.backgroundColor = shade
        }
        chromeGlassLevel99 = level
    }
    private func configureSourceDock() {
        sourceDock.translatesAutoresizingMaskIntoConstraints = false
        sourceDock.layer.cornerRadius = 28
        sourceDock.layer.cornerCurve = .continuous
        sourceDock.layer.borderWidth = 0.7
        sourceDock.layer.borderColor = UIColor.white.withAlphaComponent(0.34).cgColor
        sourceDock.clipsToBounds = true
        sourceDock.isHidden = true
        sourceDock.contentView.backgroundColor = UIColor(red: 0.25, green: 0.22, blue: 0.32, alpha: 0.22)
        sourceDockStack.axis = .horizontal
        sourceDockStack.alignment = .fill
        sourceDockStack.distribution = .fillEqually
        sourceDockStack.semanticContentAttribute = .forceRightToLeft
        sourceDockStack.translatesAutoresizingMaskIntoConstraints = false
        let sections: [(String, String, String)] = [
            ("house", "الرئيسية", "home"), ("play.rectangle.on.rectangle", "المكتبة", "recent"),
            ("magnifyingglass", "البحث", "search"), ("slider.horizontal.3", "الإعدادات", "settings")
        ]
        for (symbol, label, section) in sections {
            let item = UIButton(type: .system)
            var style = UIButton.Configuration.plain()
            style.image = UIImage(systemName: symbol)
            style.title = label
            style.imagePlacement = .top
            style.imagePadding = 2
            style.contentInsets = NSDirectionalEdgeInsets(top: 3, leading: 1, bottom: 3, trailing: 1)
            style.titleTextAttributesTransformer = UIConfigurationTextAttributesTransformer { attributes in
                var result = attributes
                result.font = UIFont.systemFont(ofSize: 11, weight: .medium)
                return result
            }
            style.baseForegroundColor = UIColor.white.withAlphaComponent(0.9)
            item.configuration = style
            item.titleLabel?.font = .systemFont(ofSize: 10, weight: .medium)
            item.titleLabel?.textAlignment = .center
            item.titleLabel?.adjustsFontSizeToFitWidth = true
            item.accessibilityLabel = label
            item.accessibilityHint = "العودة إلى هذا القسم"
            item.addAction(UIAction { [weak self] _ in self?.showSources(section: section) }, for: .touchUpInside)
            sourceDockStack.addArrangedSubview(item)
        }
        let hide = UIButton(type: .system)
        hide.tintColor = UIColor.white.withAlphaComponent(0.86)
        hide.setImage(UIImage(systemName: "chevron.down"), for: .normal)
        hide.accessibilityLabel = "إخفاء شريط التنقل"
        hide.addTarget(self, action: #selector(hideSourceDock), for: .touchUpInside)
        hide.translatesAutoresizingMaskIntoConstraints = false
        hide.backgroundColor = UIColor.black.withAlphaComponent(0.58)
        hide.layer.cornerRadius = 17
        hide.layer.borderWidth = 0.7
        hide.layer.borderColor = UIColor.white.withAlphaComponent(0.32).cgColor
        dockSelection.isUserInteractionEnabled = false
        dockSelection.backgroundColor = UIColor(red: 0.96, green: 0.73, blue: 0.43, alpha: 0.22)
        dockSelection.layer.cornerRadius = 23
        dockSelection.layer.cornerCurve = .continuous
        dockSelection.isHidden = true
        sourceDock.contentView.addSubview(dockSelection)
        sourceDock.contentView.addSubview(sourceDockStack)
        let slide = UIPanGestureRecognizer(target: self, action: #selector(slideSourceDock(_:)))
        slide.delaysTouchesBegan = false
        slide.maximumNumberOfTouches = 1
        sourceDockStack.addGestureRecognizer(slide)
        NSLayoutConstraint.activate([
            sourceDockStack.leadingAnchor.constraint(equalTo: sourceDock.contentView.leadingAnchor, constant: 40),
            sourceDockStack.trailingAnchor.constraint(equalTo: sourceDock.contentView.trailingAnchor, constant: -7),
            sourceDockStack.topAnchor.constraint(equalTo: sourceDock.contentView.topAnchor, constant: 3),
            sourceDockStack.bottomAnchor.constraint(equalTo: sourceDock.contentView.bottomAnchor, constant: -3)
        ])
        view.addSubview(sourceDock)
        let dockWidth = sourceDock.widthAnchor.constraint(equalTo: view.safeAreaLayoutGuide.widthAnchor, constant: -24)
        dockWidth.priority = .defaultHigh
        NSLayoutConstraint.activate([
            sourceDock.centerXAnchor.constraint(equalTo: view.safeAreaLayoutGuide.centerXAnchor),
            sourceDock.widthAnchor.constraint(lessThanOrEqualToConstant: 490),
            sourceDock.widthAnchor.constraint(lessThanOrEqualTo: view.safeAreaLayoutGuide.widthAnchor, constant: -24),
            dockWidth,
            sourceDock.bottomAnchor.constraint(equalTo: view.safeAreaLayoutGuide.bottomAnchor, constant: -8),
            sourceDock.heightAnchor.constraint(equalToConstant: 62)
        ])
        sourceDock.contentView.addSubview(hide)
        NSLayoutConstraint.activate([
            hide.widthAnchor.constraint(equalToConstant: 34),
            hide.heightAnchor.constraint(equalToConstant: 34),
            hide.leadingAnchor.constraint(equalTo: sourceDock.contentView.leadingAnchor, constant: 5),
            hide.centerYAnchor.constraint(equalTo: sourceDock.contentView.centerYAnchor)
        ])
        sourceDockRestore.translatesAutoresizingMaskIntoConstraints = false
        sourceDockRestore.setImage(UIImage(systemName: "chevron.up"), for: .normal)
        sourceDockRestore.tintColor = .white
        sourceDockRestore.backgroundColor = UIColor.black.withAlphaComponent(0.46)
        sourceDockRestore.layer.cornerRadius = 22
        sourceDockRestore.layer.borderWidth = 0.8
        sourceDockRestore.layer.borderColor = UIColor.white.withAlphaComponent(0.32).cgColor
        sourceDockRestore.isHidden = true
        sourceDockRestore.accessibilityLabel = "إظهار شريط التنقل"
        sourceDockRestore.addTarget(self, action: #selector(showSourceDock), for: .touchUpInside)
        view.addSubview(sourceDockRestore)
        NSLayoutConstraint.activate([
            sourceDockRestore.trailingAnchor.constraint(equalTo: view.safeAreaLayoutGuide.trailingAnchor, constant: -18),
            sourceDockRestore.bottomAnchor.constraint(equalTo: view.safeAreaLayoutGuide.bottomAnchor, constant: -18),
            sourceDockRestore.widthAnchor.constraint(equalToConstant: 44),
            sourceDockRestore.heightAnchor.constraint(equalToConstant: 44)
        ])
    }
    @objc private func hideSourceDock() {
        sourceDockCollapsed = true
        sourceDockRestore.isHidden = true
        setBrowserDockInset(false)
        UIView.animate(withDuration: 0.22, delay: 0, options: [.curveEaseInOut]) {
            self.sourceDock.alpha = 0
            self.sourceDock.transform = CGAffineTransform(translationX: 0, y: 16).scaledBy(x: 0.98, y: 0.98)
        } completion: { _ in if self.sourceDockCollapsed { self.sourceDock.isHidden = true } }
    }
    @objc private func showSourceDock() {
        sourceDockCollapsed = false
        sourceDockRestore.isHidden = true
        setBrowserDockInset(true)
        sourceDock.alpha = 0
        sourceDock.transform = CGAffineTransform(translationX: 0, y: 12).scaledBy(x: 0.98, y: 0.98)
        sourceDock.isHidden = false
        UIView.animate(withDuration: 0.3, delay: 0, usingSpringWithDamping: 0.82, initialSpringVelocity: 0.25, options: [.curveEaseOut], animations: {
            self.sourceDock.alpha = 1
            self.sourceDock.transform = .identity
        }, completion: nil)
    }
    private func setBrowserDockInset(_ enabled: Bool) {
        guard browser != nil else { return }
        let bottom: CGFloat = enabled ? 78 : 0
        browser.scrollView.contentInset.bottom = bottom
        browser.scrollView.verticalScrollIndicatorInsets.bottom = bottom
    }
    @objc private func refreshNetworkSourcesIfNeeded() {
        automaticConnection.refreshFeedsIfNeeded()
        installBaselineShield()
        refreshRemoteAdShieldIfNeeded()
        if UIApplication.shared.applicationState == .active, let action = interruptedAuditAction {
            handleProxyAudit(["action": action])
        }
        home?.evaluateJavaScript("window.soraResumeSearch112?.()")
    }
    deinit {
        for token in powerObservers20 { NotificationCenter.default.removeObserver(token) }
        proxyFeedRefreshTimer?.invalidate()
        for task in searchTasks.values { task.cancel() }
        NotificationCenter.default.removeObserver(self)
    }
    override func viewSafeAreaInsetsDidChange() {
        super.viewSafeAreaInsetsDidChange()
        // Extend the app background edge-to-edge, keeping controls below the Dynamic Island.
        bar.layoutMargins = UIEdgeInsets(top: max(8, view.safeAreaInsets.top + 7), left: 14, bottom: 8, right: 14)
    }
    @objc private func slideSourceDock(_ gesture: UIPanGestureRecognizer) {
        let point = gesture.location(in: sourceDockStack)
        let items = sourceDockStack.arrangedSubviews
        guard let first = items.first, let last = items.last,
              let index = items.indices.min(by: {
                  abs(items[$0].frame.midX - point.x) < abs(items[$1].frame.midX - point.x)
              }) else { return }
        switch gesture.state {
        case .began, .changed:
            let left = min(first.frame.midX, last.frame.midX)
            let right = max(first.frame.midX, last.frame.midX)
            let center = CGPoint(x: min(right, max(left, point.x)), y: sourceDockStack.bounds.midY)
            dockSelection.bounds = items[index].bounds.insetBy(dx: 3, dy: 5)
            dockSelection.center = sourceDockStack.convert(center, to: sourceDock.contentView)
            dockSelection.isHidden = false
            if dockIndex != index { dockFeedback.selectionChanged(); dockFeedback.prepare() }
            dockIndex = index
        case .ended:
            dockSelection.isHidden = true
            dockIndex = nil
            if sourceDockStack.bounds.insetBy(dx: -22, dy: -24).contains(point) {
                showSources(section: dockSections[index])
            }
        case .cancelled, .failed:
            dockSelection.isHidden = true
            dockIndex = nil
        default: break
        }
    }
    func gestureRecognizerShouldBegin(_ gestureRecognizer: UIGestureRecognizer) -> Bool {
        guard let edge = gestureRecognizer as? UIScreenEdgePanGestureRecognizer,
              edge.view === browser else { return true }
        let velocity = edge.velocity(in: browser)
        return !browser.isHidden && !browser.canGoBack && !cinema && homeBackSnapshot != nil
            && velocity.x <= 0 && abs(velocity.x) >= abs(velocity.y)
    }

    @objc private func previewBack121(_ gesture: UIScreenEdgePanGestureRecognizer) {
        guard let snapshot = homeBackSnapshot else { return }
        let sign: CGFloat = -1
        let distance = max(0, sign * gesture.translation(in: view).x)
        let width = max(1, browser.bounds.width)
        switch gesture.state {
        case .began:
            backPanInProgress = true
            snapshot.frame = browser.convert(browser.bounds, to: view)
            snapshot.isUserInteractionEnabled = false
            // Reveal the cached home view only inside the dragged edge.
            view.insertSubview(snapshot, aboveSubview: stack)
            snapshot.layer.mask = CALayer()
            snapshot.layer.mask?.backgroundColor = UIColor.black.cgColor
            snapshot.layer.mask?.frame = .zero
        case .changed:
            guard backPanInProgress else { return }
            let shift = min(width, distance)
            browser.transform = CGAffineTransform(translationX: sign * shift, y: 0)
            CATransaction.begin()
            CATransaction.setDisableActions(true)
            snapshot.layer.mask?.frame = CGRect(x: sign > 0 ? 0 : width - shift,
                                                y: 0, width: shift, height: snapshot.bounds.height)
            CATransaction.commit()
        case .ended, .cancelled, .failed:
            backPanInProgress = false
            let commit = gesture.state == .ended &&
                (distance > width * 0.28 || (distance > 45 && sign * gesture.velocity(in: view).x > 550))
            // Keep the underlying page visible until the transition settles.
            snapshot.layer.mask = nil
            view.insertSubview(snapshot, belowSubview: stack)
            let target = commit ? sign * width : 0
            let generation = pageGeneration
            UIView.animate(withDuration: UIAccessibility.isReduceMotionEnabled ? 0 : 0.19,
                           delay: 0, options: [.curveEaseOut, .beginFromCurrentState]) {
                self.browser.transform = CGAffineTransform(translationX: target, y: 0)
            } completion: { [weak self] _ in
                snapshot.removeFromSuperview()
                guard let self, self.pageGeneration == generation else { return }
                if commit { self.showSources(section: "origin") }
                else { self.browser.transform = .identity }
            }
        default: break
        }
    }

    private let wallpaperKey123 = "sora.wallpaper.native123"
    private var pendingWallpaper123: (data: Data, mime: String)?
    private var wallpaperTransfer123 = UUID()

    private var wallpaperFile123: URL {
        FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
            .appendingPathComponent("SoraWallpaper123")
    }

    private func wallpaperCommand123(_ action: String) {
        switch action {
        case "choose":
            guard presentedViewController == nil else { return }
            let menu = UIAlertController(title: "اختيار خلفية", message: nil, preferredStyle: .actionSheet)
            menu.addAction(UIAlertAction(title: "ألبوم الصور", style: .default) { [weak self] _ in
                guard let self else { return }
                var configuration = PHPickerConfiguration()
                configuration.filter = .any(of: [.images, .livePhotos, .videos])
                configuration.preferredAssetRepresentationMode = .current
                configuration.selectionLimit = 1
                let picker = PHPickerViewController(configuration: configuration)
                picker.delegate = self
                self.present(picker, animated: true)
            })
            menu.addAction(UIAlertAction(title: "الملفات", style: .default) { [weak self] _ in
                guard let self else { return }
                let picker = UIDocumentPickerViewController(forOpeningContentTypes: [.image, .movie], asCopy: true)
                picker.delegate = self
                self.present(picker, animated: true)
            })
            menu.addAction(UIAlertAction(title: "إلغاء", style: .cancel))
            if let popover = menu.popoverPresentationController {
                popover.sourceView = view
                popover.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.midY, width: 1, height: 1)
            }
            present(menu, animated: true)
        case "load":
            guard let mime = UserDefaults.standard.string(forKey: wallpaperKey123),
                  let data = try? Self.readWallpaper123(wallpaperFile123) else { return }
            streamWallpaper123(data, mime: mime, preview: false)
        case "commit":
            guard let entry = pendingWallpaper123 else { return }
            do {
                try FileManager.default.createDirectory(at: wallpaperFile123.deletingLastPathComponent(), withIntermediateDirectories: true)
                try entry.data.write(to: wallpaperFile123, options: .atomic)
                UserDefaults.standard.set(entry.mime, forKey: wallpaperKey123)
                pendingWallpaper123 = nil
                home.evaluateJavaScript("window.soraWallpaperSaved123?.()")
            } catch { wallpaperStatus123("تعذر حفظ الخلفية. جرّب اختيارها مرة ثانية.") }
        case "discard":
            pendingWallpaper123 = nil
            wallpaperTransfer123 = UUID()
        case "reset":
            pendingWallpaper123 = nil
            wallpaperTransfer123 = UUID()
            try? FileManager.default.removeItem(at: wallpaperFile123)
            UserDefaults.standard.removeObject(forKey: wallpaperKey123)
        default: break
        }
    }

    func picker(_ picker: PHPickerViewController, didFinishPicking results: [PHPickerResult]) {
        picker.dismiss(animated: true)
        guard let provider = results.first?.itemProvider else { return }
        wallpaperStatus123("جارٍ تجهيز المعاينة…")
        if provider.canLoadObject(ofClass: PHLivePhoto.self) {
            provider.loadObject(ofClass: PHLivePhoto.self) { [weak self] object, _ in
                guard let live = object as? PHLivePhoto else {
                    DispatchQueue.main.async { self?.wallpaperStatus123("تعذر قراءة حركة الصورة الحيّة.") }
                    return
                }
                let assets = PHAssetResource.assetResources(for: live)
                guard let resource = assets.first(where: { $0.type == .fullSizePairedVideo }) ??
                        assets.first(where: { $0.type == .pairedVideo }) else {
                    DispatchQueue.main.async { self?.wallpaperStatus123("مقطع الصورة الحيّة غير متاح.") }
                    return
                }
                let url = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString).appendingPathExtension("mov")
                let options = PHAssetResourceRequestOptions()
                options.isNetworkAccessAllowed = true
                PHAssetResourceManager.default().writeData(for: resource, toFile: url, options: options) { error in
                    defer { try? FileManager.default.removeItem(at: url) }
                    if error == nil { self?.readWallpaperSelection123(url, movie: true) }
                    else { DispatchQueue.main.async { self?.wallpaperStatus123("تعذر تحميل مقطع الصورة الحيّة.") } }
                }
            }
            return
        }
        let offered = provider.registeredTypeIdentifiers.compactMap { UTType($0) }
        // Preserve motion when Photos also offers a flattened JPEG.
        guard let type = offered.first(where: { $0.conforms(to: .movie) })
                ?? offered.first(where: { ["gif","webp","apng"].contains($0.preferredFilenameExtension ?? "") })
                ?? offered.first(where: { $0.conforms(to: .image) }) else {
            wallpaperStatus123("صيغة الخلفية غير مدعومة.")
            return
        }
        provider.loadFileRepresentation(forTypeIdentifier: type.identifier) { [weak self] url, _ in
            if let url { self?.readWallpaperSelection123(url, movie: type.conforms(to: .movie), fallbackType: type) }
            else { DispatchQueue.main.async { self?.wallpaperStatus123("تعذر فتح الملف المختار.") } }
        }
    }

    func documentPicker(_ controller: UIDocumentPickerViewController, didPickDocumentsAt urls: [URL]) {
        guard let url = urls.first else { return }
        let scope = url.startAccessingSecurityScopedResource()
        defer { if scope { url.stopAccessingSecurityScopedResource() } }
        let type = try? url.resourceValues(forKeys: [.contentTypeKey]).contentType
        readWallpaperSelection123(url, movie: type?.conforms(to: .movie) == true, fallbackType: type)
    }

    nonisolated private static func readWallpaper123(_ url: URL) throws -> Data {
        let length = try url.resourceValues(forKeys: [.fileSizeKey]).fileSize ?? 0
        guard (1...22_000_000).contains(length) else { throw CocoaError(.fileReadTooLarge) }
        let data = try Data(contentsOf: url)
        guard data.count <= 22_000_000 else { throw CocoaError(.fileReadTooLarge) }
        return data
    }

    nonisolated private func readWallpaperSelection123(_ url: URL, movie: Bool, fallbackType: UTType? = nil) {
        if movie {
            exportWallpaperVideo115(url)
            return
        }
        let mime: String?
        if let source = CGImageSourceCreateWithURL(url as CFURL, nil),
                  let identifier = CGImageSourceGetType(source) {
            mime = UTType(identifier as String)?.preferredMIMEType
        } else {
            mime = fallbackType?.preferredMIMEType
        }
        guard let data = try? Self.readWallpaper123(url), let mime,
              mime.hasPrefix("image/") || mime.hasPrefix("video/") else {
            DispatchQueue.main.async { [weak self] in self?.wallpaperStatus123("تعذر قراءة الخلفية. جرّب ملفًا أصغر من 22 ميغابايت.") }
            return
        }
        previewWallpaper115(data, mime: mime)
    }

    nonisolated private func exportWallpaperVideo115(_ source: URL) {
        let fileManager = FileManager.default
        let stem = fileManager.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        let input = stem.appendingPathExtension(source.pathExtension.isEmpty ? "mov" : source.pathExtension)
        let output = stem.appendingPathExtension("preview.mp4")
        let errorMessage = "تعذر تجهيز حركة الخلفية. جرّب صورة حيّة أخرى أو مقطعًا قصيرًا."
        do {
            let length = try source.resourceValues(forKeys: [.fileSizeKey]).fileSize ?? 0
            guard (1...80_000_000).contains(length) else { throw CocoaError(.fileReadTooLarge) }
            // Pickers may remove the source file as soon as their completion handler returns.
            try fileManager.copyItem(at: source, to: input)
        } catch {
            try? fileManager.removeItem(at: input)
            DispatchQueue.main.async { [weak self] in self?.wallpaperStatus123(errorMessage) }
            return
        }
        // Keep the exporter in the task that owns the temporary files. Only
        // the finished bytes cross back to the main actor for the preview.
        Task(priority: .userInitiated) { [weak self] in
            defer {
                try? FileManager.default.removeItem(at: input)
                try? FileManager.default.removeItem(at: output)
            }
            let asset = AVURLAsset(url: input)
            guard let export = AVAssetExportSession(asset: asset, presetName: AVAssetExportPresetMediumQuality),
                  export.supportedFileTypes.contains(.mp4) else {
                await self?.wallpaperStatus123(errorMessage)
                return
            }
            export.outputURL = output
            export.outputFileType = .mp4
            export.shouldOptimizeForNetworkUse = true
            await export.export()
            guard export.status == .completed, let data = try? Self.readWallpaper123(output) else {
                await self?.wallpaperStatus123(errorMessage)
                return
            }
            self?.previewWallpaper115(data, mime: "video/mp4")
        }
    }

    nonisolated private func previewWallpaper115(_ data: Data, mime: String) {
        DispatchQueue.main.async { [weak self] in
            self?.pendingWallpaper123 = (data, mime)
            self?.streamWallpaper123(data, mime: mime, preview: true)
        }
    }

    private func wallpaperStatus123(_ text: String) {
        home.callAsyncJavaScript("window.soraWallpaperStatus123?.(text)", arguments: ["text": text],
                                 in: nil, in: .page, completionHandler: nil)
    }

    private func streamWallpaper123(_ data: Data, mime: String, preview: Bool) {
        let token = UUID()
        wallpaperTransfer123 = token
        let id = token.uuidString
        func send(at index: Int) {
            guard wallpaperTransfer123 == token else { return }
            let end = min(index + 384_000, data.count)
            let chunk = data[index..<end].base64EncodedString()
            let script = "window.soraWallpaperPart123?.(id,mime,preview,first,last,chunk)"
            home.callAsyncJavaScript(script, arguments: [
                "id": id, "mime": mime, "preview": preview, "first": index == 0, "last": end == data.count, "chunk": chunk
            ], in: nil, in: .page) { [weak self] result in
                guard let self, self.wallpaperTransfer123 == token else { return }
                switch result {
                case .success: if end < data.count { send(at: end) }
                case .failure: self.wallpaperStatus123("تعذر تحميل معاينة الخلفية.")
                }
            }
        }
        send(at: 0)
    }

    private func menuAnchor121(_ payload: [String: Any], from webView: WKWebView, mainFrame: Bool) -> CGRect {
        guard mainFrame, let rect = payload["rect"] as? [String: Double],
              let x = rect["x"], let y = rect["y"], let width = rect["width"], let height = rect["height"],
              [x,y,width,height].allSatisfy(\.isFinite) else {
            let visible = webView.convert(webView.bounds, to: view)
            return CGRect(x: visible.minX + 18, y: visible.minY + 30, width: 32, height: 38)
        }
        let local = CGRect(x: x, y: y, width: max(1,width), height: max(1,height))
        let target = webView.convert(local, to: view).intersection(view.bounds.insetBy(dx: 2, dy: 2))
        return target.isNull || target.isEmpty ? CGRect(x: 16, y: view.safeAreaInsets.top + 16, width: 36, height: 36) : target
    }

    private func presentSoraMenu121(_ message: WKScriptMessage) {
        guard let webView = message.webView, !webView.isHidden,
              let payload = message.body as? [String: Any],
              let serial = payload["serial"] as? String, serial.utf8.count < 40,
              let rows = payload["rows"] as? [[String: Any]], !rows.isEmpty else { return }
        if webView === home && !message.frameInfo.isMainFrame { return }
        let frame = message.frameInfo
        let action: (String) -> Void = { [weak webView] key in
            webView?.callAsyncJavaScript("window.soraNativeMenuAction121?.(serial,key)", arguments: ["serial": serial, "key": key],
                                        in: frame, in: .page, completionHandler: nil)
        }
        if #available(iOS 17.4, *), webView === home, payload["presentation"] as? String != "player" {
            func build(_ entries: [[String: Any]]) -> [UIMenuElement] {
                entries.compactMap { row -> UIMenuElement? in
                    guard let title = row["title"] as? String else { return nil }
                    let icon = UIImage(systemName: row["icon"] as? String ?? "circle")
                    if let children = row["children"] as? [[String: Any]] {
                        return UIMenu(title: title, image: icon, children: build(children))
                    }
                    guard let key = row["id"] as? String else { return nil }
                    return UIAction(title: title, image: icon, attributes: row["destructive"] as? Bool == true ? .destructive : [], state: row["selected"] as? Bool == true ? .on : .off) { _ in action(key) }
                }
            }
            let anchor = UIButton(type: .system)
            anchor.frame = menuAnchor121(payload, from: webView, mainFrame: true)
            anchor.menu = UIMenu(children: build(rows))
            anchor.showsMenuAsPrimaryAction = true
            view.addSubview(anchor)
            anchor.performPrimaryAction()
            anchor.isUserInteractionEnabled = false
            DispatchQueue.main.asyncAfter(deadline: .now()+30) { anchor.removeFromSuperview() }
            return
        }
        guard presentedViewController == nil,
              let controller = SoraPlaybackMenu(payload: rows, select: action) else { return }
        if let popover = controller.popoverPresentationController {
            popover.sourceView = view
            popover.sourceRect = menuAnchor121(payload, from: webView, mainFrame: frame.isMainFrame)
            popover.permittedArrowDirections = [.up, .down]
            popover.delegate = self
        }
        present(controller, animated: true)
    }

    private func presentSiteForm121(_ body: Any) {
        guard let payload = body as? [String: Any], presentedViewController == nil else { return }
        let editing = payload["editing"] as? Bool == true
        let controller = UIViewController()
        controller.modalPresentationStyle = .popover
        controller.preferredContentSize = CGSize(width: 304, height: 190)
        let form = UIStackView()
        form.axis = .vertical
        form.spacing = 9
        form.translatesAutoresizingMaskIntoConstraints = false
        controller.view.addSubview(form)
        NSLayoutConstraint.activate([
            form.leadingAnchor.constraint(equalTo: controller.view.leadingAnchor, constant: 13),
            form.trailingAnchor.constraint(equalTo: controller.view.trailingAnchor, constant: -13),
            form.topAnchor.constraint(equalTo: controller.view.topAnchor, constant: 13)
        ])
        let title = UILabel()
        title.text = editing ? "تعديل الموقع" : "إضافة موقع"
        title.font = .preferredFont(forTextStyle: .headline)
        title.textAlignment = .right
        let url = UITextField()
        url.borderStyle = .roundedRect
        url.placeholder = "رابط الموقع"
        url.keyboardType = .URL
        url.autocapitalizationType = .none
        url.autocorrectionType = .no
        url.textContentType = .URL
        url.textAlignment = .left
        url.text = (payload["url"] as? String).map { String($0.prefix(2500)) }
        let name = UITextField()
        name.borderStyle = .roundedRect
        name.placeholder = "الاسم (اختياري)"
        name.textAlignment = .right
        name.text = (payload["name"] as? String).map { String($0.prefix(120)) }
        let buttons = UIStackView()
        buttons.spacing = 8
        buttons.distribution = .fillEqually
        buttons.semanticContentAttribute = .forceRightToLeft
        for (label,open) in [("حفظ وفتح",true),("حفظ",false)] {
            let button = UIButton(configuration: open ? .filled() : .tinted())
            button.setTitle(label, for: .normal)
            button.addAction(UIAction { [weak self, weak controller, weak url, weak name] _ in
                guard let self, let value = url?.text?.trimmingCharacters(in: .whitespacesAndNewlines),
                      !value.isEmpty else { url?.becomeFirstResponder(); return }
                let label = name?.text ?? ""
                controller?.dismiss(animated: true) {
                    self.home.callAsyncJavaScript("window.soraSaveNativeSite121?.(url,name,open)",
                          arguments: ["url":value,"name":label,"open":open], in: nil, in: .page, completionHandler: nil)
                }
            }, for: .touchUpInside)
            buttons.addArrangedSubview(button)
        }
        for field in [url,name] { field.heightAnchor.constraint(equalToConstant: 40).isActive = true }
        form.addArrangedSubview(title)
        form.addArrangedSubview(url)
        form.addArrangedSubview(name)
        form.addArrangedSubview(buttons)
        if let popover = controller.popoverPresentationController {
            popover.sourceView = view
            popover.sourceRect = menuAnchor121(payload, from: home, mainFrame: true)
            popover.permittedArrowDirections = [.up, .down]
            popover.delegate = self
        }
        present(controller, animated: true)
    }

    func adaptivePresentationStyle(for controller: UIPresentationController) -> UIModalPresentationStyle { .none }

    private func control(_ image: String, _ label: String, _ action: Selector?) -> UIButton {
        let button = UIButton(type: .system)
        button.setImage(UIImage(systemName: image), for: .normal)
        button.tintColor = .white
        button.widthAnchor.constraint(equalToConstant: 44).isActive = true
        button.heightAnchor.constraint(equalToConstant: 44).isActive = true
        button.accessibilityLabel = label
        if let action { button.addTarget(self, action: action, for: .touchUpInside) }
        return button
    }
    @objc private func showHomeSources() {
        showSources(section: "home")
    }
    private func showSources(section: String) {
        let returningFromSite = !browser.isHidden
        homeBackSnapshot?.removeFromSuperview()
        homeBackSnapshot = nil
        browser.transform = .identity
        backPanInProgress = false
        resumeRequest = nil
        let wasCinema = cinema
        cinema = false
        barContainer.isHidden = true
        if !browser.isHidden {
            rememberPage()
            returnedToCatalog = pageLoaded && !browser.isLoading && !proxyInUse && !wasCinema
            browser.pauseAllMediaPlayback(completionHandler: nil)
            browser.stopLoading()
            browser.isHidden = true; home.isHidden = false; originalURL = nil
        }
        sourceDock.isHidden = true; sourceDockRestore.isHidden = true
        sourceDockCollapsed = false
        setBrowserDockInset(false)
        titleLabel.text = "SORA"
        pageGeneration += 1
        automaticConnection.reset()
        proxyInUse = false; recoveryRunning = false; recoveryCount = 0
        let safeSection = ["home", "recent", "fav", "search", "settings"].contains(section) ? section : "home"
        if returningFromSite && section == "origin" {
            home.evaluateJavaScript("window.soraRestoreReturn?.()")
        } else if returningFromSite && safeSection == "home" {
            home.evaluateJavaScript("selectTab('home', false); window.soraRestoreReturn?.();")
        } else {
            home.evaluateJavaScript("selectTab('\(safeSection)')")
        }
    }
    @objc private func refresh() {
        refreshWatchdog?.cancel()
        refreshButton?.imageView?.layer.removeAnimation(forKey: "sora.refresh.spin")
        if browser.isHidden {
            refreshNavigation = home.reload()
            if refreshNavigation != nil {
                refreshButton?.setImage(UIImage(systemName: "arrow.clockwise"), for: .normal)
                if let imageView = refreshButton?.imageView {
                    let spin = CABasicAnimation(keyPath: "transform.rotation.z")
                    spin.fromValue = 0; spin.toValue = CGFloat.pi * 2
                    spin.duration = 0.85; spin.repeatCount = .infinity; spin.isRemovedOnCompletion = false
                    imageView.layer.add(spin, forKey: "sora.refresh.spin")
                }
                refreshButton?.accessibilityLabel = "جارٍ تحديث التطبيق"
            }
        } else {
            cancelPendingRecovery(); recoveryCount = 0
            if !pageLoaded, let target = pendingPageURL, target.scheme == "https", !isBlockedURL(target) {
                refreshNavigation = browser.load(URLRequest(url: target, cachePolicy: .reloadIgnoringLocalCacheData))
            } else {
                refreshNavigation = browser.reloadFromOrigin()
            }
            if refreshNavigation != nil {
                refreshButton?.setImage(UIImage(systemName: "arrow.clockwise"), for: .normal)
                if let imageView = refreshButton?.imageView {
                    let spin = CABasicAnimation(keyPath: "transform.rotation.z")
                    spin.fromValue = 0; spin.toValue = CGFloat.pi * 2
                    spin.duration = 0.85; spin.repeatCount = .infinity; spin.isRemovedOnCompletion = false
                    imageView.layer.add(spin, forKey: "sora.refresh.spin")
                }
                refreshButton?.accessibilityLabel = "جارٍ تحديث الصفحة"
            }
        }
        if let started = refreshNavigation {
            let timer = DispatchWorkItem { [weak self, weak started] in
                guard let self, let started else { return }
                self.finishRefresh(started)
            }
            refreshWatchdog = timer
            DispatchQueue.main.asyncAfter(deadline: .now() + 15, execute: timer)
        }
    }

    private func finishRefresh(_ navigation: WKNavigation?) {
        guard let navigation = navigation, navigation === refreshNavigation else { return }
        refreshNavigation = nil
        refreshWatchdog?.cancel(); refreshWatchdog = nil
        refreshButton?.imageView?.layer.removeAnimation(forKey: "sora.refresh.spin")
        refreshButton?.setImage(UIImage(systemName: "arrow.clockwise"), for: .normal)
        refreshButton?.accessibilityLabel = "تحديث"
    }
    private func cancelPendingRecovery() {
        pageGeneration += 1; recoveryRunning = false; mediaRecoveryKey = nil
        automaticConnection.cancelSearch()
    }
    @objc private func goBack() {
        if !browser.isHidden && browser.canGoBack { cancelPendingRecovery(); recoveryCount = 0; browser.goBack(); return }
        if !browser.isHidden { showSources(section: "origin"); return }
        home.evaluateJavaScript("window.soraNavigateBack99?.()") { [weak self] result, _ in
            guard let self else { return }
            if (result as? Bool) != true { self.showHomeSources() }
        }
    }
    private func open(_ requested: URL, position: Double? = nil) {
        rememberPage()
        let previousRoot = siteRoot
        let stored = position == nil ? recentPages[requested] : nil
        let useStored = stored.map { Date().timeIntervalSince($0.at) < 3600 && !isBlockedURL($0.url) } ?? false
        let url = useStored ? (stored?.url ?? requested) : requested
        let reuse = returnedToCatalog && browser.isHidden && previousRoot == requested && position == nil && browser.url == url && !browser.isLoading
        returnedToCatalog = false
        restoreOffset = useStored && !reuse ? stored.map { ($0.url, $0.offset) } : nil
        temporaryCompatibility = false
        guard !isBlockedURL(url) else { notice("هذا الرابط محظور في إعدادات الحماية"); return }
        pageGeneration += 1
        resumeRequest = position.map { (url, $0) }
        lastPopup = nil
        lastMediaRecovery = .distantPast; mediaRecoveryKey = nil
        let generation = pageGeneration
        siteRoot = requested; pendingPageURL = url
        recoveryRunning = false; proxyInUse = false; recoveryCount = 0; pageLoaded = false
        automaticConnection.reset()
        if !home.isHidden {
            homeBackSnapshot = home.snapshotView(afterScreenUpdates: false)
        }
        home.isHidden = true; browser.isHidden = false
        barContainer.isHidden = false
        titleLabel.text = url.host ?? "SORA"
        sourceDockRestore.isHidden = true; sourceDock.alpha = 1; sourceDock.transform = .identity; sourceDock.isHidden = false
        sourceDockCollapsed = true
        sourceDock.isHidden = true
        setBrowserDockInset(false)
        applyPageSize(url)
        if reuse { pageLoaded = true; return }
        if automaticConnection.reuseForPlayback(url) {
            proxyInUse = true
            titleLabel.text = "استعادة الاتصال السابق…"
            browser.load(URLRequest(url: url))
            return
        }
        browser.load(URLRequest(url: url))
        guard NavigationPolicy19.publicPage(url) else { return }
        automaticConnection.preload()
        // A normal navigation is attempted first. Only a detected network/region failure
        // starts SOCKS5 discovery; no system VPN or user configuration is needed.
        automaticConnection.directAppearsBlocked(url) { [weak self] blocked in
            guard let self = self, self.pageGeneration == generation, !self.browser.isHidden,
                  self.pendingPageURL == url, blocked, !self.pageLoaded, !self.recoveryRunning, self.recoveryCount == 0 else { return }
            self.retryWithAlternative(url)
        }
    }

    private func retryWithAlternative(_ url: URL, validationURL: URL? = nil, media: Bool = false, playbackFailure: Bool = false, position: Double? = nil) {
        guard !browser.isHidden, !recoveryRunning, recoveryCount < 6,
              NavigationPolicy19.publicPage(url), validationURL.map(NavigationPolicy19.publicPage) ?? true,
              !isBlockedURL(url), !isBlockedURL(validationURL) else { return }
        recoveryRunning = true
        if !playbackFailure { mediaRecoveryKey = nil }
        recoveryCount += 1
        let wasProxy = proxyInUse
        if !pageLoaded { titleLabel.text = "تجربة اتصال بديل · " + String(recoveryCount) }
        if wasProxy { automaticConnection.markCurrentFailed() }
        let generation = pageGeneration
        let probeURL = playbackFailure && !media && recoveryCount > 1 ? nil : validationURL
        automaticConnection.recover(url, validationURL: probeURL, media: media, allowDirect: wasProxy && playbackFailure) { [weak self] success in
            guard let self = self, self.pageGeneration == generation else { return }
            self.recoveryRunning = false
            if success {
                self.mediaRecoveryKey = nil
                self.proxyInUse = self.automaticConnection.isProxyActive
                self.pageLoaded = false
                self.browser.stopLoading()
                self.pendingPageURL = url
                if playbackFailure { self.pendingStudy?.reloading = true }
                if playbackFailure, let position, position.isFinite, position > 1, self.browser.url == url {
                    self.resumeRequest = (url, position)
                }
                self.browser.load(URLRequest(url: url))
            } else {
                if !self.pageLoaded { self.titleLabel.text = url.host ?? "SORA" }
                if playbackFailure && self.recoveryCount >= 3 {
                    self.titleLabel.text = "تعذّر استعادة التشغيل · جرّب التحديث"
                }
                if !playbackFailure && self.pageLoaded && self.recoveryCount >= 3 {
                    self.titleLabel.text = "تعذّر إيجاد اتصال بديل"
                }
                if !playbackFailure, !self.pageLoaded, self.pendingPageURL == url, self.recoveryCount >= 3 { self.titleLabel.text = "تعذّر الاتصال · اضغط تحديث" }
                // Continue into a different batch if the first race fails. Never reload a
                // page until a candidate passes; cancel if the user navigates or media resumes.
                let attempt = self.recoveryCount
                if attempt >= 3 { self.noteIssue(.noRoute,at:url) }
                if attempt < 3 {
                    DispatchQueue.main.asyncAfter(deadline: .now() + 0.8) { [weak self] in
                        guard let self = self, self.pageGeneration == generation,
                              self.recoveryCount == attempt, !self.recoveryRunning,
                              self.pendingPageURL == url || self.browser.url == url,
                              !self.browser.isHidden, UIApplication.shared.applicationState == .active else { return }
                        self.retryWithAlternative(url, validationURL: validationURL, media: media, playbackFailure: playbackFailure, position: position)
                    }
                }
            }
        }
    }

    private func isRecoverable(_ error: Error) -> Bool {
        let ns = error as NSError
        return ns.domain == NSURLErrorDomain && [
            URLError.cannotFindHost.rawValue, URLError.cannotConnectToHost.rawValue,
            URLError.timedOut.rawValue, URLError.networkConnectionLost.rawValue,
            URLError.dnsLookupFailed.rawValue, URLError.notConnectedToInternet.rawValue
        ].contains(ns.code)
    }

    private func siteMenu() -> [UIMenuElement] {
        func action(_ title: String, _ icon: String, handler: @escaping (BrowserController) -> Void) -> UIAction {
            UIAction(title: title, image: UIImage(systemName: icon)) { [weak self] _ in
                guard let self else { return }
                handler(self)
            }
        }
        let player = UIMenu(title: "المشغّل", image: UIImage(systemName: "play.rectangle"), children: [
            action("مشغّل سورا", "play.circle") { $0.browser.evaluateJavaScript("window.soraUseCustom90?.()") },
            action("مشغّل الآيفون", "iphone") { controller in
                controller.browser.evaluateJavaScript("window.soraIPhone16?.() ?? false") { [weak controller] value, _ in
                    if value as? Bool != true { controller?.notice("شغّل الفيديو أولًا. بعض المواقع لا تدعم مشغّل الآيفون.") }
                }
            },
            action("مشغّل الموقع", "safari") { $0.browser.evaluateJavaScript("window.soraUseOriginal90?.()") }
        ])
        var network: [UIMenuElement] = [
            action(sourceDockCollapsed ? "إظهار شريط التنقل" : "إخفاء شريط التنقل", "rectangle.bottomthird.inset.filled") { c in
                if c.sourceDockCollapsed { c.showSourceDock() } else { c.hideSourceDock() }
            },
            action("جرّب اتصالًا بديلًا", "arrow.triangle.2.circlepath") { controller in
                guard let url = controller.browser.url ?? controller.siteRoot else { return }
                controller.recoveryCount = 0
                controller.retryWithAlternative(url)
            }
        ]
        if proxyInUse {
            network.append(action("الاتصال المباشر", "wifi") { controller in
                guard let url = controller.browser.url ?? controller.siteRoot else { return }
                controller.pageGeneration += 1
                controller.automaticConnection.reset()
                controller.recoveryRunning = false
                controller.proxyInUse = false
                controller.recoveryCount = 0
                controller.browser.load(URLRequest(url: url))
            })
        }
        var protection: [UIMenuElement] = [
            action("إغلاق الإعلان", "xmark.circle") { controller in
                controller.browser.evaluateJavaScript("window.soraCloseAd?.()") { [weak controller] value, _ in
                    if (value as? Bool) != true { controller?.notice("لم يُكتشف إعلان قابل للإغلاق") }
                }
            }
        ]
        if let popup = lastPopup {
            protection.append(action("نسخ آخر رابط منبثق", "doc.on.doc") { _ in
                UIPasteboard.general.string = popup.absoluteString
            })
            protection.append(action("حظر آخر نافذة منبثقة", "hand.raised") { $0.confirmPopupBlock(popup) })
            if !isBlockedURL(popup) {
                protection.append(action("فتح آخر نافذة منبثقة", "arrow.up.right.square") { controller in
                    let confirmation = UIAlertController(title: "فتح نافذة", message: popup.host, preferredStyle: .alert)
                    confirmation.addAction(UIAlertAction(title: "فتح", style: .default) { [weak controller] _ in
                        guard let controller, !controller.isBlockedURL(popup) else { return }
                        controller.browser.load(URLRequest(url: popup))
                    })
                    confirmation.addAction(UIAlertAction(title: "إلغاء", style: .cancel))
                    controller.present(confirmation, animated: true)
                })
            }
        }
        protection.append(action(temporaryCompatibility ? "استعادة إخفاء الإعلانات" : "إصلاح عرض الصفحة مؤقتًا", "wand.and.stars") { c in
            c.temporaryCompatibility.toggle()
            c.browser.callAsyncJavaScript("window.soraCompatibility19?.(enabled)", arguments:["enabled": c.temporaryCompatibility], in:nil, in:.page, completionHandler:nil)
        })
        let pageHost = browser.url?.host?.lowercased() ?? ""
        let savedSize = (UserDefaults.standard.dictionary(forKey: pageSizesKey) as? [String:Double])?[pageHost]
        let zoomItems: [UIMenuElement] = [0,45,55,65,75,85,90,100,110,125,140,160,180].map { size in
            let label = size == 0 ? "حسب إعداد الموقع العام" : "\(size)٪"
            return UIAction(title: label, state: Int(((savedSize ?? 0)*100).rounded()) == size ? .on : .off) { [weak self] _ in
                guard let self, !pageHost.isEmpty else { return }
                var saved = UserDefaults.standard.dictionary(forKey:self.pageSizesKey) as? [String:Double] ?? [:]
                saved[pageHost] = size == 0 ? nil : Double(size) / 100
                UserDefaults.standard.set(saved,forKey:self.pageSizesKey)
                self.applyPageSize(self.browser.url)
            }
        }
        return [
            action("تبديل الموقع", "rectangle.on.rectangle") { $0.switchSite19() },
            action("رئيسية الموقع", "house") { c in
                if let site = c.siteRoot { c.recentPages[site] = nil; c.cancelPendingRecovery(); c.browser.load(URLRequest(url:site)) }
            },
            action("المشاهدة لاحقًا", "bookmark") { $0.saveForLater19() },
            UIMenu(title: "حجم هذا الموقع", image: UIImage(systemName:"textformat.size"), children:zoomItems),
            player,
            UIMenu(title: "الاتصال", image: UIImage(systemName: "wifi"), children: network),
            UIMenu(title: "الحماية", image: UIImage(systemName: "shield"), children: protection),
            action("دراسة الأخطاء", "waveform.path.ecg") { $0.showStudy19() },
            action("العودة إلى المواقع", "house") { $0.showHomeSources() }
        ]
    }
    private func confirmPopupBlock(_ url: URL) {
        let host = Self.normalizedBlockDomain(url.absoluteString) ?? ""
        let alert = UIAlertController(title: "حظر النافذة", message: host + " — حظر النطاق بالكامل قد يؤثر على الموقع أو الفيديو.", preferredStyle: .alert)
        if Self.normalizedBlockPath(url.absoluteString) != nil {
            alert.addAction(UIAlertAction(title: "حظر المسار فقط", style: .default) { _ in self.handleBlocklist(["action": "addPath", "value": url.absoluteString]) })
        }
        alert.addAction(UIAlertAction(title: "حظر النطاق", style: .destructive) { _ in self.handleBlocklist(["action": "add", "value": url.absoluteString]) })
        alert.addAction(UIAlertAction(title: "إلغاء", style: .cancel))
        present(alert, animated: true)
    }
    private func notice(_ text: String) { let a = UIAlertController(title: nil, message: text, preferredStyle: .alert); a.addAction(UIAlertAction(title: "تم", style: .default)); present(a, animated: true) }
    private func forwardEpisode(_ payload: [String: String]) {
        guard let urlString = payload["url"], let url = URL(string: urlString),
              ["http", "https"].contains(url.scheme ?? ""),
              url.absoluteString == browser.url?.absoluteString,
              url.user == nil, url.password == nil, payload.count <= 8,
              payload.values.allSatisfy({ $0.utf8.count < 10000 }) else { return }
        // Pass only primitives into the file-backed home page; never execute site text as code.
        home.callAsyncJavaScript("window.soraRecordEpisode?.(entry)", arguments: ["entry": payload], in: nil, in: .page, completionHandler: nil)
        guard let imageString = payload["image"], let imageURL = URL(string: imageString),
              imageURL.scheme == "https", imageString.count < 2048 else { return }
        let request = URLRequest(url: imageURL, cachePolicy: .returnCacheDataElseLoad, timeoutInterval: 9)
        session.dataTask(with: request) { [weak self] data, response, error in
            guard error == nil, let data, data.count < 4_000_000,
                  let response = response as? HTTPURLResponse,
                  (200...299).contains(response.statusCode),
                  let image = UIImage(data: data) else { return }
            let size = image.size
            guard size.width > 0, size.height > 0,
                  size.width <= 8000, size.height <= 8000,
                  size.width * size.height <= 25_000_000 else { return }
            let scale = min(1, min(780 / max(size.width, 1), 540 / max(size.height, 1)))
            let scaled = CGSize(width: max(1, size.width * scale), height: max(1, size.height * scale))
            let format = UIGraphicsImageRendererFormat()
            format.scale = 1
            format.opaque = true
            let jpeg = UIGraphicsImageRenderer(size: scaled, format: format).jpegData(withCompressionQuality: 0.76) { _ in
                image.draw(in: CGRect(origin: .zero, size: scaled))
            }
            guard jpeg.count < 195_000 else { return }
            DispatchQueue.main.async {
                self?.home.callAsyncJavaScript("window.soraEpisodeImage?.(url,image,\"poster\",source)", arguments: ["url": urlString, "image": "data:image/jpeg;base64," + jpeg.base64EncodedString(), "source": imageString], in: nil, in: .page, completionHandler: nil)
            }
        }.resume()
    }
    private func handleMedia(_ message: WKScriptMessage) {
        guard !browser.isHidden, let body = message.body as? [String: Any],
              let kind = body["kind"] as? String else { return }
        if kind == "later19" {
            guard message.frameInfo.isMainFrame, presentedViewController == nil else { return }
            let sheet = UIAlertController(title: "حفظ للمشاهدة لاحقًا؟", message: browser.title, preferredStyle: .alert)
            let page = browser.url
            sheet.addAction(UIAlertAction(title:"حفظ",style:.default) { [weak self] _ in
                if self?.browser.url == page { self?.saveForLater19() }
            })
            sheet.addAction(UIAlertAction(title:"إلغاء",style:.cancel))
            present(sheet,animated:true); return
        }
        if kind == "assist17" {
            guard message.frameInfo.isMainFrame, !browser.isLoading, !recoveryRunning,
                  UIApplication.shared.applicationState == .active, presentedViewController == nil,
                  Date().timeIntervalSince(lastAssist17) > 60, let url = browser.url,
                  url.scheme == "https", url.user == nil, url.password == nil else { return }
            guard let reason = body["reason"] as? String, ["blank","error","episode"].contains(reason) else { return }
            if reason == "episode" { noteIssue(.episode,at:url) }
            else if lastHTTPStudy != url { noteIssue(reason == "blank" ? .blank : .server,at:url) }
            if reason == "blank", recoveryCount < 3, NavigationPolicy19.publicPage(url),
               pendingPageURL == url, !isBlockedURL(url) {
                pageLoaded = false
                titleLabel.text = "جارٍ تجربة اتصال بديل…"
                retryWithAlternative(url)
                return
            }
            lastAssist17 = Date()
            let title = body["reason"] as? String == "blank" ? "الصفحة فارغة" : "الحلقة ما اشتغلت؟"
            let sheet = UIAlertController(title: title, message: nil, preferredStyle: .actionSheet)
            sheet.addAction(UIAlertAction(title: "إعادة التحميل", style: .default) { [weak self] _ in
                guard let self, self.browser.url == url else { return }
                self.browser.reload()
            })
            sheet.addAction(UIAlertAction(title: "تجربة اتصال بديل", style: .default) { [weak self] _ in
                guard let self, self.browser.url == url else { return }
                self.recoveryCount = 0
                self.retryWithAlternative(url)
            })
            sheet.addAction(UIAlertAction(title: "إلغاء", style: .cancel))
            sheet.popoverPresentationController?.sourceView = titleLabel
            sheet.popoverPresentationController?.sourceRect = titleLabel.bounds
            present(sheet, animated: true)
            return
        }
        let frame = message.frameInfo.request.url
        let raw = body["source"] as? String ?? ""
        let source = raw.utf8.count < 4096 ? URL(string: raw) : nil
        let videoID = (body["videoID"] as? String).flatMap { $0.count <= 48 ? $0 : nil }
        let key = (frame?.absoluteString ?? "") + "|" + (videoID ?? source?.absoluteString ?? "")
        if kind == "playing" {
            if let pending = pendingStudy, pending.key == key || pending.reloading {
                study.playbackReturned(pending.id,url:browser.url)
                pendingStudy = nil
            }
            if recoveryRunning && mediaRecoveryKey == key {
                cancelPendingRecovery(); automaticConnection.markCurrentHealthy(); recoveryCount = 0
                automaticConnection.reportHealthyPlayback()
            } else if !recoveryRunning && (mediaRecoveryKey == nil || mediaRecoveryKey == key) {
                if recoveryCount > 0 { automaticConnection.reportHealthyPlayback() }
                mediaRecoveryKey = nil; recoveryCount = 0; automaticConnection.markCurrentHealthy()
            }
            return
        }
        if ["network","stall","decode"].contains(kind), (body["videoID"] as? String) != nil {
            let issue: Issue19 = kind == "stall" ? .stall : kind == "decode" ? .decode :
                (body["code"] as? Int == 4 ? .format : .mediaNetwork)
            if let id = noteIssue(issue,at:browser.url) { pendingStudy = (id,key,false) }
        }
        guard ["network", "stall"].contains(kind), !recoveryRunning, recoveryCount < 6,
              Date().timeIntervalSince(lastMediaRecovery) > 14,
              let page = browser.url ?? siteRoot, !isBlockedURL(page) else { return }
        // Never try to work around a user or built-in block rule. Avoid separate
        // probing of signed URLs, blob URLs, credentials, or non-HTTPS media.
        if isBlockedURL(source) || isBlockedURL(frame) { return }
        let supported = ["m3u8", "mpd", "mp4", "webm", "m4v", "ts", "m4s", "aac"]
        let mediaURL = source.flatMap { url -> URL? in
            guard url.scheme == "https", url.host != nil, url.user == nil, url.password == nil,
                  url.query == nil, url.fragment == nil,
                  supported.contains(url.pathExtension.lowercased()) else { return nil }
            return url
        }
        let frameURL = frame.flatMap { url -> URL? in
            guard url.scheme == "https", url.host != nil, url.user == nil, url.password == nil,
                  url.query == nil else { return nil }
            return url
        }
        lastMediaRecovery = Date(); mediaRecoveryKey = key
        retryWithAlternative(page, validationURL: mediaURL ?? frameURL, media: mediaURL != nil, playbackFailure: true, position: body["position"] as? Double)
    }
    private func handleSearchRequest(_ body: Any) {
        guard let request = body as? [String: String], let id = request["id"],
              id.count <= 16, id.allSatisfy({ $0.isASCII && $0.isNumber }) else { return }
        if request["action"] == "cancel" {
            searchTasks.removeValue(forKey: id)?.cancel()
            return
        }
        guard searchTasks[id] == nil else { return }
        guard searchTasks.count < 8, let raw = request["url"], raw.utf8.count < 4000,
              let url = URL(string: raw), SoraSearchRedirectPolicy.allows(url) else {
            sendSearchResponse(id, html: "")
            return
        }
        searchTasks[id] = Task { [weak self, searchSession = self.searchSession] in
            let html = await SoraSearchRedirectPolicy.read(url, using: searchSession)
            guard !Task.isCancelled, let self else { return }
            self.searchTasks[id] = nil
            self.sendSearchResponse(id, html: html)
        }
    }

    private func sendSearchResponse(_ id: String, html: String) {
        home.callAsyncJavaScript("window.soraSearchResponse?.(id,html)", arguments: ["id": id, "html": html],
                                 in: nil, in: .page, completionHandler: nil)
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        if message.name == "soraStudy19" {
            guard message.webView === home, message.frameInfo.isMainFrame,
                  let current = home.url, current.isFileURL,
                  current.standardizedFileURL.path == Bundle.main.url(forResource:"index",withExtension:"html")?.standardizedFileURL.path,
                  let code = message.body as? String else { return }
            if code == "open", !home.isHidden { showStudy19() }
            else if let type = Issue19(rawValue:code), [.interface,.settings,.search,.unsupported,.storage].contains(type) {
                study.record(type)
            }
            return
        }
        if message.name == "soraMenu121", message.webView === home || message.webView === browser {
            presentSoraMenu121(message)
            return
        }
        if message.name == "soraSiteForm121", message.webView === home, message.frameInfo.isMainFrame {
            presentSiteForm121(message.body)
            return
        }
        if message.name == "soraWallpaper123", message.webView === home, message.frameInfo.isMainFrame,
           let action = message.body as? String {
            wallpaperCommand123(action)
            return
        }
        if message.name == "soraPreview", message.webView === home, message.frameInfo.isMainFrame, let url = message.body as? String { if url == "__clear__" { previews?.clear() } else { previews?.request(url) }; return }
        if message.name == "soraMedia", message.webView === browser { handleMedia(message); return }
        if message.name == "soraPopup", message.webView === browser,
           let raw = message.body as? String, raw.utf8.count <= 16384,
           let url = URL(string: raw) { rememberPopup(url); return }
        if message.name == "soraBlocklist", message.webView === home, message.frameInfo.isMainFrame {
            handleBlocklist(message.body); return
        }
        if message.name == "soraActivity", message.webView === home, message.frameInfo.isMainFrame,
           let details = message.body as? [String: String], details["kind"] == "search" {
            if details["state"] == "start" {
                keepWorking("search") { [weak self] in
                    guard let self else { return }
                    self.home?.evaluateJavaScript("window.soraPauseSearch112?.()")
                    for task in self.searchTasks.values { task.cancel() }
                    self.searchTasks.removeAll()
                }
            } else if details["state"] == "finish" { finishBackgroundWork("search") }
            return
        }
        if message.name == "soraSearch", message.webView === home, message.frameInfo.isMainFrame {
            handleSearchRequest(message.body)
            return
        }
        if message.name == "soraProxyAudit", message.webView === home, message.frameInfo.isMainFrame {
            handleProxyAudit(message.body); return
        }
        if message.name == "soraHaptic", message.webView === home {
            UISelectionFeedbackGenerator().selectionChanged()
            return
        }
        if message.name == "soraChrome", message.webView === home,
           let payload = message.body as? [String: Any],
           let opacity = payload["opacity"] as? NSNumber {
            let level = max(0, min(100, CGFloat(truncating: opacity)))
            let tint = payload["tint"] as? String
            UserDefaults.standard.set(Double(level), forKey: chromeGlassKey99)
            applyChromeGlass99(level, tint: tint)
            return
        }
        if message.name == "soraPreferences", message.webView === home, message.frameInfo.isMainFrame,
           let preset = message.body as? String, preset.utf8.count < 12000 {
            UserDefaults.standard.set(preset, forKey: "sora.studio.layout.v86")
            installPreferences19(on: browser.configuration.userContentController)
            // Apply immediately to the active player without reloading the video.
            browser.callAsyncJavaScript("window.soraStudioUpdate?.(preset)", arguments: ["preset": preset], in: nil, in: .page, completionHandler: nil)
            return
        }
        if message.name == "soraZoom", message.webView === home, message.frameInfo.isMainFrame,
           let payload = message.body as? [String: Any], let allowed = payload["allowed"] as? Bool {
            let defaults = UserDefaults.standard
            let low = payload["lowPower"] as? Bool
            let auto = payload["autoNext"] as? Bool
            let lowChanged = low.map { $0 != defaults.bool(forKey: "sora.lowPower.19") } ?? false
            let autoChanged = auto.map { $0 != defaults.bool(forKey: "sora.autoNext20") } ?? false
            if let desktop = payload["desktop"] as? Bool, desktop != defaults.bool(forKey: "sora.desktopPages20") {
                defaults.set(desktop, forKey: "sora.desktopPages20")
            }
            if autoChanged, let auto { defaults.set(auto, forKey: "sora.autoNext20") }
            if lowChanged, let low {
                defaults.set(low, forKey: "sora.lowPower.19")
                refreshPreferences19()
            } else if autoChanged {
                installPreferences19(on: browser.configuration.userContentController)
            }
            if autoChanged, let auto { browser.evaluateJavaScript("window.__soraAutoNext20 = \(auto)") }
            if let size = payload["size"] as? Double, size.isFinite, (0.45...1.8).contains(size), CGFloat(size) != webDensity {
                webDensity = CGFloat(size)
                applyPageSize(browser.url)
            }
            if zoomAllowed != allowed {
                zoomAllowed = allowed
                home.scrollView.pinchGestureRecognizer?.isEnabled = allowed
                browser.scrollView.pinchGestureRecognizer?.isEnabled = allowed
            }
            return
        }
        if message.name == "soraHistory", message.webView === browser,
           message.frameInfo.isMainFrame, let payload = message.body as? [String: String] {
            if let url = payload["url"], url == browser.url?.absoluteString,
               let frame = payload["frame"], frame.utf8.count < 250_000, frame.hasPrefix("data:image/jpeg;base64,") {
                home.callAsyncJavaScript("window.soraEpisodeImage?.(url,image,\"frame\")",
                                         arguments: ["url":url, "image":frame], in: nil, in: .page, completionHandler: nil)
            } else if let url = payload["url"], url == browser.url?.absoluteString,
               let position = Double(payload["position"] ?? ""), position.isFinite, position >= 0,
               let duration = Double(payload["duration"] ?? ""), duration.isFinite,
               duration > 0 || (duration == 0 && position >= 12 && position <= 86400) {
                home.callAsyncJavaScript("window.soraRecordProgress?.(url,position,duration)",
                                         arguments: ["url":url, "position":position, "duration":duration],
                                         in: nil, in: .page, completionHandler: nil)
            } else { forwardEpisode(payload) }
            return
        }
        if message.name == "soraHealth", message.webView === home, message.frameInfo.isMainFrame, let body = message.body as? [String:String], let id = body["id"], let raw = body["url"], let u = URL(string: raw), ["http","https"].contains(u.scheme ?? "") { probe(u, id: id, attempt: 0); return }
        guard message.name == "soraOpen", message.frameInfo.isMainFrame else { return }
        if message.webView === home, let request = message.body as? [String: String],
           let raw = request["url"], let url = URL(string: raw),
           ["http","https"].contains(url.scheme ?? ""),
           let position = Double(request["position"] ?? ""), position.isFinite, position >= 0 {
            open(url, position: position)
            return
        }
        if let raw = message.body as? String {
            if message.webView === browser && raw == "__soraHome" { if let u = siteRoot { browser.load(URLRequest(url: u)) }; return }
            if message.webView === browser && raw == "__soraCatalog" { syncCatalog(); return }
            if message.webView === browser && raw == "__soraMediaStall86" { return }
            if message.webView === browser && raw.hasPrefix("__soraSite:") { if let u = URL(string: String(raw.dropFirst(11))), ["http","https"].contains(u.scheme ?? "") { open(u) }; return }
            if message.webView === browser && raw.hasPrefix("__soraCinema") {
                cinema = raw.contains("Enter")
                // Match the area around the video to the player while expanded.
                let chromeBackground: UIColor = cinema ? .black : UIColor(red: 0.06, green: 0.06, blue: 0.09, alpha: 1)
                view.backgroundColor = chromeBackground
                browser.backgroundColor = chromeBackground
                browser.scrollView.backgroundColor = chromeBackground
                browser.underPageBackgroundColor = chromeBackground
                barContainer.isHidden = cinema
                sourceDock.isHidden = cinema || sourceDockCollapsed
                sourceDockRestore.isHidden = true
                setBrowserDockInset(!cinema && !sourceDockCollapsed)
                return
            }
            if message.webView === home, let u = URL(string: raw), ["http","https"].contains(u.scheme ?? "") { open(u) }
        }
    }
    private func probe(_ url: URL, id: String, attempt: Int) {
        var r = URLRequest(url: url); r.setValue("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Mobile/15E148 Safari/604.1", forHTTPHeaderField: "User-Agent")
        session.dataTask(with: r) { data, response, error in
            let code = (response as? HTTPURLResponse)?.statusCode ?? 0
            let text = String(decoding: (data ?? Data()).prefix(16384), as: UTF8.self).lowercased()
            let challenge = text.contains("cf-chl-") || text.contains("just a moment...") || text.contains("captcha")
            let up = (200...299).contains(code) && !(data?.isEmpty ?? true) && !challenge
            if !up && attempt == 0 { DispatchQueue.global().asyncAfter(deadline: .now()+0.7) { self.probe(url,id:id,attempt:1) }; return }
            let state = up ? "up" : "unknown"
            DispatchQueue.main.async { self.home.callAsyncJavaScript("window.soraHealthResult(id,state)", arguments: ["id":id,"state":state], in: nil, in: .page, completionHandler: nil) }
        }.resume()
    }
    private func syncCatalog() {
        home.evaluateJavaScript("window.soraCatalogSnapshot()") { value, _ in
            guard let json = value as? String else { return }
            self.browser.callAsyncJavaScript("window.soraSetCatalog?.(JSON.parse(payload))", arguments: ["payload":json], in: nil, in: .page, completionHandler: nil)
        }
    }
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        #if targetEnvironment(simulator)
        if webView === home && ProcessInfo.processInfo.arguments.contains("--sora-study-smoke") {
            // Simulator only, with fixtures in a throwaway app installation.
            study.clear(); study.enable(true)
            let test = URL(string:"https://fixture.invalid/episode/5")
            let now = Date()
            study.record(.blank,url:test,now:now.addingTimeInterval(-140))
            study.record(.stall,url:test,viaProxy:false,now:now.addingTimeInterval(-100))
            if let id = study.record(.stall,url:test,viaProxy:false,now:now.addingTimeInterval(-50)) {
                study.playbackReturned(id,url:test)
            }
            home.evaluateJavaScript("window.selectTab('settings'); document.querySelector('[data-settings-key=diagnostics]')?.click()")
        }
        if webView === home && ProcessInfo.processInfo.arguments.contains("--sora-smoke") {
            home.evaluateJavaScript("!!(document.querySelector('#anime .site') && document.body.dataset.look && window.soraPlayerUI112?.arrange)") { result, error in
                guard error == nil, result as? Bool == true,
                      let dir = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask).first else { return }
                try? Data("ready".utf8).write(to: dir.appendingPathComponent("sora-smoke"), options: .atomic)
            }
        }
        #endif
        finishRefresh(navigation)
        guard webView === browser, !browser.isHidden else { return }
        temporaryCompatibility = false
        applyPageSize(browser.url)
        if let saved = restoreOffset, browser.url == saved.url {
            let token = pageGeneration
            DispatchQueue.main.asyncAfter(deadline:.now()+0.25) { [weak self] in
                guard let self, token == self.pageGeneration, self.browser.url == saved.url,
                      !self.browser.scrollView.isDragging, self.browser.scrollView.contentOffset.y <= 1 else { return }
                let scroll = self.browser.scrollView
                scroll.setContentOffset(CGPoint(x:0,y:min(saved.offset.y,max(0,scroll.contentSize.height-scroll.bounds.height))),animated:false)
            }
        }
        restoreOffset = nil
        pageLoaded = true; pendingPageURL = browser.url
        titleLabel.text = browser.url?.host ?? "سورا"
        browser.scrollView.pinchGestureRecognizer?.isEnabled = zoomAllowed
        syncCatalog()
        if let request = resumeRequest, let current = browser.url, NavigationPolicy19.episode(current) == NavigationPolicy19.episode(request.url) {
            resumeRequest = nil
            browser.callAsyncJavaScript("window.soraResumeEpisode?.(position)", arguments: ["position": request.position],
                                        in: nil, in: .page, completionHandler: nil)
        }
        if let preset = UserDefaults.standard.string(forKey: "sora.studio.layout.v86") {
            browser.callAsyncJavaScript("window.soraStudioUpdate?.(preset)", arguments: ["preset":preset], in: nil, in: .page, completionHandler: nil)
        }
        let finishedURL = browser.url
        let finishedGeneration = pageGeneration
        // HTTP 200 error pages can still be geographic blocks. Detect their visible text.
        browser.evaluateJavaScript("(document.body?.innerText||'').slice(0,3500).toLowerCase()") { [weak self] value, _ in
            guard let self = self, self.pageGeneration == finishedGeneration, self.browser.url == finishedURL,
                  !self.browser.isHidden, !self.recoveryRunning, self.recoveryCount == 0,
                  let text = value as? String else { return }
            if ["not available in your country", "not available in your region",
                "not available in your location", "geo-blocked", "geoblocked",
                "region restricted", "access denied", "an error occurred in the server components render",
                "502 bad gateway", "503 service unavailable", "تعذر الاتصال بالخادم", "الخدمة غير متاحة", "حدث خطأ في الخادم"].contains(where: text.contains) {
                if let url = self.browser.url ?? self.siteRoot {
                    if self.lastHTTPStudy != url {
                        let restricted = ["not available","geo-blocked","geoblocked","region restricted","access denied"].contains(where:text.contains)
                        self.noteIssue(restricted ? .denied : .server,at:url)
                    }
                    self.retryWithAlternative(url)
                }
            }
        }
    }
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        let now = ProcessInfo.processInfo.systemUptime
        previews?.cancelPending20()
        if webView === browser && !browser.isHidden {
            noteIssue(.webProcess)
            cancelPendingRecovery()
            let previous = lastBrowserExit20
            lastBrowserExit20 = now
            if let previous, now - previous < 30 {
                showSources(section: "origin")
                return
            }
            browser.reload()
        }
        else if webView === home, let u = Bundle.main.url(forResource: "index", withExtension: "html") {
            study.record(.webProcess)
            if let previous = lastHomeExit20, now - previous < 30, !home.isHidden,
               presentedViewController == nil, view.window != nil {
                let prompt = UIAlertController(title: "توقفت الواجهة", message: "أوقفنا إعادة التحميل المتكررة. تقدر تعيد المحاولة بدون مسح بياناتك.", preferredStyle: .alert)
                prompt.addAction(UIAlertAction(title: "إعادة المحاولة", style: .default) { [weak self] _ in
                    self?.lastHomeExit20 = ProcessInfo.processInfo.systemUptime
                    self?.home.loadFileURL(u, allowingReadAccessTo: u.deletingLastPathComponent())
                })
                present(prompt, animated: true)
                return
            }
            lastHomeExit20 = now
            home.loadFileURL(u, allowingReadAccessTo: u.deletingLastPathComponent())
        }
    }
    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        handleNavigationFailure18(webView, navigation, error)
    }
    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        handleNavigationFailure18(webView, navigation, error)
    }
    private func handleNavigationFailure18(_ webView: WKWebView, _ navigation: WKNavigation!, _ error: Error) {
        finishRefresh(navigation)
        guard webView === browser, !browser.isHidden, (error as NSError).code != NSURLErrorCancelled else { return }
        if (error as NSError).domain == "WebKitErrorDomain", (error as NSError).code == 102 { return }
        if let failed = (error as NSError).userInfo[NSURLErrorFailingURLErrorKey] as? URL,
           let pendingPageURL, failed != pendingPageURL { return }
        pageLoaded = false
        if let type = Issue19.navigation(error as NSError) { noteIssue(type) }
        if (error as NSError).code == URLError.notConnectedToInternet.rawValue {
            titleLabel.text = "لا يوجد اتصال بالإنترنت"
            return
        }
        if isRecoverable(error), recoveryCount < 3 {
            if let url = pendingPageURL ?? browser.url ?? siteRoot { retryWithAlternative(url) }
        } else { titleLabel.text = "تعذّر الفتح · اضغط تحديث" }
    }
    func webView(_ webView: WKWebView, didReceive challenge: URLAuthenticationChallenge,
                 completionHandler: @escaping @Sendable (URLSession.AuthChallengeDisposition, URLCredential?) -> Void) {
        guard SORAProxyAuthGuard.requiresPassword(challenge) else {
            completionHandler(.performDefaultHandling, nil)
            return
        }
        completionHandler(.cancelAuthenticationChallenge, nil)
        if webView === browser {
            let space = challenge.protectionSpace
            recoverAfterProxyAuthentication(host: space.host, port: space.port)
        }
    }

    private func recoverAfterProxyAuthentication(host: String? = nil, port: Int? = nil) {
        guard !browser.isHidden, automaticConnection.rejectActiveAuthentication(host: host, port: port) else { return }
        noteIssue(.proxyAuth)
        proxyInUse = false
        recoveryRunning = false
        pageLoaded = false
        let generation = pageGeneration
        let url = pendingPageURL ?? browser.url ?? siteRoot
        DispatchQueue.main.async { [weak self] in
            guard let self, self.pageGeneration == generation, !self.browser.isHidden, let url else { return }
            self.browser.stopLoading()
            self.browser.load(URLRequest(url: url))
        }
    }

    func webView(_ webView: WKWebView, decidePolicyFor navigationResponse: WKNavigationResponse, decisionHandler: @escaping (WKNavigationResponsePolicy) -> Void) {
        if webView === browser, isBlockedURL(navigationResponse.response.url) {
            if navigationResponse.isForMainFrame { noteIssue(.shield,at:navigationResponse.response.url) }
            decisionHandler(.cancel); return
        }
        if webView === browser, navigationResponse.isForMainFrame,
           let response = navigationResponse.response as? HTTPURLResponse {
            if let issue = Issue19.http(response.statusCode) {
                lastHTTPStudy = response.url
                noteIssue(issue,at:response.url)
            } else { lastHTTPStudy = nil }
        }
        if webView === browser, let response = navigationResponse.response as? HTTPURLResponse, response.statusCode == 407 {
            decisionHandler(.cancel)
            recoverAfterProxyAuthentication()
            return
        }
        if webView === browser, navigationResponse.isForMainFrame,
           let response = navigationResponse.response as? HTTPURLResponse,
           [403,429,451,502,503,504].contains(response.statusCode),
           let url = response.url {
            decisionHandler(.allow)
            let token = pageGeneration
            DispatchQueue.main.async { [weak self] in
                guard let self, token == self.pageGeneration, self.pendingPageURL == url else { return }
                self.retryWithAlternative(url)
            }
            return
        }
        decisionHandler(.allow)
    }
    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        guard webView === home, frame.isMainFrame, presentedViewController == nil,
              viewIfLoaded?.window != nil else { completionHandler(false); return }
        let alert = UIAlertController(title: "تأكيد", message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "إلغاء", style: .cancel) { _ in completionHandler(false) })
        alert.addAction(UIAlertAction(title: "تأكيد", style: .default) { _ in completionHandler(true) })
        present(alert, animated: true)
    }
    func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
        guard webView === home, frame.isMainFrame, presentedViewController == nil,
              viewIfLoaded?.window != nil else { completionHandler(); return }
        let alert = UIAlertController(title: nil, message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "تم", style: .default) { _ in completionHandler() })
        present(alert, animated: true)
    }
    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration, for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if webView === browser, let url = navigationAction.request.url { rememberPopup(url) }
        return nil
    }
    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                 preferences: WKWebpagePreferences,
                 decisionHandler: @escaping (WKNavigationActionPolicy, WKWebpagePreferences) -> Void) {
        if webView === browser, navigationAction.targetFrame?.isMainFrame == true {
            preferences.preferredContentMode = UserDefaults.standard.bool(forKey:"sora.desktopPages20") ? .desktop : .recommended
        }
        self.webView(webView, decidePolicyFor: navigationAction) { policy in
            decisionHandler(policy, preferences)
        }
    }

    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = navigationAction.request.url else { decisionHandler(.cancel); return }
        let scheme = url.scheme?.lowercased() ?? ""
        guard ["http", "https", "file", "about", "blob", "data"].contains(scheme) else {
            decisionHandler(.cancel); return
        }
        if webView === browser, (scheme == "http" || scheme == "https") {
            if navigationAction.targetFrame == nil, url.host?.lowercased() != browser.url?.host?.lowercased() { rememberPopup(url) }
            if isBlockedURL(url) {
                if navigationAction.targetFrame?.isMainFrame == true { noteIssue(.shield,at:url); titleLabel.text = "منعته الحماية · راجع القواعد" }
                decisionHandler(.cancel); return
            }
            if navigationAction.targetFrame?.isMainFrame == true,
               (navigationAction.navigationType == .linkActivated || navigationAction.navigationType == .backForward ||
                (pendingPageURL != url && (recoveryRunning || pageLoaded))),
               url != browser.url {
                cancelPendingRecovery(); recoveryCount = 0; lastMediaRecovery = .distantPast
            }
            if navigationAction.targetFrame?.isMainFrame == true, proxyInUse, !NavigationPolicy19.publicPage(url) {
                automaticConnection.reset(); proxyInUse = false; cancelPendingRecovery()
                if scheme != "https" {
                    decisionHandler(.cancel); notice("الاتصال غير مشفّر. أوقفت التحويل."); return
                }
            }
            // Only follow a direct user link. Keep cross-origin destinations behind confirmation.
            if navigationAction.targetFrame == nil {
                let sameHost = url.host?.lowercased() == browser.url?.host?.lowercased()
                if sameHost && navigationAction.navigationType == .linkActivated {
                    cancelPendingRecovery(); recoveryCount = 0
                    decisionHandler(.cancel)
                    pendingPageURL = url; browser.load(navigationAction.request); return
                }
                decisionHandler(.cancel)
                if !sameHost, scheme == "https", navigationAction.navigationType == .linkActivated,
                   navigationAction.sourceFrame.isMainFrame, presentedViewController == nil,
                   url.user == nil, url.password == nil,
                   let host = url.host, !["popunder","clickunder","adredirect","vpn-offer"].contains(where:url.path.lowercased().contains) {
                    let sheet = UIAlertController(title:"فتح رابط خارجي؟",message:host,preferredStyle:.alert)
                    sheet.addAction(UIAlertAction(title:"فتح",style:.default) { [weak self] _ in self?.open(url) })
                    sheet.addAction(UIAlertAction(title:"إلغاء",style:.cancel))
                    present(sheet,animated:true)
                }
                return
            }
            // Block the common VPN-subscription popunders but keep normal cross-site
            // navigation, authentication and player redirects functioning.
            if navigationAction.targetFrame?.isMainFrame == true,
               navigationAction.navigationType == .other,
               let rootHost = siteRoot?.host?.lowercased(),
               url.host?.lowercased() != rootHost,
               let path = url.path.removingPercentEncoding?.lowercased(),
               ["/vpn-offer", "/vpn-subscribe", "/popunder", "/adredirect", "/clickunder", "/push-subscribe-offer"].contains(where: { path.contains($0) }) {
                decisionHandler(.cancel); return
            }
        }
        if webView === browser, navigationAction.targetFrame?.isMainFrame == true,
           ["http", "https"].contains(scheme) {
            pendingPageURL = url
            pageLoaded = false
        }
        decisionHandler(.allow)
    }
}

// SORA automatic website-only connection recovery (iOS 17+).
// This is a WKWebView / URLSession SOCKS5 proxy, NOT a device-wide VPN.
// TLS validation stays enabled; public exits may be unreliable or untrusted.
private final class SORAAutomaticConnection {
    enum ProxyKind: String { case socks5, http }
    struct Endpoint: Hashable {
        let host: String
        let port: UInt16
        let kind: ProxyKind
        var authority: String { "\(host):\(port)" }
        var key: String { "\(kind.rawValue)://\(authority)" }
        init?(_ line: String, kind defaultKind: ProxyKind = .socks5) {
            var value = line.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
            var kind = defaultKind
            if value.hasPrefix("socks5h://") { value = String(value.dropFirst(10)); kind = .socks5 }
            if value.hasPrefix("socks5://") { value = String(value.dropFirst(9)); kind = .socks5 }
            if value.hasPrefix("http://") { value = String(value.dropFirst(7)); kind = .http }
            let pieces = value.split(separator: ":", omittingEmptySubsequences: false)
            guard pieces.count == 2, let port = UInt16(pieces[1]), port > 0 else { return nil }
            let parts = pieces[0].split(separator: ".", omittingEmptySubsequences: false)
            let octets = parts.compactMap { UInt8($0) }
            guard parts.count == 4, octets.count == 4 else { return nil }
            let a = octets[0], b = octets[1], c = octets[2]
            guard a > 0, a < 224, a != 10, a != 127,
                  !(a == 100 && (64...127).contains(b)), !(a == 169 && b == 254),
                  !(a == 172 && (16...31).contains(b)), !(a == 192 && b == 168),
                  !(a == 192 && b == 0), !(a == 198 && (b == 18 || b == 19)),
                  !(a == 198 && b == 51 && c == 100), !(a == 203 && b == 0 && c == 113) else { return nil }
            self.host = octets.map { String($0) }.joined(separator: "."); self.port = port; self.kind = kind
        }
    }

    // Public SOCKS5 and HTTP CONNECT feeds are refreshed independently by their maintainers.
    private var feeds: [(url: String, kind: ProxyKind)] {
        let global: [(url: String, kind: ProxyKind)] = [
        ("https://raw.githubusercontent.com/monosans/proxy-list/main/proxies/socks5.txt", .socks5),
        ("https://raw.githubusercontent.com/proxmint/free-proxy-list/main/proxies/socks5.txt", .socks5),
        ("https://raw.githubusercontent.com/Dahono-com/free-proxy-list/main/proxies/socks5.txt", .socks5),
        ("https://raw.githubusercontent.com/monosans/proxy-list/main/proxies/http.txt", .http),
        ("https://raw.githubusercontent.com/proxmint/free-proxy-list/main/proxies/http.txt", .http),
        ("https://raw.githubusercontent.com/Dahono-com/free-proxy-list/main/proxies/http.txt", .http),
        ("https://raw.githubusercontent.com/TheSpeedX/PROXY-List/master/socks5.txt", .socks5),
        ("https://raw.githubusercontent.com/TheSpeedX/PROXY-List/master/http.txt", .http),
        ("https://raw.githubusercontent.com/hookzof/socks5_list/master/proxy.txt", .socks5),
        ("https://raw.githubusercontent.com/roosterkid/openproxylist/main/SOCKS5_RAW.txt", .socks5),
        ("https://raw.githubusercontent.com/roosterkid/openproxylist/main/HTTPS_RAW.txt", .http),
        ("https://raw.githubusercontent.com/officialputuid/KangProxy/KangProxy/socks5/socks5.txt", .socks5),
        ("https://raw.githubusercontent.com/officialputuid/KangProxy/KangProxy/https/https.txt", .http),
        ("https://raw.githubusercontent.com/ALIILAPRO/Proxy/main/socks5.txt", .socks5),
        ("https://raw.githubusercontent.com/ALIILAPRO/Proxy/main/http.txt", .http),
        ("https://cdn.jsdelivr.net/gh/proxyscrape/free-proxy-list@main/proxies/protocols/socks5/data.txt", .socks5),
        ("https://cdn.jsdelivr.net/gh/proxyscrape/free-proxy-list@main/proxies/protocols/http/data.txt", .http),
        ("https://cdn.jsdelivr.net/gh/proxifly/free-proxy-list@main/proxies/protocols/socks5/data.txt", .socks5),
        ("https://cdn.jsdelivr.net/gh/proxifly/free-proxy-list@main/proxies/protocols/http/data.txt", .http),
        ("https://raw.githubusercontent.com/FusionProxies/free-proxy-list/main/proxies/socks5.txt", .socks5),
        ("https://raw.githubusercontent.com/FusionProxies/free-proxy-list/main/proxies/http.txt", .http),
        ("https://raw.githubusercontent.com/maximilianfeix/free-proxy-list/main/socks5.txt", .socks5),
        ("https://raw.githubusercontent.com/maximilianfeix/free-proxy-list/main/http.txt", .http),
        ("https://raw.githubusercontent.com/databay-labs/free-proxy-list/master/socks5.txt", .socks5),
        ("https://raw.githubusercontent.com/databay-labs/free-proxy-list/master/http.txt", .http),
        ("https://raw.githubusercontent.com/proxio-io/proxy-list/main/socks5.txt", .socks5),
        ("https://raw.githubusercontent.com/proxio-io/proxy-list/main/http.txt", .http),
        ("https://raw.githubusercontent.com/proxy-free/free-proxy-list/main/socks5.txt", .socks5),
        ("https://raw.githubusercontent.com/proxy-free/free-proxy-list/main/http.txt", .http),
        ("https://raw.githubusercontent.com/hproxy-com/free-proxy-list/main/socks5.txt", .socks5),
        ("https://raw.githubusercontent.com/hproxy-com/free-proxy-list/main/http.txt", .http),
        ("https://raw.githubusercontent.com/jetkai/proxy-list/main/online-proxies/txt/proxies-socks5.txt", .socks5),
        ("https://raw.githubusercontent.com/jetkai/proxy-list/main/online-proxies/txt/proxies-http.txt", .http),
        ("https://api.proxyscrape.com/v4/free-proxy-list/get?request=display_proxies&proxy_format=protocolipport&format=text&protocol=socks5", .socks5),
        ("https://api.proxyscrape.com/v4/free-proxy-list/get?request=display_proxies&proxy_format=protocolipport&format=text&protocol=http", .http)
        ]
        // Country lists are interleaved to avoid testing one region exclusively.
        // Missing country/protocol files (404) are normal when no exits are available.
        let countries = ["de","jp","au","us","nl","sg","nz","ca","gb","kr","fr","hk","se","tw","ch","in","es","my","it","th","pl","id","fi","vn","no","ph","at","be","dk","br"]
        let regional: [(url: String, kind: ProxyKind)] = countries.flatMap { country in
            [ProxyKind.socks5, .http].map { kind in
                ("https://cdn.jsdelivr.net/gh/proxyscrape/free-proxy-list@main/proxies/countries/\(country)/\(kind.rawValue)/data.txt", kind)
            }
        }
        var ordered: [(url: String, kind: ProxyKind)] = []
        for i in 0..<max(global.count, regional.count) {
            if i < global.count { ordered.append(global[i]) }
            if i < regional.count { ordered.append(regional[i]) }
        }
        return ordered
    }
    private let cacheKey = "sora.proxyCandidates.v91"
    private let cacheDateKey = "sora.proxyCandidatesDate.v91"
    private var cache: [Endpoint] = []
    private var cacheDate = Date.distantPast
    private var fetching = false
    private var lastFeedAttempt = Date.distantPast
    private var feedWaiters: [([Endpoint]) -> Void] = []
    private var freshFeedWaiters: [([Endpoint]) -> Void] = []
    private var standby: [String: [Endpoint]] = [:]
    private let proxyQuarantineKey = "sora.proxyQuarantine.v95"
    private let proxyAuditFailuresKey = "sora.proxyAuditFailures.v95"
    private let proxyAuditLastFailureKey = "sora.proxyAuditLastFailure.v95"
    private var quarantined = Set(UserDefaults.standard.stringArray(forKey: "sora.proxyQuarantine.v95") ?? [])
    private var auditFailures = UserDefaults.standard.dictionary(forKey: "sora.proxyAuditFailures.v95") as? [String: Int] ?? [:]
    private var auditLastFailure = UserDefaults.standard.dictionary(forKey: "sora.proxyAuditLastFailure.v95") as? [String: TimeInterval] ?? [:]
    private var auditGeneration = 0
    private var auditRunning = false
    private(set) var auditDetails: [String:Int] = [:]
    private let proxyAuthKey123 = "sora.proxyAuthDenied123"
    private var authDenied = Set(UserDefaults.standard.stringArray(forKey: "sora.proxyAuthDenied123") ?? [])

    private func recordProxyAuthentication(_ endpoint: Endpoint) {
        guard authDenied.insert(endpoint.authority).inserted else { return }
        UserDefaults.standard.set(Array(authDenied).sorted(), forKey: proxyAuthKey123)
    }

    func rejectActiveAuthentication(host: String?, port: Int?) -> Bool {
        guard let active, host == nil || (active.host == host && Int(active.port) == port) else { return false }
        recordProxyAuthentication(active)
        reset()
        status?("direct", "هذا البروكسي يطلب مصادقة. تم استبعاده واستعادة الاتصال المباشر.")
        return true
    }
    // Persistent, decaying observations. A successful probe is not proof of playback.
    private struct Health: Codable {
        var successes: Double = 0
        var failures: Double = 0
        var playback: Double = 0
        var latency: Double = 0
        var updated: Date = .distantPast
        mutating func decay(at now: Date) {
            let factor = pow(0.5, max(0, now.timeIntervalSince(updated)) / 86400)
            successes *= factor; failures *= factor; playback *= factor
            updated = now
        }
        func rank(at now: Date) -> Double {
            var h = self; h.decay(at: now)
            let reliability = (h.successes + 2) / (h.successes + h.failures + 4)
            let speed = h.latency > 0 ? 1 / (1 + h.latency / 1.5) : 0.4
            return reliability * 75 + speed * 20 + min(5, h.playback * 1.5)
        }
        func tier(at now: Date) -> Int {
            var h = self; h.decay(at: now)
            if h.successes >= 0.75 && (h.playback >= 0.5 || h.rank(at: now) >= 53) { return 0 }
            if h.failures > h.successes + 0.75 { return 2 }
            return 1
        }
    }
    private let healthKey = "sora.proxyHealth.v92"
    private var health: [String: Health] = [:]
    private var healthSavePending = false
    private var activeScope: String?
    private var lastPlaybackCredit = Date.distantPast
    private var activeFailureRecorded = false
    init() {
        cache = (UserDefaults.standard.stringArray(forKey: cacheKey) ?? []).compactMap { Endpoint($0) }
        cacheDate = UserDefaults.standard.object(forKey: cacheDateKey) as? Date ?? .distantPast
        if let data = UserDefaults.standard.data(forKey: healthKey),
           let decoded = try? JSONDecoder().decode([String: Health].self, from: data) {
            health = decoded
        }
    }
    func refreshFeedsIfNeeded() {
        guard Date().timeIntervalSince(cacheDate) >= 3 * 60 * 60 else { return }
        candidates({ _ in }, forceRefresh: true)
    }
    private func healthID(_ endpoint: Endpoint, scope: String) -> String { scope + "|" + endpoint.key }
    private func observe(_ endpoint: Endpoint, scope: String, success: Bool, elapsed: Double = 0, playback: Bool = false) {
        let now = Date()
        for key in Set([healthID(endpoint, scope: scope), healthID(endpoint, scope: "*")]) {
            var h = health[key] ?? Health(); h.decay(at: now)
            if success {
                h.successes = min(30, h.successes + (playback ? 1.5 : 1))
                if playback { h.playback = min(15, h.playback + 1) }
                if elapsed > 0 { h.latency = h.latency > 0 ? h.latency * 0.7 + elapsed * 0.3 : elapsed }
            } else { h.failures = min(30, h.failures + 1) }
            health[key] = h
        }
        guard !healthSavePending else { return }
        healthSavePending = true
        DispatchQueue.main.asyncAfter(deadline: .now() + 1) { [weak self] in self?.saveHealth() }
    }
    private func saveHealth() {
        healthSavePending = false
        let now = Date()
        health = health.filter { now.timeIntervalSince($0.value.updated) < 7 * 86400 }
        if health.count > 8000 {
            let keep = Set(health.sorted { $0.value.updated > $1.value.updated }.prefix(8000).map(\.key))
            health = health.filter { keep.contains($0.key) }
        }
        if let data = try? JSONEncoder().encode(health) { UserDefaults.standard.set(data, forKey: healthKey) }
    }
    private func ordered(_ endpoints: [Endpoint], scope: String, priority: Set<Endpoint>, now: Date) -> [Endpoint] {
        // Scope evidence wins; cross-site evidence helps on a previously unseen destination.
        let scored = endpoints.enumerated().map { index, endpoint -> (Endpoint, Int, Double, Int) in
            let local = health[healthID(endpoint, scope: scope)]
            let global = health[healthID(endpoint, scope: "*")]
            let evidence = local ?? global ?? Health()
            var tier = evidence.tier(at: now)
            if local == nil && global == nil && priority.contains(endpoint) { tier = 0 }
            var score = evidence.rank(at: now)
            if priority.contains(endpoint) && tier == 0 { score += 3 }
            if let local, local.playback > 0, now.timeIntervalSince(local.updated) < 3600, tier == 0 {
                score += 18
            }
            return (endpoint, tier, score, index)
        }
        return scored.sorted { a, b in
            if a.1 != b.1 { return a.1 < b.1 }
            if a.2 != b.2 { return a.2 > b.2 }
            return a.3 < b.3
        }.map { $0.0 }
    }
    func preload() { candidates { _ in } }
    private var generation = 0
    private var rejected: [String: [Endpoint: Date]] = [:]
    private var failedActive: [Endpoint: Date] = [:]
    private var active: Endpoint?
    var status: ((String, String) -> Void)?
    private let rememberedKey = "sora.autoProxy.lastGood.v1"

    func reset() {
        generation += 1
        let now = Date()
        failedActive = failedActive.filter { now.timeIntervalSince($0.value) < 180 }
        rejected = rejected.compactMapValues { records in
            let recent = records.filter { now.timeIntervalSince($0.value) < 600 }
            return recent.isEmpty ? nil : recent
        }
        active = nil; activeScope = nil; activeFailureRecorded = false
        if #available(iOS 17.0, *) { WKWebsiteDataStore.default().proxyConfigurations = [] }
        status?("direct", "الاتصال مباشر. يُفعّل البديل تلقائيًا عند تعذر فتح الموقع.")
    }

    func directAppearsBlocked(_ url: URL, completion: @escaping (Bool) -> Void) {
        request(url, using: nil, media: false) { code, data, _, error in
            let ns = error as NSError?
            let unreachable = ns?.domain == NSURLErrorDomain && [
                URLError.cannotFindHost.rawValue, URLError.cannotConnectToHost.rawValue,
                URLError.timedOut.rawValue, URLError.networkConnectionLost.rawValue,
                URLError.dnsLookupFailed.rawValue
            ].contains(ns?.code ?? 0)
            let denied = [403, 429, 451, 502, 503, 504].contains(code)
            let body = String(decoding: data.prefix(65000), as: UTF8.self).lowercased()
            let serverError = body.contains("an error occurred in the server components render")
            let region = body.contains("not available in your country") ||
                body.contains("not available in your region") ||
                body.contains("not available in your location") ||
                body.contains("geo-blocked") || body.contains("geoblocked") ||
                body.contains("region restricted") || body.contains("access denied")
            DispatchQueue.main.async { completion(unreachable || denied || serverError || region) }
        }
    }

    var isProxyActive: Bool { active != nil }
    func cancelSearch() { generation += 1 }
    func markCurrentFailed() {
        if let active {
            failedActive[active] = Date()
            UserDefaults.standard.set(playbackRoutes.filter { $0.value["endpoint"] != active.key },forKey:playbackKey)
            if !activeFailureRecorded, let scope = activeScope {
                observe(active, scope: scope, success: false)
                activeFailureRecorded = true
            }
        }
    }
    // A response to an audit is not evidence of playback. Reuse only a recent
    // session that actually advanced a video on this host, never an arbitrary feed entry.
    private let playbackKey = "sora.playbackRoutes.19"
    private var playbackRoutes: [String:[String:String]] {
        UserDefaults.standard.dictionary(forKey:playbackKey) as? [String:[String:String]] ?? [:]
    }
    var verifiedRoutes: Int {
        let cutoff = Date().timeIntervalSince1970 - 86400
        return Set(playbackRoutes.values.compactMap { row -> String? in
            guard let key = row["endpoint"], let t = Double(row["at"] ?? ""), t > cutoff,
                  let endpoint = Endpoint(key), !quarantined.contains(key), !authDenied.contains(endpoint.authority),
                  failedActive[endpoint] == nil else { return nil }
            return key
        }).count
    }
    func reuseForPlayback(_ url: URL) -> Bool {
        guard #available(iOS 17.0,*), NavigationPolicy19.publicPage(url), let host = url.host?.lowercased(),
              let saved = playbackRoutes[host], let t = Double(saved["at"] ?? ""),
              (0...1800).contains(Date().timeIntervalSince1970 - t),
              let key = saved["endpoint"], let endpoint = Endpoint(key),
              failedActive[endpoint] == nil, !authDenied.contains(endpoint.authority), !quarantined.contains(key) else { return false }
        active = endpoint; activeScope = host + "|" + host + "|page"
        lastPlaybackCredit = .distantPast
        var route = proxyConfiguration(for:endpoint)
        route.allowFailover = false
        WKWebsiteDataStore.default().proxyConfigurations = [route]
        status?("active","استعادة آخر اتصال نجح في تشغيل فيديو هنا")
        return true
    }
    func markCurrentHealthy() {
        if let active {
            failedActive.removeValue(forKey: active)
            if let scope = activeScope, activeFailureRecorded || Date().timeIntervalSince(lastPlaybackCredit) >= 30 {
                observe(active, scope: scope, success: true, playback: true)
                lastPlaybackCredit = Date()
                if let domain = scope.split(separator:"|").first {
                    let now = Date().timeIntervalSince1970
                    var rows = playbackRoutes.filter { now - (Double($0.value["at"] ?? "") ?? 0) < 86400 }
                    rows[String(domain)] = ["endpoint":active.key, "at":String(now)]
                    UserDefaults.standard.set(rows,forKey:playbackKey)
                }
            }
            activeFailureRecorded = false
        }
    }
    func reportHealthyPlayback() {
        status?(active == nil ? "direct" : "active", "استؤنف تشغيل الفيديو على الاتصال الحالي.")
    }

    func recover(_ url: URL, validationURL: URL? = nil, media: Bool = false, allowDirect: Bool = false, completion: @escaping (Bool) -> Void) {
        generation += 1
        let ticket = generation
        guard #available(iOS 17.0, *) else {
            status?("unsupported", "التبديل الداخلي يحتاج iOS 17 أو أحدث.")
            completion(false); return
        }
        status?("searching", "جارٍ تجهيز واختبار الاتصالات البديلة…")
        let domain = url.host?.lowercased() ?? ""
        let target = validationURL ?? url
        let scope = domain + "|" + (target.host ?? "") + (media ? "|media" : "|page")
        let saved = UserDefaults.standard.dictionary(forKey: self.rememberedKey) as? [String:String] ?? [:]
        let preferred = saved[scope].flatMap { Endpoint($0) } ?? saved[domain].flatMap { Endpoint($0) }
        func startRace() {
            guard generation == ticket else { return }
            candidates { [weak self] items in
                guard let self = self, self.generation == ticket else { return }
                var seen = Set<Endpoint>()
                let priority = (preferred.map { [$0] } ?? []) + (self.standby[scope] ?? []) + self.manuallyAddedEndpoints
                let now = Date()
                self.rejected[scope] = self.rejected[scope]?.filter { now.timeIntervalSince($0.value) < 600 } ?? [:]
                self.failedActive = self.failedActive.filter { now.timeIntervalSince($0.value) < 180 }
                let failed = self.rejected[scope] ?? [:]
                // Reuse measured good endpoints even if the current feed temporarily omits them.
                let learned = self.health.keys.compactMap { key -> Endpoint? in
                    let prefix = scope + "|"
                    guard key.hasPrefix(prefix), let h = self.health[key], h.tier(at: now) == 0 else { return nil }
                    return Endpoint(String(key.dropFirst(prefix.count)))
                }.sorted { $0.key < $1.key }
                let eligible = (priority + learned + items).filter {
                    failed[$0] == nil && self.failedActive[$0] == nil &&
                    !self.quarantined.contains($0.key) && !self.authDenied.contains($0.authority) && seen.insert($0).inserted
                }
                let order = self.ordered(eligible, scope: scope, priority: Set(priority), now: now)
                self.race(Array(order.prefix(600)), page: url, target: target, media: media,
                          scope: scope, ticket: ticket, completion: completion)
            }
        }
        if allowDirect && target != url {
            request(target, using: nil, media: media) { [weak self] code, data, mime, error in
                guard let self = self else { return }
                guard error == nil, self.accepted(code: code, data: data, mime: mime, media: media) else {
                    DispatchQueue.main.async { startRace() }; return
                }
                self.request(url, using: nil, media: false) { code, data, mime, error in
                    DispatchQueue.main.async {
                        guard self.generation == ticket else { return }
                        guard error == nil, self.accepted(code: code, data: data, mime: mime, media: false) else { startRace(); return }
                        WKWebsiteDataStore.default().proxyConfigurations = []
                        self.active = nil; self.activeScope = nil; self.activeFailureRecorded = false
                        self.status?("direct", "الاتصال المباشر اجتاز الاختبار. جارٍ إعادة فتح الحلقة…")
                        completion(true)
                    }
                }
            }
        } else { startRace() }
    }

    @available(iOS 17.0, *)
    private func race(_ list: [Endpoint], page: URL, target: URL, media: Bool, scope: String,
                      ticket: Int, completion: @escaping (Bool) -> Void) {
        guard generation == ticket else { return }
        var next = 0, running = 0
        var resolved = false
        // Stagger the race: first 4, then 10 after 0.65s, then 20 after 1.5s.
        // Immediate failure fills an available slot without waiting for the next stage.
        var limit = 4
        let expires = Date().addingTimeInterval(14)
        func fail() {
            guard !resolved, generation == ticket else { return }
            resolved = true
            status?("failed", "لم يُعثر على اتصال بديل مناسب ضمن وقت الاختبار. يمكنك إعادة المحاولة.")
            completion(false)
        }
        func accept(_ endpoint: Endpoint) {
            guard generation == ticket, !authDenied.contains(endpoint.authority) else { return }
            var backups = standby[scope] ?? []
            if !backups.contains(endpoint) { backups.append(endpoint) }
            standby[scope] = Array(ordered(backups, scope: scope, priority: [], now: Date()).prefix(12))
            guard !resolved else { return }
            resolved = true; active = endpoint; activeScope = scope
            lastPlaybackCredit = .distantPast; activeFailureRecorded = false
            var config = proxyConfiguration(for: endpoint)
            config.allowFailover = false
            WKWebsiteDataStore.default().proxyConfigurations = [config]
            var saved = UserDefaults.standard.dictionary(forKey: rememberedKey) as? [String:String] ?? [:]
            saved[scope] = endpoint.key
            if let domain = page.host?.lowercased() { saved[domain] = endpoint.key }
            UserDefaults.standard.set(saved, forKey: rememberedKey)
            status?("active", media ? "تم اختبار مصدر فيديو واتصال بديل. جارٍ إعادة فتح الحلقة…" : "اتصال بديل اجتاز اختبار الصفحة. جارٍ فتحها…")
            completion(true)
        }
        func launch() {
            guard generation == ticket, !resolved else { return }
            if Date() >= expires { fail(); return }
            while running < limit && next < list.count {
                let endpoint = list[next]; next += 1
                guard !authDenied.contains(endpoint.authority) else { continue }
                running += 1
                let started = Date()
                let finish: (Bool) -> Void = { [weak self] ok in
                    DispatchQueue.main.async {
                        guard let self = self, self.generation == ticket else { return }
                        running -= 1
                        self.observe(endpoint, scope: scope, success: ok, elapsed: Date().timeIntervalSince(started))
                        if ok { accept(endpoint) } else { self.rejected[scope, default: [:]][endpoint] = Date() }
                        if !resolved { launch() }
                    }
                }
                // Test the destination document as well as a usable public media/frame URL.
                request(target, using: endpoint, media: media) { [weak self] code, data, mime, error in
                    guard let self = self, error == nil, self.accepted(code: code, data: data, mime: mime, media: media) else { finish(false); return }
                    if target == page { finish(true); return }
                    self.request(page, using: endpoint, media: false) { code, data, mime, error in
                        finish(error == nil && self.accepted(code: code, data: data, mime: mime, media: false))
                    }
                }
            }
            if !resolved { status?("testing", "جارٍ اختبار \(next) من \(list.count) — حتى \(limit) اتصالًا بالتوازي…") }
            if running == 0 && next >= list.count { fail() }
        }
        DispatchQueue.main.asyncAfter(deadline: .now()+0.65) {
            guard self.generation == ticket, !resolved else { return }
            limit = 10; launch()
        }
        DispatchQueue.main.asyncAfter(deadline: .now()+1.5) {
            guard self.generation == ticket, !resolved else { return }
            limit = 20; launch()
        }
        DispatchQueue.main.asyncAfter(deadline: .now()+14) { if self.generation == ticket && !resolved { fail() } }
        launch()
    }

    private func accepted(code: Int, data: Data, mime: String, media: Bool) -> Bool {
        guard (200...299).contains(code), !data.isEmpty else { return false }
        let body = String(decoding: data.prefix(16000), as: UTF8.self).lowercased()
        let indicators = ["an error occurred in the server components render", "502 bad gateway", "503 service unavailable", "cf-chl-", "just a moment...", "not available in your country",
                          "not available in your region", "geo-blocked", "geoblocked",
                          "region restricted", "access denied", "الخدمة غير متاحة", "تعذر الاتصال بالخادم", "حدث خطأ في الخادم"]
        guard !indicators.contains(where: body.contains) else { return false }
        if !media {
            let clean = body.trimmingCharacters(in: .whitespacesAndNewlines)
            guard !clean.isEmpty && !mime.lowercased().hasPrefix("image/") else { return false }
            if clean.count < 1024 {
                let stripped = clean.replacingOccurrences(of: #"(?i)<!doctype[^>]*>|</?(?:html|body|head)(?:\s[^>]*)?>|<!--[\s\S]*?-->"#, with: "", options: .regularExpression)
                if stripped.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty { return false }
            }
            return true
        }
        let type = mime.lowercased()
        if body.contains("<!doctype html") || body.contains("<body") || body.contains("<script") { return false }
        if type.contains("text/html") || body.trimmingCharacters(in: .whitespacesAndNewlines).hasPrefix("<html") { return false }
        return type.hasPrefix("video/") || type.hasPrefix("audio/") || type.contains("mpegurl") ||
            type.contains("dash+xml") || type.contains("octet-stream") || body.contains("#extm3u") || body.contains("<mpd")
    }

    private final class FeedResults: @unchecked Sendable {
        private let lock = NSLock()
        private var lists: [[Endpoint]]
        init(count: Int) { lists = Array(repeating: [], count: count) }
        func set(_ value: [Endpoint], at index: Int) { lock.lock(); lists[index] = value; lock.unlock() }
        func snapshot() -> [[Endpoint]] { lock.lock(); defer { lock.unlock() }; return lists }
    }
    private let manualProxyKey = "sora.manualProxies112"
    private var manuallyAddedEndpoints: [Endpoint] {
        (UserDefaults.standard.stringArray(forKey: manualProxyKey) ?? []).compactMap { Endpoint($0) }
    }
    var manualProxies: [String] { manuallyAddedEndpoints.map(\.key) }

    func updateManualProxy(action: String, value: String) -> String {
        guard action != "manualList" else { return "" }
        guard value.utf8.count < 128, let endpoint = Endpoint(value) else {
            return "أدخل عنوان IPv4 عامًا مع المنفذ ونوع SOCKS5 أو HTTP"
        }
        var values = manuallyAddedEndpoints
        if action == "manualAdd" {
            guard !authDenied.contains(endpoint.authority) else { return "هذا البروكسي يطلب مصادقة" }
            guard !values.contains(endpoint) else { return "البروكسي موجود" }
            guard values.count < 50 else { return "الحد الأقصى 50 بروكسي" }
            values.append(endpoint)
        } else { values.removeAll { $0 == endpoint } }
        UserDefaults.standard.set(values.map(\.key), forKey: manualProxyKey)
        return action == "manualAdd" ? "تمت الإضافة" : "تمت الإزالة"
    }
    private func candidates(_ onResult: @escaping ([Endpoint]) -> Void, forceRefresh: Bool = false) {
        let cutoff = Date().timeIntervalSince1970 - 24 * 3600
        let expired = quarantined.filter { (auditLastFailure[$0] ?? 0) < cutoff }
        if !expired.isEmpty {
            for id in expired {
                quarantined.remove(id)
                auditFailures.removeValue(forKey: id)
                auditLastFailure.removeValue(forKey: id)
            }
            UserDefaults.standard.set(Array(quarantined), forKey: proxyQuarantineKey)
            UserDefaults.standard.set(auditFailures, forKey: proxyAuditFailuresKey)
            UserDefaults.standard.set(auditLastFailure, forKey: proxyAuditLastFailureKey)
        }
        let completion: ([Endpoint]) -> Void = { [weak self] values in
            var seen = Set<Endpoint>()
            onResult(((self?.manuallyAddedEndpoints ?? []) + values).filter { self?.authDenied.contains($0.authority) != true && seen.insert($0).inserted })
        }
        if !forceRefresh, Date().timeIntervalSince(cacheDate) < 900 && !cache.isEmpty { completion(cache); return }
        if forceRefresh { freshFeedWaiters.append(completion) }
        else if !cache.isEmpty { completion(cache) }
        else { feedWaiters.append(completion) }
        if fetching { return }
        if Date().timeIntervalSince(lastFeedAttempt) < 45 {
            let callbacks = feedWaiters; feedWaiters.removeAll()
            for callback in callbacks { callback(cache) }
            if forceRefresh {
                let freshCallbacks = freshFeedWaiters; freshFeedWaiters.removeAll()
                for callback in freshCallbacks { callback(cache) }
            }
            return
        }
        lastFeedAttempt = Date(); fetching = true
        let sources = feeds
        let results = FeedResults(count: sources.count)
        let config = URLSessionConfiguration.ephemeral
        config.timeoutIntervalForRequest = 6
        config.timeoutIntervalForResource = 9
        config.httpMaximumConnectionsPerHost = 8
        config.httpShouldSetCookies = false
        config.urlCredentialStorage = nil
        let session = URLSession(configuration: config)
        var next = 0, running = 0, completed = 0
        var initialPublished = false
        func publish(final: Bool) {
            let lists = results.snapshot()
            var merged: [Endpoint] = []; var seen = Set<Endpoint>()
            let maxLength = lists.map(\.count).max() ?? 0
            for idx in 0..<maxLength {
                for feed in lists where idx < feed.count {
                    let e = feed[idx]
                    if !self.quarantined.contains(e.key) && !self.authDenied.contains(e.authority) && seen.insert(e).inserted { merged.append(e) }
                }
                if merged.count >= 24000 { break }
            }
            if !merged.isEmpty {
                self.cache = Array(merged.prefix(24000)); self.cacheDate = Date()
                if final {
                    UserDefaults.standard.set(self.cache.map(\.key), forKey: self.cacheKey)
                    UserDefaults.standard.set(self.cacheDate, forKey: self.cacheDateKey)
                }
            }
            if !self.cache.isEmpty || final {
                initialPublished = true
                let callbacks = self.feedWaiters; self.feedWaiters.removeAll()
                for callback in callbacks { callback(self.cache) }
            }
            if final {
                let callbacks = self.freshFeedWaiters; self.freshFeedWaiters.removeAll()
                for callback in callbacks { callback(self.cache) }
            }
        }
        func launch() {
            while running < 12 && next < sources.count {
                let i = next; next += 1
                let feed = sources[i]
                guard let url = URL(string: feed.url) else { completed += 1; continue }
                running += 1
                var request = URLRequest(url: url)
                request.cachePolicy = .reloadIgnoringLocalCacheData
                request.timeoutInterval = 6
                session.dataTask(with: request) { data, response, error in
                    if error == nil, (response as? HTTPURLResponse)?.statusCode == 200,
                       let data, data.count < 4_000_000, let body = String(data: data, encoding: .utf8) {
                        let parsed = body.split(whereSeparator: \.isNewline).prefix(6000).compactMap { Endpoint(String($0), kind: feed.kind) }
                        results.set(parsed, at: i)
                    }
                    DispatchQueue.main.async {
                        running -= 1; completed += 1
                        if (!initialPublished && completed >= 6) || (completed % 12 == 0) { publish(final: false) }
                        if completed == sources.count {
                            publish(final: true); self.fetching = false
                            session.finishTasksAndInvalidate()
                        } else { launch() }
                    }
                }.resume()
            }
        }
        DispatchQueue.main.asyncAfter(deadline: .now()+4) { if !initialPublished { publish(final: false) } }
        launch()
    }

    // Full-feed audit. A proxy is quarantined only after three failed full audits;
    // any later successful probe automatically restores it. A failed probe alone
    // cannot prove that a public endpoint is permanently dead.
    func auditAllProxies(quick: Bool, progress: @escaping (_ state: String, _ total: Int, _ checked: Int, _ live: Int, _ quarantined: Int) -> Void) {
        guard #available(iOS 17.0, *) else {
            progress("unsupported", 0, 0, 0, quarantined.count)
            return
        }
        guard !auditRunning else { return }
        auditRunning = true; auditGeneration += 1
        let ticket = auditGeneration
        if pausedQuick18 != quick || remaining16?.items.isEmpty == true { remaining16 = nil }
        if remaining16 == nil { auditDetails = [:] }
        pausedQuick18 = quick
        progress("loading", 0, 0, 0, quarantined.count)
        if let pending = remaining16, !pending.items.isEmpty {
            remaining16 = nil
            runProxyAudit(pending.items, quick: quick, generation: ticket, progress: progress, previous: pending.checked, successes: pending.live)
            return
        }
        candidates({ [weak self] endpoints in
            guard let self = self, self.auditGeneration == ticket else { return }
            let ranked = self.ordered(endpoints, scope: "*", priority: Set(self.manuallyAddedEndpoints), now: Date())
            let available = ranked.filter { !self.quarantined.contains($0.key) && !self.authDenied.contains($0.authority) }
            let cap = quick ? 96 : 600
            let known = available.filter { (self.health[self.healthID($0, scope: "*")]?.successes ?? 0) > 0 }
            let best = Array(known.prefix(20))
            let used = Set(best)
            let rest = available.filter { !used.contains($0) }
            let fixed = min(rest.count, quick ? 24 : 100)
            let pool = Array(rest.dropFirst(fixed))
            let cursorKey = quick ? "sora.quickCursor17" : "sora.smartCursor17"
            let start = UserDefaults.standard.integer(forKey: cursorKey) % max(1, pool.count)
            let count = min(pool.count, cap - best.count - fixed)
            let rotated = (0..<count).map { pool[(start + $0) % pool.count] }
            UserDefaults.standard.set((start + count) % max(1, pool.count), forKey: cursorKey)
            let list = best + Array(rest.prefix(fixed)) + rotated
            guard !list.isEmpty else {
                self.auditRunning = false
                progress("finished", 0, 0, 0, self.quarantined.count)
                return
            }
            self.runProxyAudit(list, quick: quick, generation: ticket, progress: progress)
        }, forceRefresh: !quick)
    }

    private var pausedQuick18 = false
    private var remaining16: (items: [Endpoint], checked: Int, live: Int)?
    private var checkpoint16: (() -> (items: [Endpoint], checked: Int, live: Int))?
    func pause16() {
        let pending = checkpoint16?()
        cancelProxyAudit()
        remaining16 = pending
    }
    func cancelProxyAudit() {
        remaining16 = nil; checkpoint16 = nil
        guard auditRunning else { return }
        auditGeneration += 1; auditRunning = false
    }

    private func runProxyAudit(_ list: [Endpoint], quick: Bool, generation ticket: Int,
                               progress: @escaping (_ state: String, _ total: Int, _ checked: Int, _ live: Int, _ quarantined: Int) -> Void, previous: Int = 0, successes: Int = 0) {
        let probes = ["https://www.gstatic.com/generate_204", "https://connectivitycheck.gstatic.com/generate_204"]
        var next = 0, running = 0, checked = previous, live = successes
        let total = previous + list.count
        var completed = Set<Endpoint>()
        checkpoint16 = { (list.filter { !completed.contains($0) }, checked, live) }
        let concurrency = ProcessInfo.processInfo.isLowPowerModeEnabled ? 8 : 20
        let timeout: TimeInterval = quick ? 2.5 : 4
        func publish(_ final: Bool = false) {
            guard self.auditGeneration == ticket else { return }
            progress(final ? "finished" : "running", total, checked, live, self.quarantined.count)
        }
        func probe(_ endpoint: Endpoint, index: Int, done: @escaping (Bool, TimeInterval, String) -> Void) {
            guard index < (quick ? 1 : probes.count), let url = URL(string: probes[index]) else { done(false, 0, "other"); return }
            let config = URLSessionConfiguration.ephemeral
            config.timeoutIntervalForRequest = timeout; config.timeoutIntervalForResource = timeout + 1
            config.httpShouldSetCookies = false; config.httpCookieStorage = nil; config.urlCredentialStorage = nil
            if #available(iOS 17.0, *) {
                var route = self.proxyConfiguration(for: endpoint)
                route.allowFailover = false
                config.proxyConfigurations = [route]
            }
            var request = URLRequest(url: url, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: timeout)
            request.setValue("SORA-Proxy-Audit/1.0", forHTTPHeaderField: "User-Agent")
            let started = Date()
            let auth = SORAProxyAuthGuard()
            let session = URLSession(configuration: config, delegate: auth, delegateQueue: nil)
            session.dataTask(with: request) { _, response, error in
                let code = (response as? HTTPURLResponse)?.statusCode ?? 0
                let ok = error == nil && code == 204 && response?.url?.host == url.host
                session.finishTasksAndInvalidate()
                let failure = error as? URLError
                if auth.denied || code == 407 { done(false, 0, "auth") }
                else if ok {
                    let latency = Date().timeIntervalSince(started)
                    done(true, latency, latency <= 1 ? "fast" : "otherLive")
                } else if failure?.code == .notConnectedToInternet { done(false, 0, "offline") }
                else if index + 1 < (quick ? 1 : probes.count) { probe(endpoint, index: index + 1, done: done) }
                else if failure?.code == .timedOut { done(false, 0, "timeout") }
                else { done(false, 0, code > 0 ? "unexpected" : "network") }
            }.resume()
        }
        func launch() {
            guard self.auditGeneration == ticket else { return }
            while running < concurrency && next < list.count && live < 12 {
                let endpoint = list[next]; next += 1; running += 1
                probe(endpoint, index: 0) { ok, elapsed, reason in
                    DispatchQueue.main.async {
                        guard self.auditGeneration == ticket else { return }
                        running -= 1; checked += 1; completed.insert(endpoint)
                        self.auditDetails[reason, default: 0] += 1
                        if reason == "auth" { self.recordProxyAuthentication(endpoint) }
                        if ok {
                            live += 1; self.auditFailures.removeValue(forKey: endpoint.key)
                            self.auditLastFailure.removeValue(forKey: endpoint.key)
                            self.quarantined.remove(endpoint.key)
                            self.observe(endpoint, scope: "*", success: true, elapsed: elapsed)
                        } else if !quick && reason != "auth" && reason != "offline" {
                            let now = Date().timeIntervalSince1970
                            let previous = self.auditLastFailure[endpoint.key] ?? 0
                            let failures = (self.auditFailures[endpoint.key] ?? 0) + (now - previous >= 600 ? 1 : 0)
                            if now - previous >= 600 {
                                self.auditFailures[endpoint.key] = failures
                                self.auditLastFailure[endpoint.key] = now
                            }
                            self.observe(endpoint, scope: "*", success: false)
                            if failures >= 3 { self.quarantined.insert(endpoint.key) }
                        }
                        if checked < total && checked % (quick ? 4 : 25) == 0 { publish() }
                        if checked == total || (live >= 12 && running == 0) {
                            self.checkpoint16 = nil
                            UserDefaults.standard.set(Array(self.quarantined).sorted(), forKey: self.proxyQuarantineKey)
                            UserDefaults.standard.set(self.auditFailures, forKey: self.proxyAuditFailuresKey)
                            UserDefaults.standard.set(self.auditLastFailure, forKey: self.proxyAuditLastFailureKey)
                            self.cache = self.cache.filter { !self.quarantined.contains($0.key) }
                            self.healthSavePending = false; self.saveHealth()
                            self.auditRunning = false; publish(true)
                        } else { launch() }
                    }
                }
            }
        }
        progress("running", total, checked, live, quarantined.count)
        if live >= 12 { checkpoint16 = nil; auditRunning = false; publish(true); return }
        launch()
    }

    @available(iOS 17.0, *)
    private func proxyConfiguration(for endpoint: Endpoint) -> ProxyConfiguration {
        let address: NWEndpoint = .hostPort(host: .init(endpoint.host), port: .init(rawValue: endpoint.port)!)
        switch endpoint.kind {
        case .socks5: return ProxyConfiguration(socksv5Proxy: address)
        case .http: return ProxyConfiguration(httpCONNECTProxy: address, tlsOptions: nil)
        }
    }

    private func request(_ url: URL, using endpoint: Endpoint?, media: Bool, completion: @escaping (Int, Data, String, Error?) -> Void) {
        let config = URLSessionConfiguration.ephemeral
        config.timeoutIntervalForRequest = 5
        config.timeoutIntervalForResource = 7
        config.httpShouldSetCookies = false
        config.httpCookieStorage = nil
        config.urlCredentialStorage = nil
        config.urlCache = nil
        if #available(iOS 17.0, *), let endpoint {
            var proxy = proxyConfiguration(for: endpoint)
            proxy.allowFailover = false
            config.proxyConfigurations = [proxy]
        }
        var request = URLRequest(url: url)
        request.cachePolicy = .reloadIgnoringLocalCacheData
        request.timeoutInterval = 6
        request.setValue("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Mobile/15E148 Safari/604.1", forHTTPHeaderField: "User-Agent")
        if media { request.setValue("bytes=0-65535", forHTTPHeaderField: "Range") }
        let reader = SORAProbeReader { [weak self] code, data, mime, error in
            if code == 407, let endpoint {
                DispatchQueue.main.async { self?.recordProxyAuthentication(endpoint) }
            }
            completion(code, data, mime, error)
        }
        let session = URLSession(configuration: config, delegate: reader, delegateQueue: nil)
        session.dataTask(with: request).resume()
    }
}

// Read only a small sample; a server ignoring Range must not download an entire episode.
private class SORAProxyAuthGuard: NSObject, URLSessionTaskDelegate, @unchecked Sendable {
    private(set) var denied = false

    static func requiresPassword(_ challenge: URLAuthenticationChallenge) -> Bool {
        challenge.protectionSpace.isProxy() &&
            challenge.protectionSpace.authenticationMethod != NSURLAuthenticationMethodServerTrust
    }

    func urlSession(_ session: URLSession, task: URLSessionTask, didReceive challenge: URLAuthenticationChallenge,
                    completionHandler: @escaping @MainActor @Sendable (URLSession.AuthChallengeDisposition, URLCredential?) -> Void) {
        respond(to: challenge, completionHandler: completionHandler)
    }

    func urlSession(_ session: URLSession, didReceive challenge: URLAuthenticationChallenge,
                    completionHandler: @escaping @MainActor @Sendable (URLSession.AuthChallengeDisposition, URLCredential?) -> Void) {
        respond(to: challenge, completionHandler: completionHandler)
    }

    private func respond(to challenge: URLAuthenticationChallenge,
                         completionHandler: @escaping @MainActor @Sendable (URLSession.AuthChallengeDisposition, URLCredential?) -> Void) {
        if Self.requiresPassword(challenge) {
            denied = true
            DispatchQueue.main.async { completionHandler(.cancelAuthenticationChallenge, nil) }
        } else {
            DispatchQueue.main.async { completionHandler(.performDefaultHandling, nil) }
        }
    }
}

private final class SORAProbeReader: SORAProxyAuthGuard, URLSessionDataDelegate, @unchecked Sendable {
    private let completion: (Int, Data, String, Error?) -> Void
    private var body = Data(), code = 0, mime = "", reachedLimit = false
    init(completion: @escaping (Int, Data, String, Error?) -> Void) { self.completion = completion }
    func urlSession(_ session: URLSession, dataTask: URLSessionDataTask, didReceive response: URLResponse,
                    completionHandler: @escaping (URLSession.ResponseDisposition) -> Void) {
        code = (response as? HTTPURLResponse)?.statusCode ?? 0
        mime = response.mimeType ?? ""
        completionHandler(.allow)
    }
    func urlSession(_ session: URLSession, dataTask: URLSessionDataTask, didReceive data: Data) {
        body.append(contentsOf: data.prefix(max(0, 65536-body.count)))
        if body.count >= 65536 { reachedLimit = true; dataTask.cancel() }
    }
    func urlSession(_ session: URLSession, task: URLSessionTask, didCompleteWithError error: Error?) {
        completion(denied ? 407 : code, body, mime, reachedLimit ? nil : error)
        session.finishTasksAndInvalidate()
    }
}

// Isolated, single-at-a-time public previews. Sessions and cookies are not shared.
final class SoraPreviewCapture: NSObject, WKNavigationDelegate {
    private weak var host: UIView?
    private let previewClip = UIView(frame: CGRect(x: 0, y: 0, width: 1, height: 1))
    private var current: WKWebView?
    private var active: String?
    private var queue: [String] = []
    private var generation = 0
    private let completion: (String, String?) -> Void
    private let directory: URL
    init(host: UIView, completion: @escaping (String, String?) -> Void) {
        self.host = host; self.completion = completion
        directory = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask)[0].appendingPathComponent("SoraPreviews1131", isDirectory: true)
        super.init()
        try? FileManager.default.createDirectory(at: directory, withIntermediateDirectories: true)
    }
    private func safe(_ raw: String) -> URL? {
        guard raw.utf8.count < 2000, let url = URL(string: raw), url.scheme?.lowercased() == "https",
              let host = url.host?.lowercased(), host.contains("."), url.user == nil, url.password == nil,
              !host.contains(":"), !host.allSatisfy({ $0.isNumber || $0 == "." }),
              !["localhost", "local", "internal", "lan", "home", "test"].contains(where: { host == $0 || host.hasSuffix("." + $0) }) else { return nil }
        return url
    }
    private func path(_ raw: String) -> URL {
        let hash = SHA256.hash(data: Data(raw.utf8)).map { String(format: "%02x", $0) }.joined()
        return directory.appendingPathComponent(hash + ".jpg")
    }
    func cancelPending20() {
        let old = queue; queue.removeAll(); for raw in old { completion(raw, nil) }
        if active != nil {
            generation += 1
            let raw = active
            active = nil
            current?.navigationDelegate = nil
            current?.stopLoading()
            current?.removeFromSuperview()
            current = nil
            if let raw { completion(raw, nil) }
        }
    }
    func clear() {
        cancelPending20()
        let files = (try? FileManager.default.contentsOfDirectory(at: directory, includingPropertiesForKeys: nil)) ?? []
        for file in files { try? FileManager.default.removeItem(at: file) }
    }
    func request(_ raw: String) {
        guard safe(raw) != nil else { completion(raw, nil); return }
        let file = path(raw)
        if let date = (try? file.resourceValues(forKeys: [.contentModificationDateKey]))?.contentModificationDate,
           Date().timeIntervalSince(date) < 7 * 86400, let data = try? Data(contentsOf: file), data.count < 700000 {
            completion(raw, "data:image/jpeg;base64," + data.base64EncodedString()); return
        }
        guard active != raw, !queue.contains(raw), queue.count < 30 else { completion(raw, nil); return }
        queue.append(raw); pump()
    }
    private func pump() {
        guard current == nil, !queue.isEmpty, let host = host else { return }
        let raw = queue.removeFirst(); guard let url = safe(raw) else { completion(raw, nil); pump(); return }
        active = raw; generation += 1; let token = generation
        let config = WKWebViewConfiguration(); config.websiteDataStore = .nonPersistent()
        config.allowsInlineMediaPlayback = false; config.mediaTypesRequiringUserActionForPlayback = .all
        config.preferences.javaScriptCanOpenWindowsAutomatically = false
        let web = WKWebView(frame: CGRect(x: 0, y: 0, width: 390, height: 660), configuration: config)
        web.navigationDelegate = self; web.isUserInteractionEnabled = false
        // Keep WebKit attached for snapshotting, fully clipped outside the screen.
        previewClip.frame = CGRect(x: -4, y: -4, width: 1, height: 1)
        previewClip.clipsToBounds = true
        previewClip.isUserInteractionEnabled = false
        previewClip.accessibilityElementsHidden = true
        if previewClip.superview == nil { host.insertSubview(previewClip, at: 0) }
        previewClip.addSubview(web); current = web
        web.load(URLRequest(url: url, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 12))
        DispatchQueue.main.asyncAfter(deadline: .now() + 14) { [weak self] in guard let self, self.generation == token, self.current != nil else { return }; self.finish(nil) }
    }
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = action.request.url, safe(url.absoluteString) != nil else { decisionHandler(.cancel); return }
        if action.targetFrame == nil { decisionHandler(.cancel); return }; decisionHandler(.allow)
    }
    func webView(_ webView: WKWebView, decidePolicyFor response: WKNavigationResponse, decisionHandler: @escaping (WKNavigationResponsePolicy) -> Void) {
        if response.isForMainFrame, let r = response.response as? HTTPURLResponse, !(200...299).contains(r.statusCode) { decisionHandler(.cancel); finish(nil); return }
        decisionHandler(.allow)
    }
    func webView(_ webView: WKWebView, didReceive challenge: URLAuthenticationChallenge,
                 completionHandler: @escaping @Sendable (URLSession.AuthChallengeDisposition, URLCredential?) -> Void) {
        completionHandler(SORAProxyAuthGuard.requiresPassword(challenge) ? .cancelAuthenticationChallenge : .performDefaultHandling, nil)
    }
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        let token = generation
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.6) { [weak self, weak webView] in
            guard let self, let webView else { return }
            self.waitForArtwork(webView, token: token, retries: 5)
        }
    }

    private func waitForArtwork(_ webView: WKWebView, token: Int, retries: Int) {
        guard current === webView, generation == token else { return }
        let script = #"""
        (() => {
          const b = document.body;
          if (!b) return 'waiting';
          const banner = (document.title + ' ' + (b.innerText || '').slice(0,420)).toLowerCase();
          if (/captcha|just a moment|checking your browser|access denied|domain for sale|web server is down|\b(?:403|404|502|503) forbidden\b/i.test(banner)) return 'blocked';
          for (const el of b.querySelectorAll('input[type=password],dialog[open],[aria-modal=true]')) {
            const r = el.getBoundingClientRect(),s = getComputedStyle(el);
            if (r.width > 20 && r.height > 10 && s.visibility === 'visible' && s.display !== 'none') return 'blocked';
          }
          const host = location.hostname.replace(/^www\./i,'').split('.')[0];
          const bad = value => {
            const url = String(value || '').split(/[?#]/)[0].replace(/["')]+$/,'');
            const file = url.split('/').pop()?.split('.')[0]?.toLowerCase();
            return !url || file === host || /(?:^|[/_.-])(?:logo|favicon|site-icon|placeholder|brand|banner-ad|sprite)(?:[/_.-]|$)/i.test(url);
          };
          const candidates = [...b.querySelectorAll('main img, article img, img, video[poster], [style*="background-image"], main section')].slice(0,350);
          for (const el of candidates) {
            const rect = el.getBoundingClientRect(),s = getComputedStyle(el);
            if (rect.width < Math.max(88,innerWidth*.21) || rect.height < 62 || rect.width*rect.height < 9800 ||
                rect.bottom < 8 || rect.top > innerHeight*1.45 || s.visibility !== 'visible' || s.display === 'none' || Number(s.opacity) < .2) continue;
            if (el.closest('header, [role="banner"], [data-ad-slot], .ad-banner, [role="dialog"]')) continue;
            if (/\b(?:logo|branding|avatar|favicon)\b/i.test(el.getAttribute('alt') || '')) continue;
            if (el.tagName === 'IMG' && (!el.complete || el.naturalWidth < 120 || el.naturalHeight < 96)) continue;
            const source = el.currentSrc || el.poster || (s.backgroundImage.startsWith('url(') ? s.backgroundImage : '');
            if (bad(source)) continue;
            if (el.tagName === 'IMG' && el.naturalWidth === el.naturalHeight && el.naturalWidth <= 384) continue;
            const scroll = Math.min(innerHeight, Math.max(0, rect.top + scrollY - 35));
            if (rect.top > innerHeight*.47 && scroll > scrollY + 40) window.scrollTo(0, scroll);
            return 'art';
          }
          return 'waiting';
        })()
        """#
        webView.evaluateJavaScript(script) { [weak self, weak webView] result, error in
            guard let self, let webView, self.current === webView, self.generation == token else { return }
            if error != nil || (result as? String) == "blocked" { self.finish(nil); return }
            if (result as? String) != "art" {
                guard retries > 0 else { self.finish(nil); return }
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.8) { [weak self, weak webView] in
                    guard let self, let webView else { return }
                    self.waitForArtwork(webView, token: token, retries: retries - 1)
                }
                return
            }
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.25) { [weak self, weak webView] in
                guard let self, let webView, self.current === webView, self.generation == token else { return }
                let config = WKSnapshotConfiguration()
                config.rect = CGRect(x: 0, y: 0, width: webView.bounds.width, height: min(350, webView.bounds.height))
                config.snapshotWidth = NSNumber(value: 460)
                webView.takeSnapshot(with: config) { [weak self] image, _ in
                    guard let self, self.generation == token else { return }
                    self.finish(image.flatMap { self.isUseful($0) ? $0.jpegData(compressionQuality: 0.78) : nil })
                }
            }
        }
    }
    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) { if current === webView { finish(nil) } }
    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) { if current === webView { finish(nil) } }
    private func isUseful(_ image: UIImage) -> Bool {
        guard let source = image.cgImage else { return false }
        var pixels = [UInt8](repeating: 0, count: 16 * 16 * 4)
        let rendered = pixels.withUnsafeMutableBytes { bytes -> Bool in
            guard let context = CGContext(data: bytes.baseAddress, width: 16, height: 16, bitsPerComponent: 8, bytesPerRow: 64, space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue) else { return false }
            context.draw(source, in: CGRect(x: 0, y: 0, width: 16, height: 16)); return true
        }
        guard rendered else { return false }
        var levels: [Int] = []
        levels.reserveCapacity(256)
        for offset in stride(from: 0, to: pixels.count, by: 4) {
            let red = Int(pixels[offset])
            let green = Int(pixels[offset + 1])
            let blue = Int(pixels[offset + 2])
            levels.append((red * 3 + green * 6 + blue) / 10)
        }
        levels.sort()
        // A few bright letters on an otherwise empty page do not make a cover.
        return levels[224] - levels[32] > 24 && levels[187] > 37
    }
    private func finish(_ data: Data?) {
        guard let raw = active else { return }
        generation += 1; current?.stopLoading(); current?.navigationDelegate = nil; current?.removeFromSuperview(); current = nil; active = nil
        if let data, !data.isEmpty, data.count < 700000 {
            try? data.write(to: path(raw), options: .atomic)
            let files = (try? FileManager.default.contentsOfDirectory(at: directory, includingPropertiesForKeys: [.contentModificationDateKey])) ?? []
            let sorted = files.sorted { ((try? $0.resourceValues(forKeys: [.contentModificationDateKey]))?.contentModificationDate ?? .distantPast) > ((try? $1.resourceValues(forKeys: [.contentModificationDateKey]))?.contentModificationDate ?? .distantPast) }
            for file in sorted.dropFirst(96) { try? FileManager.default.removeItem(at: file) }
            completion(raw, "data:image/jpeg;base64," + data.base64EncodedString())
        } else if let cached = try? Data(contentsOf: path(raw)), !cached.isEmpty, cached.count < 700000 {
            completion(raw, "data:image/jpeg;base64," + cached.base64EncodedString())
        } else { completion(raw, nil) }
        pump()
    }
}


private final class SoraSearchRedirectPolicy: NSObject, URLSessionTaskDelegate, @unchecked Sendable {
    static func allows(_ url: URL) -> Bool {
        guard url.scheme?.lowercased() == "https", url.user == nil, url.password == nil, url.port == nil,
              let host = url.host?.lowercased(), host.contains("."),
              let suffix = host.split(separator: ".").last, suffix.first?.isLetter == true else { return false }
        return !["local", "internal", "localhost", "lan", "home", "test"].contains(String(suffix))
    }

    static func read(_ url: URL, using session: URLSession) async -> String {
        do {
            var request = URLRequest(url: url)
            request.setValue("text/html,application/xhtml+xml", forHTTPHeaderField: "Accept")
            let (bytes, response) = try await session.bytes(for: request)
            let limit = 1_500_000
            guard let http = response as? HTTPURLResponse, http.statusCode == 200,
                  http.mimeType?.contains("html") == true,
                  http.expectedContentLength <= Int64(limit) else { return "" }
            var data = Data()
            for try await byte in bytes {
                if data.count == limit { return "" }
                data.append(byte)
            }
            return String(decoding: data, as: UTF8.self)
        } catch {
            return ""
        }
    }

    func urlSession(_ session: URLSession, task: URLSessionTask, willPerformHTTPRedirection response: HTTPURLResponse,
                    newRequest request: URLRequest, completionHandler: @escaping (URLRequest?) -> Void) {
        guard let original = task.originalRequest?.url, let target = request.url,
              Self.allows(target), original.host?.lowercased() == target.host?.lowercased() else {
            completionHandler(nil)
            return
        }
        completionHandler(request)
    }
}


private final class SoraPlaybackMenu: UIViewController, UITableViewDataSource, UITableViewDelegate {
    struct Row {
        let title: String
        let symbol: String?
        let key: String?
        let selected: Bool
        let destructive: Bool
        let children: [Row]

        init?(_ payload: [String: Any], depth: Int = 0) {
            guard let title = payload["title"] as? String, !title.isEmpty else { return nil }
            self.title = String(title.prefix(75))
            symbol = (payload["icon"] as? String).map { String($0.prefix(40)) }
            key = (payload["id"] as? String).flatMap { $0.count < 18 ? $0 : nil }
            selected = payload["selected"] as? Bool == true
            destructive = payload["destructive"] as? Bool == true
            if depth < 2, let children = payload["children"] as? [[String: Any]] {
                self.children = children.prefix(20).compactMap { Row($0, depth: depth + 1) }
            } else {
                children = []
            }
            guard key != nil || !children.isEmpty else { return nil }
        }
    }

    private let list = UITableView(frame: .zero, style: .plain)
    private var pages: [(title: String, rows: [Row])]
    private let select: (String) -> Void

    init?(payload: [[String: Any]], select: @escaping (String) -> Void) {
        let items = payload.prefix(20).compactMap { Row($0) }
        guard !items.isEmpty else { return nil }
        pages = [("", items)]
        self.select = select
        super.init(nibName: nil, bundle: nil)
        modalPresentationStyle = .popover
        overrideUserInterfaceStyle = .dark
        resize()
    }

    required init?(coder: NSCoder) { nil }

    override func viewDidLoad() {
        super.viewDidLoad()
        let glass = UIVisualEffectView(effect: UIBlurEffect(style: .systemChromeMaterialDark))
        glass.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(glass)
        list.translatesAutoresizingMaskIntoConstraints = false
        list.semanticContentAttribute = .forceRightToLeft
        list.backgroundColor = .clear
        list.separatorColor = UIColor.white.withAlphaComponent(0.12)
        list.rowHeight = 46
        list.contentInsetAdjustmentBehavior = .never
        list.dataSource = self
        list.delegate = self
        list.register(UITableViewCell.self, forCellReuseIdentifier: "option")
        glass.contentView.addSubview(list)
        NSLayoutConstraint.activate([
            glass.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            glass.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            glass.topAnchor.constraint(equalTo: view.topAnchor),
            glass.bottomAnchor.constraint(equalTo: view.bottomAnchor),
            list.leadingAnchor.constraint(equalTo: glass.contentView.leadingAnchor),
            list.trailingAnchor.constraint(equalTo: glass.contentView.trailingAnchor),
            list.topAnchor.constraint(equalTo: glass.contentView.topAnchor),
            list.bottomAnchor.constraint(equalTo: glass.contentView.bottomAnchor)
        ])
    }

    private var hasBackRow: Bool { pages.count > 1 }
    private var rows: [Row] { pages.last?.rows ?? [] }

    private func resize() {
        let rowsHeight = CGFloat(rows.count + (hasBackRow ? 1 : 0)) * 46
        preferredContentSize = CGSize(width: 232, height: min(276, rowsHeight))
    }

    func tableView(_ tableView: UITableView, numberOfRowsInSection section: Int) -> Int {
        rows.count + (hasBackRow ? 1 : 0)
    }

    func tableView(_ tableView: UITableView, cellForRowAt indexPath: IndexPath) -> UITableViewCell {
        let cell = tableView.dequeueReusableCell(withIdentifier: "option", for: indexPath)
        cell.backgroundColor = .clear
        cell.tintColor = UIColor(red: 0.71, green: 0.84, blue: 1, alpha: 1)
        cell.accessoryType = .none
        var content = cell.defaultContentConfiguration()
        content.textProperties.font = .preferredFont(forTextStyle: .subheadline)
        content.textProperties.numberOfLines = 2
        content.textProperties.alignment = .natural
        content.imageProperties.tintColor = .secondaryLabel
        if hasBackRow && indexPath.row == 0 {
            content.text = pages.last?.title
            content.image = UIImage(systemName: "chevron.forward")
            cell.accessibilityLabel = "رجوع"
        } else {
            let row = rows[indexPath.row - (hasBackRow ? 1 : 0)]
            content.text = row.title
            if row.destructive { content.textProperties.color = .systemRed }
            content.image = row.symbol.flatMap { UIImage(systemName: $0) }
            cell.accessoryType = row.selected ? .checkmark : row.children.isEmpty ? .none : .disclosureIndicator
            cell.accessibilityLabel = row.title
        }
        cell.contentConfiguration = content
        return cell
    }

    func tableView(_ tableView: UITableView, didSelectRowAt indexPath: IndexPath) {
        if hasBackRow && indexPath.row == 0 {
            pages.removeLast()
        } else {
            let row = rows[indexPath.row - (hasBackRow ? 1 : 0)]
            if let key = row.key {
                dismiss(animated: true) { [select] in select(key) }
                return
            }
            pages.append((row.title, row.children))
        }
        resize()
        UIView.transition(with: list, duration: UIAccessibility.isReduceMotionEnabled ? 0 : 0.15,
                          options: .transitionCrossDissolve, animations: {
            tableView.reloadData()
            tableView.setContentOffset(.zero, animated: false)
        })
    }
}
