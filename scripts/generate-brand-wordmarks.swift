#!/usr/bin/env swift
// Copyright (c) MiYoo.
//
// Canonical v2.1 pure-vector brand wordmark, lockup, and kinetic payload generator.
// Typography system:
//   - Chinese: Source Han Sans CN (SIL OFL 1.1)
//       * Mother brand "米由": Medium (500) interpolated 30% toward Bold (700) (~560),
//         razor-sharp native corners (zero rounding/bevel), enclosed frame feet flattened
//         AND grounded flush with "米" bottom baseline (miMinY = -81.7u) with invariant
//         stroke thickness & balanced 田 counters, 0.95x horizontal condensation, -22u tracking.
//       * Product suffixes: Regular (400), enclosed frame feet flattened & grounded (相/箱/目),
//         0.95x condensation, -22u internal tracking, 0.24em breathing gap from "米由", Google G1 dual-tone.
//   - English: Plus Jakarta Sans (SIL OFL 1.1)
//       * Mother brand "MiYoo" / "MiYoó" / "MiYóo": Bold (700),
//         optical kerning deltas on top of GPOS: i-Y (-12u), Y-o (-30u), o-o (-24u).
//       * Standalone accent "ó": unified OpticalLensCanvas.tsx 40° parallelogram
//         (w:h:dx = 0.088:0.092:0.112, horizontal top/bottom edges, ~39.4° ≈ 40° lean,
//         cx + 0.1846W, bottom maxY + 0.0615H, height 0.2359H relative to target "o"),
//         Iris Primary (#764FD1) on plum, Iris Soft (#B091E2) on reverse, #000000 on mono.
//       * Product suffixes (Design / Design System / Canvas / Album / Memo / ToolHub):
//         Regular (400), GPOS kerning, ~0.24em breathing gap, G1 dual-tone.
//   - Graphic mark: extracted verbatim from brand/logos/source/miyoo-mark.svg (never mutated).
//
// Usage:
//   swift scripts/generate-brand-wordmarks.swift \
//     [--pjs-bold /path/to/PlusJakartaSans-Bold.ttf] \
//     [--pjs-reg  /path/to/PlusJakartaSans-Regular.ttf] \
//     [--sh-med   /Users/vikes/Library/Fonts/SOURCEHANSANSCN-MEDIUM_0.OTF] \
//     [--sh-bold  /Users/vikes/Library/Fonts/SOURCEHANSANSCN-BOLD_0.OTF] \
//     [--sh-reg   /Users/vikes/Library/Fonts/SOURCEHANSANSCN-REGULAR_0.OTF] \
//     [--out-root .]

import CoreGraphics
import CoreText
import Foundation

// MARK: - CLI Options

struct Config {
    var outRoot: String = FileManager.default.currentDirectoryPath
    var pjsBold: String = ProcessInfo.processInfo.environment["PJS_BOLD_PATH"]
        ?? "/tmp/miyoo-v2-fonts/PlusJakartaSans-Bold.ttf"
    var pjsReg: String = ProcessInfo.processInfo.environment["PJS_REG_PATH"]
        ?? "/tmp/miyoo-v2-fonts/PlusJakartaSans-Regular.ttf"
    var shMed: String = ProcessInfo.processInfo.environment["SH_MED_PATH"]
        ?? "/Users/vikes/Library/Fonts/SOURCEHANSANSCN-MEDIUM_0.OTF"
    var shBold: String = ProcessInfo.processInfo.environment["SH_BOLD_PATH"]
        ?? "/Users/vikes/Library/Fonts/SOURCEHANSANSCN-BOLD_0.OTF"
    var shReg: String = ProcessInfo.processInfo.environment["SH_REG_PATH"]
        ?? "/Users/vikes/Library/Fonts/SOURCEHANSANSCN-REGULAR_0.OTF"
}

func parseArgs() -> Config {
    var cfg = Config()
    let args = CommandLine.arguments
    var i = 1
    while i < args.count {
        let a = args[i]
        let next = i + 1 < args.count ? args[i + 1] : ""
        switch a {
        case "--out-root": cfg.outRoot = next; i += 2
        case "--pjs-bold": cfg.pjsBold = next; i += 2
        case "--pjs-reg": cfg.pjsReg = next; i += 2
        case "--sh-med": cfg.shMed = next; i += 2
        case "--sh-bold": cfg.shBold = next; i += 2
        case "--sh-reg": cfg.shReg = next; i += 2
        default: i += 1
        }
    }
    return cfg
}

let cfg = parseArgs()
let fm = FileManager.default

func die(_ msg: String) -> Never {
    fputs("ERROR: \(msg)\n", stderr)
    exit(1)
}

func loadFont(path: String, size: CGFloat = 1000.0) -> CTFont {
    guard fm.fileExists(atPath: path) else {
        die("Font not found: \(path)")
    }
    let url = URL(fileURLWithPath: path) as CFURL
    guard let arr = CTFontManagerCreateFontDescriptorsFromURL(url) as? [CTFontDescriptor],
          let desc = arr.first else {
        die("Failed to load font descriptor from: \(path)")
    }
    return CTFontCreateWithFontDescriptor(desc, size, nil)
}

// MARK: - Path IR (for exact weight interpolation, foot flattening, and SVG serialization)

enum PathCmd {
    case move(CGPoint)
    case line(CGPoint)
    case quad(CGPoint, CGPoint)
    case curve(CGPoint, CGPoint, CGPoint)
    case close
}

typealias Subpath = [PathCmd]

func extractSubpaths(from cgPath: CGPath) -> [Subpath] {
    var subpaths: [Subpath] = []
    var current: Subpath = []
    cgPath.applyWithBlock { ptr in
        let e = ptr.pointee
        switch e.type {
        case .moveToPoint:
            if !current.isEmpty { subpaths.append(current); current = [] }
            current.append(.move(e.points[0]))
        case .addLineToPoint:
            current.append(.line(e.points[0]))
        case .addQuadCurveToPoint:
            current.append(.quad(e.points[0], e.points[1]))
        case .addCurveToPoint:
            current.append(.curve(e.points[0], e.points[1], e.points[2]))
        case .closeSubpath:
            current.append(.close)
            subpaths.append(current)
            current = []
        @unknown default:
            break
        }
    }
    if !current.isEmpty { subpaths.append(current) }
    return subpaths
}

func glyphInfo(font: CTFont, char: Character) -> (subpaths: [Subpath], advance: CGFloat) {
    let utf16 = Array(String(char).utf16)
    var glyphs = [CGGlyph](repeating: 0, count: utf16.count)
    guard CTFontGetGlyphsForCharacters(font, utf16, &glyphs, utf16.count) else {
        die("Missing glyph for '\(char)'")
    }
    var adv = CGSize.zero
    CTFontGetAdvancesForGlyphs(font, .horizontal, glyphs, &adv, 1)
    guard let path = CTFontCreatePathForGlyph(font, glyphs[0], nil) else {
        return ([], adv.width)
    }
    return (extractSubpaths(from: path), adv.width)
}

func lerpPt(_ a: CGPoint, _ b: CGPoint, _ t: CGFloat) -> CGPoint {
    CGPoint(x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t)
}

func interpolateSubpaths(_ a: [Subpath], _ b: [Subpath], t: CGFloat) -> [Subpath] {
    guard a.count == b.count else {
        die("Incompatible subpath counts for weight interpolation: \(a.count) vs \(b.count)")
    }
    return zip(a, b).map { sa, sb in
        guard sa.count == sb.count else {
            die("Incompatible command counts for weight interpolation: \(sa.count) vs \(sb.count)")
        }
        return zip(sa, sb).map { ca, cb in
            switch (ca, cb) {
            case (.move(let p1), .move(let p2)): return .move(lerpPt(p1, p2, t))
            case (.line(let p1), .line(let p2)): return .line(lerpPt(p1, p2, t))
            case (.quad(let c1, let p1), .quad(let c2, let p2)):
                return .quad(lerpPt(c1, c2, t), lerpPt(p1, p2, t))
            case (.curve(let c1a, let c1b, let p1), .curve(let c2a, let c2b, let p2)):
                return .curve(lerpPt(c1a, c2a, t), lerpPt(c1b, c2b, t), lerpPt(p1, p2, t))
            case (.close, .close): return .close
            default: die("Incompatible path commands for weight interpolation")
            }
        }
    }
}

/// Flattens the twin protruding bottom feet of enclosed Chinese frames (由, 相-目, 箱-目, 目)
/// AND grounds the flattened bottom edge down to `targetBottomY` (defaulting to the frame's
/// original foot floor) while keeping ALL horizontal & vertical stroke thicknesses 100% invariant
/// by distributing the added vertical height evenly across all inner counter rows.
func flattenEnclosedFeet(_ subpaths: [Subpath], for char: Character, targetBottomY: CGFloat? = nil) -> [Subpath] {
    guard char == "由" || char == "相" || char == "箱" || char == "目" else {
        return subpaths
    }
    var updated = subpaths
    var outerIdx: Int? = nil
    var outerMinX: CGFloat = 0
    var outerMaxX: CGFloat = 0
    var origMinY: CGFloat = 0
    var oldBarY: CGFloat = 0
    var outerTopY: CGFloat = 0
    var flatOuterVerts: [CGPoint] = []
    var bottomVertIndices: [Int] = []

    for (spIdx, sp) in subpaths.enumerated() {
        var verts: [CGPoint] = []
        var purePoly = true
        for cmd in sp {
            switch cmd {
            case .move(let p), .line(let p): verts.append(p)
            case .close: continue
            default: purePoly = false
            }
        }
        guard purePoly, verts.count >= 6 else { continue }
        let minY = verts.map(\.y).min()!
        guard minY < -40 else { continue }

        let n = verts.count
        var bestBarIdx: Int? = nil
        for i in 0..<n {
            let pA = verts[i]
            let pB = verts[(i + 1) % n]
            if abs(pA.y - pB.y) < 1.5 && pA.y > -50 && pA.y < 5 && abs(pB.x - pA.x) > 180 {
                let pPrev = verts[(i - 1 + n) % n]
                let pNext = verts[(i + 2) % n]
                if pPrev.y < pA.y - 25 && pNext.y < pB.y - 25 &&
                   abs(pPrev.x - pA.x) < 2.0 && abs(pNext.x - pB.x) < 2.0 {
                    bestBarIdx = i
                    break
                }
            }
        }
        guard let i = bestBarIdx else { continue }
        let yBar = (verts[i].y + verts[(i + 1) % n].y) * 0.5
        let iPrev2 = (i - 2 + n) % n
        let iPrev1 = (i - 1 + n) % n
        let iNext1 = (i + 2) % n
        let iNext2 = (i + 3) % n
        let pPrev2 = verts[iPrev2]
        let pPrev1 = verts[iPrev1]
        let pNext1 = verts[iNext1]
        let pNext2 = verts[iNext2]
        guard abs(pPrev2.y - pPrev1.y) < 2.0 && abs(pNext1.y - pNext2.y) < 2.0 else { continue }

        let skip = Set([iPrev1, i, (i + 1) % n, iNext1])
        var newVerts: [CGPoint] = []
        var bIdxs: [Int] = []
        for k in 0..<n {
            if skip.contains(k) { continue }
            if k == iPrev2 {
                bIdxs.append(newVerts.count)
                newVerts.append(CGPoint(x: pPrev2.x, y: yBar))
            } else if k == iNext2 {
                bIdxs.append(newVerts.count)
                newVerts.append(CGPoint(x: pNext2.x, y: yBar))
            } else {
                newVerts.append(verts[k])
            }
        }
        outerIdx = spIdx
        outerMinX = verts.map(\.x).min()!
        outerMaxX = verts.map(\.x).max()!
        outerTopY = verts.map(\.y).max()!
        origMinY = minY
        oldBarY = yBar
        flatOuterVerts = newVerts
        bottomVertIndices = bIdxs
        break
    }

    guard let oIdx = outerIdx else { return subpaths }

    let newBottomY = targetBottomY ?? origMinY
    let shiftDown = oldBarY - newBottomY

    if shiftDown > 0.01 {
        for bi in bottomVertIndices {
            flatOuterVerts[bi].y = newBottomY
        }
    }
    var outOuter: Subpath = [.move(flatOuterVerts[0])]
    for k in 1..<flatOuterVerts.count { outOuter.append(.line(flatOuterVerts[k])) }
    outOuter.append(.close)
    updated[oIdx] = outOuter

    // Redistribute shiftDown evenly across all inner rectangular counter rows so every
    // horizontal bar keeps its exact original thickness and top stem stays fixed.
    if shiftDown > 0.01 {
        struct CounterBox {
            let spIdx: Int
            let verts: [CGPoint]
            let minY: CGFloat
            let maxY: CGFloat
        }
        var counters: [CounterBox] = []
        for (spIdx, sp) in subpaths.enumerated() {
            if spIdx == oIdx { continue }
            var verts: [CGPoint] = []
            var purePoly = true
            for cmd in sp {
                switch cmd {
                case .move(let p), .line(let p): verts.append(p)
                case .close: continue
                default: purePoly = false
                }
            }
            guard purePoly, verts.count == 4 else { continue }
            let xs = verts.map(\.x)
            let ys = verts.map(\.y)
            let cMinX = xs.min()!, cMaxX = xs.max()!
            let cMinY = ys.min()!, cMaxY = ys.max()!
            guard cMinX > outerMinX && cMaxX < outerMaxX && cMinY > oldBarY && cMaxY < outerTopY else {
                continue
            }
            counters.append(CounterBox(spIdx: spIdx, verts: verts, minY: cMinY, maxY: cMaxY))
        }

        // Group counters into horizontal rows (sorted bottom-to-top).
        var rows: [[CounterBox]] = []
        for c in counters.sorted(by: { $0.minY < $1.minY }) {
            if let lastRow = rows.last, abs(lastRow[0].minY - c.minY) < 10.0 {
                rows[rows.count - 1].append(c)
            } else {
                rows.append([c])
            }
        }
        let K = rows.count
        if K > 0 {
            for (r, row) in rows.enumerated() {
                let dBot = shiftDown * CGFloat(K - r) / CGFloat(K)
                let dTop = shiftDown * CGFloat(K - r - 1) / CGFloat(K)
                for box in row {
                    let midY = (box.minY + box.maxY) * 0.5
                    let moved = box.verts.map { pt -> CGPoint in
                        let dy = pt.y < midY ? -dBot : -dTop
                        return CGPoint(x: pt.x, y: pt.y + dy)
                    }
                    var spOut: Subpath = [.move(moved[0])]
                    for k in 1..<moved.count { spOut.append(.line(moved[k])) }
                    spOut.append(.close)
                    updated[box.spIdx] = spOut
                }
            }
        }
    }
    return updated
}

