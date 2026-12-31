/* global document, window, location, innerWidth, getComputedStyle, scrollY */
import assert from 'node:assert/strict'
import { readFileSync, mkdirSync, readdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(new URL('../.cache/browser/package.json', import.meta.url))('playwright-core')
const base = 'http://127.0.0.1:4212'
const dir = '.cache/phase5'
const pdf = '/certificates/azure-certificate.pdf'
mkdirSync(dir, { recursive: true })
const server = await preview({ preview: { host: '127.0.0.1', port: 4212, strictPort: true } })
const browser = await chromium.launch({ channel: 'chrome' })
const problems = []
const sizes = [[1440,900],[320,568],[375,812],[390,844],[768,1024],[1024,768],[1366,768],[1920,1080]]
const active = (p, id) => p.locator('nav a[href="#' + id + '"][aria-current=location]').waitFor({ state: 'attached' })

async function openPage(width, height, reducedMotion = 'reduce') {
  const page = await browser.newPage({
    viewport: { width, height }, isMobile: width <= 768, hasTouch: width <= 768, reducedMotion,
  })
  page.setDefaultTimeout(60000)
  await page.addInitScript(() => {
    window.shifts = 0
    new PerformanceObserver(list => {
      for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.shifts += entry.value
    }).observe({ type: 'layout-shift', buffered: true })
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async text => { window.copied = text } } })
  })
  page.on('pageerror', error => problems.push(error.message))
  page.on('console', msg => { if (['error','warning'].includes(msg.type())) problems.push(msg.text()) })
  page.on('response', res => { if (res.status() >= 400 && res.request().method() !== 'POST') problems.push(res.url()) })
  page.on('requestfailed', req => {
    const error = req.failure()?.errorText
    // History changes cancel favicon requests. The PDF viewer is a Chrome extension
    // and closes with the dialog. Check both actual portfolio files separately.
    if (req.url().startsWith('chrome-extension://')) return
    if (error === 'net::ERR_ABORTED' && req.url().startsWith('chrome://resources/')) return
    if (error === 'net::ERR_ABORTED' && req.url() === base + '/pp.svg') return
    problems.push(error + ' ' + req.url())
  })
  await page.route(/^https?:/, route => {
    const req = route.request()
    if (!req.url().startsWith(base + '/') || req.method() === 'POST') {
      problems.push('Unexpected request ' + req.url())
      return route.abort()
    }
    return route.continue()
  })
  return page
}

