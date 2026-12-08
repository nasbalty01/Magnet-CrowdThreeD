import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { chromium } from 'playwright-core'
const browser = await chromium.launch({ executablePath: process.env.MAGNET_BROWSER ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', args: ['--enable-gpu', '--enable-unsafe-swiftshader'] })
const out = 'docs/v030'
const base = process.env.MAGNET_TEST_URL ?? 'http://127.0.0.1:4190/'
const verified = JSON.parse(readFileSync('docs/verified-solutions.json', 'utf8'))

try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', hasTouch: true })
  await page.addInitScript(() => {
    const key = 'magnet-crowd-save'
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ version: 1, completed: [1,2,3,4], puzzle: { level: 1, moves: [0] }, settings: { music: 0 } }))
  })
  await page.goto(base)
  assert.equal(await page.locator('#count').textContent(), '30 / 47')
  await page.getByRole('button', {name:'Magnet Crowd 3D home'}).tap()
  await page.getByRole('button', {name:'Shop',exact:true}).tap()
  await page.screenshot({ path: out+'/shop-mobile.png', animations:'disabled' })
  await page.getByRole('button', {name:/120/}).tap()
  await page.getByRole('button', {name:'Unlock spark'}).tap()
  await page.getByRole('heading', {name:'Sunbeam unlocked'}).waitFor()
  await page.screenshot({ path: out+'/reward-mobile.png', animations:'disabled' })
  await page.getByRole('button', {name:'Back to shop'}).tap()
  await page.getByRole('button', {name:'Equipped',exact:true}).waitFor()
  await page.getByRole('button', {name:'Back home'}).tap()
  await page.getByRole('button', {name:'Daily',exact:true}).tap()
  await page.screenshot({ path: out+'/daily-mobile.png', animations:'disabled' })
  await page.getByRole('button', {name:'Play challenge'}).tap()
  const date = new Date().toISOString().slice(0,10)
  const level = 5 + Math.floor(Date.parse(date)/86400000) % 10
  for (const id of verified[level-1].witness) {
    const card = page.locator('[data-magnet="' + id + '"]')
    await card.tap()
  }
  await page.getByRole('heading', {name:'Level Complete'}).waitFor()
  const save = await page.evaluate(() => JSON.parse(localStorage.getItem('magnet-crowd-save')))
  assert.equal(save.coins,70)
  assert.deepEqual(save.daily,[date])
  assert.deepEqual(save.owned,['sun'])
  assert.deepEqual(save.puzzle,{level:1,moves:[0]})
  await page.reload()
  assert.equal(await page.locator('#count').textContent(), '30 / 47')
  assert.equal(await page.locator('#coins').textContent(),'70')
  await page.evaluate(() => localStorage.setItem('magnet-crowd-save', JSON.stringify({ version: 1, completed: Array.from({length:14},(_,i)=>i+1) })))
  await page.setViewportSize({width:1366,height:768})
  await page.reload()
  await page.getByRole('button',{name:'Levels',exact:true}).click()
  await page.getByRole('button',{name:'World map',exact:true}).click()
  await page.screenshot({path:out+'/world-map-unlocked-desktop.png',animations:'disabled'})
  await page.getByRole('button',{name:/Tidepool/}).click()
  await page.getByRole('heading',{name:'Tidepool',exact:true}).waitFor()
  assert.equal(await page.locator('dialog [data-level]').count(),7)
  await page.getByRole('button',{name:/Level 8,/}).click()
  assert.equal(await page.locator('#level-index').textContent(),'Level 8')
  writeFileSync(out+'/progression-results.json', JSON.stringify({ savedCampaignResumed:true, day: date, dailyLevel:level, dailyReward:30, cosmeticPurchase:120, cosmeticPersisted:true, unlockedDistrictLoadsCorrectStage:true },null,2) + '\n')
  console.log('Daily reward, legacy move replay, cosmetics and separate campaign progress passed.')
} finally { await browser.close() }


