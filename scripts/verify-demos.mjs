// Run after npm run build. Reuse the portfolio's local Playwright Core and Chrome.
// Browser globals inside Playwright evaluation callbacks.
/* global window, document, innerHeight, innerWidth, scrollY, getComputedStyle */
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(new URL('../.cache/browser/package.json', import.meta.url))('playwright-core')
const dir = '.cache/phase3b/states'
mkdirSync(dir, { recursive: true })
const sizes = [[1440, 900], [320, 568], [375, 812], [390, 844], [768, 1024], [1024, 768], [1366, 768], [1920, 1080]]
const errors = []
const url = 'http://127.0.0.1:4199'
const button = (scope, name) => scope.getByRole('button', { name, exact: true })
const center = locator => locator.evaluate(el => {
  const header = document.querySelector('.site-header').offsetHeight
  const box = el.getBoundingClientRect()
  const gap = Math.max(0, (innerHeight - header - box.height) / 2)
  window.scrollTo({ top: scrollY + box.top - header - gap, behavior: 'instant' })
})
const focused = locator => locator.evaluate(el => el === document.activeElement)
const pressed = async locator => assert.equal(await locator.getAttribute('aria-pressed'), 'true')

async function checkBounds(page) {
  const issues = await page.evaluate(() => {
    const bad = []
    if (document.documentElement.scrollWidth > innerWidth) bad.push('horizontal scroll')
    for (const demo of document.querySelectorAll('.illustration')) {
      const box = demo.getBoundingClientRect()
      for (const el of demo.querySelectorAll('button, select, strong, .preview-heading, .flow-status, .mix, .sound-wave, .booking-panel')) {
        const rect = el.getBoundingClientRect()
        if (getComputedStyle(el).visibility === 'hidden') continue
        if (rect.left < box.left || rect.right > box.right || rect.top < box.top || rect.bottom > box.bottom) {
          bad.push(el.outerHTML.slice(0, 140))
        }
      }
    }
    return bad
  })
  assert.deepEqual(issues, [])
}

async function animations(page) {
  const crm = page.locator('.crm')
  const run = crm.locator('.demo-primary')
  const reset = button(crm, 'Reset workflow')
  const nodes = crm.locator('.flow-map button')
  const states = () => nodes.evaluateAll(list => list.map(node => node.dataset.state))
  const signal = crm.locator('.flow-map g path').first()
  await center(crm)
  await page.waitForTimeout(950)
  for (const [i, hint] of ['CRM API', 'SAP automation', 'AI-assisted', 'available meeting', 'proposal draft', 'contract template', 'activates a profile'].entries()) {
    const node = nodes.nth(i)
    await node.focus()
    await page.keyboard.press('Enter')
    await pressed(node)
    assert.match(await crm.locator('[role=status]').textContent(), new RegExp(hint))
    assert(await node.evaluate(el => getComputedStyle(el).outlineStyle !== 'none'))
  }
  await run.dblclick()
  await page.waitForFunction(() => Number(document.querySelector('.flow-map g path').getAttribute('stroke-dashoffset')) < -0.3)
  await crm.screenshot({ path: dir + '/signal.png' })
  await center(page.locator('h1'))
  await page.waitForTimeout(180)
  const before = await states()
  await page.waitForTimeout(1450)
  assert.deepEqual(await states(), before)
  await center(crm)
  await crm.getByText(/Example complete/).waitFor()
  assert.deepEqual(await states(), Array(7).fill('done'))
  assert.equal(await crm.locator('b').innerText(), '85/100')
  await page.waitForTimeout(500)
  await crm.screenshot({ path: dir + '/completed.png' })
  await button(crm, 'Replay').click()
  assert.equal((await states())[0], 'active')
  await reset.click()
  await page.waitForTimeout(1400)
  assert.deepEqual(await states(), Array(7).fill('waiting'))
  assert.equal(await signal.getAttribute('stroke-dashoffset'), '0.1')
  await button(crm, 'Invalid lead').click()
  await run.click()
  await crm.getByText(/Review required/).waitFor()
  assert.deepEqual(await states(), ['done', 'error', 'waiting', 'waiting', 'waiting', 'waiting', 'waiting'])
  await page.waitForTimeout(500)
  await crm.screenshot({ path: dir + '/review.png' })
  await button(crm, 'Valid lead').click()
  await run.click()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await crm.getByText(/Example complete/).waitFor({ timeout: 1000 })
  await reset.click()
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  console.log('PASS workflow, repeat, reset, keyboard, live preference, offscreen pause')

  const mood = page.locator('.moodify')
  await center(mood)
  await page.waitForTimeout(950)
  const sample = () => mood.locator('.sound-wave g g').innerHTML()
  await button(mood, 'Neutral').click()
  await page.waitForTimeout(450)
  const initial = await sample()
  await page.waitForTimeout(220)
  assert.notEqual(await sample(), initial)
  await button(mood, 'Pause waveform').click()
  await page.waitForTimeout(100)
  const paused = await sample()
  await page.waitForTimeout(320)
  assert.equal(await sample(), paused)
  await mood.screenshot({ path: dir + '/focus.png' })
  await button(mood, 'Resume waveform').click()
  await page.waitForTimeout(220)
  assert.notEqual(await sample(), paused)
  await button(mood, 'Replay waveform').click()
  await page.waitForTimeout(400)
  await center(crm)
  await page.waitForTimeout(200)
  const hidden = await sample()
  await page.waitForTimeout(380)
  assert.equal(await sample(), hidden)
  await center(mood)
  for (const name of ['Sad', 'Happy', 'Neutral', 'Happy', 'Sad']) await button(mood, name).click()
  await page.waitForTimeout(750)
  assert.match(await mood.innerText(), /Calm mix/)
  await mood.screenshot({ path: dir + '/calm.png' })
  await button(mood, 'Animate waveform').waitFor()
  console.log('PASS procedural wave, pause, resume, replay, auto-stop, rapid input, offscreen pause')

  const lab = page.locator('.diagnostics')
  await center(lab)
  await lab.getByRole('combobox').focus()
  await page.keyboard.press('End')
  assert.equal(await lab.locator('select').inputValue(), 'Glucose')
  await button(lab, 'Preview booking').press('Enter')
  await page.waitForTimeout(550)
  await lab.screenshot({ path: dir + '/confirmation.png' })
  await button(lab.locator('.booking-panel'), 'Reset booking').press('Space')
  assert(await focused(button(lab, 'Preview booking')))
  assert.equal(await lab.locator('select').inputValue(), 'Blood count')
}

