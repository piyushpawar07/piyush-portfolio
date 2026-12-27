import { useRef, useState } from 'react'
import { ArrowUpRight, Maximize2, X } from 'lucide-react'
import { motion } from 'motion/react'
import type { Project, ProjectSlug } from '../../data/projects'
import { useMotionSettings } from '../../hooks/useMotionSettings'
import { transition } from '../animations/motion'
import '../../styles/application-preview.css'

const descriptions = {
  techcrm: 'TechCRM dashboard with lead pipeline stages and RPA activity. Lead details and financial values are masked.',
  'yadav-health-diagnostics': 'Yadav Diagnostics homepage with test search, catalog access and home collection steps.',
  moodify: 'Moodify landing page showing the expression-based recommendation introduction and sign-in options.',
} satisfies Record<ProjectSlug, string>

export function ApplicationPreview({ project }: { project: Project }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [zoom, setZoom] = useState(false)
  const { reduced } = useMotionSettings()
  const src = '/projects/' + project.id + '-homepage.webp'
  const alt = descriptions[project.id]
  const crm = project.id === 'techcrm'
  return (
    <motion.section className="application" aria-label="Application Preview"
      initial={reduced ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }} transition={transition} viewport={{ once: true }}>
      <div>
        <h2>Application Preview</h2>
        {project.status === 'Deployed' ?
          <a className="text-link" href={project.demos.primary} target="_blank" rel="noopener noreferrer">
            View Live Application <ArrowUpRight aria-hidden size={16} />
          </a> : <p>Lead details and amounts hidden for privacy.</p>}
      </div>
      <button type="button" aria-haspopup="dialog" className="capture" onClick={() => dialog.current?.showModal()}>
        <span><i aria-hidden />Expand preview <Maximize2 size={16} aria-hidden /></span>
        <img src={src} alt={alt} loading="lazy" width={crm ? 1902 : 1440} height={crm ? 901 : 960} />
      </button>
      <dialog ref={dialog} aria-label={project.name + ' application preview'} onClose={() => setZoom(false)}>
        <div>
          <button type="button" onClick={() => setZoom(!zoom)}>{zoom ? 'Fit to screen' : 'Actual size'}</button>
          <button type="button" aria-label="Close preview" onClick={() => dialog.current?.close()}><X /></button>
        </div>
        <div className="capture-scroll" tabIndex={0}>
          <img src={src} alt={alt} loading="lazy" data-zoom={zoom} />
        </div>
      </dialog>
    </motion.section>
  )
}
