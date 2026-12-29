import * as T from 'three'
import asset from './modeling/jinhe-r19.glb'
import {rooms,jinheHeight} from './campus.js'
import {calligraphy} from './details.js'
import {workshop,loadModel} from './model.js'
import {flagMap} from './plaza.js'
import {cragGeometry} from './garden.js'

const {PI}=Math
export async function jinheSchool(root,env,m){
  const [x,y,z]=rooms.jinhe.site
  const {scene}=await loadModel(asset)
  const building=new T.Group()
  const b=workshop(building,m)
  const clay=m.terracotta.clone(),roof=m.granite.clone()
  clay.color.setHex(0x98483f)
  roof.color.setHex(0x54524e)
  const glass=new T.MeshStandardMaterial({color:0xd1edf1,metalness:.14,roughness:.1,
    transparent:true,opacity:.103,depthWrite:false})
  const vault=glass.clone()
  vault.opacity=.168
  const doorGlass=glass.clone(),porch=m.limestone.clone(),paving=m.limestone.clone()
  doorGlass.color.setHex(0x527a92)
  doorGlass.opacity=.76
  doorGlass.side=T.FrontSide
  porch.color.setHex(0x8e9aa3)
  paving.color.setHex(0x929599)
  const paint={clay,roof,doorGlass,porch,paving,lite:glass,window:glass,skylight:vault,plaster:m.facade,handrail:0x282b30,
    spine:0xccc8bd,joint:0x454644}
  scene.updateMatrixWorld()
  scene.traverse(o=>{
    if(!o.isMesh)return
    const key=o.material.name
    // Linked meshes share data in the GLB. Bake each placement into one draw per material.
    b.put(o.geometry.clone().applyMatrix4(o.matrixWorld),paint[key]??m[key]??o.material,0,0,0)
  })
  for(const [i,c] of [...'金河中学'].entries())
    calligraphy(b,c,(2*i-3)*7.45,17.52,20.389,2.89,2.87)
  for(let i=-3;i<=3;i++)for(const side of [-1,1]){
    if(!i&&side===1)continue
    const xx=i*9.6+1.59
    b.cylinder(xx,7.389,side*20.484,.068,14.778,0xc4c1b7,.068,10)
    for(let j=0;j<5;j++)b.cylinder(xx,.51+j*3.4,side*20.484,.085,.082,m.steel,.085,10)
  }
  for(const side of [-1,1]){
    for(const [j,level] of [[1,2],[2,1],[2,2],[3,1],[3,3]])
      b.part('Condenser',side*(9.6*j+(j===3?0:3.2)),level*jinheHeight+.568,20.649)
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
  for(const d of [-1,1])env.block(x+4.622*d,z+20.557,.37,.856)
  for(const d of [-1,1])env.block(x+34.25,z+d*15.46,1.45,9.4)

  // The shell stays in place indoors. Only the distant window reflections are exchanged.
  const glazing=new T.Group()
  const cover=workshop(glazing,m)
  cover.box(0,1.488,18.73,7.005,2.973,.069,m.wallGlass)
  cover.box(33.304,1.565,0,.038,3.13,10.92,m.wallGlass)
  for(let level=0;level<4;level++){
    for(const side of [-1,1]){
      for(let bay=-3;bay<=3;bay++)if(side<0||bay)for(let i=-1;i<=1;i++)
        cover.box(9.6*bay+i*3.2,2+level*jinheHeight,side*20.163,2.126,2.15,.022,m.panes[(i+level+4+bay)%4])
    }
    for(let k=-4;k<=4;k++)
      cover.box(-33.365,2+level*jinheHeight,2.4*k,.022,2.15,1.592,m.panes[(k+level+4)%4])
    if(level)for(let k=-2;k<=2;k++)
      cover.box(33.365,1.961+level*jinheHeight,4.32*k,.022,2.09,3.096,m.panes[(k+level+4)%4])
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
  const {box,ball,cylinder,group,m}=b
  const boardGlass=new T.MeshStandardMaterial({color:0xc4e6cf,roughness:.64,transparent:true,opacity:.84,
    bumpMap:m.limestone.map,bumpScale:.01})
  const frame=0x344b43,hedge=m.lawn.clone()
  hedge.color.setRGB(.97,2.32,.254)
  hedge.userData.tile=1.42
  function display(x,z,angle){
    const n=angle?1:4,span=angle?2.87:3.515,w=n*span
    group(x,0,z,angle,()=>{
      for(let j=0;j<=n;j++)box(j*span-w/2,1.22,0,.117,2.44,.168,frame)
      box(0,1.591,0,w,1.684,.107,0x405950)
      box(0,2.411,.048,w+.31,.126,.624,frame)
      box(0,2.496,.048,w+.46,.095,.721,m.limestone)
      for(let j=0;j<n;j++){
        const u=(j+.5)*span-w/2
        b.plane(u,1.562,.068,span-.116,1.477,boardGlass)
        for(const d of [-1,1])box(u+d*span/6,1.562,.059,.031,1.464,.006,0x80987a)
      }
    })
    env.block(x,z,angle?.184:w+.125,angle?w+.125:.184)
  }
  for(const d of [-1,1]){
    const x=-132+d*18.97,z=94.386
    box(x,.084,z,26.26,.168,2.065,m.sandstone)
    box(x,.178,z,26.09,.065,1.91,m.lawn)
    box(x,.401,z+.513,26.03,.457,.788,hedge,.114)
    for(let i=-11;i<=11;i++){
      env.hedges.push([x+i*1.124,z-.381,i%3?1.18:1.42,Math.abs(i)===10?0xb54638:0x8eae61])
      env.hedges.push([x+i*1.124,z+.524,.798,0xcde47e])
    }
    env.block(x,z,26.33,2.133)
    display(-132+21.72*d,95.57,0)
    display(-132+5.74*d,94.11,-d*PI/2)
    for(const [offset,v,h] of d<0?[[34.34,93.87,5.68],[30.72,92.5,4.77]]:[[31.75,92.5,5.68]]){
      const trunk=-132+offset*d
      env.tree(trunk,v,h,false,1.52)
      cylinder(trunk,.419,v,.142,.838,0xedeadd,.109,10)
    }
  }
  const x=-132,z=100.91
  for(let j=0;j<4;j++)box(x,.092+.172*j,z-j*.138,5.09,.172,3.156-j*.276,j===3?m.tile:m.sandstone)
  for(const d of [-1,1]){
    box(x+2.481*d,.445,z,.179,.89,3.181,m.limestone)
    for(let k=-2;k<=2;k++)cylinder(x+d*2.48,1.248,z+k*.696,.029,.783,m.steel)
    b.rod([x+d*2.48,1.623,z-1.51],[x+d*2.48,1.623,z+1.51],.044,m.steel)
  }
  for(let i=-2;i<=2;i++)cylinder(x+i*.823,1.159,z-1.41,.028,.928,m.steel)
  for(const h of [1.081,1.623])b.rod([x-2.48,h,z-1.41],[x+2.48,h,z-1.41],.036,m.steel)
  box(x,.707,z-.388,4.432,.035,1.292,0xb37650)
  for(const d of [-1,0,1]){
    const u=x+d*1.47,h=d?12.386:13.412
    box(u,.852,z-.449,.357,.265,.357,m.granite)
    cylinder(u,h/2,z-.449,.078,h,m.steel,.047,14)
    ball(u,h,z-.449,.087,m.steel,10)
  }
  env.block(x,z,5.162,3.19)
  const cloth=new T.PlaneGeometry(2.82,1.88,22,7)
  const p=cloth.attributes.position
  for(let i=0;i<p.count;i++){
    const t=(p.getX(i)+1.41)/2.82
    p.setX(i,2.82*t)
    p.setZ(i,t*.185*Math.sin(t*8.7+p.getY(i)))
    p.setY(i,p.getY(i)+.16*t)
  }
  cloth.computeVertexNormals()
  b.put(cloth,new T.MeshStandardMaterial({map:flagMap(),side:T.DoubleSide}),x+.057,12.296,z-.449).rotation.y=1.14
  const iron=0x21292b
  function enclosure(x,start,end,n,brick){
    const span=(end-start)/n
    for(let k=0;k<=n;k++){
      const post=start+k*span,gate=!brick&&(k===0||k===n)
      const size=gate?.741:.428
      box(x,1.114,post,size,2.228,size,gate?m.granite:m.limestone)
      box(x,2.242,post,size+.088,.097,size+.088,m.limestone)
      if(k===n)break
      const u=post+span/2
      if(brick&&k%3===1){
        box(x,1.105,u,.318,2.21,span-.389,m.terracotta)
        box(x,2.225,u,.421,.104,span-.378,m.limestone)
        continue
      }
      box(x,.142,u,.345,.284,span-.374,m.limestone)
      for(const y of [.398,1.785,1.926])box(x,y,u,.064,.053,span-.416,iron)
      const count=Math.round((span-.57)/.153)
      for(let j=0;j<count;j++){
        const v=u+(j-(count-1)/2)*(span-.545)/count
        if(gate&&k===0&&v<post+.39||!brick&&k===n-1&&v>post+span-.39)continue
        box(x,1.201,v,.043,1.647,.043,iron)
        box(x,2.03,v,.064,.098,.098,iron).rotation.x=PI/4
      }
    }
    const length=end-start,center=(start+end)/2
    box(x+.542,.066,center,.799,.149,length-.62,m.lawn)
    box(x+.953,.094,center,.089,.188,length-.6,m.limestone)
    for(let j=0;j<length-1;j++)env.hedges.push([x+.577,start+.68+j,.566])
    env.block(x+.311,center,1.382,length+.755)
  }
  enclosure(-91.68,51.74,67.185,4,false)
  enclosure(-91.68,74.815,90.26,4,false)
  enclosure(-86.83,101.48,187.31,19,true)
  // R21 south forecourt. The reference shows a tiled apron, a clipped double hedge
  // and squat two-headed lamps along the east wall. Widths remain proportional because
  // the public views provide no surveyed dimensions.
  const apron=m.tile.clone()
  apron.color.setHex(0xb7b09d); apron.roughness=.88; apron.userData.tile=1.9
  b.box(-108.74,.034,165.4,38.58,.052,16.5,apron).castShadow=false
  const hedgeMat=m.lawn.clone(); hedgeMat.color.setHex(0x62804d); hedgeMat.userData.tile=1.1
  const curb=m.granite.clone(); curb.color.setHex(0x9b9a90)
  for(const [cx,cz,w] of [[-101.9,159.92,24.8],[-88.95,159.92,1.4]]){
    b.box(cx,.075,cz,w,.15,.55,curb)
    b.box(cx,.34,cz,w-.08,.48,.78,hedgeMat,.11)
    env.block(cx,cz,w,.82)
  }
  const stoneMats=[0xb49a6c,0xc3aa78,0x97805b].map(c=>{
    const mat=m.strata.clone(); mat.color.setHex(c); mat.roughness=.95; return mat
  })
  const rockData=[[-105.5,163.9,1.35,.62,2.15],[-103.9,164.2,.92,.43,1.68],[-102.5,164.0,1.55,.55,2.35],
    [-101.0,164.25,.84,.38,1.55],[-99.6,164.0,1.22,.48,1.96],[-97.9,164.2,.76,.34,1.42],
    [-96.3,164.0,1.42,.52,2.05],[-94.8,164.25,.88,.4,1.62],[-93.4,164.0,1.18,.47,1.9],
    [-104.2,165.25,2.42,.25,3.05]]
  for(const [rx,rz,s,h,d] of rockData){
    const piece=b.put(cragGeometry(),stoneMats[Math.abs(Math.round(rx*7))%stoneMats.length],rx,.055+h/2,rz)
    piece.scale.set(s,h,d); piece.rotation.y=(rx+rz)*.37
    env.block(rx,rz,s*1.28,d*1.04)
  }
  const lampMat=m.steel.clone(); lampMat.color.setHex(0x3e4a4a)
  const headMat=m.light.clone(); headMat.color.setHex(0xe7d79e); headMat.emissive.setHex(0x4f3d1f)
  for(const z of [107.8,119.7,129.7,140.2,152.8,163.7,176.4]){
    cylinder(-89.82,.58,z,.15,1.16,lampMat,.11,10)
    cylinder(-89.82,2.78,z,.08,3.28,lampMat,.06,10)
    for(const d of [-1,1]){
      b.rod([-89.82,4.18,z],[-89.82+d*.68,4.62,z],.045,lampMat)
      b.box(-89.82+d*.78,4.68,z,.43,.16,.22,headMat)
    }
    env.lamps.push([-89.82,4.68,z]); env.block(-89.82,z,.32,.32)
  }
  for(let j=0;j<10;j++){
    const v=105.116+j*8.714, tx=-89.84+(j%2?.24:0)
    env.tree(tx,v,6.22+j%3*.607)
    cylinder(tx,.459,v,.232,.918,0xece9da,.186,10)
    for(let i=-3;i<=3;i++)if(i)env.hedges.push([tx,v+i*1.206,.81])
  }
}
