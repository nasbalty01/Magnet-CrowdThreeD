import * as T from 'three'
import { colors, districtOf } from './levels.ts'
import { buildRegion, dockingSocket } from './region-art.ts'
import { createAtlas } from './atlas.ts'
import { attraction, departureTime, dockingTime, glideTime, liftTime } from './attraction.ts'
import { formationPoint } from './formations.ts'
import { buildGarden, contactTexture, horseshoe, reflectionTexture, sculptedHead, slab, toy, transferPad } from './garden-art.ts'
import type { Level, Pull, State } from './rules.ts'

interface Person {
  lane: number
  index: number
  color: number
  x: number
  z: number
  scale: number
  front: boolean
  mystery?: boolean
  pull?: { at: number; duration: number; slot: number }
}

interface Choice { id: number; color: number; button: HTMLButtonElement; guide: boolean }
interface Flight { from: number; depth: number; slot: number; at: number; color: number }
interface Wave { at: number; slot: number; color: number; complete: boolean; left: number }
export type ShowcaseSpec =
  | null
  | { kind: 'formation'; level: Level }
  | { kind: 'character'; skinId: string }
  | { kind: 'magnet'; skinId: string }
  | { kind: 'effect'; skinId: string }

const work = new T.Object3D()
const point = new T.Vector3()
const palette = colors.map(color => new T.Color(color.hex))
const shade = palette.map(color => color.clone().multiplyScalar(.77))
const face = new T.Color('#252c43')
const shine = new T.Color('#fff9e7')
const dockX = (slot: number) => (slot - 1) * 1.57
const TAU = Math.PI * 2
const smooth = (value: number) => value * value * (3 - 2 * value)
const eyeWhites = [7, 8, 10, 11, 16, 17]

export class Garden {
  private renderer: T.WebGLRenderer
  private world = new T.Scene()
  private sun = new T.DirectionalLight(0xffe2a7, 2.55)
  private ambient = new T.HemisphereLight(0xd0f5ff, 0x75442e, 1.25)
  private scenery: T.Group
  private openingScenery: T.Group
  private opening = true
  private dockZ = 3.24
  private study?: 'character' | 'magnet'
  private regions: (T.Group | undefined)[] = []
  private region = 0
  private atlas?: ReturnType<typeof createAtlas>
  private atlasMode = false
  private atlasButtons: HTMLButtonElement[] = []
  private camera = new T.OrthographicCamera()
  private observer: ResizeObserver
  private people: Person[] = []
  private pieces: T.InstancedMesh[]
  private marks: T.InstancedMesh[]
  private mysteryMarks: T.InstancedMesh
  private accBox: T.InstancedMesh
  private accOrb: T.InstancedMesh
  private accRing: T.InstancedMesh
  private accGlass: T.InstancedMesh
  private shellMat: T.MeshStandardMaterial
  private applyMagnetSkin: (skinId: string) => void
  private showcasePedestal: T.Mesh
  private showcaseGroup: T.Group
  private showcaseMagnets: T.Group[]
  private showcase: ShowcaseSpec = null
  private showcaseAt = 0
  private showcasePeople: Person[] = []
  private characterSkin = 'classic'
  private magnetSkin = 'classic-mag'
  private effectSkin = 'classic-fx'
  private pads = Array.from({ length: 6 }, () => transferPad(true))
  private docks: T.Group[] = []
  private trayModels: T.Group[][]
  private magnetModels: T.Group[][]
  private hero: T.Group
  private heroFriends: T.Group
  private particles: T.InstancedMesh
  private starParticles: T.InstancedMesh
  private bubbleParticles: T.InstancedMesh
  private rings: T.InstancedMesh
  private ringsMaterial: T.MeshBasicMaterial
  private waves: Wave[] = []
  private nextArrival = 0
  private onArrivals?: (count: number, last: Wave, completed: boolean) => void
  private entranceAt = 0
  private worldRevealAt = 0
  private docked: (number | null)[] = [null, null, null]
  private slotLabels: (HTMLElement | null)[] = []
  private choices: Choice[] = []
  private selected?: Flight
  private until = 0
  private frame = 0
  private last = 0
  private delta = 16
  private sample = 0
  private ratio = 1
  private spacing = 1.54
  private unit = 56
  private width = 1
  private height = 1
  private crowdWidth = 6.42
  private software: boolean
  private quality: 'auto' | 'low' | 'high' = 'auto'
  private dirty = true
  private colorsDirty = true
  private lastPeopleCount = -1
  private suspended = false
  private firstDraw = true
  private contextLost = false
  private home = false
  private trail = new T.Color('#ffef9b')
  private focusColor?: number
  reduced = false
  symbols = true

