import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { isLocked, move, outcome, rack, start } from '../src/rules.ts'

const url = process.env.MAGNET_TEST_URL ?? 'http://127.0.0.1:4190/'
const path = process.env.MAGNET_BROWSER ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const software = process.env.MAGNET_SOFTWARE === '1'
const browser = await chromium.launch({ executablePath: path, args: ['--enable-unsafe-swiftshader', software ? '--use-angle=swiftshader' : '--enable-gpu'] })
const folder = process.env.MAGNET_SHOTS ?? 'docs/v030'
mkdirSync(folder, { recursive: true })
const errors = []
const viewports = [[320,568],[360,640],[360,800],[375,667],[390,844],[412,915],[430,932],[667,375],[844,390],[768,1024],[1024,768],[907,510],[1280,720],[1366,768],[1440,900],[1920,1080],[2560,1440]]
const report = { browser: browser.version(), forcedSoftwareRendering: software, viewports: [] }
const data = JSON.parse(readFileSync('src/levels.json', 'utf8'))
const verified = JSON.parse(readFileSync('docs/verified-solutions.json', 'utf8'))

function observe(page) {
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
}
function seed(page, id, settings = { motion: true }) {
  return page.addInitScript(({ id, settings }) => {
    const key = 'magnet-crowd-save'
    if (localStorage.getItem(key) === null) localStorage.setItem(key, JSON.stringify({ version: 1, completed: Array.from({ length: id - 1 }, (_, i) => i + 1), settings }))
  }, { id, settings })
}
async function snap(page, name) {
  await page.screenshot({ path: folder + '/' + name + '.png', animations: 'disabled' })
}
async function visibleLayout(page) {
  await page.locator('#app[data-booting]').waitFor({state:'detached'})
  return page.evaluate(() => {
    const canvas = document.querySelector('#garden canvas').getBoundingClientRect()
    const boxes = [...document.querySelectorAll('header button,.dock button')].filter(node => node.offsetWidth).map(node => {
      const box = node.getBoundingClientRect()
      return { label: node.getAttribute('aria-label'), box, reachable: node.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)) }
    })
    const valid = document.documentElement.scrollWidth === innerWidth && canvas.width === innerWidth && canvas.height === innerHeight &&
      boxes.every(({ box, reachable }) => reachable && box.x >= 0 && box.y >= 0 && box.right <= innerWidth + 1 && box.bottom <= innerHeight + 1 && box.height >= 43 && box.width >= 43)
    return valid || JSON.stringify({ scroll: document.documentElement.scrollWidth, innerWidth, canvas, boxes })
  })
}
async function playPath(page, sequence) {
  for (const id of sequence) {
    let card = page.locator('[data-magnet="' + id + '"]')
    await card.click()
    await page.waitForFunction(() => document.querySelector('#arena-status').textContent !== 'Magnetic pull…')
  }
}

