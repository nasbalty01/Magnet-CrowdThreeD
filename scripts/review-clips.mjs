import { chromium } from 'playwright-core'
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const root = 'docs/v030/'
const metadata = JSON.parse(readFileSync(root + 'recordings.json', 'utf8'))
const browser = await chromium.launch({ executablePath: process.env.MAGNET_BROWSER ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe' })
try {
  const page = await browser.newPage()
  for (const name of ['desktop', 'mobile']) {
    const { path, width, height, seconds } = metadata[name]
    const source = readFileSync(path).toString('base64')
    const result = await page.evaluate(async ({ source, seconds, name }) => {
      const video = document.createElement('video')
      video.src = 'data:video/webm;base64,' + source
      await new Promise((resolve, reject) => { video.onloadeddata = resolve; video.onerror = reject })
      const samples = name === 'desktop' ? [5, 11, 35, 56] : [2, 6, 11, Math.min(16, seconds - 1)]
      const frames = []
      for (const time of samples) {
        await new Promise(resolve => { video.onseeked = resolve; video.currentTime = time })
        const canvas = document.createElement('canvas')
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight
        canvas.getContext('2d').drawImage(video,0,0)
        frames.push({ time, image:canvas.toDataURL('image/jpeg', .9).split(',')[1] })
      }
      return { width:video.videoWidth, height:video.videoHeight, frames }
    }, {source,seconds,name})
    assert.equal(result.width,width)
    assert.equal(result.height,height)
    assert.ok(new Set(result.frames.map(frame => frame.image)).size >= 3)
    for (const {time,image} of result.frames) writeFileSync(root+'clip-'+name+'-'+time.toFixed(0)+'s.jpg', Buffer.from(image,'base64'))
    console.log(name + ' clip decoded and frames vary across recorded scenes.')
  }
} finally { await browser.close() }


