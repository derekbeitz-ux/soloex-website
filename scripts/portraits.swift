// Founder portrait pipeline: Vision subject mask + face landmarks, matched
// framing, edge colour decontamination, partial colour match, new backdrop.
// Usage: portraits <derek.jpg> <kristin.jpg> <outdir>
import Foundation
import Vision
import CoreImage
import CoreImage.CIFilterBuiltins

let ctx = CIContext(options: [.workingColorSpace: CGColorSpace(name: CGColorSpace.extendedLinearSRGB)!])
let srgb = CGColorSpace(name: CGColorSpace.sRGB)!

struct Subject {
  let name: String
  let image: CIImage      // source, origin bottom-left
  let mask: CIImage       // soft alpha, same extent
  let W: CGFloat, H: CGFloat
  // all y values below are measured from the TOP of the image
  let eyeX: CGFloat, eyeY: CGFloat, chinY: CGFloat, hairTopY: CGFloat, bottomY: CGFloat
  let face: CGRect        // CI coords (bottom-left origin)
}

func analyze(_ name: String, _ url: URL) throws -> Subject {
  guard let img = CIImage(contentsOf: url, options: [.applyOrientationProperty: true]) else { fatalError("load \(url)") }
  let handler = VNImageRequestHandler(ciImage: img)
  let fgReq = VNGenerateForegroundInstanceMaskRequest()
  let faceReq = VNDetectFaceLandmarksRequest()
  try handler.perform([fgReq, faceReq])
  guard let obs = fgReq.results?.first else { fatalError("no foreground in \(name)") }
  let pb = try obs.generateScaledMaskForImage(forInstances: obs.allInstances, from: handler)
  let mask = CIImage(cvPixelBuffer: pb)
  let W = img.extent.width, H = img.extent.height
  guard let face = (faceReq.results ?? []).max(by: { $0.boundingBox.width < $1.boundingBox.width }),
        let lm = face.landmarks else { fatalError("no face in \(name)") }
  let size = CGSize(width: W, height: H)
  func pts(_ r: VNFaceLandmarkRegion2D?) -> [CGPoint] { r?.pointsInImage(imageSize: size) ?? [] }
  let lp = pts(lm.leftPupil).first ?? pts(lm.leftEye).reduce(.zero) { CGPoint(x: $0.x + $1.x, y: $0.y + $1.y) }
  let rp = pts(lm.rightPupil).first ?? .zero
  let eyeX = (lp.x + rp.x) / 2
  let eyeY = H - (lp.y + rp.y) / 2
  let chinY = H - (pts(lm.faceContour).map { $0.y }.min() ?? 0)
  let fb = VNImageRectForNormalizedRect(face.boundingBox, Int(W), Int(H))

  // Top of hair and bottom of the subject from the mask (columns over the face).
  CVPixelBufferLockBaseAddress(pb, .readOnly)
  defer { CVPixelBufferUnlockBaseAddress(pb, .readOnly) }
  let mw = CVPixelBufferGetWidth(pb), mh = CVPixelBufferGetHeight(pb)
  let rb = CVPixelBufferGetBytesPerRow(pb)
  let base = CVPixelBufferGetBaseAddress(pb)!
  let fmt = CVPixelBufferGetPixelFormatType(pb)
  func val(_ x: Int, _ y: Int) -> Float {
    if fmt == kCVPixelFormatType_OneComponent32Float {
      return base.advanced(by: y * rb).assumingMemoryBound(to: Float.self)[x]
    } else {
      return Float(base.advanced(by: y * rb).assumingMemoryBound(to: UInt8.self)[x]) / 255
    }
  }
  let sx = CGFloat(mw) / W, sy = CGFloat(mh) / H
  let x0 = Int(fb.minX * sx), x1 = Int(fb.maxX * sx)
  var top = 0
  outer: for y in 0..<mh { for x in stride(from: x0, to: x1, by: 2) where val(x, y) > 0.5 { top = y; break outer } }
  var bottom = mh - 1
  outer2: for y in stride(from: mh - 1, through: 0, by: -1) { for x in stride(from: 0, to: mw, by: 3) where val(x, y) > 0.5 { bottom = y; break outer2 } }

  return Subject(name: name, image: img, mask: mask, W: W, H: H, eyeX: eyeX, eyeY: eyeY, chinY: chinY,
                 hairTopY: CGFloat(top) / sy, bottomY: CGFloat(bottom) / sy, face: fb)
}

