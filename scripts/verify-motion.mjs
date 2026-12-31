import { settleSpheres } from './settle-spheres.mjs'
/* global document, window, requestAnimationFrame, scrollY, innerHeight, innerWidth */
import { createRequire } from 'node:module'
import { preview } from 'vite'
import assert from 'node:assert/strict'

const { chromium } = createRequire(new URL('../.cache/browser/package.json', import.meta.url))('playwright-core')
const base = 'http://127.0.0.1:4236'
const server = await preview({ preview: { host: '127.0.0.1', port: 4236, strictPort: true } })
const browser = await chromium.launch({ channel: 'chrome' })

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  const issues = []
  page.on('pageerror', error => issues.push(error.message))
  page.on('console', msg => { if (['error','warning'].includes(msg.type())) issues.push(msg.text()) })
  page.on('request', req => { if (!req.url().startsWith(base + '/')) issues.push(req.url()) })
  page.on('response', res => { if (res.status() >= 400) issues.push(res.url()) })
  await page.goto(base, { waitUntil: 'networkidle' })
  const label = page.locator('.hero-actions .button-content')
  await label.hover({ position: { x: 10, y: 8 } })
  await page.waitForTimeout(380)
  const travel = () => label.evaluate(e => {
    const rect = e.getBoundingClientRect()
    const control = e.parentElement.getBoundingClientRect()
    return Math.hypot(rect.x + rect.width/2 - control.x - control.width/2,
      rect.y + rect.height/2 - control.y - control.height/2)
  })
  const displacement = await travel()
  assert(displacement > 0.5 && displacement <= 5)
  await page.mouse.move(0,0)
  await page.waitForTimeout(720)
  assert(await travel() < 0.2)

  const field = page.locator('.sphere-field')
  const center = () => field.evaluate(e => e.scrollIntoView({ behavior: 'instant', block: 'center' }))
  await center()
  await settleSpheres(page)
  assert.equal(await field.locator('button').count(), 18)
  const progress = await page.locator('.scroll-progress').evaluate(e => {
    const box = e.getBoundingClientRect()
    return [box.height, box.width / innerWidth, scrollY / (document.documentElement.scrollHeight - innerHeight)]
  })
  assert.equal(progress[0], 2)
  assert(Math.abs(progress[1] - progress[2]) < 0.002)

  // Measure actual transform changes. Read geometry once, outside the timed loop.
  const sample = await field.evaluate(el => new Promise(resolve => {
    const buttons = [...el.querySelectorAll('button')]
    const radii = buttons.map(b => parseFloat(b.style.width) / 2)
    const { width, height } = el.getBoundingClientRect()
    const changes = buttons.map(() => 0)
    let previous = []
    let collisions = 0, escaped = 0, jump = 0, longestStill = 0
    const frames = []
    let start, last, lastMove
    function measure(now) {
      if (start === undefined) start = last = lastMove = now
      else frames.push(now - last)
      last = now
      const current = buttons.map((b,i) => {
        const [x,y] = b.style.transform.split('(')[1].split(',').map(parseFloat)
        const r = radii[i]
        if (x < 0 || y < 0 || x+2*r > width || y+2*r > height) escaped++
        if (previous.length) {
          const distance = Math.hypot(previous[i].x-x-r, previous[i].y-y-r)
          jump = Math.max(jump, distance)
          if (distance > 0.005) { changes[i]++; lastMove = now }
        }
        return { x:x+r, y:y+r, r }
      })
      for (let i=0; i<current.length; i++) {
        const a = current[i]
        for (let j=i+1; j<current.length; j++) {
          const b = current[j]
          if ((a.x-b.x)**2 + (a.y-b.y)**2 < (a.r+b.r)**2) collisions++
        }
      }
      previous = current
      longestStill = Math.max(longestStill, now - lastMove)
      if (now-start < 60000) return requestAnimationFrame(measure)
      frames.sort((a,b)=>a-b)
      resolve({
        elapsed: now-start, frames: frames.length, fps: frames.length*1000/(now-start),
        p95: frames[Math.floor(frames.length*0.95)], over33ms: frames.filter(ms=>ms>33.4).length,
        leastUpdates: Math.min(...changes), longestStill, jump, collisions, escaped,
      })
    }
    requestAnimationFrame(measure)
  }))
  console.log('Visible field sample', sample)
  assert(sample.elapsed >= 60000 && sample.collisions === 0 && sample.escaped === 0)
  assert(sample.leastUpdates > 60 && sample.longestStill < 500 && sample.jump < 4)

  const pose = () => field.evaluate(e => [...e.children].map(b => b.style.transform).join('|'))
  const still = async () => {
    await page.waitForTimeout(180)
    const start = await pose()
    await page.waitForTimeout(360)
    assert.equal(await pose(), start)
  }
  const first = field.locator('button').first()
  const rect = await first.boundingBox()
  await page.mouse.move(rect.x+rect.width/2,rect.y+rect.height/2)
  await page.waitForTimeout(200)
  const pinned = await first.getAttribute('style')
  await page.waitForTimeout(450)
  assert.equal(await first.getAttribute('style'), pinned)
  await page.mouse.click(rect.x+rect.width/2,rect.y+rect.height/2)
  assert.equal(await first.getAttribute('aria-pressed'), 'true')
  await page.mouse.move(0,0)
  await page.evaluate(() => {
    Object.defineProperty(document,'hidden',{configurable:true,value:true})
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await still()
  const hidden = await pose()
  await page.evaluate(() => {
    delete document.hidden
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await page.waitForTimeout(300)
  assert.notEqual(await pose(), hidden)
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await still()
  await center()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await still()
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.locator('#services').evaluate(e => e.scrollIntoView({behavior:'instant'}))
  await page.locator('#services').evaluate(e => {
    const rows = e.querySelectorAll('summary')
    for (const index of [0,1,0,3,2,1,2]) rows[index].click()
  })
  await page.waitForTimeout(550)
  const open = page.locator('details[open]')
  assert.equal(await open.count(), 1)
  assert.equal(await open.locator('a').getAttribute('href'), '/projects/techcrm')
  assert(await open.locator('a').isVisible())
  await open.locator('summary').press('Enter')
  assert.equal(await open.count(), 0)
  assert.deepEqual(issues, [])
  console.log('PASS progress, magnetic return, stable click, visibility, offscreen, reduced motion and rapid service switching')
} finally {
  await browser.close()
  server.httpServer.close()
}
