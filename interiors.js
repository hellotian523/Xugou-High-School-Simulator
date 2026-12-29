import * as T from 'three'
import {workshop} from './model.js'
import {livingInterior} from './rooms.js'
import {artsInterior} from './art-interior.js'
import {sportsInterior,standInterior} from './sports-interior.js'
import {rooms} from './campus.js'
import {residenceInterior} from './residences.js'
import {northInterior,serviceInterior} from './annex.js'
import {officeFloors} from './office-floors.js'
import {dutyRoom} from './gate.js'

export function constructRoom(scene,key,m,compact=false){
  const root=new T.Group()
  scene.add(root)
  if(rooms[key].plan)return residenceInterior(root,m,rooms[key])
  const b=workshop(root,m),solids=[],seated=[]
  function block(x,z,w,d){solids.push([x-w*.5,z-d*.5,x+w*.5,z+d*.5])}
  if(rooms[key].parentKey){
    if(rooms[key].booth)dutyRoom(b,block,rooms[key].booth)
    else standInterior(b,block,key)
    b.bake()
    return {root,solids,seated}
  }
  if(key==='arts')return {root,solids,seated,...artsInterior(b,block,compact)}
  if(key==='gym'||key==='pool')return {root,solids,seated,...sportsInterior(b,block,key,compact,solids)}
  let floors=livingInterior(b,block,key,seated,solids)
  if(key==='office')floors=officeFloors(b,solids)
  if(key==='labs'||key==='senior')floors=northInterior(b,rooms[key],solids)
  if(key==='hall'||key==='clinic')floors=serviceInterior(b,rooms[key],solids)
  b.bake()
  return {root,solids,seated,floors}
}