// Mean and standard deviation per channel over a rect (working space).
func stats(_ img: CIImage, _ r: CGRect) -> (m: [CGFloat], s: [CGFloat]) {
  func avg(_ i: CIImage) -> [CGFloat] {
    let f = CIFilter.areaAverage(); f.inputImage = i; f.extent = r
    var px = [Float](repeating: 0, count: 4)
    ctx.render(f.outputImage!, toBitmap: &px, rowBytes: 16, bounds: CGRect(x: 0, y: 0, width: 1, height: 1), format: .RGBAf, colorSpace: nil)
    return px.map { CGFloat($0) }
  }
  let m = avg(img)
  let sq = CIFilter.multiplyCompositing(); sq.inputImage = img; sq.backgroundImage = img
  let m2 = avg(sq.outputImage!)
  return (Array(m[0..<3]), (0..<3).map { sqrt(max(0, m2[$0] - m[$0] * m[$0])) })
}

func colorMatrix(_ img: CIImage, gain: [CGFloat], bias: [CGFloat]) -> CIImage {
  let f = CIFilter.colorMatrix()
  f.inputImage = img
  f.rVector = CIVector(x: gain[0], y: 0, z: 0, w: 0)
  f.gVector = CIVector(x: 0, y: gain[1], z: 0, w: 0)
  f.bVector = CIVector(x: 0, y: 0, z: gain[2], w: 0)
  f.biasVector = CIVector(x: bias[0], y: bias[1], z: bias[2], w: 0)
  return f.outputImage!
}

/// Foreground colours with background bleed removed from soft edges:
/// normalized convolution of (src * a) / a pushes interior colours outward,
/// and is used wherever the mask is not fully opaque.
func decontaminate(_ src: CIImage, _ a: CIImage) -> CIImage {
  let ext = src.extent
  let aRGB = a.applyingFilter("CIColorMatrix", parameters: [
    "inputRVector": CIVector(x: 1, y: 0, z: 0, w: 0), "inputGVector": CIVector(x: 1, y: 0, z: 0, w: 0),
    "inputBVector": CIVector(x: 1, y: 0, z: 0, w: 0), "inputAVector": CIVector(x: 0, y: 0, z: 0, w: 0),
    "inputBiasVector": CIVector(x: 0, y: 0, z: 0, w: 1)])
  // Use only confidently-foreground pixels as colour sources.
  let core = aRGB.applyingFilter("CIColorClamp", parameters: [:])
    .applyingFilter("CIColorPolynomial", parameters: [
      "inputRedCoefficients": CIVector(x: 0, y: 0, z: 0, w: 1), "inputGreenCoefficients": CIVector(x: 0, y: 0, z: 0, w: 1),
      "inputBlueCoefficients": CIVector(x: 0, y: 0, z: 0, w: 1), "inputAlphaCoefficients": CIVector(x: 1, y: 0, z: 0, w: 0)])
  let pm = src.applyingFilter("CIMultiplyCompositing", parameters: ["inputBackgroundImage": core])
  let radius = max(6, ext.width / 120)
  let bNum = pm.clampedToExtent().applyingFilter("CIGaussianBlur", parameters: ["inputRadius": radius]).cropped(to: ext)
  let bDen = core.clampedToExtent().applyingFilter("CIGaussianBlur", parameters: ["inputRadius": radius]).cropped(to: ext)
    .applyingFilter("CIColorClamp", parameters: ["inputMinComponents": CIVector(x: 0.001, y: 0.001, z: 0.001, w: 1),
                                                 "inputMaxComponents": CIVector(x: 1, y: 1, z: 1, w: 1)])
  let est = bNum.applyingFilter("CIDivideBlendMode", parameters: ["inputBackgroundImage": bNum, "inputImage": bDen])
  // Blend: original where the mask is solid, estimate on the soft edge.
  let solid = core.applyingFilter("CIColorPolynomial", parameters: [
    "inputRedCoefficients": CIVector(x: -0.5, y: 0, z: 1.5, w: 0), "inputGreenCoefficients": CIVector(x: -0.5, y: 0, z: 1.5, w: 0),
    "inputBlueCoefficients": CIVector(x: -0.5, y: 0, z: 1.5, w: 0), "inputAlphaCoefficients": CIVector(x: 1, y: 0, z: 0, w: 0)])
    .applyingFilter("CIColorClamp", parameters: [:])
  return src.applyingFilter("CIBlendWithMask", parameters: ["inputBackgroundImage": est, "inputMaskImage": solid])
}

