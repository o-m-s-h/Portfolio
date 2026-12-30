import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import {
  ArrowDown, ArrowUp, ArrowUpRight, Check, Copy, Github,
  Globe2, Menu, Moon, Search, Sun, X,
} from 'lucide-react'
import { MotionButton, useMotion, useReveals } from './motion'
import { email, github, projects, resume } from './projects'
import Sculpture from './Sculpture'
import { CaseStudy, ProjectList, projectUrl } from './Work'

const sections = ['Home', 'Projects', 'About', 'Contact']
const skills = [
  ['Languages', 'Python, JavaScript, Java, SQL'],
  ['Development', 'React, FastAPI, Node.js, Express, REST, WebSockets'],
  ['AI & ML', 'PyTorch, LangGraph, LangChain, SentenceTransformers, YOLOv8, OpenCV'],
  ['Data', 'PostgreSQL, Redis, MongoDB, ChromaDB, DuckDB, MySQL'],
]

function ResumeLink({ className = 'text-link' }) {
  return <a className={className} href={resume} target="_blank" rel="noreferrer">Résumé <ArrowUpRight aria-hidden="true" /></a>
}

function Header({ dark, toggleTheme }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [active, setActive] = useState('Home')
  const button = useRef(null)
  const nav = useRef(null)

  useEffect(() => {
    if (!menuOpen) return
    nav.current.querySelector('a').focus({ preventScroll: true })
    const closeOutside = event => {
      if (!nav.current.contains(event.target) && !button.current.contains(event.target)) setMenuOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [menuOpen])

  useEffect(() => {
    const targets = sections.map(section => document.getElementById(section.toLowerCase()))
    function update() {
      const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3
      const index = targets.findLastIndex(node => node.getBoundingClientRect().top <= window.innerHeight * .34)
      setActive(bottom ? 'Contact' : sections[Math.max(0, index)])
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return (
    <header className="header" onKeyDown={event => {
      if (event.key === 'Escape' && menuOpen) {
        setMenuOpen(false)
        button.current.focus()
      }
    }} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false)
    }}>
      <div className="wrap bar">
        <a href="#home" className="brand" aria-label="Omkar Shewalkar, home" onClick={() => setMenuOpen(false)} />
        <nav ref={nav} id="nav" className={menuOpen ? 'open' : ''} aria-label="Main">
          {sections.map(label => (
            <a key={label} href={'#' + label.toLowerCase()} aria-current={active === label ? 'location' : undefined}
              onClick={() => setMenuOpen(false)}>{label}</a>
          ))}
        </nav>
        <div className="nav-actions">
          <button className="icon theme" aria-label={'Switch to ' + (dark ? 'light' : 'dark') + ' mode'} onClick={toggleTheme}>
            {dark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
          </button>
          <ResumeLink className="resume" />
          <button className="icon menu" ref={button} aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen} aria-controls="nav" onClick={() => setMenuOpen(value => !value)}>
            {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  )
}

const hyderabadTime = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' })
function LocalTime() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setTimeout(() => setNow(new Date()), 60000 - Date.now() % 60000)
    return () => clearTimeout(timer)
  }, [now])
  return (
    <div className="local-time">
      <Globe2 aria-hidden="true" size={16} /> Hyderabad, India <span aria-hidden="true">/</span>
      <time>{hyderabadTime.format(now)} IST</time>
    </div>
  )
}

function Intro({ dark, covered }) {
  return (
    <section id="home" className="hero wrap" aria-labelledby="name" tabIndex={-1}>
      <div className="hero-copy">
        <p className="eyebrow">Software engineering &amp; applied AI</p>
        <h1 id="name">Omkar <em>Shewalkar</em></h1>
        <p className="intro">I’m a computer science student building distributed systems and AI tools for document search, data analysis, and computer vision.</p>
        <div className="actions">
          <a className="primary" href="#projects">View projects <ArrowDown aria-hidden="true" /></a>
          <a className="text-link" href={github} target="_blank" rel="noreferrer"><Github aria-hidden="true" /> GitHub <ArrowUpRight aria-hidden="true" /></a>
        </div>
      </div>
      <Sculpture dark={dark} covered={covered} />
      <LocalTime />
    </section>
  )
}