  constructor(private host: HTMLElement, private recover: (lost: boolean) => void, private onFirstPaint: () => void) {
    this.renderer = new T.WebGLRenderer({ alpha: false, antialias: true, powerPreference: 'high-performance' })
    this.renderer.outputColorSpace = T.SRGBColorSpace
    this.renderer.toneMapping = T.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = .98
    const gl = this.renderer.getContext()
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    this.software = !!ext && /swiftshader|software|llvmpipe/i.test(String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)))
    host.append(this.renderer.domElement)
    this.world.background = new T.Color(0x72dcd4)
    const key = this.sun
    key.position.set(-5, 10, 4)
    const rim = new T.DirectionalLight(0xc0edff, 1.23)
    rim.position.set(5, 7, -6)
    this.world.add(this.ambient, key, rim)
    const reflection = reflectionTexture()
    const ball = new T.SphereGeometry(1, this.software ? 10 : 16, this.software ? 7 : 12)
    const head = sculptedHead(this.software)
    const shell = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .22, metalness: .08, envMap: reflection, envMapIntensity: .56 })
    this.shellMat = shell
    const shadow = contactTexture()
    this.openingScenery = buildGarden(this.world, shadow, true)
    this.scenery = this.openingScenery
    const foot = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)
    const shadowMat = new T.MeshBasicMaterial({ map: shadow, transparent: true, depthWrite: false, opacity: .88 })
    const featureMaterial = new T.MeshBasicMaterial()
    this.pieces = [this.batch(foot, shadowMat)]
    const sole = new T.SphereGeometry(1,16,10)
    const arm = new T.CapsuleGeometry(.61,.69,5,12)
    const smileShape = new T.Shape().moveTo(-1,.25).quadraticCurveTo(0,-.12,1,.25).quadraticCurveTo(.83,-.9,0,-1).quadraticCurveTo(-.83,-.9,-1,.25)
    const smile = new T.ShapeGeometry(smileShape)
    for (let i = 1; i <= 17; i++) {
      const geometry = i === 1 ? head : i === 5 || i === 6 ? sole : i === 3 || i === 4 ? arm : i === 9 ? smile : ball
      this.pieces.push(this.batch(geometry, i < 7 ? shell : featureMaterial))
    }
    const marker = new T.MeshBasicMaterial({ color: 0xfff7df, side: T.DoubleSide })
    const star = new T.Shape()
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5 + Math.PI / 2, r = i % 2 ? .44 : 1
      if (i) star.lineTo(Math.cos(a) * r, Math.sin(a) * r)
      else star.moveTo(Math.cos(a) * r, Math.sin(a) * r)
    }
    star.closePath()
    this.marks = [new T.CircleGeometry(1, 16), new T.CircleGeometry(1, 4), new T.ShapeGeometry(star), new T.CircleGeometry(1, 3, Math.PI / 2)].map(geometry => this.batch(geometry, marker))
    const mysteryCrest = new T.MeshBasicMaterial({ color: 0xffe494, side: T.DoubleSide })
    this.mysteryMarks = this.batch(new T.ShapeGeometry(star), mysteryCrest)
    const accStd = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .25, metalness: .45, envMap: reflection })
    const glassMat = new T.MeshPhysicalMaterial({ color: 0xdff7ff, transparent: true, opacity: .36, roughness: .05, metalness: .08, clearcoat: 1, depthWrite: false })
    this.accBox = this.batch(new T.BoxGeometry(1, 1, 1), accStd)
    this.accOrb = this.batch(ball, accStd, 960)
    this.accRing = this.batch(new T.TorusGeometry(.85, .18, 8, 20).rotateX(Math.PI / 2), accStd)
    this.accGlass = this.batch(ball, glassMat)
    this.particles = this.batch(new T.OctahedronGeometry(1), new T.MeshBasicMaterial(), 220)
    this.starParticles = this.batch(new T.ShapeGeometry(star), new T.MeshBasicMaterial({ side: T.DoubleSide }), 220)
    this.bubbleParticles = this.batch(new T.SphereGeometry(1, 10, 8), new T.MeshBasicMaterial(), 220)
    this.ringsMaterial = new T.MeshBasicMaterial({ side: T.DoubleSide, depthWrite: false, transparent: true, opacity: .82 })
    this.rings = this.batch(new T.RingGeometry(.83, 1, 42).rotateX(-Math.PI / 2), this.ringsMaterial, 24)
    const magnet = horseshoe(shadow, reflection)
    this.applyMagnetSkin = magnet.applySkin
    this.showcaseGroup = new T.Group()
    this.showcaseGroup.visible = false
    this.showcasePedestal = new T.Mesh(new T.CylinderGeometry(3.4, 3.65, .28, 48), toy(0x285f59))
    this.showcasePedestal.position.y = -.14
    const rimRing = new T.Mesh(new T.TorusGeometry(3.42, .065, 10, 48).rotateX(Math.PI / 2), new T.MeshStandardMaterial({ color: 0xe6be6e, metalness: .58, roughness: .22 }))
    rimRing.position.y = .15
    this.showcasePedestal.add(rimRing)
    this.showcaseGroup.add(this.showcasePedestal)
    this.showcaseMagnets = colors.map(color => {
      const m = magnet(color.hex)
      m.visible = false
      this.showcaseGroup.add(m)
      return m
    })
    this.world.add(this.showcaseGroup)
    const makeModels = (slots: number) => Array.from({ length: slots }, () => colors.map(color => {
      const model = magnet(color.hex)
      model.visible = false
      this.world.add(model)
      return model
    }))
    this.magnetModels = makeModels(3)
    this.trayModels = makeModels(6)
    this.pads.forEach(pad => this.world.add(pad))
    this.hero = magnet('#f94563')
    this.hero.visible = false
    this.world.add(this.hero)
    this.heroFriends = new T.Group()
    for (let i = 0; i < 7; i++) {
      const toy = new T.Group()
      const material = shell.clone()
      material.color.copy(palette[i % palette.length])
      const specs = [[0,.62,0,.26,.265,.24],[0,.32,0,.19,.21,.14],[-.19,.32,0,.073,.15,.07],[.19,.32,0,.073,.15,.07],[-.085,.13,0,.084,.12,.085],[.085,.13,0,.084,.12,.085]]
      for (const [index, [x,y,z,sx,sy,sz]] of specs.entries()) {
        const mesh = new T.Mesh(index === 0 ? head : ball, material)
        mesh.position.set(x,y,z)
        mesh.scale.set(sx,sy,sz)
        toy.add(mesh)
      }
      for (const side of [-1,1]) {
        const eyes = new T.Mesh(ball, new T.MeshBasicMaterial({ color: face }))
        eyes.position.set(side * .083,.64,.218)
        eyes.scale.set(.042,.053,.025)
        toy.add(eyes)
      }
      toy.position.set((i - 3) * .72, 0, Math.sin(i * 1.1) * .31)
      this.heroFriends.add(toy)
    }
    this.heroFriends.visible = false
    this.world.add(this.heroFriends)
    for (let slot = 0; slot < 3; slot++) {
      const pad = dockingSocket()
      pad.position.set(dockX(slot), .01, this.dockZ)
      this.world.add(pad)
      this.docks.push(pad)
    }
    this.observer = new ResizeObserver(() => this.resize())
    this.observer.observe(host)
    this.renderer.domElement.addEventListener('webglcontextlost', event => {
      event.preventDefault()
      this.contextLost = true
      this.stop()
      this.recover(true)
    })
    this.renderer.domElement.addEventListener('webglcontextrestored', () => {
      this.contextLost = false
      this.resize()
      this.recover(false)
      this.resume()
    })
    this.resize()
    this.resume()
  }

  private batch(g: T.BufferGeometry, m: T.Material, limit = 480) {
    const mesh = new T.InstancedMesh(g, m, limit)
    mesh.count = 0
    mesh.frustumCulled = false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    this.world.add(mesh)
    return mesh
  }

  setQuality(value: 'auto' | 'low' | 'high') {
    this.quality = value
    const auto = this.software ? .78 : 1.5
    this.ratio = Math.min(devicePixelRatio, value === 'low' ? Math.min(auto, .85) : value === 'high' ? 2 : auto)
    this.resize()
  }

  setHome(home: boolean) {
    this.home = home
    this.dirty = true
    this.resize()
  }

  setAtlas(active: boolean, buttons: HTMLButtonElement[] = []) {
    this.atlasMode = active
    this.atlasButtons = buttons
    if (active && !this.atlas) {
      this.atlas = createAtlas()
      this.world.add(this.atlas.scene)
    }
    if (this.atlas) this.atlas.scene.visible = active
    this.scenery.visible = !active
    this.resize()
  }

  setTrail(color?: string) {
    this.trail.set(color ?? '#ffef9b')
    this.dirty = true
  }

  setCosmetics(character: string, magnet: string, effect: string, trailColor?: string) {
    this.characterSkin = character
    this.magnetSkin = magnet
    this.effectSkin = effect
    this.trail.set(trailColor ?? '#ffef9b')
    if (!this.showcase) {
      this.applyBodyFinish(character)
      this.applyMagnetSkin(magnet)
    }
    this.colorsDirty = true
    this.dirty = true
  }

  private applyBodyFinish(character: string) {
    if (character === 'robot') {
      this.shellMat.metalness = .44; this.shellMat.roughness = .17; this.shellMat.envMapIntensity = 1.05
    } else if (character === 'golden') {
      this.shellMat.metalness = .38; this.shellMat.roughness = .14; this.shellMat.envMapIntensity = 1.25
    } else {
      this.shellMat.metalness = .08; this.shellMat.roughness = .22; this.shellMat.envMapIntensity = .56
    }
    this.shellMat.needsUpdate = true
  }

  setShowcase(spec: ShowcaseSpec) {
    this.showcase = spec
    this.showcaseAt = performance.now()
    this.showcaseGroup.visible = Boolean(spec)
    this.world.background = new T.Color(spec ? 0x164442 : 0x72dcd4)
    this.scenery.visible = !spec && !this.atlasMode
    if (!spec) {
      this.applyBodyFinish(this.characterSkin)
      this.applyMagnetSkin(this.magnetSkin)
      this.showcasePeople = []
      this.colorsDirty = true
      this.resize()
      return
    }
    this.showcasePeople = []
    this.showcaseMagnets.forEach(m => { m.visible = false })
    if (spec.kind === 'formation') {
      this.applyBodyFinish(this.characterSkin)
      this.applyMagnetSkin(this.magnetSkin)
      this.showcasePedestal.scale.set(1.05, 1, 1.05)
      spec.level.lanes.forEach((lane, column) => lane.forEach((color, index) => {
        const pos = formationPoint(spec.level, column, index)
        this.showcasePeople.push({ lane: column, index, color, front: index === 0, ...pos })
      }))
    } else if (spec.kind === 'character') {
      this.applyBodyFinish(spec.skinId)
      this.showcasePedestal.scale.set(.85, 1, .62)
      for (let i = 0; i < 4; i++) {
        this.showcasePeople.push({ lane: i, index: 0, color: i, x: (i - 1.5) * 1.15, z: 0, scale: 1.08, front: false })
      }
    } else if (spec.kind === 'magnet') {
      this.applyMagnetSkin(spec.skinId)
      this.showcasePedestal.scale.set(.92, 1, .64)
      this.showcaseMagnets.forEach((m, i) => {
        m.visible = true
        m.position.set((i - 1.5) * 1.25, .24, 0)
        m.scale.setScalar(.86)
      })
    } else if (spec.kind === 'effect') {
      this.applyBodyFinish(this.characterSkin)
      this.applyMagnetSkin(this.magnetSkin)
      this.showcasePedestal.scale.set(.92, 1, .75)
      this.showcaseMagnets[0].visible = true
      this.showcaseMagnets[0].position.set(0, .24, 1.35)
      this.showcaseMagnets[0].rotation.set(0, 0, 0)
      this.showcaseMagnets[0].scale.setScalar(.96)
      for (let i = 0; i < 6; i++) {
        this.showcasePeople.push({ lane: i, index: i, color: i % 4, x: (i - 2.5) * .68, z: -1.15 - (i % 2) * .45, scale: .88, front: false })
      }
    }
    this.colorsDirty = true
    this.resize()
  }

  setFocusColor(color?: number) {
    if (this.focusColor === color) return
    this.focusColor = color
    this.dirty = true
  }

  controls(choices: Choice[], slots: (HTMLElement | null)[]) {
    this.choices = choices
    this.slotLabels = slots
    this.positionControls()
    this.dirty = true
  }

  private resize() {
    const { clientWidth, clientHeight } = this.host
    if (!clientWidth || !clientHeight) return
    this.width = clientWidth
    this.height = clientHeight
    const aspect = this.width / this.height
    const fit = this.height < 540 && aspect > 1.25 ? 9.3 : this.opening && aspect >= .83 ? 8.83 : 8.55
    const view = this.atlasMode ? Math.max(9.2, (aspect < .9 ? 6.1 : 11.7) / aspect) : Math.max(fit, this.crowdWidth / aspect)
    this.unit = this.height / view
    this.camera.left = -view * aspect / 2
    this.camera.right = -this.camera.left
    this.camera.top = view / 2
    this.camera.bottom = -this.camera.top
    this.camera.near = .1
    this.camera.far = 100
    const target = this.atlasMode ? 0 : aspect < .6 ? (this.height < 651 ? .78 : 1.18) : aspect < .83 ? 1.38 : aspect >= 1.18 && this.height >= 600 ? .68 : .93
    const twoRows = this.columns() === 3 && this.choices.length > 3
    this.dockZ = this.opening && !twoRows && aspect < 1.18 && this.height > 640 ? 3.54 : 3.24
    this.docks.forEach((pad, index) => pad.position.set(dockX(index),.01,this.dockZ))
    this.scenery.scale.x = aspect < .6 ? Math.min(1, view * aspect / 7.85) : aspect < .83 ? Math.min(1, view * aspect / 8.35) : this.opening ? Math.min(1.17, 1 + (aspect - .83) * .19) : 1
    this.scenery.scale.z = aspect < .6 && !this.opening ? 1.07 : 1
    this.camera.position.set(0, 14.8, 12.4 + target)
    this.camera.lookAt(0, .1, target)
    if (this.showcase) {
      const isFormation = this.showcase.kind === 'formation'
      const sView = isFormation ? (aspect < .85 ? 11.2 : 8.8) : (aspect < .85 ? 10.8 : 7.6)
      this.camera.left = -sView * aspect / 2
      this.camera.right = -this.camera.left
      this.camera.top = sView / 2
      this.camera.bottom = -this.camera.top
      const yBias = isFormation ? (aspect < .85 ? -1.05 : -.45) : (aspect < .85 ? -1.35 : -1.05)
      this.camera.position.set(0, 8.6, 10.6)
      this.camera.lookAt(0, yBias, 0)
    } else if (this.study) {
      const size = this.study === 'character' ? 1.68 : 2.65
      this.camera.left = -size * aspect / 2
      this.camera.right = -this.camera.left
      this.camera.top = size / 2
      this.camera.bottom = -this.camera.top
      this.camera.position.set(0,this.study === 'character' ? 2.3 : 4.4,7)
      this.camera.lookAt(0,this.study === 'character' ? .50 : .11,0)
    }
    this.camera.updateProjectionMatrix()
    this.camera.updateMatrixWorld()
    this.renderer.setPixelRatio(this.ratio)
    this.renderer.setSize(this.width, this.height, false)
    this.positionControls()
    if (this.atlasMode && this.atlas) {
      const compactLandscape = this.height < 520 && aspect >= 1.25
      this.atlas.layout(aspect < .9, compactLandscape)
      this.atlasButtons.forEach((button,index)=>{
        const landmark=this.atlas!.islands[index].position
        this.project(button,landmark.x,.15,landmark.z+(aspect<.9?1.45:compactLandscape?1.42:1.68))
      })
    }
    this.dirty = true
  }

  private project(el: HTMLElement, x: number, y: number, z: number) {
    point.set(x, y, z).project(this.camera)
    el.style.setProperty('--x', (point.x * .5 + .5) * this.width + 'px')
    el.style.setProperty('--y', (.5 - point.y * .5) * this.height + 'px')
  }

  private columns() {
    return this.width / this.height > 1.18 ? 6 : 3
  }

  private trayX(index: number) {
    const columns = this.columns()
    const count = Math.min(columns, this.choices.length - Math.floor(index / columns) * columns)
    return (index % columns - (count - 1) / 2) * this.spacing
  }

  private trayDepth(index: number) {
    const singleRowOpening = this.opening && this.choices.length <= 3 && this.height > 640
    return this.columns() === 6 ? 5 : (singleRowOpening ? 5.75 : this.height > 640 ? 4.92 : 4.53) + Math.floor(index / 3) * Math.max(1.39, 46 / (this.unit * .64))
  }

  private positionControls() {
    const aspect = this.width / Math.max(1, this.height)
    const nextDockZ = this.opening && this.choices.length <= 3 && aspect < 1.18 && this.height > 640 ? 3.54 : 3.24
    if (nextDockZ !== this.dockZ) {
      this.dockZ = nextDockZ
      this.docks.forEach((pad, index) => pad.position.set(dockX(index), .01, this.dockZ))
    }
    this.spacing = Math.min(1.58, (this.width / this.unit - 1.44) / Math.max(1, Math.min(this.columns(), this.choices.length) - 1))
    this.slotLabels.forEach((slot, i) => {
      if (slot) this.project(slot, dockX(i), .26, this.dockZ)
    })
    this.choices.forEach(({ button }, index) => {
      const x = this.trayX(index)
      const z = this.trayDepth(index)
      this.project(button, x, .25, z)
      const center = point.y
      point.set(x,.60,z+.39).project(this.camera)
      button.style.setProperty('--badge-offset', ((center-point.y)*this.height*.5)+'px')
      button.style.setProperty('--hit', Math.max(44, Math.min(110, this.unit * this.spacing * .86)) + 'px')
      button.style.setProperty('--hit-y', Math.min(this.columns() === 6 ? 108 : 47, Math.max(44, this.unit * .9)) + 'px')
    })
  }

  reveal() {
    if (this.reduced || this.software && !this.opening) return
    this.entranceAt = performance.now()
    this.until = Math.max(this.until, this.entranceAt + 560)
    this.dirty = true
  }

  worldReveal() {
    if (this.reduced || this.software) return
    this.worldRevealAt = performance.now()
    this.until = Math.max(this.until, this.worldRevealAt + 920)
    this.dirty = true
  }

  cancelWorldReveal() {
    if (!this.worldRevealAt) return
    this.worldRevealAt = 0
    if (this.camera.zoom !== 1) {
      this.camera.zoom = 1
      this.camera.updateProjectionMatrix()
      this.positionControls()
      this.dirty = true
    }
  }

  showStudy(asset: 'character' | 'magnet') {
    this.study = asset
    this.scenery.visible = false
    this.world.background = new T.Color(0x244b49)
    const stand = new T.Mesh(slab(2.5,2.22,.79,.19),toy(0x386358))
    stand.position.y = -.31
    const trim = new T.Mesh(slab(2.49,2.2,.78,.016,.014),toy(0xd9ac62))
    trim.position.y = -.084
    const felt = new T.Mesh(slab(2.45,2.16,.76,.048,.025),toy(0x7fa287))
    felt.position.y = -.047
    this.world.add(stand,trim,felt)
    this.people = asset === 'character' ? [{ lane:0,index:0,color:0,x:0,z:0,scale:1,front:false }] : []
    this.choices = []
    this.until = Infinity
    this.resize()
  }

  reset(level: Level, state: State, keepEffects = false) {
    const nextRegion = districtOf(level.id)
    const opening = nextRegion === 0
    if (nextRegion !== this.region || this.opening !== opening) {
      this.scenery.visible = false
      if (!opening) this.regions[nextRegion] ??= buildRegion(this.world, nextRegion)
      this.scenery = opening ? this.openingScenery : this.regions[nextRegion]!
      this.scenery.visible = true
      this.region = nextRegion
      this.opening = opening
      this.sun.color.setHex([0xffe2a7,0xffedc2,0xffcce9][nextRegion])
      this.ambient.color.setHex([0xd0f5ff,0x89e8ff,0xc4bfff][nextRegion])
      this.ambient.groundColor.setHex([0x75442e,0x41515b,0x52366d][nextRegion])
      this.docks.forEach(pad => pad.userData.theme?.(nextRegion))
      this.resize()
    }
    this.people = []
    this.selected = undefined
    this.onArrivals = undefined
    if (!keepEffects) {
      this.entranceAt = 0
      this.waves = []
      this.until = 0
    }
    let width = 6.42
    const cohort = level.cohort ?? 1
    level.lanes.forEach((lane, column) => lane.forEach((color, index) => {
      const position = formationPoint(level, column, index)
      width = Math.max(width, (Math.abs(position.x) + position.scale * .28 + .22) * 2)
      if (index >= state.heads[column]) this.people.push({
        lane: column, index, color, front: index === state.heads[column],
        mystery: Boolean(level.mystery && index - state.heads[column] >= cohort * 2),
        ...position,
      })
    }))
    if (width !== this.crowdWidth) {
      this.crowdWidth = width
      this.resize()
    }
    this.docked = state.slots.map(slot => slot ? level.magnets[slot.id][0] : null)
    this.colorsDirty = true
    this.dirty = true
  }

  animate(level: Level, state: State, pulls: Pull[], slot: number, magnet: number, onArrivals: (count: number, last: Wave, completed: boolean) => void) {
    if (this.reduced) {
      this.reset(level, state)
      return 0
    }
    const now = performance.now()
    const color = level.magnets[magnet][0]
    const choice = Math.max(0, this.choices.findIndex(choice => choice.id === magnet))
    if (this.software && this.quality !== 'high' && !this.opening) {
      const start = this.choices[choice]?.button.getBoundingClientRect()
      const end = this.slotLabels[slot]?.getBoundingClientRect()
      if (!start || !end) { this.reset(level, state); return 0 }
      const field = document.createElement('span')
      field.className = 'lightweight-field'
      field.style.setProperty('--paint', colors[color].hex)
      this.host.append(field)
      const x1 = start.x + start.width / 2, y1 = start.y + start.height / 2
      const x2 = end.x + end.width / 2, y2 = end.y + end.height / 2
      const motion = field.animate([
        { transform: 'translate(' + x1 + 'px,' + y1 + 'px) scale(.72)', opacity: .9 },
        { transform: 'translate(' + (x1+x2)/2 + 'px,' + (Math.min(y1,y2)-22) + 'px) scale(1.25)', opacity: 1, offset: .51 },
        { transform: 'translate(' + x2 + 'px,' + y2 + 'px) scale(1.9)', opacity: 0 },
      ], { duration: 340, easing: 'ease-out' })
      void motion.finished.finally(() => field.remove())
      return 340
    }
    this.selected = { from: this.trayX(choice), depth: this.trayDepth(choice), slot, at: now, color }
    this.docked[slot] = color
    this.waves = []
    this.nextArrival = 0
    this.onArrivals = onArrivals
    const plan = attraction(pulls)
    const people = new Map(this.people.map(person => [person.lane * 512 + person.index, person]))
    for (const event of plan.events) {
      const { pull } = event
      const person = people.get(pull.lane * 512 + pull.person)
      if (person) person.pull = { at: now + event.start, duration: plan.duration, slot: pull.slot }
      this.waves.push({ at: now + event.arrive, slot: pull.slot, color: level.magnets[pull.magnet][0], complete: !pull.left, left: pull.left })
    }
    this.until = now + plan.end
    this.dirty = true
    return plan.end
  }

  private place(mesh: T.InstancedMesh, id: number, x: number, y: number, z: number, sx: number, sy: number, sz: number, tilting = 0, roll = 0, yaw = 0) {
    if (tilting === 0 && roll === 0) {
      const m = mesh.instanceMatrix.array as Float32Array
      const o = id * 16
      if (yaw === 0) {
        m[o] = sx; m[o + 1] = 0; m[o + 2] = 0; m[o + 3] = 0
        m[o + 4] = 0; m[o + 5] = sy; m[o + 6] = 0; m[o + 7] = 0
        m[o + 8] = 0; m[o + 9] = 0; m[o + 10] = sz; m[o + 11] = 0
      } else {
        const c = Math.cos(yaw), s = Math.sin(yaw)
        m[o] = c * sx; m[o + 1] = 0; m[o + 2] = -s * sx; m[o + 3] = 0
        m[o + 4] = 0; m[o + 5] = sy; m[o + 6] = 0; m[o + 7] = 0
        m[o + 8] = s * sz; m[o + 9] = 0; m[o + 10] = c * sz; m[o + 11] = 0
      }
      m[o + 12] = x; m[o + 13] = y; m[o + 14] = z; m[o + 15] = 1
      return
    }
    work.position.set(x, y, z)
    work.scale.set(sx, sy, sz)
    work.rotation.set(tilting, yaw, roll)
    work.updateMatrix()
    mesh.setMatrixAt(id, work.matrix)
  }

  stop() {
    this.suspended = true
    cancelAnimationFrame(this.frame)
    this.frame = 0
  }

  resume() {
    this.suspended = false
    if (!this.frame && !this.contextLost) this.frame = requestAnimationFrame(this.tick)
  }

  private tick = (now: number) => {
    this.frame = 0
    if (this.suspended || this.contextLost) return
    this.frame = requestAnimationFrame(this.tick)
    if (!this.study && !this.showcase && !this.dirty && (this.reduced || (this.software || this.quality === 'low') && now >= this.until)) {
      this.last = 0
      return
    }
    this.dirty = false
    const dockZ = this.dockZ
    const water: T.Texture | undefined = this.scenery.userData.water
    if (water && !this.reduced) water.offset.set(now * .000006, now * .000004)
    if (this.onArrivals) {
      const previous = this.nextArrival
      let completed = false
      while (this.nextArrival < this.waves.length && this.waves[this.nextArrival].at <= now) {
        if (this.waves[this.nextArrival++].complete) completed = true
      }
      if (this.nextArrival > previous) this.onArrivals(this.nextArrival, this.waves[this.nextArrival - 1], completed)
    }
    if (this.last && now - this.last < 100) this.delta = this.delta * .96 + (now - this.last) * .04
    this.last = now
    if (++this.sample % 65 === 0 && this.quality === 'auto' && this.delta > 23 && this.ratio > .85) {
      this.ratio = Math.max(.85, this.ratio - .2)
      this.resize()
    }
    let count = 0
    let glintCount = 0
    let mysteryCount = 0
    let accBoxCount = 0
    let accOrbCount = 0
    let accRingCount = 0
    let accGlassCount = 0
    const fxCounts = { particles: 0, stars: 0, bubbles: 0, rings: 0 }
    const markers = [0, 0, 0, 0]
    if (this.worldRevealAt) {
      const p = T.MathUtils.clamp((now - this.worldRevealAt) / 900, 0, 1)
      const ease = 1 - (1 - p) ** 3
      const nextZoom = .86 + .14 * ease
      if (Math.abs(this.camera.zoom - nextZoom) > .0005) {
        this.camera.zoom = nextZoom
        this.camera.updateProjectionMatrix()
        this.positionControls()
      }
      if (p >= 1) this.worldRevealAt = 0
    }
    const activeCharSkin = this.showcase?.kind === 'character' ? this.showcase.skinId : this.characterSkin
    const activeEffectSkin = this.showcase?.kind === 'effect' ? this.showcase.skinId : this.effectSkin
    const activePeople = this.showcase ? this.showcasePeople : this.home || this.atlasMode ? [] : this.people
    let alive = 0
    for (let i = 0; i < activePeople.length; i++) {
      const pull = activePeople[i].pull
      if (!pull || (now - pull.at) < pull.duration) alive++
    }
    const needColors = this.colorsDirty || alive !== this.lastPeopleCount || Boolean(this.showcase)
    const showRot = this.showcase && !this.reduced ? (now - this.showcaseAt) * .00065 : 0
    const showSin = Math.sin(showRot), showCos = Math.cos(showRot)
    for (const person of activePeople) {
      let age = person.pull ? (now - person.pull.at) / person.pull.duration : -1
      let px = person.x, pz = person.z, destX = dockX(person.pull?.slot ?? 1), destZ = dockZ
      if (this.showcase?.kind === 'formation') {
        const entryP = this.reduced ? 1 : T.MathUtils.clamp((now - this.showcaseAt - Math.min(260, person.index * 8 + person.lane * 10)) / 520, 0, 1)
        const rise = (1 - entryP) ** 2 * 1.35
        px = person.x * showCos - person.z * showSin
        pz = person.x * showSin + person.z * showCos + rise * .35
      } else if (this.showcase?.kind === 'effect') {
        const loop = ((now - this.showcaseAt + person.lane * 260) % 1850) / 1850
        age = loop < .76 ? loop / .76 : -1
        destX = 0; destZ = 1.35
        if (loop >= .76) {
          const burstAge = (loop - .76) / .24
          if (burstAge < .9) this.emitEffectBurst(activeEffectSkin, person.color, destX, destZ, burstAge, activeEffectSkin === 'classic-fx' ? 2 : 5, person.lane, fxCounts)
          continue
        }
      }
      if (age >= 1) continue
      const t = smooth(Math.max(0, age))
      const sway = this.reduced ? 0 : Math.sin(now * .0046 + person.lane * .8 + person.index * .69) * .022
      const bend = Math.sin(t * Math.PI)
      const turn = (person.lane % 6 - 2.5) * .22
      const x = T.MathUtils.lerp(px, destX, t) + bend * turn
      const z = T.MathUtils.lerp(pz, destZ, t)
      const entry = smooth(Math.max(0, (age - .87) / .13))
      const hop = age > 0 ? Math.abs(Math.sin(age * Math.PI * 5)) * .10 : 0
      const landing = this.showcase?.kind === 'formation' ? T.MathUtils.clamp((now - this.showcaseAt - Math.min(260, person.index * 8 + person.lane * 10)) / 520, 0, 1) : this.entranceAt ? T.MathUtils.clamp((now - this.entranceAt - Math.min(150, person.index * 13 + person.lane * 12)) / 410, 0, 1) : 1
      const settle = (1 - landing) ** 2 * .9 + Math.sin(landing * Math.PI * 2) ** 2 * (1 - landing) * .17
      const jump = bend * .46 + hop * (1 - entry) - entry * .24 + settle
      const s = person.scale * (1 - entry * .81)
      const run = age > 0 ? Math.sin(age * Math.PI * 10) * .128 : sway * .23
      const lean = age > 0 ? bend * .19 : 0
      const yaw = this.study ? this.studyAngle(now) : this.showcase?.kind === 'character' ? Math.sin(now * .0016 + person.lane) * .55 : this.showcase?.kind === 'formation' ? -showRot : person.pull || this.showcase?.kind === 'effect' ? Math.atan2(destX - px, destZ - pz) * smooth(T.MathUtils.clamp((age + .17) * 4.8, 0, 1)) : sway * 4
      const sin = Math.sin(yaw)
      const cos = Math.cos(yaw)
      const anticipation = age < 0 && age > -.22 ? Math.sin((age + .22) / .22 * Math.PI) * .078 : 0
      const nod = lean * .24
      this.place(this.pieces[0], count, x + .025, .094, z + .035, (.70 + bend * .27) * s, 1, (.58 + bend * .16) * s)
      this.place(this.pieces[1], count, x + sin * lean*.55, jump + .686 * s + sway - anticipation, z + cos * lean*.55, .263 * s, .251 * s, .238 * s, nod, 0, yaw)
      this.place(this.pieces[2], count, x, jump + .347 * s, z, .200 * s, .225 * s, .176 * s, lean, 0, yaw)
      this.place(this.pieces[3], count, x - cos * .195 * s + sin * run, jump + .35 * s, z + sin * .195 * s + cos * run, .093 * s, .148 * s, .106 * s, run * 5 - anticipation*2, -.39, yaw)
      this.place(this.pieces[4], count, x + cos * .195 * s - sin * run, jump + .35 * s, z - sin * .195 * s - cos * run, .093 * s, .148 * s, .106 * s, -run * 5 - anticipation*2, .39, yaw)
      this.place(this.pieces[5], count, x - cos*.104*s + sin*run, jump + .124*s + Math.max(0,run*.36), z + sin*.104*s + cos*(.049+run), .096 * s, .109 * s, .145 * s, -run * 4, 0, yaw)
      this.place(this.pieces[6], count, x + cos*.104*s - sin*run, jump + .124*s + Math.max(0,-run*.36), z - sin*.104*s + cos*(.049-run), .096 * s, .109 * s, .145 * s, run * 4, 0, yaw)
      const faceY = jump + .692 * s + sway - anticipation
      const faceX = x + sin * (.22 * s + lean*.55)
      const faceZ = z + cos * (.22 * s + lean*.55)
      const blink = this.reduced ? 1 : 1 - Math.max(0, 1 - Math.abs((now + person.lane * 173 + person.index * 269) % 3900 - 2200) / 72) * .91
      const showSubGlint = s >= .55 || Boolean(this.study)
      for (let eye = 0; eye < 2; eye++) {
        const side = eye * 2 - 1
        const ex = faceX + cos * side * .080 * s, ez = faceZ - sin * side * .080 * s
        this.place(this.pieces[7 + eye],count,ex,faceY,ez,.053*s,.062*s*blink,.034*s,0,0,yaw)
        this.place(this.pieces[14 + eye],count,ex + sin*.03*s,faceY - .004*s,ez + cos*.03*s,.033*s,.043*s*blink,.022*s,0,0,yaw)
        this.place(this.pieces[10 + eye],count,ex + (.044*sin-.009*cos)*s,faceY+.017*s*blink,ez+(.044*cos+.009*sin)*s,.014*s,.014*s*blink,.009*s)
        if (showSubGlint) this.place(this.pieces[16 + eye],glintCount,ex + (.046*sin+.010*cos)*s,faceY-.018*s*blink,ez+(.046*cos-.010*sin)*s,.006*s,.006*s*blink,.006*s)
      }
      if (showSubGlint) glintCount++
      this.place(this.pieces[9], count, faceX + sin * .024 * s, faceY - .066 * s, faceZ + cos * .024 * s, .053 * s, (.039 + bend*.018) * s, 1, 0, 0, yaw)
      this.place(this.pieces[12], count, faceX - .146 * s * cos - sin*.02*s, faceY - .057 * s, faceZ + .146 * s * sin - cos*.02*s, .039 * s, .020 * s, .014 * s, 0, 0, yaw)
      this.place(this.pieces[13], count, faceX + .146 * s * cos - sin*.02*s, faceY - .057 * s, faceZ - .146 * s * sin - cos*.02*s, .039 * s, .020 * s, .014 * s, 0, 0, yaw)
      const veiled = Boolean(person.mystery && age < 0)
      if (needColors) {
        for (let part = 1; part < 16; part++) {
          this.pieces[part].setColorAt(count, eyeWhites.includes(part) ? shine : part === 12 || part === 13 ? (veiled ? mysteryBlush : blush[person.color]) : part > 6 ? face : part === 1 ? (veiled ? mysteryBody : palette[person.color]) : (veiled ? mysteryShade : shade[person.color]))
        }
        if (showSubGlint) {
          this.pieces[16].setColorAt(glintCount - 1, shine)
          this.pieces[17].setColorAt(glintCount - 1, shine)
        }
      }
      if (this.symbols && !veiled) this.place(this.marks[person.color], markers[person.color]++, x + sin * .149 * s, jump + .369 * s, z + cos * .149 * s, .060 * s, .060 * s, 1, 0, 0, yaw)
      else if (veiled) this.place(this.mysteryMarks, mysteryCount++, x + sin * .152 * s, jump + .374 * s, z + cos * .152 * s, .064 * s, .064 * s, 1, 0, 0, yaw)
      if (!veiled && activeCharSkin !== 'classic') {
        if (activeCharSkin === 'robot') {
          this.place(this.accBox, accBoxCount, faceX + sin * .035 * s, faceY + .005 * s, faceZ + cos * .035 * s, .29 * s, .085 * s, .075 * s, nod, 0, yaw)
          if (needColors) this.accBox.setColorAt(accBoxCount, accVisor)
          accBoxCount++
          this.place(this.accOrb, accOrbCount, x + sin * lean * .55, jump + .99 * s + sway - anticipation, z + cos * lean * .55, .055 * s, .055 * s, .055 * s)
          if (needColors) this.accOrb.setColorAt(accOrbCount, dummyGold)
          accOrbCount++
        } else if (activeCharSkin === 'panda') {
          for (const side of [-1, 1]) {
            const ex = x + sin * lean * .55 + cos * side * .17 * s
            const ez = z + cos * lean * .55 - sin * side * .17 * s
            this.place(this.accOrb, accOrbCount, ex, jump + .90 * s + sway - anticipation, ez, .092 * s, .088 * s, .065 * s, nod, 0, yaw)
            if (needColors) this.accOrb.setColorAt(accOrbCount, accPanda)
            accOrbCount++
          }
          this.place(this.accOrb, accOrbCount, faceX + sin * .045 * s, faceY - .055 * s, faceZ + cos * .045 * s, .105 * s, .072 * s, .048 * s, nod, 0, yaw)
          if (needColors) this.accOrb.setColorAt(accOrbCount, shine)
          accOrbCount++
        } else if (activeCharSkin === 'astronaut') {
          this.place(this.accGlass, accGlassCount++, x + sin * lean * .55, jump + .69 * s + sway - anticipation, z + cos * lean * .55, .325 * s, .312 * s, .312 * s, nod, 0, yaw)
          this.place(this.accRing, accRingCount, x, jump + .465 * s, z, .225 * s, .225 * s, .225 * s, lean, 0, yaw)
          if (needColors) this.accRing.setColorAt(accRingCount, shine)
          accRingCount++
        } else if (activeCharSkin === 'golden') {
          this.place(this.accRing, accRingCount, x + sin * lean * .55, jump + .925 * s + sway - anticipation, z + cos * lean * .55, .145 * s, .17 * s, .145 * s, nod, 0, yaw)
          if (needColors) this.accRing.setColorAt(accRingCount, accGold)
          accRingCount++
          this.place(this.accOrb, accOrbCount, x + sin * lean * .55, jump + .97 * s + sway - anticipation, z + cos * lean * .55, .052 * s, .062 * s, .052 * s)
          if (needColors) this.accOrb.setColorAt(accOrbCount, dummyGold)
          accOrbCount++
        }
      }
      if (!this.showcase && person.front && age < 0 && fxCounts.rings < 12) {
        const focused = this.focusColor === person.color
        const ringScale = focused ? (.43 + (this.reduced ? 0 : Math.sin(now * .01) * .04)) * s : .375 * s
        this.place(this.rings, fxCounts.rings, x, .095, z, ringScale, 1, ringScale * .86)
        this.rings.setColorAt(fxCounts.rings++, focused ? dummyGold : frontRing[person.color])
      }
      if (age > .08 && age < .92) {
        this.emitEffectTrail(activeEffectSkin, person.color, age, px, pz, destX, destZ, turn, fxCounts)
      }
      count++
    }
    this.pieces.forEach((mesh, idx) => this.update(mesh, idx >= 16 ? glintCount : count, needColors && idx > 0))
    this.update(this.accBox, accBoxCount, needColors)
    this.update(this.accOrb, accOrbCount, needColors)
    this.update(this.accRing, accRingCount, needColors)
    this.update(this.accGlass, accGlassCount, false)
    this.colorsDirty = false
    this.lastPeopleCount = alive
    this.marks.forEach((mesh, color) => this.update(mesh, markers[color], false))
    this.update(this.mysteryMarks, mysteryCount, false)
    this.hero.visible = !this.showcase && (this.home || this.study === 'magnet')
    this.heroFriends.visible = !this.showcase && this.home
    this.docks.forEach((pad,i) => {
      pad.visible = !this.showcase && !this.home && !this.atlasMode && !this.study
      const active = this.docked[i] !== null
      pad.userData.energy.material.opacity = active ? (this.reduced ? .76 : .58 + Math.sin(now*.008+i)*.23) : .16
    })
    if (this.showcase?.kind === 'magnet') {
      this.showcaseMagnets.forEach((m, i) => {
        m.rotation.y = this.reduced ? .2 : Math.sin(now * .0018 + i * .7) * .55
        m.position.y = .24 + (this.reduced ? 0 : Math.sin(now * .003 + i) * .07)
      })
    }
    if (this.showcase?.kind === 'effect') {
      const m = this.showcaseMagnets[0]
      m.rotation.y = this.reduced ? 0 : Math.sin(now * .002) * .18
      if (!this.reduced) {
        const pulse = ((now - this.showcaseAt) % 900) / 900
        this.emitEffectRings(activeEffectSkin, 0, 0, .25, 1.35, pulse, true, Math.floor(now / 180), fxCounts)
        if (activeEffectSkin === 'stars') {
          for (let i = 0; i < 6 && fxCounts.stars < 220; i++) {
            const ang = now * .0024 + i * TAU / 6
            const ox = Math.cos(ang) * 1.05, oz = 1.35 + Math.sin(ang) * .72
            this.place(this.starParticles, fxCounts.stars, ox, .42 + Math.sin(ang * 2) * .12, oz, .15, .15, .15, -Math.PI / 4, 0, ang * 2)
            this.starParticles.setColorAt(fxCounts.stars++, this.effectParticleColor('stars', 0, i))
          }
        }
      }
    }
    if (this.study === 'magnet') {
      this.hero.position.set(0,.15,0)
      this.hero.rotation.set(-.19,this.studyAngle(now),.08)
      this.hero.scale.setScalar(1.22)
    }
    if (this.home) {
      const narrow = this.width / this.height < 1.02
      this.hero.position.set(narrow ? 0 : 2.39, .86 + (this.reduced ? 0 : Math.sin(now * .002) * .2), narrow ? .25 : .7)
      this.hero.rotation.set(-.13, this.reduced ? -.2 : -.35 + Math.sin(now * .0014) * .23, -.13)
      this.hero.scale.setScalar(narrow ? 2.1 : 2.9)
      this.heroFriends.position.set(narrow ? 0 : 2.1, .077, narrow ? 2.05 : 2.78)
      this.heroFriends.scale.setScalar(narrow ? .84 : .94)
      this.heroFriends.children.forEach((toy, index) => {
        toy.position.y = this.reduced ? 0 : Math.max(0, Math.sin(now * .004 + index)) * .18
      })
    }
    this.pads.forEach((pad, i) => {
      const trayZ = this.trayDepth(i)
      pad.visible = !this.showcase && !this.home && !this.atlasMode && i < this.choices.length
      pad.position.set(this.trayX(i), -.02, trayZ)
      pad.scale.setScalar(this.spacing < 1.42 ? .87 : .97)
      this.trayModels[i].forEach((model, color) => {
        model.visible = pad.visible && this.choices[i]?.color === color
        if (!model.visible) return
        const guide = this.choices[i].guide
        const pulse = guide && !this.reduced ? Math.sin(now * .007) * .055 : 0
        model.position.set(this.trayX(i), .208 + pulse, trayZ)
        model.rotation.y = .105 * (i % 2 ? 1 : -1)
        model.scale.setScalar(this.spacing < 1.42 ? .88 : 1.01)
        if (guide && fxCounts.rings < 20) {
          const r = .68 + pulse * 2.5
          this.place(this.rings, fxCounts.rings, model.position.x, .23, trayZ, r, 1, r * .79)
          this.rings.setColorAt(fxCounts.rings++, dummyGold)
        }
      })
    })
    const flight = this.selected
    if (flight && !this.home && fxCounts.rings < 22) {
      const activation = (now - flight.at - dockingTime + 45) / 310
      if (activation > 0 && activation < 1) {
        const r = .44 + activation * .89
        this.place(this.rings, fxCounts.rings, dockX(flight.slot), .238 + activation * .12, dockZ, r, 1, r * .79)
        this.rings.setColorAt(fxCounts.rings++, this.effectParticleColor(this.effectSkin, flight.color, 0))
      }
    }
    for (let slot = 0; slot < 3; slot++) {
      const completing = this.waves.find(wave => wave.slot === slot && wave.complete)
      let arrival: Wave | undefined
      for (const wave of this.waves) if (wave.slot === slot && now >= wave.at) arrival = wave
      const badge = this.slotLabels[slot]?.querySelector<HTMLElement>('.slot-remaining')
      if (badge && arrival && flight) {
        const label = arrival.left ? colors[arrival.color].symbol + ' ' + arrival.left : '✦'
        if (badge.textContent !== label) badge.textContent = label
      }
      const left = completing ? Math.max(0, (now - completing.at) / departureTime) : 0
      this.magnetModels[slot].forEach((model, color) => {
        model.visible = !this.showcase && !this.home && !this.atlasMode && this.docked[slot] === color && left < 1
        if (!model.visible) return
        const age = flight?.slot === slot ? now - flight.at : dockingTime
        const travel = smooth(T.MathUtils.clamp((age - liftTime) / glideTime, 0, 1))
        const arch = Math.sin(travel * Math.PI)
        const lift = smooth(T.MathUtils.clamp(age / liftTime, 0, 1)) * (1 - travel)
        model.position.set(T.MathUtils.lerp(flight?.from ?? dockX(slot), dockX(slot), travel), .207 + lift * .68 + arch * .3 + left * .77, T.MathUtils.lerp(flight?.depth ?? dockZ, dockZ, travel))
        model.rotation.set(-arch * .15, -arch * .35 + left * .74, arch * .21)
        model.scale.setScalar(.98 + arch * .17 + Math.sin(left * Math.PI) * .16 - left * .8)
      })
    }
    for (const wave of this.showcase ? [] : this.waves) {
      const age = now - wave.at
      if (age < 0 || age > 320) continue
      const phase = age / 320
      if (wave.complete || age < 90) {
        this.emitEffectRings(this.effectSkin, wave.color, dockX(wave.slot), .263, dockZ, phase, wave.complete, Math.floor(wave.at), fxCounts)
      }
      const burstCount = wave.complete ? (this.effectSkin === 'classic-fx' ? 10 : 18) : (this.effectSkin === 'classic-fx' ? 2 : 5)
      this.emitEffectBurst(this.effectSkin, wave.color, dockX(wave.slot), dockZ, phase, burstCount, wave.at, fxCounts)
    }
    this.update(this.rings, fxCounts.rings)
    this.update(this.particles, fxCounts.particles)
    this.update(this.starParticles, fxCounts.stars)
    this.update(this.bubbleParticles, fxCounts.bubbles)
    this.renderer.render(this.world, this.camera)
    if (this.firstDraw) {
      this.firstDraw = false
      performance.mark('magnet-first-3d-frame')
      this.onFirstPaint()
    }
  }

  private update(mesh: T.InstancedMesh, count: number, colorDirty = true) {
    mesh.count = count
    mesh.instanceMatrix.needsUpdate = true
    if (colorDirty && mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }

  private emitEffectTrail(skinId: string, colorIndex: number, age: number, px: number, pz: number, destX: number, destZ: number, turn: number, fx: { particles: number; stars: number; bubbles: number; rings: number }) {
    const steps = skinId === 'classic-fx' ? 1 : skinId === 'rainbow' ? 5 : 3
    const dtStep = skinId === 'rainbow' ? .06 : .09
    const dtBase = skinId === 'classic-fx' ? .14 : skinId === 'rainbow' ? .05 : .08
    for (let k = 0; k < steps; k++) {
      const tPos = age - (dtBase + k * dtStep)
      if (tPos <= 0) continue
      const p = smooth(tPos)
      const curl = Math.sin(p * Math.PI)
      let tx = T.MathUtils.lerp(px, destX, p) + curl * turn
      let ty = .34 + curl * .94
      const tz = T.MathUtils.lerp(pz, destZ, p)
      const col = this.effectParticleColor(skinId, colorIndex, k)
      if (skinId === 'sun') {
        if (fx.particles >= 220) continue
        const s = .072 - k * .01
        const sy = k === 0 ? .26 : s * 1.4
        this.place(this.particles, fx.particles, tx, ty + (k === 0 ? .12 : 0), tz, s, sy, s, age * 4)
        this.particles.setColorAt(fx.particles++, col)
      } else if (skinId === 'mint') {
        if (fx.bubbles >= 220) continue
        ty += Math.sin(age * 10 + k * 1.7) * .16 + k * .08
        const s = .118 - k * .016
        this.place(this.bubbleParticles, fx.bubbles, tx, ty, tz, s, s, s)
        this.bubbleParticles.setColorAt(fx.bubbles++, col)
      } else if (skinId === 'berry') {
        tx += Math.sin(age * 16 + k * 2.1) * .22
        if (k % 2 === 0) {
          if (fx.bubbles >= 220) continue
          const s = .112 - k * .012
          this.place(this.bubbleParticles, fx.bubbles, tx, ty, tz, s, s, s)
          this.bubbleParticles.setColorAt(fx.bubbles++, col)
        } else {
          if (fx.particles >= 220) continue
          this.place(this.particles, fx.particles, tx, ty + .06, tz, .135, .042, .105, age * 9 + k, age * 5, age * 4)
          this.particles.setColorAt(fx.particles++, col)
        }
      } else if (skinId === 'rainbow') {
        if (fx.bubbles >= 220) continue
        const s = .108 - k * .011
        this.place(this.bubbleParticles, fx.bubbles, tx, ty, tz, s, s, s)
        this.bubbleParticles.setColorAt(fx.bubbles++, col)
      } else if (skinId === 'stars') {
        if (fx.stars >= 220) continue
        const s = .16 - k * .025
        this.place(this.starParticles, fx.stars, tx, ty + .08, tz, s, s, s, -Math.PI / 4, 0, age * 7 + k)
        this.starParticles.setColorAt(fx.stars++, col)
      } else {
        if (fx.particles >= 220) continue
        this.place(this.particles, fx.particles, tx, ty, tz, .062, .068, .062, age * 6)
        this.particles.setColorAt(fx.particles++, col)
      }
    }
  }

  private emitEffectBurst(skinId: string, colorIndex: number, cx: number, cz: number, phase: number, count: number, seedBase: number, fx: { particles: number; stars: number; bubbles: number; rings: number }) {
    const fade = Math.max(.01, 1 - phase)
    const arcY = Math.sin(phase * Math.PI) * .92
    for (let i = 0; i < count; i++) {
      const ang = i * 2.399 + seedBase
      const col = this.effectParticleColor(skinId, colorIndex, i)
      if (skinId === 'sun') {
        if (fx.particles >= 220) continue
        const r = .2 + phase * 1.48, s = fade * .11
        this.place(this.particles, fx.particles, cx + Math.cos(ang) * r, .34 + arcY * .85, cz + Math.sin(ang) * r, s, s * 2.4, s, ang)
        this.particles.setColorAt(fx.particles++, col)
      } else if (skinId === 'mint') {
        if (fx.bubbles >= 220) continue
        const r = .2 + phase * 1.32, s = fade * .125
        this.place(this.bubbleParticles, fx.bubbles, cx + Math.cos(ang) * r, .28 + phase * 1.15, cz + Math.sin(ang) * r, s, s, s)
        this.bubbleParticles.setColorAt(fx.bubbles++, col)
      } else if (skinId === 'berry') {
        const r = .2 + phase * 1.45, s = fade * .125
        if (i % 2 === 0) {
          if (fx.bubbles >= 220) continue
          this.place(this.bubbleParticles, fx.bubbles, cx + Math.cos(ang) * r, .32 + arcY, cz + Math.sin(ang) * r, s, s, s)
          this.bubbleParticles.setColorAt(fx.bubbles++, col)
        } else {
          if (fx.particles >= 220) continue
          this.place(this.particles, fx.particles, cx + Math.cos(ang) * r, .35 + arcY * 1.1, cz + Math.sin(ang) * r, s * 1.35, s * .42, s * 1.05, ang * 2, phase * 6)
          this.particles.setColorAt(fx.particles++, col)
        }
      } else if (skinId === 'rainbow') {
        if (fx.bubbles >= 220) continue
        const r = .24 + phase * 1.52, s = fade * .12
        this.place(this.bubbleParticles, fx.bubbles, cx + Math.cos(ang) * r, .34 + arcY, cz + Math.sin(ang) * r, s, s, s)
        this.bubbleParticles.setColorAt(fx.bubbles++, col)
      } else if (skinId === 'stars') {
        if (fx.stars >= 220) continue
        const r = .22 + phase * 1.48, s = fade * .19
        this.place(this.starParticles, fx.stars, cx + Math.cos(ang) * r, .36 + arcY * 1.05, cz + Math.sin(ang) * r, s, s, s, -Math.PI / 4, 0, ang + phase * 5)
        this.starParticles.setColorAt(fx.stars++, col)
      } else {
        if (fx.particles >= 220) continue
        const r = .15 + phase * 1.12, s = fade * .085
        this.place(this.particles, fx.particles, cx + Math.cos(ang) * r, .34 + arcY * .8, cz + Math.sin(ang) * r, s, s, s, ang)
        this.particles.setColorAt(fx.particles++, col)
      }
    }
  }

  private emitEffectRings(skinId: string, colorIndex: number, cx: number, cy: number, cz: number, phase: number, complete: boolean, seed: number, fx: { particles: number; stars: number; bubbles: number; rings: number }) {
    const ringCount = !complete ? 1 : skinId === 'mint' || skinId === 'rainbow' ? 3 : skinId === 'classic-fx' ? 1 : 2
    for (let k = 0; k < ringCount && fx.rings < 24; k++) {
      const p = (phase + k * .22) % 1
      const r = .46 + p * (complete ? 1.18 : .76)
      this.place(this.rings, fx.rings, cx, cy + p * .14 + k * .04, cz, r, 1, r * .79)
      this.rings.setColorAt(fx.rings++, skinId === 'classic-fx' ? palette[colorIndex] : this.effectParticleColor(skinId, colorIndex, seed + k * 2))
    }
  }

  private effectParticleColor(skinId: string, colorIndex: number, seed: number) {
    if (skinId === 'sun') return sunColors[seed % sunColors.length]
    if (skinId === 'mint') return mintColors[seed % mintColors.length]
    if (skinId === 'berry') return berryColors[seed % berryColors.length]
    if (skinId === 'rainbow') return rainbowColors[seed % rainbowColors.length]
    if (skinId === 'stars') return starColors[seed % starColors.length]
    return classicColors[seed % classicColors.length]
  }

  private studyAngle(now: number) {
    const angle = this.host.dataset.studyAngle
    return angle ? Number(angle) : now * .0011
  }
}

