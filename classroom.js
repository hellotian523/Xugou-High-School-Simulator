import * as T from 'three'
import {teachingSteps,eastBays,westBays,upperWest,jinheHeight} from './campus.js'
import {teachingStairs} from './teaching-stairs.js'

// Laboratory window module, shared with the north block.
const {PI,cos}=Math,trim=0x40575b
export function windowBay(b,z,color){
  const {box,m,put}=b
  box(-4.599,1.927,z-1.215,.24,2.001,.159,m.facade)
  box(-4.599,1.927,z+1.215,.24,2.001,.154,m.facade)
  for(const j of [-1,0,1])box(-4.499,1.916,z+j*1.14,.085,1.947,.062,trim)
  for(const y of [1.017,2.474,2.887])box(-4.499,y,z,.085,.069,2.333,trim)
  for(let j=-5;j<=5;j++)box(-4.661,1.824,z+j*.205,.017,1.608,.019,m.steel)
  for(const d of [-1,1]){
    if(!color){
      b.part('WindowDrape',-4.27,.764,z+d*.948,PI/2)
      continue
    }
    const cloth=new T.PlaneGeometry(.53,2.383,24,9),v=cloth.attributes.position
    for(let p=0;p<v.count;p++){
      const u=v.getX(p)/.53+.5, y=v.getY(p)
      const pull=Math.exp(-(((y+.295)*1.57)**2))
      v.setXYZ(p,.068*cos(u*9*PI)+.146*pull,y+.023*cos(u*PI*9),d*(.65+u*.52+pull*.26*(1-u)))
    }
    cloth.computeVertexNormals()
    const fabric=b.mat(color)
    fabric.side=T.DoubleSide
    put(cloth,fabric,-4.247,1.931,z)
    box(-4.08,1.638,z+d*1.047,.19,.077,.306,0x334368)
  }
  box(-4.323,.476,z,.176,.614,1.944,0xdbdfdb)
  for(let j=-12;j<=12;j++)box(-4.217,.487,z+j*.074,.064,.532,.039,m.trim)
}

