import SwiftUI
import WebKit

/// Never retain authentication pages or send their URLs to diagnostic requests.
enum NavigationPolicy19 {
    static func publicPage(_ url: URL) -> Bool {
        guard url.scheme?.lowercased() == "https", let host = url.host?.lowercased(),
              !host.isEmpty, host.contains("."), !host.hasSuffix(".local"),
              url.user == nil, url.password == nil, url.absoluteString.count < 2400,
              host.range(of: #"^[\d.]+$"#, options: .regularExpression) == nil else { return false }
        let raw = (url.absoluteString.removingPercentEncoding ?? url.absoluteString).lowercased()
        return raw.range(of: #"(?:^|[./?&#=_-])(?:login|logout|signin|sign-in|register|account|profile|oauth\d*|auth|token|access_token|code|state|session|sid|jwt|secret|key|signature|sig|expires|password|reset|billing|payment|checkout|bank|wallet|pay)(?:$|[./?&#=_-])"#, options: .regularExpression) == nil
    }

    static func episode(_ url: URL) -> String {
        guard var c = URLComponents(url: url, resolvingAgainstBaseURL: false) else { return url.absoluteString }
        let items = (c.queryItems ?? []).filter {
            !$0.name.lowercased().hasPrefix("utm_") && !["gclid","fbclid"].contains($0.name.lowercased())
        }.sorted { $0.name < $1.name }
        c.queryItems = items.isEmpty ? nil : items
        if c.fragment?.range(of: #"^t=[\d.,hms]+$"#,options:.regularExpression) != nil { c.fragment = nil }
        while c.percentEncodedPath.count > 1 && c.percentEncodedPath.hasSuffix("/") { c.percentEncodedPath.removeLast() }
        return c.string ?? url.absoluteString
    }
}

struct CatalogGroup19: Decodable {
    let label: String
    let items: [[String]]
}

// One sheet stays on screen across choices. Only locally cached icons are used.
struct SitePicker19: View {
    let groups: [CatalogGroup19]
    @State var selected: URL?
    let open: (URL) -> Void
    @State private var query = ""
    @Environment(\.dismiss) private var dismiss
    private func matches(_ item: [String]) -> Bool {
        item.count >= 2 && (query.isEmpty || item.prefix(2).joined(separator: " ").localizedCaseInsensitiveContains(query))
    }
    var body: some View {
        NavigationStack {
            List {
                ForEach(groups.indices, id: \.self) { i in
                    let items = groups[i].items.filter(matches)
                    if !items.isEmpty {
                        Section(groups[i].label) {
                            ForEach(items.indices, id: \.self) { j in
                                let item = items[j]
                                if let url = URL(string: item[1]), ["https","http"].contains(url.scheme ?? "") {
                                    Button {
                                        selected = url
                                        open(url)
                                    } label: {
                                        HStack(spacing: 12) {
                                            if item.count > 3, let data = Data(base64Encoded: item[3]), let logo = UIImage(data: data) {
                                                Image(uiImage: logo).resizable().scaledToFit().frame(width: 30, height: 30).clipShape(RoundedRectangle(cornerRadius: 7))
                                            } else {
                                                Text(String(item[0].prefix(1))).bold().frame(width: 30, height: 30).background(.thinMaterial,in:Circle())
                                            }
                                            Text(item[0]).foregroundStyle(.primary).lineLimit(1)
                                            Spacer()
                                            if selected == url { Image(systemName:"checkmark.circle.fill").foregroundStyle(.cyan) }
                                        }.contentShape(Rectangle())
                                    }.buttonStyle(.plain)
                                }
                            }
                        }
                    }
                }
                if !groups.contains(where: { $0.items.contains(where: matches) }) { Text("ما لقينا موقع بهالاسم") }
            }
            .scrollContentBackground(.hidden)
            .background(.ultraThinMaterial)
            .searchable(text: $query, placement: .navigationBarDrawer(displayMode: .always), prompt: "ابحث عن موقع")
            .navigationTitle("تبديل الموقع").navigationBarTitleDisplayMode(.inline)
            .toolbar { Button("تم") { dismiss() } }
        }.environment(\.layoutDirection,.rightToLeft).preferredColorScheme(.dark)
    }
}