struct BBox {
    var minX: CGFloat = .infinity
    var minY: CGFloat = .infinity
    var maxX: CGFloat = -.infinity
    var maxY: CGFloat = -.infinity
    var width: CGFloat { maxX - minX }
    var height: CGFloat { maxY - minY }
    var cx: CGFloat { (minX + maxX) * 0.5 }
    var cy: CGFloat { (minY + maxY) * 0.5 }
    var isValid: Bool { minX.isFinite && maxX.isFinite }

    mutating func include(_ p: CGPoint) {
        if p.x < minX { minX = p.x }
        if p.y < minY { minY = p.y }
        if p.x > maxX { maxX = p.x }
        if p.y > maxY { maxY = p.y }
    }
    mutating func include(_ other: BBox) {
        if !other.isValid { return }
        include(CGPoint(x: other.minX, y: other.minY))
        include(CGPoint(x: other.maxX, y: other.maxY))
    }
}

func bboxOf(_ subpaths: [Subpath]) -> BBox {
    var bb = BBox()
    for sp in subpaths {
        for cmd in sp {
            switch cmd {
            case .move(let p), .line(let p): bb.include(p)
            case .quad(let c, let p): bb.include(c); bb.include(p)
            case .curve(let c1, let c2, let p): bb.include(c1); bb.include(c2); bb.include(p)
            case .close: break
            }
        }
    }
    return bb
}

func transformSubpaths(
    _ subpaths: [Subpath],
    sx: CGFloat = 1,
    sy: CGFloat = 1,
    tx: CGFloat = 0,
    ty: CGFloat = 0
) -> [Subpath] {
    let tf = { (p: CGPoint) in CGPoint(x: p.x * sx + tx, y: p.y * sy + ty) }
    return subpaths.map { sp in
        sp.map { cmd in
            switch cmd {
            case .move(let p): return .move(tf(p))
            case .line(let p): return .line(tf(p))
            case .quad(let c, let p): return .quad(tf(c), tf(p))
            case .curve(let c1, let c2, let p): return .curve(tf(c1), tf(c2), tf(p))
            case .close: return .close
            }
        }
    }
}

func fmt(_ v: CGFloat) -> String {
    let s = String(format: "%.2f", Double(v))
    if s.hasSuffix(".00") { return String(s.dropLast(3)) }
    if s.hasSuffix("0") { return String(s.dropLast(1)) }
    return s
}

func fmt3(_ v: CGFloat) -> String {
    String(format: "%.3f", Double(v))
}

/// Serializes subpaths from font coords (+Y up) directly to SVG coords (+Y down).
func toSvgD(
    _ subpaths: [Subpath],
    scaleX: CGFloat = 1,
    scaleY: CGFloat = 1,
    tx: CGFloat = 0,
    ty: CGFloat = 0
) -> String {
    let pt = { (p: CGPoint) -> String in
        "\(fmt(p.x * scaleX + tx)),\(fmt(-p.y * scaleY + ty))"
    }
    var parts: [String] = []
    for sp in subpaths {
        for cmd in sp {
            switch cmd {
            case .move(let p): parts.append("M\(pt(p))")
            case .line(let p): parts.append("L\(pt(p))")
            case .quad(let c, let p): parts.append("Q\(pt(c)) \(pt(p))")
            case .curve(let c1, let c2, let p): parts.append("C\(pt(c1)) \(pt(c2)) \(pt(p))")
            case .close: parts.append("Z")
            }
        }
    }
    return parts.joined(separator: " ")
}

/// Computes SVG bounding box after mapping font coords -> SVG coords.
func svgBBoxOf(
    _ subpaths: [Subpath],
    scaleX: CGFloat = 1,
    scaleY: CGFloat = 1,
    tx: CGFloat = 0,
    ty: CGFloat = 0
) -> BBox {
    var bb = BBox()
    let add = { (p: CGPoint) in
        bb.include(CGPoint(x: p.x * scaleX + tx, y: -p.y * scaleY + ty))
    }
    for sp in subpaths {
        for cmd in sp {
            switch cmd {
            case .move(let p), .line(let p): add(p)
            case .quad(let c, let p): add(c); add(p)
            case .curve(let c1, let c2, let p): add(c1); add(c2); add(p)
            case .close: break
            }
        }
    }
    return bb
}

/// Canonical 40° parallelogram acute slash matching OpticalLensCanvas.tsx (single geometric SSOT).
/// OpticalLensCanvas o diameter D = 2 * 0.195 = 0.390; parallelogram wi = 0.044 (w = 0.088),
/// he = 0.046 (h = 0.092), sk = 0.056 (dx = 0.112, lean atan2(0.092, 0.112) = 39.4° ≈ 40°).
/// Both bottom and top edges are strictly horizontal.
func makeAcuteSlash(centerX: CGFloat, bottomY: CGFloat, height: CGFloat = 131.0) -> [Subpath] {
    let w = height * (0.088 / 0.092)
    let dx = height * (0.112 / 0.092)
    let totalW = w + dx
    let x0 = centerX - totalW * 0.5
    let bl = CGPoint(x: x0, y: bottomY)
    let br = CGPoint(x: x0 + w, y: bottomY)
    let tr = CGPoint(x: x0 + dx + w, y: bottomY + height)
    let tl = CGPoint(x: x0 + dx, y: bottomY + height)
    return [[.move(bl), .line(br), .line(tr), .line(tl), .close]]
}

// MARK: - Extract Canonical Graphic Mark from brand/logos/source/miyoo-mark.svg

struct GraphicMarkData {
    let capsuleD: String
    let slashD: String
    let minX: CGFloat = 2.00
    let maxX: CGFloat = 228.80
    let minY: CGFloat = 2.00
    let maxY: CGFloat = 224.39
    var width: CGFloat { maxX - minX }
    var height: CGFloat { maxY - minY }
    var centerX: CGFloat { (minX + maxX) * 0.5 }
    let opticalCy: CGFloat = 132.5
}

func scalePathNumbers(_ d: String, scale: CGFloat, tx: CGFloat, ty: CGFloat) -> String {
    // Source miyoo-mark.svg uses strictly absolute M/C/Z with pairs "x,y"
    let regex = try! NSRegularExpression(pattern: "([MC])|(-?[0-9]+\\.?[0-9]*),(-?[0-9]+\\.?[0-9]*)|(Z)")
    let ns = d as NSString
    let matches = regex.matches(in: d, range: NSRange(location: 0, length: ns.length))
    var tokens: [String] = []
    for m in matches {
        if m.range(at: 1).location != NSNotFound {
            tokens.append(ns.substring(with: m.range(at: 1)))
        } else if m.range(at: 4).location != NSNotFound {
            tokens.append("Z")
        } else if m.range(at: 2).location != NSNotFound && m.range(at: 3).location != NSNotFound {
            let x = CGFloat(Double(ns.substring(with: m.range(at: 2)))!) * scale + tx
            let y = CGFloat(Double(ns.substring(with: m.range(at: 3)))!) * scale + ty
            tokens.append("\(fmt3(x)),\(fmt3(y))")
        }
    }
    var out = ""
    for (idx, tok) in tokens.enumerated() {
        if tok == "M" || tok == "C" || tok == "Z" {
            if idx > 0 && tok != "Z" { out += " " }
            if tok == "Z" { out += " Z" } else { out += tok }
        } else {
            if let prev = tokens[safe: idx - 1], prev != "M" && prev != "C" {
                out += " "
            }
            out += tok
        }
    }
    return out
}

extension Array {
    subscript(safe index: Int) -> Element? {
        indices.contains(index) ? self[index] : nil
    }
}

func loadCanonicalMark(outRoot: String) -> GraphicMarkData {
    let markPath = "\(outRoot)/brand/logos/source/miyoo-mark.svg"
    guard let raw = try? String(contentsOfFile: markPath, encoding: .utf8) else {
        die("Cannot read canonical mark at \(markPath)")
    }
    let rx = try! NSRegularExpression(pattern: "d=\"([^\"]+)\"")
    guard let m = rx.firstMatch(in: raw, range: NSRange(location: 0, length: (raw as NSString).length)) else {
        die("No path data in \(markPath)")
    }
    let dAll = (raw as NSString).substring(with: m.range(at: 1))
    // Split into 4 subpaths: 0,1,2 = capsule-body; 3 = yoo-tone-slash
    let parts = dAll.components(separatedBy: "M").filter { !$0.trimmingCharacters(in: .whitespaces).isEmpty }
        .map { "M" + $0.trimmingCharacters(in: .whitespaces) }
    guard parts.count == 4 else {
        die("Expected 4 subpaths in canonical miyoo-mark.svg, got \(parts.count)")
    }
    let rawCapsule = parts[0...2].joined(separator: " ")
    let rawSlash = parts[3]
    // Canonical lockup transform matches existing official lockups (scale 0.25, +1.874, +1.500)
    return GraphicMarkData(
        capsuleD: scalePathNumbers(rawCapsule, scale: 0.25, tx: 1.874, ty: 1.500),
        slashD: scalePathNumbers(rawSlash, scale: 0.25, tx: 1.874, ty: 1.500)
    )
}

// MARK: - Load Fonts & Build v2.0 Glyph Libraries

let shMedFont = loadFont(path: cfg.shMed)
let shBoldFont = loadFont(path: cfg.shBold)
let shRegFont = loadFont(path: cfg.shReg)
let pjsBoldFont = loadFont(path: cfg.pjsBold)
let pjsRegFont = loadFont(path: cfg.pjsReg)
let canonicalMark = loadCanonicalMark(outRoot: cfg.outRoot)

