import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import { chromium } from 'playwright-core'
const browser=await chromium.launch({executablePath:process.env.MAGNET_BROWSER ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-gpu','--enable-unsafe-swiftshader']})
try {
  const page=await browser.newPage({viewport:{width:907,height:510},reducedMotion:'reduce'})
  await page.addInitScript(()=>{
    const Base=window.AudioContext
    window.AudioContext=class extends Base{
      constructor(...args){super(...args);window.observedAudio=this}
    }
  })
  await page.goto(process.env.MAGNET_TEST_URL ?? 'http://127.0.0.1:4190/')
  await page.locator('[data-magnet="0"]').waitFor()
  assert.equal(await page.evaluate(()=>Boolean(window.observedAudio)),false)
  await page.locator('[data-magnet="0"]').click()
  await page.waitForFunction(()=>window.observedAudio?.state==='running')
  await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
  await page.evaluate(()=>Object.defineProperty(document,'hasFocus',{value:()=>false,configurable:true}))
  await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
  await page.waitForFunction(()=>window.observedAudio?.state==='suspended')
  await page.evaluate(()=>{delete document.hasFocus;window.dispatchEvent(new Event('focus'))})
  await page.waitForFunction(()=>window.observedAudio?.state==='running')
  writeFileSync(process.env.MAGNET_RESULTS ?? 'docs/v030/audio-lifecycle-results.json',JSON.stringify({ gestureStart:true, simulatedBlurSuspends:true, simulatedFocusResumes:true },null,2)+'\n')
  console.log('Audio waits for input and suspends and resumes on focus lifecycle.')
} finally {
  await browser.close()
}

