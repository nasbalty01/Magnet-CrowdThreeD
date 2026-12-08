import { chromium } from 'playwright-core'
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { move, outcome, start } from '../src/rules.ts'

const base = process.env.MAGNET_TEST_URL ?? 'http://127.0.0.1:4190/'
const output = process.env.MAGNET_SHOTS ?? 'docs/v030'
const levels = JSON.parse(readFileSync('src/levels.json', 'utf8'))
const solutions = JSON.parse(readFileSync('docs/verified-solutions.json', 'utf8'))
mkdirSync(output, { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.MAGNET_BROWSER ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  args: ['--enable-gpu', '--enable-unsafe-swiftshader', '--disable-background-timer-throttling'],
})

async function play(page, ids, touch, interval) {
  for (const id of ids) {
    const card = page.locator('[data-magnet="' + id + '"]')
    await (touch ? card.tap() : card.click())
    await page.waitForFunction(() => document.querySelector('#arena-status').textContent !== 'Magnetic pull…')
    await page.waitForTimeout(interval)
  }
}

async function record(name, native, capture, execute, audioOnly = false) {
  const page = await browser.newPage({ viewport: native, hasTouch: native.width < 500 || name.includes("landscape") })
  const audio = []
  let soundStarted = 0
  await page.exposeBinding('exportGameAudio', (_source, data, stamp) => {
    soundStarted ||= stamp
    audio.push(Buffer.from(data,'base64'))
  })
  await page.addInitScript(() => {
    const nativeConnect = AudioNode.prototype.connect
    const observed = new WeakSet()
    AudioNode.prototype.connect = function (destination,...options) {
      const result = nativeConnect.call(this,destination,...options)
      if (destination instanceof AudioDestinationNode && !observed.has(this.context)) {
        observed.add(this.context)
        const stream = this.context.createMediaStreamDestination()
        nativeConnect.call(this,stream)
        const recorder = new MediaRecorder(stream.stream,{ mimeType:'audio/webm;codecs=opus' })
        const start = Date.now()
        const uploads = []
        recorder.ondataavailable = event => {
          if (!event.data.size) return
          uploads.push(new Promise(resolve => {
            const reader=new FileReader()
            reader.onload=()=>window.exportGameAudio(reader.result.split(',')[1],start).then(resolve)
            reader.readAsDataURL(event.data)
          }))
        }
        window.stopGameAudio=()=>new Promise(resolve=>{
          if(recorder.state==='inactive'){ resolve(); return }
          recorder.onstop=()=>Promise.all(uploads).then(resolve)
          recorder.stop()
        })
        recorder.start(900)
      }
      return result
    }
  })
  const session = audioOnly ? undefined : await page.context().newCDPSession(page)
  const frames = []
  let previous = 0
  const started = Date.now()
  session?.on('Page.screencastFrame', frame => {
    const now = Date.now()
    void session.send('Page.screencastFrameAck', { sessionId: frame.sessionId }).catch(() => {})
    if (frames.length === 0 || now - previous >= (process.env.MAGNET_ART_REVIEW ? 32 : 46)) {
      frames.push({ at: now - started, data: frame.data })
      previous = now
    }
  })
  await session?.send('Page.startScreencast', { format: 'jpeg', quality: process.env.MAGNET_ART_REVIEW ? 86 : 73, maxWidth: capture.width, maxHeight: capture.height, everyNthFrame: 1 })
  const markers = await execute(page, started)
  const seconds = (Date.now() - started) / 1000
  await session?.send('Page.stopScreencast')
  await page.evaluate(()=>window.stopGameAudio?.())
  await page.close()
  if(!audio.length) throw Error('No game audio captured')
  if (audioOnly) {
    const path = output + '/' + name + '.webm'
    writeFileSync(path,Buffer.concat(audio))
    return { path, seconds, audio:'Actual mixed Web Audio output' }
  }
  if (process.env.MAGNET_ART_REVIEW) {
    const path = output + '/' + name + '.webm'
    const ffmpeg = process.env.MAGNET_FFMPEG ?? 'ffmpeg'
    const work = mkdtempSync(join(tmpdir(),'magnet-art-record-'))
    const schedule = join(work,'frames.ffconcat')
    const sound = join(work,'sound.webm')
    const lines = ['ffconcat version 1.0']
    frames.forEach((frame,index) => {
      const file = 'frame-' + index + '.jpg'
      writeFileSync(join(work,file),Buffer.from(frame.data,'base64'))
      lines.push("file '" + file + "'")
      const time = index === 0 ? 0 : frame.at
      const next = frames[index+1]?.at ?? seconds*1000
      lines.push('duration ' + (Math.max(1,next-time)/1000).toFixed(3))
    })
    lines.push("file 'frame-" + (frames.length-1) + ".jpg'")
    writeFileSync(schedule,lines.join('\n')+'\n')
    writeFileSync(sound,Buffer.concat(audio))
    const audioOffset = Math.max(0,(soundStarted-started)/1000)
    execFileSync(ffmpeg,['-hide_banner','-loglevel','error','-y','-f','concat','-safe','0','-i','frames.ffconcat','-itsoffset',String(audioOffset),'-i','sound.webm','-map','0:v','-map','1:a','-vf','format=yuv420p','-vsync','vfr','-c:v','libvpx-vp9','-deadline','realtime','-cpu-used','6','-crf','25','-b:v','0','-c:a','copy',resolve(path)],{cwd:work})
    return { path,seconds,width:capture.width,height:capture.height,capturedFrames:frames.length,markers,audio:'Actual mixed Web Audio output' }
  }
  const encoder = await browser.newPage()
  const stream = await encoder.evaluate(async ({ frames, capture, seconds }) => {
    const canvas = document.createElement('canvas')
    canvas.width = capture.width
    canvas.height = capture.height
    document.body.append(canvas)
    const ctx = canvas.getContext('2d')
    const recorder = new MediaRecorder(canvas.captureStream(24), { mimeType: 'video/webm;codecs=vp8', videoBitsPerSecond: 1600000 })
    const parts = []
    recorder.addEventListener('dataavailable', e => parts.push(e.data))
    const drawn = await Promise.all(frames.map(async frame => {
      const image = new Image()
      image.src = 'data:image/jpeg;base64,' + frame.data
      await image.decode()
      return { at: frame.at, image }
    }))
    const finished = new Promise(resolve => recorder.addEventListener('stop', () => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result.split(',')[1])
      reader.readAsDataURL(new Blob(parts, { type: 'video/webm' }))
    }))
    recorder.start()
    await new Promise(resolve => {
      const begin = performance.now()
      let next = 0
      function frame(now) {
        const elapsed = now - begin
        let draw
        while (next < drawn.length && (drawn[next].at <= elapsed || next === 0)) draw = drawn[next++].image
        if (draw) ctx.drawImage(draw, 0, 0, canvas.width, canvas.height)
        if (elapsed < seconds * 1000) requestAnimationFrame(frame)
        else resolve()
      }
      requestAnimationFrame(frame)
    })
    recorder.stop()
    return finished
  }, { frames, capture, seconds })
  await encoder.close()
  const path = output + '/' + name + '.webm'
  const ffmpeg=process.env.MAGNET_FFMPEG ?? 'ffmpeg'
  const work=mkdtempSync(join(tmpdir(),'magnet-record-'))
  const picture=join(work,name+'.picture.webm')
  const sound=join(work,name+'.sound.webm')
  writeFileSync(picture, Buffer.from(stream,'base64'))
  writeFileSync(sound,Buffer.concat(audio))
  const offset=Math.max(0,(soundStarted-started)/1000)
  execFileSync(ffmpeg,['-hide_banner','-loglevel','error','-y','-i',picture,'-itsoffset',String(offset),'-i',sound,'-map','0:v','-map','1:a','-c','copy',path])
  return { path, seconds, width: capture.width, height: capture.height, capturedFrames: frames.length, markers, audio:'Actual mixed Web Audio output' }
}