async function exercise(page, width) {
  const tap = locator => width <= 768 ? locator.tap() : locator.click()
  const crm = page.locator('.crm')
  const lab = page.locator('.diagnostics')
  const mood = page.locator('.moodify')
  const capture = async (demo, name) => {
    await checkBounds(page)
    if ([1440, 320, 390].includes(width)) {
      await center(demo)
      await demo.screenshot({ path: dir + '/' + width + '-' + name + '.png' })
    }
  }
  const heights = () => page.locator('.illustration').evaluateAll(list => list.map(el => el.offsetHeight))
  const before = await heights()
  await tap(button(crm, 'Invalid lead'))
  await tap(button(crm, 'Run workflow'))
  assert.match(await crm.innerText(), /Review required/)
  await capture(crm, 'invalid')
  await tap(button(crm, 'Valid lead'))
  await tap(button(crm, 'Run workflow'))
  assert.match(await crm.innerText(), /Example complete/)
  await capture(crm, 'valid')
  await tap(button(crm, 'Reset workflow'))

  await lab.getByLabel('Sample test').selectOption('Lipid panel')
  assert(await button(lab, 'Sun, June 7').isDisabled())
  await tap(button(lab, 'Fri, June 12'))
  await tap(button(lab, '2 PM'))
  await tap(button(lab, 'Lab visit'))
  await capture(lab, 'selection')
  await tap(button(lab, 'Preview booking'))
  const panel = lab.locator('.booking-panel')
  assert.match(await panel.innerText(), /Simulated confirmation[\s\S]*Lipid panel · 12 Jun · 2 PM[\s\S]*Lab visit/)
  assert(await focused(button(lab, 'Back to booking')))
  await capture(lab, 'booking')
  await page.keyboard.press('Escape')
  assert(await focused(button(lab, 'Preview booking')))
  await tap(button(lab, 'View report'))
  assert.match(await panel.innerText(), /Fictional report/)
  await capture(lab, 'report')
  await tap(button(lab, 'Back to booking'))
  assert(await focused(button(lab, 'View report')))
  await tap(button(lab, 'Reset booking'))
  assert.equal(await lab.locator('select').inputValue(), 'Blood count')
  for (const name of ['Wed, June 10', '9 AM', 'Home collection']) await pressed(button(lab, name))

  const scales = new Set()
  for (const [name, mix] of [['Neutral', 'Focus'], ['Sad', 'Calm'], ['Happy', 'Upbeat']]) {
    await tap(button(mood, name))
    await pressed(button(mood, name))
    assert.match(await mood.innerText(), new RegExp(mix + ' mix'))
    scales.add(await mood.locator('.sound-wave g g').getAttribute('style'))
    await capture(mood, name)
  }
  assert.equal(scales.size, 3)
  assert.equal(await mood.locator('.wave-controls').count(), 0)
  assert.deepEqual(await heights(), before)
  console.log('PASS', width, 'reduced motion, workflow outcomes, booking, report, reset, expressions, bounds and heights')
}

const server = await preview({ preview: { host: '127.0.0.1', port: 4199, strictPort: true } })
let browser
try {
  browser = await chromium.launch({ channel: 'chrome' })
  for (const [width, height] of sizes) {
    const page = await browser.newPage({
      viewport: { width, height }, hasTouch: width <= 768, isMobile: width <= 768,
      reducedMotion: width === 1440 ? 'no-preference' : 'reduce',
    })
    page.setDefaultTimeout(11000)
    page.on('pageerror', e => errors.push(e.message))
    page.on('console', m => { if (['error', 'warning'].includes(m.type())) errors.push(m.text()) })
    page.on('request', r => { if (!r.url().startsWith(url + '/')) errors.push(r.url()) })
    page.on('requestfailed', r => errors.push(r.url()))
    page.on('response', r => { if (r.status() >= 400) errors.push(r.url()) })
    await page.goto(url + '/#work', { waitUntil: 'networkidle' })
    await page.evaluate(() => document.fonts.ready)
    if (width === 1440) {
      await animations(page)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.waitForTimeout(200)
    }
    await exercise(page, width)
    if (width === 390) {
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      const mood = page.locator('.moodify')
      await button(mood, 'Neutral').tap()
      await page.waitForTimeout(650)
      await button(mood, 'Pause waveform').tap()
      await center(mood)
      await mood.screenshot({ path: dir + '/390-focus.png' })
      await button(mood, 'Replay waveform').tap()
      await button(mood, 'Pause waveform').waitFor()
      await checkBounds(page)
    }
    await page.close()
  }
  assert.deepEqual(errors, [])
  console.log('PASS no external requests, failed requests, console warnings or errors')
} finally {
  await browser?.close()
  server.httpServer.close()
}
