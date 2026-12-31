import { motion, type Variants } from 'motion/react'
import { Link } from 'react-router'
import { projectPath } from '../../data/projects'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import type { Project, ProjectSlug } from '../../data/projects'
import { useMotionSettings } from '../../hooks/useMotionSettings'
import { ease, stagger, transition } from '../animations/motion'
import { ButtonLink } from '../common/Button'
import { GitHubMark } from '../common/GitHubMark'
import { ProjectTechnologies } from './ProjectTechnologies'
import { TechCRMPreview } from './TechCRMPreview'
import { DiagnosticsPreview } from './DiagnosticsPreview'
import { MoodifyPreview } from './MoodifyPreview'
import '../../styles/project-previews.css'

const previews = {
  techcrm: TechCRMPreview,
  'yadav-health-diagnostics': DiagnosticsPreview,
  moodify: MoodifyPreview,
} satisfies Record<ProjectSlug, React.ComponentType>

const appear: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition },
}

const previewEntrance: Variants = {
  hidden: { opacity: 0, scale: 0.99, y: 10 },
  visible: { opacity: 1, scale: 1, y: 0, transition: { ease, duration: 0.54 } },
}

// Clear any pending entrance when the motion preference changes mid-session.
const immediate: Variants = {
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0 } },
}

export function ProjectPreview({ project }: { project: Project }) {
  const Preview = previews[project.id]
  return <Preview />
}

export function ProjectActions({ project }: { project: Project }) {
  return (
    <div className="project-actions">
      {project.status === 'Deployed' && (
        <ButtonLink href={project.demos.primary} target="_blank" rel="noopener noreferrer">
          Live demo <span className="sr-only">for {project.name} (opens in a new tab)</span>
          <ArrowUpRight size={17} aria-hidden />
        </ButtonLink>
      )}
      <ButtonLink variant="secondary" href={project.repository} target="_blank" rel="noopener noreferrer">
        <GitHubMark /> GitHub <span className="sr-only">repository for {project.name} (opens in a new tab)</span>
        <ArrowUpRight size={16} aria-hidden />
      </ButtonLink>
    </div>
  )
}

export function ProjectShowcase({ project, number }: { project: Project; number: number }) {
  const { reduced } = useMotionSettings()
  const heading = `${project.id}-title`
  const content = reduced ? immediate : appear

  return (
    <motion.article className="showcase" aria-labelledby={heading}
      initial={reduced ? false : 'hidden'} whileInView="visible"
      {...(reduced && { animate: 'visible' })}
      viewport={{ once: true, margin: '0px 0px 64px 0px' }} variants={reduced ? {} : stagger}>
      <header className="project-heading">
        <motion.div className="project-meta" variants={content}>
          <span className="project-number">{String(number).padStart(2, '0')}</span>
          <span>{project.category}</span>
        </motion.div>
        <motion.div variants={content}>
          <h3 id={heading}>{project.name}</h3>
          <p className="project-status" data-deployed={project.status === 'Deployed'}>
            {project.status}
            {project.status === 'In development' && <span>Team capstone · {project.capstone}</span>}
          </p>
        </motion.div>
      </header>
      <motion.figure className="project-visual" variants={reduced ? immediate : previewEntrance}
        aria-label={`${project.name} interactive demo with simulated data`}>
        <ProjectPreview project={project} />
      </motion.figure>
      <div className="project-copy">
        <motion.p className="project-summary" variants={content}>{project.summary}</motion.p>
        <motion.div className="contribution" variants={content}>
          <h4>My contribution</h4>
          <p>{project.contribution}</p>
        </motion.div>
        <motion.div variants={content}>
          <ProjectTechnologies technologies={project.primaryTechnologies} />
        </motion.div>
        <motion.div variants={content}>
          <ProjectActions project={project} />
          <Link className="study-link text-link" to={projectPath(project.id)} state={{ fromWork: heading }} aria-label={'View case study for ' + project.name}>
            View case study <ArrowRight size={17} aria-hidden />
          </Link>
        </motion.div>
      </div>
    </motion.article>
  )
}
