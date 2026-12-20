// Use a local coordinate frame along the trefoil to wrap particle strands around it.
const { sin, cos, PI } = Math
const tau = 2 * PI

function particles() {
  let seed = 1729
  const random = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296)
  const rings = 1250
  const strands = 78
  const samples = strands + 12
  const data = new Float32Array(rings * samples * 8)
  let cursor = 0
  for (let i = 0; i < rings; i++) {
    const t = tau * i / rings
    const x = 1.25 * sin(t) + 2 * sin(2*t)
    const y = 1.25 * cos(t) - 2 * cos(2*t)
    const z = -1.18 * sin(3*t)
    const dx = 1.25 * cos(t) + 4 * cos(2*t)
    const dy = -1.25 * sin(t) + 4 * sin(2*t)
    const dz = -3.54 * cos(3*t)
    const h = Math.hypot(dx, dy)
    const len = Math.hypot(h, dz)
    for (let j = 0; j < samples; j++) {
      const dust = j >= strands
      const a = (dust ? random() : j / strands) * tau + t * 2 + 0.32 * sin(3*t)
      const nx = (-dy * cos(a) - dx * dz / len * sin(a)) / h
      const ny = (dx * cos(a) - dy * dz / len * sin(a)) / h
      const nz = h / len * sin(a)
      const r = .88 + .12 * cos(4*a + 3*t) + .06 * sin(3*t + a) + (dust ? 2.05 * random() ** 3 : .012 * random())
      const intensity = dust ? .05 + random() ** 4 * .55 : (.69 + .31 * cos(6*a + 6*t)) * (.6 + .6 * random())
      data[cursor++] = x + r*nx
      data[cursor++] = y + r*ny
      data[cursor++] = z + r*nz
      data[cursor++] = nx
      data[cursor++] = ny
      data[cursor++] = nz
      data[cursor++] = intensity
      data[cursor++] = dust ? .45 + random() : 1
    }
  }
  return data
}

const vertex = `
  attribute vec3 position;
  attribute vec3 normal;
  attribute vec2 strength;
  uniform vec3 angle;
  uniform bool shadow;
  uniform vec2 size;
  varying vec3 color;
  mat2 rot(float a) { return mat2(cos(a), sin(a), -sin(a), cos(a)); }
  vec3 rotate(vec3 p) {
    p.xy = rot(angle.z) * p.xy;
    p.yz = rot(angle.x) * p.yz;
    p.xz = rot(-angle.y) * p.xz;
    return p;
  }
  void main() {
    vec3 p = rotate(position);
    vec3 n = rotate(normal);
    float perspective = 1.0 / (1.0 - 0.035 * p.z);
    gl_Position = vec4(p.xy * perspective * vec2(0.191, 0.172 * size.x / size.y), -p.z * 0.15 + (shadow ? 0.075 : 0.0), 1.0);
    if (shadow) {
      color = vec3(0.);
      gl_PointSize = size.x * 0.008;
      if (strength.y != 1.0) gl_Position.x = 2.;
      return;
    }
    float front = smoothstep(-1.7, 1.9, p.z);
    float rim = pow(1.0 - abs(n.z), 2.0);
    float light = 0.28 + 0.67 * front + 0.32 * n.y + 0.19 * rim;
    light = max(0.07, light) * (0.15 + 0.85 * smoothstep(-0.5, 0.2, n.z));
    color = vec3(1.0, 0.1 + 0.19 * front, 0.02 + 0.12 * front) * light * strength.x * 1.9;
    gl_PointSize = max(1.0, size.x / 600.0 * (1.85 + front * .55) * strength.y);
  }
`

const fragment = `
  precision mediump float;
  varying vec3 color;
  void main() {
    float r = length(gl_PointCoord - 0.5);
    gl_FragColor = vec4(color, color.r) * (1.0 - smoothstep(0.07, 0.5, r));
  }
`

