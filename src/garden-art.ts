import * as T from 'three'
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js'

const materials = new Map<number, T.MeshStandardMaterial>()

export function sculptedHead(lowDetail: boolean) {
  const mesh = new T.SphereGeometry(1, lowDetail ? 14 : 32, lowDetail ? 10 : 21)
  const vertices = mesh.getAttribute('position')
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i), y = vertices.getY(i), z = vertices.getZ(i)
    const cheek = 1 + .075 * Math.exp(-Math.pow((y + .24) * 3.2, 2))
    vertices.setXYZ(i, x * cheek, y + .045 * (1 - y*y), z * cheek * (z > 0 ? 1.019 : 1))
  }
  mesh.computeVertexNormals()
  return mesh
}

export function lagoonTexture(opening: boolean) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = opening ? '#1b7181' : '#179cae'
  ctx.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 19; i++) {
    const x = i * 97 % 256, y = i * 137 % 256
    for (const dx of [-256, 0, 256]) for (const dy of [-256, 0, 256]) {
      const core = ctx.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, 55 + i % 4 * 10)
      core.addColorStop(0, opening ? i % 3 ? '#65d6bb57' : '#17476c83' : i % 3 ? '#3fd4ce90' : '#075d9f72')
      core.addColorStop(1, '#2acec300')
      ctx.fillStyle = core
      ctx.fillRect(0, 0, 256, 256)
    }
  }
  if (opening) for (let i = 0; i < 76; i++) {
    const x = 9 + i * 47 % 237, y = 6 + i * 71 % 244
    ctx.beginPath()
    ctx.moveTo(x - 5, y)
    ctx.quadraticCurveTo(x, y - 2.9, x + 6 + i % 5, y)
    ctx.strokeStyle = i % 3 ? '#d7ffee22' : '#103c5530'
    ctx.lineWidth = 1 + i % 2 * .4
    ctx.stroke()
  }
  const texture = new T.CanvasTexture(canvas)
  texture.wrapS = texture.wrapT = T.RepeatWrapping
  texture.repeat.set(10,10)
  texture.colorSpace = T.SRGBColorSpace
  return texture
}

function limestone() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#f3eadd'
  ctx.fillRect(0,0,256,256)
  let seed = 193245
  const random = () => ((seed = (Math.imul(1664525,seed) + 1013904223) >>> 0) / 4294967296)
  for (let i=0; i<1450; i++) {
    const x = random()*256, y = random()*256, width = 1 + random()*3.6
    ctx.fillStyle = i%5 ? '#a68d6843' : '#ffffff80'
    ctx.fillRect(x,y,width,1 + random()*1.3)
  }
  for (let i=0; i<13; i++) {
    const x = random()*256, y = random()*256
    const tint = ctx.createRadialGradient(x,y,0,x,y,24+random()*30)
    tint.addColorStop(0,i % 2 ? '#fff7db79' : '#b88f5735')
    tint.addColorStop(1,'#fff7db00')
    ctx.fillStyle = tint
    ctx.fillRect(0,0,256,256)
  }
  const map = new T.CanvasTexture(canvas)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.colorSpace = T.SRGBColorSpace
  return map
}
export function toy(color: number) {
  if (!materials.has(color)) materials.set(color, new T.MeshStandardMaterial({ color, roughness: .34, metalness: .04 }))
  return materials.get(color)!
}

function place(scene: T.Object3D, geometry: T.BufferGeometry, material: T.Material, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1) {
  const mesh = new T.Mesh(geometry, material)
  mesh.position.set(x, y, z)
  mesh.scale.set(sx, sy, sz)
  scene.add(mesh)
  return mesh
}

function rounded(w: number, h: number, r: number) {
  const s = new T.Shape()
  const x = -w / 2, y = -h / 2
  s.moveTo(x + r, y).lineTo(x + w - r, y).quadraticCurveTo(x + w, y, x + w, y + r)
  s.lineTo(x + w, y + h - r).quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  s.lineTo(x + r, y + h).quadraticCurveTo(x, y + h, x, y + h - r)
  s.lineTo(x, y + r).quadraticCurveTo(x, y, x + r, y)
  return s
}