async function layouts() {
  for (const [width, height] of sizes) {
    const p = await openPage(width, height)
    await p.goto(base + '/#education', { waitUntil: 'networkidle' })
    await p.locator('.certificate-art img').evaluate(img => img.decode())
    const text = await p.locator('.timeline').innerText()
    for (const value of ['2023–2027', 'B.Tech in Computer Science & Information Technology',
      'Rajarambapu Institute of Technology, Sakharale', '9.00/10', 'Higher Secondary Certificate (HSC)',
      '2022–2023', 'A.K.P College Amarapur', '74.14%', 'Secondary School Certificate (SSC)',
      '2020–2021', 'Shri Mhalsakant Vidyalaya, Shivani', '96.20%']) assert(text.includes(value), value)
    assert.equal(await p.locator('.grade strong').textContent(), '9.00')
    assert.equal(await p.locator('.credential .text-link').getAttribute('href'), 'https://verify.certiport.com/')
    assert.match(await p.locator('.issued').innerText(), /Microsoft .*AZ-900 .*June 28, 2025/)
    assert.equal(await p.locator('.certificate-art span').first().evaluate(e => getComputedStyle(e).transform), 'none')
    const view = p.getByRole('button', { name: 'View Certificate' })
    await view.focus()
    await p.keyboard.press('Enter')
    const dialog = p.locator('dialog[open]')
    await dialog.waitFor()
    assert.equal(await dialog.locator('a').getAttribute('href'), pdf)
    assert.equal(await dialog.locator('a').getAttribute('target'), '_blank')
    assert(await dialog.locator('header button').evaluate(el => document.activeElement === el))
    await dialog.locator('img').evaluate(img => img.decode())
    if (width === 1440 || width === 390) await p.screenshot({path: dir + '/' + width + 'preview.png'})
    await dialog.getByRole('button', { name: 'Zoom in' }).click()
    await dialog.locator('.certificate-page[data-zoom=true]').waitFor()
    await p.waitForFunction(() => {
      const page = document.querySelector('.certificate-page')
      return page.scrollWidth > page.clientWidth && page.clientWidth < innerWidth
    }, null, {timeout: 4000})
    await dialog.getByRole('button', { name: 'Fit to screen' }).click()
    if (width > 768) {
      await dialog.getByText('PDF viewer').click()
      assert((await dialog.locator('object').getAttribute('data')).startsWith(pdf))
      if (width === 1440) {
        await p.waitForTimeout(3000)
        await p.screenshot({ path: dir + '/1440pdf.png' })
      }
      await dialog.getByText('Image view').click()
      await dialog.locator('img').waitFor()
    }
    await p.keyboard.press('Escape')
    await dialog.waitFor({ state: 'detached' })
    assert(await view.evaluate(e => e === document.activeElement))
    await p.locator('.certificate-art').click()
    await dialog.locator('header button').click()
    await dialog.waitFor({ state: 'detached' })
    assert(await p.locator('.certificate-art').evaluate(e => e === document.activeElement))
    if (width < 768) await p.locator('.nav-toggle').tap()
    await p.locator('nav a[href="#contact"]').click()
    await active(p,'contact')
    assert.equal(await p.evaluate(() => location.hash), '#contact')
    assert(await p.locator('.field input,.field textarea').evaluateAll(els =>
      els.every(e => e.clientHeight >= 44 && e.required && e.maxLength > 0)))
    assert(await p.evaluate(() => document.documentElement.scrollWidth === innerWidth &&
      [...document.querySelectorAll('.timeline li, .certificate-actions a, .contact-form, .field input, .site-footer a, #contact h2')]
        .every(e => e.getBoundingClientRect().right <= innerWidth && e.scrollWidth <= e.clientWidth + 1)))
    assert(await p.evaluate(() => window.shifts < 0.01), 'Education CLS ' + await p.evaluate(() => window.shifts))
    await p.locator('.back-top').click()
    await active(p,'home')
    assert.equal(await p.evaluate(() => scrollY), 0)
    assert.equal(await p.evaluate(() => document.activeElement.id), 'home')
    await p.goBack()
    await active(p, 'contact')
    await p.goForward()
    await active(p, 'home')
    await p.goto(base + '/#contact', { waitUntil: 'networkidle' })
    await p.reload({ waitUntil: 'networkidle' })
    await active(p, 'contact')
    const shifts = await p.evaluate(() => window.shifts)
    assert(shifts < 0.01, 'Layout shift ' + shifts)
    console.log(width, 'PASS education, preview, navigation, footer, reduced motion. Contact CLS', shifts)
    await p.close()
  }
}

