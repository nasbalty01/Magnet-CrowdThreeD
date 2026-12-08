import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { writeFileSync } from 'node:fs'
const browser = await chromium.launch({ executablePath: process.env.MAGNET_BROWSER ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', args: ['--enable-unsafe-swiftshader', '--enable-gpu'] })
try {
  const page = await browser.newPage({ viewport: { width: 907, height: 510 }, reducedMotion: 'reduce' })
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Network.enable')
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 40, downloadThroughput: 625000, uploadThroughput: 125000 })
  await page.goto(process.env.MAGNET_TEST_URL ?? 'http://127.0.0.1:4180/')
  await page.locator('#inventory button').first().waitFor()
  const cold = await page.evaluate(async () => {
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    return { approxPlayableMs: Math.round(performance.now()), transferBytes: [...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')].reduce((total, entry) => total + entry.transferSize, 0) }
  })
  const settle = () => page.waitForFunction(() => document.querySelector('#arena-status').textContent !== 'Magnetic pull…')
  async function cycle(count) {
    for (let i = 0; i < count; i++) {
      await page.evaluate(() => document.querySelector('[data-magnet="0"]').click())
      await settle()
      await page.evaluate(() => document.querySelector('[data-magnet="1"]').click())
      await settle()
      await page.getByRole('heading', { name: 'Level Complete' }).waitFor()
      await page.evaluate(() => document.querySelector('dialog [data-action="restart"]').click())
    }
  }
  async function heap() {
    await cdp.send('HeapProfiler.collectGarbage')
    return (await cdp.send('Runtime.getHeapUsage')).usedSize
  }
  await cycle(2)
  const warm = await heap()
  await cycle(10)
  const repeated = await heap()
  assert.equal(await page.locator('#coins').textContent(), '40')
  const result = { runs: 12, cold, warmedHeapBytes: warm, finalHeapBytes: repeated, deltaBytes: repeated - warm }
  writeFileSync('docs/overhaul/endurance-results.json', JSON.stringify(result, null, 2) + '\n')
  console.log(result)
} finally {
  await browser.close()
}