export function slab(w: number, h: number, radius: number, depth: number, bevel = .055) {
  const geometry = new T.ExtrudeGeometry(rounded(w, h, radius), { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 6 })
  geometry.rotateX(-Math.PI / 2)
  return geometry
}

export function horseshoe(shadow: T.Texture, reflective: T.Texture) {
  const shape = new T.Shape()
  shape.moveTo(-.58, .40).lineTo(-.58, -.06)
  shape.bezierCurveTo(-.58, -.74, .58, -.74, .58, -.06)
  shape.lineTo(.58, .40).lineTo(.28, .40).lineTo(.28, -.045)
  shape.bezierCurveTo(.28, -.355, -.28, -.355, -.28, -.045)
  shape.lineTo(-.28, .40).closePath()
  const extrusion = new T.ExtrudeGeometry(shape, { depth: .19, bevelEnabled: true, bevelThickness: .07, bevelSize: .047, bevelSegments: 7, curveSegments: 32 })
  const body = toCreasedNormals(extrusion.rotateX(-Math.PI / 2), .72)
  const tip = toCreasedNormals(slab(.286, .29, .055, .19, .055), .72)
  const ferrule = toCreasedNormals(slab(.325, .09, .029, .16, .037), .72)
  const chrome = new T.MeshStandardMaterial({ color: 0xf0f8ff, metalness: .62, roughness: .18, envMap: reflective, envMapIntensity: 1.25 })
  const band = new T.MeshStandardMaterial({ color: 0xdcb06a, metalness: .66, roughness: .20, envMap: reflective, envMapIntensity: 1.15 })
  const plate = slab(.50, .19, .075, .025, .02)
  const plaque = new T.MeshStandardMaterial({ color: 0x183f42, metalness: .36, roughness: .33, envMap: reflective })
  const shadowGeometry = new T.PlaneGeometry(1.83, 1.61).rotateX(-Math.PI / 2)
  const shade = new T.MeshBasicMaterial({ map: shadow, transparent: true, depthWrite: false, opacity: .84 })
  const materials = new Map<string, T.MeshPhysicalMaterial>()
  let activeSkin = 'classic-mag'
  const applyMaterialSkin = (mat: T.MeshPhysicalMaterial, color: string, skinId: string) => {
    mat.color.set(color)
    if (skinId === 'crystal') {
      mat.roughness = .06; mat.clearcoat = 1; mat.clearcoatRoughness = .04; mat.metalness = .18; mat.envMapIntensity = 1.85; mat.emissive.set(color); mat.emissiveIntensity = .14
    } else if (skinId === 'gold-trim') {
      mat.roughness = .18; mat.clearcoat = .85; mat.clearcoatRoughness = .12; mat.metalness = .32; mat.envMapIntensity = 1.35; mat.emissive.set(0xffd24a); mat.emissiveIntensity = .06
    } else if (skinId === 'neon') {
      mat.roughness = .20; mat.clearcoat = .75; mat.clearcoatRoughness = .15; mat.metalness = .12; mat.envMapIntensity = 1.1; mat.emissive.set(color); mat.emissiveIntensity = .44
    } else if (skinId === 'candy') {
      mat.roughness = .05; mat.clearcoat = 1; mat.clearcoatRoughness = .04; mat.metalness = .02; mat.envMapIntensity = 1.55; mat.emissive.set(color); mat.emissiveIntensity = .09
    } else {
      mat.roughness = .24; mat.clearcoat = .63; mat.clearcoatRoughness = .23; mat.metalness = .16; mat.envMapIntensity = .91; mat.emissive.set(0x000000); mat.emissiveIntensity = 0
    }
    mat.needsUpdate = true
  }
  const make = (color: string) => {
    const model = new T.Group()
    if (!materials.has(color)) {
      const mat = new T.MeshPhysicalMaterial({ color, roughness: .24, clearcoat: .63, clearcoatRoughness: .23, metalness: .16, envMap: reflective, envMapIntensity: .91 })
      applyMaterialSkin(mat, color, activeSkin)
      materials.set(color, mat)
    }
    place(model, shadowGeometry, shade, .055, -.01, .095)
    place(model, body, materials.get(color)!, 0, .1, 0)
    place(model, plate, band, 0, .364, .391)
    place(model, plate, plaque, 0, .382, .391, .83, .63, .65)
    for (const side of [-1, 1]) {
      place(model, ferrule, band, .431 * side, .148, -.125)
      place(model, tip, chrome, .431 * side, .132, -.29)
    }
    return model
  }
  make.applySkin = (skinId: string) => {
    activeSkin = skinId
    for (const [color, mat] of materials) applyMaterialSkin(mat, color, skinId)
    if (skinId === 'crystal') {
      chrome.color.setHex(0xe2fbff); chrome.metalness = .38; chrome.roughness = .07; chrome.envMapIntensity = 1.75
      band.color.setHex(0xbbeeff); band.metalness = .50; band.roughness = .10
      plaque.color.setHex(0x215878)
    } else if (skinId === 'gold-trim') {
      chrome.color.setHex(0xffe066); chrome.metalness = .88; chrome.roughness = .12; chrome.envMapIntensity = 1.5
      band.color.setHex(0xffd24a); band.metalness = .86; band.roughness = .14
      plaque.color.setHex(0x52340f)
    } else if (skinId === 'neon') {
      chrome.color.setHex(0x1b2336); chrome.metalness = .28; chrome.roughness = .45; chrome.envMapIntensity = .9
      band.color.setHex(0x88fff2); band.metalness = .55; band.roughness = .16
      plaque.color.setHex(0x101626)
    } else if (skinId === 'candy') {
      chrome.color.setHex(0xfff6ea); chrome.metalness = .06; chrome.roughness = .16; chrome.envMapIntensity = 1.25
      band.color.setHex(0xffb4ca); band.metalness = .35; band.roughness = .14
      plaque.color.setHex(0x4c1d38)
    } else {
      chrome.color.setHex(0xf0f8ff); chrome.metalness = .62; chrome.roughness = .18; chrome.envMapIntensity = 1.25
      band.color.setHex(0xdcb06a); band.metalness = .66; band.roughness = .20
      plaque.color.setHex(0x183f42)
    }
  }
  return make
}

