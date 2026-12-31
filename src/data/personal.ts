import type { Personal } from '../types/content'

export const displayName = 'Piyush Pawar'

export const personal = {
  fullName: 'Piyush Dhairyashil Pawar',
  displayName,
  role: 'Full Stack Developer',
  additionalRoles: ['Backend Developer', 'Generative AI Intern'],
  location: 'Kadegaon, Maharashtra, India',
  email: 'piyushpawar7090@gmail.com',
  availability: 'Available for internships & full-time roles',
  contactIntro: "I'm currently open to internships and full-time opportunities in full-stack development, backend engineering and generative AI.",
  introduction: "I build full-stack applications, develop backend APIs and automate business workflows. I'm also exploring how generative AI can improve everyday software.",
  achievement: 'Runner-up at Zonal Level Table Tennis Championship.',
  portrait: { src: '/images/profile.webp', width: 390, height: 480 },
  resume: '/resume/resume.pdf',
} as const satisfies Personal
