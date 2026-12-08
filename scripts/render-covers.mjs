import { chromium } from 'playwright-core'
import { readFileSync } from 'node:fs'
const folder='docs/v030/marketing/'
const landscape=readFileSync(folder+'garden-concept.png').toString('base64')
const orchard=readFileSync(folder+'orchard-concept.png').toString('base64')
const logo=readFileSync('public/wordmark.svg').toString('base64')
const browser=await chromium.launch({executablePath:process.env.MAGNET_BROWSER ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe'})
try {
  for(const spec of [
    {name:'landscape-cover',width:1920,height:1080,art:landscape,ox:'center',left:'17%',top:'45%',mark:'31%'},
    {name:'portrait-cover',width:800,height:1200,art:orchard,ox:'center',left:'50%',top:'12%',mark:'65%'},
    {name:'square-cover',width:800,height:800,art:landscape,ox:'80% center',left:'32%',top:'17%',mark:'55%'},
  ]){
    const page=await browser.newPage({viewport:{width:spec.width,height:spec.height}})
    await page.setContent('<style>body{margin:0;overflow:hidden;background:#11577b}.art{position:fixed;inset:0;width:100%;height:100%;object-fit:cover;object-position:'+spec.ox+'}.mark{position:fixed;left:'+spec.left+';top:'+spec.top+';width:'+spec.mark+';translate:-50% -50%;filter:drop-shadow(0 4px 12px #0b334f77)}</style><img class="art" src="data:image/png;base64,'+spec.art+'"><img class="mark" src="data:image/svg+xml;base64,'+logo+'">')
    await page.screenshot({path:folder+spec.name+'.png'})
    await page.close()
  }
} finally { await browser.close() }

