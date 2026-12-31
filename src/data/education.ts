import type { Degree } from '../types/content'

export const education = [
  {
    institution: 'Rajarambapu Institute of Technology, Sakharale',
    degree: 'B.Tech in Computer Science & Information Technology',
    from: 2023,
    to: 2027,
    cgpa: 9.00,
    scale: 10,
  },
  {
    institution: 'A.K.P College Amarapur',
    degree: 'Higher Secondary Certificate (HSC)',
    from: 2022,
    to: 2023,
    percentage: 74.14,
  },
  {
    institution: 'Shri Mhalsakant Vidyalaya, Shivani',
    degree: 'Secondary School Certificate (SSC)',
    from: 2020,
    to: 2021,
    percentage: 96.20,
  },
] as const satisfies readonly Degree[]
