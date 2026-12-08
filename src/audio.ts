import type { Settings } from './save.ts'

const tracks = ['harbor','garden','tidepool','orchard','garden-opening']

export class Sound {
  private context?: AudioContext
  private master?: GainNode
  private effects?: GainNode
  private music?: GainNode
  private noise?: AudioBuffer
  private songs = new Map<number,{ element: HTMLAudioElement; level: GainNode }>()
  private target = 1
  private paused = true
  private active = 0

  constructor(private settings: () => Settings) {}

  private initialize() {
    if (this.context || typeof AudioContext === 'undefined') return
    const ctx = new AudioContext()
    const limiter = ctx.createDynamicsCompressor()
    limiter.threshold.value=-15
    limiter.ratio.value=5
    const master=ctx.createGain()
    const effects=ctx.createGain()
    const music=ctx.createGain()
    effects.connect(master)
    music.connect(master)
    master.connect(limiter).connect(ctx.destination)
    const noise=ctx.createBuffer(1,Math.round(ctx.sampleRate*.35),ctx.sampleRate)
    const samples=noise.getChannelData(0)
    let seed=1726
    for(let i=0;i<samples.length;i++){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0
      samples[i]=seed/2147483648-1
    }
    this.context=ctx
    this.master=master
    this.effects=effects
    this.music=music
    this.noise=noise
  }

  volumes() {
    const now=this.context?.currentTime ?? 0
    const settings=this.settings()
    this.master?.gain.setTargetAtTime(settings.master,now,.035)
    this.effects?.gain.setTargetAtTime(settings.effects,now,.035)
    this.music?.gain.setTargetAtTime(settings.music*.95,now,.07)
  }

  theme(index: number) {
    this.target=index
    const ctx=this.context
    if(!ctx || !this.music || this.paused)return
    let current=this.songs.get(index)
    if(!current){
      const element=new Audio(new URL('./music/'+tracks[index]+'.ogg',document.baseURI).href)
      element.loop=true
      const level=ctx.createGain()
      level.gain.value=0
      ctx.createMediaElementSource(element).connect(level).connect(this.music)
      current={element,level}
      this.songs.set(index,current)
    }
    void current.element.play().catch(()=>{})
    for(const [key, item] of this.songs) {
      item.level.gain.setTargetAtTime(key===index?1:0,ctx.currentTime,.17)
      if(key!==index) window.setTimeout(()=>{if(this.target!==key)item.element.pause()},940)
    }
  }

  wake() {
    this.initialize()
    const ctx=this.context
    const sleeping=this.paused
    this.paused=false
    if (ctx?.state === 'suspended') void ctx.resume().catch(()=>{})
    this.volumes()
    if(sleeping || this.songs.get(this.target)?.element.paused) this.theme(this.target)
  }

  resume() {
    if (this.context && this.paused) this.wake()
  }

  sleep() {
    this.paused=true
    for(const item of this.songs.values())item.element.pause()
    if (this.context?.state === 'running') void this.context.suspend().catch(()=>{})
  }

  play(kind: 'tap' | 'pull' | 'chain' | 'win' | 'error' | 'coin' | 'reveal' | 'undo' | 'ui' | 'lock', step = 0) {
    if(kind==='tap') {
      this.voice(356,.13,.22,0,492)
      this.wash(.09,.10,1900,0)
    }
    if(kind==='lock') {
      this.voice(260,.08,.14,0,220)
      this.voice(210,.10,.11,.085,185)
    }
    if(kind==='coin') {
      const pitch = [784,880,988,1047,1175,1319,1568][Math.min(step,6)]
      this.voice(pitch,.24,.137,0,pitch*1.018)
      this.voice(pitch*1.5,.18,.054,.026)
      this.wash(.09,.045,3700,0)
    }
    if(kind==='error') {
      this.voice(392,.24,.15,0,330)
      this.voice(293.7,.28,.11,.06)
    }
    if(kind==='ui'||kind==='undo') this.voice(kind==='ui'?587:440,.13,.12,0,kind==='ui'?593:585)
    if(kind==='win'||kind==='reveal'||kind==='chain'){
      if (kind === 'win') {
        this.voice(130.81,.56,.13)
        this.voice(261.63,.79,.09,.035)
        this.wash(.34,.055,2970,.12)
      }
      if (kind === 'chain') {
        this.wash(.28,.065,2450,.04)
        this.voice(220,.42,.085,0)
      }
      const notes=kind==='chain'?[440,554.37,659.25,880,1108.73]:kind==='reveal'?[392,587,783.99]:[523.25,659.25,783.99,1046.5,1318.5]
      notes.forEach((frequency,i)=>this.voice(frequency,.5,.14,i*.057))
    }
    if(kind==='pull')this.wash(.27,.11,1400)
  }

