import Foundation
import Combine
import CryptoKit

// Only closed event types cross the diagnostic boundary. Never persist an
// NSError description, a WebKit message, a title, a URL or a search phrase.
enum Issue19: String, Codable, CaseIterable {
    case offline, dns, timeout, connection, tls, proxyAuth, noRoute
    case denied, missing, rateLimit, server, blank, episode
    case stall, mediaNetwork, format, decode, captions
    case shield, filters, overlay, search, unsupported, settings, storage, webProcess, interface

    var area: String {
        switch self {
        case .offline,.dns,.timeout,.connection,.tls,.proxyAuth,.noRoute: return "الاتصال"
        case .denied,.missing,.rateLimit,.server,.blank,.episode: return "الموقع"
        case .stall,.mediaNetwork,.format,.decode,.captions: return "المشغّل"
        case .shield,.filters,.overlay: return "الحماية"
        case .search,.unsupported: return "البحث"
        case .settings,.storage,.webProcess,.interface: return "التطبيق"
        }
    }
    var info: (title: String, advice: String) {
        switch self {
        case .offline: return ("انقطع الإنترنت", "انتظر عودة الشبكة ثم أعد فتح الصفحة.")
        case .dns: return ("تعذّر العثور على الخادم", "تحقق من كتابة اسم الموقع. إذا تكررت المشكلة في مواقع مختلفة فجرّب شبكة أخرى.")
        case .timeout: return ("انتهت مهلة الاتصال", "تأخر الرد. قارن بصفحة أخرى قبل إعادة المحاولة.")
        case .connection: return ("تعذّر الاتصال بالموقع", "جرّب صفحة أخرى من المصدر نفسه لمعرفة إن كانت المشكلة محصورة في صفحة واحدة.")
        case .tls: return ("تعذّر تأمين الاتصال", "تحقق من تاريخ الجهاز واسم الموقع. لا تدخل بياناتك إذا استمر التحذير.")
        case .proxyAuth: return ("طلب الوسيط تسجيل دخول", "استبعد سورا هذا الاتصال. لا تدخل كلمة مرورك في نافذة الوسيط.")
        case .noRoute: return ("تعذّرت استعادة الاتصال", "انتهت محاولات الاستعادة. تحقق من الشبكة ومن حالة الموقع قبل المحاولة مجددًا.")
        case .denied: return ("رفض الموقع الطلب", "قد يتطلب المحتوى حسابًا أو إذنًا. راجع شروط الوصول داخل الموقع.")
        case .missing: return ("الصفحة غير موجودة", "افتح العمل من فهرس الموقع. قد يكون عنوان الحلقة تغيّر.")
        case .rateLimit: return ("طلبات كثيرة", "انتظر قبل إعادة التحميل حتى يسمح الموقع بطلب آخر.")
        case .server: return ("خطأ في استجابة الخادم", "جرّب لاحقًا. قد يكون المصدر غير متاح مؤقتًا.")
        case .blank: return ("صفحة بلا محتوى ظاهر", "جرّب «إصلاح عرض الصفحة مؤقتًا» من الحماية. قد يكون الموقع بطيئًا أو أحد عناصره مخفيًا.")
        case .episode: return ("نقرة الحلقة لم تستجب", "حدّث الصفحة أو اختر حلقة أخرى للمقارنة. قد يكون الرابط أو مشغّل الموقع متوقفًا.")
        case .stall: return ("توقّف تقدّم الفيديو", "خفّض الجودة إن توفرت. جرّب مشغّل الموقع إذا تكرر التوقف في الموضع نفسه.")
        case .mediaNetwork: return ("انقطع تحميل الفيديو", "تحقق من الشبكة. إذا كانت الصفحة تعمل فقد يكون خادم الفيديو وحده متعذّرًا.")
        case .format: return ("مصدر فيديو غير مدعوم", "جرّب مشغّل الموقع أو صيغة أخرى إن توفرت.")
        case .decode: return ("تعذّر فك ترميز الفيديو", "جرّب جودة أو مسار فيديو آخر. قد يكون الملف تالفًا.")
        case .captions: return ("مشكلة في الترجمة", "راجع المسار واللغة والتوقيت من قائمة المشغّل.")
        case .shield: return ("الحماية منعت فتح الصفحة", "راجع القواعد المخصصة إن كنت تعرف الصفحة وتثق بها.")
        case .filters: return ("تعذّر تحديث الحماية", "أعد التحديث من إعدادات الحماية بعد استقرار الشبكة.")
        case .overlay: return ("عنصر يحجب الفيديو", "راجع خيارات الحماية للموقع. أبلغ عن التداخل إن استمر.")
        case .search: return ("بعض مصادر البحث لم تستجب", "أعد محاولة البحث. قد يفتح المصدر في المتصفح دون أن يتيح بحثًا آليًا.")
        case .unsupported: return ("البحث غير مدعوم", "استخدم البحث داخل الموقع لهذا المصدر.")
        case .settings: return ("تعذّر فتح قسم الإعدادات", "ارجع إلى الإعدادات وأعد المحاولة. يمكنك مشاركة التقرير إذا تكرر الخطأ.")
        case .storage: return ("تعذّر حفظ بيانات محلية", "افحص مساحة التخزين وخذ نسخة من المكتبة قبل أي حذف.")
        case .webProcess: return ("توقفت صفحة WebKit", "أعاد سورا طلب الصفحة. إذا تكرر التوقف أغلق الصفحات الثقيلة وجرّب مجددًا.")
        case .interface: return ("خطأ في واجهة سورا", "عد إلى الصفحة الرئيسية. إذا تكرر الخطأ بعد إعادة الفتح فشارك التقرير.")
        }
    }

