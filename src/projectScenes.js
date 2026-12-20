// The camera looks down onto the scene. Y points down and Z points toward the viewer.
// Projecting three points also gives us the affine transform of a flat face in 3D.
function camera(yaw, pitch) {
  const u = Math.cos(yaw), v = Math.sin(yaw)
  const a = Math.cos(pitch), b = Math.sin(pitch)
  return (x, y, z) => [360 + u * x + v * z, 185 + a * y + b * (u * z - v * x)]
}

function plane(ctx, origin, right, down, draw) {
  const [x, y] = origin
  ctx.save()
  ctx.transform(right[0] - x, right[1] - y, down[0] - x, down[1] - y, x, y)
  draw()
  ctx.restore()
}

const hues = { rag: 232, analyst: 171, scheduler: 18, chat: 272, ppe: 40 }
const { PI, cos, sin } = Math
const turn = PI * 2
const clamp = t => Math.min(1, Math.max(0, t))
const wave = t => sin(PI * clamp(t)) ** 2

function brushes(ctx, hue) {
  const tint = (light, alpha = 1, shift = 0) => `hsla(${hue + shift}, 95%, ${light}%, ${alpha})`
  function gradient(fill, stops) {
    stops.forEach((stop, i) => fill.addColorStop(i / (stops.length - 1), stop))
    return fill
  }
  const linear = ([x, y], [u, v], ...stops) => gradient(ctx.createLinearGradient(x, y, u, v), stops)
  function line(points, ink, width = 1, fill = null) {
    ctx.beginPath()
    for (const [x, y] of points) ctx.lineTo(x, y)
    if (fill) {
      ctx.closePath()
      ctx.fillStyle = fill
      ctx.fill()
    }
    if (ink) {
      ctx.strokeStyle = ink
      ctx.lineWidth = width
      ctx.stroke()
    }
  }
  function dot([x, y], size, fill) {
    ctx.beginPath()
    ctx.arc(x, y, size, 0, turn)
    ctx.fillStyle = fill
    ctx.fill()
  }
  function halo([x, y], radius, alpha) {
    const fill = ctx.createRadialGradient(x, y, 0, x, y, radius)
    gradient(fill, [tint(78, alpha), tint(64, alpha * .24), tint(50, 0)])
    dot([x, y], radius, fill)
  }
  function spark(point, size = 2) {
    halo(point, size * 7, .84)
    dot(point, size, '#fff')
  }
  return { ctx, tint, linear, gradient, line, dot, halo, spark }
}

// Draw the fine grid and circuit traces once, independently of the moving geometry.
function backdrop(hue) {
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 555
  const ctx = canvas.getContext('2d')
  ctx.scale(1.5, 1.5)
  const { line, linear, tint, gradient, dot, spark } = brushes(ctx, hue)
  let seed = 712
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  ctx.fillStyle = `hsl(${hue}, 65%, 9%)`
  ctx.fillRect(0, 0, 720, 370)
  for (const [x, y, radius, shift] of [[340, 190, 355, 0], [20, -170, 520, 20], [660, 490, 380, -12]]) {
    ctx.fillStyle = gradient(ctx.createRadialGradient(x, y, 0, x, y, radius),
      [tint(58, .7, shift), tint(47, .25, shift), tint(40, 0, shift)])
    ctx.fillRect(0, 0, 720, 370)
  }
  for (let i = -9; i <= 9; i++) {
    const y = 39 * i
    line([[0, y], [720, y + 360]], tint(85, .12), .75)
    line([[0, y + 360], [720, y]], tint(85, .12), .75)
    for (let j = -9; j <= 9; j++) dot([360 + y - j * 39, 180 + (y + j * 39) / 2], 1, tint(92, .4))
  }
  for (let i = 0; i < 2200; i++) {
    dot([720 * random(), 370 * random()], .3 + random() ** 5, tint(94, .1 + random() ** 4 * .55))
  }
  for (let i = 0; i < 4; i++) {
    const offset = i * 18
    for (const s of [1, -1]) {
      const start = [360 + s * 370, 185 + s * (55 - offset)]
      const end = [360 + s * (200 + i * 10), 185 + s * (85 - offset)]
      line([start, [360 + s * 255, 185 + s * (112 - offset)], end],
        linear(start, end, tint(70, .07), tint(79, .87)), 1.15)
      spark(end, 1.4)
    }
  }
  return canvas
}

