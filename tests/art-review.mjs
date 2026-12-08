import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright-core'
import { formationPoint } from '../src/formations.ts'
import { rack, start } from '../src/rules.ts'

const output = process.env.MAGNET_SHOTS ?? 'docs/art-review'
const url = process.env.MAGNET_TEST_URL ?? 'http://127.0.0.1:4210/'
const ffmpeg = process.env.MAGNET_FFMPEG ?? 'ffmpeg'
const levels = JSON.parse(readFileSync('src/levels.json', 'utf8'))
const bloom = levels[1].lanes.flatMap((lane, column) => lane.map((_, index) => formationPoint(levels[1], column, index)))
assert.equal(new Set(bloom.map(p => p.x + ' ' + p.z)).size, 60)
mkdirSync(output, { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.MAGNET_BROWSER ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  args: ['--enable-gpu', '--enable-unsafe-swiftshader'],
})
const boardReady = page => page.locator('#garden canvas').waitFor()
const first = page => page.locator('[data-magnet="0"]')

async function turntable(asset) {
  const folder = mkdtempSync(join(tmpdir(), 'magnet-art-turntable-'))
  const page = await browser.newPage({ viewport: { width: 720, height: 720 } })
  await page.goto(new URL('?art-study=' + asset, url).href)
  await page.locator('.study-mode').waitFor()
  for (let i = 0; i < 36; i++) {
    await page.evaluate(angle => {
      document.querySelector('#garden').dataset.studyAngle = String(angle)
      return new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    }, i * Math.PI / 18)
    const frame = join(folder, 'frame-' + String(i).padStart(2, '0') + '.png')
    const still = i === 0 ? output + '/' + asset + '-front.png' : frame
    const png = await page.screenshot({ path: still, timeout: 20000 })
    if (i === 0) writeFileSync(frame, png)
  }
  await page.close()
  execFileSync(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', '-framerate', '12', '-i', join(folder, 'frame-%02d.png'), '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuv420p', '-crf', '20', '-b:v', '0', output + '/' + asset + '-turntable.webm'])
}

async function checkInput(profile) {
  const page = await browser.newPage({ viewport: profile.viewport })
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Network.enable')
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })
  if (profile.throttle) await cdp.send('Network.emulateNetworkConditions', {
    offline: false, latency: 40, downloadThroughput: 625000, uploadThroughput: 125000,
  })
  await page.goto(url, { waitUntil: 'commit' })
  const ready = await page.waitForFunction(() => {
    const button = document.querySelector('[data-magnet="0"]')
    if (!button) return
    const rect = button.getBoundingClientRect()
    const mark = performance.getEntriesByName('magnet-controls-ready')[0]
    if (mark && button.contains(document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2))) {
      return { readyMs: Math.round(mark.startTime), hittableMs: Math.round(performance.now()),
        transferBytes: [...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')].reduce((total,entry) => total+entry.transferSize,0) }
    }
  })
  const timings = await ready.jsonValue()
  await first(page).click()
  await page.getByText('Magnetic pull…', { exact: true }).waitFor()
  const stamps = await page.evaluate(() => {
    const mark = name => Math.round(performance.getEntriesByName(name)[0].startTime)
    return { firstDrawMs:mark('magnet-first-3d-frame'), acceptedInputMs:mark('magnet-first-input') }
  })
  const motionSample = page.evaluate(async () => {
    let previous = performance.now()
    const start = previous
    let callbacks = 0
    let longest = 0
    await new Promise(resolve => requestAnimationFrame(function frame(now) {
      callbacks++
      longest = Math.max(longest, now - previous)
      previous = now
      if (now - start < 1450) requestAnimationFrame(frame)
      else resolve()
    }))
    return { callbacks, elapsedMs:Math.round(previous-start), maxGapMs:Math.round(longest) }
  })
  if (!profile.throttle) {
    const second = page.locator('[data-magnet="1"]')
    const entered = await page.waitForFunction(() => {
      const next = document.querySelector('[data-magnet="1"]')
      if (!next || next.hasAttribute('aria-disabled') || document.querySelector('#arena-status').textContent !== 'Magnetic pull…') return false
      next.click()
      return next.classList.contains('queued')
    })
    assert.equal(await entered.jsonValue(), true)
    await second.waitFor({ state:'detached' })
    await page.getByRole('heading', { name:'Level Complete' }).waitFor()
    await page.waitForFunction(() => document.querySelector('#coins').textContent === '40')
  }
  const firstPull = await motionSample
  await page.close()
  return { profile:profile.name, ...timings, ...stamps, releaseOverlap:!profile.throttle, firstPull }
}

async function largeQueue(width, height) {
  const level = levels[19]
  const page = await browser.newPage({ viewport:{ width,height }, reducedMotion:'reduce', hasTouch:width<500 })
  await page.addInitScript(() => localStorage.setItem('magnet-crowd-save', JSON.stringify({version:1,completed:Array.from({length:19},(_,n)=>n+1),puzzle:{level:20,moves:[]}})))
  await page.goto(url)
  await boardReady(page)
  await page.locator('#app[data-booting]').waitFor({state:'detached'})
  const active = rack(level,start(level))
  const targets = await page.locator('#inventory button').evaluateAll(buttons => buttons.map(button => {
    const rect = button.getBoundingClientRect()
    const hit = document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2)
    return { id:Number(button.dataset.magnet), width:Math.round(rect.width), height:Math.round(rect.height), direct:button.contains(hit) }
  }))
  assert.deepEqual(targets.map(button => button.id), active)
  assert.ok(targets.every(button => button.direct && button.width>=44 && button.height>=44))
  await page.screenshot({ path:output + '/queue-' + width + 'x' + height + '.png' })
  await page.locator('[data-magnet="' + active[0] + '"]').click()
  const next = await page.locator('#inventory [data-magnet]').evaluateAll(buttons => buttons.map(button => Number(button.dataset.magnet)))
  assert.equal(next.length, 6)
  assert.ok(next.some(id => !active.includes(id)))
  await page.close()
  return { viewport:[width,height], total:level.magnets.length, targets, after:next }
}

try {
  const measurements = []
  for (const profile of [
    { name:'Desktop, cold local', viewport:{width:1366,height:768} },
    { name:'Portrait, cold, 40 ms latency and 5 Mbps', viewport:{width:390,height:844}, throttle:true },
  ]) measurements.push(await checkInput(profile))
  const queue = [await largeQueue(907,510), await largeQueue(390,844)]
  const atlas = await browser.newPage({ viewport:{ width:1120,height:770 } })
  await atlas.goto(new URL('?art-study=icons',url).href)
  await atlas.getByRole('heading',{name:'Magnet Crowd 3D icons'}).waitFor()
  assert.equal(await atlas.locator('figure').count(),21)
  await atlas.screenshot({ path:output + '/icon-atlas.png' })
  await atlas.close()
  writeFileSync(output + '/art-review-checks.json', JSON.stringify({ browser:browser.version(), startup:measurements, queue },null,2) + '\n')
  for (const asset of ['character','magnet']) await turntable(asset)
  console.log({ startup:measurements, queue })
} finally {
  await browser.close()
}