// Chinese Mother Brand weight ~560 (exact 0.30 interpolation between Medium 500 and Bold 700)
let zhMotherWeightT: CGFloat = 0.30
let zhCondenseX: CGFloat = 0.95
let zhTrackU: CGFloat = -22.0
let zhSuffixGapU: CGFloat = 240.0 // 0.24em clear breathing gap

struct PlacedGlyph {
    let char: Character
    let subpaths: [Subpath] // in 1000-UPM font coords (+Y up), already shifted by x
    let bbox: BBox
}

// Measure interpolated mother-weight "米" vertical bounds so "由" grounds flush with "米" (err < 0.01u)
let miMotherMed = glyphInfo(font: shMedFont, char: "米")
let miMotherBold = glyphInfo(font: shBoldFont, char: "米")
let miMotherBB = bboxOf(interpolateSubpaths(miMotherMed.subpaths, miMotherBold.subpaths, t: zhMotherWeightT))
let miBottomY = miMotherBB.minY

func layoutChineseRun(text: String, motherWeight: Bool, startX: CGFloat = 0) -> (glyphs: [PlacedGlyph], endX: CGFloat, bbox: BBox) {
    var x = startX
    var placed: [PlacedGlyph] = []
    var totalBB = BBox()
    let chars = Array(text)
    for (idx, ch) in chars.enumerated() {
        var sp: [Subpath]
        var adv: CGFloat
        if motherWeight {
            let m = glyphInfo(font: shMedFont, char: ch)
            let b = glyphInfo(font: shBoldFont, char: ch)
            sp = interpolateSubpaths(m.subpaths, b.subpaths, t: zhMotherWeightT)
            adv = m.advance + (b.advance - m.advance) * zhMotherWeightT
        } else {
            let r = glyphInfo(font: shRegFont, char: ch)
            sp = r.subpaths
            adv = r.advance
        }
        let targetBottom: CGFloat? = {
            if motherWeight && ch == "由" { return miBottomY }
            if !motherWeight && ch == "相" { return -71.0 } // flush with 相's own 木 stem
            if !motherWeight && ch == "箱" { return -76.0 } // original left foot, flush with 具
            if !motherWeight && ch == "目" { return -71.0 } // original feet floor
            return nil
        }()
        sp = flattenEnclosedFeet(sp, for: ch, targetBottomY: targetBottom)
        let scaled = transformSubpaths(sp, sx: zhCondenseX, sy: 1.0, tx: x, ty: 0)
        let bb = bboxOf(scaled)
        totalBB.include(bb)
        placed.append(PlacedGlyph(char: ch, subpaths: scaled, bbox: bb))
        x += adv * zhCondenseX
        if idx + 1 < chars.count {
            x += zhTrackU
        }
    }
    return (placed, x, totalBB)
}

func layoutChineseComposite(mother: String, suffix: String?) -> (mother: [PlacedGlyph], suffix: [PlacedGlyph], motherBB: BBox, totalBB: BBox) {
    let m = layoutChineseRun(text: mother, motherWeight: true, startX: 0)
    guard let sfx = suffix, !sfx.isEmpty else {
        return (m.glyphs, [], m.bbox, m.bbox)
    }
    // Position suffix with crisp 0.24em (240u) visual gap after mother bbox.maxX
    let sProbe = layoutChineseRun(text: sfx, motherWeight: false, startX: 0)
    let shiftX = m.bbox.maxX + zhSuffixGapU - sProbe.bbox.minX
    let s = layoutChineseRun(text: sfx, motherWeight: false, startX: shiftX)
    var total = m.bbox
    total.include(s.bbox)
    return (m.glyphs, s.glyphs, m.bbox, total)
}

// English layout with exact optical kerning deltas on top of native GPOS kerning
func layoutEnglishRun(
    font: CTFont,
    text: String,
    extraKernPairs: [String: CGFloat] = [:],
    startX: CGFloat = 0
) -> (glyphs: [PlacedGlyph], endX: CGFloat, bbox: BBox) {
    let attr: [NSAttributedString.Key: Any] = [kCTFontAttributeName as NSAttributedString.Key: font]
    let astr = NSAttributedString(string: text, attributes: attr)
    let line = CTLineCreateWithAttributedString(astr)
    let runs = CTLineGetGlyphRuns(line) as! [CTRun]
    guard let run = runs.first else {
        return ([], startX, BBox())
    }
    let n = CTRunGetGlyphCount(run)
    var cglyphs = [CGGlyph](repeating: 0, count: n)
    var positions = [CGPoint](repeating: .zero, count: n)
    var advances = [CGSize](repeating: .zero, count: n)
    CTRunGetGlyphs(run, CFRangeMake(0, 0), &cglyphs)
    CTRunGetPositions(run, CFRangeMake(0, 0), &positions)
    CTFontGetAdvancesForGlyphs(font, .horizontal, cglyphs, &advances, n)

    let chars = Array(text)
    var placed: [PlacedGlyph] = []
    var totalBB = BBox()
    var cumExtra: CGFloat = 0
    for i in 0..<n {
        if i > 0 {
            let pair = "\(chars[i - 1])\(chars[i])"
            if let dk = extraKernPairs[pair] { cumExtra += dk }
        }
        let gx = startX + positions[i].x + cumExtra
        if let cgPath = CTFontCreatePathForGlyph(font, cglyphs[i], nil) {
            let sp = transformSubpaths(extractSubpaths(from: cgPath), tx: gx, ty: 0)
            let bb = bboxOf(sp)
            totalBB.include(bb)
            placed.append(PlacedGlyph(char: chars[i], subpaths: sp, bbox: bb))
        }
    }
    let endX = startX + positions[n - 1].x + cumExtra + advances[n - 1].width
    return (placed, endX, totalBB)
}

let enBrandKern: [String: CGFloat] = [
    "iY": -12.0,
    "Yo": -30.0,
    "oo": -24.0,
]

let enSuffixGapU: CGFloat = 240.0 // ~0.24em clear visual gap between MiYoo and suffix

// Build English wordmark layout (optional acute accent on specific char index, 0-based)
struct EnComposite {
    let mother: [PlacedGlyph]
    let suffix: [PlacedGlyph]
    let acute: [Subpath]?
    let motherBB: BBox
    let totalBB: BBox // includes acute if present
    let baseBB: BBox  // excludes acute, used for optical cy alignment
}

func layoutEnglishComposite(
    mother: String,
    suffix: String?,
    accentCharIndex: Int? = nil
) -> EnComposite {
    let m = layoutEnglishRun(font: pjsBoldFont, text: mother, extraKernPairs: enBrandKern, startX: 0)
    var acuteSP: [Subpath]? = nil
    var totalBB = m.bbox
    let baseBB = m.bbox
    if let ai = accentCharIndex, ai >= 0, ai < m.glyphs.count {
        let g = m.glyphs[ai]
        // Unified dimensionless rule anchored to OpticalLensCanvas.tsx oó geometry:
        // centerX = cx + 0.1846W, bottomY = maxY + 0.0615H, height = 0.2359H
        acuteSP = makeAcuteSlash(
            centerX: g.bbox.cx + g.bbox.width * 0.1846,
            bottomY: g.bbox.maxY + g.bbox.height * 0.0615,
            height: g.bbox.height * 0.2359
        )
        totalBB.include(bboxOf(acuteSP!))
    }
    guard let sfx = suffix, !sfx.isEmpty else {
        return EnComposite(mother: m.glyphs, suffix: [], acute: acuteSP, motherBB: m.bbox, totalBB: totalBB, baseBB: baseBB)
    }
    let sProbe = layoutEnglishRun(font: pjsRegFont, text: sfx, startX: 0)
    let shiftX = m.bbox.maxX + enSuffixGapU - sProbe.bbox.minX
    let s = layoutEnglishRun(font: pjsRegFont, text: sfx, startX: shiftX)
    totalBB.include(s.bbox)
    var bBB = baseBB
    bBB.include(s.bbox)
    return EnComposite(mother: m.glyphs, suffix: s.glyphs, acute: acuteSP, motherBB: m.bbox, totalBB: totalBB, baseBB: bBB)
}

// MARK: - Palette & SVG Writer

struct BrandVariant {
    let key: String
    let label: String
    let ink: String
    let suffix: String
    let accent: String
}

let VARIANTS: [BrandVariant] = [
    BrandVariant(key: "plum", label: "Plum Ink #302833", ink: "#302833", suffix: "#5E5368", accent: "#764FD1"),
    BrandVariant(key: "reverse", label: "Reverse White #FFFFFF", ink: "#FFFFFF", suffix: "#B8AEBF", accent: "#B091E2"),
    BrandVariant(key: "mono-black", label: "Mono Black #000000", ink: "#000000", suffix: "#000000", accent: "#000000"),
]

func ensureDir(_ path: String) {
    try? fm.createDirectory(atPath: path, withIntermediateDirectories: true)
}

func writeFile(_ path: String, _ content: String) {
    ensureDir((path as NSString).deletingLastPathComponent)
    do {
        try content.write(toFile: path, atomically: true, encoding: .utf8)
    } catch {
        die("Failed to write \(path): \(error)")
    }
}

func xmlEsc(_ s: String) -> String {
    s.replacingOccurrences(of: "&", with: "&amp;")
     .replacingOccurrences(of: "\"", with: "&quot;")
     .replacingOccurrences(of: "<", with: "&lt;")
     .replacingOccurrences(of: ">", with: "&gt;")
}

func renderMarkGroup(tx: CGFloat = 0, ty: CGFloat = 0, color: String) -> String {
    let xf = (abs(tx) > 0.001 || abs(ty) > 0.001)
        ? " transform=\"translate(\(fmt3(tx)), \(fmt3(ty)))\""
        : ""
    return """
        <g id="graphic-mark"\(xf) fill="\(color)">
          <path id="capsule-body" fill-rule="evenodd" d="\(canonicalMark.capsuleD)"/>
          <path id="yoo-tone-slash" fill-rule="nonzero" d="\(canonicalMark.slashD)"/>
        </g>
    """
}

func renderSvgDoc(width: CGFloat, height: CGFloat, title: String, body: String, generatorTag: String? = nil) -> String {
    let w = fmt3(width), h = fmt3(height), t = xmlEsc(title)
    let genAttr = generatorTag.map { " data-miyoo-generator=\"\(xmlEsc($0))\"" } ?? ""
    return """
    <svg xmlns="http://www.w3.org/2000/svg" width="\(w)" height="\(h)" viewBox="0 0 \(w) \(h)" role="img" aria-label="\(t)"\(genAttr)>
      <title>\(t)</title>
    \(body)
    </svg>
    """
}

// MARK: - Build All 29 Brand Assets (x3 colors = 87 SVGs) + Runtime Masks

let zhMarkLeftX: CGFloat = 287.30 // mark maxX (228.80) + 0.26H (~58.50u)
let enMarkLeftX: CGFloat = 287.30
let zhHorizScale: CGFloat = 0.16325 // 米由 height ~922u -> 150.5u (0.676H)
let enShortScale: CGFloat = 0.20000 // Plus Jakarta cap 745u -> 149.0u (0.670H)
let enSuffixScale: CGFloat = 0.19106 // Plus Jakarta cap 745u -> 142.34u (0.640H)

let baseLockupH: CGFloat = 226.387
let baseLockupCy: CGFloat = 132.50

// Chinese specs
struct ZhSpec {
    let lockupName: String?
    let wordmarkName: String
    let mother: String
    let suffix: String?
    let title: String
}

