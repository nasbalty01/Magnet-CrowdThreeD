import * as T from 'three'
import { slab, toy } from './garden-art.ts'

export function buildRegion(scene: T.Scene, district: number) {
  const region = new T.Group()
  const batches = new Map<T.BufferGeometry, Map<T.Material, T.Matrix4[]>>()
  const matrix = new T.Object3D()
  const land = district === 1
  const ball = new T.SphereGeometry(1, 12, 8)
  const reef = new T.DodecahedronGeometry(1)
  const trunk = new T.CylinderGeometry(.11, .18, 1.1, 9)
  const flat = new T.PlaneGeometry(120, 120).rotateX(-Math.PI / 2)
  const paint = (color: number) => new T.MeshBasicMaterial({ color, toneMapped: false })
  function object(geometry: T.BufferGeometry, material: T.Material, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1, roll = 0) {
    let materials = batches.get(geometry)
    if (!materials) {
      materials = new Map()
      batches.set(geometry, materials)
    }
    let transforms = materials.get(material)
    if (!transforms) {
      transforms = []
      materials.set(material, transforms)
    }
    matrix.position.set(x,y,z)
    matrix.scale.set(sx,sy,sz)
    matrix.rotation.set(0,0,roll)
    matrix.updateMatrix()
    transforms.push(matrix.matrix.clone())
  }

  object(flat, paint(land ? 0x1179af : 0x5c51a8), 0, -2.55, 0)
  if (land) {
    // Layered turquoise coastal shallows & sandy cove rim (visible on portrait & desktop)
    object(new T.CylinderGeometry(8.4,8.9,.20,48), paint(0x1da8c2), 0,-2.05,.45,1,1,1.32)
    object(new T.CylinderGeometry(6.7,7.2,.24,48), paint(0x36d5c4), 0,-1.83,.45,1,1,1.34)
    object(slab(8.8,14.9,2.3,.59), toy(0xe2a858),0,-1.19,.45)
    object(slab(7.85,13.5,1.36,.45),toy(0x9b5a40),0,-.73,.52)
    const plank = slab(7.45,.54,.24,.10,.035)
    const foam = paint(0xc5fff4)
    const post = new T.CylinderGeometry(.18,.22,.56,12)
    for (let i=0;i<23;i++) object(plank,toy([0xeeb365,0xffd784,0xe5a960][i%3]),0,-.048,-5.55+i*.56)
    // Upper & lower pierhead landmarks (clearly visible on mobile portrait)
    for (const endZ of [-6.05, 7.15]) {
      object(slab(6.9,.68,.26,.14,.04), toy(0xd4944c), 0, -.06, endZ)
      for (const px of [-2.95, -1.5, 1.5, 2.95]) {
        object(post, toy(0x8e5139), px, -.05, endZ)
        object(ball, toy(0xffe096), px, .28, endZ, .17, .07, .17)
      }
      for (let s = -2; s <= 2; s++) {
        object(ball, foam, s * 1.15, -1.68, endZ + (endZ < 0 ? -.68 : .72), .52, .05, .28)
      }
    }
    // Starfish & shells along upper/lower cove edges
    for (const [sx, sz, col] of [[-2.4,-5.4,0xff7f6b],[2.35,-5.35,0xffd479],[-2.2,7.6,0xff99b0],[2.1,7.55,0xffc76e]]) {
      object(reef, toy(col), sx, .08, sz, .22, .09, .22)
    }
    for(const side of [-1,1]){
      for(let i=0;i<10;i++){
        const z=-5.7+i*1.36
        object(post,toy(0x9b5c42),side*3.82,-.08,z)
        object(ball,toy(0xffd585),side*3.82,.25,z,.18,.06,.18)
        object(ball,foam,side*(4.65+i%2*.45),-1.72,z,.56+i%3*.16,.05,.24)
      }
      for(let i=0;i<5;i++){
        const z=-4.78+i*2.57, x=side*(4.18+i%2*.28)
        const shade=toy([0xed4e75,0xff9455,0xac56c0][i%3])
        object(reef,toy(0xf9bf64),x,-.28,z,.46,.18,.46)
        for(let j=0;j<5;j++)object(trunk,shade,x+(j-2)*.11,.11+(j%3)*.14,z+(j%2)*.11,.50,.60+j%2*.16,.52,(j-2)*-.31)
      }
      for(let i=0;i<7;i++)object(ball,toy(i%2?0xffad91:0xffedbc),side*5.05+(i-3)*.12,.24,-3.04,.12,.43,.13,(3-i)*.22)
    }
  } else {
    // Sky gradient halo + complete floating sky-island silhouette visible on mobile portrait & desktop
    object(new T.CylinderGeometry(11.5,12.2,.18,48), paint(0x7464c2), 0,-2.32,.45,1,1,1.35)
    object(new T.CylinderGeometry(6.7,3.7,1.82,8),toy(0x684198),0,-1.13,.48,1,1,1.28)
    object(new T.CylinderGeometry(6.25,6.4,.32,8),toy(0xb979d2),0,-.40,.48,1,1,1.25)
    object(slab(7.85,14.1,1.3,.25),toy(0xdbb7ee),0,-.23,.48)
    const tile = new T.CylinderGeometry(.421,.421,.094,6)
    for(let x=0;x<10;x++)for(let row=0;row<20;row++)object(tile,toy([0xffe5d3,0xe2d6f7,0xffcdd9,0xd7c6f7][(x*3+row*7)%4]),(x-4.5)*.71+(row%2?.18:-.18),.073,(row-8.45)*.64)
    const cloud=paint(0xfbedff)
    const cloudSoft=paint(0xe5d6ff)
    const crystal = new T.OctahedronGeometry(1)
    // Top & bottom cloud banks + floating crystals cradling the island in portrait view
    for (const [cx, cy, cz, cs] of [
      [-2.6,-1.15,-6.1,1.05],[0,-1.25,-6.45,1.25],[2.6,-1.15,-6.1,1.05],
      [-2.8,-1.05,7.35,1.15],[-.9,-1.15,7.75,1.3],[1.1,-1.12,7.7,1.25],[2.9,-1.05,7.3,1.1],
      [-1.7,-1.55,8.45,1.0],[1.8,-1.55,8.4,1.0],
    ]) {
      for (let j = 0; j < 4; j++) {
        object(ball, j % 2 ? cloud : cloudSoft, cx + (j - 1.5) * .42 * cs, cy + Math.sin(j * 1.4) * .14, cz + Math.cos(j) * .18, .66 * cs, .34 * cs, .52 * cs)
      }
    }
    for (const [kx, kz, col] of [[-2.95,-5.35,0x95ebef],[2.95,-5.35,0xffce71],[-3.1,6.85,0xffce71],[3.1,6.85,0x95ebef]]) {
      object(crystal, toy(col), kx, .48, kz, .19, .46, .20, kx < 0 ? -.18 : .18)
    }
    for(const side of [-1,1]){
      for(let i=0;i<10;i++){
        const x=side*(4.65+i%4*.65),z=i*1.65-6.9
        for(let j=0;j<5;j++)object(ball,cloud,x+j*.35*side,-.85+Math.sin(j)*.18,z+Math.cos(j)*.24,.68,.36,.54)
      }
      for(let i=0;i<4;i++){
        const x=side*(4.12+i%2*.28),z=i*3.05-4.55
        object(trunk,toy(0x7151a4),x,.48,z)
        object(ball,toy(0xb66ade),x,1.35,z,.64,.52,.58)
        object(ball,toy(0xf08dd6),x-side*.26,1.65,z,.50,.50,.47)
        object(crystal,toy(0xffce71),x+side*.14,2.0,z,.14,.25,.14)
      }
      for(let i=0;i<5;i++)object(crystal,toy(i%2?0x95ebef:0xc6a4fb),side*(3.86+i%3*.32),.50,i*2.1-3.44,.17,.42,.21,side*.23)
    }
  }
  for(const [geometry, materials] of batches) for(const [material, transforms] of materials) {
    const mesh = new T.InstancedMesh(geometry,material,transforms.length)
    transforms.forEach((transform,index)=>mesh.setMatrixAt(index,transform))
    mesh.computeBoundingSphere()
    region.add(mesh)
  }
  scene.add(region)
  return region
}

