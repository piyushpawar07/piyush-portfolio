import { spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, renameSync } from 'node:fs'
import { dirname } from 'node:path'

const files = {
  'profile.webp': 'images',
  'resume.pdf': 'resume',
  'azure-certificate.pdf': 'certificates',
}

function archive(destination) {
  if (!existsSync(destination)) return
  mkdirSync('.cache', { recursive: true })
  const backup = mkdtempSync('.cache/orphaned-asset-')
  renameSync(destination, backup + '/' + destination.split('/').pop())
}

for (const [name, folder] of Object.entries(files)) {
  const source = `source-assets/${name}`
  const destination = `public/${folder}/${name}`
  if (!existsSync(source)) {
    console.warn(`Missing ${source}. Check public assets before release.`)
    // Vite copies all of public into dist. Keep an orphaned copy recoverable but private.
    archive(destination)
    continue
  }
  mkdirSync(dirname(destination), { recursive: true })
  copyFileSync(source, destination)
}
mkdirSync('public/projects', { recursive: true })

const preview = 'public/certificates/azure-certificate.webp'
if (!existsSync('source-assets/azure-certificate.pdf')) {
  archive(preview)
} else {
  const result = spawnSync('python', ['scripts/certificate-preview.py'], { timeout: 30000 })
  if (result.status !== 0) {
    archive(preview)
    console.warn('Certificate preview unavailable. Install PyMuPDF and Pillow for Python. The PDF is unchanged.')
  }
}
