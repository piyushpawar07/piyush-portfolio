import { motion } from 'motion/react'
import { projects } from '../../data/projects'
import { useMotionSettings } from '../../hooks/useMotionSettings'
import { ease } from '../animations/motion'
import { Container } from '../layout/Container'
import { ProjectShowcase } from '../work/ProjectShowcase'
import '../../styles/work.css'

export function WorkSection() {
  const { reduced } = useMotionSettings()

  return (
    <section id="work" className="work" tabIndex={-1} aria-labelledby="work-heading">
      <Container>
        <motion.header className="work-heading"
          initial={reduced ? false : { opacity: 0, y: 16 }}
          {...(reduced && { animate: { opacity: 1, y: 0 } })}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ ease, duration: reduced ? 0 : 0.55 }}
          viewport={{ once: true }}>
          <div>
            <p className="work-label">01 / SELECTED WORK</p>
            <h2 id="work-heading">Projects<span className="text-accent">.</span></h2>
          </div>
          <p className="work-intro">
            A selection of applications I've built across full-stack development, business automation and AI integration.
          </p>
        </motion.header>
        {projects.map((project, index) => (
          <ProjectShowcase project={project} number={index + 1} key={project.id} />
        ))}
      </Container>
    </section>
  )
}
