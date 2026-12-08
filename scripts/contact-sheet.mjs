import { chromium } from 'playwright-core'
import { readFileSync, readdirSync } from 'node:fs'
const root = 'docs/screenshots/'
const files = readdirSync(root).filter(name => name.endsWith('.png') && name !== 'contact-sheet.png' && !name.startsWith('check-'))
const browser = await chromium.launch({ executablePath: process.env.MAGNET_BROWSER ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe' })
try {
  const page = await browser.newPage({ viewport: { width: 1360, height: 900 } })
  await page.setContent('<style>body{margin:0;padding:24px;background:#171a3d;color:#fff;font:16px system-ui}h1{margin:0 0 16px}main{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}figure{margin:0;padding:8px;background:#2e2650;border-radius:10px}img{display:block;width:100%;height:250px;object-fit:contain}figcaption{text-align:center;margin:8px 0}</style><h1>Magnet Crowd 3D · Visual review</h1><main>' + files.map(name => '<figure><img alt="" src="data:image/png;base64,' + readFileSync(root + name).toString('base64') + '"><figcaption>' + name.replace(/\.png$/, '').replaceAll('-', ' ') + '</figcaption></figure>').join('') + '</main>')
  await page.screenshot({ path: root + 'contact-sheet.png', fullPage: true })
} finally {
  await browser.close()
}

