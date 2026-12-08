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

  object(flat, paint(land ? 0x1179af : 0x6659b1), 0, -2.55, 0)
  if (land) {
    object(new T.CylinderGeometry(7.9,8.2,.22,48), paint(0x28cbb8), 0,-1.83,.35,1,1,1.25)
    object(slab(9.4,14.65,2.2,.59), toy(0xd89946),0,-1.19,.37)
    object(slab(8.32,13.29,1.36,.45),toy(0x92533b),0,-.73,.50)
    const plank = slab(7.85,.54,.24,.10,.035)
    const coast = new T.RingGeometry(.87,1,42).rotateX(-Math.PI/2)
    const wave = paint(0x80eddd)
    const post = new T.CylinderGeometry(.2,.24,.55,12)
    for (let i=0;i<23;i++) object(plank,toy([0xeeb365,0xffd784,0xe5a960][i%3]),0,-.048,-5.62+i*.56)
    for(const side of [-1,1]){
      for(let i=0;i<10;i++){
        const z=-5.9+i*1.37
        object(post,toy(0x9b5c42),side*4.03,-.08,z)
        object(ball,toy(0xffd585),side*4.03,.25,z,.19,.06,.19)
        object(coast,wave,side*(5.3+i%3*.68),-1.7,z,1.0+i%3*.26,1,.57)
      }
      for(let i=0;i<5;i++){
        const z=-4.78+i*2.57, x=side*(4.36+i%2*.3)
        const shade=toy([0xed4e75,0xff9455,0xac56c0][i%3])
        object(reef,toy(0xf9bf64),x,-.28,z,.49,.18,.48)
        for(let j=0;j<5;j++)object(trunk,shade,x+(j-2)*.12,.11+(j%3)*.14,z+(j%2)*.11,.54,.63+j%2*.16,.57,(j-2)*-.31)
      }
      for(let i=0;i<7;i++)object(ball,toy(i%2?0xffad91:0xffedbc),side*5.24+(i-3)*.12,.24,-3.04,.12,.43,.13,(3-i)*.22)
    }
  } else {
    object(new T.CylinderGeometry(6.82,3.91,1.76,8),toy(0x684198),0,-1.13,.45,1,1,1.24)
    object(new T.CylinderGeometry(6.36,6.49,.31,8),toy(0xb979d2),0,-.40,.46,1,1,1.21)
    object(slab(8.25,13.7,1.3,.25),toy(0xdbb7ee),0,-.23,.45)
    const tile = new T.CylinderGeometry(.421,.421,.094,6)
    for(let x=0;x<10;x++)for(let row=0;row<20;row++)object(tile,toy([0xffe5d3,0xe2d6f7,0xffcdd9,0xd7c6f7][(x*3+row*7)%4]),(x-4.5)*.745+(row%2?.19:-.19),.073,(row-8.45)*.64)
    const cloud=paint(0xfbedff)
    const crystal = new T.OctahedronGeometry(1)
    for(const side of [-1,1]){
      for(let i=0;i<10;i++){
        const x=side*(5.9+i%4*.85),z=i*1.68-7.1
        for(let j=0;j<5;j++)object(ball,cloud,x+j*.37*side,-.85+Math.sin(j)*.18,z+Math.cos(j)*.24,.71,.36,.56)
      }
      for(let i=0;i<4;i++){
        const x=side*(4.48+i%2*.34),z=i*3.1-4.66
        object(trunk,toy(0x7151a4),x,.48,z)
        object(ball,toy(0xb66ade),x,1.35,z,.68,.54,.61)
        object(ball,toy(0xf08dd6),x-side*.28,1.65,z,.53,.53,.49)
        object(crystal,toy(0xffce71),x+side*.14,2.0,z,.14,.25,.14)
      }
      for(let i=0;i<5;i++)object(crystal,toy(i%2?0x95ebef:0xc6a4fb),side*(4.16+i%3*.37),.50,i*2.1-3.44,.18,.44,.23,side*.23)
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

export function dockingSocket() {
  const pad = new T.Group()
  const base = new T.Mesh(socketBody,toy(0x2a5a59))
  const well = new T.Mesh(socketWell,toy(0x38766b))
  const rim = new T.Mesh(socketRim,new T.MeshStandardMaterial({color:0xd3a564,metalness:.45,roughness:.28}))
  base.position.y=.023
  well.position.y=.092
  rim.position.y=.160
  pad.add(base,well,rim)
  const guide = new T.Mesh(new T.RingGeometry(.52,.544,42).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xabffe1,transparent:true,opacity:.16,depthWrite:false}))
  guide.position.y=.141
  pad.userData.energy = guide
  pad.add(guide)
  const disk = new T.Mesh(new T.CylinderGeometry(.30,.34,.022,40),toy(0x27554f))
  disk.position.y=.125
  pad.add(disk)
  for (const x of [-.23,0,.23]) {
    const light = new T.Mesh(socketLight, new T.MeshBasicMaterial({color:0x9efcdb}))
    light.position.set(x,.152,.294)
    light.scale.y=.40
    pad.add(light)
  }
  pad.scale.z=.82
  return pad
}
