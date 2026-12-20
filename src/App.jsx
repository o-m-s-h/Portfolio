import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  Check, Copy, Github, Globe2, LayoutGrid, List, Mail, Menu,
  Moon, Plus, Search, Sun, X,
} from 'lucide-react'
import logo from './monogram.svg'
import Sculpture from './Sculpture'
import ProjectArt from './ProjectArt'
import { email, github, projects } from './projects'

const sections = ['Home', 'Projects', 'About', 'Contact']
const skills = [
  ['Languages', 'Python, JavaScript, Java, SQL'],
  ['AI & ML', 'PyTorch, LangGraph, LangChain, YOLOv8, OpenCV'],
  ['Backend', 'FastAPI, Node.js, Express, WebSockets, Redis'],
  ['Databases', 'PostgreSQL, MongoDB, ChromaDB, DuckDB, MySQL'],
]

function Header() {
  const [light, setLight] = useState(document.documentElement.dataset.theme === 'light')
  const [menuOpen, setMenuOpen] = useState(false)
  const [active, setActive] = useState('Home')
  const menuButton = useRef(null)
  const nav = useRef(null)

  useEffect(() => {
    if (menuOpen) nav.current.querySelector('a').focus({ preventScroll: true })
  }, [menuOpen])

  useEffect(() => {
    const sectionsOnPage = sections.map(section => document.getElementById(section.toLowerCase()))
    function onScroll() {
      const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3
      const current = sectionsOnPage.findLastIndex(section => section.getBoundingClientRect().top <= window.innerHeight * .35)
      setActive(atBottom ? 'Contact' : sections[Math.max(current, 0)])
    }
    onScroll()
    window.addEventListener('scroll', onScroll)
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = light ? 'light' : 'dark'
    document.querySelector('meta[name="theme-color"]').content = light ? '#fafafa' : '#0b0b0c'
    try { localStorage.setItem('theme', light ? 'light' : 'dark') } catch {}
  }, [light])

  return (
    <header className="header" onKeyDown={event => {
      if (event.key === 'Escape' && menuOpen) {
        setMenuOpen(false)
        menuButton.current.focus()
      }
    }} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false)
    }}>
      <div className="wrap bar">
        <a href="#home" className="brand" aria-label="Omkar Shewalkar, home" onClick={() => setMenuOpen(false)}>
          <img src={logo} alt="" />
        </a>
        <nav ref={nav} aria-label="Main" id="nav" className={menuOpen ? 'open' : ''}>
          {sections.map(label => (
            <a key={label} href={'#' + label.toLowerCase()} aria-current={active === label ? 'location' : undefined}
              onClick={() => setMenuOpen(false)}>{label}</a>
          ))}
        </nav>
        <div className="nav-actions">
          <button className="icon" aria-label={'Switch to ' + (light ? 'dark' : 'light') + ' mode'} onClick={() => setLight(!light)}>
            {light ? <Moon /> : <Sun />}
          </button>
          <button className="icon menu" ref={menuButton} aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen} aria-controls="nav" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  )
}

function GitHubLink({ repo }) {
  return (
    <a href={repo ? github + '/' + repo : github} className="btn outline" target="_blank" rel="noreferrer">
      <Github size={19} />{repo ? 'View on GitHub' : 'GitHub'}
    </a>
  )
}

function Intro() {
  return (
    <section className="hero" id="home" aria-labelledby="name">
      <div className="hero-copy">
        <h1 id="name">Omkar<br />Shewalkar<span>.</span></h1>
        <p>AI/ML engineer based in Hyderabad, India. <br />I build AI agents, search&nbsp;tools, and distributed&nbsp;systems.</p>
        <div className="actions">
          <a className="btn primary" href="#projects">View projects</a>
          <GitHubLink />
        </div>
      </div>
      <Sculpture />
    </section>
  )
}

