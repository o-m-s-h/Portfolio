import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createEarth, loadMaps } from './earthRenderer'
import { useCanvasAnimation } from './motion'

const initial = { longitude: 1.34, latitude: .28, drift: 0 }

export default function Earth({ light }) {
  const canvas = useRef(null)
  const scene = useRef(null)
  const pose = useRef({ ...initial })
  const drag = useRef(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const surface = canvas.current
    let disposed = false
    const maps = loadMaps()
    async function init() {
      try {
        const images = await maps
        if (disposed) return
        scene.current = createEarth(surface, images)
        setReady(Boolean(scene.current))
      } catch {
        if (!disposed) setReady(false)
      }
    }
    function lost(event) {
      event.preventDefault()
      scene.current = null
      setReady(false)
    }
    surface.addEventListener('webglcontextlost', lost)
    surface.addEventListener('webglcontextrestored', init)
    init()
    return () => {
      disposed = true
      surface.removeEventListener('webglcontextlost', lost)
      surface.removeEventListener('webglcontextrestored', init)
      scene.current?.dispose()
    }
  }, [])

  // Repaint the same view when the theme changes, even with motion paused.
  useLayoutEffect(() => {
    scene.current?.draw(pose.current, light)
  }, [light])

  const paused = useCanvasAnimation(canvas, delta => {
    const state = pose.current
    if (!drag.current) {
      state.longitude -= delta * .000082
      state.drift -= delta * .0000011
    }
    scene.current?.draw(state, light)
  }, ready)

  const interactive = ready && !paused
  function rotate(dx, dy) {
    const state = pose.current
    state.longitude -= dx
    state.latitude = Math.max(-1.4, Math.min(1.4, state.latitude + dy))
  }
  function start(event) {
    if (!interactive || event.button !== 0 || !event.isPrimary) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
  }
  function move(event) {
    const prev = drag.current
    if (!interactive || prev?.id !== event.pointerId) return
    const scale = 3.1 / event.currentTarget.clientWidth
    rotate((event.clientX - prev.x) * scale, (event.clientY - prev.y) * scale)
    prev.x = event.clientX
    prev.y = event.clientY
  }
  function keydown(event) {
    if (!interactive) return
    const steps = { ArrowLeft: [-.16, 0], ArrowRight: [.16, 0], ArrowUp: [0, -.16], ArrowDown: [0, .16] }
    if (event.key === 'Home') pose.current = { ...initial }
    else if (steps[event.key]) rotate(...steps[event.key])
    else return
    event.preventDefault()
  }

  return (
    <div className="earth">
      {!ready && <img src={light ? './earth/globe.webp' : './earth/globe-dark.webp'} alt="Earth viewed from space, centered on India" />}
      <canvas ref={canvas} role="img" aria-hidden={!ready} tabIndex={interactive ? 0 : -1}
        className={interactive ? 'interactive' : ''}
        aria-label={interactive ? 'Rotating Earth. Drag or use arrow keys to rotate. Press Home to reset.' : 'Earth viewed from space'}
        onPointerDown={start} onPointerMove={move} onLostPointerCapture={() => { drag.current = null }}
        onKeyDown={keydown} />
    </div>
  )
}
