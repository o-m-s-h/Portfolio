import React, { useEffect, useRef, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { createScene } from './projectScenes'

const duration = 3700
const bound = n => Math.min(1, Math.max(-1, n))

export default function ProjectArt({ id, detail = false }) {
  const canvas = useRef(null)
  const replay = useRef(null)
  const [usePoster, setUsePoster] = useState(false)

  useEffect(() => {
    const surface = canvas.current
    const render = createScene(surface, id)
    if (!render) {
      setUsePoster(true)
      return
    }
    const target = detail ? surface : surface.closest('article')
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0, start = null, lastDraw = 0
    let visible = false
    let x = 0, y = 0, targetX = 0, targetY = 0

    function requestDraw() {
      if (!frame && visible) frame = requestAnimationFrame(draw)
    }

    function draw(now) {
      frame = 0
      if (!visible) return
      const delta = now - lastDraw
      if (delta < 1000 / 45) return requestDraw()
      lastDraw = now
      const ease = 1 - Math.exp(-Math.min(50, delta) / 110)
      x += (targetX - x) * ease
      y += (targetY - y) * ease
      const phase = start === null ? 1 : Math.max(0, Math.min(1, (now - start) / duration))
      render(phase, x, y)
      if (phase === 1) start = null
      if (start !== null || Math.abs(x - targetX) + Math.abs(y - targetY) > .002) requestDraw()
    }

    function play() {
      start = performance.now()
      requestDraw()
    }

    function enter() {
      if (visible && !preference.matches && start === null) play()
    }

    function move(event) {
      if (preference.matches || (!detail && event.pointerType === 'touch')) return
      const rect = surface.getBoundingClientRect()
      targetX = bound(2 * (event.clientX - rect.left) / rect.width - 1)
      targetY = bound(2 * (event.clientY - rect.top) / rect.height - 1)
      requestDraw()
    }

    function reset() {
      targetX = targetY = 0
      requestDraw()
    }

    function stop() {
      cancelAnimationFrame(frame)
      frame = 0
      start = null
      targetX = targetY = x = y = 0
      if (visible) render(1, 0, 0)
    }

    function motionChanged() {
      if (preference.matches) stop()
      else if (visible) play()
    }

    function resize() {
      if (!visible) return
      const ratio = Math.min(2, Math.max(1.5, window.devicePixelRatio))
      surface.width = Math.round(surface.clientWidth * ratio)
      surface.height = Math.round(surface.clientHeight * ratio)
      render(1, x, y)
    }

    const observer = new IntersectionObserver(([entry]) => {
      const wasVisible = visible
      visible = entry.isIntersecting
      if (!visible) return stop()
      if (!wasVisible) resize()
      if (entry.intersectionRatio >= .3) enter()
    }, { threshold: [0, .3] })
    const sizes = new ResizeObserver(resize)
    sizes.observe(surface)
    observer.observe(surface)
    preference.addEventListener('change', motionChanged)
    target.addEventListener('pointerenter', enter)
    target.addEventListener('focusin', enter)
    target.addEventListener('pointermove', move)
    target.addEventListener('pointerleave', reset)
    target.addEventListener('pointercancel', reset)
    if (detail) replay.current = play
    return () => {
      observer.disconnect()
      sizes.disconnect()
      cancelAnimationFrame(frame)
      preference.removeEventListener('change', motionChanged)
      target.removeEventListener('pointerenter', enter)
      target.removeEventListener('focusin', enter)
      target.removeEventListener('pointermove', move)
      target.removeEventListener('pointerleave', reset)
      target.removeEventListener('pointercancel', reset)
    }
  }, [id, detail])

  return (
    <div className="cover">
      <canvas ref={canvas} aria-hidden="true" />
      {usePoster && <img src={'./art/' + id + '.webp'} alt="" loading="lazy" />}
      {detail && !usePoster && <button type="button" className="icon replay" title="Replay 3D animation"
        aria-label="Replay 3D animation" onClick={() => replay.current?.()}>
        <RotateCcw />
      </button>}
    </div>
  )
}
