import type { Social } from '../types/content'
import { personal } from './personal'

export const socials = [
  { name: 'GitHub', href: 'https://github.com/piyushpawar07' },
  { name: 'LinkedIn', href: 'https://linkedin.com/in/piyushpawar7' },
] as const satisfies readonly Social[]

export const contactLinks = [
  ...socials,
  { name: 'Email', href: `mailto:${personal.email}` },
] as const
