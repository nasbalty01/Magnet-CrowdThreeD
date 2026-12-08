import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { readFileSync } from 'node:fs'
const witness=JSON.parse(readFileSync('docs/verified-solutions.json','utf8'))
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-gpu','--enable-unsafe-swiftshader']})
try {
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  await page.goto('http://127.0.0.1:4190/')
  for(const level of witness.slice(0,5)){
    for (const id of level.witness) {
      const card=page.locator('[data-magnet="'+id+'"]')
      await card.waitFor()
      await page.waitForFunction(id=>{
        const button=document.querySelector('[data-magnet="'+id+'"]')
        if (!button || button.getAttribute('aria-disabled')==='true') return false
        const rect=button.getBoundingClientRect()
        return button.contains(document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2))
      },id,{timeout:6500})
      await card.click()
    }
    await page.getByRole('heading',{name:'Level Complete'}).waitFor()
    if(level.level===3) assert.match(await page.locator('dialog').textContent(),/Chain reaction/)
    await page.getByRole('button',{name:/Next level/}).click()
    console.log('Completed with motion and moved forward from level '+level.level)
  }
} finally { await browser.close() }

