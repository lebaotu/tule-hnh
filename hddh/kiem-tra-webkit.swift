import AppKit
import WebKit

struct Vie: Decodable {
    let trang: String
    let ma: String
    let la: String
    let ra: String
}

final class Tai: NSObject, WKNavigationDelegate {
    var xong = false
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) { xong = true }
    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        fputs("tai loi \(error.localizedDescription)\n", stderr)
        exit(1)
    }
    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        fputs("tai loi \(error.localizedDescription)\n", stderr)
        exit(1)
    }
}

func bom(_ giay: Double) {
    RunLoop.current.run(mode: .default, before: Date().addingTimeInterval(giay))
}

func doi(_ giay: Double) {
    let moc = Date().addingTimeInterval(giay)
    while Date() < moc {
        RunLoop.current.run(mode: .default, before: moc)
    }
}

func veA4(_ nguon: Data) -> Data? {
    guard let provider = CGDataProvider(data: nguon as CFData),
          let goc = CGPDFDocument(provider) else { return nil }
    let so = goc.numberOfPages
    if so < 1 { return nil }
    let rong = 595.28
    let cao = 841.89
    let ra = NSMutableData()
    var media = CGRect(x: 0, y: 0, width: rong, height: cao)
    guard let consumer = CGDataConsumer(data: ra as CFMutableData),
          let ctx = CGContext(consumer: consumer, mediaBox: &media, nil) else { return nil }
    for i in 1...so {
        guard let trang = goc.page(at: i) else { return nil }
        let src = trang.getBoxRect(.mediaBox)
        if src.width < 1 || src.height < 1 { return nil }
        let tiLeX = rong / src.width
        let tiLeY = cao / src.height
        // Khung CSS là 794×1123 px (A4 ở 96 px/inch). Chỉ thu đúng tỉ lệ 72/96.
        // Trang nguồn khác kích thước mà cứ co cho vừa sẽ làm cỡ chữ nhỏ đi.
        if abs(tiLeX - tiLeY) > 0.01 || tiLeX < 0.73 || tiLeX > 0.77 {
            fputs(String(format: "pdf nguon %.1fx%.1f bi co %.3f\n", src.width, src.height, tiLeX), stderr)
            return nil
        }
        ctx.beginPDFPage(nil)
        ctx.saveGState()
        ctx.setFillColor(red: 1, green: 1, blue: 1, alpha: 1)
        ctx.fill(media)
        let tiLe = tiLeX
        let dx = (rong - src.width * tiLe) / 2 - src.origin.x * tiLe
        let dy = (cao - src.height * tiLe) / 2 - src.origin.y * tiLe
        ctx.translateBy(x: dx, y: dy)
        ctx.scaleBy(x: tiLe, y: tiLe)
        ctx.drawPDFPage(trang)
        ctx.restoreGState()
        ctx.endPDFPage()
    }
    ctx.closePDF()
    return ra as Data
}

func jsChuoi(_ s: String) -> String {
    let data = try! JSONSerialization.data(withJSONObject: [s])
    let text = String(data: data, encoding: .utf8)!
    return String(text.dropFirst().dropLast())
}

let args = CommandLine.arguments
if args.count < 2 {
    fputs("thieu tep viec\n", stderr)
    exit(1)
}
let viec = try JSONDecoder().decode([Vie].self, from: Data(contentsOf: URL(fileURLWithPath: args[1])))
if viec.isEmpty { exit(0) }

let app = NSApplication.shared
app.setActivationPolicy(.accessory)
let tai = Tai()
let web = WKWebView(frame: NSRect(x: 0, y: 0, width: 794, height: 1123))
web.navigationDelegate = tai
web.underPageBackgroundColor = .white
let cua = NSWindow(contentRect: web.frame, styleMask: [.borderless], backing: .buffered, defer: false)
cua.backgroundColor = .white
cua.contentView = web
cua.setFrameOrigin(NSPoint(x: -2400, y: -2400))
cua.orderBack(nil)

let tep = URL(fileURLWithPath: viec[0].trang)
web.loadFileURL(tep, allowingReadAccessTo: tep.deletingLastPathComponent())
var lan = 0
while !tai.xong && lan < 150 {
    bom(0.1)
    lan += 1
}
if !tai.xong {
    fputs("WebKit khong mo duoc trang\n", stderr)
    exit(1)
}

for v in viec {
    var xongJs = false
    var loiJs = ""
    let js = """
    await document.fonts.ready;
    const hd = window.HDDH_DU_LIEU.find((h) => h.ma === \(jsChuoi(v.ma)));
    if (!hd || typeof window.HDDH_IN !== "function") throw new Error("thieu du lieu");
    const hop = document.getElementById("vung-in");
    while (hop.firstChild) hop.removeChild(hop.firstChild);
    hop.appendChild(window.HDDH_IN(hd, \(v.la)));
    document.body.classList.add("dang-in");
    const phieu = hop.querySelector(".phieu");
    const tieuDe = phieu && phieu.querySelector("h1");
    if (!phieu || !tieuDe) throw new Error("thieu phieu");
    void phieu.offsetWidth;
    const chu = parseFloat(getComputedStyle(phieu).fontSize);
    const tieu = parseFloat(getComputedStyle(tieuDe).fontSize);
    if (!(chu >= 15 && chu <= 18 && tieu >= 20 && tieu <= 24)) throw new Error("co chu " + chu + "/" + tieu);
    return "ok";
    """
    web.callAsyncJavaScript(js, arguments: [:], in: nil, in: .page) { ket in
        if case .failure(let e) = ket { loiJs = e.localizedDescription }
        xongJs = true
    }
    lan = 0
    while !xongJs && lan < 150 {
        bom(0.1)
        lan += 1
    }
    if !xongJs || !loiJs.isEmpty {
        fputs("js \(v.ma) \(loiJs)\n", stderr)
        exit(1)
    }
    web.setFrameSize(NSSize(width: 794, height: 1123))
    cua.setContentSize(NSSize(width: 794, height: 1123))
    web.layoutSubtreeIfNeeded()
    cua.displayIfNeeded()
    doi(0.15)
    let cauHinh = WKPDFConfiguration()
    cauHinh.rect = CGRect(x: 0, y: 0, width: 794, height: 1123)
    var duLieu: Data?
    var loiPdf = ""
    var xongPdf = false
    web.createPDF(configuration: cauHinh) { ket in
        switch ket {
        case .success(let d): duLieu = d
        case .failure(let e): loiPdf = e.localizedDescription
        }
        xongPdf = true
    }
    lan = 0
    while !xongPdf && lan < 150 {
        bom(0.1)
        lan += 1
    }
    if duLieu == nil || (duLieu?.count ?? 0) > 2_000_000 {
        fputs("pdf \(v.ma) \(loiPdf) bytes \(duLieu?.count ?? 0)\n", stderr)
        exit(1)
    }
    guard let a4 = veA4(duLieu!), a4.count <= 2_000_000 else {
        fputs("pdf \(v.ma) khong thu ve A4\n", stderr)
        exit(1)
    }
    do {
        try a4.write(to: URL(fileURLWithPath: v.ra))
    } catch {
        fputs("ghi pdf \(error.localizedDescription)\n", stderr)
        exit(1)
    }
}
exit(0)
