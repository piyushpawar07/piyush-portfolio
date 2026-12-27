import type { WebUrl } from '../types/content'
import type { SkillName } from './skills'

export type ProjectTechnology = SkillName | 'Leaflet'
type ProjectDefinition = {
  id: string
  name: string
  category: string
  repository: WebUrl
  summary: string
  contribution: string
  primaryTechnologies: readonly [
    ProjectTechnology, ProjectTechnology, ProjectTechnology,
    ProjectTechnology, ProjectTechnology, ProjectTechnology,
  ]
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
      status: 'Deployed'
      demos: { primary: WebUrl; alternative: WebUrl }
    }
)

export const projects = [
  {
    id: 'techcrm',
    name: 'TechCRM',
    category: 'Enterprise Software / RPA / AI',
    repository: 'https://github.com/CAPSTONE-2026-27/CRM',
    status: 'In development',
    capstone: '2026–2027',
    summary: 'An AI-assisted CRM platform designed to manage leads, sales opportunities and customer interactions while automating repetitive business workflows.',
    contribution: 'Responsible for SAP Build Process Automation integration, connecting CRM REST APIs with automated lead validation, meeting scheduling and proposal generation workflows. Also contributing to frontend development and selected Generative AI integration tasks.',
    primaryTechnologies: ['Java', 'Spring Boot', 'React', 'PostgreSQL', 'SAP Build Process Automation', 'REST APIs'],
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
    category: 'Healthcare / Full Stack',
    repository: 'https://github.com/piyushpawar07/Yadav-Health-Diagnostics',
    status: 'Deployed',
    demos: {
      primary: 'https://yadav-health-diagnostics.netlify.app/',
      alternative: 'https://yadav-health-diagnostics.onrender.com/',
    },
    summary: 'A diagnostic laboratory booking platform that enables patients to browse medical tests, schedule laboratory or home sample collection and access digital reports.',
    contribution: 'Developed the full-stack application, including authentication, booking APIs, server-side pricing, location selection, report management and administrative workflows.',
    primaryTechnologies: ['React', 'TypeScript', 'Node.js', 'Express.js', 'MongoDB', 'Leaflet'],
    skills: [
      'React', 'TypeScript', 'Node.js', 'Express.js', 'MongoDB', 'JWT',
      'REST APIs', 'Role-Based Access Control', 'Netlify', 'Render',
    ],
    otherTechnologies: ['Leaflet'],
  },
  {
    id: 'moodify',
    name: 'Moodify',
    category: 'Computer Vision / Full Stack',
    repository: 'https://github.com/piyushpawar07/Moodify',
    status: 'Deployed',
    demos: {
      primary: 'https://harmony-moodify.netlify.app/',
      alternative: 'https://moodify-rv1z.onrender.com/',
    },
    summary: 'A music recommendation application that uses real-time facial expression analysis to suggest music based on detected expressions.',
    contribution: 'Developed the MERN application, integrated MediaPipe facial expression detection and implemented Redis-backed authentication functionality.',
    primaryTechnologies: ['React', 'Node.js', 'MongoDB', 'MediaPipe', 'Redis', 'Docker'],
    skills: [
      'React', 'Node.js', 'Express.js', 'MongoDB', 'MediaPipe', 'Redis',
      'JWT', 'Context API', 'SCSS', 'Docker', 'Netlify', 'Render',
    ],
    otherTechnologies: ['ImageKit'],
  },
] as const satisfies readonly ProjectDefinition[]

export type Project = (typeof projects)[number]
export type ProjectSlug = Project['id']

export function projectPath(slug: ProjectSlug) {
  return `/projects/${slug}` as const
}

export function projectsForSkill(name: SkillName) {
  return projects.filter(project => project.skills.some(skill => skill === name))
}
