const { PI, sin, cos, hypot } = Math
const tau = 2 * PI

// A ring of ellipses. Each section twists around the ring and follows a
// standing wave perpendicular to it. A half-turn also closes a section.
export const forms = [
  { name: 'Toroidal flow', twist: 1, wave: .52, phase: -.19, offset: .74, tilt: 1.14, width: .86, depth: .44, roll: -.42 },
  { name: 'Harmonic fold', twist: 1.5, wave: .24, phase: .68, offset: .3, tilt: .8, width: .92, depth: .36, roll: -.44 },
  { name: 'Half twist', twist: .5, wave: .44, phase: .77, offset: .25, tilt: 1.04, width: .91, depth: .43, roll: -.43 },
]

const count = 164
const rings = Array.from({ length: count }, (_, i) => {
  const angle = tau * i / count
  const warmth = (.5 + .5 * sin(angle + .55)) ** 2
  return {
    angle, c: cos(angle), s: sin(angle),
    light: `rgba(${31 + 126 * warmth},${29 + 45 * warmth},${24 + 14 * warmth},${.88 - .17 * warmth})`,
    dark: `rgba(${242 - 7 * warmth},${233 - 80 * warmth},${212 - 101 * warmth},.72)`,
  }
})

// Project the center and two axes of each ellipse, then fit the exact
// bounding box. Four cubic curves per ring keep the lines smooth at any DPR.
export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  const frames = new Float32Array(count * 6)
  const k = .5522847498
  return (params, time, yaw, pitch, dark) => {
    const { width, height } = canvas
    const t = time * tau / 26000
    const tilt = params.tilt + .085 * sin(t * 2) + pitch
    const turn = params.roll + .105 * sin(t) + yaw * .45
    const phase = params.phase + .29 * sin(t) + yaw
    const offset = params.offset + .28 * sin(2 * t) - yaw
    const ct = cos(tilt), st = sin(tilt), cr = cos(turn), sr = sin(turn)
    let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity

    for (let i = 0; i < count; i++) {
      const { angle, c, s } = rings[i]
      const a = params.twist * angle + phase
      const ca = cos(a), sa = sin(a)
      const height = params.wave * sin(2 * angle + offset)
      const rx = c * cr - s * ct * sr, ry = c * sr + s * ct * cr
      const zx = -st * sr, zy = st * cr
      const j = 6 * i
      const x = frames[j] = rx + zx * height
      const y = frames[j + 1] = ry + zy * height
      const ux = frames[j + 2] = (rx * ca + zx * sa) * params.width
      const uy = frames[j + 3] = (ry * ca + zy * sa) * params.width
      const vx = frames[j + 4] = (zx * ca - rx * sa) * params.depth
      const vy = frames[j + 5] = (zy * ca - ry * sa) * params.depth
      const dx = hypot(ux, vx), dy = hypot(uy, vy)
      left = Math.min(left, x - dx)
      right = Math.max(right, x + dx)
      top = Math.min(top, y - dy)
      bottom = Math.max(bottom, y + dy)
    }

    const scale = .97 * Math.min(width / (right - left), height / (bottom - top))
    ctx.clearRect(0, 0, width, height)
    ctx.save()
    ctx.translate((width - (left + right) * scale) / 2, (height - (top + bottom) * scale) / 2)
    ctx.scale(scale, scale)
    ctx.lineWidth = width / (535 * scale)
    for (let i = 0; i < count; i++) {
      const j = 6 * i
      const x = frames[j], y = frames[j + 1]
      const u = frames[j + 2], v = frames[j + 3]
      const a = frames[j + 4], b = frames[j + 5]
      ctx.strokeStyle = dark ? rings[i].dark : rings[i].light
      ctx.beginPath()
      ctx.moveTo(x + u, y + v)
      ctx.bezierCurveTo(x + u + k*a, y + v + k*b, x + a + k*u, y + b + k*v, x + a, y + b)
      ctx.bezierCurveTo(x + a - k*u, y + b - k*v, x - u + k*a, y - v + k*b, x - u, y - v)
      ctx.bezierCurveTo(x - u - k*a, y - v - k*b, x - a - k*u, y - b - k*v, x - a, y - b)
      ctx.bezierCurveTo(x - a + k*u, y - b + k*v, x + u - k*a, y + v - k*b, x + u, y + v)
      ctx.stroke()
    }
    ctx.restore()
  }
}