const socketBody = new T.CylinderGeometry(.70,.78,.24,38)
const socketWell = new T.CylinderGeometry(.58,.61,.09,38)
const socketRim = new T.TorusGeometry(.617,.055,9,39).rotateX(Math.PI/2)
const socketLight = new T.SphereGeometry(.065,11,8)

const dockThemes = [
  { body: 0x2a5a59, well: 0x38766b, disk: 0x27554f, rim: 0xd3a564, energy: 0xabffe1, light: 0x9efcdb },
  { body: 0x1b5c78, well: 0x26869e, disk: 0x184f69, rim: 0xf0a668, energy: 0x9efeff, light: 0xa7f9ff },
  { body: 0x4c377e, well: 0x6b4da8, disk: 0x3d2c68, rim: 0xf7cf74, energy: 0xffe7a8, light: 0xffe9a6 },
]

export function dockingSocket() {
  const pad = new T.Group()
  const baseMat = new T.MeshStandardMaterial({ color: dockThemes[0].body, roughness: .34, metalness: .06 })
  const wellMat = new T.MeshStandardMaterial({ color: dockThemes[0].well, roughness: .30, metalness: .08 })
  const diskMat = new T.MeshStandardMaterial({ color: dockThemes[0].disk, roughness: .36, metalness: .05 })
  const rimMat = new T.MeshStandardMaterial({ color: dockThemes[0].rim, metalness: .56, roughness: .22 })
  const energyMat = new T.MeshBasicMaterial({ color: dockThemes[0].energy, transparent: true, opacity: .16, depthWrite: false })
  const lightMat = new T.MeshBasicMaterial({ color: dockThemes[0].light })
  const base = new T.Mesh(socketBody, baseMat)
  const well = new T.Mesh(socketWell, wellMat)
  const rim = new T.Mesh(socketRim, rimMat)
  base.position.y = .023
  well.position.y = .092
  rim.position.y = .160
  pad.add(base, well, rim)
  const guide = new T.Mesh(new T.RingGeometry(.52, .548, 42).rotateX(-Math.PI / 2), energyMat)
  guide.position.y = .141
  pad.userData.energy = guide
  pad.add(guide)
  const disk = new T.Mesh(new T.CylinderGeometry(.30, .34, .022, 40), diskMat)
  disk.position.y = .125
  pad.add(disk)
  for (const x of [-.23, 0, .23]) {
    const light = new T.Mesh(socketLight, lightMat)
    light.position.set(x, .152, .294)
    light.scale.y = .40
    pad.add(light)
  }
  pad.userData.theme = (region: number) => {
    const t = dockThemes[region] ?? dockThemes[0]
    baseMat.color.setHex(t.body)
    wellMat.color.setHex(t.well)
    diskMat.color.setHex(t.disk)
    rimMat.color.setHex(t.rim)
    energyMat.color.setHex(t.energy)
    lightMat.color.setHex(t.light)
  }
  pad.scale.z = .82
  return pad
}