export function contactTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const ctx = canvas.getContext('2d')!
  const shadow = ctx.createRadialGradient(32, 32, 1, 32, 32, 31)
  shadow.addColorStop(0, '#342521cf')
  shadow.addColorStop(.5, '#3c2b276b')
  shadow.addColorStop(1, '#3c2b2700')
  ctx.fillStyle = shadow
  ctx.fillRect(0, 0, 64, 64)
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  return texture
}

export function reflectionTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 64
  const ctx = canvas.getContext('2d')!
  const sky = ctx.createLinearGradient(0, 0, 0, 64)
  sky.addColorStop(0, '#a9e4ff')
  sky.addColorStop(.45, '#fff4d2')
  sky.addColorStop(.55, '#476f8b')
  sky.addColorStop(1, '#283b53')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, 128, 64)
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(13, 8, 34, 15)
  ctx.fillStyle = '#c9f4ff'
  ctx.fillRect(90, 14, 15, 27)
  const texture = new T.CanvasTexture(canvas)
  texture.mapping = T.EquirectangularReflectionMapping
  texture.colorSpace = T.SRGBColorSpace
  return texture
}

export function transferPad(active = false) {
  const group = new T.Group()
  place(group, slab(1.46, 1.16, .22, .17), toy(active ? 0xe6ad55 : 0x94cac5), 0, -.11, 0)
  place(group, slab(1.34, 1.04, .19, .055, .032), toy(active ? 0xffe8a0 : 0xe1fff1), 0, .085, 0)
  place(group, slab(1.15, .85, .16, .045, .018), toy(active ? 0xdca663 : 0x8cc0b9), 0, .135, 0)
  return group
}

