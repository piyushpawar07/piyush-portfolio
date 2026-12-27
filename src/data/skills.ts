export const skillGroups = {
  Languages: ['Java', 'JavaScript', 'TypeScript'],
  Frontend: ['React', 'HTML5', 'CSS3', 'SCSS', 'Context API'],
  Backend: ['Node.js', 'Express.js', 'Spring Boot', 'REST APIs'],
  'Database and caching': ['MongoDB', 'PostgreSQL', 'SQL', 'Redis'],
  Authentication: ['JWT', 'Role-Based Access Control'],
  'AI and automation': [
    'MediaPipe', 'Generative AI Fundamentals', 'SAP BTP',
    'SAP Build Process Automation', 'Workflow Automation',
  ],
  'Cloud and DevOps': [
    'Microsoft Azure', 'AWS', 'Amazon EC2', 'Amazon ECR', 'Amazon ECS',
    'Application Load Balancer', 'Amazon VPC', 'Security Groups', 'Target Groups',
    'Docker', 'Netlify', 'Render',
  ],
  'Developer tools': ['Git', 'GitHub', 'Postman', 'npm'],
  'Computer science': ['DSA', 'OOP', 'DBMS'],
} as const

export type SkillGroup = keyof typeof skillGroups
export type SkillName = (typeof skillGroups)[SkillGroup][number]
export type Skill = {
  [Group in SkillGroup]: { group: Group; name: (typeof skillGroups)[Group][number] }
}[SkillGroup]