function About() {
  const ref = useReveals()
  return (
    <section className="about" id="about" aria-labelledby="about-heading" tabIndex={-1}>
      <div className="wrap about-body" ref={ref}>
        <div className="bio" data-reveal="">
          <h2 id="about-heading">About <em>me</em></h2>
          <p className="lead">I’m interested in what makes software dependable, from the way a backend handles a failed job to the evidence behind an AI-generated answer.</p>
          <p>I study computer science in Hyderabad, India. I build APIs in Python and Node.js and interfaces in React. My messaging app taught me how to keep a user’s online status consistent across multiple connections. In my task scheduler, I used Redis queues and worker leases so another worker could finish a job after a crash.</p>
          <p>In my document search project, I tested whether the chatbot could find the passages it needed. Adding keyword search and reranking improved retrieval precision by about 35% over vector search alone.</p>
          <p>For PPEGuard, I trained a model to detect missing safety equipment. I grouped consecutive detections into one timestamped event so a reviewer could find each incident in the footage.</p>
          <ResumeLink />
        </div>
        <div className="background">
          <div id="education" tabIndex={-1} data-reveal="">
            <h3>Education</h3>
            <p className="degree">B.E. in Computer Science Engineering</p>
            <p>Artificial Intelligence and Machine Learning</p>
            <p>Keshav Memorial Engineering College, Hyderabad</p>
            <p className="education-meta">2023–2027 <span>CGPA 8.34</span></p>
          </div>
          <div id="skills" tabIndex={-1} data-reveal="">
            <h3>Technical skills</h3>
            <dl>
              {skills.map(([label, items]) => <div key={label}><dt>{label}</dt><dd>{items}</dd></div>)}
            </dl>
          </div>
        </div>
      </div>
    </section>
  )
}