  magnet(crowd: number, chain: number, completed: boolean, animated: boolean) {
    if (animated) {
      this.voice(132,.24,.13,0,176)
      this.wash(.28,.12,1380,.20)
      this.voice(172,.20,.17,.48,119)
      this.voice(304,.18,.065,.49,254)
      if (crowd) this.wash(.34,.09,1060,.56)
      return
    }
    const lag=.04
    this.voice(128,.27,.15,0,218)
    this.wash(.32,.18,1550,lag*.45)
    for(let i=0;i<Math.min(6,crowd);i++)this.voice(497+i*67,.13,.093,lag+.038*i,634+i*89)
    if(completed){
      const notes=chain>1?[523.25,659.25,783.99,1046.5]:[659.25,880]
      notes.forEach((frequency,i)=>this.voice(frequency,.33,.135,lag+.23+i*.048))
    }
  }

  arrival(color: number, completed: boolean, count: number) {
    if (this.paused) return
    const root = [523.25, 587.33, 659.25, 698.46][color]
    const scale = [1, 1.125, 1.25, 1.5, 1.667, 1.875, 2, 1.5]
    const pitch = root * scale[count % scale.length]
    const vol = count > 12 ? .054 : .069
    this.voice(pitch,.135,vol,0,pitch*.95)
    if (completed) {
      this.voice(root*1.5,.27,.14,.025)
      this.voice(root*2,.33,.095,.085)
      this.voice(root*.5,.26,.099,0,root*.45)
    }
  }

  private voice(frequency:number, duration:number, volume:number, offset=0, end=frequency) {
    const ctx=this.context
    if(!ctx || !this.effects || this.active>=22 || !this.settings().master || !this.settings().effects)return
    this.active++
    const at=ctx.currentTime+offset
    const base=ctx.createOscillator()
    const overtone=ctx.createOscillator()
    const mix=ctx.createGain()
    const chime=ctx.createGain()
    const envelope=ctx.createGain()
    base.frequency.setValueAtTime(frequency,at)
    base.frequency.exponentialRampToValueAtTime(end,at+duration)
    overtone.frequency.setValueAtTime(frequency*2.07,at)
    overtone.frequency.exponentialRampToValueAtTime(end*2.07,at+duration)
    chime.gain.setValueAtTime(.31,at)
    chime.gain.exponentialRampToValueAtTime(.001,at+duration*.71)
    envelope.gain.setValueAtTime(.001,at)
    envelope.gain.exponentialRampToValueAtTime(volume,at+.013)
    envelope.gain.exponentialRampToValueAtTime(.001,at+duration)
    base.connect(mix)
    overtone.connect(chime).connect(mix)
    mix.connect(envelope).connect(this.effects)
    base.start(at); overtone.start(at)
    base.stop(at+duration); overtone.stop(at+duration)
    base.onended=()=>{base.disconnect(); overtone.disconnect(); chime.disconnect(); mix.disconnect(); envelope.disconnect(); this.active--}
  }

  private wash(duration:number,volume:number,frequency:number,offset=0) {
    const ctx=this.context
    if(!ctx || !this.noise || !this.effects || !this.settings().master || !this.settings().effects)return
    const source=ctx.createBufferSource()
    const filter=ctx.createBiquadFilter()
    const gain=ctx.createGain()
    const at=ctx.currentTime+offset
    source.buffer=this.noise
    filter.type='bandpass'
    filter.frequency.setValueAtTime(frequency*.55,at)
    filter.frequency.exponentialRampToValueAtTime(frequency*1.8,at+duration)
    gain.gain.setValueAtTime(.001,at)
    gain.gain.exponentialRampToValueAtTime(volume,at+.038)
    gain.gain.exponentialRampToValueAtTime(.001,at+duration)
    source.connect(filter).connect(gain).connect(this.effects)
    source.start(at)
    source.stop(at+duration)
    source.onended=()=>{source.disconnect(); filter.disconnect(); gain.disconnect()}
  }
}