let zhSpecs: [ZhSpec] = [
    ZhSpec(lockupName: "lockup-zh-compact", wordmarkName: "wordmark-zh-short", mother: "米由", suffix: nil, title: "MiYoo Chinese Master Brand (米由)"),
    ZhSpec(lockupName: "lockup-zh-system", wordmarkName: "wordmark-zh-system", mother: "米由", suffix: "设计系统", title: "MiYoo Design System Chinese (米由 设计系统)"),
    ZhSpec(lockupName: "lockup-zh-horizontal", wordmarkName: "wordmark-zh-full", mother: "米由", suffix: "设计", title: "MiYoo Canvas Chinese (米由 设计)"),
    ZhSpec(lockupName: "lockup-zh-album", wordmarkName: "wordmark-zh-album", mother: "米由", suffix: "相册", title: "MiYoo Album Chinese (米由 相册)"),
    ZhSpec(lockupName: "lockup-zh-memo", wordmarkName: "wordmark-zh-memo", mother: "米由", suffix: "妙记", title: "MiYoo Memo Chinese (米由 妙记)"),
    ZhSpec(lockupName: "lockup-zh-toolhub", wordmarkName: "wordmark-zh-toolhub", mother: "米由", suffix: "工具箱", title: "MiYoo ToolHub Chinese (米由 工具箱)"),
]

// English specs
struct EnSpec {
    let lockupName: String?
    let wordmarkName: String
    let mother: String
    let suffix: String?
    let accentIndex: Int?
    let isShort: Bool
    let title: String
}

let enSpecs: [EnSpec] = [
    EnSpec(lockupName: "lockup-en-horizontal-accented", wordmarkName: "wordmark-en-studio", mother: "MiYoo", suffix: nil, accentIndex: 4, isShort: true, title: "MiYoó English Primary Brand"),
    EnSpec(lockupName: "lockup-en-horizontal", wordmarkName: "wordmark-en-plain", mother: "MiYoo", suffix: nil, accentIndex: nil, isShort: true, title: "MiYoo English Plain Brand"),
    EnSpec(lockupName: "lockup-en-system", wordmarkName: "wordmark-en-system", mother: "MiYoo", suffix: "Design", accentIndex: nil, isShort: false, title: "MiYoo Design English"),
    EnSpec(lockupName: "lockup-en-canvas", wordmarkName: "wordmark-en-canvas", mother: "MiYoo", suffix: "Canvas", accentIndex: nil, isShort: false, title: "MiYoo Canvas English"),
    EnSpec(lockupName: "lockup-en-album", wordmarkName: "wordmark-en-album", mother: "MiYoo", suffix: "Album", accentIndex: nil, isShort: false, title: "MiYoo Album English"),
    EnSpec(lockupName: "lockup-en-memo", wordmarkName: "wordmark-en-memo", mother: "MiYoo", suffix: "Memo", accentIndex: nil, isShort: false, title: "MiYoo Memo English"),
    EnSpec(lockupName: "lockup-en-toolhub", wordmarkName: "wordmark-en-toolhub", mother: "MiYoo", suffix: "ToolHub", accentIndex: nil, isShort: false, title: "MiYoo ToolHub English"),
]

let outHoriz = "\(cfg.outRoot)/brand/logos/lockups-horizontal"
let outVert = "\(cfg.outRoot)/brand/logos/lockups-vertical"
let outWm = "\(cfg.outRoot)/brand/logos/wordmarks"
let outEndorse = "\(cfg.outRoot)/brand/logos/endorsements"
let outRuntime = "\(cfg.outRoot)/apps/docsite/public/brand/kit/logos"
let outPublic = "\(cfg.outRoot)/apps/docsite/public"

var aspectSummary: [(String, String)] = []

// Helper to write both brand/logos/<dir> and apps/docsite/public/brand/kit/logos/
func saveLogo(dir: String, filename: String, svg: String) {
    writeFile("\(dir)/\(filename)", svg)
    writeFile("\(outRuntime)/\(filename)", svg)
}

// 1) Chinese Horizontal Lockups & Standalone Wordmarks
for spec in zhSpecs {
    let comp = layoutChineseComposite(mother: spec.mother, suffix: spec.suffix)
    // Mother visual optical center in font coords (+Y up)
    let motherCyFont = comp.motherBB.cy
    let motherAllSP = comp.mother.flatMap(\.subpaths)
    let suffixAllSP = comp.suffix.flatMap(\.subpaths)

    // Horizontal lockup
    if let lName = spec.lockupName {
        let tx = zhMarkLeftX - comp.motherBB.minX * zhHorizScale
        let ty = baseLockupCy + motherCyFont * zhHorizScale
        let totalBB = svgBBoxOf(motherAllSP + suffixAllSP, scaleX: zhHorizScale, scaleY: zhHorizScale, tx: tx, ty: ty)
        let vbW = totalBB.maxX + 4.0
        let vbH = max(baseLockupH, totalBB.maxY + 4.0)
        aspectSummary.append((lName, "\(fmt3(vbW)) / \(fmt3(vbH))"))
        for v in VARIANTS {
            var wmBody = "    <path id=\"wordmark-mother\" fill-rule=\"nonzero\" fill=\"\(v.ink)\" d=\"\(toSvgD(motherAllSP, scaleX: zhHorizScale, scaleY: zhHorizScale, tx: tx, ty: ty))\"/>"
            if !suffixAllSP.isEmpty {
                wmBody += "\n    <path id=\"wordmark-suffix\" fill-rule=\"nonzero\" fill=\"\(v.suffix)\" d=\"\(toSvgD(suffixAllSP, scaleX: zhHorizScale, scaleY: zhHorizScale, tx: tx, ty: ty))\"/>"
            }
            let body = "  <g id=\"miyoo-lockup\">\n\(renderMarkGroup(color: v.ink))\n    <g id=\"wordmark\">\n\(wmBody)\n    </g>\n  </g>"
            let svg = renderSvgDoc(width: vbW, height: vbH, title: "\(spec.title) — \(v.label)", body: body)
            saveLogo(dir: outHoriz, filename: "\(lName)-\(v.key).svg", svg: svg)
        }
        // Monochrome mask for docsite/portal nav if compact master
        if lName == "lockup-zh-compact" {
            let v = VARIANTS[0]
            let wmBody = "    <path id=\"wordmark-mother\" fill-rule=\"nonzero\" fill=\"\(v.ink)\" d=\"\(toSvgD(motherAllSP, scaleX: zhHorizScale, scaleY: zhHorizScale, tx: tx, ty: ty))\"/>"
            let body = "  <g id=\"miyoo-lockup\" fill=\"\(v.ink)\">\n\(renderMarkGroup(color: v.ink))\n    <g id=\"wordmark\">\n\(wmBody)\n    </g>\n  </g>"
            writeFile("\(outPublic)/miyoo-lockup-zh.svg", renderSvgDoc(width: vbW, height: vbH, title: "MiYoo Chinese Primary Horizontal Lockup (图形 + 米由) — Mask", body: body))
        }
    }

    // Standalone Wordmark (normalized to ~910u height matching legacy wordmark proportions)
    let wmScale: CGFloat = 1.0
    let wmPadX: CGFloat = 16.0
    let wmPadY: CGFloat = 16.0
    let wmTx = wmPadX - comp.totalBB.minX * wmScale
    let wmTy = wmPadY + comp.totalBB.maxY * wmScale
    let wmW = comp.totalBB.width * wmScale + wmPadX * 2
    let wmH = comp.totalBB.height * wmScale + wmPadY * 2
    aspectSummary.append((spec.wordmarkName, "\(fmt3(wmW)) / \(fmt3(wmH))"))
    for v in VARIANTS {
        var paths = "    <path id=\"wordmark-mother\" fill-rule=\"nonzero\" fill=\"\(v.ink)\" d=\"\(toSvgD(motherAllSP, scaleX: wmScale, scaleY: wmScale, tx: wmTx, ty: wmTy))\"/>"
        if !suffixAllSP.isEmpty {
            paths += "\n    <path id=\"wordmark-suffix\" fill-rule=\"nonzero\" fill=\"\(v.suffix)\" d=\"\(toSvgD(suffixAllSP, scaleX: wmScale, scaleY: wmScale, tx: wmTx, ty: wmTy))\"/>"
        }
        let body = "  <g id=\"miyoo-wordmark\">\n\(paths)\n  </g>"
        saveLogo(dir: outWm, filename: "\(spec.wordmarkName)-\(v.key).svg", svg: renderSvgDoc(width: wmW, height: wmH, title: "\(spec.title) Wordmark — \(v.label)", body: body))
    }
    if spec.wordmarkName == "wordmark-zh-full" {
        let v = VARIANTS[0]
        var paths = "    <path id=\"wordmark-mother\" fill-rule=\"nonzero\" fill=\"\(v.ink)\" d=\"\(toSvgD(motherAllSP, scaleX: wmScale, scaleY: wmScale, tx: wmTx, ty: wmTy))\"/>"
        if !suffixAllSP.isEmpty {
            paths += "\n    <path id=\"wordmark-suffix\" fill-rule=\"nonzero\" fill=\"\(v.ink)\" d=\"\(toSvgD(suffixAllSP, scaleX: wmScale, scaleY: wmScale, tx: wmTx, ty: wmTy))\"/>"
        }
        writeFile("\(outPublic)/miyoo-wordmark-zh.svg", renderSvgDoc(width: wmW, height: wmH, title: "MiYoo Chinese Wordmark (米由 设计) — Mask", body: "  <g id=\"miyoo-wordmark\" fill=\"\(v.ink)\">\n\(paths)\n  </g>"))
    }
}

