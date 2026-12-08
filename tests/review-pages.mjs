import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { extname, relative, resolve } from 'node:path'
import { chromium } from 'playwright-core'

const build = resolve('dist')
const prefix = '/magnet-crowd-review/'
const types = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.svg':'image/svg+xml', '.webp':'image/webp', '.woff2':'font/woff2', '.ogg':'audio/ogg' }
const server = createServer(async (request,response) => {
  const pathname = new URL(request.url,'http://localhost').pathname
  const file = resolve(build, decodeURIComponent(pathname.slice(prefix.length)) || 'index.html')
  if (!pathname.startsWith(prefix) || relative(build,file).startsWith('..')) return response.writeHead(404).end()
  try {
    const content = await readFile(file)
    response.writeHead(200,{'Content-Type':types[extname(file)] ?? 'application/octet-stream'}).end(content)
  } catch {
    response.writeHead(404).end()
  }
})
await new Promise(resolve => server.listen(0,'127.0.0.1',resolve))
const url = 'http://127.0.0.1:' + server.address().port + prefix
const output = process.env.MAGNET_SHOTS ?? 'docs/production-review'
await mkdir(output,{recursive:true})
let browser
try {
  browser = await chromium.launch({
    executablePath:process.env.MAGNET_BROWSER ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args:['--enable-gpu','--enable-unsafe-swiftshader'],
  })
  const checks = []
  for (const [width,height] of [[1366,768],[390,844],[844,390],[768,1024]]) {
    const page = await browser.newPage({viewport:{width,height},reducedMotion:'reduce',hasTouch:width<900})
    const failures = []
    const assets = new Set()
    page.on('pageerror',error=>failures.push(error.message))
    page.on('requestfailed',request=>failures.push(request.url()))
    page.on('response',response=>{
      if (response.status() >= 400) failures.push(response.url())
      if (response.url().startsWith(url)) assets.add(new URL(response.url()).pathname.slice(prefix.length))
    })
    const press = action => page.locator('#sheet [data-action="' + action + '"]').click()
    const snap = async label => {
      const bounds = await page.locator('#sheet').boundingBox()
      assert.ok(bounds && bounds.x >= -1 && bounds.y >= -1 && bounds.x + bounds.width <= width + 1 && bounds.y + bounds.height <= height + 1,label)
      await page.screenshot({path:output + '/' + label + '-' + width + 'x' + height + '.png'})
    }
    await page.goto(url)
    await page.locator('[data-magnet="0"]').click()
    const appliedFonts = await page.evaluate(async () => (await document.fonts.load('650 16px Fredoka')).length)
    assert.ok(appliedFonts > 0)
    await page.waitForFunction(()=>document.querySelector('#count').textContent.startsWith('30'))
    await page.locator('[data-magnet="1"]').click()
    await page.getByRole('heading',{name:'Level Complete'}).waitFor()
    await snap('victory')
    await press('next')
    await page.getByRole('heading',{name:'Color Bloom'}).waitFor()
    await page.getByRole('button',{name:'Magnet Crowd 3D home'}).click()
    await page.locator('.garden-cover').evaluate(image=>image.decode())
    await snap('home')
    await press('worlds')
    await page.getByRole('heading',{name:'World map'}).waitFor()
    await snap('map')
    assert.equal(await page.locator('#sheet [data-district]:disabled').count(),2)
    await page.locator('#sheet [data-district="1"]').click()
    await snap('levels')
    assert.ok(await page.locator('#sheet .level-choice .formation-preview').count() >= 7)
    await press('resume')
    await page.getByRole('button',{name:'Magnet Crowd 3D home'}).click()
    await press('collection')
    assert.equal(await page.locator('.collection-item .formation-preview').count(),1)
    if (width === 1366 || width === 390) {
      await snap('collection')
      await press('home')
      await press('daily')
      await snap('daily')
      await press('home')
      await press('shop')
      await snap('shop')
      await page.locator('#sheet [data-style="sun"]').click()
      await page.getByRole('heading',{name:'A few more coins'}).waitFor()
      await snap('insufficient-coins')
      await press('shop')
      await press('home')
      await press('continue')
      await page.getByRole('button',{name:'Pause',exact:true}).click()
      await snap('pause')
      await press('help')
      await snap('help')
      await press('pause')
      await press('settings')
      await snap('settings')
      await press('privacy')
      await snap('privacy')
      await press('settings')
      await press('confirm-reset')
      await snap('confirm-reset')
      await press('settings')
      await press('pause')
      await press('confirm-restart')
      await snap('confirm-restart')
      await press('pause')
      await press('confirm-exit')
      await snap('confirm-exit')
    }
    await page.reload()
    assert.equal(await page.locator('#coins').textContent(),'40')
    for (const required of ['garden-cover.webp','victory-trophy.webp','coin-token.svg','music/garden-opening.ogg']) assert.ok(assets.has(required),required)
    assert.deepEqual(failures,[])
    checks.push({viewport:[width,height],assets:[...assets].sort(),savedCoinsAfterReload:40})
    await page.close()
  }
  const store = await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'})
  await store.addInitScript(()=>{
    if (!localStorage.getItem('magnet-crowd-save')) {
      localStorage.setItem('magnet-crowd-save',JSON.stringify({version:1,completed:[1,2,3,4,5,6]}))
    }
  })
  await store.goto(url)
  await store.getByRole('button',{name:'Magnet Crowd 3D home'}).click()
  await store.locator('#sheet [data-action="shop"]').click()
  await store.locator('#sheet [data-style="sun"]').click()
  await store.getByRole('heading',{name:'Unlock Sunbeam?'}).waitFor()
  await store.screenshot({path:output + '/purchase-390x844.png'})
  await store.locator('#sheet [data-action="buy-style"]').click()
  await store.getByRole('heading',{name:'Sunbeam unlocked'}).waitFor()
  await store.screenshot({path:output + '/spark-unlocked-390x844.png'})
  const reward = await store.evaluate(()=>JSON.parse(localStorage.getItem('magnet-crowd-save')))
  assert.equal(reward.coins,120)
  assert.equal(reward.equipped,'sun')
  await store.reload()
  assert.equal(await store.locator('#coins').textContent(),'120')
  await store.close()
  const guidance = await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',hasTouch:true})
  await guidance.addInitScript(()=>{
    if (!localStorage.getItem('magnet-crowd-save')) {
      localStorage.setItem('magnet-crowd-save',JSON.stringify({version:1,completed:Array.from({length:19},(_,i)=>i+1)}))
    }
  })
  await guidance.goto(url)
  await guidance.locator('#app[data-booting]').waitFor({state:'detached'})
  assert.equal(await guidance.locator('.magnet-card.locked .lock-key').count(),2)
  assert.ok(await guidance.locator('.magnet-card.waiting').count() >= 2)
  await guidance.locator('.magnet-card.locked').first().click()
  assert.match(await guidance.locator('#toast').textContent(),/Clear the Rose 35 magnet/)
  await guidance.locator('.magnet-card.waiting').nth(0).click()
  await guidance.locator('.magnet-card.waiting').nth(0).click()
  assert.equal(await guidance.locator('.slot.slot-last').count(),1)
  assert.equal(await guidance.locator('#arena-status').textContent(),'1 dock slot left')
  await guidance.close()
  await writeFile(output + '/review-pages-results.json',JSON.stringify({prefix,browser:browser.version(),checks,purchase:{coinsAfter:reward.coins,equipped:reward.equipped},touchGuidanceVerified:true},null,2)+'\n')
  console.log('Nested static hosting, art and audio paths, navigation, and saved rewards passed at four viewport sizes.')
} finally {
  await browser?.close()
  await new Promise(resolve=>server.close(resolve))
}
