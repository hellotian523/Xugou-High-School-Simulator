import assert from 'node:assert/strict'
import {indoorBlocked} from './navigation.js'
import {insidePath} from './navigation.js'
const boxes=[[-4.17,-1.62,-2.7,.39],[1.19,2.628,3.811,7.3],[3,0,5,1],[-7,-9,-5,-6]]
for(let i=-100;i<=100;i++)for(let j=-100;j<=100;j++){
  const x=i*.1,z=j*.1
  assert.equal(indoorBlocked(boxes,x,z),boxes.some(([a,b,c,d])=>x>a-.3&&z>b-.3&&x<c+.3&&z<d+.3))
}
import * as campus from './campus.js'
const {rooms,spots,outside,inRoom,floorAt,nextLevel,roomName,worldPose,localPose,walkStep,restorePose}=campus
for(let id=1;id<=9;id++){
  const key=id===1?'dorm':'house'+id,room=rooms[key]
  assert.equal(room?.levels,5,'公寓楼层 '+id)
  for(let level=0;level<5;level++){
    const rows=Object.values(room.views).filter(v=>v[5]===level)
    assert(rows.length>=(id===5?1:5),'楼层缺少房间 '+id+' '+level)
    for(const [,x,z] of rows){
      assert(inRoom(key,x,z,level),key+' '+[level,x,z])
      assert(Math.abs(floorAt(key,x,z,level)-.13-level*3.238)<.001)
    }
  }
}
const home=rooms.dorm.spots.dorm
const house5=rooms.house5
assert.equal(house5.interiorUnknown,true,'5号公寓内部资料缺失时保持未知')
assert.equal(house5.cells.length,0,'5号公寓不保留推定室内分间')
assert.equal(house5.facadeCells.length,170,'5号公寓立面开窗沿用保留的独立立面布局数据')
assert.deepEqual([...new Set(house5.facadeCells.map(c=>c.level))],[0,1,2,3,4],'5号公寓立面数据仍覆盖原模型各层')
for(const level of [0,1,2,3,4])for(const side of [-1,1])assert(house5.facadeCells.some(c=>c.level===level&&c.side===side),'立面窗列保留 '+[level,side])
assert.deepEqual(Object.keys(house5.views).sort(),['entry','floor0','floor1','floor2','floor3','floor4'].sort())
assert.equal(nextLevel({room:'house5',level:1},house5.stairs.turn,house5.stairs.mid+1),1,'未知楼梯不可用于推定层间通行')
const stairSampleX=house5.stairs.start+house5.stairs.count*house5.stairs.run/2
assert(Math.abs(floorAt('house5',stairSampleX,house5.stairs.mid+1,1)-(house5.site[1]+house5.height))<1e-6,'空白楼层保持平面')
assert.equal(roomName('house5',0,0,2),'5 号公寓 · 3 层（内部布局未知）')
assert.equal(insidePath(house5,{room:'house5',level:1,x:0,z:0},house5.views.entry.slice(1,3),()=>true,0),null,'未知楼梯不可生成回到首层的步行路线')
for(const [id,kinds] of [[4,['六人间','八人间','六人间','六人间']],[6,['六人间','六人间','八人间','六人间']]]){
  const neighbour=rooms['house'+id]
  assert.equal(neighbour.interiorUnknown,undefined,'相邻公寓未套用 5 号楼空白规则 '+id)
  assert.equal(neighbour.levels,5)
  assert.equal(neighbour.cells.length,125)
  assert.equal(Object.keys(neighbour.views).length,131)
  assert.deepEqual(neighbour.cells.slice(0,4).map(c=>c.kind),kinds)
}
assert.equal(rooms.gym.levels,2,'体育中心二层')
assert.equal(rooms.gym.views.table[5],1,'乒乓球室应在楼上')
assert.equal(rooms.gym.spots.doubles.level,1)
for(const id of ['badminton','honours','chess','stores','office','training'])
  assert(rooms.gym.views[id],id)
assert(!inRoom('gym',0,0,1),'篮球主馆上方不能悬空行走')
assert(inRoom('gym',0,0,0))
const basket=rooms.gym.spots.gym
assert.equal(basket.x,-7.15,'投篮对准靠东场的北篮筐')
assert(Math.abs(basket.z+19.746)<1e-6&&basket.stand[0]===basket.x&&
  Math.abs(basket.stand[1]-basket.z-2.071)<1e-6,'实际投篮停靠点在球场内')