function documents({ ctx, tint, linear, spark }, t, yaw, tilt) {
  const project = camera(-.78 + yaw + .34 * sin(turn * t), .51 + tilt * .75 + .045 * wave(t))
  for (let layer = 3; layer >= 0; layer--) {
    const spread = wave((t - layer * .055) / .8)
    const y = (layer - 1.5) * (43 + 12 * spread) - 8 * spread
    const x = (layer - 1.5) * spread * 12
    const point = (u, v) => project(x + u, y, v)
    plane(ctx, point(0, 0), point(1, 0), point(0, 1), () => {
      function sheet(offset, fill, stroke) {
        ctx.beginPath()
        ctx.roundRect(-104 + offset, -131 + offset, 208, 262, 13)
        ctx.fillStyle = fill
        ctx.fill()
        ctx.strokeStyle = stroke
        ctx.lineWidth = 1.8
        ctx.stroke()
      }
      sheet(7, linear([-100, 130], [108, -110], tint(53), tint(78), tint(58)), tint(79))
      sheet(0, linear([-100, 110], [104, -127], tint(53, .95), tint(45, .88), tint(70, .96, 17), tint(85)), tint(94))
      ctx.strokeStyle = tint(96, .48)
      ctx.strokeRect(-96, -123, 192, 246)
      if (layer !== 0) return
      ctx.fillStyle = 'white'
      ctx.fillRect(-76, -99, 69, 11)
      for (let k = 0; k < 4; k++) ctx.fillRect(36 + k * 11, -87 - 7 * k, 7, 8 + 7 * k)
      const widths = [150, 128, 141, 91, 118, 149, 133, 152, 119, 84]
      widths.forEach((width, i) => {
        const row = -62 + 16 * i + (i > 4 ? 11 : 0)
        const highlight = i === 2 || i === 3
        if (highlight) {
          ctx.fillStyle = tint(98, .3 + .55 * wave(t))
          ctx.fillRect(-81, row - 4, width + 10, 13)
        }
        ctx.fillStyle = highlight ? 'white' : tint(94, .86)
        ctx.fillRect(-76, row, width, 5)
      })
    })
    spark(point(94, 131))
  }
}

// The chart columns and the scheduler nodes share a translucent rectangular solid.
function block({ line, linear, tint, spark }, project, x, y, z, radius, height) {
  const face = level => [[-1, 1], [1, 1], [1, -1], [-1, -1]]
    .map(([u, v]) => project(x + radius * u, level, z + radius * v))
  const top = face(y - height), base = face(y)
  line([top[0], top[1], base[1], base[0]], tint(82), 1.25,
    linear(top[0], base[1], tint(83, .95), tint(53, .78), tint(47, .45)))
  line([top[1], top[2], base[2], base[1]], tint(78), 1.25,
    linear(top[1], base[2], tint(40, .9, 7), tint(34, .75), tint(60, .55)))
  line(top, tint(99), 1.6, linear(top[0], top[2], tint(95), tint(76), tint(66)))
  line([top[1], base[1]], tint(95), 1.5)
  spark(top[0], 1.8)
}

function chart(art, t, yaw, tilt) {
  const { ctx, line, tint, dot, spark } = art
  const project = camera(-.44 + yaw * .6 + .13 * sin(turn * t), .4 + tilt * .48)
  const tips = []
  ctx.setLineDash([3, 5])
  for (let k = 0; k < 7; k++) {
    line([project(-136, 78 - k * 25, 144), project(-73, 78 - k * 25, 207),
      project(134, 78 - k * 25, -207)], tint(87, .43), 1)
  }
  ctx.setLineDash([])
  const heights = [45, 88, 62, 109, 105, 149]
  for (let j = 5; j >= 0; j--) {
    const x = (j - 2.5) * 33
    const z = -2 * x
    const pulse = wave((t - .07 * j) / .62)
    const height = heights[j] * (1 - .65 * pulse) + 14 * sin(PI * pulse)
    const base = 75
    block(art, project, x, base, z, 18, height)
    tips.unshift(project(x, base - height - 24, z))
    for (let k = -15; k < 18; k += 4) {
      line([project(x + k, base, z + 18), project(x + k, base - height, z + 18)], tint(88, .38), .75)
    }
  }
  line(tips, '#d9fff7', 2)
  tips.forEach((point, i) => {
    dot(point, 5, 'white')
    dot(point, 3.5, tint(44))
    spark(point, 1.5 + wave((t - .13 * i) / .34) * 4)
  })
}

