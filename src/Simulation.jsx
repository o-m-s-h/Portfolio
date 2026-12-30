import React, { createContext, lazy, Suspense, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react'
import { useInView, useMotion } from './motion'

// A missing drawing chunk (for example after a deployment) should leave
// the walkthrough and the rest of the page usable.
const Drawing = lazy(() => import('./Drawings').catch(() => ({
  default: ({ id, step }) => <span className="step-fallback">{flows[id][step][1]}</span>,
})))
const Playback = createContext(null)

// The preview and the full case study share the same position and play state.
export function SimulationProvider({ children }) {
  const playback = useState({})
  return <Playback.Provider value={playback}>{children}</Playback.Provider>
}

const flows = {
  rag: [
    ['Upload documents', 'The chatbot extracts text from PDF, DOCX, PPTX and TXT files.'],
    ['Split into passages', 'Semantic chunking keeps related sentences together.'],
    ['Search in parallel', 'ChromaDB finds similar meanings. BM25 finds matching terms.'],
    ['Rerank matches', 'A CrossEncoder scores the passages against the question.'],
    ['Assemble context', 'The best passages and conversation history form the context for the next answer.'],
    ['Generate an answer', 'The language model responds and the interface lists the source files.'],
  ],
  analyst: [
    ['Ask a question', '“How many orders were placed in each region?”'],
    ['Plan the analysis', 'The LangGraph agent decides which data it needs to answer the question.'],
    ['Inspect the schema', 'The agent finds an orders table with a region column.'],
    ['Generate SQL', 'SELECT region, COUNT(*) FROM orders GROUP BY region'],
    ['Run in DuckDB', 'DuckDB groups the uploaded rows by region and counts each group.'],
    ['Plot the result', 'The chart shows the number of orders in each region in this example.'],
  ],
  scheduler: [
    ['Submit tasks', 'Each task gets an idempotency key to guard against duplicate submissions.'],
    ['Schedule work', 'The scheduler checks which one-time, delayed or recurring jobs are due.'],
    ['Queue by priority', 'Redis holds ready tasks in high, medium and low priority queues.'],
    ['Claim tasks', 'Concurrent workers claim tasks atomically and renew their leases with heartbeats.'],
    ['Worker interrupted', 'One worker stops sending heartbeats with a task still in progress.'],
    ['Recover the task', 'When the lease expires, another worker can claim the unfinished task.'],
    ['Record completion', 'PostgreSQL stores the final task state and execution history.'],
  ],
  chat: [
    ['Connect clients', 'Two users open a conversation. Each user can have more than one active connection.'],
    ['Open WebSockets', 'Socket.IO establishes a two-way connection from each client to the server.'],
    ['Send a message', 'The Node.js backend receives the message and checks the sender’s session.'],
    ['Coordinate in Redis', 'Redis tracks online connections, validates sessions and enforces rate limits.'],
    ['Save and deliver', 'The backend encrypts the stored copy in MongoDB and sends the message to the other client.'],
    ['Update presence', 'One user disconnects their last socket. Redis reflects that they are now offline.'],
  ],
  ppe: [
    ['Read video frames', 'OpenCV extracts individual frames from a construction-site video.'],
    ['Detect equipment', 'YOLOv8 locates people and protective equipment in each frame.'],
    ['Flag a violation', 'The model flags a missing hardhat, mask or safety vest.'],
    ['Group detections', 'Repeated detections across consecutive frames become a single timestamped incident.'],
    ['Export a report', 'The reviewer can download annotated footage and a CSV or JSON report.'],
  ],
}

export default function Simulation({ project, covered, detailed = false }) {
  const { id, title } = project
  const root = useRef(null)
  const touch = useRef(null)
  const [positions, setPositions] = useContext(Playback)
  const { step = 0, stopped = false } = positions[id] || {}
  const [seen, setSeen] = useState(detailed)
  const { paused, toggle } = useMotion()
  const visible = useInView(root, covered)
  const steps = flows[id]
  const playing = !stopped && !paused
  const running = visible && playing
  const update = useCallback((step, stopped) => {
    setPositions(all => ({ ...all, [id]: { step, stopped } }))
  }, [id, setPositions])

  useEffect(() => {
    if (visible) setSeen(true)
  }, [visible])

  useEffect(() => {
    if (!running) return
    const timer = setTimeout(() => update((step + 1) % steps.length, false), 3600)
    return () => clearTimeout(timer)
  }, [running, step, steps, update])

  function advance(amount) {
    update((step + amount + steps.length) % steps.length, true)
  }

  function playPause() {
    if (paused) toggle()
    update(step, playing)
  }

  const label = playing ? 'Pause simulation' : paused ? 'Resume motion and play simulation' : 'Play simulation'

  return (
    <figure ref={root} className={'simulation ' + id} data-running={running} aria-label={title + ' simulation'}>
      <div className="stage" aria-hidden="true"
        onTouchStart={event => { touch.current = event.touches.length === 1 ? event.touches[0] : null }}
        onTouchEnd={event => {
          if (!touch.current) return
          const dx = event.changedTouches[0].clientX - touch.current.clientX
          const dy = event.changedTouches[0].clientY - touch.current.clientY
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 2) advance(dx < 0 ? 1 : -1)
          touch.current = null
        }}>
        <Suspense fallback={null}>
          {seen && <Drawing id={id} step={step} />}
        </Suspense>
        <span className="sim-label">Simulation</span>
        <span className="sim-counter">{String(step + 1).padStart(2, '0')} / {String(steps.length).padStart(2, '0')}</span>
      </div>
      <figcaption>
        <div className="sim-row">
          <div aria-live={playing ? 'off' : 'polite'} aria-atomic="true">
            <span className="sr-only">Simulation, step {step + 1} of {steps.length}. </span>
            <span className="step-title" key={step}>{steps[step][0]}</span>
            <span className="sr-only">. {steps[step][1]}</span>
          </div>
          <div className="sim-controls">
            <button className="icon" onClick={() => advance(-1)} aria-label="Previous step"><ArrowLeft aria-hidden="true" /></button>
            <button className="icon" onClick={playPause} aria-label={label} title={label}>
              {playing ? <Pause aria-hidden="true" fill="currentColor" /> : <Play aria-hidden="true" fill="currentColor" />}
            </button>
            <button className="icon" onClick={() => advance(1)} aria-label="Next step"><ArrowRight aria-hidden="true" /></button>
          </div>
        </div>
        {detailed && <p aria-hidden="true" className={id === 'analyst' && step === 3 ? 'sql' : ''}>{steps[step][1]}</p>}
      </figcaption>
    </figure>
  )
}
