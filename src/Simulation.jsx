import React, { createContext, lazy, Suspense, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { useInView, useMotion } from './motion'
import { createProjectMotion } from './projectMotion'

// A missing drawing chunk (for example after a deployment) should leave
// the walkthrough and the rest of the page usable.
const Drawing = lazy(() => import('./Drawings').catch(() => ({
  default: ({ id }) => <div className="step-fallback">{flows[id].map(([name, text], i) =>
    <span key={name} data-caption={i}>{text}</span>)}</div>,
})))
const Playback = createContext(null)

// Share playback between a preview and its case study, including after filtering.
export function SimulationProvider({ children }) {
  const times = useRef({})
  const [stopped, setStopped] = useState({})
  return <Playback.Provider value={{ times, stopped, setStopped }}>{children}</Playback.Provider>
}

const flows = {
  rag: [
    ['Upload documents', 'Extract text from PDF, DOCX, PPTX and TXT files.'],
    ['Split into passages', 'Keep related sentences together.'],
    ['Search in parallel', 'ChromaDB matches meanings. BM25 matches terms.'],
    ['Rerank matches', 'A CrossEncoder scores each passage against the question.'],
    ['Assemble context', 'Combine top passages with conversation history.'],
    ['Generate an answer', 'Show the answer alongside its source files.'],
  ],
  analyst: [
    ['Ask a question', '“How many orders were placed in each region?”'],
    ['Plan the analysis', 'The agent needs order counts grouped by region.'],
    ['Inspect the schema', 'Find the region column in the orders table.'],
    ['Generate SQL', 'SELECT region, COUNT(*) FROM orders GROUP BY region'],
    ['Run in DuckDB', 'Count the rows in each group.'],
    ['Plot the result', 'Each bar represents orders from one region.'],
  ],
  scheduler: [
    ['Submit tasks', 'Idempotency keys prevent duplicate submissions.'],
    ['Schedule work', 'Check which jobs are due.'],
    ['Queue by priority', 'Redis puts high-priority jobs first.'],
    ['Claim tasks', 'Workers claim jobs and renew their leases.'],
    ['Worker interrupted', 'One worker stops sending heartbeats.'],
    ['Recover the task', 'Another worker takes over when the lease expires.'],
    ['Record completion', 'PostgreSQL stores task status and execution history.'],
  ],
  chat: [
    ['Connect clients', 'Two users open a conversation.'],
    ['Open WebSockets', 'Socket.IO connects each client to the server.'],
    ['Send a message', 'The Node.js backend receives the message.'],
    ['Coordinate in Redis', 'Check the session and enforce rate limits.'],
    ['Save and deliver', 'Store an encrypted copy and deliver the message.'],
    ['Update presence', 'Closing the last connection marks the sender offline.'],
  ],
  ppe: [
    ['Read video frames', 'OpenCV extracts frames from the video.'],
    ['Detect equipment', 'YOLOv8 locates people and protective equipment.'],
    ['Flag a violation', 'Check for missing hardhats, masks and safety vests.'],
    ['Group detections', 'Merge consecutive detections into one timestamped incident.'],
    ['Export a report', 'Download annotated footage and CSV or JSON reports.'],
  ],
}

const canAnimate = typeof Element.prototype.animate === 'function'

function Sequence({ id, visible, detailed }) {
  const stage = useRef(null)
  const { times, stopped, setStopped } = useContext(Playback)
  const { paused, toggle } = useMotion()
  const steps = flows[id]
  const playing = !stopped[id] && !paused
  const running = visible && playing

  useLayoutEffect(() => {
    if (!canAnimate) return
    const loop = createProjectMotion(stage.current.parentElement, steps.length)
    loop.start(times.current[id], running)
    return () => {
      if (running) times.current[id] = loop.currentTime
      loop.dispose()
    }
  }, [id, running, steps, times, visible])

  function playPause() {
    if (paused) toggle()
    setStopped(previous => ({ ...previous, [id]: playing }))
  }

  const label = playing ? 'Pause simulation' : paused ? 'Resume motion and play simulation' : 'Play simulation'

  return (
    <>
      <div className="stage" ref={stage} aria-hidden="true">
        <Drawing id={id} />
        <span className="sim-label">Simulation</span>
      </div>
      <figcaption>
        <div className="captions" aria-hidden="true">
          {steps.map(([name, description], i) => (
            <div key={name} data-caption={i}>
              <span className="step-title">{name}</span>
              {detailed && <p className={id === 'analyst' && i === 3 ? 'sql' : ''}>{description}</p>}
            </div>
          ))}
        </div>
        {canAnimate && <button className="sim-toggle" onClick={playPause} aria-label={label} title={label}>
          {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
          {playing ? 'Pause' : 'Play'}
        </button>}
      </figcaption>
    </>
  )
}

export default function Simulation({ project, covered, detailed = false }) {
  const { id, title } = project
  const root = useRef(null)
  const [seen, setSeen] = useState(detailed)
  const visible = useInView(root, covered)
  useEffect(() => {
    if (visible) setSeen(true)
  }, [visible])

  const placeholder = <><div className="stage" /><figcaption /></>
  return (
    <figure ref={root} className={'simulation ' + id} aria-label={title + ' simulation'}>
      <ul className="sr-only">
        {flows[id].map(([name, description]) => <li key={name}>{name}. {description}</li>)}
      </ul>
      <Suspense fallback={placeholder}>
        {seen ? <Sequence id={id} detailed={detailed} visible={visible} /> : placeholder}
      </Suspense>
    </figure>
  )
}
