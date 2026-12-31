/* global document, innerWidth, scrollY */
import { createRequire } from 'node:module'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
import { preview } from 'vite'

const { chromium } = createRequire(new URL('../.cache/browser/package.json', import.meta.url))('playwright-core')
const dir = '.cache/phase3d'
mkdirSync(dir, { recursive: true })
const base = 'http://127.0.0.1:4203'
const slugs = ['techcrm', 'yadav-health-diagnostics', 'moodify']
const server = await preview({ preview: { host: '127.0.0.1', port: 4203, strictPort: true } })
const browser = await chromium.launch({ channel: 'chrome' })
const problems = []
try {
  for (const [width, height] of [[1440,900],[320,568],[390,844],[375,812],[768,1024],[1024,768],[1366,768],[1920,1080]]) {
    const touch = width <= 768
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, isMobile: touch,
      reducedMotion: width === 1440 ? 'no-preference' : 'reduce' })
    page.setDefaultTimeout(20000)
    page.on('pageerror', e => problems.push(e.message))
    page.on('console', m => { if (['warning','error'].includes(m.type())) problems.push(m.text()) })
    page.on('request', r => { if (!r.url().startsWith(base)) problems.push(r.url()) })
    page.on('response', r => { if (r.status() >= 400) problems.push(r.url()) })
    const activate = el => touch ? el.tap() : el.press('Enter')
    await page.goto(base + '/#work')
    for (const [i, slug] of slugs.entries()) {
      const url = base + '/projects/' + slug
      await activate(page.locator('.study-link').nth(i))
      await page.waitForURL(url)
      await page.locator('#study').waitFor()
      await page.reload()
      await page.locator('#study').waitFor()
      await page.evaluate(() => document.fonts.ready)
      if (width === 1440) await page.waitForTimeout(850)
      assert(await page.evaluate(() => document.activeElement.id === 'study' && scrollY === 0))
      assert((await page.title()).includes('Case study'))
      assert(await page.locator('meta[name=description]').count())
      assert.equal(await page.locator('.illustration').count(), 1)
      assert(await page.evaluate(() => document.documentElement.scrollWidth === innerWidth &&
        [...document.querySelectorAll('h1,.diagram button,.study-next,.illustration')].every(el =>
          el.getBoundingClientRect().right <= innerWidth + 1 && el.scrollWidth <= el.clientWidth + 1)))
      if ([1440,390,320].includes(width)) await page.screenshot({ path: dir + '/' + width + '-' + slug + '.png' })
      if (i === 0) {
        assert.equal(await page.locator('.flow-map button').count(), 7)
        if (width !== 1440) {
          await activate(page.locator('.crm .demo-primary'))
          await page.getByText(/Customer onboarded/).waitFor()
          assert.equal(await page.locator('.flow-map [data-state=done]').count(), 7)
        }
      }
      const capture = page.locator('.capture')
      await capture.evaluate(el => el.scrollIntoView({ behavior: 'instant', block: 'center' }))
      await page.waitForFunction(() => document.querySelector('.capture img').naturalWidth > 0)
      if (width === 1440 || width === 390) {
        await page.waitForTimeout(550)
        await capture.screenshot({ path: dir + '/preview-' + width + '-' + slug + '.png' })
      }
      await activate(capture)
      const modal = page.locator('.application dialog')
      await modal.waitFor()
      await activate(modal.getByText('Actual size'))
      await modal.locator('[data-zoom=true]').waitFor()
      if (touch) await modal.getByLabel('Close preview').tap()
      else await page.keyboard.press('Escape')
      await modal.waitFor({ state: 'hidden' })
      assert(await capture.evaluate(el => document.activeElement === el))
      const node = page.locator('.diagram button').last()
      await node.scrollIntoViewIfNeeded()
      await activate(node)
      assert.equal(await node.getAttribute('aria-pressed'), 'true')
      assert.equal(await page.locator('.site-header').evaluate(el => el.getBoundingClientRect().top), 0)
      await activate(page.locator('.study-next'))
      await page.waitForURL(base + '/projects/' + slugs[(i + 1) % 3])
      await page.waitForFunction(() => scrollY === 0)
      await page.goBack()
      await page.waitForURL(url)
      await page.goForward()
      await activate(page.getByText('Back to work', { exact: true }))
      await page.waitForURL(base + '/#work')
      await page.waitForFunction(() => document.activeElement.id === 'work')
    }
    await page.goto(base + '/projects/unknown')
    await page.waitForURL(base + '/#work')
    console.log(width, 'PASS')
    await page.close()
  }
  // Go past the first project to distinguish history restoration from #work.
  const history = await browser.newPage({ viewport: {width: 1440, height: 900} })
  history.on('pageerror', e => problems.push(e.message))
  await history.goto(base + '/#work',{waitUntil:'networkidle'})
  const last = history.locator('.showcase').last()
  await last.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await history.waitForTimeout(950)
  const origin = await history.evaluate(() => scrollY)
  // Click in place so Playwright does not scroll the link before activation.
  const link = await last.locator('.study-link').boundingBox()
  await history.mouse.click(link.x + link.width / 2, link.y + link.height / 2)
  await history.locator('#study').waitFor()
  assert.equal(await history.evaluate(() => scrollY), 0)
  await history.locator('.study-next').evaluate(el => el.scrollIntoView({behavior:'instant'}))
  const end = await history.evaluate(() => scrollY)
  await history.goBack()
  await last.waitFor()
  await history.waitForTimeout(950)
  assert(Math.abs(await history.evaluate(() => scrollY) - origin) <= 2)
  await history.goForward()
  await history.locator('#study').waitFor()
  await history.waitForTimeout(400)
  assert(Math.abs(await history.evaluate(() => scrollY) - end) <= 2)
  await history.getByText('Back to work', {exact:true}).click()
  await last.waitFor()
  await history.waitForTimeout(500)
  assert(await last.evaluate(e => Math.abs(e.getBoundingClientRect().top - document.querySelector('.site-header').offsetHeight) <= 2))
  await history.close()
  console.log('PASS history restoration and explicit project return')
  assert.deepEqual(problems, [])
} finally {
  await browser.close()
  server.httpServer.close()
}
