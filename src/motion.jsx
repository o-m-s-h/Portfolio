import React, { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'

const Motion = createContext(null)
const preference = window.matchMedia('(prefers-reduced-motion: reduce)')

function initiallyPaused() {
  try {
    return preference.matches || localStorage.getItem('motion') === 'paused'
  } catch {
    return preference.matches
  }
}

export function MotionProvider({ children }) {
  const [paused, setPaused] = useState(initiallyPaused)

  useLayoutEffect(() => {
    document.documentElement.dataset.motion = paused ? 'paused' : 'playing'
  }, [paused])

  useEffect(() => {
    const followSystem = () => setPaused(initiallyPaused())
    preference.addEventListener('change', followSystem)
    return () => preference.removeEventListener('change', followSystem)
  }, [])

  function toggle() {
    try { localStorage.setItem('motion', paused ? 'playing' : 'paused') } catch {}
    setPaused(!paused)
  }

  return <Motion.Provider value={{ paused, toggle }}>{children}</Motion.Provider>
}

export const useMotion = () => useContext(Motion)

export function MotionButton({ withText = false }) {
  const { paused, toggle } = useMotion()
  const Icon = paused ? Play : Pause
  const label = paused ? 'Resume motion' : 'Pause motion'
  return (
    <button className={withText ? 'motion-toggle' : 'icon'} onClick={toggle} aria-label={label} title={label}>
      <Icon aria-hidden="true" size={15} fill="currentColor" strokeWidth={1.5} />
      {withText && label}
    </button>
  )
}

// Keep the artwork static when it's covered by a dialog, off screen or in a background tab.
export function useInView(ref, covered = false) {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    if (covered) return
    let inside = !window.IntersectionObserver
    const update = () => setVisible(inside && !document.hidden)
    const observer = window.IntersectionObserver && new IntersectionObserver(([entry]) => {
      inside = entry.isIntersecting
      update()
    })
    observer?.observe(ref.current)
    document.addEventListener('visibilitychange', update)
    update()
    return () => {
      observer?.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [ref, covered])
  return visible && !covered
}

// Elements without an observer or with motion disabled are visible by default.
export function useReveals(filter) {
  const root = useRef(null)
  const { paused } = useMotion()
  useEffect(() => {
    if (paused || !window.IntersectionObserver) return
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue
        target.dataset.entered = ''
        observer.unobserve(target)
      }
    }, { rootMargin: '0px 0px -5%' })
    root.current.querySelectorAll('[data-reveal]:not([data-entered])').forEach(el => observer.observe(el))
    return () => observer.disconnect()
  }, [paused, filter])
  return root
}
