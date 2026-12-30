import React from 'react'

// A common axonometric projection keeps the documents, queues and service
// layers on the same drawing plane. Paths below use the projected coordinates.
function Layer({ x, y, r = 53, height = 12, active, children }) {
  const d = r / 2
  return (
    <g transform={`translate(${x} ${y})`} className={active ? 'active-layer' : ''}>
      <path className="side" d={`M${-r} 0L0 ${d}L${r} 0v${height}L0 ${d + height}L${-r} ${height}Z`} />
      <path className="shade" d={`M0 ${d}l${r} ${-d}v${height}l${-r} ${d}Z`} />
      <path className="face" d={`M${-r} 0L0 ${-d}L${r} 0L0 ${d}Z`} />
      <g transform="matrix(.82 .41 -.82 .41 0 0)">{children}</g>
    </g>
  )
}

function Route({ d, active }) {
  return (
    <g>
      <path className="trace" d={d} />
      {active && <path pathLength="100" className="signal" d={d} />}
    </g>
  )
}

function Page({ x, y, active, result, fragments }) {
  return (
    <g transform={`translate(${x} ${y})`} className={active ? 'active-layer' : ''}>
      <g transform="matrix(.87 .44 -.87 .44 0 0)">
        <path className="face" d="M-39 -55H22L39 -38V55H-39Z" />
        <path className="shade" d="M22 -55V-38H39" />
        <path className="heavy" d="M-28 -40H7" />
        {[0, 1, 2].map(i => (
          <g key={i} className={fragments ? 'fragment' : ''} style={{ '--i': i }} transform={`translate(0 ${i * 26 - 23})`}>
            {result && <rect className="highlight" x="-30" y="-5" width={60 - i * 8} height="12" />}
            <path d="M-28 0H25M-28 7H28M-28 14H10" />
          </g>
        ))}
      </g>
    </g>
  )
}

function RAG({ step }) {
  return (
    <>
      <Route d="M102 157L280 68L468 162" active={step === 1 || step === 2} />
      <Route d="M102 157L280 246L468 152" active={step === 1 || step === 2} />
      <path className="guides" d="M222 84V213M338 84V213M280 55V26M280 252V280" />
      {[0, 1, 2].map(i => <Page key={i} x={102} y={193 - 21*i} active={step === 0 && i === 2} fragments={step === 1 && i === 2} />)}
      <Layer x={280} y={203} r={62} active={step === 2}>
        {[0, 1, 2, 3, 4, 5].map(i => <path key={i} className="heavy" d={`M-23 ${-22 + 9*i}h${[34,27,46,32,41,20][i]}`} />)}
      </Layer>
      <Layer x={280} y={82} r={62} active={step === 2}>
        {Array.from({ length: 25 }, (_, i) => (
          <circle key={i} className={i % 3 === 0 ? 'mark' : 'point'} cx={i % 5 * 11 - 22} cy={Math.floor(i / 5) * 11 - 22} r={i % 3 === 0 ? 3.7 : 2} />
        ))}
      </Layer>
      <g transform="translate(280 142)" className={step === 3 ? 'active-layer' : ''}>
        {[2, 1, 0].map(i => <path key={i} className="face rank" style={{ '--i': i }}
          d={`M-40 ${i*12 - 15}l25 -12.5 55 27.5 -25 12.5Z`} />)}
        <path className="heavy" d="M-26 -15L14 5" />
      </g>
      <Page x={458} y={168} active={step === 4 || step === 5} result />
      <g transform="translate(483 112)" className={step === 5 ? 'active-layer' : ''}>
        <path className="face" d="M-30 -17H30V16H-9L-19 26V16H-30Z" />
        {[-12, 0, 12].map(x => <circle key={x} className="mark" cx={x} cy="0" r="2.6" />)}
      </g>
    </>
  )
}

function Data({ step }) {
  return (
    <>
      <Route d="M98 145L190 191L280 146" active={step === 0 || step === 1} />
      <Route d="M280 146L370 101L462 147" active={step >= 3} />
      <Layer x={98} y={159} r={71} active={step === 0 || step === 1}>
        <path d="M-28 -20H28V14H-4L-15 25V14H-28Z" />
        <path className="heavy" d="M-18 -8H16M-18 2H5" />
      </Layer>
      <g className={step >= 2 && step < 5 ? 'active-layer' : ''}>
        {[185, 147, 109].map((y, i) => (
          <g key={y} transform={`translate(280 ${y})`}>
            <path className="side" d="M-56 0V26A56 23 0 0 0 56 26V0" />
            <ellipse className="face" rx="56" ry="23" />
            {i === 2 && <path d="M-26 -4L-34 0L-26 4M26 -4L34 0L26 4M9 -10L-9 10" className="heavy" />}
            {[-33, -23, -13].map(x => <circle key={x} className="mark" cx={x} cy={36-x*x*.004} r="2.3" />)}
          </g>
        ))}
      </g>
      <Layer x={462} y={195} r={79} />
      {[0, 1, 2, 3].map((i) => {
        const h = [74, 103, 44, 62][i]
        return <g key={i} className="bar-lift" style={{ '--i': i }}>
          <Layer x={427 + i*23} y={178 + i*11.5 - h} r={17} height={h} active={step === 5} />
        </g>
      })}
    </>
  )
}