func backdrop(_ kind: String, _ w: CGFloat, _ h: CGFloat) -> CIImage {
  let r = CGRect(x: 0, y: 0, width: w, height: h)
  func c(_ hex: Int) -> CIColor {
    CIColor(red: CGFloat((hex >> 16) & 255) / 255, green: CGFloat((hex >> 8) & 255) / 255, blue: CGFloat(hex & 255) / 255, colorSpace: srgb)!
  }
  switch kind {
  case "light":
    // #E6EDF3 with a barely-there lift behind the head.
    let base = CIImage(color: c(0xE6EDF3)).cropped(to: r)
    let glow = CIFilter.radialGradient()
    glow.center = CGPoint(x: w / 2, y: h * 0.66); glow.radius0 = 0; glow.radius1 = Float(w * 0.75)
    glow.color0 = CIColor(red: 1, green: 1, blue: 1, alpha: 0.35, colorSpace: srgb)!
    glow.color1 = CIColor(red: 1, green: 1, blue: 1, alpha: 0, colorSpace: srgb)!
    return glow.outputImage!.cropped(to: r).composited(over: base)
  default: // "navy": deep navy at the bottom to brand blue at the top
    let g = CIFilter.linearGradient()
    g.point0 = CGPoint(x: 0, y: 0); g.point1 = CGPoint(x: w * 0.25, y: h)
    g.color0 = c(0x0A2A45); g.color1 = c(0x2E6FA8)
    let glow = CIFilter.radialGradient()
    glow.center = CGPoint(x: w / 2, y: h * 0.62); glow.radius0 = 0; glow.radius1 = Float(w * 0.7)
    glow.color0 = CIColor(red: 0.66, green: 0.83, blue: 0.98, alpha: 0.28, colorSpace: srgb)!
    glow.color1 = CIColor(red: 0.66, green: 0.83, blue: 0.98, alpha: 0, colorSpace: srgb)!
    return glow.outputImage!.cropped(to: r).composited(over: g.outputImage!.cropped(to: r))
  }
}

// ---------------------------------------------------------------------------
let args = CommandLine.arguments
let D = try analyze("derek", URL(fileURLWithPath: args[1]))
let K = try analyze("kristin", URL(fileURLWithPath: args[2]))
let out = URL(fileURLWithPath: args[3])
for s in [D, K] {
  print("\(s.name): \(Int(s.W))x\(Int(s.H)) eye=(\(Int(s.eyeX)),\(Int(s.eyeY))) chin=\(Int(s.chinY)) hairTop=\(Int(s.hairTopY)) bottom=\(Int(s.bottomY)) eyeChin=\(Int(s.chinY - s.eyeY)) head=\(Int(s.chinY - s.hairTopY))")
}

// Output frame: 4:5. Derek's photo is the limiting one (it ends at his chest),
// so his crop sets the framing: bottom edge just inside his photo, 12% of the
// frame above the top of his hair.
let OW: CGFloat = 720, OH: CGFloat = 900
let dBottom = min(D.bottomY, D.H) - 6
let dSpan = (dBottom - D.hairTopY) / 0.88
let sD = OH / dSpan
let eyeOut = (D.eyeY - (dBottom - dSpan)) * sD
// Head size: match the mean of two measures (eyes-to-chin and hair-to-chin),
// so neither face nor hair volume dominates.
let dFace = (D.chinY - D.eyeY) * sD, dHead = (D.chinY - D.hairTopY) * sD
let sK = sqrt((dFace / (K.chinY - K.eyeY)) * (dHead / (K.chinY - K.hairTopY)))
print(String(format: "frame: eyes at %.1f%% from top; scale derek %.3f kristin %.3f", eyeOut / OH * 100, sD, sK))

