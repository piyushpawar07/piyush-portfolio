import { ApplicationPreview } from '../components/work/ApplicationPreview'
import { useLayoutEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { ArrowLeft, ArrowRight, ArrowUpRight, Database, Monitor, Server, Workflow, Network } from 'lucide-react'
import { motion } from 'motion/react'
import { Navigation } from '../components/layout/Navigation'
import { ProjectActions, ProjectPreview } from '../components/work/ProjectShowcase'
import { ProjectTechnologies } from '../components/work/ProjectTechnologies'
import { projectPath, projects, type Project } from '../data/projects'
import { studies } from '../data/caseStudies'
import { personal } from '../data/personal'
import { useMotionSettings } from '../hooks/useMotionSettings'
import { reveal, transition } from '../components/animations/motion'
import '../styles/study.css'

const icons = [Monitor, Server, Database, Workflow, Network]

function Architecture({ project }: { project: Project }) {
  const [selected, select] = useState(1)
  const { nodes } = studies[project.id]
  return (
    <div className="diagram">
      <div className="diagram-map">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M16 22H84 M50 22V50 H33V78 M50 50H67V78" fill="none" stroke="currentColor"
            strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
        </svg>
        {nodes.map(([name], i) => {
          const Icon = icons[i] ?? Network
          return <button key={name} type="button" aria-pressed={selected === i} onClick={() => select(i)}>
            <Icon aria-hidden />{name}
          </button>
        })}
      </div>
      <p role="status">{nodes[selected]?.[1]}</p>
    </div>
  )
}

function Study({ project, next }: { project: Project; next: Project }) {
  const { reduced } = useMotionSettings()
  const study = studies[project.id]
  const entrance = reduced ? {} : {
    initial: { opacity: 0, y: 14 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition,
  }
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    document.getElementById('study')?.focus({ preventScroll: true })
    const frame = requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    return () => cancelAnimationFrame(frame)
  }, [])
  return (
    <main id="study" className="page-width study" data-project={project.id} tabIndex={-1}>
      <title>{project.name + ' · Case study · ' + personal.displayName}</title>
      <meta name="description" content={project.summary} />
      <Link className="text-link" to="/#work"><ArrowLeft size={17} /> Back to work</Link>
      <motion.header className="study-intro" {...reveal(reduced, 0, 0.45)}>
        <div>
          <p className="study-label">{project.category}</p>
          <h1><motion.span {...reveal(reduced, 0.06, 0.55, 24)}>{project.name}<em>.</em></motion.span></h1>
          <p className="project-status" data-deployed={project.status === 'Deployed'}>
            {project.status}{project.status === 'In development' && <span>Team capstone · {project.capstone}</span>}
          </p>
          <p>{project.summary}</p>
          <ProjectActions project={project} />
          {project.status === 'Deployed' && <a className="text-link" href={project.demos.alternative} target="_blank" rel="noopener noreferrer">
            Alternative demo on Render <ArrowUpRight size={16} /><span className="sr-only">opens in a new tab</span>
          </a>}
        </div>
        <figure className="project-visual" aria-label={project.name + ' simulated demo'}>
          <ProjectPreview project={project} />
        </figure>
      </motion.header>
      <ApplicationPreview project={project} />
      <motion.section {...entrance}>
        <h2>The problem</h2>
        <div><p>{study.problem}</p>
          <h3>My contribution</h3>
          {project.status === 'In development' && <p className="study-label">{project.role}</p>}
          <p>{project.contribution}</p>
        </div>
      </motion.section>
      <motion.section {...entrance}>
        <div><h2>Architecture</h2><p>Select a component to explore its role.</p></div>
        <Architecture project={project} />
      </motion.section>
      <motion.section {...entrance}>
        <h2>Implementation</h2>
        <div>{study.decisions.map(([title, body]) => <div key={title}><h3>{title}</h3><p>{body}</p></div>)}</div>
      </motion.section>
      <motion.section {...entrance}>
        <h2>Technology stack</h2>
        <ProjectTechnologies technologies={project.primaryTechnologies} />
      </motion.section>
      <Link className="study-next" to={projectPath(next.id)}>
        <span className="study-label">Next project</span>
        {next.name} <ArrowRight aria-hidden />
      </Link>
    </main>
  )
}

export default function CaseStudy() {
  const { slug } = useParams()
  const index = projects.findIndex(item => item.id === slug)
  const project = projects[index]
  if (!project) return <Navigate to="/#work" replace />
  return (
    <div className="portfolio">
      <a className="skip" href="#study">Skip to content</a>
      <Navigation />
      <Study key={slug} project={project} next={projects[index + 1] ?? projects[0]} />
    </div>
  )
}
