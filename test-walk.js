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
for(const [room,level,x,z] of [['gym',1,24,-14],['gym',0,-36,-19],['gym',0,30,-16],['books',3,4,7],['dorm',1,0,0]]){
  const s={level,x,z,layout:5}
  for(const layout of [3,4,5])assert.deepEqual(restorePose({...s,room,layout}),s,'其他分区位置不变 '+room)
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
// The two old room keys now enter opposite ends of one continuous interior.
assert.deepEqual(campus.eastClasses,[[2424,2423,2422,2421,2420],[2415,2416,2417,2418,2419],
  [2412,2411,2410,2409,2408],[2403,2404,2405,2406,2407]])
assert.deepEqual(campus.upperWest,[[],[],[2414,2413],[2401,2402]])
for(const x of [-3.87,-1.23,0,3.24]){
  const p=restorePose({room:null,x,z:102.18,level:0,layout:4})
  assert.equal(p.room,'east')
  assert(campus.inMiddlePassage(p.x,p.z+100)&&inRoom(p.room,p.x,p.z,0),'旧中廊存档不得进入新墙体')
  assert.equal(worldPose(p).z,102.18)
  assert.deepEqual({...p,...restorePose(p)},p)
}
assert.match(campus.roomName('east',-1.23,5.14,0),/中廊与外廊交汇/)
for(const {x,z,level=0,name,stand:[u,v],radius=2.3,id} of Object.values(rooms.east.spots)){
  assert(Math.hypot(x-u,z-v)<radius,'引导终点在互动范围内 '+name)
  assert.equal(campus.roomName('east',x,z,level),campus.roomName('east',u,v,level),name)
  if(id)assert.equal(floorAt('east',x,z,level),rooms.east.site[1],'人物应站在讲台外的平地上')
}
const oldEast=[[-22.67,13.8],[-3.105,9.33],[6.225,9.33],[15.555,9.33],[24.885,9.33]]
function migrated(room,layout,level,x,z,id){
  const s=restorePose({room,layout,level,x,z,yaw:-Math.PI/2})
  const [,cx,cz,yaw,,floor]=rooms[room].views[id]
  assert.deepEqual(s,{x:cx,z:cz,yaw,level:floor,layout:5},[room,layout,level,x,z,id].join(' '))
  assert(inRoom(room,cx,cz,floor),id)
  assert.deepEqual({...s,...restorePose({...s,room})},s,'只迁移一次 '+id)
}
for(const layout of [3,4]){
  const flip=layout===3?1:-1
  for(const [level,row] of campus.eastClasses.entries()){
    for(const [j,n] of row.entries()){
      const [x,w]=oldEast[j]
      migrated('east',layout,level,x+flip*(w/2-.887),flip*1.42,'class'+n)
    }
    for(const [j,n] of campus.upperWest[level].entries())migrated('school',layout,level,0,j?16:5.66,'class'+n)
    migrated('east',layout,level,11,-flip*5.1,'floor'+level)
    migrated('east',layout,level,-14,.96,'floor'+level)
    migrated('school',layout,level,7,8,'westFloor'+level)
    migrated('school',layout,level,1,-13.92,'westFloor'+level)
  }
  migrated('east',layout,0,-11.774,7.19,'entry')
  migrated('school',layout,0,-5.5,8,'entry')
}
for(const key of ['school','east']){
  const {teachingSteps,views,levels}=rooms[key]
  assert.equal(levels,4)
  assert.deepEqual(teachingSteps.map(s=>[s.x,s.start,s.turn,s.count,s.last]),[[4.41,-.06,-3.6,12,3],[62.8,1.62,-2.22,12,1]])
  for(const [level,row] of campus.eastClasses.entries()){
    for(const n of [...row,...campus.upperWest[level]]){
      const [,x,z,,,l]=views['class'+n]
      assert.equal(l,level)
      assert.equal(campus.roomName(key,x,z,l),(row.includes(n)?'东翼':'西翼')+'一二三四'[l]+'层 · '+n+' 班')
      assert.deepEqual(restorePose({room:key,x,z,level,layout:5}),{x,z,level,layout:5})
    }
  }
  for(const {x,start,turn,last,count} of teachingSteps){
    for(let l=0;l<levels;l++){
      assert(!inRoom(key,x,start-.2,l),'不能穿越中栏')
      assert.equal(inRoom(key,x-.82,start-.2,l),l<last,'顶层无上行')
      assert.equal(inRoom(key,x+.82,start-.2,l),l>0&&l<=last,'首层无下行')
    }
    for(let l=0;l<last;l++){
      const z=turn-.52
      for(const d of [-1,1]){
        const level=l+Number(d>0),u=x+d*.82
        const p={room:key,x:u,z,level},other=nextLevel(p,x-d*.82,z)
        assert.equal(other,level-d)
        assert(Math.abs(floorAt(key,u,z,level)-floorAt(key,x-d*.82,z,other))<1e-6,'折返平台等高')
        for(let i=0;i<=count;i++){
          const v=start+(turn-start)*i/count
          assert(inRoom(key,u,v,level))
          assert(Math.abs(floorAt(key,u,v,level)-(.13+level*3.72-d*i*.155))<1e-6,'双跑踏步方向')
        }
      }
    }
  }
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