function scheduler(art, t, yaw, tilt) {
  const { ctx, line, tint, spark } = art
  const project = camera(-.78 + yaw * .46 + .13 * sin(turn * t), .49 + tilt * .55)
  const workers = Array.from({ length: 6 }, (_, i) => {
    const angle = i * turn / 6 - PI / 4
    const x = cos(angle) * 217, z = sin(angle) * 217
    return { x, z, i, depth: project(x, 0, z)[1] }
  }).sort((a, b) => a.depth - b.depth)
  for (const { x, z, i } of workers) {
    const phase = clamp((t - .07 * i) / .54)
    for (const offset of [-5, 0, 5]) {
      line([project(0, 47, offset), project(x, 47, z + offset)], tint(85, .8), 1.2)
    }
    spark(project(x * phase, 47, z * phase), wave(phase) * 6)
  }
  function worker({ x, z, i }) {
    const lift = wave((t - .4 - .06 * i) / .3)
    block(art, project, x, 44 - lift * 25, z, 28, 48)
    for (let k = 0; k < 3; k++) {
      const y = 7 + 10 * k - lift * 25
      line([project(x - 20, y, z + 28), project(x - 10, y, z + 28)], '#fff', 2)
    }
  }
  workers.filter(node => node.depth < 185).forEach(worker)
  for (let i = 0; i < 3; i++) {
    block(art, project, 0, 38 - (38 + wave(t) * 11) * i, 0, 58, i === 2 ? 34 : 22)
  }
  const chip = (x, z) => project(x, -72 - wave(t) * 22, z)
  plane(ctx, chip(0, 0), chip(1, 0), chip(0, 1), () => {
    ctx.strokeStyle = 'white'
    ctx.lineWidth = 2
    ctx.strokeRect(-24, -24, 48, 48)
    ctx.fillStyle = tint(98, .9)
    ctx.fillRect(-17, -17, 34, 34)
    for (let k = -15; k <= 15; k += 5) {
      for (const s of [-1, 1]) {
        line([[k, 26 * s], [k, 34 * s]], 'white', 2)
        line([[26 * s, k], [34 * s, k]], 'white', 2)
      }
    }
  })
  workers.filter(node => node.depth >= 185).forEach(worker)
}

function chat({ ctx, tint, linear, dot, halo }, t, yaw, tilt) {
  const bubble = new Path2D('M-92 -63 H92 Q118 -63 118 -37 V30 Q118 56 92 56 H-39 L-87 89 L-84 56 H-92 Q-118 56 -118 30 V-37 Q-118 -63 -92 -63Z')
  const project = camera(.59 + yaw * .85 + .18 * sin(turn * t), .46 + tilt)
  for (const side of [-1, 1]) {
    const lift = wave((t - (side > 0 ? .3 : 0)) / .7)
    const point = (x, y, z) => project((55 + lift * 19 - x) * side, y + 51 * side - 19 * lift, 40 * side + z)
    halo(point(0, 0, 0), 156, .45)
    for (let z = -18; z <= 0; z += 3) {
      plane(ctx, point(0, 0, z), point(1, 0, z), point(0, 1, z), () => {
        ctx.fillStyle = z === 0
          ? linear([-105, -64], [103, 59], tint(88), tint(56), tint(71, 1, 22))
          : linear([0, -65], [0, 56], tint(74), tint(41), tint(69))
        ctx.fill(bubble)
        ctx.lineWidth = z === 0 ? 2 : 1.2
        ctx.strokeStyle = tint(z === 0 ? 95 : 76)
        ctx.stroke(bubble)
        if (z !== 0) return
        ctx.fillStyle = tint(97)
        if (side < 0) {
          for (let i = 0; i < 3; i++) ctx.fillRect(-75, -28 + i * 21, [152, 126, 95][i], 7)
        } else {
          for (let i = 0; i < 3; i++) {
            const bounce = wave((t - (2 - i) * .12 - .18) / .38)
            dot([(i - 1) * 48, -2 - 16 * bounce], 11 + bounce * 2, tint(98))
          }
        }
      })
    }
  }
}

