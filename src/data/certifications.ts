import type { Certification } from '../types/content'

export const certifications = [
  {
    name: 'Microsoft Certified: Azure Fundamentals',
    exam: 'AZ-900',
    issued: '2025-06-28',
    file: '/certificates/azure-certificate.pdf',
  },
] as const satisfies readonly Certification[]
