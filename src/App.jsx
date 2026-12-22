import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  Check, Copy, Github, Globe2, Mail, Menu,
  Moon, Plus, Search, Sun, X,
} from 'lucide-react'
import Earth from './Earth'
import { MotionButton, useIntro, useReveals } from './motion'
import ProjectArt from './ProjectArt'
import { email, github, projects } from './projects'

const sections = ['Home', 'Projects', 'About', 'Contact']
const skills = [
  ['Languages', 'Python, JavaScript, Java, SQL'],
  ['Development', 'React, FastAPI, Node.js, Express, REST, WebSockets'],
  ['AI & ML', 'PyTorch, LangGraph, LangChain, SentenceTransformers, YOLOv8, OpenCV'],
  ['Data', 'PostgreSQL, Redis, MongoDB, ChromaDB, DuckDB, MySQL'],
]

function LinkText({ children }) {
  return <span className="roll"><span>{children}</span></span>
}

function Header({ detailOpen, light, onToggleTheme }) {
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
        <a href="#home" className="brand" aria-label="Omkar Shewalkar, home" onClick={() => setMenuOpen(false)} />
        <nav ref={nav} aria-label="Main" id="nav" className={menuOpen ? 'open' : ''}>
          {sections.map(label => (
            <a key={label} href={'#' + label.toLowerCase()} aria-current={active === label ? 'location' : undefined}
              onClick={() => setMenuOpen(false)}><LinkText>{label}</LinkText></a>
          ))}
        </nav>
        <div className="nav-actions">
          {detailOpen ? <span className="motion-placeholder" /> : <MotionButton />}
          <button className="icon" aria-label={'Switch to ' + (light ? 'dark' : 'light') + ' mode'} onClick={onToggleTheme}>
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
    <a href={repo ? github + '/' + repo : github} className={repo ? 'repo' : 'btn outline'} target="_blank" rel="noreferrer">
      <Github size={19} /><LinkText>GitHub</LinkText>
    </a>
  )
}

function Intro({ light }) {
  const { copy, stage } = useIntro()

  return (
    <section className="hero" id="home" aria-labelledby="name">
      <div ref={copy} className="hero-copy" data-reveal={stage}>
        <h1 id="name" aria-label="Omkar Shewalkar">
          {['Omkar', 'Shewalkar'].map((word, index) => (
            <span key={word} aria-hidden="true" className="name-line">
              {index > 0 && ' '}
              {[...word].map((letter, i) => <span key={i} style={{ '--index': i }}>{letter}</span>)}
            </span>
          ))}
        </h1>
        <p className="role">Software development &amp; applied AI</p>
        <p className="intro">I’m a computer science student in Hyderabad, India. I build distributed systems and use machine learning for document search, data analysis, and computer vision.</p>
        <p className="ambition">I want to build software people use every&nbsp;day, in every&nbsp;country that turns into view.</p>
        <div className="actions">
          <a className="btn primary" href="#projects"><LinkText>View projects</LinkText></a>
          <GitHubLink />
        </div>
      </div>
      <Earth light={light} active={stage === 'done'} />
    </section>
  )
}

// Match standalone figures, leaving names like YOLOv8 and AES-256-GCM intact.
const figure = /((?<!\S)\d+(?:[.,–]\d+)*[%+]?)/

function ProjectPoints({ points }) {
  return (
    <ul className="project-points">
      {points.map(point => (
        <li key={point}>
          {point.split(figure).map((part, i) => i % 2 ? <strong key={i}>{part}</strong> : part)}
        </li>
      ))}
    </ul>
  )
}