const dummyGold = new T.Color('#ffef9b')
const accGold = new T.Color('#ffbd33')
const accVisor = new T.Color('#1a2c44')
const accPanda = new T.Color('#272b36')
const classicColors = ['#ffef9b', '#fff9e7'].map(c => new T.Color(c))
const sunColors = ['#ffb82e', '#ff6e1a', '#fff5b8'].map(c => new T.Color(c))
const mintColors = ['#14e8cc', '#72ffeb', '#00b4d8', '#e6fffb'].map(c => new T.Color(c))
const berryColors = ['#ff2e93', '#ff7bc2', '#c054ff', '#ffe6f4'].map(c => new T.Color(c))
const rainbowColors = ['#ff3366', '#ff9f1c', '#ffe63b', '#22e58b', '#29a8ff', '#a855ff'].map(c => new T.Color(c))
const starColors = ['#ffd43b', '#fffbe0', '#ffaa22'].map(c => new T.Color(c))
const mysteryBody = new T.Color('#6c62b5')
const mysteryShade = new T.Color('#4c448f')
const mysteryBlush = new T.Color('#ffd88a')
const frontRing = palette.map(color => color.clone().lerp(shine, .56))
const blush = ['#ff9caa','#abd9fa','#ffe292','#e5b4ff'].map(color => new T.Color(color))




