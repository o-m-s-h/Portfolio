import React, { useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { MotionButton, useInView, useMotion } from './motion'
import { createRenderer, forms } from './lineRenderer'

export default function Sculpture({ dark, covered }) {
  const canvas = useRef(null)
  const [index, setIndex] = useState(0)
  const [fallback, setFallback] = useState(false)
  const { paused } = useMotion()
  const running = useInView(canvas, covered) && !paused
  const pose = useRef({ t: 0, yaw: 0, pitch: 0, targetX: 0, targetY: 0, drag: null, shape: { ...forms[0] } })

  useLayoutEffect(() => {
    const surface = canvas.current
    const draw = createRenderer(surface)
    if (!draw) {
      setFallback(true)
      return
    }
    const state = pose.current
    let last = 0, frame
    function render(dt) {
      const ease = dt ? 1 - Math.exp(-dt / 125) : 1
      if (!state.drag) state.t += dt
      state.yaw += (state.targetX - state.yaw) * ease
      state.pitch += (state.targetY - state.pitch) * ease
      if (!running) state.shape = { ...forms[index] }
      for (const key in state.shape) {
        if (key !== 'name') state.shape[key] += (forms[index][key] - state.shape[key]) * ease
      }
      draw(state.shape, state.t, state.yaw, state.pitch, dark)
    }
    function resize() {
      const rect = surface.getBoundingClientRect()
      const dpr = Math.min(2, Math.max(1.5, window.devicePixelRatio))
      const width = Math.round(rect.width * dpr), height = Math.round(rect.height * dpr)
      if (width === surface.width && height === surface.height) return
      surface.width = width
      surface.height = height
      render(0)
    }
    function tick(now) {
      // The ambient motion needs fewer frames than direct manipulation.
      if (now - last >= (state.drag ? 15 : 32)) {
        render(Math.min(now - last, 72))
        last = now
      }
      frame = requestAnimationFrame(tick)
    }
    if (!running) {
      state.drag = null
      state.targetX = state.targetY = 0
    }
    resize()
    render(running ? 1 : 0)
    const sizes = window.ResizeObserver && new ResizeObserver(resize)
    sizes?.observe(surface)
    window.addEventListener('resize', resize)
    if (running) frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      sizes?.disconnect()
      window.removeEventListener('resize', resize)
    }
  }, [running, dark, index])

  function start(event) {
    if (!running || !event.isPrimary || event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    pose.current.drag = { x: event.clientX, y: event.clientY }
  }

  function move(event) {
    if (!running || !event.isPrimary) return
    const rect = event.currentTarget.getBoundingClientRect()
    const state = pose.current
    if (state.drag) {
      state.targetX += 4 * (event.clientX - state.drag.x) / rect.width
      state.targetY += 3 * (event.clientY - state.drag.y) / rect.height
      state.drag = { x: event.clientX, y: event.clientY }
    } else if (event.pointerType !== 'touch') {
      state.targetX = .54 * ((event.clientX - rect.left) / rect.width - .5)
      state.targetY = .35 * ((event.clientY - rect.top) / rect.height - .5)
    }
  }

  function reset() {
    const state = pose.current
    state.drag = null
    state.targetX = state.targetY = 0
  }

  function rotate(event) {
    const state = pose.current
    switch (event.key) {
      case 'ArrowLeft': state.targetX -= .25; break
      case 'ArrowRight': state.targetX += .25; break
      case 'ArrowUp': state.targetY -= .2; break
      case 'ArrowDown': state.targetY += .2; break
      case 'Home': reset(); break
      default: return
    }
    event.preventDefault()
  }

  const change = by => setIndex(value => (value + by + forms.length) % forms.length)
  const interactive = running && !fallback

  return (
    <figure className="sculpture">
      <div className="plate">
        <svg className="registration" viewBox="0 0 600 460" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 5h10M5 0v10M590 5h10M595 0v10M0 455h10M5 450v10M590 455h10M595 450v10" />
        </svg>
        <canvas ref={canvas} role="img" className={interactive ? 'draggable' : ''}
          aria-label={'A shifting sculpture of elliptical lines.' + (interactive ? ' Drag or use the arrow keys to rotate. Home resets the view.' : '')}
          tabIndex={interactive ? 0 : -1} onPointerDown={start} onPointerMove={move} onBlur={reset}
          onLostPointerCapture={reset} onPointerLeave={reset} onKeyDown={rotate} />
        {fallback && <svg className="fallback" viewBox="-220 -175 440 350" aria-hidden="true">
          {Array.from({ length: 120 }, (_, i) => (
            <ellipse key={i} transform={`rotate(${i * 3}) translate(96 0) rotate(${i * 1.5})`} rx="100" ry="46" />
          ))}
        </svg>}
      </div>
      <figcaption>
        <span className="fig-name" aria-live="polite" aria-atomic="true">
          <span className="fig-number">Fig. 0{index + 1}</span>
          {forms[index].name}
        </span>
        <div className="fig-controls">
          {!fallback && <>
            <button className="icon" aria-label="Previous form" onClick={() => change(-1)}><ArrowLeft aria-hidden="true" /></button>
            <button className="icon" aria-label="Next form" onClick={() => change(1)}><ArrowRight aria-hidden="true" /></button>
          </>}
          <MotionButton />
        </div>
      </figcaption>
    </figure>
  )
}
