// These normalized regions describe broad visible surfaces of the front-facing portrait.
// Hidden anatomy is deliberately absent. Depth values are illustrative scene units.
export const opticalCenterZ = 4
const smooth = (a: number, b: number, value: number) => {
  const t = Math.max(0, Math.min(1, (value - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

function capsule(x: number, y: number, ax: number, ay: number, bx: number, by: number, radius: number) {
  const dx = bx - ax, dy = by - ay
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)))
  return 1 - smooth(radius * .7, radius * 1.18, Math.hypot(x - ax - t * dx, y - ay - t * dy))
}

function ellipse(x: number, y: number, cx: number, cy: number, rx: number, ry: number, feather = .12) {
  return 1 - smooth(1 - feather, 1 + feather, Math.hypot((x - cx) / rx, (y - cy) / ry))
}

export function surface(u: number, y: number) {
  const x = u < .51 ? u : 1.02 - u
  const face = ellipse(u, y, .512, .34, .119, .137, .14)
  const head = ellipse(u, y, .501, .208, .202, .197, .12)
  const neck = ellipse(u, y, .512, .461, .084, .131, .16)
  const shoulders = ellipse(u, y, .51, .968, .464, .454, .11)
  const chest = Math.max(shoulders, ellipse(u, y, .511, .75, .226, .299, .12))
  const arms = capsule(x, y, .17, 1.02, .37, .827, .062)
  const palm = capsule(x, y, .367, .837, .409, .782, .047)
  const fingers = Math.max(
    capsule(x, y, .399, .766, .51, .627, .013),
    capsule(x, y, .411, .777, .51, .654, .012),
    capsule(x, y, .422, .776, .51, .721, .014),
    capsule(x, y, .401, .841, .509, .847, .019)
  )
  const hands = Math.max(arms, palm, fingers)
  const depth = Math.max(chest * .18, neck * .196, head * .265, face * .29)
  return { depth: depth + hands * .145, face, subject: Math.max(chest, neck, head, face, hands) }
}

export function projectedVertex(u: number, v: number) {
  const { depth, face, subject } = surface(u, 1 - v)
  const scale = (opticalCenterZ - depth) / opticalCenterZ
  return { x:(2 * u - 1) * scale, y:(2 * v - 1) * scale, z:depth, face, subject }
}

// Calibrated from the sign centroid (u=.51, image y=.75), through the collar to the full head.
// All poses are absolute. No integration, pointer input or clock enters the camera.
export function framing(progress: number) {
  const reveal = smooth(.07, .93, progress)
  const arc = Math.sin(Math.PI * progress) ** 2
  return {
    u: .51 - .008 * reveal,
    imageY: .755 - .26 * reveal,
    height: .333 + .647 * reveal,
    lateral: .036 * arc,
    distance: 3.98 + .02 * reveal
  }
}
