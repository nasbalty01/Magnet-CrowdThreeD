import { chromium } from 'playwright-core'
import { writeFileSync } from 'node:fs'
const browser = await chromium.launch({
  executablePath: process.env.MAGNET_BROWSER ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  args: process.env.MAGNET_GPU ? ['--enable-gpu', '--enable-unsafe-swiftshader'] : ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
})
try {
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } })
  await page.addInitScript(() => {
    if (!localStorage.getItem('magnet-crowd-save')) localStorage.setItem('magnet-crowd-save', JSON.stringify({ version: 1, completed: Array.from({ length: 19 }, (_, i) => i + 1) }))
  })
  await page.goto(process.env.MAGNET_TEST_URL ?? 'http://127.0.0.1:4180/')
  const id = '#garden canvas'
  await page.locator(id).waitFor()
  const renderer = await page.locator(id).evaluate(canvas => {
    const gl = canvas.getContext('webgl2')
    const extension = gl.getExtension('WEBGL_debug_renderer_info')
    return extension ? gl.getParameter(extension.UNMASKED_RENDERER_WEBGL) : 'unavailable'
  })
  const samples = []
  for (const id of [1, 2, 3]) {
    const result = await page.evaluate(async id => {
      const before = document.querySelector('#count').textContent
      let previous = performance.now()
      const start = previous
      const intervals = []
      document.querySelector('[data-magnet="' + id + '"]').click()
      const changed = document.querySelector('#count').textContent
      await new Promise(resolve => {
        function frame() {
          const now = performance.now()
          intervals.push(now - previous)
          previous = now
          if (document.querySelector('#arena-status').textContent === 'Magnetic pull…' && now - start < 5000) requestAnimationFrame(frame)
          else resolve()
        }
        requestAnimationFrame(frame)
      })
      const elapsed = Math.round(previous - start)
      return { before, after: changed, elapsedMs: elapsed, frames: intervals.length, rafFps: Math.round(intervals.length * 1000 / elapsed * 10) / 10, maxFrameMs: Math.round(Math.max(...intervals)) }
    }, id)
    samples.push(result)
  }
  const result = { browser: browser.version(), renderer, viewport: [1366, 768], samples }
  writeFileSync(process.env.MAGNET_BENCHMARK ?? 'docs/overhaul/software-benchmark.json', JSON.stringify(result, null, 2) + '\n')
  console.log(result)
} finally {
  await browser.close()
}