function ProjectList({ onSelect }) {
  const [category, setCategory] = useState('All')
  const ref = useReveals(category)
  const visible = projects.filter(project => category === 'All' || category === project.category)
  return (
    <section ref={ref} id="projects" className="section" aria-labelledby="work-title">
      <div className="work-header" data-reveal="">
        <h2 id="work-title">Selected projects</h2>
        <div className="filters" role="group" aria-label="Filter projects">
          {['All', 'AI & ML', 'Systems'].map(filter => (
            <button key={filter} aria-pressed={category === filter} onClick={() => setCategory(filter)}>{filter}</button>
          ))}
        </div>
      </div>
      <span role="status" className="sr-only">{visible.length} projects</span>
      <div className="projects">
        {visible.map(project => (
          <article key={project.id} className="project" aria-labelledby={project.id + '-title'}>
            <ProjectArt id={project.id} />
            <div className="project-copy" data-reveal="">
              <h3 id={project.id + '-title'}>{project.title}</h3>
              <ProjectPoints points={project.highlights} />
              <button className="btn outline know-more" onClick={() => onSelect(project)}
                aria-haspopup="dialog" aria-label={'Know more about ' + project.title}>
                <LinkText>Know more</LinkText> <Plus size={17} aria-hidden="true" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

function Dialog({ children, onClose, className, repo }) {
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
        <div className="dialog-controls">
          {repo && <>
            <GitHubLink repo={repo} />
            <MotionButton />
          </>}
          <button className="close icon" onClick={onClose} aria-label="Close"><X /></button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

function ProjectDetails({ project, onClose }) {
  return (
    <Dialog className="details" onClose={onClose} repo={project.repo}>
      <ProjectArt id={project.id} />
      <div className="case-copy">
        <h2 id="dialog-title">{project.title}</h2>
        <p>{project.summary}</p>
        <h3>Measurable impact</h3>
        <ProjectPoints points={project.results} />
        <h3>Technical implementation</h3>
        <ProjectPoints points={project.implementation} />
        <h3>Tech stack</h3>
        <p>{project.stack}</p>
        <h3>Skills</h3>
        <p>{project.skills}</p>
      </div>
    </Dialog>
  )
}

function About() {
  const ref = useReveals()
  return (
    <section ref={ref} className="section about" id="about" aria-labelledby="about-heading">
      <div className="bio">
        <div data-reveal="">
          <h2 id="about-heading">About me</h2>
          <p className="bio-intro">I’m interested in what it takes to make software dependable, from the way a backend handles a failed job to the evidence behind an AI-generated answer.</p>
        </div>
        <div data-reveal="">
          <h3>Software development</h3>
          <p>I work across the stack, building APIs in Python and Node.js and interfaces in React. My messaging app taught me how to keep a user’s online status consistent across multiple connections. In my task scheduler, I used Redis queues and worker leases so another worker could finish a job after a crash.</p>
        </div>
        <div data-reveal="">
          <h3>AI and machine learning</h3>
          <p>In my document search project, I tested how well the chatbot could find the passages it needed to answer a question. Adding keyword search and reranking the results improved retrieval precision by about 35% compared with vector search alone.</p>
          <p>For PPEGuard, I trained a model to detect missing safety equipment. A single incident can span hundreds of video frames, so I grouped consecutive detections into one timestamped event that a reviewer can locate in the footage.</p>
        </div>
      </div>
      <div className="background">
        <div id="education" data-reveal="">
          <h3>Education</h3>
          <p className="degree">B.E. in Computer Science Engineering</p>
          <p>Artificial Intelligence and Machine Learning</p>
          <p>Keshav Memorial Engineering College, Hyderabad</p>
          <p className="education-meta">2023–2027 <span>CGPA 8.34</span></p>
        </div>
        <div id="skills" data-reveal="">
          <h3>Technical skills</h3>
          <dl>
            {skills.map(([label, items]) => <div key={label}><dt>{label}</dt><dd>{items}</dd></div>)}
          </dl>
        </div>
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
  const ref = useReveals()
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
    <footer ref={ref} className="section" id="contact">
      <div className="contact-main" data-reveal="">
        <div>
          <h2>Get in touch</h2>
          <div className="email">
            <a href={'mailto:' + email}>{email}</a>
            <button className="icon" onClick={copy} aria-label="Copy email" title="Copy email">
              {status === 'Copied' ? <Check /> : <Copy />}
            </button>
            <span role="status">{status}</span>
          </div>
        </div>
        <div className="actions">
          <a className="btn primary" href={'mailto:' + email}><Mail size={19} /><LinkText>Email me</LinkText></a>
          <GitHubLink />
        </div>
      </div>
      <div className="footer-bar">
        <a href="#home">© {new Date().getFullYear()} Omkar Shewalkar</a>
        <LocalTime />
        <a href="./earth/credits.txt" target="_blank" rel="noreferrer">Earth imagery credits</a>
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
  const [light, setLight] = useState(document.documentElement.dataset.theme === 'light')
  const [modal, setModal] = useState(null)
  const close = () => setModal(null)

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = light ? 'light' : 'dark'
    document.querySelector('meta[name="theme-color"]').content = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()
    try { localStorage.setItem('theme', light ? 'light' : 'dark') } catch {}
  }, [light])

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
      <Header detailOpen={Boolean(modal && modal !== 'search')} light={light} onToggleTheme={() => setLight(!light)} />
      <main className="wrap" id="main">
        <Intro light={light} />
        <ProjectList onSelect={setModal} />
        <About />
        <Contact openSearch={() => setModal('search')} />
      </main>
      {modal === 'search' && <QuickSearch onClose={close} onSelect={setModal} />}
      {modal && modal !== 'search' && <ProjectDetails project={modal} onClose={close} />}
    </>
  )
}
