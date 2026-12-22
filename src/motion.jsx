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

// Let the first paint and font swap settle, then start WebGL after the last line.
export function useIntro() {
  const { paused } = useContext(Motion)
  const copy = useRef(null)
  const [stage, setStage] = useState(paused ? 'done' : 'waiting')

  useEffect(() => {
    if (stage === 'done') return
    if (paused) {
      setStage('done')
      return
    }
    if (stage === 'waiting') {
      let frame
      const start = performance.now()
      const reportsPaint = window.PerformanceObserver?.supportedEntryTypes?.includes('paint')
      function begin(now) {
        // A cold browser can run several frames before anything reaches the screen.
        const elapsed = now - start
        const painting = reportsPaint && !performance.getEntriesByName('first-contentful-paint').length
        if ((painting && elapsed < 1400) || (document.fonts.status === 'loading' && elapsed < 350)) {
          frame = requestAnimationFrame(begin)
        } else {
          setStage('shown')
        }
      }
      frame = requestAnimationFrame(begin)
      return () => cancelAnimationFrame(frame)
    }
    const entrance = copy.current.getAnimations?.({ subtree: true }) ?? []
    Promise.allSettled(entrance.map(animation => animation.finished)).then(() => setStage('done'))
  }, [paused, stage])
  return { copy, stage }
}

// Observe groups once. A pause finishes any entrance so text never stays hidden.
export function useReveals(filter) {
  const root = useRef(null)
  const { paused } = useContext(Motion)
  useLayoutEffect(() => {
    const groups = root.current.querySelectorAll('[data-reveal]')
    if (!window.IntersectionObserver) {
      groups.forEach(group => { group.dataset.reveal = 'done' })
      return
    }
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue
        target.dataset.reveal = paused ? 'done' : 'shown'
        observer.unobserve(target)
      }
    })
    for (const group of groups) {
      if (paused && group.dataset.reveal === 'shown') group.dataset.reveal = 'done'
      if (group.dataset.reveal === 'shown' || group.dataset.reveal === 'done') continue
      group.dataset.reveal = paused ? '' : 'waiting'
      observer.observe(group)
    }
    return () => observer.disconnect()
  }, [paused, filter])
  return root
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
