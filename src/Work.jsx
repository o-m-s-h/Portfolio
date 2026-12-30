import React, { useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Github } from 'lucide-react'
import { useReveals } from './motion'
import { github, projects } from './projects'
import Simulation from './Simulation'
import './work.css'

export const projectUrl = project => '#projects/' + project.repo
const number = project => String(projects.indexOf(project) + 1).padStart(2, '0')

// Keep version numbers and model names intact.
function Metric({ children }) {
  return children.split(/((?<!\S)(?:\d+(?:[.,–]\d+)*[%+]?|Zero))/).map((text, i) =>
    i % 2 ? <strong key={i}>{text}</strong> : text)
}

function SourceLink({ project }) {
  return (
    <a href={github + '/' + project.repo} className="text-link" target="_blank" rel="noreferrer"
      aria-label={project.title + ' on GitHub'}>
      <Github aria-hidden="true" /> GitHub <ArrowUpRight aria-hidden="true" />
    </a>
  )
}

export function ProjectList({ covered, openProject }) {
  const [category, setCategory] = useState('All')
  const root = useReveals(category)
  const visible = projects.filter(project => category === 'All' || category === project.category)
  return (
    <section ref={root} id="projects" aria-labelledby="work-title" tabIndex={-1}>
      <div className="work-header wrap">
        <h2 id="work-title" tabIndex={-1}>Selected <em>projects</em><sup>({String(visible.length).padStart(2, '0')})</sup></h2>
        <div className="filters" role="group" aria-label="Filter projects">
          {['All', 'AI & ML', 'Systems'].map(filter => (
            <button key={filter} aria-pressed={category === filter} onClick={() => setCategory(filter)}>{filter}</button>
          ))}
        </div>
      </div>
      <span role="status" className="sr-only">{visible.length} projects</span>
      <div className="projects">
        {visible.map(project => (
          <article key={project.id} className="project" data-project={project.id} data-reveal="" aria-labelledby={project.id + '-title'}>
            <Simulation project={project} covered={covered} />
            <div className="project-copy">
              <p className="index">{number(project)} <span>/</span> {project.category}</p>
              <h3 id={project.id + '-title'}>
                <a href={projectUrl(project)} aria-haspopup="dialog" onClick={event => openProject(event, project)}>{project.title}</a>
              </h3>
              <p>{project.intro}</p>
              <p className="finding"><Metric>{project.metric}</Metric></p>
              <p className="stack">{project.tools}</p>
              <div className="actions">
                <a className="text-link study-link" href={projectUrl(project)} aria-label={'Read case study for ' + project.title}
                  aria-haspopup="dialog" onClick={event => openProject(event, project)}>Read case study <ArrowRight aria-hidden="true" /></a>
                <SourceLink project={project} />
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

export function CaseStudy({ project, onClose, openProject, covered }) {
  const dialog = useRef(null)
  const next = projects[(projects.indexOf(project) + 1) % projects.length]

  useLayoutEffect(() => {
    const element = dialog.current
    element.showModal()
    const themeColor = document.querySelector('meta[name="theme-color"]')
    const original = themeColor.content
    themeColor.content = getComputedStyle(element).getPropertyValue('--paper').trim()
    return () => {
      themeColor.content = original
      element.close()
    }
  }, [])

  return (
    <dialog ref={dialog} className="case" data-project={project.id} aria-labelledby="case-title"
      onCancel={event => { event.preventDefault(); onClose() }}>
      <div className="case-toolbar">
        <div className="wrap">
          <button onClick={onClose}><ArrowLeft aria-hidden="true" /> Back to projects</button>
          <SourceLink project={project} />
        </div>
      </div>
      <div className="case-body wrap">
        <div className="case-main">
          <p className="index">Case study {number(project)} <span>/</span> {project.category}</p>
          <h1 id="case-title">{project.title}</h1>
          <p className="lead">{project.intro}</p>
          <p>{project.summary}</p>
        </div>
        <Simulation project={project} detailed covered={covered} />
        <div className="case-copy">
          <h2>Evaluation</h2>
          <ul>{project.results.map(item => <li key={item}><Metric>{item}</Metric></li>)}</ul>
          <h2>Implementation</h2>
          <ol>{project.implementation.map(item => <li key={item}>{item}</li>)}</ol>
          <h2>Technology</h2>
          <p>{project.stack}</p>
          <h2>Skills</h2>
          <p>{project.skills}</p>
        </div>
      </div>
      <div className="case-next wrap">
        <a href={projectUrl(next)} onClick={event => openProject(event, next)}>
          <span>Next project</span>{next.title} <ArrowRight aria-hidden="true" />
        </a>
      </div>
    </dialog>
  )
}