async function contact() {
  const p = await openPage(1440, 900, 'no-preference')
  await p.goto(base + '/', { waitUntil: 'networkidle' })
  await p.locator('#education').evaluate(e => e.scrollIntoView({ behavior: 'instant' }))
  await p.waitForFunction(() => document.querySelector('.grade strong').textContent === '9.00')
  await p.locator('.certificate-art').hover({ position: { x: 34, y: 40 } })
  await p.waitForTimeout(400)
  assert(await p.locator('.certificate-art span').evaluate(e => getComputedStyle(e).transform.includes('matrix3d')))
  await p.mouse.move(0, 0)
  await p.locator('nav a[href="#contact"]').click()
  await active(p,'contact')
  await p.getByRole('button', { name: 'Copy email' }).click()
  await p.getByText('Copied', { exact: true }).waitFor()
  assert.equal(await p.evaluate(() => window.copied), 'piyushpawar7090@gmail.com')
  const form = p.locator('.contact-form')
  const button = form.locator('[type=submit]')
  await button.click()
  assert.equal(await form.locator('[aria-invalid=true]').count(), 4)
  assert.equal(await p.evaluate(() => document.activeElement.id), 'contact-name')
  const entry = { name: 'Local Test', email: 'sample@example.com', subject: 'A & B', message: 'Local mock only.' }
  for (const [name,value] of Object.entries(entry)) await form.locator('[name=' + name + ']').fill(value)
  await form.locator('[name=email]').fill('bad@local')
  await button.click()
  assert.equal(await form.locator('[aria-invalid=true]').count(), 1)
  await form.locator('[name=email]').fill(entry.email)
  await button.click()
  assert.match(await form.locator('[role=status]').innerText(), /not sent/)
  assert.equal(await form.locator('a').getAttribute('href'), 'mailto:piyushpawar7090@gmail.com')
  const schema = await p.locator('#contact-schema').evaluate(el => ({
    name: el.getAttribute('name'), trap: el.getAttribute('netlify-honeypot'), enabled: el.dataset.netlify,
    fields: Array.from(el.elements, input => input.name),
  }))
  assert.deepEqual(schema, { name: 'contact', trap: 'bot-field', enabled: 'true', fields: ['bot-field', ...Object.keys(entry)] })
  // Simulate Netlify's static HTML processing and intercept every POST locally.
  await p.locator('#contact-schema').evaluate(el => {
    el.insertAdjacentHTML('afterbegin','<input type="hidden" name="form-name" value="contact">')
  })
  let count = 0
  let finish
  const hold = new Promise(resolve => { finish = resolve })
  await p.route(base + '/', async route => {
    const request = route.request()
    if (request.method() !== 'POST') return route.fallback()
    count++
    assert.deepEqual(Object.fromEntries(new URLSearchParams(request.postData())), {
      'form-name': 'contact', 'bot-field': '', ...entry,
    })
    if (count === 1) {
      await hold
      return route.fulfill({ status: 200, contentType: 'text/html', body: readFileSync('dist/index.html','utf8') })
    }
    return route.fulfill({ status: 200, contentType: 'text/html', body: 'Submission received' })
  })
  await form.locator('[name=bot-field]').evaluate(el => { el.value = 'bot' })
  await form.locator('textarea').fill(entry.message + ' ')
  await button.click()
  assert.equal(count, 0)
  await form.locator('[name=bot-field]').evaluate(el => { el.value = '' })
  await button.click()
  await form.locator('.spinner').waitFor()
  assert(await button.isDisabled())
  await form.evaluate(el => el.requestSubmit())
  finish()
  await form.getByText(/Submission unconfirmed/).waitFor()
  assert.equal(count, 1)
  assert.equal((await form.locator('textarea').inputValue()).trim(), entry.message)
  await button.click()
  await form.locator('.sent-check').waitFor()
  assert.equal(count, 2)
  assert.equal(await form.locator('textarea').inputValue(), '')
  assert(await button.isDisabled())
  await p.locator('.back-top').click()
  await p.waitForFunction(() => scrollY === 0)
  await p.locator('#education').evaluate(e => e.scrollIntoView({ behavior: 'instant' }))
  assert.equal(await p.locator('.grade strong').textContent(), '9.00')
  await p.close()
  console.log('PASS count, tilt, copy, validation, fallback, trap, pending, duplicate, mock failure and success')
}

try {
  const files = readdirSync('dist', { recursive: true, withFileTypes: true }).filter(f => f.isFile())
  assert(files.every(f => !/\.(map|ts|tsx|py|mjs|md|env|log|pem)$/.test(f.name)))
  const mark = await fetch(base + '/pp.svg')
  assert.equal(mark.status, 200)
  assert(Buffer.from(await mark.arrayBuffer()).equals(readFileSync('public/pp.svg')))
  const response = await fetch(base + pdf)
  assert.equal(response.headers.get('content-type'), 'application/pdf')
  assert(Buffer.from(await response.arrayBuffer()).equals(readFileSync('source-assets/azure-certificate.pdf')))
  await contact()
  await layouts()
  for (const slug of ['techcrm','yadav-health-diagnostics','moodify']) {
    const p = await openPage(1366, 768)
    await p.goto(base + '/projects/' + slug)
    await p.locator('nav a[href="/#contact"]').click()
    await active(p,'contact')
    await p.goBack()
    await p.locator('nav a[href="/#work"][aria-current]').waitFor()
    await p.waitForLoadState('networkidle')
    await p.goForward()
    await active(p,'contact')
    await p.close()
  }
  assert.deepEqual(problems, [])
  console.log('PASS study routes, console and local requests')
} finally {
  await browser.close()
  server.httpServer.close()
}
