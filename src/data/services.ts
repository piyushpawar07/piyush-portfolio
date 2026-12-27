import type { Service } from '../types/content'

export const services = [
  { id: 'full-stack', name: 'Full Stack Development' },
  { id: 'backend', name: 'Backend & API Development' },
  { id: 'automation', name: 'Business Process Automation' },
  { id: 'ai', name: 'AI Integration' },
] as const satisfies readonly Service[]
