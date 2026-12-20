// Test the files directly by default. BAM_BASE optionally targets a local HTTP preview.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const { join } = require('node:path')
const { tmpdir } = require('node:os')
const {pathToFileURL, fileURLToPath} = require('node:url')
const {existsSync} = require('node:fs')
const base = process.env.BAM_BASE || pathToFileURL(__dirname + '/').href
const pageURL = route => new URL(route.slice(1)+'index.html',base).href
const screenshots = process.env.BAM_SHOTS || join(tmpdir(), 'building-a-mind-screenshots')
const routes = ['/','/digital-twins/','/research/','/team/','/publications/']

async function check(browser) {
  const p = await browser.newPage({reducedMotion:'reduce'})
  const errors = []
  const anchors = {}
  const links = new Set()
  p.on('pageerror',e=>errors.push(e.message))
  p.on('response',r=>{if(r.status()>=400) errors.push(r.url())})
  p.on('console',m=>{if(m.type()==='error') errors.push(m.text())})
  for (const route of routes) {
    if(route==='/') await p.goto(pageURL(route))
    else {
      await p.setViewportSize({width:1440,height:900})
      const link = p.locator('#nav a[href$="'+route.slice(1)+'index.html"]')
      await link.click()
      await p.waitForURL(pageURL(route))
    }
    await p.evaluate(async()=>{
      await document.fonts.ready
      await Promise.all([...document.images].map(img=>{img.loading='eager';return img.decode()}))
    })
    assert.equal(await p.locator('h1').count(),1)
    assert.equal(await p.locator('img:not([alt])').count(),0)
    assert.equal(await p.locator('main').innerText().then(t=>t.includes('{{')),false)
    assert.equal(await p.locator('#nav [aria-current=page]').count(),route==='/'?0:1)
    if (route==='/team/') {
      assert.equal(await p.locator('.people article').count(),7)
      assert.equal(await p.locator('.people article img').count(),7)
      assert(await p.locator('.people article').evaluateAll(cards=>cards.every(card=>
        card.querySelector('img').alt === card.querySelector('h3').textContent)))
    }
    if (route==='/research/') assert.equal(await p.locator('.research-group > .band > .wrap.group-intro').count(),2)
    if (route==='/research/') assert.equal(await p.locator('.research-item').count(),7)
    if (route==='/digital-twins/') {
      assert.equal(await p.locator('main section').count(),5)
      const frames = await p.locator('.hero-pair .enlarge, .workflow .enlarge').evaluateAll(links =>
        Promise.all(links.map(async link=>{
          const image = new Image()
          image.src = link.href
          await image.decode()
          return [image.naturalWidth,image.naturalHeight]
        })))
      assert.deepEqual(frames,[[1920,1080],[1330,946],[1330,1184]])
    }
    assert(await p.evaluate(()=>document.fonts.check('16px Plex') && document.fonts.check('36px Lora')))
    anchors[pageURL(route)]=await p.locator('[id]').evaluateAll(els=>els.map(el=>el.id))
    for(const url of await p.locator('a').evaluateAll(els=>els.map(el=>el.href))) if(url.startsWith(base)) links.add(url)
    for (const width of [1440,1024,768,390,320]) {
      await p.setViewportSize({width,height:900})
      for(const zoom of [100,200]) {
        await p.evaluate(z=>document.documentElement.style.fontSize=z+'%',zoom)
        const overflow=await p.evaluate(()=>[...document.querySelectorAll('body *:not(svg *)')]
          .filter(el=>el.getBoundingClientRect().right>innerWidth+1).map(el=>el.tagName+'.'+el.className).slice(0,6))
        if(overflow.length) errors.push([route,width,zoom,overflow])
        if (zoom===100 && [1440,390].includes(width)) {
          await p.waitForTimeout(250)
          const name = (route.replaceAll('/','') || 'home')+'-'+width
          await p.screenshot({path:join(screenshots,name+'.png'),fullPage:true})
        }
      }
      await p.evaluate(()=>document.documentElement.style.fontSize='')
    }
    console.log(route,await p.locator('img').count(),'images',await p.locator('video').count(),'clips')
    assert(await p.locator('video').evaluateAll(els=>els.every(el=>el.paused)))
    if(route==='/') {
      await p.locator('#menu').focus()
      await p.keyboard.press('Enter')
      assert(await p.locator('#nav').isVisible())
      await p.keyboard.press('Escape')
      assert(await p.locator('#nav').isHidden())
      await p.click('#motion')
      await p.waitForFunction(()=>[...document.querySelectorAll('video')].every(el=>el.currentTime>0))
      await p.click('#motion')
      assert(await p.locator('video').evaluateAll(els=>els.every(el=>el.paused && el.muted)))
    } else {
      for (const video of await p.locator('video').all()) {
        await video.evaluate(async el=>{await el.play();el.pause()})
      }
    }
  }
  for (const link of links) {
    const url = new URL(link)
    const hash = url.hash
    url.hash = ''
    if (url.href.startsWith(new URL('src/',base).href)) {
      if (url.protocol==='file:') assert(existsSync(fileURLToPath(url)),link)
      else assert((await p.request.head(link)).ok(),link)
      continue
    }
    assert(anchors[url.href] && (!hash || anchors[url.href].includes(hash.slice(1))),link)
  }
  console.log(links.size,'internal destinations')
  const pdfs = await p.locator('li a').evaluateAll(els=>els.map(el=>el.href))
  assert.equal(await p.locator('li').evaluateAll(els=>els.some(el=>/https?:|doi\.org/i.test(el.textContent))),false)
  for(const href of pdfs) assert(href.startsWith('https://'))
  const count = () => p.locator('li:visible').count()
  assert.equal(await count(),65)
  assert.equal(await p.locator('li a').count(),64)
  await p.fill('input','Pandey')
  await p.selectOption('select','2025')
  assert.equal(await count(),1)
  await p.reload()
  assert.equal(await count(),1)
  await p.fill('input','zzzz')
  assert.equal(await count(),0)
  await p.click('button[type=reset]')
  await p.waitForFunction(()=>document.querySelector('p[role=status]').textContent.startsWith('65'))
  await p.emulateMedia({reducedMotion:'no-preference'})
  await p.setViewportSize({width:1440,height:900})
  await p.locator('header .brand').click()
  await p.waitForURL(pageURL('/'))
  await p.waitForFunction(()=>[...document.querySelectorAll('video')].every(el=>el.currentTime>0))
  console.log('hero durations',await p.locator('video').evaluateAll(els=>els.map(el=>el.duration)))
  await p.addInitScript(()=>{HTMLMediaElement.prototype.play=()=>Promise.reject(new Error('blocked'))})
  await p.reload()
  assert.equal(await p.locator('#motion').innerText(),'Play videos')
  const basic = await browser.newPage({javaScriptEnabled:false})
  await basic.goto(pageURL('/publications/'))
  assert.equal(await basic.locator('li:visible').count(),65)
  assert.deepEqual(errors,[])
  console.log('Passed. Screenshots:',screenshots)
}
;(async()=>{
  const browser = await chromium.launch({channel:'chrome',headless:true})
  try {await check(browser)} finally {await browser.close()}
})()
