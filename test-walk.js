import assert from 'node:assert/strict'
import {indoorBlocked} from './navigation.js'
const boxes=[[-4.17,-1.62,-2.7,.39],[1.19,2.628,3.811,7.3],[3,0,5,1],[-7,-9,-5,-6]]
for(let i=-100;i<=100;i++)for(let j=-100;j<=100;j++){
  const x=i*.1,z=j*.1
  assert.equal(indoorBlocked(boxes,x,z),boxes.some(([a,b,c,d])=>x>a-.3&&z>b-.3&&x<c+.3&&z<d+.3))
}
import * as campus from './campus.js'
const {rooms,spots,outside,inRoom,floorAt,nextLevel,worldPose,localPose,walkStep,restorePose}=campus
for(let id=1;id<=9;id++){
  const key=id===1?'dorm':'house'+id,room=rooms[key]
  assert.equal(room?.levels,5,'公寓楼层 '+id)
  for(let level=0;level<5;level++){
    const rows=Object.values(room.views).filter(v=>v[5]===level)
    assert(rows.length>=5,'楼层缺少房间 '+id+' '+level)
    for(const [,x,z] of rows){
      assert(inRoom(key,x,z,level),key+' '+[level,x,z])
      assert(Math.abs(floorAt(key,x,z,level)-.13-level*3.238)<.001)
    }
  }
}
const home=rooms.dorm.spots.dorm
for(const key of ['podiumNorth','podiumSouth']){
  assert.equal(rooms[key]?.parentKey,'stand')
  assert.equal(floorAt(key,0,0),.13)
}
for(const key of ['gateWest','gateEast']){
  assert(rooms[key]?.booth,key)
  assert(inRoom(key,0,0))
  assert.equal(rooms[key].levels,1)
}
assert.equal(home.level,2)
assert.equal(restorePose({room:'dorm',x:0,z:1,level:0}).level,2)
assert.equal(restorePose({room:'school',x:0,z:1,level:0}).level,1)
assert.equal(restorePose({room:'school',x:1,z:16,level:2}).level,3)
assert.equal(restorePose({room:'school',x:-5.5,z:8,level:0}).level,0)
assert.equal(restorePose({room:'house8',level:4,x:0,z:0,layout:2}).level,4)
assert.equal(restorePose({room:'house8',level:5,x:0,z:0,layout:2}).level,0)
assert.equal(restorePose({room:'office',level:0,x:15.78,z:0}).level,1)
assert.equal(restorePose({room:'office',level:0,x:2.12,z:4}).level,0)
assert.equal(rooms.books.levels,5)
for(const [level,x,z,want] of [[0,-19.21,-2.76,0],[0,-16.66,1,0],[0,3,4,1],[2,-14,1,3],[3,-17,-13,4]]){
  assert.equal(restorePose({room:'books',level,x,z}).level,want)
  assert.equal(restorePose({room:'books',layout:2,level,x,z}).level,level)
}
for(const [level,x,z,y] of [[0,-9,1,.13],[1,0,4,4.28],[2,5,0,8.9545],[3,11,-12,13.629],[4,-18,-13,16.883]]){
  assert(Math.abs(floorAt('books',x,z,level)-y)<1e-5)
}
assert(Object.values(rooms.house8.views).some(([name,,,,,l])=>l===2&&name.includes('313')))
for(const kind of ['校园超市','银行服务点']){
  const shop=rooms.store.cells.find(c=>c.kind===kind)
  assert.equal(shop?.level,0,kind+' · 生活区首层')
  assert.equal(rooms.store.views[shop.view][0],shop.label)
}
for(const [key,room] of Object.entries(rooms)){
  const o=spots[key],a=o.west?Math.PI/2:o.east?-Math.PI/2:0
  const free=(room,x,z,level)=>room?inRoom(room,x,z,level):campus.groundHeight(x,z)!==null
  for(const offset of [-.42,0,.42]){
    const [x,z]=outside(o,.79),yaw=a+.13
    let s={room:null,x:x+Math.cos(a)*offset,z:z+Math.sin(a)*offset,level:0,yaw,pitch:-.07}
    const start={...s}
    for(const dir of [1,-1]){
      for(let i=0;i<32;i++){
        const before=worldPose(s)
        const l=localPose(s.room,before)
        assert(Math.hypot(s.x-l.x,s.z-l.z,s.yaw-l.yaw)<1e-8)
        const dx=dir*Math.sin(s.yaw)*.048,dz=-dir*Math.cos(s.yaw)*.048
        s=walkStep(s,dx,dz,free)
        const after=worldPose(s)
        assert(Math.abs(after.yaw-yaw)<1e-9&&s.pitch===-.07,key+' 视角')
        assert(Math.abs(Math.hypot(after.x-before.x,after.z-before.z)-.048)<1e-6,key+' 位移 '+[i,dir,offset])
        assert(Math.abs(floorAt(s.room,s.x,s.z,s.level)-floorAt(l.room,l.x,l.z,l.level))<.045,key+' 门槛')
      }
      assert.equal(s.room,dir>0?key:null,key+' 门口')
    }
    assert(Math.hypot(start.x-s.x,start.z-s.z)<1e-6)
  }
  if(room.stairs?.turn){
    const {turn,dir=1,mid=0}=room.stairs,x=turn+.445*dir
    for(let i=1+(room.firstFlight||0);i<room.levels;i++){
      const p={x,z:mid+.01*dir,room:key,level:i-1}
      const z=mid-.01*dir,level=nextLevel(p,x,z)
      assert.equal(level,i,key)
      assert(Math.abs(floorAt(key,x,z,level)-floorAt(key,x,p.z,p.level))<.001,key+' 转角')
    }
  }
}
console.log('PASS',Object.keys(rooms).length,'双向入口、转角层高、楼层存档')