// 2) English Horizontal Lockups & Standalone Wordmarks
for spec in enSpecs {
    let comp = layoutEnglishComposite(mother: spec.mother, suffix: spec.suffix, accentCharIndex: spec.accentIndex)
    let sc = spec.isShort ? enShortScale : enSuffixScale
    let motherAllSP = comp.mother.flatMap(\.subpaths)
    let suffixAllSP = comp.suffix.flatMap(\.subpaths)
    // Align cap-height optical center (372.5 in font coords) to cy = 132.5
    let capCenterFont: CGFloat = 372.5
    let tx = enMarkLeftX - comp.motherBB.minX * sc
    let ty = baseLockupCy + capCenterFont * sc

    if let lName = spec.lockupName {
        var allSP = motherAllSP + suffixAllSP
        if let ac = comp.acute { allSP += ac }
        let totalBB = svgBBoxOf(allSP, scaleX: sc, scaleY: sc, tx: tx, ty: ty)
        let vbW = totalBB.maxX + 4.0
        let vbH = max(baseLockupH, totalBB.maxY + 6.0)
        aspectSummary.append((lName, "\(fmt3(vbW)) / \(fmt3(vbH))"))
        for v in VARIANTS {
            var wmBody = "    <path id=\"wordmark-mother\" fill-rule=\"nonzero\" fill=\"\(v.ink)\" d=\"\(toSvgD(motherAllSP, scaleX: sc, scaleY: sc, tx: tx, ty: ty))\"/>"
            if !suffixAllSP.isEmpty {
                wmBody += "\n    <path id=\"wordmark-suffix\" fill-rule=\"nonzero\" fill=\"\(v.suffix)\" d=\"\(toSvgD(suffixAllSP, scaleX: sc, scaleY: sc, tx: tx, ty: ty))\"/>"
            }
            if let ac = comp.acute {
                wmBody += "\n    <path id=\"accent-acute\" fill-rule=\"nonzero\" fill=\"\(v.accent)\" d=\"\(toSvgD(ac, scaleX: sc, scaleY: sc, tx: tx, ty: ty))\"/>"
            }
            let body = "  <g id=\"miyoo-lockup\">\n\(renderMarkGroup(color: v.ink))\n    <g id=\"wordmark\">\n\(wmBody)\n    </g>\n  </g>"
            saveLogo(dir: outHoriz, filename: "\(lName)-\(v.key).svg", svg: renderSvgDoc(width: vbW, height: vbH, title: "\(spec.title) — \(v.label)", body: body))
        }
        if lName == "lockup-en-horizontal-accented" {
            let v = VARIANTS[0]
            var wmBody = "    <path id=\"wordmark-mother\" fill-rule=\"nonzero\" fill=\"\(v.ink)\" d=\"\(toSvgD(motherAllSP, scaleX: sc, scaleY: sc, tx: tx, ty: ty))\"/>"
            if let ac = comp.acute {
                wmBody += "\n    <path id=\"accent-acute\" fill-rule=\"nonzero\" fill=\"\(v.ink)\" d=\"\(toSvgD(ac, scaleX: sc, scaleY: sc, tx: tx, ty: ty))\"/>"
            }
            let body = "  <g id=\"miyoo-lockup\" fill=\"\(v.ink)\">\n\(renderMarkGroup(color: v.ink))\n    <g id=\"wordmark\">\n\(wmBody)\n    </g>\n  </g>"
            writeFile("\(outPublic)/miyoo-lockup-en.svg", renderSvgDoc(width: vbW, height: vbH, title: "MiYoo English Accented Horizontal Lockup (图形 + MiYoó) — Mask", body: body))
        }
    }

    // Standalone English Wordmark
    let wmPadX: CGFloat = 16.0
    let wmPadY: CGFloat = 16.0
    let wmTx = wmPadX - comp.totalBB.minX
    let wmTy = wmPadY + comp.totalBB.maxY
    let wmW = comp.totalBB.width + wmPadX * 2
    let wmH = comp.totalBB.height + wmPadY * 2
    aspectSummary.append((spec.wordmarkName, "\(fmt3(wmW)) / \(fmt3(wmH))"))
    for v in VARIANTS {
        var paths = "    <path id=\"wordmark-mother\" fill-rule=\"nonzero\" fill=\"\(v.ink)\" d=\"\(toSvgD(motherAllSP, tx: wmTx, ty: wmTy))\"/>"
        if !suffixAllSP.isEmpty {
            paths += "\n    <path id=\"wordmark-suffix\" fill-rule=\"nonzero\" fill=\"\(v.suffix)\" d=\"\(toSvgD(suffixAllSP, tx: wmTx, ty: wmTy))\"/>"
        }
        if let ac = comp.acute {
            paths += "\n    <path id=\"accent-acute\" fill-rule=\"nonzero\" fill=\"\(v.accent)\" d=\"\(toSvgD(ac, tx: wmTx, ty: wmTy))\"/>"
        }
        saveLogo(dir: outWm, filename: "\(spec.wordmarkName)-\(v.key).svg", svg: renderSvgDoc(width: wmW, height: wmH, title: "\(spec.title) Wordmark — \(v.label)", body: "  <g id=\"miyoo-wordmark\">\n\(paths)\n  </g>"))
    }
    if spec.wordmarkName == "wordmark-en-studio" {
        let v = VARIANTS[0]
        var paths = "    <path id=\"wordmark-mother\" fill-rule=\"nonzero\" fill=\"\(v.ink)\" d=\"\(toSvgD(motherAllSP, tx: wmTx, ty: wmTy))\"/>"
        if let ac = comp.acute {
            paths += "\n    <path id=\"accent-acute\" fill-rule=\"nonzero\" fill=\"\(v.ink)\" d=\"\(toSvgD(ac, tx: wmTx, ty: wmTy))\"/>"
        }
        writeFile("\(outPublic)/miyoo-wordmark-en.svg", renderSvgDoc(width: wmW, height: wmH, title: "MiYoó English Wordmark — Mask", body: "  <g id=\"miyoo-wordmark\" fill=\"\(v.ink)\">\n\(paths)\n  </g>"))
    }
}

// 3) Vertical Lockups (centered on mark optical axis, 0.25H vertical gap = 55.60u)
let vertGap: CGFloat = canonicalMark.height * 0.25 // 55.60u
let markBottomY: CGFloat = canonicalMark.maxY    // 224.39

// 3a) lockup-zh-vertical: graphic centered above pure mother brand "米由"
do {
    let comp = layoutChineseComposite(mother: "米由", suffix: nil)
    let motherAllSP = comp.mother.flatMap(\.subpaths)
    let vScale: CGFloat = 0.132 // width ~239u (~1.05x markW), height ~122u (0.55H)
    let wmW = comp.motherBB.width * vScale
    let vbW = max(canonicalMark.width, wmW) + 24.0
    let cx = vbW * 0.5
    let markTx = cx - canonicalMark.centerX
    let wmTx = cx - comp.motherBB.cx * vScale
    let wmTy = markBottomY + vertGap + comp.motherBB.maxY * vScale
    let wmSvgBB = svgBBoxOf(motherAllSP, scaleX: vScale, scaleY: vScale, tx: wmTx, ty: wmTy)
    let vbH = wmSvgBB.maxY + 8.0
    aspectSummary.append(("lockup-zh-vertical", "\(fmt3(vbW)) / \(fmt3(vbH))"))
    for v in VARIANTS {
        let body = """
          <g id="miyoo-lockup">
        \(renderMarkGroup(tx: markTx, ty: 0, color: v.ink))
            <g id="wordmark">
              <path id="wordmark-mother" fill-rule="nonzero" fill="\(v.ink)" d="\(toSvgD(motherAllSP, scaleX: vScale, scaleY: vScale, tx: wmTx, ty: wmTy))"/>
            </g>
          </g>
        """
        saveLogo(dir: outVert, filename: "lockup-zh-vertical-\(v.key).svg", svg: renderSvgDoc(width: vbW, height: vbH, title: "MiYoo Chinese Vertical Lockup (上图形 + 下米由) — \(v.label)", body: body))
    }
}

// 3b) lockup-en-vertical-accented (MiYóo) & lockup-en-vertical (MiYoo)
for (lName, accentIdx, title) in [
    ("lockup-en-vertical-accented", Optional(3), "MiYóo English Accented Vertical Lockup"),
    ("lockup-en-vertical", nil, "MiYoo English Plain Vertical Lockup"),
] {
    let comp = layoutEnglishComposite(mother: "MiYoo", suffix: nil, accentCharIndex: accentIdx)
    let motherAllSP = comp.mother.flatMap(\.subpaths)
    let vScale: CGFloat = 0.112 // width ~320u (~1.41x markW), cap height ~83.4u
    let wmW = comp.baseBB.width * vScale
    let vbW = max(canonicalMark.width, wmW) + 24.0
    let cx = vbW * 0.5
    let markTx = cx - canonicalMark.centerX
    let wmTx = cx - comp.baseBB.cx * vScale
    // Keep crisp 0.25H net gap from mark bottom to cap/acute visual top
    let topFontY = comp.totalBB.maxY
    let wmTy = markBottomY + vertGap + topFontY * vScale
    var allSP = motherAllSP
    if let ac = comp.acute { allSP += ac }
    let wmSvgBB = svgBBoxOf(allSP, scaleX: vScale, scaleY: vScale, tx: wmTx, ty: wmTy)
    let vbH = wmSvgBB.maxY + 8.0
    aspectSummary.append((lName, "\(fmt3(vbW)) / \(fmt3(vbH))"))
    for v in VARIANTS {
        var wmBody = "      <path id=\"wordmark-mother\" fill-rule=\"nonzero\" fill=\"\(v.ink)\" d=\"\(toSvgD(motherAllSP, scaleX: vScale, scaleY: vScale, tx: wmTx, ty: wmTy))\"/>"
        if let ac = comp.acute {
            wmBody += "\n      <path id=\"accent-acute\" fill-rule=\"nonzero\" fill=\"\(v.accent)\" d=\"\(toSvgD(ac, scaleX: vScale, scaleY: vScale, tx: wmTx, ty: wmTy))\"/>"
        }
        let body = """
          <g id="miyoo-lockup">
        \(renderMarkGroup(tx: markTx, ty: 0, color: v.ink))
            <g id="wordmark">
        \(wmBody)
            </g>
          </g>
        """
        saveLogo(dir: outVert, filename: "\(lName)-\(v.key).svg", svg: renderSvgDoc(width: vbW, height: vbH, title: "\(title) — \(v.label)", body: body))
    }
}

// 3c) Endorsements & Co-branding Spacing Guides (v2.1 pure vector outlines + data-miyoo-generator="v2.1")

func layoutSmallLabel(font: CTFont, text: String, trackingU: CGFloat = 0) -> (subpaths: [Subpath], bbox: BBox) {
    let attr: [NSAttributedString.Key: Any] = [kCTFontAttributeName as NSAttributedString.Key: font]
    let astr = NSAttributedString(string: text, attributes: attr)
    let line = CTLineCreateWithAttributedString(astr)
    let runs = CTLineGetGlyphRuns(line) as! [CTRun]
    var all: [Subpath] = []
    var totalBB = BBox()
    var cumTrack: CGFloat = 0
    for run in runs {
        let n = CTRunGetGlyphCount(run)
        var cglyphs = [CGGlyph](repeating: 0, count: n)
        var positions = [CGPoint](repeating: .zero, count: n)
        CTRunGetGlyphs(run, CFRangeMake(0, 0), &cglyphs)
        CTRunGetPositions(run, CFRangeMake(0, 0), &positions)
        for i in 0..<n {
            if i > 0 { cumTrack += trackingU }
            if let cgPath = CTFontCreatePathForGlyph(font, cglyphs[i], nil) {
                let sp = transformSubpaths(extractSubpaths(from: cgPath), tx: positions[i].x + cumTrack, ty: 0)
                totalBB.include(bboxOf(sp))
                all += sp
            }
        }
    }
    return (all, totalBB)
}

func dotPath(cx: CGFloat, cy: CGFloat, r: CGFloat) -> String {
    let k = r * 0.5522847498
    return "M\(fmt3(cx)) \(fmt3(cy - r)) C\(fmt3(cx + k)) \(fmt3(cy - r)) \(fmt3(cx + r)) \(fmt3(cy - k)) \(fmt3(cx + r)) \(fmt3(cy)) C\(fmt3(cx + r)) \(fmt3(cy + k)) \(fmt3(cx + k)) \(fmt3(cy + r)) \(fmt3(cx)) \(fmt3(cy + r)) C\(fmt3(cx - k)) \(fmt3(cy + r)) \(fmt3(cx - r)) \(fmt3(cy + k)) \(fmt3(cx - r)) \(fmt3(cy)) C\(fmt3(cx - r)) \(fmt3(cy - k)) \(fmt3(cx - k)) \(fmt3(cy - r)) \(fmt3(cx)) \(fmt3(cy - r)) Z"
}

// 3c-i) endorsement-zh-studio: Mark + 米由 · 出品
do {
    let motherRun = layoutChineseRun(text: "米由", motherWeight: true, startX: 0)
    let suffixRun = layoutChineseRun(text: "出品", motherWeight: false, startX: 0)
    let motherSP = motherRun.glyphs.flatMap(\.subpaths)
    let suffixSP = suffixRun.glyphs.flatMap(\.subpaths)

    let sc = zhHorizScale
    let txM = zhMarkLeftX - motherRun.bbox.minX * sc
    let ty = baseLockupCy + motherRun.bbox.cy * sc
    let motherSvgBB = svgBBoxOf(motherSP, scaleX: sc, scaleY: sc, tx: txM, ty: ty)

    let dotGap: CGFloat = 34.0
    let dotR: CGFloat = 9.0
    let dotCx = motherSvgBB.maxX + dotGap
    let dotCy = baseLockupCy

    let txS = dotCx + dotGap - suffixRun.bbox.minX * sc
    let suffixSvgBB = svgBBoxOf(suffixSP, scaleX: sc, scaleY: sc, tx: txS, ty: ty)

    let vbW = suffixSvgBB.maxX + 8.0
    let vbH = max(baseLockupH, max(motherSvgBB.maxY, suffixSvgBB.maxY) + 8.0)
    aspectSummary.append(("endorsement-zh-studio", "\(fmt3(vbW)) / \(fmt3(vbH))"))
    for v in VARIANTS {
        let body = """
          <g id="miyoo-endorsement">
        \(renderMarkGroup(color: v.ink))
            <g id="wordmark">
              <path id="wordmark-mother" fill-rule="nonzero" fill="\(v.ink)" d="\(toSvgD(motherSP, scaleX: sc, scaleY: sc, tx: txM, ty: ty))"/>
              <path id="endorsement-dot" fill="\(v.suffix)" d="\(dotPath(cx: dotCx, cy: dotCy, r: dotR))"/>
              <path id="wordmark-suffix" fill-rule="nonzero" fill="\(v.suffix)" d="\(toSvgD(suffixSP, scaleX: sc, scaleY: sc, tx: txS, ty: ty))"/>
            </g>
          </g>
        """
        saveLogo(dir: outEndorse, filename: "endorsement-zh-studio-\(v.key).svg", svg: renderSvgDoc(width: vbW, height: vbH, title: "MiYoo Chinese Studio Endorsement (米由 · 出品) — \(v.label)", body: body, generatorTag: "v2.1"))
    }
}

