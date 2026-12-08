import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { chromium } from 'playwright-core'
import { attraction, departureTime, dockingTime } from '../src/attraction.ts'
import { move, start } from '../src/rules.ts'

const base = process.env.MAGNET_TEST_URL ?? 'http://127.0.0.1:4200/'
const output = process.env.MAGNET_SHOTS ?? 'docs/owner-slice'
const levels = JSON.parse(readFileSync('src/levels.json', 'utf8'))
const solutions = JSON.parse(readFileSync('docs/verified-solutions.json', 'utf8'))
const intro = move(levels[0], start(levels[0]), solutions[0].witness[0])
const plan = attraction(intro.pulls)
assert.deepEqual(plan.events.map(({ pull }) => pull), intro.pulls)
assert.ok(plan.events[0].start > dockingTime)
assert.ok(plan.events.every((event, index) => !index || event.arrive > plan.events[index - 1].arrive))
assert.equal(plan.end, plan.events.at(-1).arrive + departureTime)

mkdirSync(output, { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.MAGNET_BROWSER ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  args: ['--enable-gpu', '--enable-unsafe-swiftshader', '--disable-background-timer-throttling'],
})
const evidence = []
const count = page => page.locator('#progress').getAttribute('aria-valuenow').then(Number)
const wallet = page => page.locator('#coins').textContent().then(Number)
const waitSettled = page => page.waitForFunction(() => document.querySelector('#arena-status').textContent !== 'Magnetic pull…')
const select = (page, id, touch) => {
  const card = page.locator('[data-magnet="' + id + '"]')
  return touch ? card.tap() : card.click()
}

try {
  for (const [width, height] of [[1366, 768], [390, 844], [768, 1024], [844, 390]]) {
    const size = width + 'x' + height
    const touch = width !== 1366
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto(base)
    await page.locator('#garden canvas').waitFor()
    await page.locator('#app[data-booting]').waitFor({state:'detached'})
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: output + '/level-1-' + size + '.png' })
    await page.evaluate(() => {
      const progress = document.querySelector('#progress')
      window.observedCounts = []
      new MutationObserver(() => window.observedCounts.push(Number(progress.getAttribute('aria-valuenow'))))
        .observe(progress, { attributes:true, attributeFilter:['aria-valuenow'] })
    })
    assert.equal(await count(page), 0)
    await select(page, solutions[0].witness[0], touch)
    assert.equal(await count(page), 0)
    await page.waitForFunction(() => document.querySelector('#arena-status').textContent === 'Magnetic pull…')
    if (width === 1366) {
      await page.waitForTimeout(860)
      await page.screenshot({ path: output + '/crowd-travel-' + size + '.png' })
    }
    const collection = await page.waitForFunction(target => {
      return window.observedCounts.find(n => n > 0 && n < target)
    }, intro.state.collected)
    const intermediate = await collection.jsonValue()
    await waitSettled(page)
    assert.equal(await count(page), intro.state.collected)

    await select(page, solutions[0].witness[1], touch)
    assert.equal(await wallet(page), 0)
    await page.getByRole('heading', { name: 'Level Complete' }).waitFor()
    const reward = await page.waitForFunction(() => {
      const n = Number(document.querySelector('#coins').textContent)
      return n > 0 && n < 40 && n
    })
    const intermediateWallet = await reward.jsonValue()
    if (width === 1366 || width === 390) await page.screenshot({ path: output + '/level-1-victory-' + size + '.png' })
    await page.waitForFunction(() => document.querySelector('#coins').textContent === '40')
    const next = page.getByRole('button', { name: /Next level/ })
    await (touch ? next.tap() : next.click())
    await page.getByRole('heading', { name: 'Color Bloom' }).waitFor()
    await page.waitForTimeout(670)
    await page.screenshot({ path: output + '/level-2-' + size + '.png' })
    assert.equal(await count(page), 0)
    for (const id of solutions[1].witness) {
      await select(page, id, touch)
      await waitSettled(page)
    }
    await page.getByRole('heading', { name: 'Level Complete' }).waitFor()
    assert.equal(await count(page), solutions[1].crowd)
    await page.waitForFunction(() => document.querySelector('#coins').textContent === '80')
    await page.reload()
    assert.equal(await wallet(page), 80)
    assert.deepEqual(errors, [])
    evidence.push({ viewport: size, input: touch ? 'touch emulation' : 'mouse', intermediate, firstMoveTotal: intro.state.collected, intermediateWallet, level2Solved: true, walletAfterReload: 80 })
    await page.close()
  }
  writeFileSync(output + '/opening-checks.json', JSON.stringify({ travelMs: plan.duration, firstMoveMs: plan.end, evidence }, null, 2) + '\n')
  console.log(evidence)
} finally {
  await browser.close()
}