function Scheduler({ step }) {
  const failed = step === 4 || step === 5
  return (
    <>
      <Route d="M90 162L171 202L265 155" active={step < 3} />
      <Route d="M265 155L348 113L438 158" active={step === 3 || step === 6} />
      <Route d="M265 155L365 205L481 147V90" active={step === 3 || step === 5} />
      <Route d="M265 155L393 219" active={step === 3 || step === 6} />
      <Route d="M439 158L481 137V90" active={step === 5} />
      {[0, 1, 2].map(i => <g key={i} className="queue" style={{ '--i': i }}>
        <Layer x={64 + i * 32} y={154 - 16*i} r={24} height={22} active={step === 0} />
      </g>)}
      {[189, 155, 121].map((y, i) => (
        <Layer key={y} x={259} y={y} r={64} height={21} active={step === 2 || step === 1 && i === 2}>
          {[0, 1, 2].map(j => <rect key={j} className="shade" x={-26 + j*19} y="-22" width="12" height="44" />)}
        </Layer>
      ))}
      {[[481, 75], [438, 141], [393, 207]].map(([x, y], i) => (
        <g key={x} className={failed && i === 1 ? 'interrupted' : ''}>
          <Layer x={x} y={y} r={44} height={31} active={step === 3 || step === 5 && i === 0 || step === 6}>
            {failed && i === 1 ? <path className="heavy" d="M-12 -12L12 12M-12 12L12 -12" /> :
              step === 6 ? <path className="heavy" d="M-13 1L-4 10L15 -10" /> :
              <><rect x="-13" y="-13" width="26" height="26" /><rect className="shade" x="-8" y="-8" width="16" height="16" /></>}
          </Layer>
          <path className="heavy" d={`M${x+9} ${y+30}l23 -11.5`} />
        </g>
      ))}
    </>
  )
}

function Chat({ step }) {
  return (
    <>
      <Route d="M85 172L182 220L280 171" active={step === 1 || step === 2} />
      <Route d="M280 171L378 220L475 172" active={step === 1 || step === 4} />
      <Route d="M280 161V78" active={step === 3 || step === 5} />
      {[192, 158].map(y => <Layer key={y} x={280} y={y} r={63} height={22} active={step === 2 || step === 4}>
        <path className="heavy" d="M-22 -15H21M-22 0H21M-22 15H21" />
      </Layer>)}
      {[96, 83, 70].map(y => <Layer key={y} x={280} y={y} r={40} height={9} active={step === 3 || step === 5} />)}
      {[85, 475].map((x, i) => (
        <g key={x} transform={`translate(${x} 142)`} className={step === 0 || step === (i ? 4 : 2) ? 'active-layer' : ''}>
          <Layer x={0} y={49} r={66} />
          <g transform={`matrix(1 ${i ? -.36 : .36} 0 1 0 -13)`}>
            <rect className="side" x="-46" y="-61" width="92" height="123" rx="4" />
            <rect className="face" x="-51" y="-58" width="92" height="123" rx="4" />
            <circle className={step === 5 && !i ? 'offline' : 'mark'} cx="-34" cy="-41" r="5" />
            <path d="M-21 -41H14M-51 -26H40" />
            <path className="shade" d="M-37 -13H8V6H-28L-37 13Z" />
            <path className="highlight" d="M-14 22H26V49L18 41H-14Z" />
          </g>
        </g>
      ))}
    </>
  )
}

function Safety({ step }) {
  return (
    <>
      <Route d="M83 154L171 198L258 154" active={step <= 1} />
      <Route d="M302 154L389 198L477 154" active={step >= 2} />
      {[0, 1, 2].map(i => (
        <g key={i} transform={`translate(${65 + i*13} ${131 + i*11}) skewY(20)`} className={step === 0 ? 'active-layer' : ''}>
          <rect className="face" x="-53" y="-34" width="106" height="68" />
          <path className="shade" d="M-9 -15L15 0L-9 15Z" />
        </g>
      ))}
      <g transform="translate(280 151)" className={step === 1 || step === 2 ? 'active-layer' : ''}>
        <path d="M-81 -56V-81H-56M56 -81H81V-56M81 56V81H56M-56 81H-81V56" />
        <path className="face" d="M-55 17Q-54 -39 0 -40Q54 -39 55 17Q0 34 -55 17Z" />
        <path className="shade" d="M-10 8L-14 -39Q0 -48 14 -39L10 8Z" />
        <path className="side" d="M-55 17Q0 34 55 17L67 27Q0 50 -67 27Z" />
        <path d="M-41 7L-36 -18M41 7L36 -18" className="heavy" />
        <path d="M-88 0H88" className="scan" />
      </g>
      <Page x={461} y={157} active={step >= 3} result />
    </>
  )
}

const drawings = { rag: RAG, analyst: Data, scheduler: Scheduler, chat: Chat, ppe: Safety }

export default function Drawing({ id, step }) {
  const Scene = drawings[id]
  return (
    <svg viewBox="0 0 560 290" className="drawing" fill="none" stroke="currentColor" strokeLinejoin="round">
      <path className="guides" d="M-60 141L280 311L620 141M-60 170L280 0L620 170M-60 62L480 332M80 332L620 62M280 -20V320" />
      <Scene step={step} />
    </svg>
  )
}
