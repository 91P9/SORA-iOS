// This script runs after the production model in the same Swift invocation.
let suite19 = "sora.tests." + UUID().uuidString
let prefs19 = UserDefaults(suiteName:suite19)!
defer { prefs19.removePersistentDomain(forName:suite19) }
let now19 = Date(timeIntervalSince1970:2_000_000_000)
func after19(_ seconds:Double) -> Date { now19.addingTimeInterval(seconds) }
let first19 = URL(string:"https://private-show.example/watch/hidden-title?id=PROTECTED#fragment")!
let second19 = URL(string:"https://another.example/episode?password=PRIVATE")!
let log19 = DiagnosticLog19(defaults:prefs19,now:now19)
precondition(!log19.enabled && log19.record(.connection,url:first19,now:now19) == nil && log19.events.isEmpty)
log19.enable(true)
let identifier19 = log19.record(.stall,url:first19,viaProxy:false,now:now19)!
precondition(log19.record(.stall,url:first19,viaProxy:false,now:after19(2)) == identifier19)
precondition(log19.events.count == 1)
log19.playbackReturned(identifier19,url:second19,now:after19(4))
precondition(!log19.events[0].resumed)
log19.playbackReturned(identifier19,url:first19,now:after19(5))
precondition(log19.events[0].resumed)
log19.record(.stall,url:second19,viaProxy:true,now:after19(7))
let blank19 = log19.record(.blank,url:first19,now:after19(11))!
log19.playbackReturned(blank19,url:first19,now:after19(15))
precondition(!log19.events[0].resumed)
precondition(DiagnosticLog19.groups(log19.events).first?.count == 2)
precondition(DiagnosticLog19.groups(log19.events).first?.type == .stall)
precondition(Set(log19.events.compactMap{$0.site}).count == 2)
let report19 = DiagnosticLog19.report(log19.events)
precondition(report19.contains("مرتين في موقعين"))
precondition(DiagnosticLog19.recoveries(1) == "عاد التشغيل في حالة واحدة")
precondition(DiagnosticLog19.recoveries(2) == "عاد التشغيل في حالتين")
precondition(DiagnosticLog19.age(now19,at:after19(59)) == "الآن")
precondition(DiagnosticLog19.age(now19,at:after19(60)) == "قبل دقيقة")
precondition(DiagnosticLog19.age(now19,at:after19(130)) == "قبل دقيقتين")
precondition(DiagnosticLog19.age(now19,at:after19(7200)) == "قبل ساعتين")
precondition(DiagnosticLog19.age(now19,at:after19(3 * 86400)).hasSuffix("أيام"))
let stored19 = String(decoding:prefs19.data(forKey:"sora.study19")!,as:UTF8.self)
for value in ["private-show","another.example","hidden-title","PROTECTED","PRIVATE","fragment","https://","password="] {
    precondition(!report19.contains(value) && !stored19.contains(value))
}
for row in log19.events {
    precondition(!report19.contains(row.site!) && !report19.contains(row.id.uuidString))
}
precondition(report19.contains("عاد التشغيل") && report19.contains("موقع 2"))
let reload19 = DiagnosticLog19(defaults:prefs19,now:after19(16))
precondition(reload19.enabled && reload19.events.count == 3)
precondition(reload19.siteKey(first19) == log19.siteKey(first19))
reload19.enable(false)
reload19.record(.settings,now:after19(22))
precondition(reload19.events.count == 3)
reload19.enable(true)
for index in 1...95 { reload19.record(.search, now:after19(Double(index * 25))) }
precondition(reload19.events.count == 80)
reload19.trim(after19(9 * 86400))
precondition(reload19.events.isEmpty)
let previous19 = reload19.siteKey(first19)
reload19.record(.settings,now:now19)
reload19.clear()
precondition(reload19.siteKey(first19) != previous19)
precondition(prefs19.data(forKey:"sora.study19") == nil)
precondition(DiagnosticLog19(defaults:prefs19,now:now19).events.isEmpty)
precondition(Issue19.http(200)==nil && Issue19.http(429) == .rateLimit && Issue19.http(503) == .server)
precondition(Issue19.navigation(URLError(.cancelled) as NSError)==nil)
precondition(Issue19.navigation(URLError(.timedOut) as NSError) == .timeout)
precondition(Issue19.navigation(URLError(.notConnectedToInternet) as NSError) == .offline)
print("Study model passed. Consent, privacy, relaunch, retention, clearing, classification and real playback signals checked.")