try {
  for (const [width, height] of process.env.MAGNET_SMOKE ? [[390,844],[907,510],[1366,768]] : viewports) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce', deviceScaleFactor: width < 500 ? 2 : 1, hasTouch: width < 500 })
    observe(page)
    await page.goto(url)
    await page.locator('#inventory button').first().waitFor()
    assert.equal(await page.locator('#garden canvas').count(), 1)
    assert.equal(await visibleLayout(page), true, 'First level layout at ' + width + 'x' + height)
    if ([320,390,768,844,1366,1920].includes(width)) await snap(page, 'gameplay-' + width + 'x' + height)
    await page.evaluate(() => localStorage.setItem('magnet-crowd-save', JSON.stringify({ version: 1, completed: Array.from({ length: 19 }, (_, i) => i + 1), settings: { motion: true } })))
    await page.reload()
    await page.getByText('Grand Butterfly', { exact: true }).waitFor()
    assert.equal(await visibleLayout(page), true, 'Final level layout at ' + width + 'x' + height)
    if ([390,844,1366].includes(width)) await snap(page, 'grand-bloom-' + width + 'x' + height)
    report.viewports.push({ width, height, firstAndLast: true })
    await page.close()
  }

  const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, hasTouch: true, reducedMotion: 'reduce' })
  observe(page)
  await page.goto(url)
  await page.locator('#app[data-booting]').waitFor({state:'detached'})
  await page.getByRole('button', { name: 'Rose magnet, capacity 30' }).focus()
  await page.keyboard.press('Enter')
  await page.waitForFunction(() => document.querySelector('#count').textContent === '30 / 47')
  await page.reload()
  assert.match(await page.locator('#count').innerText(), /30\s*\/ 47/)
  await page.getByRole('button', { name: 'Undo', exact: true }).click()
  await page.evaluate(() => {
    const original = document.querySelector('[data-magnet="0"]')
    original.click()
    document.querySelector('[data-magnet="1"]').click()
  })
  await page.waitForFunction(() => document.querySelector('#arena-status').textContent !== 'Magnetic pull…')
  assert.match(await page.locator('#count').innerText(), /30\s*\/ 47/)
  await page.getByRole('button', { name: 'Undo', exact: true }).click()
  await page.getByRole('button', { name: 'Hint', exact: true }).click()
  assert.match(await page.locator('.guide').getAttribute('aria-label'), /Rose/)
  await page.getByRole('button', { name: 'Rose magnet, capacity 30' }).tap()
  await page.getByRole('button', { name: 'Sky magnet, capacity 17' }).tap()
  await page.getByRole('heading', { name: 'Level Complete' }).waitFor()
  await snap(page, 'victory-desktop')
  await page.getByRole('button', { name: 'Replay' }).click()
  await playPath(page, verified[0].witness)
  assert.equal(await page.locator('#coins').textContent(), '40')
  await page.getByRole('button', { name: /Next level/ }).click()
  await playPath(page, verified[1].witness)
  await page.getByRole('button', { name: /Next level/ }).click()
  await playPath(page, verified[2].witness)
  assert.match(await page.locator('dialog').innerText(), /Chain reaction/)
  await page.getByRole('button', { name: /Next level/ }).click()
  await page.getByRole('button', { name: 'Pause', exact: true }).click()
  await snap(page, 'pause-desktop')
  await page.getByRole('button', { name: 'Settings', exact: true }).click()
  await page.getByText('Reduce motion', { exact: true }).click()
  await snap(page, 'settings-desktop')
  await page.getByRole('button', { name: 'Privacy' }).click()
  await page.getByRole('heading', { name: 'Privacy' }).waitFor()
  await page.getByRole('button', { name: 'Back to settings' }).click()
  await page.getByRole('button', { name: 'Reset progress' }).click()
  await page.getByRole('button', { name: 'Keep my progress' }).click()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Levels', exact: true }).click()
  await snap(page, 'levels-desktop')
  await page.getByRole('button', { name: 'World map' }).click()
  await snap(page, 'world-map-desktop')
  await page.getByRole('button', { name: 'Back to puzzle' }).click()
  await page.getByRole('button', { name: 'Magnet Crowd 3D home' }).click()
  await snap(page, 'home-desktop')
  await page.getByRole('button', { name: 'Shape collection' }).click()
  await snap(page, 'collection-desktop')
  await page.getByRole('button', { name: 'Back home' }).click()
  await page.getByRole('button', { name: /Continue/ }).click()
  await page.getByRole('button', { name: 'Mute sound' }).click()
  await page.getByRole('button', { name: 'Unmute sound' }).waitFor()
  const before = await page.locator('#level-name').textContent()
  await page.setViewportSize({ width: 390, height: 844 })
  assert.equal(await page.locator('#level-name').textContent(), before)
  await page.getByRole('button', { name: 'Pause', exact: true }).click()
  await page.getByRole('button', { name: 'How to play' }).click()
  await snap(page, 'help-mobile')
  await page.getByRole('button', { name: 'Try it' }).click()
  await page.evaluate(() => {
    const gl = document.querySelector('#garden canvas').getContext('webgl2')
    const extension = gl.getExtension('WEBGL_lose_context')
    window.restoreGarden = () => extension.restoreContext()
    extension.loseContext()
  })
  await page.locator('#fallback').waitFor({ state: 'visible' })
  await snap(page, 'webgl-recovery-mobile')
  await page.evaluate(() => window.restoreGarden())
  await page.locator('#fallback').waitFor({ state: 'hidden' })
  await page.close()

  const fail = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  observe(fail)
  let deadlock
  for (const level of data) {
    const search = (state, path) => {
      if (outcome(level, state) === 'stuck') return path
      if (path.length >= 4 || outcome(level, state) === 'win') return
      for (const id of state.inventory) {
        const result = search(move(level, state, id).state, [...path, id])
        if (result) return result
      }
    }
    const sequence = search(start(level), [])
    if (sequence) { deadlock = { level, sequence }; break }
  }
  assert.ok(deadlock)
  await seed(fail, deadlock.level.id)
  await fail.goto(url)
  await playPath(fail, deadlock.sequence)
  await fail.getByRole('heading', { name: 'A little tangled' }).waitFor()
  await snap(fail, 'deadlock-mobile')
  await fail.getByRole('button', { name: 'Undo last move' }).click()
  await fail.getByRole('button', { name: 'Pause', exact: true }).click()
  await fail.getByRole('button', { name: 'Restart puzzle' }).click()
  await fail.getByRole('button', { name: 'Restart', exact: true }).click()
  assert.match(await fail.locator('#count').textContent(), /^0 /)
  await fail.close()

  const perf = await browser.newPage({ viewport: { width: 1366, height: 768 } })
  observe(perf)
  const cdp = await perf.context().newCDPSession(perf)
  await cdp.send('Network.enable')
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 40, downloadThroughput: 625000, uploadThroughput: 125000 })
  await seed(perf, 20, { motion: false })
  await perf.goto(url)
  await perf.locator('#garden canvas').waitFor()
  report.performance = await perf.evaluate(async () => {
    const navigation = performance.getEntriesByType('navigation')[0]
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    const ready = performance.now()
    const entries = [navigation, ...performance.getEntriesByType('resource')]
    const frames = []
    const start = performance.now()
    let previous = start
    await new Promise(resolve => {
      function frame(now) {
        if (now >= previous) frames.push(now - previous)
        previous = now
        if (now - start >= 3500) resolve()
        else requestAnimationFrame(frame)
      }
      requestAnimationFrame(frame)
    })
    const elapsed = previous - start
    const memory = performance.memory
    return { playableMs: Math.round(ready), transferBytes: entries.reduce((total, item) => total + item.transferSize, 0),
      rafFps: Math.round(frames.length * 1000 / elapsed * 10) / 10, maxFrameMs: Math.round(Math.max(...frames)),
      heapBytes: memory?.usedJSHeapSize ?? null }
  })
  const crowd = data.at(-1)
  const initialCrowd = start(crowd)
  const opening = rack(crowd, initialCrowd).filter(id => !isLocked(crowd, initialCrowd, id)).sort((a, b) => move(crowd, initialCrowd, b).pulls.length - move(crowd, initialCrowd, a).pulls.length)[0]
  report.performance.activePull = await perf.evaluate(async id => {
    const ready = performance.now()
    const count = document.querySelector('#count').textContent
    document.querySelector('[data-magnet="' + id + '"]').click()
    let frames = 0
    let longest = 0
    let last = ready
    await new Promise(resolve => {
      function frame() {
        const now = performance.now()
        longest = Math.max(longest, now - last)
        last = now
        frames++
        if (document.querySelector('#arena-status').textContent !== 'Magnetic pull…' || now - ready > 5000) resolve()
        else requestAnimationFrame(frame)
      }
      requestAnimationFrame(frame)
    })
    return { frames, elapsedMs: Math.round(last - ready), maxFrameMs: Math.round(longest), before: count, after: document.querySelector('#count').textContent }
  }, opening)
  await perf.close()
  const benign = errors.filter(error => !/CONTEXT_LOST_WEBGL/.test(error))
  assert.deepEqual(benign, [])
  report.scenarios = 'Keyboard, touch, reload, undo, hint, duplicate reward guard, chain, navigation, rotation, settings, context loss and restore, failure, restart.'
  writeFileSync(process.env.MAGNET_RESULTS ?? 'docs/v030/browser-results.json', JSON.stringify(report, null, 2) + '\n')
  console.log(JSON.stringify(report, null, 2))
} finally {
  await browser.close()
}





