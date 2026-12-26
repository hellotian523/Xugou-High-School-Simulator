import * as T from 'three'
import asset from './modeling/jinhe.glb'
import {rooms,jinheHeight} from './campus.js'
import {calligraphy} from './details.js'
import {workshop,loadModel} from './model.js'
import {flagMap} from './plaza.js'

const {PI}=Math
export async function jinheSchool(root,env,m){
  const [x,y,z]=rooms.jinhe.site
  const {scene}=await loadModel(asset)
  const building=new T.Group()
  const b=workshop(building,m)
  const clay=m.terracotta.clone(),roof=m.granite.clone()
  clay.color.setHex(0x973b34)
  roof.color.setHex(0x54524e)
  const glass=new T.MeshStandardMaterial({color:0xd1edf1,metalness:.14,roughness:.1,
    transparent:true,opacity:.103,depthWrite:false})
  const vault=glass.clone()
  vault.opacity=.168
  const paint={clay,roof,lite:glass,window:glass,skylight:vault,plaster:m.facade,handrail:0x282b30,
    blue:0x337a93,spine:0x87888b,joint:0x393d42}
  scene.updateMatrixWorld()
  scene.traverse(o=>{
    if(!o.isMesh)return
    const key=o.material.name
    // Linked meshes share data in the GLB. Bake each placement into one draw per material.
    b.put(o.geometry.clone().applyMatrix4(o.matrixWorld),paint[key]??m[key]??o.material,0,0,0)
  })
  for(const [i,c] of [...'金河中学'].entries())
    calligraphy(b,c,(2*i-3)*5.46,17.52,20.389,3.16,3.14)
  for(let i=-3;i<=3;i++)for(const side of [-1,1]){
    if(!i&&side===1)continue
    const xx=i*9.6+1.59
    b.cylinder(xx,7.389,side*20.484,.068,14.778,0xc4c1b7,.068,10)
    for(let j=0;j<5;j++)b.cylinder(xx,.51+j*3.4,side*20.484,.085,.082,m.steel,.085,10)
  }
  for(const side of [-1,1]){
    for(const [j,level] of [[1,2],[2,1],[2,2],[3,1],[3,3]])
      b.part('Condenser',side*(9.6*j+(j===3?0:3.2)),level*jinheHeight+.568,20.649)
    b.box(3.996*side,1.53,20.448,.488,1.921,.112,m.granite)
    const title=side<0?'金河中学':'教学楼'
    for(const [i,c] of [...title].entries())
      b.sign(c,3.996*side,1.55+(title.length*.5-.5-i)*.389,20.516,.369,.377,'#ffedbc','','STKaiti')
    b.box(side*2.568,3.18,21.197,1.065,.06,.222,m.light)
    for(let k=0;k<7;k++){
      const u=side*(8.78+k*3.817)
      b.shade(u,20.62,8.6,2.9,-.098)
    }
  }
  b.bake()
  building.name='金河中学教学楼'
  building.position.set(x,y,z)
  root.add(building)
  const start=env.solids.length
  env.block(x,z,67.73,40.84)

  // The shell stays in place indoors. Only the distant window reflections are exchanged.
  const glazing=new T.Group()
  const cover=workshop(glazing,m)
  cover.box(0,1.488,18.73,7.005,2.973,.069,m.wallGlass)
  for(let level=0;level<4;level++){
    for(const side of [-1,1]){
      for(let bay=-3;bay<=3;bay++)if(side<0||bay)for(let i=-1;i<=1;i++)
        cover.box(9.6*bay+i*3.2,2+level*jinheHeight,side*20.163,2.126,2.15,.022,m.panes[(i+level+4+bay)%4])
      for(let k=-4;k<=4;k++)
        cover.box(side*33.365,2+level*jinheHeight,2.4*k,.022,2.15,1.592,m.panes[(k+level+4)%4])
    }
    if(level)for(const d of [-1,1])
      cover.box(d*2.4,2+level*jinheHeight,20.636,2.913,2.15,.022,m.panes[level])
  }
  cover.bake()
  glazing.position.set(x,y,z)
  root.add(glazing)
  env.shells.jinhe=glazing
  env.buildings.jinhe={groups:[building,glazing],blocks:env.solids.slice(start)}
}

export function forecourt(b,env){
  const {box,ball,cylinder,sign,group,m}=b
  for(const d of [-1,1]){
    const x=-132+d*18.97,z=94.386
    box(x,.149,z,26.26,.298,2.065,m.granite)
    box(x,.31,z,26.09,.065,1.91,m.lawn)
    for(let i=-6;i<=6;i++)env.hedges.push([x+i*1.96,z,1.168])
    env.block(x,z,26.33,2.133)
    const u=-132+17.73*d
    group(u,0,95.57,0,()=>{
      for(const a of [-4,0,4])cylinder(a,1.191,0,.054,2.382,m.steel)
      box(0,1.478,0,8.38,1.396,.126,0x21585c)
      box(0,2.211,.12,8.561,.128,.811,0x397b7e)
      for(let i=-2;i<=2;i++){
        box(i*1.598,1.46,.084,1.546,1.197,.012,0xece9da)
        sign(['校园风采','读书角','金河之声','社团活动','光荣榜'][i+2],i*1.598,1.891,.103,1.264,.184,'#a93d2b')
        for(let k=0;k<7;k++)box(i*1.598-.31,1.09+.089*k,.106,.578,.028,.007,0x828789)
        box(i*1.598+.35,1.359,.107,.574,.624,.012,[0x7ba6a4,0x59758f,0xa37b64][(i+3)%3])
      }
    })
    env.block(u,95.57,8.43,.196)
  }
  const x=-138.86,z=98.93
  for(let j=0;j<3;j++)box(x,.086+.172*j,z-j*.138,6.48,.172,3.156-j*.276,m.tile)
  for(let i=-1;i<=1;i++){
    const height=i?10.61:11.38
    cylinder(x+i*1.613,height*.5,z-.449,.073,height,m.steel,.047,14)
    ball(x+i*1.613,height,z-.449,.087,m.gold,10)
  }
  env.block(x,z,6.49,3.164)
  const cloth=new T.PlaneGeometry(2.34,1.56,22,7)
  const p=cloth.attributes.position
  for(let i=0;i<p.count;i++){
    const t=(p.getX(i)+1.17)/2.34
    p.setZ(i,t*.185*Math.sin(t*8.7+p.getY(i)))
    p.setY(i,p.getY(i)-.24*t)
  }
  cloth.computeVertexNormals()
  b.put(cloth,new T.MeshStandardMaterial({map:flagMap(),side:T.DoubleSide}),x+1.219,10.401,z-.449)
  for(const d of [-1,1])for(let i=0;i<4;i++){
    const u=-132+d*(5.62+7.835*i)
    env.tree(u,93.951,5.29+i*.361)
  }
}