// Colour: measure each face (inner box), move both halfway to the shared mean.
func inner(_ r: CGRect) -> CGRect { r.insetBy(dx: r.width * 0.25, dy: r.height * 0.25) }
let sdS = stats(D.image, inner(D.face)), skS = stats(K.image, inner(K.face))
func matched(_ s: Subject, _ st: (m: [CGFloat], s: [CGFloat])) -> CIImage {
  let k: CGFloat = 0.5
  var g = [CGFloat](), b = [CGFloat]()
  for c in 0..<3 {
    let tm = (sdS.m[c] + skS.m[c]) / 2, ts = (sdS.s[c] + skS.s[c]) / 2
    let gain = 1 + k * (ts / max(st.s[c], 0.001) - 1)
    let mean = st.m[c] + k * (tm - st.m[c])
    g.append(gain); b.append(mean - gain * st.m[c])
  }
  print(s.name, "gain", g.map { String(format: "%.3f", $0) }, "bias", b.map { String(format: "%.3f", $0) })
  return colorMatrix(s.image, gain: g, bias: b)
}

func place(_ s: Subject, scale: CGFloat, img: CIImage, bg: String, path: String) {
  // Alpha: tighten the soft edge slightly to avoid a halo, keep hair wisps.
  let a = s.mask.applyingFilter("CIColorPolynomial", parameters: [
    "inputRedCoefficients": CIVector(x: -0.06, y: 1.12, z: 0, w: 0), "inputGreenCoefficients": CIVector(x: -0.06, y: 1.12, z: 0, w: 0),
    "inputBlueCoefficients": CIVector(x: -0.06, y: 1.12, z: 0, w: 0), "inputAlphaCoefficients": CIVector(x: 0, y: 0, z: 0, w: 1)])
    .applyingFilter("CIColorClamp", parameters: [:])
  let fg = decontaminate(img, a)
  // Source -> output transform: eyes centred horizontally at eyeOut from top.
  let tx = OW / 2 - s.eyeX * scale
  let tyTop = eyeOut - s.eyeY * scale           // top-origin offset
  let ty = OH - (s.H * scale + tyTop)           // CI bottom-origin offset
  let t = CGAffineTransform(scaleX: scale, y: scale).concatenating(CGAffineTransform(translationX: tx, y: ty))
  let fgT = fg.transformed(by: t, highQualityDownsample: true)
  let aT = a.transformed(by: t, highQualityDownsample: true)
  let frame = CGRect(x: 0, y: 0, width: OW, height: OH)
  let bgImg = backdrop(bg, OW, OH)
  let comp = fgT.applyingFilter("CIBlendWithMask", parameters: ["inputBackgroundImage": bgImg, "inputMaskImage": aT])
    .cropped(to: frame)
  try! ctx.writeJPEGRepresentation(of: comp, to: URL(fileURLWithPath: path), colorSpace: srgb,
                                   options: [CIImageRepresentationOption(rawValue: kCGImageDestinationLossyCompressionQuality as String): 0.92])
  // Report where things landed, for verification.
  let eyeTop = s.eyeY * scale + tyTop, chinTop = s.chinY * scale + tyTop, hairTop = s.hairTopY * scale + tyTop
  let srcBottom = s.H * scale + tyTop
  print(String(format: "  %@ -> eyes %.1f, hairTop %.1f, chin %.1f, source bottom %.1f (frame %d)", path.split(separator: "/").last!.description, eyeTop, hairTop, chinTop, srcBottom, Int(OH)))
}

let dImg = matched(D, sdS), kImg = matched(K, skS)
for bg in ["light", "navy"] {
  place(D, scale: sD, img: dImg, bg: bg, path: out.appendingPathComponent("derek-\(bg).jpg").path)
  place(K, scale: sK, img: kImg, bg: bg, path: out.appendingPathComponent("kristin-\(bg).jpg").path)
}
