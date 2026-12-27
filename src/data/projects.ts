import type { WebUrl } from '../types/content'
import type { SkillName } from './skills'

type Project = {
  id: string
  name: string
  repository: WebUrl
  summary: string
  skills: readonly SkillName[]
  // Tools in a project's stack that are not claimed as individual skills.
  otherTechnologies: readonly string[]
} & (
  | {
      status: 'In development'
      capstone: string
      role: string
      responsibilities: readonly string[]
      supportingWork: string
      demos?: never
    }
  | {
      status: 'Demo available'
      demos: { primary: WebUrl; alternative: WebUrl }
    }
)

export const projects = [
  {
    id: 'techcrm',
    name: 'TechCRM',
    repository: 'https://github.com/CAPSTONE-2026-27/CRM',
    status: 'In development',
    capstone: '2026–2027',
    summary: 'A team-built, AI-assisted CRM for managing leads, sales opportunities, automated workflows, lead scoring and meeting analysis.',
    role: 'RPA Automation Developer',
    responsibilities: [
      'SAP Build Process Automation', 'CRM REST API integration',
      'Frontend development', 'Workflow integration',
    ],
    supportingWork: 'Limited support for generative AI integration.',
    skills: [
      'Java', 'Spring Boot', 'React', 'TypeScript', 'PostgreSQL', 'JWT',
      'REST APIs', 'SAP Build Process Automation', 'Workflow Automation',
    ],
    otherTechnologies: ['XGBoost', 'LLM integration'],
  },
  {
    id: 'yadav-health-diagnostics',
    name: 'Yadav Health Diagnostics',
    repository: 'https://github.com/piyushpawar07/Yadav-Health-Diagnostics',
    status: 'Demo available',
    demos: {
      primary: 'https://yadav-health-diagnostics.netlify.app/',
      alternative: 'https://yadav-health-diagnostics.onrender.com/',
    },
    summary: 'A full-stack laboratory booking app with test browsing, health packages, home sample collection, authentication, role-based access, daily booking limits, server-side pricing, GPS selection, Telegram notifications and report management.',
    skills: [
      'React', 'TypeScript', 'Node.js', 'Express.js', 'MongoDB', 'JWT',
      'REST APIs', 'Role-Based Access Control', 'Netlify', 'Render',
    ],
    otherTechnologies: ['Leaflet'],
  },
  {
    id: 'moodify',
    name: 'Moodify',
    repository: 'https://github.com/piyushpawar07/Moodify',
    status: 'Demo available',
    demos: {
      primary: 'https://harmony-moodify.netlify.app/',
      alternative: 'https://moodify-rv1z.onrender.com/',
    },
    summary: 'A music recommendation app that uses facial expressions to suggest tracks.',
    skills: [
      'React', 'Node.js', 'Express.js', 'MongoDB', 'MediaPipe', 'Redis',
      'JWT', 'Context API', 'SCSS', 'Docker', 'Netlify', 'Render',
    ],
    otherTechnologies: ['ImageKit'],
  },
] as const satisfies readonly Project[]

export function projectsForSkill(name: SkillName) {
  return projects.filter(project => project.skills.some(skill => skill === name))
}
