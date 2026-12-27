import { Coffee, Leaf, Map, Power } from 'lucide-react'
import type { Project, ProjectTechnology } from '../../data/projects'
import { skillIcons } from '../../data/skillIcons'

function TechnologyIcon({ name }: { name: ProjectTechnology }) {
  switch (name) {
    case 'React':
      return (
        <svg viewBox="-12 -12 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
          <circle r="1.8" fill="currentColor" stroke="none" />
          {[0, 60, 120].map(angle => <ellipse key={angle} rx="11" ry="4.25" transform={`rotate(${angle})`} />)}
        </svg>
      )
    case 'TypeScript':
      return <span className="ts-mark">TS</span>
    case 'Node.js':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 1.5 21 7v10l-9 5.5L3 17V7Z M8.5 16V9l7 6V8" />
        </svg>
      )
    case 'Java': return <Coffee />
    case 'Spring Boot': return <Power />
    case 'MongoDB': return <Leaf />
    case 'Leaflet': return <Map />
    default: {
      const Symbol = skillIcons[name].symbol
      return <Symbol />
    }
  }
}

export function ProjectTechnologies({ technologies }: { technologies: Project['primaryTechnologies'] }) {
  return (
    <ul className="project-stack" aria-label="Main technologies">
      {technologies.map(name => (
        <li key={name}>
          <span aria-hidden="true"><TechnologyIcon name={name} /></span>
          {name}
        </li>
      ))}
    </ul>
  )
}