    static func http(_ code: Int) -> Issue19? {
        switch code {
        case 401,403,451: return .denied
        case 404,410: return .missing
        case 408: return .timeout
        case 429: return .rateLimit
        case 500...599: return .server
        default: return nil
        }
    }
    static func navigation(_ error: NSError) -> Issue19? {
        guard error.domain == NSURLErrorDomain else { return nil }
        switch URLError.Code(rawValue: error.code) {
        case .cancelled: return nil
        case .notConnectedToInternet: return .offline
        case .dnsLookupFailed,.cannotFindHost: return .dns
        case .timedOut: return .timeout
        case .secureConnectionFailed,.serverCertificateUntrusted,.serverCertificateHasBadDate,
             .serverCertificateHasUnknownRoot,.serverCertificateNotYetValid: return .tls
        default: return .connection
        }
    }
}

struct Incident19: Codable, Identifiable {
    let id: UUID
    let type: Issue19
    let time: Date
    let site: String?
    let viaProxy: Bool?
    let manual: Bool
    var resumed = false
}

final class DiagnosticLog19: ObservableObject {
    static let capacity = 80
    static let lifetime: TimeInterval = 7 * 86400
    private let defaults: UserDefaults
    private let key = "sora.study19"
    private var seed: Data
    @Published private(set) var enabled: Bool
    @Published private(set) var events: [Incident19] = []