function helmet({ ctx, tint, linear, line, halo, spark }, t, yaw, tilt) {
  const angle = -.52 + yaw + .51 * sin(turn * t)
  const pitch = .28 + tilt * .7
  const project = camera(angle, pitch)
  const ring = (rx, rz, y, offset = 0) => Array.from({ length: 64 }, (_, i) =>
    project(rx * cos(i * turn / 64), y, rz * sin(i * turn / 64) + offset))
  halo([360, 185], 195, .44)
  const brim = ring(150, 160, 50, 16)
  line(ring(150, 160, 59, 16), tint(88), 1.7, tint(46))
  line(brim, tint(97), 1.7, linear([208, 181], [493, 271], tint(66), tint(42), tint(84), tint(55)))

  // Front-facing meridians and parallels of an ellipsoid, with a raised crown rib.
  const dome = (a, b) => project(125 * cos(b) * cos(a), 41 - 148 * sin(b), 118 * cos(b) * sin(a))
  const meridians = 28
  const rows = 14
  for (let i = 0; i < meridians; i++) {
    const a = i * turn / meridians
    for (let j = 0; j < rows; j++) {
      const b = j * PI / (2 * rows)
      const at = (u, v) => dome(a + u * turn / meridians, b + v * PI / (2 * rows))
      const [p, q, r, s] = [at(0, 0), at(1, 0), at(1, 1), at(0, 1)]
      if ((q[0] - p[0]) * (s[1] - p[1]) - (q[1] - p[1]) * (s[0] - p[0]) <= 0) continue
      const light = .5 + .5 * cos(a - 1.93)
      const shade = 41 + 28 * light ** 3 + 14 * sin(b)
      line([p, q, r, s], tint(94, .52), .85, tint(shade))
    }
  }
  const crown = PI / 2 + pitch * cos(angle)
  const rib = (x, b) => project(x, 41 - 154 * sin(b), 124 * cos(b))
  const arc = Array.from({ length: 24 }, (_, i) => .36 + (crown - .36) * i / 23)
  const edge = x => arc.map(b => rib(x, b))
  line([...edge(-13), ...edge(13).reverse()], tint(96), 1.75,
    linear(rib(0, .36), rib(0, crown), tint(55), tint(76), tint(96)))
  for (const side of [-1, 1]) {
    const seam = arc.map(b => dome(PI / 2 + side * .68, b))
    line(seam, tint(90), 6)
    line(seam, tint(70), 3)
  }
  const strap = a => project(128 * cos(a), 35, 120 * sin(a))
  const front = Array.from({ length: 33 }, (_, i) => strap(angle + PI * i / 32))
  line(front, tint(86), 13)
  line(front, tint(51), 10)
  for (const s of [-1, 1]) {
    for (const k of [-1, 1]) {
      line([[360 + 180 * s, 185 + 93 * k], [360 + 180 * s, 185 + 135 * k], [360 + 140 * s, 185 + 135 * k]], tint(91), 2)
    }
  }
  const scan = 185 - 116 * sin(turn * t)
  line([[144, scan], [576, scan]], linear([144, scan], [576, scan], tint(90, 0), tint(98), tint(98), tint(90, 0)), 2)
  spark([360 + 147 * sin(turn * t), scan], 3)
}

const scenes = { rag: documents, analyst: chart, scheduler, chat, ppe: helmet }

export function createScene(canvas, id) {
  const ctx = canvas.getContext('2d')
  if (!ctx || typeof Path2D === 'undefined') return null
  const art = brushes(ctx, hues[id])
  let background
  return (phase, horizontal, vertical) => {
    background ??= backdrop(hues[id])
    const scale = Math.min(canvas.width / 645, canvas.height / 370)
    ctx.drawImage(background, 0, 0, canvas.width, canvas.height)
    ctx.save()
    ctx.translate(canvas.width / 2, canvas.height / 2)
    ctx.scale(scale, scale)
    ctx.translate(-360, -185)
    ctx.lineJoin = ctx.lineCap = 'round'
    scenes[id](art, phase, horizontal * .33, vertical * .14)
    ctx.restore()
  }
}
