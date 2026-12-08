import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { writeFileSync } from 'node:fs'
const browser = await chromium.launch({
  executablePath: process.env.MAGNET_BROWSER ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
})
try {
  const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 907, height: 510 } })
  const url = process.env.MAGNET_PLATFORM_URL ?? 'http://127.0.0.1:4191/'
  await page.route('https://sdk.crazygames.com/crazygames-sdk-v3.js', route => route.fulfill({
    contentType: 'text/javascript',
    body: `
      window.sdkEvents = []
      window.CrazyGames = { SDK: {
        init: async () => sdkEvents.push('init'),
        data: {
          getItem: key => { sdkEvents.push('read'); return localStorage.getItem('mock:' + key) },
          setItem: (key, value) => { sdkEvents.push('save'); localStorage.setItem('mock:' + key, value) }
        },
        game: Object.fromEntries(['loadingStart', 'loadingStop', 'gameplayStart', 'gameplayStop'].map(name => [name, () => sdkEvents.push(name)]))
      } }
    `,
  }))
  await page.goto(url)
  await page.getByRole('button', { name: 'Rose magnet, capacity 30' }).click()
  await page.getByRole('button', { name: 'Pause', exact: true }).click()
  await page.getByRole('button', { name: 'Resume', exact: true }).click()
  const events = await page.evaluate(() => window.sdkEvents)
  assert.deepEqual(events, ['init', 'loadingStart', 'read', 'loadingStop', 'gameplayStart', 'save', 'gameplayStop', 'gameplayStart'])
  await page.reload()
  assert.match(await page.locator('#count').innerText(), /30\s*\/ 47/)
  await page.unroute('https://sdk.crazygames.com/crazygames-sdk-v3.js')
  await page.route('https://sdk.crazygames.com/crazygames-sdk-v3.js', route => route.abort())
  await page.reload({ waitUntil: 'commit' })
  await page.getByText('Platform services are unavailable. Reload to reconnect.').waitFor()
  await page.getByRole('button', { name: 'Rose magnet, capacity 30' }).click()
  assert.match(await page.locator('#count').innerText(), /30\s*\/ 47/)
  writeFileSync(process.env.MAGNET_RESULTS ?? 'docs/v030/platform-results.json', JSON.stringify({ mockLifecycle: events, mockSaveReload: true, sdkNetworkFailureFallback: true }, null, 2) + '\n')
  console.log('Mock SDK lifecycle, storage reload and network failure passed.')
} finally {
  await browser.close()
}




