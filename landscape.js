import * as T from 'three'
import {seeded,vec} from './model.js'

export function landscape(b,env,compact){
  const {m,root,rod,ball}=b
  const {PI,cos,sin}=Math,random=seeded(1980)
  const leafMap=map=>new T.MeshLambertMaterial({
    map,side:T.DoubleSide,alphaTest:.42,color:0xc9d19e,
    emissive:0x192014,emissiveIntensity:.4
  })
  const broad=leafMap(m.leaf),small=leafMap(m.twig)
  const leafPlane=new T.PlaneGeometry(1,1)
  const temp=new T.Object3D()
  const tint=new T.Color()
  function cluster(transforms,material,casts){
    const mesh=new T.InstancedMesh(leafPlane,material,transforms.length)
    transforms.forEach(([x,y,z,k,theta,tilt,roll,lum],i)=>{
      temp.position.set(x,y,z)
      temp.rotation.set(tilt,theta,roll,'YXZ')
      temp.scale.set(k,k,1)
      temp.updateMatrix()
      mesh.setMatrixAt(i,temp.matrix)
      mesh.setColorAt(i,tint.setRGB(lum,lum*(.89+random()*.22),lum*.79))
    })
    mesh.castShadow=casts;mesh.receiveShadow=true
    root.add(mesh)
  }
  for(const [x,z,h] of env.trees){
    const near=Math.abs(x)<26
    const detailed=near&&!compact
    const list=[],heightOffset=near&&z<31&&z>2?.36:.05
    const a=h*.024
    const trunk=[x,heightOffset,z]
    const wind=random()*.52-.26
    const fork=[x+wind,h*.33,z+random()*.3-.15]
    rod(trunk,fork,a*1.2,m.bark,a*.77,10)
    const top=[x+wind*1.4,h*.76,z+.21]
    rod(fork,top,a*.78,m.bark,a*.19,8)
    const limbs=detailed?16:near?13:10
    for(let j=0;j<limbs;j++){
      const ratio=j/limbs
      const base=vec(...fork).lerp(vec(...top),ratio)
      const angle=j*2.4+random()*.52
      const span=h*(.24+random()*.146)*(1-ratio*.59)
      const stem=vec(cos(angle)*span,h*(.15+random()*.15),sin(angle)*span)
      const mid=base.clone().addScaledVector(stem,.54)
      mid.y-=random()*.68
      const end=base.clone().add(stem)
      const startSize=a*(.39-ratio*.16)
      rod(base.toArray(),mid.toArray(),startSize,m.bark,startSize*.58,6)
      rod(mid.toArray(),end.toArray(),startSize*.58,m.bark,.023,6)
      for(let k=0;k<(detailed?7:4);k++){
        const theta=angle+random()*3.9-1.95
        const src=mid.clone().lerp(end,random())
        const radius=h*(.056+random()*.12)
        const tip=src.clone().add(vec(cos(theta)*radius,(random()-.28)*h*.22,sin(theta)*radius))
        if(near)rod(src.toArray(),tip.toArray(),.029,m.bark,.009,5)
        const count=detailed?19:near?14:10
        for(let l=0;l<count;l++){
          const v=random()*PI*2,mag=random()*h*.124
          const py=tip.y+(random()-.46)*h*.19
          const side=(detailed?.125:near?.16:.185)*h*(.75+random()*.68)
          list.push([tip.x+cos(v)*mag,py,tip.z+sin(v)*mag,side,v,(random()-.63)*2.54,random()*PI*2,.64+py/h*.63+random()*.45])
        }
      }
    }
    cluster(list,random()<.68?broad:small,near)
  }
  const shrubs=[]
  for(const [x,z,size] of env.hedges){
    const y=size>=1?1.06:.72
    const inner=ball(x,y,z,.49*size,0x3c571f,11)
    inner.scale.y=.73
    for(let i=0;i<(compact?94:165);i++){
      const u=2*PI*random(),alt=random()*1.93-.36
      const d=(.43+random()*.17)*size
      shrubs.push([x+d*cos(alt)*cos(u),y+d*.74*sin(alt),z+d*cos(alt)*sin(u),.57*size,u,alt,random()*PI*2,1.25+random()*.9])
    }
  }
  cluster(shrubs,small,true)
}
