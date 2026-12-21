import React, { useEffect, useRef, useState } from 'react'
import { useCanvasAnimation } from './motion'
import { createScene } from './projectScenes'

const periods = { rag: 8400, analyst: 7200, scheduler: 6500, chat: 6100, ppe: 9200 }
const bound = n => Math.min(1, Math.max(-1, n))

export default function ProjectArt({ id }) {
  const canvas = useRef(null)
  const scene = useRef(null)
  const pose = useRef({ phase: 0, x: 0, y: 0, targetX: 0, targetY: 0 })
  const [usePoster, setUsePoster] = useState(false)

  useEffect(() => {
    const surface = canvas.current
    scene.current = createScene(surface, id)
    if (!scene.current) {
      setUsePoster(true)
      return
    }
    const target = surface.closest('article') || surface
    const state = pose.current
    function move(event) {
      if (event.pointerType === 'touch' && target !== surface) return
      const rect = surface.getBoundingClientRect()
      state.targetX = bound(2 * (event.clientX - rect.left) / rect.width - 1)
      state.targetY = bound(2 * (event.clientY - rect.top) / rect.height - 1)
    }
    function reset() {
      state.targetX = state.targetY = 0
    }
    target.addEventListener('pointermove', move)
    target.addEventListener('pointerleave', reset)
    target.addEventListener('pointercancel', reset)
    return () => {
      target.removeEventListener('pointermove', move)
      target.removeEventListener('pointerleave', reset)
      target.removeEventListener('pointercancel', reset)
    }
  }, [id])

  useCanvasAnimation(canvas, delta => {
    const state = pose.current
    state.phase = (state.phase + delta / periods[id]) % 1
    const ease = 1 - Math.exp(-delta / 175)
    state.x += (state.targetX - state.x) * ease
    state.y += (state.targetY - state.y) * ease
    scene.current?.(state.phase, state.x, state.y)
  }, !usePoster)

  return (
    <div className="cover">
      <canvas ref={canvas} aria-hidden="true" />
      {usePoster && <img src={'./art/' + id + '.webp'} alt="" loading="lazy" />}
    </div>
  )
}