function Contact({ openSearch }) {
  const [status, setStatus] = useState('')
  const ref = useReveals()
  useEffect(() => {
    if (!status) return
    const timer = setTimeout(() => setStatus(''), 2500)
    return () => clearTimeout(timer)
  }, [status])

  async function copy() {
    try {
      await navigator.clipboard.writeText(email)
      setStatus('Copied')
    } catch {
      setStatus('Select the email address to copy it manually')
    }
  }

  return (
    <footer ref={ref} className="wrap" id="contact" aria-labelledby="contact-heading" tabIndex={-1}>
      <div className="contact-main" data-reveal="">
        <div>
          <h2 id="contact-heading">Get in <em>touch</em></h2>
          <div className="email">
            <a href={'mailto:' + email}>{email}</a>
            <button className="icon" onClick={copy} aria-label="Copy email" title="Copy email">
              {status === 'Copied' ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
            </button>
            <span role="status">{status}</span>
          </div>
        </div>
        <div className="actions">
          <a className="text-link" href={github} target="_blank" rel="noreferrer">GitHub <ArrowUpRight aria-hidden="true" /></a>
          <ResumeLink />
        </div>
        <LocalTime />
      </div>
      <div className="footer-bar">
        <a href="#home">© {new Date().getFullYear()} Omkar Shewalkar</a>
        <button onClick={openSearch}>Quick navigation <kbd>Ctrl K</kbd></button>
        <MotionButton withText />
        <a href="#home">Back to top <ArrowUp aria-hidden="true" size={16} /></a>
      </div>
    </footer>
  )
}

function QuickSearch({ close, openProject, openSection }) {
  const [query, setQuery] = useState('')
  const dialog = useRef(null)
  useLayoutEffect(() => {
    const element = dialog.current
    element.showModal()
    element.querySelector('input').focus()
    return () => element.close()
  }, [])
  const matches = item => item.toLowerCase().includes(query.trim().toLowerCase())
  const destinations = [...sections, 'Skills', 'Education'].filter(matches)
  const results = projects.filter(project => matches(project.title + ' ' + project.repo + ' ' + project.stack))
  return (
    <dialog ref={dialog} className="search" aria-label="Quick navigation" onCancel={close}
      onClick={event => { if (event.target === dialog.current) close() }}>
      <div>
        <div className="search-top">
          <Search aria-hidden="true" size={19} />
          <input placeholder="Find a section or project" aria-label="Search" value={query}
            onChange={event => setQuery(event.target.value)} onKeyDown={event => {
              if (event.key !== 'Enter') return
              event.preventDefault()
              dialog.current.querySelector('.matches a')?.click()
            }} />
          <button className="icon" onClick={close} aria-label="Close search"><X aria-hidden="true" /></button>
        </div>
        <div className="matches">
          {destinations.map(section => <a key={section} href={'#' + section.toLowerCase()} onClick={openSection}>{section}</a>)}
          {results.map(project => <a key={project.id} href={projectUrl(project)}
            onClick={event => openProject(event, project)}>{project.title}<ArrowUpRight aria-hidden="true" size={15} /></a>)}
          {!destinations.length && !results.length && <p role="status">No matches</p>}
        </div>
      </div>
    </dialog>
  )
}

const projectAtUrl = () => projects.find(project => projectUrl(project) === window.location.hash)
const title = document.title

export default function App() {
  const [dark, setDark] = useState(document.documentElement.dataset.theme === 'dark')
  const [project, setProject] = useState(projectAtUrl)
  const [search, setSearch] = useState(false)
  const { paused } = useMotion()
  const covered = Boolean(project || search)

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    document.querySelector('meta[name="theme-color"]').content = getComputedStyle(document.documentElement).getPropertyValue('--paper').trim()
    try { localStorage.setItem('theme', dark ? 'dark' : 'light') } catch {}
  }, [dark])

  useEffect(() => {
    // On a fresh load the browser may look for a fragment before React
    // mounts its target. Let fonts settle and respect restored scroll positions.
    const hash = window.location.hash
    const target = document.getElementById(hash.slice(1))
    if (!target) return
    let cancelled = false
    document.fonts.ready.then(() => {
      if (!cancelled && window.location.hash === hash && !window.scrollY) {
        target.scrollIntoView({ behavior: 'instant' })
      }
    })
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    document.title = project ? project.title + ' — Omkar Shewalkar' : title
  }, [project])

  // A shared drawing links the preview to the full page. Plain hash links
  // still work without the View Transitions API or on a direct visit.
  const sync = useCallback(() => {
    const next = projectAtUrl()
    function commit() {
      setSearch(false)
      setProject(projectAtUrl())
    }
    if (paused || search || !document.startViewTransition || Boolean(next) === Boolean(project)) {
      commit()
      return
    }
    const preview = document.querySelector('.project .' + (next || project).id + ' .stage')
    const rect = preview?.getBoundingClientRect()
    if (!rect || rect.top >= innerHeight || rect.bottom < 0) {
      commit()
      return
    }
    preview.dataset.shared = ''
    const transition = document.startViewTransition(() => flushSync(commit))
    transition.finished.finally(() => { delete preview.dataset.shared })
  }, [project, paused, search])

  useEffect(() => {
    function shortcut(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearch(open => !open)
      }
    }
    window.addEventListener('keydown', shortcut)
    window.addEventListener('hashchange', sync)
    return () => {
      window.removeEventListener('keydown', shortcut)
      window.removeEventListener('hashchange', sync)
    }
  }, [sync])

  function openProject(event, next) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    setSearch(false)
    if (next === project) return
    if (project) history.replaceState(history.state, '', projectUrl(next))
    else history.pushState({ fromPortfolio: true }, '', projectUrl(next))
    sync()
  }

  function openSection(event) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const target = document.getElementById(event.currentTarget.hash.slice(1))
    // Release both focus traps before the native anchor navigation.
    flushSync(() => {
      setSearch(false)
      setProject(undefined)
    })
    target.focus({ preventScroll: true })
  }

  function closeProject() {
    if (history.state?.fromPortfolio) {
      history.back()
    } else {
      // Direct link with no previous portfolio entry.
      history.replaceState(null, '', '#projects')
      setProject(undefined)
      requestAnimationFrame(() => {
        document.getElementById('projects').scrollIntoView({ behavior: 'instant' })
        document.getElementById('work-title').focus({ preventScroll: true })
      })
    }
  }

  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <Header dark={dark} toggleTheme={() => setDark(value => !value)} />
      <main id="main" tabIndex={-1}>
        <Intro dark={dark} covered={covered} />
        <ProjectList covered={covered} openProject={openProject} />
        <About />
      </main>
      <Contact openSearch={() => setSearch(true)} />
      {project && <CaseStudy key={project.id} project={project} covered={search} onClose={closeProject} openProject={openProject} />}
      {search && <QuickSearch close={() => setSearch(false)} openProject={openProject} openSection={openSection} />}
    </>
  )
}
