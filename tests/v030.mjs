import assert from 'node:assert/strict'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { chromium } from 'playwright-core'

const base = process.env.MAGNET_TEST_URL ?? 'http://127.0.0.1:4190/'
const browser = await chromium.launch({ executablePath: process.env.MAGNET_BROWSER ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-gpu','--enable-unsafe-swiftshader'] })
const path = process.env.MAGNET_SHOTS ?? 'docs/v030'
mkdirSync(path, { recursive:true })
const verified=JSON.parse(readFileSync('docs/verified-solutions.json','utf8'))
try {
  const page = await browser.newPage({ viewport:{ width:390,height:844 }, hasTouch:true })
  await page.goto(base)
  await page.locator('[data-magnet="0"]').tap()
  await page.locator('[data-magnet="1"]').tap()
  await page.getByRole('heading',{name:'Level Complete'}).waitFor()
  await page.locator('.coin-flight i:visible').first().waitFor()
  assert.equal(await page.locator('.victory-wallet #coins').count(),1)
  const saved = () => page.evaluate(()=>JSON.parse(localStorage.getItem('magnet-crowd-save')))
  assert.equal((await saved()).coins,40)
  await page.screenshot({path:path+'/coin-flight.png'})
  await page.setViewportSize({width:844,height:390})
  await page.waitForFunction(()=>document.querySelector('#coins').textContent==='40')
  await page.waitForFunction(()=>!document.querySelector('.coin-flight'))
  await page.getByRole('button',{name:'Replay',exact:true}).tap()
  await page.locator('[data-magnet="0"]').tap()
  await page.locator('[data-magnet="1"]').tap()
  await page.getByRole('heading',{name:'Level Complete'}).waitFor()
  assert.equal((await saved()).coins,40)
  assert.equal(await page.locator('.coin-flight').count(),0)

  async function seed(id) {
    await page.evaluate(id=>localStorage.setItem('magnet-crowd-save',JSON.stringify({version:1,completed:Array.from({length:id-1},(_,i)=>i+1)})),id)
    await page.reload()
    await page.locator('#garden canvas').waitFor()
    await page.locator('#app[data-booting]').waitFor({state:'detached'})
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  }
  for(const [id, world] of [[8,'tidepool'],[15,'orchard']]){
    await seed(id)
    await page.screenshot({path:path+'/'+world+'-landscape.png'})
    await page.setViewportSize({width:390,height:844})
    await page.screenshot({path:path+'/'+world+'-portrait.png'})
    await page.setViewportSize({width:844,height:390})
  }
  await page.setViewportSize({width:390,height:844})
  await seed(20)
  const cards=page.locator('.magnet-card')
  const rack=()=>cards.evaluateAll(nodes=>nodes.map(node=>node.dataset.magnet))
  const initial=await rack()
  assert.equal(initial.length,6)
  assert.equal(await page.locator('#tray-count .incoming').count(),3)
  assert.equal(await page.getByRole('button',{name:/previous magnets|more magnets/i}).count(),0)
  const id=verified[19].witness[0]
  assert.ok(initial.includes(String(id)))
  await page.locator('[data-magnet="'+id+'"]').tap()
  await page.waitForFunction(()=>document.querySelector('#arena-status').textContent!=='Magnetic pull…')
  const advanced=await rack()
  assert.equal(advanced.length,6)
  assert.ok(advanced.some(id=>!initial.includes(id)))
  await page.getByRole('button',{name:'Undo',exact:true}).tap()
  assert.deepEqual(await rack(),initial)

  await seed(1)
  await page.locator('[data-magnet="0"]').tap()
  await page.locator('[data-magnet="1"]').tap()
  await page.locator('.coin-flight i:visible').first().waitFor()
  await page.reload()
  await page.locator('#coins').waitFor()
  assert.equal((await saved()).coins,40)
  assert.equal(await page.locator('#coins').textContent(),'40')
  writeFileSync(path+'/rules-and-rewards.json',JSON.stringify({ coinFlightWalletResize:true, replayRewardIdempotent:true, rewardSurvivesMidFlightRefresh:true, directlySelectableRack:true, queueAdvance:true, queueUndoExact:true, worldCaptures:['Tidepool','Cloud Orchard'] },null,2)+'\n')
  console.log('Queue, undo, resize, wallet flight, refresh, replay and two distinct region views passed.')
} finally {
  await browser.close()
}