// 3c-ii) endorsement-zh-powered: Mark + 米由设计系统 · 驱动
do {
    let comp = layoutChineseComposite(mother: "米由", suffix: "设计系统")
    let driveRun = layoutChineseRun(text: "驱动", motherWeight: false, startX: 0)
    let motherSP = comp.mother.flatMap(\.subpaths)
    let sysSP = comp.suffix.flatMap(\.subpaths)
    let driveSP = driveRun.glyphs.flatMap(\.subpaths)

    let sc = zhHorizScale
    let tx = zhMarkLeftX - comp.motherBB.minX * sc
    let ty = baseLockupCy + comp.motherBB.cy * sc
    let sysSvgBB = svgBBoxOf(sysSP, scaleX: sc, scaleY: sc, tx: tx, ty: ty)

    let dotGap: CGFloat = 34.0
    let dotR: CGFloat = 9.0
    let dotCx = sysSvgBB.maxX + dotGap
    let dotCy = baseLockupCy

    let txD = dotCx + dotGap - driveRun.bbox.minX * sc
    let driveSvgBB = svgBBoxOf(driveSP, scaleX: sc, scaleY: sc, tx: txD, ty: ty)

    let vbW = driveSvgBB.maxX + 8.0
    let vbH = max(baseLockupH, max(sysSvgBB.maxY, driveSvgBB.maxY) + 8.0)
    aspectSummary.append(("endorsement-zh-powered", "\(fmt3(vbW)) / \(fmt3(vbH))"))
    for v in VARIANTS {
        let body = """
          <g id="miyoo-endorsement">
        \(renderMarkGroup(color: v.ink))
            <g id="wordmark">
              <path id="wordmark-mother" fill-rule="nonzero" fill="\(v.ink)" d="\(toSvgD(motherSP, scaleX: sc, scaleY: sc, tx: tx, ty: ty))"/>
              <path id="wordmark-suffix" fill-rule="nonzero" fill="\(v.suffix)" d="\(toSvgD(sysSP, scaleX: sc, scaleY: sc, tx: tx, ty: ty))"/>
              <path id="endorsement-dot" fill="\(v.suffix)" d="\(dotPath(cx: dotCx, cy: dotCy, r: dotR))"/>
              <path id="endorsement-action" fill-rule="nonzero" fill="\(v.suffix)" d="\(toSvgD(driveSP, scaleX: sc, scaleY: sc, tx: txD, ty: ty))"/>
            </g>
          </g>
        """
        saveLogo(dir: outEndorse, filename: "endorsement-zh-powered-\(v.key).svg", svg: renderSvgDoc(width: vbW, height: vbH, title: "MiYoo Chinese Powered Endorsement (米由设计系统 · 驱动) — \(v.label)", body: body, generatorTag: "v2.1"))
    }
}

// 3c-iii) endorsement-en-studio: Mark + Crafted by MiYoo
do {
    let leadRun = layoutEnglishRun(font: pjsRegFont, text: "Crafted by", startX: 0)
    let brandRun = layoutEnglishRun(font: pjsBoldFont, text: "MiYoo", extraKernPairs: enBrandKern, startX: 0)
    let leadSP = leadRun.glyphs.flatMap(\.subpaths)
    let brandSP = brandRun.glyphs.flatMap(\.subpaths)

    let sc = enSuffixScale
    let ty = baseLockupCy + brandRun.bbox.cy * sc
    let txLead = enMarkLeftX - leadRun.bbox.minX * sc
    let leadSvgBB = svgBBoxOf(leadSP, scaleX: sc, scaleY: sc, tx: txLead, ty: ty)

    let gap: CGFloat = enSuffixGapU * sc
    let txBrand = leadSvgBB.maxX + gap - brandRun.bbox.minX * sc
    let brandSvgBB = svgBBoxOf(brandSP, scaleX: sc, scaleY: sc, tx: txBrand, ty: ty)

    let vbW = brandSvgBB.maxX + 8.0
    let vbH = max(baseLockupH, max(leadSvgBB.maxY, brandSvgBB.maxY) + 8.0)
    aspectSummary.append(("endorsement-en-studio", "\(fmt3(vbW)) / \(fmt3(vbH))"))
    for v in VARIANTS {
        let body = """
          <g id="miyoo-endorsement">
        \(renderMarkGroup(color: v.ink))
            <g id="wordmark">
              <path id="endorsement-prefix" fill-rule="nonzero" fill="\(v.suffix)" d="\(toSvgD(leadSP, scaleX: sc, scaleY: sc, tx: txLead, ty: ty))"/>
              <path id="wordmark-mother" fill-rule="nonzero" fill="\(v.ink)" d="\(toSvgD(brandSP, scaleX: sc, scaleY: sc, tx: txBrand, ty: ty))"/>
            </g>
          </g>
        """
        saveLogo(dir: outEndorse, filename: "endorsement-en-studio-\(v.key).svg", svg: renderSvgDoc(width: vbW, height: vbH, title: "Crafted by MiYoo Endorsement — \(v.label)", body: body, generatorTag: "v2.1"))
    }
}

// 3c-iv) endorsement-en-powered: Mark + Powered by MiYoo Design
do {
    let leadRun = layoutEnglishRun(font: pjsRegFont, text: "Powered by", startX: 0)
    let comp = layoutEnglishComposite(mother: "MiYoo", suffix: "Design", accentCharIndex: nil)
    let leadSP = leadRun.glyphs.flatMap(\.subpaths)
    let motherSP = comp.mother.flatMap(\.subpaths)
    let suffixSP = comp.suffix.flatMap(\.subpaths)

    let sc = enSuffixScale
    let ty = baseLockupCy + comp.motherBB.cy * sc
    let txLead = enMarkLeftX - leadRun.bbox.minX * sc
    let leadSvgBB = svgBBoxOf(leadSP, scaleX: sc, scaleY: sc, tx: txLead, ty: ty)

    let gap: CGFloat = enSuffixGapU * sc
    let txBrand = leadSvgBB.maxX + gap - comp.motherBB.minX * sc
    let totalBrandBB = svgBBoxOf(motherSP + suffixSP, scaleX: sc, scaleY: sc, tx: txBrand, ty: ty)

    let vbW = totalBrandBB.maxX + 8.0
    let vbH = max(baseLockupH, max(leadSvgBB.maxY, totalBrandBB.maxY) + 8.0)
    aspectSummary.append(("endorsement-en-powered", "\(fmt3(vbW)) / \(fmt3(vbH))"))
    for v in VARIANTS {
        let body = """
          <g id="miyoo-endorsement">
        \(renderMarkGroup(color: v.ink))
            <g id="wordmark">
              <path id="endorsement-prefix" fill-rule="nonzero" fill="\(v.suffix)" d="\(toSvgD(leadSP, scaleX: sc, scaleY: sc, tx: txLead, ty: ty))"/>
              <path id="wordmark-mother" fill-rule="nonzero" fill="\(v.ink)" d="\(toSvgD(motherSP, scaleX: sc, scaleY: sc, tx: txBrand, ty: ty))"/>
              <path id="wordmark-suffix" fill-rule="nonzero" fill="\(v.suffix)" d="\(toSvgD(suffixSP, scaleX: sc, scaleY: sc, tx: txBrand, ty: ty))"/>
            </g>
          </g>
        """
        saveLogo(dir: outEndorse, filename: "endorsement-en-powered-\(v.key).svg", svg: renderSvgDoc(width: vbW, height: vbH, title: "Powered by MiYoo Design Endorsement — \(v.label)", body: body, generatorTag: "v2.1"))
    }
}

// 3c-v) Co-branding Spacing Guides (cobranding-lockup-guide-{zh,en}-{plum,reverse}.svg)
func renderCobrandingGuide(localeKey: String, isZhGuide: Bool, variant: BrandVariant) -> (svg: String, w: CGFloat, h: CGFloat) {
    let isDarkV = variant.key == "reverse"
    let ruleColor = variant.accent
    let mutedStroke = isDarkV ? "rgba(255,255,255,0.28)" : "rgba(48,40,51,0.22)"
    let dividerColor = isDarkV ? "rgba(255,255,255,0.34)" : "rgba(48,40,51,0.28)"
    let partnerFill = isDarkV ? "rgba(255,255,255,0.06)" : "rgba(48,40,51,0.04)"

    // Left lockup metrics (mark height H = canonicalMark.height ~222.39, scaled cleanly inside guide frame)
    let H = canonicalMark.height
    let halfH = H * 0.5
    let gapH = H * 0.55

    let padLeft = halfH
    let padTop = halfH * 0.9
    let lockupY = padTop

    // Layout mother wordmark
    let wmSP: [Subpath]
    let wmScale: CGFloat
    let wmTx: CGFloat
    let wmTy: CGFloat
    let wmMaxX: CGFloat

    if isZhGuide {
        let comp = layoutChineseComposite(mother: "米由", suffix: nil)
        wmSP = comp.mother.flatMap(\.subpaths)
        wmScale = zhHorizScale
        wmTx = padLeft + zhMarkLeftX - comp.motherBB.minX * wmScale
        wmTy = lockupY + baseLockupCy + comp.motherBB.cy * wmScale
        wmMaxX = svgBBoxOf(wmSP, scaleX: wmScale, scaleY: wmScale, tx: wmTx, ty: wmTy).maxX
    } else {
        let comp = layoutEnglishComposite(mother: "MiYoo", suffix: nil, accentCharIndex: nil)
        wmSP = comp.mother.flatMap(\.subpaths)
        wmScale = enShortScale
        wmTx = padLeft + enMarkLeftX - comp.motherBB.minX * wmScale
        wmTy = lockupY + baseLockupCy + comp.motherBB.cy * wmScale
        wmMaxX = svgBBoxOf(wmSP, scaleX: wmScale, scaleY: wmScale, tx: wmTx, ty: wmTy).maxX
    }

    let divX = wmMaxX + gapH
    let partnerX = divX + gapH
    let partnerW: CGFloat = 340.0
    let partnerH: CGFloat = 132.0
    let partnerY = lockupY + baseLockupCy - partnerH * 0.5

    let vbW = partnerX + partnerW + halfH
    let vbH = lockupY + baseLockupH + halfH * 0.9

    // Outlined vector labels (zero font dependency)
    let rulerLabel = layoutSmallLabel(font: pjsRegFont, text: "0.5H")
    let rSc: CGFloat = 0.044
    let partnerLabel = isZhGuide
        ? layoutSmallLabel(font: shRegFont, text: "合作方标识", trackingU: 20)
        : layoutSmallLabel(font: pjsRegFont, text: "Partner Mark", trackingU: 15)
    let pSc: CGFloat = 0.046

    func placeLabel(_ lbl: (subpaths: [Subpath], bbox: BBox), scale: CGFloat, cx: CGFloat, cy: CGFloat, fill: String) -> String {
        let tx = cx - lbl.bbox.cx * scale
        let ty = cy + lbl.bbox.cy * scale
        return "<path fill=\"\(fill)\" fill-rule=\"nonzero\" d=\"\(toSvgD(lbl.subpaths, scaleX: scale, scaleY: scale, tx: tx, ty: ty))\"/>"
    }

    // Clearspace tick bars (0.5H) left, between lockup & divider, between divider & partner, right
    let tickY = lockupY - 34.0
    let dimLine = """
        <g id="clearspace-rulers" stroke="\(ruleColor)" stroke-width="2" fill="none">
          <line x1="\(fmt3(padLeft))" y1="\(fmt3(tickY))" x2="\(fmt3(padLeft))" y2="\(fmt3(lockupY + 12))"/>
          <line x1="\(fmt3(wmMaxX))" y1="\(fmt3(tickY))" x2="\(fmt3(wmMaxX))" y2="\(fmt3(lockupY + 12))"/>
          <line x1="\(fmt3(divX))" y1="\(fmt3(tickY))" x2="\(fmt3(divX))" y2="\(fmt3(lockupY + 12))"/>
          <line x1="\(fmt3(partnerX))" y1="\(fmt3(tickY))" x2="\(fmt3(partnerX))" y2="\(fmt3(lockupY + 12))"/>
          <line x1="\(fmt3(wmMaxX))" y1="\(fmt3(tickY + 8))" x2="\(fmt3(divX))" y2="\(fmt3(tickY + 8))"/>
          <line x1="\(fmt3(divX))" y1="\(fmt3(tickY + 8))" x2="\(fmt3(partnerX))" y2="\(fmt3(tickY + 8))"/>
          <line x1="\(fmt3(0))" y1="\(fmt3(lockupY + baseLockupCy))" x2="\(fmt3(padLeft))" y2="\(fmt3(lockupY + baseLockupCy))"/>
          <line x1="\(fmt3(partnerX + partnerW))" y1="\(fmt3(lockupY + baseLockupCy))" x2="\(fmt3(vbW))" y2="\(fmt3(lockupY + baseLockupCy))"/>
        </g>
        <g id="clearspace-labels">
          \(placeLabel(rulerLabel, scale: rSc, cx: (wmMaxX + divX) * 0.5, cy: tickY - 22.0, fill: ruleColor))
          \(placeLabel(rulerLabel, scale: rSc, cx: (divX + partnerX) * 0.5, cy: tickY - 22.0, fill: ruleColor))
          \(placeLabel(rulerLabel, scale: rSc, cx: padLeft * 0.5, cy: lockupY + baseLockupCy - 26.0, fill: ruleColor))
          \(placeLabel(rulerLabel, scale: rSc, cx: partnerX + partnerW + halfH * 0.5, cy: lockupY + baseLockupCy - 26.0, fill: ruleColor))
        </g>
    """

    let body = """
      <g id="cobranding-guide">
        <rect x="\(fmt3(padLeft))" y="\(fmt3(lockupY))" width="\(fmt3(partnerX + partnerW - padLeft))" height="\(fmt3(baseLockupH))" rx="18" fill="none" stroke="\(mutedStroke)" stroke-width="2" stroke-dasharray="10 8"/>
    \(dimLine)
    \(renderMarkGroup(tx: padLeft, ty: lockupY, color: variant.ink))
        <path id="wordmark-mother" fill-rule="nonzero" fill="\(variant.ink)" d="\(toSvgD(wmSP, scaleX: wmScale, scaleY: wmScale, tx: wmTx, ty: wmTy))"/>
        <line id="cobrand-divider" x1="\(fmt3(divX))" y1="\(fmt3(lockupY + 34))" x2="\(fmt3(divX))" y2="\(fmt3(lockupY + baseLockupH - 34))" stroke="\(dividerColor)" stroke-width="3"/>
        <g id="partner-placeholder">
          <rect x="\(fmt3(partnerX))" y="\(fmt3(partnerY))" width="\(fmt3(partnerW))" height="\(fmt3(partnerH))" rx="20" fill="\(partnerFill)" stroke="\(mutedStroke)" stroke-width="2" stroke-dasharray="8 6"/>
          \(placeLabel(partnerLabel, scale: pSc, cx: partnerX + partnerW * 0.5, cy: partnerY + partnerH * 0.5, fill: variant.suffix))
        </g>
      </g>
    """
    let title = isZhGuide
        ? "MiYoo Chinese Co-branding Spacing Guide (联名并置标尺) — \(variant.label)"
        : "MiYoo English Co-branding Spacing Guide — \(variant.label)"
    return (renderSvgDoc(width: vbW, height: vbH, title: title, body: body, generatorTag: "v2.1"), vbW, vbH)
}

