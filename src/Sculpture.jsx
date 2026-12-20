import React, { useEffect, useRef, useState } from 'react'
import { Pause, Play, Rotate3d } from 'lucide-react'
import { createKnot } from './knot'

export default function Sculpture() {
  const canvas = useRef(null)
  const scene = useRef(null)
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [ready, setReady] = useState(null)

  useEffect(() => {
    const element = canvas.current
    function init() {
      scene.current = createKnot(element)
      setReady(Boolean(scene.current))
    }
    function onLoss(event) {
      event.preventDefault()
      scene.current?.dispose()
      scene.current = null
      setReady(false)
    }
    init()
    element.addEventListener('webglcontextlost', onLoss)
    element.addEventListener('webglcontextrestored', init)
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    function update() { setPaused(preference.matches) }
    preference.addEventListener('change', update)
    return () => {
      preference.removeEventListener('change', update)
      element.removeEventListener('webglcontextlost', onLoss)
      element.removeEventListener('webglcontextrestored', init)
      scene.current?.dispose()
    }
  }, [])

  useEffect(() => { scene.current?.setPaused(paused) }, [paused, ready])

  return (
    <div className="sculpture">
      <canvas ref={canvas} hidden={ready === false} tabIndex={ready ? 0 : -1} role="img"
        aria-label="A trefoil knot made of orange particles. Drag or use the arrow keys to rotate. Press Home to reset."
        onKeyDown={event => {
          const step = { ArrowLeft: [-0.16, 0], ArrowRight: [0.16, 0], ArrowUp: [0, -0.16], ArrowDown: [0, 0.16], Home: [0, 0] }[event.key]
          if (!step) return
          event.preventDefault()
          scene.current.rotate(...step)
        }}
      />
      {ready === false && <img src="./art/trefoil.webp" alt="A trefoil knot made of orange particles" />}
      {ready && <div className="sculpture-controls">
        <Rotate3d size={16} strokeWidth={1.5} />
        <span>Drag to rotate</span>
        <button type="button" aria-label={paused ? 'Play animation' : 'Pause animation'}
          title={paused ? 'Play animation' : 'Pause animation'}
          onClick={() => setPaused(!paused)}>
          {paused ? <Play size={12} fill="currentColor" /> : <Pause size={12} fill="currentColor" />}
        </button>
      </div>}
    </div>
  )
}
