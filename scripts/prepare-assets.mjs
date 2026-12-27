import { copyFileSync, existsSync, mkdirSync, mkdtempSync, renameSync } from 'node:fs'
import { dirname } from 'node:path'

const files = {
  'profile.webp': 'images',
  'resume.pdf': 'resume',
  'azure-certificate.pdf': 'certificates',
}

for (const [name, folder] of Object.entries(files)) {
  const source = `source-assets/${name}`
  const destination = `public/${folder}/${name}`
  if (!existsSync(source)) {
    console.warn(`Missing ${source}. Check public assets before release.`)
    // Vite copies all of public into dist. Keep an orphaned copy recoverable but private.
    if (existsSync(destination)) {
      mkdirSync('.cache', { recursive: true })
      const backup = mkdtempSync('.cache/orphaned-asset-')
      renameSync(destination, `${backup}/${name}`)
      console.warn(`Moved the previous public copy to ${backup}/${name}.`)
    }
    continue
  }
  mkdirSync(dirname(destination), { recursive: true })
  copyFileSync(source, destination)
}
mkdirSync('public/projects', { recursive: true })
