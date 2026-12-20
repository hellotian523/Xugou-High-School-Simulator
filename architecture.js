import * as T from 'three'
import {seeded,workshop,loadParts} from './model.js'
import {southGate,streetApron,enclosure} from './gate.js'
import {office,officeSide,monument} from './front.js'
import {facadeKit} from './details.js'
import {plaza,rooms} from './campus.js'
import {square} from './plaza.js'
import {teaching,westClassrooms,eastClassrooms,seniorClassrooms,northLabs} from './teaching.js'
import {housing,frontApartment,canteen,clinic} from './living.js'
import {stadium,courts,west,sportsHall} from './sports.js'
import {jinheSchool,forecourt} from './jinhe.js'
import {library,eastGrounds} from './east.js'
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
    tree(x,z,h,narrow=false){
      this.trees.push([x,z,h,narrow])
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
  district(teaching)
  env.shells.school=district(westClassrooms,'school')
  env.shells.labs=district(northLabs,'labs')
  env.shells.east=district(eastClassrooms,'east')
  env.shells.senior=district(seniorClassrooms,'senior')
  district(square)
  await progress('搭建三排教学楼与四座庭院',.54)
  district((b,e)=>housing(b,e,district))
  env.shells.dorm=district(frontApartment,'dorm')
  env.shells.hall=district(canteen,'hall')
  env.shells.clinic=district(clinic,'clinic')
  await progress('布置运动场、球场与金河校区',.57)
  district(stadium)
  district(courts)
  district(west)
  env.shells.gym=district((b,env)=>sportsHall(b,env,rooms.gym.site[2],'体 育 中 心'),'gym')
  env.shells.pool=district((b,env)=>sportsHall(b,env,rooms.pool.site[2],'游 泳 馆'),'pool')
  await jinheSchool(root,env,m)
  district(forecourt)
  await progress('搭建穹顶、石桥与彩绘长廊',.63)
  env.shells.books=district(library,'books')
  district(artsBuilding,'arts')
  env.shells.arts=district(artsDistant,'arts')
  district((b,e)=>eastGrounds(b,e,district))
  district(eastGarden)
  await progress('栽植桃李园与林荫道',.66)
  district(streets)
  district(horizon)
  return env
}
