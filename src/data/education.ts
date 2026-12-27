import type { Degree } from '../types/content'

export const education = [
  {
    institution: 'Rajarambapu Institute of Technology, Sakharale',
    degree: 'B.Tech in Computer Science & IT',
    from: 2023,
    to: 2027,
    cgpa: 9.00,
    scale: 10,
  },
] as const satisfies readonly Degree[]