assert(rooms.gym.entrances.some(d=>d.north&&d.x< -27&&d.z< -25),'西侧训练馆北门')
for(const [x,z,destination,label] of [[-32,10,'training','健身房'],[9,-16,'practice','体育生训练馆'],[30,-16,'archive','体育教研室']]){
  const s=restorePose({room:'gym',level:0,x,z,layout:2})
  assert.equal(campus.roomName('gym',s.x,s.z,s.level),'体育馆 · '+label,'旧存档保留原房间功能')
  assert.deepEqual([s.x,s.z],rooms.gym.views[destination].slice(1,3),'旧体育馆存档 '+destination)
  assert.deepEqual(restorePose({...s,room:'gym'}),s,'只迁移一次')
}
for(const [room,level,x,z] of [['gym',1,24,-14],['gym',0,-36,-19],['gym',0,30,-16],['books',3,4,7],['school',2,7,8],['dorm',1,0,0]]){
  const s={level,x,z,layout:4}
  assert.deepEqual(restorePose({...s,room,layout:3}),s,'第三版其他分区位置不变 '+room)
  assert.deepEqual(restorePose({...s,room}),s,'恢复当前存档 '+room)
}
for(const key of ['podiumNorth','podiumSouth','roundHouse']){
  assert.equal(rooms[key]?.parentKey,'stand')
  assert.equal(floorAt(key,0,0),.13)
}
for(const key of ['gateWest','gateEast']){
  assert(rooms[key]?.booth,key)
  assert(inRoom(key,0,0))
  assert.equal(rooms[key].levels,1)
}
assert.equal(home.level,2)
for(const [i,row] of campus.eastClasses.entries()){
  assert.equal(rooms.east.views['floor'+i][2],5.413)
  for(const [j,n] of row.entries()){
    const [cx,w]=campus.eastBays[j]
    const s=restorePose({room:'east',level:i,x:cx+w/2-.887,z:1.42,layout:3,yaw:-Math.PI/2})
    assert.equal(campus.roomName('east',s.x,s.z,i),'东翼'+'一二三四'[i]+'层 · '+n+' 班')
    assert(Math.abs(s.x-(cx-w/2+.887))<.001&&s.z===-1.42&&s.yaw===Math.PI/2)
    assert.equal(s.layout,4)
    assert.deepEqual({...s,...restorePose({...s,room:'east'})},s,'only migrate east class once')
  }
}
for(const [x,z,wantZ] of [[11,-5.1,5.1],[-14,-5.4,5.4],[-14,.96,.96],[-11.774,7.19,7.19]]){
  const s=restorePose({room:'east',level:0,x,z,layout:3,yaw:.7})
  assert.deepEqual([s.x,s.z],[x,wantZ],'east stairs, gallery and entrance')
}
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
assert.deepEqual([rooms.pool.door,...(rooms.pool.entrances||[])].map(p=>Math.round(10*p.z)),[-32,32])
for(const east of [false,true]){
  const [cx,base,cz]=rooms.jinhe.site
  let y=0
  for(let i=0;i<=164;i++){
    const depth=(164-i)*.025
    const x=east?cx+33.61+depth:cx,z=east?cz:cz+20.4+depth
    const h=campus.groundHeight(x,z)
    assert(h>=y-.00001&&h-y<.012,'红楼入口高度不连续 '+[east,i,y,h])
    y=h
  }
  assert(Math.abs(y-.54)<.001&&Math.abs(y-base)<.001,'红楼门前四级踏步')
  assert.equal(floorAt('jinhe',east?33.59:0,east?0:20.38),base)
}
for(const [key,room] of Object.entries(rooms)){
  const o=spots[key],a=o.west?Math.PI/2:o.east?-Math.PI/2:0
  if(room.plan?.id||key==='hall'||key==='pool'){
    for(const side of [-.65,0,.65]){
      let previous=.13
      for(let i=0;i<=90;i++){
        const depth=i*.05
        const y=campus.groundHeight(o.x+(o.east?depth:side),o.z+(o.east?side:depth))
        assert(y<=previous+.0001&&y>=previous-.014,key+' 外台阶 '+depth)
        if(depth<1)assert(Math.abs(.13-y)<.001,key+' 入口平台')
        previous=y
      }
      assert.equal(previous,0,key+' 台阶落地')
    }
  }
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
  if(room.stairs?.turn&&!room.interiorUnknown){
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

