import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { writeFileSync } from 'node:fs'
const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--enable-gpu', '--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({ viewport: { width: 907, height: 510 }, reducedMotion: 'reduce' })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto(process.env.MAGNET_TEST_URL ?? 'http://127.0.0.1:4190/')
  await page.locator('#garden canvas').waitFor()
  await page.getByRole('button', { name: 'Rose magnet, capacity 30' }).click()
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole('button', { name: 'Sky magnet, capacity 17' }).click()
  await page.getByRole('heading', { name: 'Level Complete' }).waitFor()
  assert.deepEqual(errors, [])
  const result = { browser: browser.version(), viewports: [[907,510],[390,844]], firstLevelComplete: true }
  writeFileSync(process.env.MAGNET_RESULTS ?? 'docs/v030/edge-results.json', JSON.stringify(result, null, 2) + '\n')
  console.log(result)
} finally {
  await browser.close()
}




