import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright-core'
const browser = await chromium.launch({ executablePath: process.env.MAGNET_BROWSER ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', args: ['--enable-unsafe-swiftshader', '--enable-gpu'] })
try {
  const reference = await browser.newPage()
  for (const [width, height, deviceScaleFactor] of [[390,844,2],[844,390,1],[1366,768,1]]) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor, reducedMotion: 'reduce' })
    await page.goto(process.env.MAGNET_TEST_URL ?? 'http://127.0.0.1:4190/')
    await page.locator('#garden canvas').waitFor()
    const sample = (await page.screenshot({ animations: 'disabled' })).toString('base64')
    const baseline = readFileSync('docs/v030/gameplay-' + width + 'x' + height + '.png').toString('base64')
    const divergent = await reference.evaluate(async ([sample, baseline]) => {
      const load = async source => {
        const image = new Image()
        image.src = 'data:image/png;base64,' + source
        await image.decode()
        const canvas = document.createElement('canvas')
        canvas.width = image.width
        canvas.height = image.height
        const ctx = canvas.getContext('2d')
        ctx.drawImage(image, 0, 0)
        return ctx.getImageData(0, 0, canvas.width, canvas.height).data
      }
      const [a, b] = await Promise.all([load(sample), load(baseline)])
      if (a.length !== b.length) return 1
      let changed = 0
      for (let index = 0; index < a.length; index += 4) {
        if (Math.max(Math.abs(a[index] - b[index]), Math.abs(a[index + 1] - b[index + 1]), Math.abs(a[index + 2] - b[index + 2])) > 20) changed++
      }
      return changed / (a.length / 4)
    }, [sample, baseline])
    assert.ok(divergent < .015, width + 'x' + height + ' visual change ' + (divergent * 100).toFixed(2) + '%')
    console.log(width + 'x' + height + ': ' + (divergent * 100).toFixed(2) + '% of pixels exceeded tolerance')
    await page.close()
  }
} finally {
  await browser.close()
}