// One slab per storey, with voids only where a flight actually arrives.
export function teachingInterior(b,level,block,{windows,glass,lamp,schoolFitout,bambooGallery,galleryFinish}){
  const {box,group,sign,m}=b
  const {partition,entrance}=schoolFitout(b,block,glass,m.facade)
  const [main,end]=teachingSteps
  const left=-64.45,right=end.east,north=-6.74,face=3.73
  function slab(x0,x1,z0,z1,material=m.tile){
    box((x0+x1)/2,-.135,(z0+z1)/2,x1-x0,.27,z1-z0,material)
  }
  if(!level){
    const [cx,w]=eastBays[3],stone=m.granite.clone()
    stone.color.setHex(0x848e98)
    slab(left,cx-w/2,north,6.74)
    slab(cx-w/2,cx+w/2,north,face,stone)
    slab(cx-w/2,cx+w/2,face,6.74)
    slab(cx+w/2,right,north,6.74)
  }else{
    slab(left,main.west,north,6.74)
    slab(main.west,main.east,main.start,6.74)
    slab(main.east,end.west,north,6.74)
    slab(end.west,right,level<=end.last?end.start:north,6.74)
  }
  if(level===3)box(0,jinheHeight-.135,0,right-left,.27,13.48,m.plaster)
  for(const stair of teachingSteps)if(level<=stair.last)teachingStairs(b,stair,level,block,lamp,glass)
  for(const side of [-1,1]){
    const x=23*side
    slab(x-3.81,x+3.81,6.74,7.85)
    for(const d of [-1,1])partition(x+d*3.77,7.221,.14,1.257)
    if(level===3)box(x,3.585,7.29,7.62,.27,1.12,m.plaster)
    if(!level)entrance(x)
    else windows(x,7.787,Math.PI,7.62,3,1.04)
    group(side*34.774,0,0,0,()=>bambooGallery(b,level,lamp,side<0))
    for(let i=-14;i<=14;i+=2){
      const u=side*34.774+1.91*i
      if(!level&&Math.abs(u-x)>3.77)block(u,6.563,.437,.461)
    }
    group(x,0,5.178,Math.PI,()=>galleryFinish(b,7.54,2.689,lamp))
  }
  if(!level){
    box(-25.17,1.683,7.65,1.756,1.332,.082,m.steel)
    for(const [i,line] of ['中楼　·　楼层索引','四层　2401 — 2407','三层　2408 — 2414','二层　2415 — 2419','一层　2420 — 2424','主楼梯　向东 →'].entries())
      sign(line,-25.17,2.196-i*.206,7.604,1.578,.169,'#fcf6de','#244459').rotation.y=Math.PI
    block(-25.17,7.65,1.756,.089)
  }
  // Keep the stairwell outside 2420. Only floors one and two open onto it.
  partition(right,level>1?5.18:(end.start+6.74)/2,.15,level>1?3.12:6.74-end.start)
  if(level>1)partition((end.west+right)/2,face,right-end.west,.174)
  if(!level){
    const x=right-.115,z=5.178
    box(x,3.34,z,.09,.16,2.15,m.black)
    box(x,1.84,z,.052,1.46,1.92,m.steel)
    for(let i=-2;i<=2;i++)box(x-.034,1.84,z+.41*i,.027,1.26,.026,m.black)
    for(let i=-2;i<=2;i++)box(x-.034,1.86+.31*i,z,.027,.026,1.72,m.black)
    sign('←',x-.049,.84,z,.46,.24,'#f6fff7','#216346','Microsoft YaHei',true).rotation.y=-Math.PI/2
  }
  partition(left,0,.18,13.47)
  // The western blanks in the registration diagram have no confirmed internal divisions.
  const last=upperWest[level].length?westBays[0][0]-westBays[0][1]/2:-4.85
  unknownWing(b,partition,windows,left,last)
  if(level>1)partition(-4.85,-1.42,.154,10.338)
  partition(7.34,-1.42,.16,10.338)
  partition(61.15,-1.42,.154,10.338)
  group(-1.18,0,-1.42,Math.PI/2,()=>galleryFinish(b,10.2,5.48,lamp))
  group(1.31,0,5.178,Math.PI,()=>galleryFinish(b,12.96,2.689,lamp))
  for(const side of [-1,1]){
    const z=6.64*side
    if(level){
      windows(-1.23,z,side<0?0:Math.PI,5.54,3,1.04,2.946)
      block(-1.23,z,5.54,.192)
    }else{
      for(const d of [-1,1])partition(-1.23+d*2.06,z,1.39,.171)
      box(-1.23,3.014,z,2.75,.872,.171,m.plaster)
    }
    partition(-4.52,z,.88,.166)
  }
  partition(3.424,6.64,3.798,.166)
  if(level)partition(-4.02,-1.42,.164,10.338)
  else washroomDoor(b,partition,block)
}

function unknownWing(b,partition,windows,left,right){
  const {box,m}=b
  const width=right-left,mid=(left+right)/2
  windows(mid,-6.644,0,width,Math.round(width/3.97),.896,2.939)
  partition(right,-1.42,.156,10.338)
  // shortcut: one undivided shell per blank region until interior photos establish partition lines.
  for(const d of [-1,1])partition(mid+d*(width+2.2)/4,3.73,(width-2.2)/2,.174)
  box(mid,3.064,3.73,2.2,.772,.174,m.plaster)
  for(let x=left+2.25;x<right;x+=4.5)for(const z of [-3.76,1.27])
    box(x,3.391,z,1.23,.105,.237,m.light)
}

function washroomDoor(b,partition,block){
  const {box,m,sign}=b
  // Only the doorway on the first floor is documented (tb / spinewc).
  const x=-4.02,z=-3.09
  for(const [a,c] of [[-6.66,z-.704],[z+.704,3.73]])partition(x,(a+c)/2,.164,c-a)
  box(x,3.125,z,.164,.65,1.408,m.plaster)
  for(const d of [-1,1])box(x,1.4,z+d*.682,.197,2.8,.045,m.steel)
  box(x,1.344,z,.052,2.688,1.325,m.trim)
  box(x+.057,1.794,z,.052,.685,.83,m.window)
  box(x+.109,1.069,z+.484,.083,.051,.168,m.steel)
  block(x,z,.197,1.408)
  box(x+.326,2.28,z+.878,.598,.293,.052,0x972f2b)
  for(const d of [-1,1])sign('女厕所',x+.326,2.28,z+.908+(d-1)*.03,.514,.2,'#fffef3','#972f2b').rotation.y=d<0?Math.PI:0
}
