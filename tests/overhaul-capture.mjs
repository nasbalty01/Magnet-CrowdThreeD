import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'
const out='docs/overhaul'
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-gpu','--enable-unsafe-swiftshader']})
try {
  for (const [width,height] of [[1366,768],[390,844],[320,568],[844,390],[768,1024]]) {
    const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'})
    page.on('pageerror',error=>console.error(error))
    await page.goto(process.env.MAGNET_TEST_URL ?? 'http://127.0.0.1:4180/')
    await page.locator('#garden canvas').waitFor()
    await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))})
    await page.screenshot({path:out+'/first-'+width+'x'+height+'.png'})
    if(width===1366 || width===390) {
      await page.getByRole('button',{name:'Magnet Crowd 3D home'}).click()
      await page.waitForTimeout(320)
      await page.screenshot({path:out+'/home-'+width+'x'+height+'.png'})
    }
    await page.close()
  }
} finally { await browser.close() }

