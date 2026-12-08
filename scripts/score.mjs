import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const ffmpeg = process.env.MAGNET_FFMPEG ?? 'ffmpeg'
const temp = mkdtempSync(join(tmpdir(), 'magnet-score-'))
mkdirSync('public/music',{ recursive:true })
const rate=24000, tau=Math.PI*2
const cues = [
  { name:'harbor', tempo:108, color:0, chords:[[60,64,67,74],[57,60,64,67],[53,57,60,64],[55,59,62,69]] },
  { name:'garden', tempo:105, color:1, chords:[[62,66,69,76],[59,62,66,69],[55,59,62,66],[57,61,64,71]] },
  { name:'tidepool', tempo:98, color:2, chords:[[57,60,64,71],[53,57,60,67],[60,64,67,74],[55,59,62,69]] },
  { name:'orchard', tempo:91, color:3, chords:[[65,69,72,79],[62,65,69,72],[58,62,65,69],[60,64,67,74]] },
  { name:'garden-opening', tempo:104, color:4, chords:[[62,66,69,76],[57,61,64,71],[59,62,66,73],[55,59,62,69],[64,67,71,78],[57,61,64,71],[54,57,61,69],[59,62,66,73]] },
]
const melody=[
  [0,.75,1.5,2.5,3.25],[.5,1.25,1.75,2.75],[0,1,1.75,2.5,3.5],
  [0,.5,1.5,2,3],[.25,1,1.5,2.25,3],[0,.75,2,2.75],[.5,1.5,2.25,3.25],[0,1,2,3.5],
]
const pattern=[[1,2,3,2,0],[0,1,3,2],[3,2,1,2,3],[2,3,1,0,2],[1,3,2,1,0],[0,2,1,3],[2,1,3,2],[3,2,1,0]]
for(const cue of cues.filter(cue => !process.env.MAGNET_SCORE || process.env.MAGNET_SCORE === cue.name)) {
  const beat=60/cue.tempo
  const bars=24
  const samples=Math.floor(rate*beat*bars*4)
  const left=new Float32Array(samples), right=new Float32Array(samples)
  function note(start, midi, length, amp, pan, voice) {
    const f=440*2**((midi-69)/12)
    const first=Math.round(start*rate)
    let seed=first+4321
    for(let n=0;n<length*rate;n++){
      const t=n/rate
      const attack=Math.min(1,t/(voice===2?.14:.009))
      let sample=0
      if(voice===0)sample=Math.sin(tau*f*t)*Math.exp(-t*5.8)+.23*Math.sin(tau*f*t*2.01)*Math.exp(-t*13)+.12*Math.sin(tau*f*t*3.98)*Math.exp(-t*24)
      if(voice===1)sample=(Math.sin(tau*f*t)+.16*Math.sin(tau*f*t*2))*Math.exp(-t*3.2)
      if(voice===2)sample=(.46*Math.sin(tau*f*t)+.28*Math.sin(tau*f*t*1.003)+.18*Math.sin(tau*f*t*2))*Math.min(1,Math.max(0,(length-t)*3))
      if(voice===3){seed=(Math.imul(seed,1664525)+1013904223)>>>0; sample=(seed/2147483648-1)*Math.exp(-t*51)}
      if(voice===4) {
        const phase = tau*f*t
        sample = Math.sin(phase)*Math.exp(-t*3.2) + .32*Math.sin(phase*2.001)*Math.exp(-t*5.7) + .17*Math.sin(phase*3.005)*Math.exp(-t*9) + .08*Math.sin(phase*5.01)*Math.exp(-t*22)
      }
      if(voice===5) {
        const phase = tau*f*t + .11*Math.sin(t*tau*4.3)
        sample = (.82*Math.sin(phase)+.19*Math.sin(phase*2)+.075*Math.sin(phase*3))*Math.min(1,t*9)*Math.exp(-t*.58)
      }
      const release=Math.min(1,(length-t)*16)
      const v=sample*amp*attack*release
      const i=(first+n)%samples
      left[i]+=v*Math.sqrt((1-pan)*.5)
      right[i]+=v*Math.sqrt((1+pan)*.5)
    }
  }
  for(let bar=0;bar<bars;bar++){
    const opening = cue.name === 'garden-opening'
    const progression = [0,1,2,3,0,4,3,5,2,6,3,0,4,7,3,5,0,1,4,5,2,3,4,5]
    const chord=cue.chords[opening ? progression[bar] : (bar + (bar>=16 && bar%4===2?1:0))%4]
    const time=bar*4*beat
    const phrase=(bar+cue.color*2)%melody.length
    note(time,chord[0]-24,beat*1.62,.19,0,1)
    note(time+beat*(bar%2?2.5:2),chord[2]-24,beat*1.3,.13,0,1)
    for(let i=0;i<3;i++)note(time+i*.04,chord[i]-12,beat*3.88,opening ? .055 : .051,.36*(i-1),2)
    melody[phrase].forEach((tick,i)=>{
      const pitch=chord[pattern[phrase][i]]+(bar>=8&&bar<16&&i%3===0?12:0)
      const t=time+tick*beat
      const pan=(i%3-1)*.39
      note(t,pitch,beat*(opening ? 2.03 : 1.68),.114,pan,opening ? 4 : 0)
      note(t+beat*.53,pitch,beat*.92,.029,-pan,opening ? 4 : 0)
    })
    for(const b of [.55,1.52,2.55,3.52])note(time+b*beat,0,.095,opening ? .016 : b>2?.031:.022,b%2>.9?.55:-.51,3)
    if (opening) {
      const b = bar % 4 === 1 ? 1.35 : 2.35
      note(time+beat*b,chord[1]+(bar>=8&&bar<16?12:0),beat*2.14,.050,.41,5)
      note(time+beat*3.48,chord[2]-12,beat*.68,.050,-.43,4)
    }
  }
  const wav=Buffer.alloc(44+samples*4)
  wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(2,22);wav.writeUInt32LE(rate,24);wav.writeUInt32LE(rate*4,28);wav.writeUInt16LE(4,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(samples*4,40)
  for(let i=0;i<samples;i++){
    const fade = cue.name === 'garden-opening' ? Math.max(0, 1 - (samples - i - 1) / Math.round(rate * .023)) : 0
    const blend = fade*fade*(3-2*fade)
    wav.writeInt16LE(Math.round(Math.tanh((left[i]*(1-blend)+left[0]*blend)*1.8)*32000),44+i*4)
    wav.writeInt16LE(Math.round(Math.tanh((right[i]*(1-blend)+right[0]*blend)*1.8)*32000),46+i*4)
  }
  const source=join(temp,cue.name+'.wav')
  writeFileSync(source,wav)
  execFileSync(ffmpeg,['-hide_banner','-loglevel','error','-y','-i',source,'-c:a','libvorbis','-q:a','3','public/music/'+cue.name+'.ogg'])
  console.log(cue.name, (samples/rate).toFixed(2)+'s stereo')
}

