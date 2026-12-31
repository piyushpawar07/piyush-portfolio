import { useState } from 'react'
import {
  ArrowRight, AudioLines, BrainCircuit, Braces, CalendarCheck, ChevronDown, Database, Monitor,
  ScanFace, Server, ShieldCheck, UserPlus, Workflow,
} from 'lucide-react'
import { motion } from 'motion/react'
import { inView } from '../animations/motion'
import { useMotionSettings } from '../../hooks/useMotionSettings'
import { Link } from 'react-router'
import { skillGroups, type SkillGroup, type SkillName } from '../../data/skills'
import { skillIcons } from '../../data/skillIcons'
import { projectPath, projects, projectsForSkill } from '../../data/projects'
import { services } from '../../data/services'
import { useSpheres } from '../../hooks/useSpheres'
import { Container } from '../layout/Container'
import '../../styles/profile.css'

const featured: SkillName[] = ['React','Java','TypeScript','Node.js','Docker','PostgreSQL','Spring Boot',
  'JavaScript','MongoDB','Git','Microsoft Azure','AWS','Redis','SCSS','GitHub','HTML5','Postman','SAP Build Process Automation']
const context: Record<SkillGroup,string> = {
  Languages: 'Writing application logic across client and server.',
  Frontend: 'Building interfaces and managing browser state.',
  Backend: 'Designing services and connecting applications through APIs.',
  'Database and caching': 'Storing, querying and caching application data.',
  Authentication: 'Managing user identity and access to protected resources.',
  'AI and automation': 'Connecting model outputs and business workflows to applications.',
  'Cloud and DevOps': 'Packaging, deploying and networking application services.',
  'Developer tools': 'Managing source code, dependencies and API testing.',
  'Computer science': 'Reasoning about data, program structure and persistence.',
}

function Logo({ name }: { name: SkillName }) {
  const item = skillIcons[name]
  if ('brand' in item && item.brand !== 'ecr') {
    return <img src={'/skills/' + item.brand + '.svg'} alt="" draggable={false} />
  }
  return <item.symbol aria-hidden />
}

function Skills() {
  const [selected, select] = useState<SkillName | null>(null)
  const field = useSpheres()
  const category = (Object.keys(skillGroups) as SkillGroup[]).find(key =>
    skillGroups[key].some(name => name === selected))
  const related = selected ? projectsForSkill(selected) : []

  return (
    <div className="skills">
      <h3>Technical skills</h3>
      <div className="skill-space">
        <div ref={field} className="sphere-field" role="group" aria-label="Select a technology">
          {featured.map(name => (
            <button type="button" key={name} className="sphere" aria-label={name}
              aria-pressed={selected === name} onClick={() => select(name)}>
              <span className="pearl"><Logo name={name} /></span>
              <span className="sphere-tip" aria-hidden>{name}</span>
            </button>
          ))}
        </div>
        <div className="skill-detail" aria-live="polite">
          {selected && category ? <>
            <span className="work-label">{category}</span>
            <h4>{selected}</h4>
            <p>{context[category]}</p>
            {related.length > 0 ? related.map(project => (
              <Link key={project.id} className="text-link" to={projectPath(project.id)}>
                {project.name}<ArrowRight size={16} />
              </Link>
            )) : <p>No featured project linked yet.</p>}
          </> : <>
            <h4>Explore my stack.</h4>
            <p>Select a technology to see where I’ve used it.</p>
          </>}
        </div>
      </div>
    </div>
  )
}

export function About() {
  const { reduced } = useMotionSettings()
  return (
    <section className="profile-section" id="about" tabIndex={-1} aria-labelledby="about-title">
      <Container>
        <motion.div className="profile-copy" {...inView(reduced)}>
          <div><p className="work-label">ABOUT</p><h2 id="about-title">About me<span>.</span></h2></div>
          <div>
            <p>I’m Piyush, a full stack developer from Kadegaon, Maharashtra. I’m studying computer science and information technology.</p>
            <p>I’m especially interested in what happens after someone clicks a button. That’s taken me from designing booking APIs to connecting CRM workflows with SAP automation and exploring generative AI.</p>
          </div>
        </motion.div>
        <Skills />
      </Container>
    </section>
  )
}

const offerings = {
  'full-stack': 'I build responsive React and TypeScript interfaces and connect them to backend services, from test catalogs to appointment booking.',
  backend: 'I design REST APIs with Node.js, Express or Spring Boot, including authentication, role checks and server-side validation.',
  automation: 'I connect business applications to SAP Build Process Automation for tasks such as lead validation and meeting scheduling.',
  ai: 'I integrate existing models into applications, from MediaPipe expression analysis to supporting generative AI features in CRM workflows.',
}

const examples = {
  'full-stack': { project: 'yadav-health-diagnostics', stages: [Monitor, Server, Database] },
  backend: { project: 'yadav-health-diagnostics', stages: [Braces, ShieldCheck, Database] },
  automation: { project: 'techcrm', stages: [UserPlus, Workflow, CalendarCheck] },
  ai: { project: 'moodify', stages: [ScanFace, BrainCircuit, AudioLines] },
} as const

export function Services() {
  const { reduced } = useMotionSettings()
  return (
    <section className="profile-section" id="services" tabIndex={-1} aria-labelledby="services-title">
      <Container>
        <motion.div {...inView(reduced)}>
          <p className="work-label">SERVICES</p>
          <h2 id="services-title">What I do<span>.</span></h2>
        </motion.div>
        {services.map(({ id, name }, i) => {
          const example = examples[id]
          const project = projects.find(item => item.id === example.project)!
          return (
            <details key={id} name="service">
              <summary><span className="work-label">0{i + 1}</span>{name}<ChevronDown aria-hidden /></summary>
              <div className="service-body">
                <div>
                  <p>{offerings[id]}</p>
                  <Link className="text-link service-link" to={projectPath(project.id)}>
                    {project.name} case study <ArrowRight size={16} aria-hidden />
                  </Link>
                </div>
                <div className="service-flow" aria-hidden>
                  {example.stages.map((Icon, index) => (
                    <span key={index}><Icon size={22} /></span>
                  ))}
                </div>
              </div>
            </details>
          )
        })}
      </Container>
    </section>
  )
}