for (lang, isZhGuide) in [("zh", true), ("en", false)] {
    for v in VARIANTS.prefix(2) { // plum & reverse
        let res = renderCobrandingGuide(localeKey: lang, isZhGuide: isZhGuide, variant: v)
        if v.key == "plum" {
            aspectSummary.append(("cobranding-lockup-guide-\(lang)", "\(fmt3(res.w)) / \(fmt3(res.h))"))
        }
        saveLogo(dir: outEndorse, filename: "cobranding-lockup-guide-\(lang)-\(v.key).svg", svg: res.svg)
    }
}

// MARK: - 4) Generate brandKineticPayload.ts (100% same-source v2.0 vectors!)

func jsStr(_ s: String) -> String { "'\(s)'" }
func jsPt(_ p: CGPoint) -> String { "[\(fmt(p.x)), \(fmt(p.y))]" }

// Canonical unchanged graphic-mark tone-slash morph points (48 samples each)
func sampleSlashContour(outRoot _: String) -> (pts: [CGPoint], circlePts: [CGPoint], center: CGPoint) {
    let pts: [CGPoint] = [
        CGPoint(x: 199.23, y: 8.05),
        CGPoint(x: 201.67, y: 10.33),
        CGPoint(x: 203.94, y: 12.77),
        CGPoint(x: 203.24, y: 15.66),
        CGPoint(x: 200.95, y: 18.09),
        CGPoint(x: 198.63, y: 20.49),
        CGPoint(x: 196.29, y: 22.88),
        CGPoint(x: 193.95, y: 25.26),
        CGPoint(x: 191.6, y: 27.64),
        CGPoint(x: 189.25, y: 30.01),
        CGPoint(x: 186.89, y: 32.38),
        CGPoint(x: 184.53, y: 34.74),
        CGPoint(x: 182.16, y: 37.1),
        CGPoint(x: 179.79, y: 39.44),
        CGPoint(x: 177.39, y: 41.77),
        CGPoint(x: 174.98, y: 44.08),
        CGPoint(x: 172.54, y: 46.37),
        CGPoint(x: 170.09, y: 48.64),
        CGPoint(x: 167.67, y: 50.93),
        CGPoint(x: 165.27, y: 53.26),
        CGPoint(x: 162.84, y: 55.56),
        CGPoint(x: 160.05, y: 57.22),
        CGPoint(x: 157.0, y: 56.23),
        CGPoint(x: 154.53, y: 53.97),
        CGPoint(x: 152.12, y: 51.66),
        CGPoint(x: 149.73, y: 49.33),
        CGPoint(x: 147.46, y: 46.88),
        CGPoint(x: 148.55, y: 44.1),
        CGPoint(x: 150.84, y: 41.68),
        CGPoint(x: 153.18, y: 39.29),
        CGPoint(x: 155.53, y: 36.91),
        CGPoint(x: 157.88, y: 34.54),
        CGPoint(x: 160.23, y: 32.16),
        CGPoint(x: 162.58, y: 29.8),
        CGPoint(x: 164.94, y: 27.43),
        CGPoint(x: 167.31, y: 25.08),
        CGPoint(x: 169.68, y: 22.73),
        CGPoint(x: 172.06, y: 20.38),
        CGPoint(x: 174.45, y: 18.05),
        CGPoint(x: 176.85, y: 15.72),
        CGPoint(x: 179.24, y: 13.39),
        CGPoint(x: 181.64, y: 11.07),
        CGPoint(x: 184.05, y: 8.75),
        CGPoint(x: 186.45, y: 6.43),
        CGPoint(x: 188.88, y: 4.14),
        CGPoint(x: 191.48, y: 2.06),
        CGPoint(x: 194.35, y: 3.49),
        CGPoint(x: 196.79, y: 5.76)
    ]
    let circlePts: [CGPoint] = [
        CGPoint(x: 188.93, y: 16.79),
        CGPoint(x: 190.53, y: 18.61),
        CGPoint(x: 191.87, y: 20.62),
        CGPoint(x: 192.94, y: 22.79),
        CGPoint(x: 193.72, y: 25.08),
        CGPoint(x: 194.19, y: 27.46),
        CGPoint(x: 194.35, y: 29.87),
        CGPoint(x: 194.19, y: 32.28),
        CGPoint(x: 193.72, y: 34.66),
        CGPoint(x: 192.94, y: 36.95),
        CGPoint(x: 191.87, y: 39.12),
        CGPoint(x: 190.53, y: 41.13),
        CGPoint(x: 188.93, y: 42.95),
        CGPoint(x: 187.11, y: 44.55),
        CGPoint(x: 185.1, y: 45.89),
        CGPoint(x: 182.93, y: 46.96),
        CGPoint(x: 180.64, y: 47.74),
        CGPoint(x: 178.26, y: 48.21),
        CGPoint(x: 175.85, y: 48.37),
        CGPoint(x: 173.44, y: 48.21),
        CGPoint(x: 171.06, y: 47.74),
        CGPoint(x: 168.77, y: 46.96),
        CGPoint(x: 166.6, y: 45.89),
        CGPoint(x: 164.59, y: 44.55),
        CGPoint(x: 162.77, y: 42.95),
        CGPoint(x: 161.17, y: 41.13),
        CGPoint(x: 159.83, y: 39.12),
        CGPoint(x: 158.76, y: 36.95),
        CGPoint(x: 157.98, y: 34.66),
        CGPoint(x: 157.51, y: 32.28),
        CGPoint(x: 157.35, y: 29.87),
        CGPoint(x: 157.51, y: 27.46),
        CGPoint(x: 157.98, y: 25.08),
        CGPoint(x: 158.76, y: 22.79),
        CGPoint(x: 159.83, y: 20.62),
        CGPoint(x: 161.17, y: 18.61),
        CGPoint(x: 162.77, y: 16.79),
        CGPoint(x: 164.59, y: 15.19),
        CGPoint(x: 166.6, y: 13.85),
        CGPoint(x: 168.77, y: 12.78),
        CGPoint(x: 171.06, y: 12.0),
        CGPoint(x: 173.44, y: 11.53),
        CGPoint(x: 175.85, y: 11.37),
        CGPoint(x: 178.26, y: 11.53),
        CGPoint(x: 180.64, y: 12.0),
        CGPoint(x: 182.93, y: 12.78),
        CGPoint(x: 185.1, y: 13.85),
        CGPoint(x: 187.11, y: 15.19)
    ]
    return (pts, circlePts, CGPoint(x: 175.7, y: 29.62))
}

let slashMorph = sampleSlashContour(outRoot: cfg.outRoot)
let vpLeftCenter = CGPoint(x: 83.06, y: 156.29)
let vpRightCenter = CGPoint(x: 164.71, y: 129.35)

// Extract individual subpaths of canonical mark capsule / viewports (unchanged!)
let markParts = canonicalMark.capsuleD.components(separatedBy: "M").filter { !$0.trimmingCharacters(in: .whitespaces).isEmpty }.map { "M" + $0.trimmingCharacters(in: .whitespaces) }
let capsuleOuter = markParts[0]
let vpLeft = markParts[1]
let vpRight = markParts[2]

// Chinese kinetic vectors (exact same coordinate system as static lockup-zh-*!)
let zhRootComp = layoutChineseComposite(mother: "米由", suffix: nil)
let zhTx = zhMarkLeftX - zhRootComp.motherBB.minX * zhHorizScale
let zhTy = baseLockupCy + zhRootComp.motherBB.cy * zhHorizScale
let zhRootAllBB = svgBBoxOf(zhRootComp.mother.flatMap(\.subpaths), scaleX: zhHorizScale, scaleY: zhHorizScale, tx: zhTx, ty: zhTy)

func zhCharDAndCenter(_ glyph: PlacedGlyph) -> (d: String, center: CGPoint) {
    let d = toSvgD(glyph.subpaths, scaleX: zhHorizScale, scaleY: zhHorizScale, tx: zhTx, ty: zhTy)
    let bb = svgBBoxOf(glyph.subpaths, scaleX: zhHorizScale, scaleY: zhHorizScale, tx: zhTx, ty: zhTy)
    return (d, CGPoint(x: bb.cx, y: bb.cy))
}

