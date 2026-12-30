import * as T from 'three'
import {rooms,teachingSteps,eastBays,westBays,upperWest,jinheHeight,middlePassage,middleShell} from './campus.js'
import {teachingStairs} from './teaching-stairs.js'
import {drawn} from './model.js'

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
export function teachingInterior(b,level,block,{windows,glass,lamp,schoolFitout,bambooGallery,galleryFinish,middleTiles}){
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
    const {x,z,half}=rooms[side<0?'school':'east'].door
    if(level)slab(x-3.81,x+3.81,6.74,7.85)
    else{
      // The cut in openEntrance is one player radius wider than the walkable span.
      const edge=half+.31,run=.55
      slab(x-3.81,x-edge,6.74,7.85)
      slab(x+edge,x+3.81,6.74,7.85)
      slab(x-edge,x+edge,6.74,z-run)
      box(x,-.165,z-run/2,2*edge,.2,run,m.tile)
        .geometry.applyMatrix4(new T.Matrix4().makeShear(0,0,0,0,0,-.13/run))
    }
    for(const d of [-1,1])partition(x+d*3.77,7.221,.14,1.257)
    if(level===3)box(x,3.585,7.29,7.62,.27,1.12,m.plaster)
    if(!level)entrance(x)
    else{
      windows(x,7.787,Math.PI,5.89,3,1.017,3.083)
      for(const d of [-1,1])partition(x+d*3.3775,7.787,.865,.19)
    }
    group(side*34.774,0,0,0,()=>bambooGallery(b,level,lamp,side<0))
    for(let i=-14;i<=14;i+=2){
      const u=side*34.774+1.91*i
      if(Math.abs(u-x)>=3.77)block(u,6.563,.437,.461)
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
  if(level>1){
    partition((end.west+right)/2,face,right-end.west,.174)
    partition((end.west+right)/2,-6.644,right-end.west,.19)
  }
  if(!level)eastEndPanel(b,right-.12,5.178)
  partition(left,0,.18,13.47)
  // The western blanks in the registration diagram have no confirmed internal divisions.
  const last=upperWest[level].length?westBays[0][0]-westBays[0][1]/2:-4.85
  unknownWing(b,partition,windows,left,last)
  if(level>1)partition(-4.85,-1.42,.154,10.338)
  partition(7.34,-1.42,.16,10.338)
  partition((main.east+7.34)/2,-6.644,7.34-main.east,.19)
  partition(61.15,-1.42,.154,10.338)
  group(-1.18,0,-1.42,Math.PI/2,()=>galleryFinish(b,10.2,5.48,lamp,false))
  group(1.31,0,5.178,Math.PI,()=>galleryFinish(b,12.96,2.689,lamp,false))
  if(level)middleTiles(b)
  for(const side of [-1,1]){
    const z=6.64*side
    if(level){
      windows(-1.23,z,side<0?0:Math.PI,5.54,3,1.04,2.946)
      block(-1.23,z,5.54,.192)
    }else{
      const {x,width}=middlePassage,jamb=(5.54-width)/2
      for(const d of [-1,1])partition(x+d*(width+jamb)/2,z,jamb,.171)
      box(x,3.014,z,width,.872,.171,m.plaster)
    }
    partition(-4.52,z,.88,.166)
  }
  partition(3.424,6.64,3.798,.166)
  if(level)partition(-4.02,-1.42,.164,10.338)
  else washroomDoor(b,partition,block)
}

// Intersect the original facade's clear spans with each room. Coordinates
// are relative to its centre, leaving space for the frame and the partitions.
export function northOpenings(center,width,limit=3){
  const {axis,width:span,bays}=middleShell,west=center<0
  const start=(west?-axis:axis)-span/2-center,step=span/bays
  const pier=i=>west?.228:i%3?.492:.68
  const openings=[]
  for(let i=0;i<bays;i++){
    const a=Math.max(-width/2+.15,start+i*step+pier(i)+.03)
    const c=Math.min(width/2-.15,start+(i+1)*step-pier(i+1)-.03)
    if(c-a>.6)openings.push([(a+c)/2,c-a])
  }
  return openings.sort((a,c)=>c[1]-a[1]).slice(0,limit).sort((a,c)=>a[0]-c[0])
}

function unknownWing(b,partition,windows,left,right){
  const {box,m}=b
  const width=right-left,mid=(left+right)/2
  windows(mid,-6.644,0,width,northOpenings(mid,width,middleShell.bays),.896,2.939)
  partition(right,-1.42,.156,10.338)
  // shortcut: one undivided shell per blank region until interior photos establish partition lines.
  for(const d of [-1,1])partition(mid+d*(width+2.2)/4,3.73,(width-2.2)/2,.174)
  box(mid,3.064,3.73,2.2,.772,.174,m.plaster)
  for(let x=left+2.25;x<right;x+=4.5)for(const z of [-3.76,1.27])
    box(x,3.391,z,1.23,.105,.237,m.light)
}

// First floor only, as seen from the gallery in views 165 and 166.
function eastEndPanel(b,x,z){
  const {box,plane,sign,m}=b
  const face=new T.MeshStandardMaterial({map:drawn(384,400,c=>{
    c.fillStyle='#b2b6b6';c.fillRect(0,0,384,400)
    c.fillStyle='#424d50'
    for(let row=0;row<17;row++)for(let col=0;col<(row===16?14:27);col++)
      c.fillRect(32+col*12,55+row*17,9,6)
  })})
  box(x,2.27,z-.51,.078,1.36,1.29,0x959c9d)
  plane(x-.04,2.27,z-.51,1.25,1.32,face,[0,-PI/2,0])
  box(x,.626,z+.18,.072,.21,.42,m.steel)
  sign('←',x-.04,.626,z+.18,.391,.186,'#edf7e6','#195140','Microsoft YaHei',true).rotation.y=-PI/2
}

function washroomDoor(b,partition,block){
  const {box,m,sign}=b
  // Only the doorway on the first floor is documented (tb / spinewc).
  const x=-4.02,z=-3.09
  for(const [a,c] of [[-6.66,z-.704],[z+.704,3.73]])partition(x,(a+c)/2,.164,c-a)
  box(x,3.125,z,.164,.65,1.408,m.plaster)
  const frame=0x3a494b,red='#802c37'
  for(const d of [-1,1])box(x,1.4,z+d*.657,.197,2.8,.094,frame)
  for(const y of [2.237,2.749])box(x,y,z,.197,.102,1.23,frame)
  box(x,2.493,z,.069,.414,1.22,0x698289)
  box(x,2.493,z,.173,.414,.049,frame)
  box(x,1.093,z,.09,2.186,1.22,0xe5e5df)
  box(x+.052,.084,z,.022,.168,1.214,0x697376)
  box(x+.052,.384,z,.019,.244,.88,0x465659)
  for(let i=-3;i<=3;i++)box(x+.069,.384+.031*i,z,.016,.015,.84,0x849092)
  box(x+.056,1.04,z-.47,.026,.226,.09,frame)
  box(x+.102,1.054,z-.47,.096,.033,.033,m.steel)
  box(x+.152,1.054,z-.393,.034,.033,.178,0xbac1c2)
  sign('女厕所',x+.048,1.586,z,.264,.174,'#fffef3',red).rotation.y=PI/2
  block(x,z,.197,1.408)
  box(x+.326,2.28,z-.878,.516,.342,.052,0x802c37)
  for(const d of [-1,1]){
    box(x+.326,2.28,z-.878+d*.028,.486,.312,.004,0xeadcd3)
    sign('女厕所',x+.326,2.28,z-.878+d*.032,.472,.297,'#fffef3',red).rotation.y=d<0?PI:0
  }
}