    init(defaults: UserDefaults = .standard, now: Date = Date()) {
        self.defaults = defaults
        enabled = defaults.bool(forKey: "sora.study19.on")
        seed = defaults.data(forKey: "sora.study19.seed") ?? Data(UUID().uuidString.utf8)
        if let raw = defaults.data(forKey: key), raw.count <= 65536,
           let saved = try? JSONDecoder().decode([Incident19].self, from: raw) {
            events = Array(saved.prefix(Self.capacity))
        }
        trim(now)
    }
    func enable(_ on: Bool) {
        enabled = on
        defaults.set(on, forKey: key+".on")
    }
    func clear() {
        events = []
        defaults.removeObject(forKey:key)
        defaults.removeObject(forKey:key+".seed")
        seed = Data(UUID().uuidString.utf8)
    }
    func trim(_ now: Date = Date()) {
        let fresh = events.filter { (0..<Self.lifetime).contains(now.timeIntervalSince($0.time)) }
        if fresh.count != events.count { events = fresh; persist() }
    }
    private func persist() {
        if events.isEmpty { defaults.removeObject(forKey:key); return }
        guard let data = try? JSONEncoder().encode(events) else { return }
        defaults.set(seed,forKey:key+".seed")
        defaults.set(data,forKey:key)
    }
    func siteKey(_ url: URL?) -> String? {
        guard let host = url?.host?.lowercased(), !host.isEmpty, url?.user == nil,
              url?.password == nil, ["https","http"].contains(url?.scheme?.lowercased() ?? "") else { return nil }
        let digest = HMAC<SHA256>.authenticationCode(for: Data(host.utf8), using: SymmetricKey(data:seed))
        return Data(digest.prefix(12)).base64EncodedString()
    }
    @discardableResult
    func record(_ type: Issue19, url: URL? = nil, viaProxy: Bool? = nil,
                manual: Bool = false, now: Date = Date()) -> UUID? {
        guard enabled else { return nil }
        trim(now)
        let site = siteKey(url)
        // A burst of identical notifications from nested frames is one symptom.
        if let recent = events.first(where: {
            $0.type == type && $0.site == site && $0.viaProxy == viaProxy &&
            $0.manual == manual && !$0.resumed && now.timeIntervalSince($0.time) < 20
        }) { return recent.id }
        let row = Incident19(id: UUID(), type: type, time: now, site: site, viaProxy: viaProxy, manual: manual)
        events = [row] + Array(events.prefix(Self.capacity - 1))
        persist()
        return row.id
    }
    func playbackReturned(_ id: UUID, url: URL?, now: Date = Date()) {
        guard enabled, let i = events.firstIndex(where: { $0.id == id }),
              [.mediaNetwork,.stall,.format,.decode].contains(events[i].type),
              !events[i].resumed, let site = siteKey(url), events[i].site == site,
              (0...180).contains(now.timeIntervalSince(events[i].time)) else { return }
        events[i].resumed = true
        persist()
    }
    static func groups(_ rows: [Incident19]) -> [(type: Issue19, count: Int)] {
        let counts = Dictionary(grouping: rows, by: { $0.type })
        var seen = Set<Issue19>()
        return rows.compactMap { row -> (Issue19, Int)? in
            guard seen.insert(row.type).inserted else { return nil }
            return (row.type, counts[row.type]?.count ?? 0)
        }.sorted { $0.1 > $1.1 }
    }
    // Counts in this log are bounded at 80. A single spelling for all
    // values gives misleading Arabic, especially for two occurrences.
    static func quantity(_ count: Int, _ one: String, _ pair: String, _ few: String, _ many: String) -> String {
        if count == 1 { return one }
        if count == 2 { return pair }
        return count.formatted(.number.locale(Locale(identifier:"ar_SA"))) + " " + ((3...10).contains(count) ? few : many)
    }
    static func age(_ date: Date, at now: Date) -> String {
        let minutes = Int(max(0, now.timeIntervalSince(date)) / 60)
        switch minutes {
        case 0: return "الآن"
        case 1..<60: return "قبل " + quantity(minutes, "دقيقة", "دقيقتين", "دقائق", "دقيقة")
        case 60..<1440: return "قبل " + quantity(minutes / 60, "ساعة", "ساعتين", "ساعات", "ساعة")
        default: return "قبل " + quantity(minutes / 1440, "يوم", "يومين", "أيام", "يومًا")
        }
    }
    static func recoveries(_ count: Int) -> String {
        "عاد التشغيل في " + quantity(count, "حالة واحدة", "حالتين", "حالات", "حالة")
    }
    static func insight(_ rows: [Incident19]) -> String {
        guard let first = groups(rows).first else { return "لا توجد أخطاء مسجّلة" }
        let matching = rows.filter { $0.type == first.type }
        let sites = Set(matching.compactMap { $0.site }).count
        var text = first.type.info.title
        if first.count > 1 {
            text += " · " + quantity(first.count, "مرة", "مرتين", "مرات", "مرة")
            if sites > 1 { text += " في " + quantity(sites, "موقع واحد", "موقعين", "مواقع", "موقعًا") }
            else if sites == 1 && matching.allSatisfy({ $0.site != nil }) { text += " في موقع واحد" }
        }
        return text
    }
    // Rebuild the export from known fields. Site aliases exist only inside this
    // report. No install identifier, original date, real hostname or digest.
    static func report(_ rows: [Incident19]) -> String {
        let version = Bundle.main.object(forInfoDictionaryKey:"CFBundleShortVersionString") as? String ?? "20.0"
        let build = Bundle.main.object(forInfoDictionaryKey:"CFBundleVersion") as? String ?? "2001"
        var lines = ["SORA " + version + " (" + build + ")", "دراسة الأخطاء · آخر سبعة أيام",
                     "عدد الحالات " + String(rows.count), insight(rows), ""]
        for item in groups(rows) {
            lines.append(item.type.info.title + " × " + String(item.count))
            lines.append(item.type.info.advice)
        }
        var aliases = [String:Int]()
        lines.append("\nتسلسل الحالات من الأحدث")
        for row in rows {
            var parts = [row.type.rawValue, row.type.info.title]
            if let site = row.site {
                if aliases[site] == nil { aliases[site] = aliases.count + 1 }
                parts.append("موقع " + String(aliases[site] ?? 0))
            }
            if let via = row.viaProxy { parts.append(via ? "بديل" : "مباشر") }
            if row.manual { parts.append("أضافها المستخدم") }
            if row.resumed { parts.append("عاد التشغيل") }
            lines.append(parts.joined(separator:" · "))
        }
        return lines.joined(separator:"\n")
    }
}

