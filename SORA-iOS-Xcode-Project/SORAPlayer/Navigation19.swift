import SwiftUI
import WebKit
import ImageIO
import CryptoKit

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
                                            SiteArtwork2006(item: item).id(item[1])
                                            VStack(alignment: .leading, spacing: 3) {
                                                Text(item[0]).foregroundStyle(.primary).lineLimit(1)
                                                Text(url.host ?? "").font(.caption).foregroundStyle(.secondary).lineLimit(1)
                                            }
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

private struct SiteArtwork2006: View {
    let item: [String]
    @State private var image: UIImage?
    @State private var photo = false

    // Match SoraPreviewCapture's cache and its seven-day freshness limit.
    nonisolated private static func cached(_ raw: String) -> Data? {
        guard let root = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask).first else { return nil }
        let key = SHA256.hash(data: Data(raw.utf8)).map { String(format: "%02x", $0) }.joined()
        let file = root.appendingPathComponent("SoraPreviews1131", isDirectory: true).appendingPathComponent(key + ".jpg")
        guard let info = try? file.resourceValues(forKeys: [.contentModificationDateKey, .fileSizeKey]),
              let date = info.contentModificationDate, Date().timeIntervalSince(date) < 7 * 86400,
              let size = info.fileSize, size > 0, size < 700000 else { return nil }
        return try? Data(contentsOf: file)
    }
    nonisolated private static func thumbnail(_ data: Data) -> CGImage? {
        guard let source = CGImageSourceCreateWithData(data as CFData, nil) else { return nil }
        let options: [CFString: Any] = [kCGImageSourceCreateThumbnailFromImageAlways: true,
            kCGImageSourceThumbnailMaxPixelSize: 180, kCGImageSourceCreateThumbnailWithTransform: true,
            kCGImageSourceShouldCacheImmediately: true]
        return CGImageSourceCreateThumbnailAtIndex(source, 0, options as CFDictionary)
    }
    nonisolated private static func load(_ row: [String]) -> (CGImage, Bool)? {
        guard row.count >= 4 else { return nil }
        let enabled = row[2] == "cache"
        let isPhoto = row.count > 5 && row[5] == "photo"
        let embedded = row[3].utf8.count < 56000 && !row[3].isEmpty ? Data(base64Encoded: row[3]) : nil
        if enabled, isPhoto, let data = embedded, let cg = thumbnail(data) { return (cg, true) }
        if enabled, let data = cached(row[1]), let cg = thumbnail(data) { return (cg, true) }
        if !isPhoto, let data = embedded, let cg = thumbnail(data) { return (cg, false) }
        return nil
    }
    var body: some View {
        ZStack {
            if let image {
                Image(uiImage: image).resizable().aspectRatio(contentMode: photo ? .fill : .fit)
                    .frame(width: 72, height: 48).clipped()
                    .clipShape(RoundedRectangle(cornerRadius: 10))
            } else {
                Color.clear.frame(width: 0, height: 0)
            }
        }
        .accessibilityHidden(true)
        .task(id: item) {
            guard image == nil else { return }
            let row = item
            let result = await Task.detached(priority: .utility) { Self.load(row) }.value
            guard !Task.isCancelled, let (cg, isPhoto) = result else { return }
            photo = isPhoto
            image = UIImage(cgImage: cg)
        }
    }
}
