/* global document, innerWidth, innerHeight, requestAnimationFrame, scrollBy */
import { createRequire } from 'node:module'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
import { preview } from 'vite'
const { chromium } = createRequire(new URL('../.cache/browser/package.json', import.meta.url))('playwright-core')
const server = await preview({preview:{host:'127.0.0.1',port:4206,strictPort:true}})
const browser = await chromium.launch({channel:'chrome'})
const dir = '.cache/phase4'
mkdirSync(dir,{recursive:true})
const errors = []
try {
  const page = await browser.newPage()
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(['warning','error'].includes(m.type()))errors.push(m.text())})
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  await page.goto('http://127.0.0.1:4206/#about',{waitUntil:'networkidle'})
  const toggle = page.locator('.skill-tools button')
  const field = page.locator('.sphere-field')
  const center = () => field.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
  await center()
  await page.waitForTimeout(850)
  const spread = () => field.evaluate(el => {
    const box = el.getBoundingClientRect()
    return [...el.querySelectorAll('button')].reduce((sum,button)=>{
      const rect = button.getBoundingClientRect()
      return sum + Math.hypot(rect.x+rect.width/2-box.x-box.width/2,rect.y+rect.height/2-box.y-box.height/2)
    },0)
  })
  const wide = await spread()
  await field.evaluate(el=>scrollBy({top:el.getBoundingClientRect().top-innerHeight+100,behavior:'instant'}))
  await page.waitForTimeout(1500)
  const narrow = await spread()
  console.log('spread',wide,narrow)
  assert(wide > narrow * 1.06)
  await center()
  await page.waitForTimeout(1200)
  assert(await spread() > narrow * 1.06)
  const first = field.locator('button').first()
  const box = await first.boundingBox()
  await page.mouse.move(box.x+box.width*0.75,box.y+box.height/2)
  await page.waitForTimeout(450)
  assert(await first.locator('.sphere-tip').evaluate(el=>el.ownerDocument.defaultView.getComputedStyle(el).opacity==='1'))
  await page.mouse.move(0,0)
  const fps = await page.evaluate(()=>new Promise(resolve=>{
    let count=0
    const start=performance.now()
    function sample(now){
      count++
      if(now-start>=1500)resolve(Math.round(count*1000/(now-start)))
      else requestAnimationFrame(sample)
    }
    requestAnimationFrame(sample)
  }))
  console.log('Headless Chrome sampled FPS',fps)
  for(const [width,height] of [[1440,900],[390,844],[320,568],[375,812],[768,1024],[1024,768],[1366,768],[1920,1080]]){
    await page.setViewportSize({width,height})
    for(const group of ['Featured','All skills']){
      if ((await toggle.getAttribute('aria-expanded') === 'true') !== (group === 'All skills')) await toggle.click()
      await center()
      await page.waitForTimeout(500)
      if([1440,390,320].includes(width))await page.screenshot({path:dir+'/'+width+group+'.png'})
      const result = await field.evaluate(el=>{
        const rect = el.getBoundingClientRect()
        const nodes = [...el.querySelectorAll('button')].map(b=>{
          const box=b.getBoundingClientRect()
          return {x:box.x+box.width/2-rect.left,y:box.y+box.height/2-rect.top,r:b.offsetWidth/2}
        })
        return {count:nodes.length,overflow:document.documentElement.scrollWidth-innerWidth,
          outside:nodes.some(a=>a.x<a.r||a.x>rect.width-a.r||a.y<a.r||a.y>rect.height-a.r),
          overlap:nodes.some(a=>nodes.some(b=>a!==b&&Math.hypot(a.x-b.x,a.y-b.y)<a.r+b.r-1))}
      })
      assert.deepEqual(result,{count:group==='Featured'?17:42,overflow:0,outside:false,overlap:false})
    }
    console.log(width,'PASS')
  }
  await toggle.click()
  const react=page.getByRole('button',{name:'React',exact:true})
  await react.focus()
  await page.keyboard.press('Enter')
  assert.equal(await page.locator('.skill-detail a').count(),3)
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.waitForTimeout(300)
  const pose=await react.getAttribute('style')
  await page.waitForTimeout(300)
  assert.equal(await react.getAttribute('style'),pose)
  assert.equal(await page.locator('.sphere').count(),17)
  assert.equal(await page.locator('.skill-tools select,.skill-list').count(),0)
  await page.locator('summary').first().press('Enter')
  assert.equal(await page.locator('details[open]').count(),1)
  assert.deepEqual(errors,[])
  console.log('PASS keyboard, projects, static, featured/all, services')
} finally {await browser.close();server.httpServer.close()}