#if os(iOS)
import SwiftUI
import UniformTypeIdentifiers

struct StudyPanel19: View {
    @ObservedObject var log: DiagnosticLog19
    let page: URL?
    let viaProxy: Bool?
    @Environment(\.dismiss) private var dismiss
    @State private var currentOnly: Bool
    @State private var clearPrompt = false
    @State private var report: StudyText19?
    @State private var filter: String = "الكل"

    init(log: DiagnosticLog19, page: URL?, viaProxy: Bool?) {
        self.log = log
        self.page = page
        self.viaProxy = viaProxy
        _currentOnly = State(initialValue: log.siteKey(page) != nil)
    }
    private var rows: [Incident19] {
        let tag = log.siteKey(page)
        return log.events.filter {
            (!currentOnly || (tag != nil && $0.site == tag)) && (filter == "الكل" || $0.type.area == filter)
        }
    }

    var body: some View {
        NavigationStack {
            List {
                Section {
                    Toggle(isOn: Binding(get:{log.enabled},set:{log.enable($0)})) {
                        Label("تسجيل الأخطاء",systemImage:"waveform.path.ecg")
                    }.tint(.cyan)
                    if log.siteKey(page) != nil {
                        Picker("النطاق",selection:$currentOnly) {
                            Text("هذا الموقع").tag(true)
                            Text("الكل").tag(false)
                        }.pickerStyle(.segmented)
                    }
                } footer: {
                    Text(log.enabled ? "على هذا الجهاز فقط. يحتفظ السجل بآخر ٨٠ حالة لمدة أسبوع. المشاركة باختيارك." :
                         "التسجيل متوقف. فعّله ثم كرّر المشكلة لرصدها. تبقى الحالات السابقة حتى تنتهي مدتها أو تمسحها.")
                }

                if !log.events.isEmpty {
                    Section {
                        Picker("القسم",selection:$filter) {
                            ForEach(["الكل","الاتصال","الموقع","المشغّل","الحماية","البحث","التطبيق"],id:\.self) {
                                Text($0).tag($0)
                            }
                        }
                    }
                }
                if let top = DiagnosticLog19.groups(rows).first {
                    Section {
                        VStack(alignment:.leading,spacing:9) {
                            Label(DiagnosticLog19.insight(rows),systemImage:"chart.bar.fill")
                                .font(.headline).foregroundStyle(.cyan)
                            Text(top.type.info.advice).font(.subheadline)
                            if rows.contains(where:{ $0.resumed }) {
                                Label(DiagnosticLog19.recoveries(rows.filter { $0.resumed }.count),
                                      systemImage:"checkmark.circle").font(.footnote).foregroundStyle(.mint)
                            }
                        }.padding(.vertical,4)
                    } header: {
                        Text(top.count > 1 ? "الأكثر تكرارًا" : "أحدث مشكلة")
                    }
                    Section {
                        Button { report = StudyText19(text: DiagnosticLog19.report(rows)) } label: {
                            Label("معاينة التقرير ومشاركته",systemImage:"doc.text.magnifyingglass")
                        }
                    } footer: {
                        Text("يضم التقرير الحالات المعروضة. تُستبدل أسماء المواقع بأرقام، وتُستبعد العناوين ونصوص البحث وأوقات الزيارة.")
                    }
                    Section("آخر الحالات · " + String(rows.count)) {
                        ForEach(rows) { row in
                            DisclosureGroup {
                                Text(row.type.info.advice).font(.subheadline).padding(.vertical,4)
                            } label: {
                                VStack(alignment:.leading,spacing:4) {
                                    Text(row.type.info.title).foregroundStyle(.primary)
                                    HStack(spacing:6) {
                                        Text(row.manual ? "إضافة يدوية" : row.type.area)
                                        if let via = row.viaProxy { Text(via ? "بديل" : "مباشر") }
                                        if row.resumed { Text("عاد التشغيل").foregroundStyle(.mint) }
                                        Spacer()
                                        TimelineView(.periodic(from:.now,by:30)) { clock in
                                            Text(DiagnosticLog19.age(row.time,at:clock.date))
                                        }
                                    }.font(.caption).foregroundStyle(.secondary)
                                }.padding(.vertical,3)
                            }
                        }
                    }
                } else {
                    Section {
                        Label(log.events.isEmpty ? "ما فيه أخطاء مسجّلة" : "لا توجد حالات في هذا النطاق",
                              systemImage:"tray").foregroundStyle(.secondary)
                    }
                }
                if log.enabled {
                    Section {
                        Menu {
                            ForEach([Issue19.blank,.episode,.stall,.captions,.overlay,.interface],id:\.rawValue) { item in
                                Button(item.info.title) {
                                    filter="الكل"
                                    log.record(item,url:page,viaProxy:viaProxy,manual:true)
                                }
                            }
                        } label: { Label("أضف مشكلة لاحظتها",systemImage:"plus.circle") }
                    }
                }
                if !log.events.isEmpty {
                    Section {
                        Button("مسح السجل بالكامل",role:.destructive) { clearPrompt=true }
                    }
                }
            }
            .navigationTitle("دراسة الأخطاء").navigationBarTitleDisplayMode(.inline)
            .toolbar { ToolbarItem(placement:.confirmationAction) { Button("تم") { dismiss() } } }
            .confirmationDialog("مسح سجل الأخطاء لكل المواقع؟",isPresented:$clearPrompt,titleVisibility:.visible) {
                Button("مسح الكل",role:.destructive) { log.clear();filter="الكل" }
                Button("إلغاء",role:.cancel) {}
            }
            .sheet(item:$report) { ReportView19(document:$0) }
            .onAppear { log.trim() }
        }
        .tint(.cyan).environment(\.layoutDirection,.rightToLeft)
        .environment(\.locale,Locale(identifier:"ar_SA")).preferredColorScheme(.dark)
    }
}