export function buildGarden(scene: T.Scene, shadow: T.Texture, opening = false) {
  const ball = new T.SphereGeometry(1, 12, 8)
  const stone = new T.DodecahedronGeometry(1, 0)
  const project = new T.Group()
  scene.add(project)
  const water = new T.MeshBasicMaterial({ map: lagoonTexture(opening), toneMapped: false })
  const waterGeo = new T.PlaneGeometry(140, 140).rotateX(-Math.PI / 2)
  place(project, waterGeo, water, 0, -.96, 0)
  const aqua = new T.MeshBasicMaterial({ color: opening ? 0x68bbb1 : 0x84e5d4, toneMapped: false })
  const sand = toy(opening ? 0xd59a65 : 0xe6af71)
  place(project, slab(13.6, 15.4, 2.8, .08), aqua, 0, -.87, .38)
  place(project, slab(11.5, 14.4, 1.65, .39), sand, 0, -.75, .57)
  place(project, slab(10.9, 13.95, 1.62, .20), toy(opening ? 0x639864 : 0x72c18b), 0, -.43, .55)
  place(project, slab(8.25, 13.2, .84, .15), toy(opening ? 0x9b7354 : 0xe0a968), 0, -.23, .71)
  place(project, slab(8.12, 13.07, .83, .075), toy(opening ? 0xc7ab80 : 0xffe6ab), 0, -.075, .71)

  const tile = slab(.785, .765, .102, .022, .016)
  const palette = opening ? [0xe2cfa8,0xe6d0a4,0xebdbc1,0xd7c39b,0xe1c5a0] : [0xffe9bf, 0xffdeb0, 0xffefcf, 0xf8d9a5, 0xffe5b6]
  const stoneFinish = opening ? limestone() : undefined
  const tilePaint = palette.map(color => stoneFinish ? new T.MeshStandardMaterial({ color, map: stoneFinish, roughness: .82 }) : toy(color))
  for (let i = 0; i < 9; i++) for (let j = 0; j < 14; j++) {
    const x = (i - 4) * .849 + (j % 2 ? .16 : -.16)
    const z = (j - 6) * .836
    const paver = place(project, tile, tilePaint[(i * 13 + j * 7) % palette.length], x, .051, z)
    if (opening) paver.rotation.y = Math.sin(i * 14 + j * 11) * .026
  }

  const shadowPlane = new T.PlaneGeometry(2.6, 2.4).rotateX(-Math.PI / 2)
  const shade = new T.MeshBasicMaterial({ map: shadow, transparent: true, depthWrite: false, opacity: .68 })
  const shrub = (x: number, z: number, s: number, tint: number) => {
    const plant = new T.Group()
    plant.position.set(x, -.17, z)
    plant.scale.setScalar(s)
    project.add(plant)
    place(plant, shadowPlane, shade, .2, .045, .28)
    place(plant, ball, toy(0xa26439), 0, .41, 0, .15, .63, .16)
    place(plant, ball, toy(tint), -.34, .94, .08, .61, .51, .54)
    place(plant, ball, toy(tint), .33, 1.12, .13, .57, .61, .56)
    place(plant, ball, toy(tint), -.08, 1.52, -.13, .71, .73, .61)
    place(plant, ball, toy(0x83d960), -.19, 1.85, .015, .33, .29, .31)
    for (let i = 0; i < 3; i++) {
      place(plant, ball, toy(i % 2 ? 0xff9d49 : 0xffc65d), -.38 + .33 * i, 1.25 + .13 * (i % 2), .55, .12, .12, .11)
    }
  }
  for (const side of [-1, 1]) {
    shrub(side * 4.9, -4.74, 1.30, 0x3cba76)
    shrub(side * 5.08, -.8, .63, 0x54cb83)
    shrub(side * 5.15, 3.87, 1.06, opening ? (side < 0 ? 0x5f9b48 : 0x3a916f) : 0x3eb279)
    for (let k = 0; k < 8; k++) {
      const x = side * (4.25 + .16 * Math.cos(k * 4.2))
      const z = -3.6 + k * 1.19
      const color = (opening ? [0xffdd9e,0xb47be8,0xff85a1,0xfff0ce] : [0xff766d, 0xffb83c, 0xffa5c1, 0xe3a7ff])[k % 4]
      place(project, ball, toy(0x55a868), x, -.02, z, .30, .15, .23)
      for (let p = 0; p < 5; p++) {
        const angle = p * Math.PI * .4
        place(project, ball, toy(color), x + Math.sin(angle) * .12, .22, z + Math.cos(angle) * .11, .09, .068, .083)
      }
      place(project, ball, toy(0xffdb6a), x, .265, z, .069, .055, .069)
    }
    for (let i = 0; i < 12; i++) {
      const x = side * (5.68 + Math.sin(i * 2.15) * .25)
      const z = i * .985 - 5.9
      place(project, stone, toy(i % 3 ? 0xe9cf9a : 0xcbb58c), x, -.5, z, .2 + .13 * (i % 3), .15, .24)
    }
    const crate = new T.Group()
    crate.position.set(side * 3.93, .015, -4.84)
    crate.rotation.y = side * .16
    project.add(crate)
    place(crate, slab(1.25, .73, .135, .62), toy(0xf49458), 0, 0, 0)
    place(crate, slab(1.35, .81, .14, .14), toy(0xffd47e), 0, .6, 0)
    place(crate, slab(.29, .11, .05, .27, .027), toy(0xeecafe), 0, .29, .4)
  }

  const ripple = new T.RingGeometry(.85, 1, 36).rotateX(-Math.PI / 2)
  const glint = new T.MeshBasicMaterial({ color: 0xb2f5e6, transparent: true, opacity: .58, depthWrite: false, side: T.DoubleSide })
  for (let i = 0; i < 30; i++) {
    const side = i % 2 ? 1 : -1
    const x = side * (7 + i % 7 * 1.57)
    const z = Math.sin(i * 3.08) * 10.75
    place(project, ripple, glint, x, -.921, z, .51 + i % 5 * .21, 1, .20 + i % 3 * .1)
  }
  const reed = new T.CapsuleGeometry(.06, .55, 3, 6)
  const lily = new T.CylinderGeometry(.28,.22,.08,13)
  for (const side of [-1, 1]) {
    const lagoon = new T.Group()
    project.add(lagoon)
    lagoon.position.set(side * 8.35, -.62, 2.8)
    place(lagoon, slab(2.7, 2.2, .83, .10), toy(0xd7c591), 0, -.18, 0)
    place(lagoon, slab(2.51, 2.05, .79, .16), toy(0x82c989), 0, -.07, 0)
    place(lagoon, ball, toy(0x53bb7a), .33, .35, -.09, .69, .54, .62)
    for (let i = 0; i < 5; i++) {
      const blade = place(lagoon, reed, toy(0x44a171), -.8 + i * .22, .38, .61)
      blade.rotation.z = -.35 + i * .17
    }
    for (let i = 0; i < 5; i++) {
      const x = side * (6.25 + i * .39), z = .45 + Math.sin(i * 2.2) * 1.15
      place(project, lily, toy(i % 2 ? 0x54a35b : 0x8acf68), x, -.80, z)
      if (i % 2 === 0) {
        for (let j=0;j<5;j++) {
          const angle = j * Math.PI * .4
          place(project, ball, toy(0xff92ba), x + Math.cos(angle)*.095, -.69, z + Math.sin(angle)*.095, .085,.037,.082)
        }
        place(project, ball, toy(0xffcd58), x, -.65, z, .064,.045,.064)
      }
    }
  }
  if (opening) {
    const bark = toy(0x8c573d)
    const canopy = [toy(0x44845a),toy(0x65a76c),toy(0xa8bf63)]
    const trunk = new T.CapsuleGeometry(.13,.86,4,9)
    const crown = new T.SphereGeometry(1,13,9)
    const stair = new T.CylinderGeometry(1,1,.22,32)
    const basin = new T.TorusGeometry(.8,.105,8,36).rotateX(-Math.PI/2)
    for (const side of [-1, 1]) {
      const terrace = new T.Group()
      terrace.position.set(side * 6.18,-.53,side < 0 ? -.65 : .45)
      project.add(terrace)
      place(terrace, slab(3.9,5.65,1.76,.21), toy(0xd1aa76), 0,-.15,0)
      place(terrace, slab(3.71,5.45,1.66,.14), toy(0x7baa6f), 0,.025,0)
      for (let i = 0; i < 3; i++) {
        const tree = new T.Group()
        tree.position.set(side * (.38 + i * .33), .16, -1.9 + i * .84)
        tree.rotation.y = i * .7
        terrace.add(tree)
        place(tree, shadowPlane, shade, 0,.03,.1,.74,1,.71)
        place(tree,trunk,bark,0,.77,0,.91,1.3,.88).rotation.z = side * .19
        for (let n = 0; n < 7; n++) {
          const a = n * 2.399
          place(tree,crown,canopy[n%3],Math.cos(a)*.46,1.32+n*.075,Math.sin(a)*.38,.44+n%3*.078,.40+n%3*.054,.48)
        }
      }
      if (side < 0) {
        place(terrace, stair, toy(0xa5876c), .43,.15,1.16,1.12,1,1.12)
        place(terrace, stair, toy(0xefdaa8), .43,.27,1.16,.94,.75,.94)
        place(terrace, basin, toy(0xf0dba7), .43,.45,1.16)
        place(terrace, stair, toy(0x64aca7), .43,.34,1.16,.74,.37,.74)
        place(terrace, stair, toy(0xe8cb92), .43,.55,1.16,.26,1.4,.26)
        place(terrace, ball, toy(0xdaf2cc), .43,.75,1.16,.20,.17,.20)
      } else {
        const plank = slab(.41,1.03,.091,.075)
        const rail = new T.CapsuleGeometry(.052,.38,3,8).rotateZ(Math.PI/2)
        const post = new T.CylinderGeometry(.071,.091,.63,9)
        for (let i=0;i<7;i++) {
          const x = i*.40 - 1.18, arch = Math.sin(i*Math.PI/6)*.34
          place(terrace,plank,toy([0xa26443,0xb6774f,0xce9366][i%3]),x,.18+arch,1.24)
          for (const z of [.77,1.71]) {
            place(terrace,post,bark,x,.53+arch,z)
            place(terrace,rail,bark,x+.17,.79+arch,z)
            if (i === 1 || i === 5) {
              place(terrace,ball,toy(0xffd887),x,.94+arch,z,.15,.17,.15)
              place(terrace,stair,toy(0x3a6658),x,1.07+arch,z,.15,.27,.15)
            }
          }
        }
      }
      for (let n = 0; n < 15; n++) {
        const angle = n * 2.399
        const x = Math.cos(angle) * (1.29 + .14 * Math.sin(n)), z = Math.sin(angle) * 2.2
        place(terrace,ball,canopy[n%3],x,.29,z,.22,.19,.24)
        place(terrace,ball,toy([0xffb0a1,0xf6e8aa,0xbcc1ff][n%3]),x+.07,.45,z,.109,.105,.105)
      }
      for (let n = 0; n < 14; n++) {
        const z = -6.3 + n * .94, x = side * (5.63 - .17*Math.cos(n * 2.3))
        place(project,stone,toy(n % 2 ? 0xd8cbab : 0xa99c76),x,-.55,z,.28 + .17*Math.sin(n)**2,.24,.35)
      }
    }
    project.userData.water = water.map
  }
  batchScenery(project)
  return project
}

function batchScenery(project: T.Group) {
  project.updateMatrixWorld(true)
  const groups = new Map<string, T.Mesh[]>()
  project.traverse(object => {
    if (!(object instanceof T.Mesh) || !(object.material instanceof T.Material)) return
    const key = object.geometry.id + ':' + object.material.uuid
    const list = groups.get(key) ?? []
    list.push(object)
    groups.set(key, list)
  })
  for (const list of groups.values()) {
    if (list.length < 2) continue
    const { geometry, material } = list[0]
    const instances = new T.InstancedMesh(geometry, material, list.length)
    list.forEach((mesh, index) => {
      instances.setMatrixAt(index, mesh.matrixWorld)
      mesh.removeFromParent()
    })
    instances.computeBoundingSphere()
    project.add(instances)
  }
}