function losingPath() {
  for (const level of levels) {
    const find = (state, path) => {
      if (outcome(level, state) === 'stuck') return path
      if (path.length >= 4 || outcome(level, state) === 'win') return
      for (const id of state.inventory) {
        const result = move(level, state, id)
        const found = result && find(result.state, [...path, id])
        if (found) return found
      }
    }
    const moves = find(start(level), [])
    if (moves) return { level, moves }
  }
  throw Error('No failure fixture')
}
try {
  if (process.env.MAGNET_PRODUCTION_REVIEW) {
    const viewport = { width:1366,height:768 }
    const clip = await record('production-review-tour',viewport,viewport,async page=>{
      await page.goto(base)
      await page.locator('#inventory button').first().waitFor()
      await page.waitForTimeout(550)
      for (const solution of solutions.slice(0,3)) {
        await play(page,solution.witness,false,280)
        await page.getByRole('heading',{name:'Level Complete'}).waitFor()
        await page.waitForTimeout(1450)
        await page.getByRole('button',{name:/Next level/}).click()
        await page.waitForTimeout(580)
      }
      const home = page.getByRole('button',{name:'Magnet Crowd 3D home'})
      await home.click()
      await page.locator('.garden-cover').evaluate(image=>image.decode())
      await page.waitForTimeout(1000)
      for (const route of ['worlds','collection','daily','shop']) {
        await page.locator('#sheet [data-action="' + route + '"]').click()
        await page.waitForTimeout(1000)
        if (route === 'worlds') {
          await page.locator('#sheet [data-action="resume"]').click()
          await home.click()
        } else await page.locator('#sheet [data-action="home"]').click()
      }
    })
    writeFileSync(output + '/production-review-tour.json',JSON.stringify(clip,null,2)+'\n')
    console.log(clip)
  } else if (process.env.MAGNET_ART_REVIEW) {
    const mode = process.env.MAGNET_CAPTURE ?? 'desktop'
    const viewport = mode === 'portrait' ? { width:390,height:844 } : mode === 'queue' ? {width:907,height:510} : { width:1366,height:768 }
    const clip = await record(mode === 'effects' ? 'effects-preview' : mode === 'queue' ? 'queue-demo' : 'opening-' + mode, viewport, viewport, async (page, started) => {
      if (mode === 'queue' || mode === 'effects') {
        await page.addInitScript(capture => {
          localStorage.setItem('magnet-crowd-save', JSON.stringify(capture === 'queue' ?
            { version:1, completed:Array.from({ length:19 },(_,i)=>i+1), puzzle:{level:20,moves:[]} } :
            { version:1, settings:{music:0,master:.75,effects:.7} }))
        }, mode)
      }
      await page.goto(base)
      await page.locator('#inventory button').first().waitFor()
      const ready = (Date.now() - started) / 1000
      await page.waitForTimeout(740)
      const pressTimestamp = () => page.evaluate(() => performance.timeOrigin + performance.getEntriesByName('magnet-first-input')[0].startTime)
      if (mode === 'queue') {
        await play(page, solutions[19].witness.slice(0,3), false, 520)
        return { ready,pull: (await pressTimestamp() - started) / 1000 }
      }
      await play(page, solutions[0].witness, mode === 'portrait', 510)
      const pull = (await pressTimestamp() - started) / 1000
      await page.getByRole('heading', {name:'Level Complete'}).waitFor()
      const victory = (Date.now() - started) / 1000
      await page.waitForTimeout(1420)
      const next = page.getByRole('button', {name:/Next level/})
      await (mode === 'portrait' ? next.tap() : next.click())
      const transition = (Date.now() - started) / 1000
      await page.waitForTimeout(780)
      if (mode !== 'effects') await play(page, solutions[1].witness, mode === 'portrait', 440)
      await page.waitForTimeout(1360)
      return { ready,pull,victory,transition }
    }, mode === 'effects')
    writeFileSync(output + '/recording-' + mode + '.json', JSON.stringify(clip,null,2)+'\n')
    console.log(clip)
  } else if (process.env.MAGNET_OPENING_SLICE) {
    const portrait = process.env.MAGNET_CAPTURE === 'mobile'
    const viewport = portrait ? { width: 390, height: 844 } : { width: 1366, height: 768 }
    const mode = portrait ? 'portrait' : 'desktop'
    const clip = await record('opening-to-level-two-' + mode, viewport, viewport, async page => {
      await page.goto(base)
      await page.locator('[data-magnet="0"]').waitFor()
      await page.waitForTimeout(1150)
      await play(page, solutions[0].witness, portrait, 700)
      await page.getByRole('heading', { name: 'Level Complete' }).waitFor()
      await page.waitForTimeout(1550)
      const next = page.getByRole('button', { name: /Next level/ })
      await (portrait ? next.tap() : next.click())
      await page.waitForTimeout(1050)
      await play(page, solutions[1].witness, portrait, 500)
      await page.getByRole('heading', { name: 'Level Complete' }).waitFor()
      await page.waitForTimeout(1800)
    })
    writeFileSync(output + '/recording-' + mode + '.json', JSON.stringify(clip, null, 2) + '\n')
    console.log(clip)
  } else if (process.env.MAGNET_WORLD_TOUR) {
    const tour = await record('world-tour-landscape',{width:907,height:510},{width:907,height:510},async page=>{
      await page.addInitScript(()=>{
        if(!localStorage.getItem('magnet-crowd-save'))localStorage.setItem('magnet-crowd-save',JSON.stringify({version:1,completed:Array.from({length:14},(_,i)=>i+1)}))
      })
      await page.goto(base)
      await page.getByRole('button',{name:'Magnet Crowd 3D home'}).click()
      await page.waitForTimeout(1400)
      await page.getByRole('button',{name:'Shape collection'}).click()
      await page.waitForTimeout(1200)
      await page.getByRole('button',{name:'Back home'}).click()
      for(const destination of [{name:'Color Garden',id:1},{name:'Tidepool',id:8},{name:'Cloud Orchard',id:15}]){
        await page.getByRole('button',{name:'World map',exact:true}).click()
        await page.waitForTimeout(1200)
        await page.getByRole('button',{name:new RegExp(destination.name)}).click()
        await page.getByRole('button',{name:new RegExp('^Level '+destination.id+',')}).click()
        await page.waitForTimeout(1100)
        await play(page,solutions[destination.id-1].witness.slice(0,1),true,680)
        await page.getByRole('button',{name:'Magnet Crowd 3D home'}).click()
      }
    })
    writeFileSync(output+'/world-recording.json',JSON.stringify(tour,null,2)+'\n')
    console.log(tour)
  } else {
  const desktop = process.env.MAGNET_CAPTURE === 'mobile' ? undefined : await record('first-minute-desktop', { width: 1280, height: 720 }, { width: 960, height: 540 }, async (page, started) => {
    await page.goto(base)
    await page.locator('[data-magnet="0"]').waitFor()
    await page.waitForTimeout(2400)
    for (let i = 0; i < 5; i++) {
      const ids = solutions[i].witness
      if (i === 1) {
        await play(page, ids.slice(0, 1), false, 900)
        await page.getByRole('button', { name: 'Undo', exact: true }).click()
        await page.waitForTimeout(850)
      }
      await play(page, ids, false, 810)
      await page.getByRole('heading', { name: 'Level Complete' }).waitFor()
      await page.waitForTimeout(2300)
      await page.getByRole('button', { name: /Next level/ }).click()
      await page.waitForTimeout(1275)
    }
    const remaining = 60000 - (Date.now() - started)
    if (remaining > 0) await page.waitForTimeout(remaining)
  })
  if (desktop) {
    writeFileSync(output + '/desktop-recording.json', JSON.stringify(desktop,null,2)+'\n')
    console.log(desktop)
  }
  const mobile = process.env.MAGNET_CAPTURE === 'desktop' ? undefined : await record('retry-and-grand-bloom-mobile', { width: 390, height: 844 }, { width: 390, height: 844 }, async page => {
    const deadlock = losingPath()
    await page.addInitScript(id => {
      if (!localStorage.getItem('magnet-crowd-save')) localStorage.setItem('magnet-crowd-save', JSON.stringify({ version: 1, completed: Array.from({ length: 19 }, (_, i) => i + 1), puzzle:{ level:id, moves:[] } }))
    }, deadlock.level.id)
    await page.goto(base)
    await play(page, deadlock.moves, true, 680)
    await page.getByRole('heading', { name: 'A little tangled' }).waitFor()
    await page.waitForTimeout(1900)
    await page.getByRole('button', { name: 'Undo last move', exact: true }).tap()
    await play(page, deadlock.moves.slice(-1), true, 510)
    await page.getByRole('button', { name: 'Retry', exact: true }).tap()
    await page.waitForTimeout(1050)
    await page.getByRole('button',{name:'Pause',exact:true}).tap()
    await page.getByRole('button',{name:'Levels',exact:true}).tap()
    await page.getByRole('button',{name:/^Level 20,/}).tap()
    await page.getByText('Grand Butterfly', { exact: true }).waitFor()
    await page.waitForTimeout(1600)
    await play(page, solutions[19].sequence.slice(0, 6), true, 730)
  })
  if (mobile) {
    writeFileSync(output + '/mobile-recording.json', JSON.stringify(mobile,null,2)+'\n')
    console.log(mobile)
  }
  if (desktop && mobile) writeFileSync(output + '/recordings.json', JSON.stringify({ desktop, mobile, source: 'Actual Chromium viewport and mixed game audio.' }, null, 2) + '\n')
  }
} finally {
  await browser.close()
}



