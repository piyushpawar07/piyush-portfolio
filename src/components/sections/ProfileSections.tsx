import { useState } from 'react'
import { ArrowRight, Pause, Play, Plus } from 'lucide-react'
import { Link } from 'react-router'
import { skillGroups, type SkillGroup, type SkillName } from '../../data/skills'
import { skillIcons } from '../../data/skillIcons'
import { projectPath, projectsForSkill } from '../../data/projects'
import { education } from '../../data/education'
import { services } from '../../data/services'
import { useMotionSettings } from '../../hooks/useMotionSettings'
import { useSpheres } from '../../hooks/useSpheres'
import { Container } from '../layout/Container'
import '../../styles/profile.css'

const featured: SkillName[] = ['React','Java','TypeScript','Node.js','Docker','PostgreSQL','Spring Boot',
  'JavaScript','MongoDB','Git','Microsoft Azure','AWS','Redis','SCSS','GitHub','HTML5','Postman']
const all = Object.values(skillGroups).flat()
const groups = ['Featured', 'All skills', ...Object.keys(skillGroups)] as const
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
  const [group, setGroup] = useState('Featured')
  const [selected, select] = useState<SkillName | null>(null)
  const [list, setList] = useState(false)
  const [paused, pause] = useState(false)
  const { reduced } = useMotionSettings()
  const field = useSpheres(group + list, paused || list)
  const names = group === 'Featured' ? featured : group === 'All skills' ? all : skillGroups[group as SkillGroup]
  const category = (Object.keys(skillGroups) as SkillGroup[]).find(key =>
    skillGroups[key].some(name => name === selected))
  const related = selected ? projectsForSkill(selected) : []

  return (
    <div className="skills">
      <div className="skill-tools">
        <h3>Technical skills</h3>
        <select aria-label="Filter skills by category" value={group} onChange={event => {
          setGroup(event.target.value)
          select(null)
        }}>
          {groups.map(label => <option key={label}>{label}</option>)}
        </select>
        <button type="button" onClick={() => setList(!list)}>{list ? 'Sphere view' : 'List view'}</button>
        {!list && !reduced && <button type="button" aria-label={paused ? 'Resume motion' : 'Pause motion'}
          onClick={() => pause(!paused)}>{paused ? <Play /> : <Pause />}</button>}
      </div>
      <div className="skill-space" data-all={group === 'All skills'}>
        <div ref={field} className="sphere-field" hidden={list} role="group" aria-label="Select a technology">
          {!list && names.map(name => (
            <button type="button" key={name} className="sphere" aria-label={name}
              aria-pressed={selected === name} onClick={() => select(name)}>
              <span className="pearl"><Logo name={name} /></span>
              <span className="sphere-tip" aria-hidden>{name}</span>
            </button>
          ))}
        </div>
        {list && <div className="skill-list">{names.map(name => (
          <button key={name} type="button" aria-pressed={selected === name} onClick={() => select(name)}>
            <Logo name={name} />{name}
          </button>
        ))}</div>}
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
            <span className="work-label">{names.length} / {all.length} skills</span>
            <h4>Explore my stack.</h4>
            <p>Select a technology to see where I’ve used it. Choose All skills to explore the full collection.</p>
          </>}
        </div>
      </div>
    </div>
  )
}

export function About() {
  const [degree] = education
  return (
    <section className="profile-section" id="about" tabIndex={-1} aria-labelledby="about-title">
      <Container>
        <div className="profile-copy">
          <div><p className="work-label">ABOUT</p><h2 id="about-title">About me<span>.</span></h2></div>
          <div>
            <p>I’m Piyush, a full stack developer from Kadegaon, Maharashtra. I’m studying for a {degree.degree} at {degree.institution}.</p>
            <p>I’m especially interested in what happens after someone clicks a button. That’s taken me from designing booking APIs to connecting CRM workflows with SAP automation and exploring generative AI.</p>
          </div>
        </div>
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

export function Services() {
  return (
    <section className="profile-section" id="services" tabIndex={-1} aria-labelledby="services-title">
      <Container>
        <p className="work-label">SERVICES</p>
        <h2 id="services-title">What I do<span>.</span></h2>
        {services.map(({ id, name }, i) => (
          <details key={id} name="service">
            <summary><span className="work-label">0{i + 1}</span>{name}<Plus aria-hidden /></summary>
            <p>{offerings[id]}</p>
          </details>
        ))}
      </Container>
    </section>
  )
}