private struct StudyText19: FileDocument, Identifiable {
    let id = UUID()
    static var readableContentTypes: [UTType] { [.plainText] }
    let text: String
    init(text: String) { self.text=text }
    init(configuration: ReadConfiguration) throws {
        guard let data = configuration.file.regularFileContents, let value = String(data:data,encoding:.utf8) else {
            throw CocoaError(.fileReadCorruptFile)
        }
        text=value
    }
    func fileWrapper(configuration: WriteConfiguration) throws -> FileWrapper {
        FileWrapper(regularFileWithContents:Data(text.utf8))
    }
}

private struct ReportView19: View {
    let document: StudyText19
    @State private var saving = false
    @State private var saveFailed = false
    @Environment(\.dismiss) private var dismiss
    var body: some View {
        NavigationStack {
            ScrollView {
                Text(document.text).textSelection(.enabled).frame(maxWidth:.infinity,alignment:.leading)
                    .lineSpacing(5).padding()
            }
            .safeAreaInset(edge:.bottom) {
                HStack(spacing:20) {
                    Button { saving=true } label: { Label("حفظ ملف",systemImage:"doc.badge.plus") }
                    ShareLink(item:document.text) { Label("مشاركة النص",systemImage:"square.and.arrow.up") }
                }.buttonStyle(.bordered).padding()
            }
            .fileExporter(isPresented:$saving,document:document,contentType:.plainText,defaultFilename:"SORA-Diagnostics") { result in
                if case let .failure(error) = result, (error as NSError).code != NSUserCancelledError { saveFailed=true }
            }
            .alert("تعذّر حفظ الملف",isPresented:$saveFailed) { Button("تم",role:.cancel) {} }
            .navigationTitle("معاينة التقرير").navigationBarTitleDisplayMode(.inline)
            .toolbar { ToolbarItem(placement:.confirmationAction) { Button("رجوع") { dismiss() } } }
        }.environment(\.layoutDirection,.rightToLeft)
    }
}
#endif