function ProjectGallery({ onSelect }) {
  const [category, setCategory] = useState('All')
  const [list, setList] = useState(false)
  const visible = projects.filter(project => category === 'All' || category === project.category)
  return (
    <section id="projects" className="section" aria-labelledby="work-title">
      <div className="work-header">
        <h2 id="work-title">Selected projects</h2>
        <div className="controls">
          <div className="filters" role="group" aria-label="Filter projects">
            {['All', 'AI & ML', 'Systems'].map(filter => (
              <button key={filter} aria-pressed={category === filter} onClick={() => setCategory(filter)}>{filter}</button>
            ))}
          </div>
          <div className="layouts" role="group" aria-label="Project layout">
            <button className="icon" aria-label="Grid view" aria-pressed={!list} onClick={() => setList(false)}><LayoutGrid /></button>
            <button className="icon" aria-label="List view" aria-pressed={list} onClick={() => setList(true)}><List /></button>
          </div>
        </div>
      </div>
      <span role="status" className="sr-only">{visible.length} projects</span>
      <div className={list ? 'projects list' : 'projects grid'}>
        {visible.map(project => (
          <article key={project.id} className="project">
            <ProjectArt id={project.id} />
            <div>
              <h3>
                <button onClick={() => onSelect(project)} aria-haspopup="dialog" aria-label={'View ' + project.title + ' details'}>
                  {project.title}<Plus aria-hidden="true" />
                </button>
              </h3>
              <p>{project.summary}</p>
              <div className="project-result">
                <strong>{project.results[0][0]}</strong> {project.results[0][1]}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

function Dialog({ children, onClose, className }) {
  const dialog = useRef(null)
  useLayoutEffect(() => {
    const element = dialog.current
    element.showModal()
    element.querySelector('input')?.focus()
    return () => element.close()
  }, [])
  return (
    <dialog ref={dialog} className={className} aria-labelledby="dialog-title" onCancel={onClose}
      onClick={event => { if (event.target === dialog.current) onClose() }}>
      <div>
        <button className="close icon" onClick={onClose} aria-label="Close"><X /></button>
        {children}
      </div>
    </dialog>
  )
}

function ProjectDetails({ project, onClose }) {
  return (
    <Dialog className="details" onClose={onClose}>
      <ProjectArt id={project.id} detail />
      <div className="case-copy">
        <h2 id="dialog-title">{project.title}</h2>
        <p>{project.summary}</p>
        <h3>Test results</h3>
        <dl>
          {project.results.map(([value, description]) => <div key={value}><dt>{value}</dt><dd>{description}</dd></div>)}
        </dl>
        <h3>How it works</h3>
        {project.implementation.map(([label, text]) => (
          <div className="feature" key={label}>
            <h4>{label}</h4>
            <p>{text}</p>
          </div>
        ))}
        <h3>Built with</h3>
        <p>{project.stack}</p>
        <GitHubLink repo={project.repo} />
      </div>
    </Dialog>
  )
}

function About() {
  return (
    <section className="section about" id="about" aria-labelledby="about-heading">
      <div>
        <h2 id="about-heading">About me</h2>
        <p>I’m studying computer science with a focus on AI and machine learning at Keshav Memorial Engineering College in Hyderabad.</p>
        <p>I test my projects by asking what could go wrong. For my task scheduler, I crashed workers mid-job and checked for duplicate completions. For AI-RAG, I measured how often the chatbot found the right passage.</p>
        <div id="education">
          <h3>B.E. Computer Science Engineering <span>(AI & ML)</span></h3>
          <p>2023–2027 <span>CGPA 8.34</span></p>
        </div>
      </div>
      <div id="skills">
        <h2>Toolkit</h2>
        <dl>
          {skills.map(([label, items]) => <div key={label}><dt>{label}</dt><dd>{items}</dd></div>)}
        </dl>
      </div>
    </section>
  )
}

const hyderabadTime = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' })
function LocalTime() {
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 10000)
    return () => clearInterval(timer)
  }, [])
  return <span className="local-time"><Globe2 size={16} /> Hyderabad, India <time>{hyderabadTime.format(now)} IST</time></span>
}

function Contact({ openSearch }) {
  const [status, setStatus] = useState('')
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
    <footer className="section" id="contact">
      <div className="contact-main">
        <div>
          <h2>Get in touch<span>.</span></h2>
          <div className="email">
            <a href={'mailto:' + email}>{email}</a>
            <button className="icon" onClick={copy} aria-label="Copy email" title="Copy email">
              {status === 'Copied' ? <Check /> : <Copy />}
            </button>
            <span role="status">{status}</span>
          </div>
        </div>
        <div className="actions">
          <a className="btn primary" href={'mailto:' + email}><Mail size={19} /> Email me</a>
          <GitHubLink />
        </div>
      </div>
      <div className="footer-bar">
        <a href="#home">© {new Date().getFullYear()} Omkar Shewalkar</a>
        <LocalTime />
        <button onClick={openSearch}>Quick navigation <kbd>Ctrl K</kbd></button>
      </div>
    </footer>
  )
}

function QuickSearch({ onClose, onSelect }) {
  const [query, setQuery] = useState('')
  const matches = item => item.toLowerCase().includes(query.trim().toLowerCase())
  const destinations = [...sections, 'Skills', 'Education'].filter(matches)
  const results = projects.filter(project => matches(project.title))
  return (
    <Dialog className="search" onClose={onClose}>
      <h2 id="dialog-title" className="sr-only">Quick navigation</h2>
      <label><Search size={18} /><input
        placeholder="Find a section or project" aria-label="Search" value={query} onChange={event => setQuery(event.target.value)}
        onKeyDown={event => {
          if (event.key !== 'Enter') return
          event.preventDefault()
          event.currentTarget.closest('dialog').querySelector('.matches > *')?.click()
        }} /></label>
      <div className="matches">
        {destinations.map(section => <a key={section} href={'#' + section.toLowerCase()} onClick={onClose}>{section}</a>)}
        {results.map(project => <button key={project.id} onClick={() => onSelect(project)}>{project.title}</button>)}
      </div>
      {!destinations.length && !results.length && <p>No matches</p>}
    </Dialog>
  )
}

export default function App() {
  const [modal, setModal] = useState(null)
  const close = () => setModal(null)
  useEffect(() => {
    function shortcut(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setModal(open => open === 'search' ? null : 'search')
      }
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [])
  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <Header />
      <main className="wrap" id="main">
        <Intro />
        <ProjectGallery onSelect={setModal} />
        <About />
        <Contact openSearch={() => setModal('search')} />
      </main>
      {modal === 'search' && <QuickSearch onClose={close} onSelect={setModal} />}
      {modal && modal !== 'search' && <ProjectDetails project={modal} onClose={close} />}
    </>
  )
}
