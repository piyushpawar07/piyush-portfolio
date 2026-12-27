export type WebUrl = `https://${string}`
export type FilePath<T extends string> = `/${string}.${T}`

export interface Personal {
  fullName: string
  displayName: string
  role: string
  additionalRoles: readonly string[]
  location: string
  email: `${string}@${string}`
  availability: string
  introduction: string
  achievement: string
  portrait: { src: FilePath<'webp'>; width: number; height: number }
  resume: FilePath<'pdf'>
}

export interface Degree {
  institution: string
  degree: string
  from: number
  to: number
  cgpa: number
  scale: number
}

export interface Certification {
  name: string
  exam: string
  issued: `${number}-${number}-${number}`
  file: FilePath<'pdf'>
}

export type Section = 'home' | 'about' | 'work' | 'services' | 'contact'
export type SectionLink = { [Id in Section]: { label: Capitalize<Id>; href: `#${Id}` } }[Section]
export interface Service {
  id: string
  name: string
}

export interface Social {
  name: 'GitHub' | 'LinkedIn'
  href: WebUrl
}
