import * as T from 'three'
import {openEntrance} from './sections.js'
import {seeded,workshop,loadParts} from './model.js'
import {southGate,streetApron,enclosure} from './gate.js'
import {office,officeSide,monument} from './front.js'
import {facadeKit} from './details.js'
import {plaza,rooms,portals} from './campus.js'
import {square} from './plaza.js'
import {teaching,middleCrossing,middleFloor,westClassrooms,eastClassrooms,seniorClassrooms,northLabs} from './teaching.js'
import {housing,canteen,canteenPorch,clinic} from './living.js'
import {residence} from './residences.js'
import {stadium,courts,west} from './sports.js'
import {gymExterior,gymGlazing,poolExterior,poolGlazing} from './gym.js'
import {jinheSchool,forecourt} from './jinhe.js'
import {library,libraryPortico,eastGrounds} from './east.js'
import {artsBuilding,artsDistant} from './arts.js'
import {eastGarden} from './garden.js'
import {streets,horizon} from './streets.js'

const {PI}=Math

function campusGround(b){
  const {box,m}=b
  const extent=plaza.r+plaza.treads*plaza.width
  // Cut out the bowl, rather than covering a flat plane with dark decals.
  const slab=new T.Shape()
  slab.moveTo(-185,-208);slab.lineTo(216,-208);slab.lineTo(216,274);slab.lineTo(-185,274);slab.closePath()
  const hole=new T.Path();hole.absarc(0,0,extent,0,2*PI,true)
  slab.holes.push(hole)
  // The transparent swimming pool has a real tiled bottom below pavement level.
  const [cx,,cz]=rooms.pool.site,basin=new T.Path()
  basin.moveTo(cx-32,-cz-11);basin.lineTo(cx+20,-cz-11)
  basin.lineTo(cx+20,-cz+11);basin.lineTo(cx-32,-cz+11);basin.closePath()
  slab.holes.push(basin)
  const g=new T.ShapeGeometry(slab,128)
  const uv=g.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/21,uv.getY(i)/21)
  b.put(g,m.stone,0,0,0,[-PI/2,0,0],false)
  box(0,-2.65,-28,550,1,579,m.lawn).castShadow=false
  box(40,-.044,190.89,248,.106,9.2,m.asphalt).castShadow=false
  for(let i=-80;i<164;i+=8)box(i,.016,191,3.2,.007,.115,0xebe9df)
  box(0,-.037,205,500,.075,6.1,m.stone)
  box(-45,0,174,50,.145,22.9,m.lawn)
  for(const [a,b] of [[20,71.67],[79.42,138]])box((a+b)/2,0,174,b-a,.145,22.9,m.lawn)
}

export async function makeWorld(root,m,progress,compact){
  await loadParts(m)
  const env={
    ribbon:facadeKit(m),shells:{},solids:[],trees:[],hedges:[],lamps:[],flutter:()=>{},compact,
    block(x,z,w,d){this.solids.push([x-w/2,z-d/2,x+w/2,z+d/2])},
    tree(x,z,h,narrow=false,spread=1){
      this.trees.push([x,z,h,narrow,spread])
      this.block(x,z,h*.04,h*.04)
    }
  }
  env.buildings={}
  function district(fn,key,name){
    const start=env.solids.length
    const group=new T.Group()
    root.add(group)
    const b=workshop(group,m)
    const result=fn(b,env)
    b.bake()
    if(key){
      const site=env.buildings[key]??={groups:[],blocks:[],name}
      site.groups.push(group)
      site.blocks.push(...env.solids.slice(start))
    }
    return result??group
  }
  district(campusGround)
  district(streetApron)
  district(southGate,'entrance')
  district(monument)
  env.setClock=district(office,'office')
  env.shells.office=district(officeSide,'office')
  await progress('铺设西大街与南校门',.49)
  district(enclosure)
  env.middleCrossing=district(middleCrossing)
  env.middleFloor=district(middleFloor)
  district(teaching)
  env.shells.school=district(westClassrooms,'school')
  env.shells.labs=district(northLabs,'labs')
  env.shells.east=district(eastClassrooms,'east')
  env.shells.senior=district(seniorClassrooms,'senior')
  district(square)
  await progress('搭建三排教学楼与四座庭院',.54)
  district(housing)
  for(const room of Object.values(rooms))if(room.plan){
    district((b,e)=>residence(b,e,room),room.key,room.name)
  }
  district(canteenPorch,'hall')
  env.shells.hall=district(canteen,'hall')
  env.shells.clinic=district(clinic,'clinic')
  await progress('布置运动场、球场与金河校区',.57)
  district(stadium,'stand')
  district(courts)
  district(west)
  district(gymExterior,'gym')
  env.shells.gym=district(gymGlazing,'gym')
  district(poolExterior,'pool')
  env.shells.pool=district(poolGlazing,'pool')
  await jinheSchool(root,env,m)
  district(forecourt)
  await progress('搭建穹顶、石桥与彩绘长廊',.63)
  district(libraryPortico,'books')
  env.shells.books=district(library,'books')
  district(artsBuilding,'arts')
  env.shells.arts=district(artsDistant,'arts')
  district(eastGrounds)
  district(eastGarden)
  await progress('栽植桃李园与林荫道',.66)
  district(streets)
  district(horizon)
  env.glazing={}
  for(const key of ['jinhe','gym','pool','arts']){
    env.glazing[key]=env.shells[key]
    env.glazing[key].traverse(mesh=>{mesh.castShadow=false})
  }
  env.openings={}
  for(const door of portals){
    if(!door.crossing&&env.shells[door.key]&&!env.glazing[door.key]){
      env.openings[door.key]=openEntrance(env.shells[door.key],door)
    }
  }
  // Keep the doorway recess in the building's own collision set, including in sandbox mode.
  for(const {key,x,z,face,half,north} of portals){
    const clearance=half+.3,depth=.91
    const cut=face?[x+(face<0?-depth:-.3),z-clearance,x+(face<0?.3:depth),z+clearance]:
      [x-clearance,z-(north?depth:.3),x+clearance,z+(north?.3:depth)]
    const site=env.buildings[rooms[key].parentKey||key]
    if(!site)continue
    for(const rect of site.blocks.slice()){
      const [a,b,c,d]=rect,L=Math.max(a,cut[0]),U=Math.max(b,cut[1]),R=Math.min(c,cut[2]),V=Math.min(d,cut[3])
      if(L>=R||U>=V)continue
      const pieces=[[a,b,L,d],[R,b,c,d],[L,b,R,U],[L,V,R,d]].filter(([a,b,c,d])=>c>a&&d>b)
      for(const list of [env.solids,site.blocks])list.splice(list.indexOf(rect),1,...pieces)
    }
  }
  return env
}
