import React, { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'

const Motion = createContext(null)
const preference = window.matchMedia('(prefers-reduced-motion: reduce)')

function initialPause() {
  try {
    const saved = localStorage.getItem('motion')
    if (saved) return saved === 'paused'
  } catch {}
  return preference.matches
}

export function MotionProvider({ children }) {
  const [paused, setPaused] = useState(initialPause)

  useLayoutEffect(() => {
    document.documentElement.dataset.motion = paused ? 'paused' : 'playing'
  }, [paused])

  useEffect(() => {
    function followSystem() {
      try { localStorage.removeItem('motion') } catch {}
      setPaused(preference.matches)
    }
    preference.addEventListener('change', followSystem)
    return () => preference.removeEventListener('change', followSystem)
  }, [])

  function toggle() {
    try { localStorage.setItem('motion', paused ? 'playing' : 'paused') } catch {}
    setPaused(!paused)
  }

  return <Motion.Provider value={{ paused, toggle }}>{children}</Motion.Provider>
}

export function MotionButton() {
  const { paused, toggle } = useContext(Motion)
  return (
    <button className="motion-toggle" onClick={toggle}>
      {paused ? <Play size={15} /> : <Pause size={15} />}
      {paused ? 'Resume motion' : 'Pause motion'}
    </button>
  )
}

// Pass elapsed time only for frames actually displayed. A zero delta repaints
// the current pose on resize without advancing an animation that was paused.
export function useCanvasAnimation(canvas, render, ready = true) {
  const { paused } = useContext(Motion)
  const draw = useRef(render)
  useLayoutEffect(() => { draw.current = render })

  useEffect(() => {
    if (!ready) return
    const element = canvas.current
    let visible = false
    let frame = 0
    let last = 0

    function tick(now) {
      const delta = now - last
      if (delta >= 32) {
        draw.current(Math.min(80, delta))
        last = now
      }
      frame = requestAnimationFrame(tick)
    }

    function resize() {
      if (!visible) return
      const ratio = Math.min(2, Math.max(1.5, window.devicePixelRatio))
      const width = Math.round(element.clientWidth * ratio)
      const height = Math.round(element.clientHeight * ratio)
      if (width !== element.width || height !== element.height) {
        element.width = width
        element.height = height
      }
      draw.current(0)
    }

    function schedule() {
      cancelAnimationFrame(frame)
      if (paused || !visible || document.hidden) return
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      resize()
      schedule()
    })
    const sizes = new ResizeObserver(resize)
    sizes.observe(element)
    observer.observe(element)
    document.addEventListener('visibilitychange', schedule)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      sizes.disconnect()
      document.removeEventListener('visibilitychange', schedule)
    }
  }, [canvas, paused, ready])

  return paused
}