let zhSysComp = layoutChineseComposite(mother: "米由", suffix: "设计系统")
let zhDesComp = layoutChineseComposite(mother: "米由", suffix: "设计")
let zhAlbComp = layoutChineseComposite(mother: "米由", suffix: "相册")
let zhMemComp = layoutChineseComposite(mother: "米由", suffix: "妙记")
let zhTolComp = layoutChineseComposite(mother: "米由", suffix: "工具箱")

let zhC1 = zhCharDAndCenter(zhRootComp.mother[0])
let zhC2 = zhCharDAndCenter(zhRootComp.mother[1])
let zhA0 = zhCharDAndCenter(zhDesComp.suffix[0]) // 设
let zhA1 = zhCharDAndCenter(zhAlbComp.suffix[0]) // 相
let zhA2 = zhCharDAndCenter(zhMemComp.suffix[0]) // 妙
let zhA3 = zhCharDAndCenter(zhTolComp.suffix[0]) // 工
let zhB0 = zhCharDAndCenter(zhDesComp.suffix[1]) // 计
let zhB1 = zhCharDAndCenter(zhAlbComp.suffix[1]) // 册
let zhB2 = zhCharDAndCenter(zhMemComp.suffix[1]) // 记
let zhB3 = zhCharDAndCenter(zhTolComp.suffix[1]) // 具
let zhS1 = zhCharDAndCenter(zhSysComp.suffix[2]) // 系
let zhS2 = zhCharDAndCenter(zhSysComp.suffix[3]) // 统
let zhBox = zhCharDAndCenter(zhTolComp.suffix[2]) // 箱

func zhMaxX(_ comp: (mother: [PlacedGlyph], suffix: [PlacedGlyph], motherBB: BBox, totalBB: BBox)) -> CGFloat {
    svgBBoxOf((comp.mother + comp.suffix).flatMap(\.subpaths), scaleX: zhHorizScale, scaleY: zhHorizScale, tx: zhTx, ty: zhTy).maxX
}
let zhShortMaxX = zhRootAllBB.maxX
let zh4MaxX = max(zhMaxX(zhDesComp), max(zhMaxX(zhAlbComp), zhMaxX(zhMemComp)))
let zhSysMaxX = zhMaxX(zhSysComp)
let zhToolMaxX = zhMaxX(zhTolComp)

// English kinetic vectors (exact same coordinate system as static lockup-en-*!)
let enKineticScale = enSuffixScale // 0.19106 matches all suffixed lockups harmoniously
let enCapCenterFont: CGFloat = 372.5
let enRootComp = layoutEnglishComposite(mother: "MiYoo", suffix: nil, accentCharIndex: nil)
let enTx = enMarkLeftX - enRootComp.motherBB.minX * enKineticScale
let enTy = baseLockupCy + enCapCenterFont * enKineticScale
let enRootBB = svgBBoxOf(enRootComp.mother.flatMap(\.subpaths), scaleX: enKineticScale, scaleY: enKineticScale, tx: enTx, ty: enTy)

let enLettersD = enRootComp.mother.map { toSvgD($0.subpaths, scaleX: enKineticScale, scaleY: enKineticScale, tx: enTx, ty: enTy) }
let enLettersC = enRootComp.mother.map { g -> CGPoint in
    let bb = svgBBoxOf(g.subpaths, scaleX: enKineticScale, scaleY: enKineticScale, tx: enTx, ty: enTy)
    return CGPoint(x: bb.cx, y: bb.cy)
}

func enSuffixSlot(_ suffix: String) -> (d: String, center: CGPoint, maxX: CGFloat) {
    let comp = layoutEnglishComposite(mother: "MiYoo", suffix: suffix, accentCharIndex: nil)
    let sp = comp.suffix.flatMap(\.subpaths)
    let bb = svgBBoxOf(sp, scaleX: enKineticScale, scaleY: enKineticScale, tx: enTx, ty: enTy)
    return (toSvgD(sp, scaleX: enKineticScale, scaleY: enKineticScale, tx: enTx, ty: enTy), CGPoint(x: bb.cx, y: bb.cy), bb.maxX)
}

let enDS = enSuffixSlot("Design System")
let enCv = enSuffixSlot("Canvas")
let enAl = enSuffixSlot("Album")
let enMm = enSuffixSlot("Memo")
let enTH = enSuffixSlot("ToolHub")

// Also compute enHomeSlot (MiYoo Design) just for interface completeness
let enHome = enSuffixSlot("Design")

let payloadTS = """
// Copyright (c) Meta Platforms, Inc. and affiliates.

// Copyright (c) MiYoo.
// Auto-generated by scripts/generate-brand-wordmarks.swift (v2.1).
// Typography: Source Han Sans CN (~560 mother / Regular 400 suffix) × Plus Jakarta Sans Bold 700 / Regular 400.

export interface BrandKineticPayload {
  readonly capsuleOuter: string;
  readonly vpLeft: string;
  readonly vpRight: string;
  readonly vplCenter: readonly [number, number];
  readonly vprCenter: readonly [number, number];
  readonly toneSlash: string;
  readonly slashPts: ReadonlyArray<readonly [number, number]>;
  readonly slashCirclePts: ReadonlyArray<readonly [number, number]>;
  readonly slashCenter: readonly [number, number];
  readonly zhChar1: string;
  readonly zhChar2: string;
  readonly zhChar1Center: readonly [number, number];
  readonly zhChar2Center: readonly [number, number];
  readonly zhRootCenter: readonly [number, number];
  readonly zhRootMaxX: number;
  readonly zhRootSize: readonly [number, number];
  readonly zh4MaxX: number;
  readonly zhSuffixStartX: number;
  readonly zhColA: readonly [string, string, string, string];
  readonly zhColB: readonly [string, string, string, string];
  readonly zhColACenters: ReadonlyArray<readonly [number, number]>;
  readonly zhColBCenters: ReadonlyArray<readonly [number, number]>;
  readonly enRootLetters: readonly [string, string, string, string, string];
  readonly enRootCenters: ReadonlyArray<readonly [number, number]>;
  readonly enRootCenter: readonly [number, number];
  readonly enRootMaxX: number;
  readonly enRootSize: readonly [number, number];
  readonly enSuffixStartX: number;
  readonly enBrandSlots: readonly [string, string, string];
  readonly enBrandCenters: ReadonlyArray<readonly [number, number]>;
  readonly enBrandMaxX: readonly [number, number, number];
  readonly zhSysChar1: string;
  readonly zhSysChar2: string;
  readonly zhSysChar1Center: readonly [number, number];
  readonly zhSysChar2Center: readonly [number, number];
  readonly zhSysMaxX: number;
  readonly enHomeSlot: string;
  readonly enHomeCenter: readonly [number, number];
  readonly enHomeMaxX: number;
  readonly enDesignSystem: string;
  readonly enDesignSystemCenter: readonly [number, number];
  readonly enDesignSystemMaxX: number;
  readonly zhToolBox: string;
  readonly zhToolBoxCenter: readonly [number, number];
  readonly zhToolMaxX: number;
  readonly enToolHub: string;
  readonly enToolHubCenter: readonly [number, number];
  readonly enToolHubMaxX: number;
}

export const BRAND_KINETIC_DATA: BrandKineticPayload = {
  capsuleOuter: \(jsStr(capsuleOuter)),
  vpLeft: \(jsStr(vpLeft)),
  vpRight: \(jsStr(vpRight)),
  vplCenter: \(jsPt(vpLeftCenter)),
  vprCenter: \(jsPt(vpRightCenter)),
  toneSlash: \(jsStr(canonicalMark.slashD)),
  slashPts: [
\(slashMorph.pts.map { "    \(jsPt($0))," }.joined(separator: "\n"))
  ],
  slashCirclePts: [
\(slashMorph.circlePts.map { "    \(jsPt($0))," }.joined(separator: "\n"))
  ],
  slashCenter: \(jsPt(slashMorph.center)),
  zhChar1: \(jsStr(zhC1.d)),
  zhChar2: \(jsStr(zhC2.d)),
  zhChar1Center: \(jsPt(zhC1.center)),
  zhChar2Center: \(jsPt(zhC2.center)),
  zhRootCenter: \(jsPt(CGPoint(x: zhRootAllBB.cx, y: zhRootAllBB.cy))),
  zhRootMaxX: \(fmt(zhShortMaxX)),
  zhRootSize: [\(fmt(zhRootAllBB.width)), \(fmt(zhRootAllBB.height))],
  zh4MaxX: \(fmt(zh4MaxX)),
  zhSuffixStartX: \(fmt(svgBBoxOf(zhDesComp.suffix[0].subpaths, scaleX: zhHorizScale, scaleY: zhHorizScale, tx: zhTx, ty: zhTy).minX)),
  zhColA: [
    \(jsStr(zhA0.d)),
    \(jsStr(zhA1.d)),
    \(jsStr(zhA2.d)),
    \(jsStr(zhA3.d)),
  ],
  zhColB: [
    \(jsStr(zhB0.d)),
    \(jsStr(zhB1.d)),
    \(jsStr(zhB2.d)),
    \(jsStr(zhB3.d)),
  ],
  zhColACenters: [\(jsPt(zhA0.center)), \(jsPt(zhA1.center)), \(jsPt(zhA2.center)), \(jsPt(zhA3.center))],
  zhColBCenters: [\(jsPt(zhB0.center)), \(jsPt(zhB1.center)), \(jsPt(zhB2.center)), \(jsPt(zhB3.center))],
  enRootLetters: [
\(enLettersD.map { "    \(jsStr($0))," }.joined(separator: "\n"))
  ],
  enRootCenters: [\(enLettersC.map(jsPt).joined(separator: ", "))],
  enRootCenter: \(jsPt(CGPoint(x: enRootBB.cx, y: enRootBB.cy))),
  enRootMaxX: \(fmt(enRootBB.maxX)),
  enRootSize: [\(fmt(enRootBB.width)), \(fmt(enRootBB.height))],
  enSuffixStartX: \(fmt(svgBBoxOf(layoutEnglishComposite(mother: "MiYoo", suffix: "Design System").suffix.flatMap(\.subpaths), scaleX: enKineticScale, scaleY: enKineticScale, tx: enTx, ty: enTy).minX)),
  enBrandSlots: [
    \(jsStr(enCv.d)),
    \(jsStr(enAl.d)),
    \(jsStr(enMm.d)),
  ],
  enBrandCenters: [\(jsPt(enCv.center)), \(jsPt(enAl.center)), \(jsPt(enMm.center))],
  enBrandMaxX: [\(fmt(enCv.maxX)), \(fmt(enAl.maxX)), \(fmt(enMm.maxX))],
  zhSysChar1: \(jsStr(zhS1.d)),
  zhSysChar2: \(jsStr(zhS2.d)),
  zhSysChar1Center: \(jsPt(zhS1.center)),
  zhSysChar2Center: \(jsPt(zhS2.center)),
  zhSysMaxX: \(fmt(zhSysMaxX)),
  enHomeSlot: \(jsStr(enHome.d)),
  enHomeCenter: \(jsPt(enHome.center)),
  enHomeMaxX: \(fmt(enHome.maxX)),
  enDesignSystem: \(jsStr(enDS.d)),
  enDesignSystemCenter: \(jsPt(enDS.center)),
  enDesignSystemMaxX: \(fmt(enDS.maxX)),
  zhToolBox: \(jsStr(zhBox.d)),
  zhToolBoxCenter: \(jsPt(zhBox.center)),
  zhToolMaxX: \(fmt(zhToolMaxX)),
  enToolHub: \(jsStr(enTH.d)),
  enToolHubCenter: \(jsPt(enTH.center)),
  enToolHubMaxX: \(fmt(enTH.maxX)),
};
"""

writeFile("\(cfg.outRoot)/apps/miyoox-home/src/components/brandKineticPayload.ts", payloadTS)

print("✓ Generated v2.1 wordmarks, lockups, runtime SVGs, masks & brandKineticPayload.ts")
print(String(format: "  miBottomY (mother): %.3fu, miTopY: %.3fu", miMotherBB.minY, miMotherBB.maxY))
print("  Aspect ratios:")
for (k, ar) in aspectSummary {
    print("    \(k): \(ar)")
}