export function createKnot(canvas) {
  const gl = canvas.getContext('webgl', { antialias: false })
  if (!gl) return null
  const program = gl.createProgram()
  function attach(type, source) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  attach(gl.VERTEX_SHADER, vertex)
  attach(gl.FRAGMENT_SHADER, fragment)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    return null
  }
  gl.useProgram(program)
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  const data = particles()
  const count = data.length / 8
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
  function attribute(name, length, offset) {
    const index = gl.getAttribLocation(program, name)
    gl.enableVertexAttribArray(index)
    gl.vertexAttribPointer(index, length, gl.FLOAT, false, 32, offset)
  }
  attribute('position', 3, 0)
  attribute('normal', 3, 12)
  attribute('strength', 2, 24)
  const angle = gl.getUniformLocation(program, 'angle')
  const shadow = gl.getUniformLocation(program, 'shadow')
  const size = gl.getUniformLocation(program, 'size')
  gl.enable(gl.DEPTH_TEST)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE)

  let pitch = 0, yaw = 0, time = 0, last = 0, frame = 0
  let paused = true, visible = false, pointer = null
  function draw() {
    gl.depthMask(true)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.uniform3f(angle,
      .16 + pitch + .14 * sin(time),
      -.14 + yaw + .16 * sin(time * .7),
      .74 + .2 * sin(time * .56)
    )
    // Write a recessed depth layer first, so overlapping loops hide the strands behind them.
    gl.colorMask(false, false, false, false)
    gl.uniform1i(shadow, 1)
    gl.drawArrays(gl.POINTS, 0, count)
    gl.colorMask(true, true, true, true)
    gl.depthMask(false)
    gl.uniform1i(shadow, 0)
    gl.drawArrays(gl.POINTS, 0, count)
  }
  function animate(now) {
    if (now - last > 1000 / 40) {
      time += Math.min(60, now - last) * .00045
      last = now
      draw()
    }
    frame = requestAnimationFrame(animate)
  }
  function schedule() {
    cancelAnimationFrame(frame)
    if (!paused && visible && pointer === null && !document.hidden) frame = requestAnimationFrame(animate)
  }
  function rotate(dx, dy) {
    if (dx === 0 && dy === 0) pitch = yaw = time = 0
    else {
      yaw += dx
      pitch += dy
    }
    draw()
  }
  let lastX, lastY
  function start(e) {
    if (e.button !== 0 || pointer !== null) return
    pointer = e.pointerId
    lastX = e.clientX
    lastY = e.clientY
    canvas.setPointerCapture(pointer)
    schedule()
  }
  function move(e) {
    if (e.pointerId === pointer && (e.clientX !== lastX || e.clientY !== lastY)) {
      rotate((e.clientX - lastX) * .009, (e.clientY - lastY) * .009)
      lastX = e.clientX
      lastY = e.clientY
    }
  }
  function end(e) {
    if (e.pointerId !== pointer) return
    pointer = null
    schedule()
  }
  const resize = new ResizeObserver(() => {
    const ratio = Math.min(2, Math.max(1.5, window.devicePixelRatio))
    canvas.width = Math.round(canvas.clientWidth * ratio)
    canvas.height = Math.round(canvas.clientHeight * ratio)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform2f(size, canvas.width, canvas.height)
    draw()
  })
  const observer = new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting
    schedule()
  })
  resize.observe(canvas)
  observer.observe(canvas)
  canvas.addEventListener('pointerdown', start)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('lostpointercapture', end)
  document.addEventListener('visibilitychange', schedule)
  return {
    rotate,
    setPaused(value) { paused = value; schedule() },
    dispose() {
      resize.disconnect()
      observer.disconnect()
      cancelAnimationFrame(frame)
      canvas.removeEventListener('pointerdown', start)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('lostpointercapture', end)
      document.removeEventListener('visibilitychange', schedule)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
    },
  }
}
