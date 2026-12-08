import * as T from 'three'
import { contactTexture, lagoonTexture, slab, toy } from './garden-art.ts'

export function createAtlas() {
  const scene = new T.Group()
  const lagoon = lagoonTexture(true)
  lagoon.repeat.set(15,15)
  const water = new T.Mesh(new T.PlaneGeometry(120,120).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:lagoon,toneMapped:false}))
  water.position.y=-1.15
  scene.add(water)
  const pebble=new T.SphereGeometry(1,13,9)
  const jewel=new T.OctahedronGeometry(1)
  const bark=new T.CylinderGeometry(.08,.14,.54,9)
  const medallion=new T.CylinderGeometry(1.30,1.12,.35,48)
  const lawn=new T.CylinderGeometry(1.24,1.27,.14,48)
  const path = new T.MeshBasicMaterial({color:0xeafcf0})
  const dot = new T.SphereGeometry(.073,10,6)
  const ripples=new T.RingGeometry(.90,1,37).rotateX(-Math.PI/2)
  const ripple=new T.MeshBasicMaterial({color:0xacf0dc,transparent:true,opacity:.30,depthWrite:false})
  const shadowGeometry = new T.PlaneGeometry(5.8,4.3).rotateX(-Math.PI / 2)
  const shadow = new T.MeshBasicMaterial({map:contactTexture(),transparent:true,opacity:.78,depthWrite:false})
  const shore = new T.CylinderGeometry(1.42,1.27,.17,48)
  const border = new T.TorusGeometry(1.25,.035,8,48).rotateX(-Math.PI/2)
  const dots=new T.Group()
  scene.add(dots)

  function prop(parent:T.Group,geometry:T.BufferGeometry,color:number,x:number,y:number,z:number,sx=1,sy=1,sz=1) {
    const piece=new T.Mesh(geometry,toy(color))
    piece.position.set(x,y,z)
    piece.scale.set(sx,sy,sz)
    parent.add(piece)
    return piece
  }
  for(let i=0;i<22;i++){
    const mark=new T.Mesh(ripples,ripple)
    mark.position.set(Math.sin(i*14.21)*11,-1.11,Math.cos(i*3.18)*8.1)
    mark.scale.set(.55+i%4*.27,1,.34+i%3*.13)
    scene.add(mark)
  }
  const islands=Array.from({length:3},(_,id)=>{
    const island=new T.Group()
    scene.add(island)
    const earth=[0xedb05b,0xe09a5b,0x744c9c][id]
    const grass=[0x45be77,0x70dcc3,0xd89bef][id]
    const cast = new T.Mesh(shadowGeometry,shadow)
    cast.position.set(.21,-1.11,.35)
    island.add(cast)
    prop(island,shore,[0xa9935c,0x56aeac,0x736397][id],0,-.20,0,1.38,1,1.02)
    prop(island,medallion,earth,0,0,0,1.35,1,1.04)
    prop(island,lawn,grass,0,.22,0,1.34,1,1.04)
    prop(island,border,[0xd4e29b,0xa2e9d8,0xeec8f1][id],0,.26,0,1.34,1,1.03)
    for (let n=0;n<13;n++) {
      const a=n*2.399
      const x=Math.cos(a)*1.48,z=Math.sin(a)*1.07
      prop(island,pebble,[0x7ba65c,0xf6c47a,0xc8b1e9][id],x,.27,z,.12+(n%3)*.035,.06,.09)
    }
    if(id!==1){
      for(let j=0;j<4;j++){
        const x=-1.22+j*.73,z=(j%2)*.34-.39
        prop(island,bark,id===0?0x986a48:0x7c60ac,x,.45,z)
        prop(island,pebble,id===0?0x55cd79:0xf291d5,x,.78,z,.29,.33,.29)
        prop(island,pebble,id===0?0x2aab62:0xb55ed0,x-.15,.92,z,.24,.30,.23)
        prop(island,pebble,0xffcf49,x+.09,1.08,z,.072,.077,.073)
      }
      const pavilion=slab(.73,.55,.12,.26)
      prop(island,pavilion,id===0?0xffc071:0xddabed,0,.20,.54)
      prop(island,jewel,id===0?0xef654a:0xffdb6b,0,.79,.54,.25,.35,.25)
    }else{
      prop(island,new T.CylinderGeometry(.76,.79,.05,40),0x3ba7d2,0,.31,.08,1.28,1,.85)
      for(let i=0;i<9;i++){
        const angle=i*2.399
        prop(island,bark,[0xed5686,0xff9c62,0x9469da][i%3],Math.sin(angle)*1.13,.48,Math.cos(angle)*.81,.53,.67,.53).rotation.z=Math.sin(angle)*.4
      }
      prop(island,pebble,0xffdab3,.95,.42,.47,.24,.13,.16)
    }
    return island
  })
  for(let i=0;i<25;i++) dots.add(new T.Mesh(dot,path))
  function layout(narrow:boolean, compactLandscape = false) {
    islands.forEach((group,index)=>{
      const x = narrow ? (index-1)*1.39 : compactLandscape ? (index-1)*3.75 : (index-1)*3.65
      const z = narrow ? 2.55-index*2.85 : compactLandscape ? -.25-index*.38 : .95-index*1.45
      group.position.set(x,0,z)
      group.scale.setScalar(narrow ? .82 : compactLandscape ? .88 : 1.06)
    })
    dots.children.forEach((mark,index)=>{
      const ratio=index/(dots.children.length-1)
      mark.position.lerpVectors(islands[0].position,islands[2].position,ratio)
      mark.position.y=-.45
      mark.position.z+=(compactLandscape ? .22 : .48)*Math.sin(ratio*Math.PI*2)
    })
  }
  return { scene, islands, layout }
}

