const assert=require('node:assert/strict')
const T=require('three')
const {makeWorld,rooms,spots,surfaces,outside,inRoom,groundHeight,constructRoom,worldPose,localPose,
       floorAt,walkStep,nextLevel,roomName,insidePath}=require('./check-world.cjs')
const requested=process.argv.slice(2)
const failures=[]
let levels=0,units=0,checks=0
function check(ok,...message){
  checks++
  if(!ok){
    if(failures.length<50)console.error('FAIL',...message)
    failures.push(message)
  }
}
const blocked=(x,z,rects)=>rects.some(([a,b,c,d])=>a-.3<x&&x<c+.3&&b-.3<z&&z<d+.3)
function checkDoor(key,inside,env,free){
  const room=rooms[key],o=spots[key],a=o.west?Math.PI/2:o.east?-Math.PI/2:0
  function canStand(k,x,z,l){
    if(!k)return groundHeight(x,z)!==null&&!blocked(x,z,env.solids)
    return k===key&&free(x,z,l)
  }
  for(const offset of [-.41,0,.41]){
    const [x,z]=outside(o,1.22)
    let s={room:null,x:x+Math.cos(a)*offset,z:z+Math.sin(a)*offset,yaw:a,pitch:.084,level:0}
    for(const dir of [1,-1]){
      for(let i=0;i<49;i++){
        const before=worldPose(s)
        const p=walkStep(s,Math.sin(s.yaw)*dir*.043,-Math.cos(s.yaw)*dir*.043,canStand)
        const after=worldPose(p)
        if(Math.abs(Math.hypot(after.x-before.x,after.z-before.z)-.043)>.00001){
          check(false,key,'doorway blocked',dir,offset,s.x,s.z)
          break
        }
        s=p
      }
      check(s.room===(dir===1?key:null),key,'wrong side',offset,dir)
    }
  }
  const {x,z,yaw}=localPose(key,{x:o.x,z:o.z,yaw:a})
  const h=(key==='school'?0:.13)-(room.site?.[1]||0)+1.57
  const ray=new T.Raycaster(new T.Vector3(x-Math.sin(yaw)*.47,h,z+Math.cos(yaw)*.47),
                            new T.Vector3(Math.sin(yaw),0,-Math.cos(yaw)),0,room.door.depth+.63)
  inside.root.updateMatrixWorld(true)
  const hit=ray.intersectObject(inside.root)[0]
  check(!hit,key,'closed indoor entrance',hit?.point.toArray(),hit?.object.material?.name)
  for(const group of env.buildings[room.parentKey||key].groups){
    if(group===env.shells[key])continue
    group.updateMatrixWorld(true)
    const ray=new T.Raycaster(new T.Vector3(o.x-Math.sin(a)*.56,1.69,o.z+Math.cos(a)*.56),
      new T.Vector3(Math.sin(a),0,-Math.cos(a)),0,1.68)
    const outside=ray.intersectObject(group)[0]
    check(!outside,key,'closed outer entrance',outside?.point.toArray(),outside?.object.material?.name)
  }
}
function flood(key,inside,free){
  const room=rooms[key],[x0,z0,x1,z1]=room.bounds
  const [,ex,ez]=room.views.entry
  const step=.125,w=Math.ceil((x1-x0)/step)+4,h=Math.ceil((z1-z0)/step)+4,area=w*h
  const ix=x=>Math.round((x-x0)/step)+1,iz=z=>Math.round((z-z0)/step)+1
  const index=(x,z,l)=>ix(x)+w*iz(z)+area*l
  const X=i=>(i%w-1)*step+x0,Z=i=>(Math.floor(i/w)%h-1)*step+z0
  const mask=new Uint8Array(area*room.levels),queue=new Int32Array(mask.length)
  const feet=new Float32Array(mask.length)
  for(let l=0;l<room.levels;l++){
    const ranges=inside.floors?.[l]||inside.solids
    for(const [a,b,c,d] of ranges){
      const lo=Math.max(0,Math.floor((a-.3-x0)/step)+2),hi=Math.min(w,Math.ceil((c+.3-x0)/step)+1)
      if(lo>=hi)continue
      for(let k=Math.max(0,Math.floor((b-.3-z0)/step)+2);k<Math.min(h,Math.ceil((d+.3-z0)/step)+1);k++){
        const j=k*w+l*area
        mask.fill(1,j+lo,j+hi)
      }
    }
    const people=Object.values(room.spots).filter(o=>o.id&&(o.level||0)===l)
    for(let i=l*area;i<(l+1)*area;i++){
      if(mask[i])continue
      const x=X(i),z=Z(i)
      if(!inRoom(key,x,z,l)||people.some(o=>Math.hypot(x-o.x,z-o.z)<.62))mask[i]=1
      else feet[i]=floorAt(key,x,z,l)
    }
  }
  const i=index(ex,ez,0)
  check(mask[i]===0,key,'invalid start')
  let n=1
  queue[0]=i;mask[i]=2
  for(let k=0;k<n;k++){
    const i=queue[k],level=Math.floor(i/area),p={x:X(i),z:Z(i),level,room:key}
    for(const delta of [-w,w,1,-1]){
      const j=i+delta
      const l=nextLevel(p,X(j),Z(j)),target=j+(l-level)*area
      if(mask[target]!==0||Math.abs(feet[i]-feet[target])>.14)continue
      if(nextLevel({room:key,x:X(target),z:Z(target),level:l},X(i),Z(i))!==level)continue
      queue[n++]=target;mask[target]=2
    }
  }
  for(const [name,x,z,,,level=0] of Object.values(room.views)){
    check(free(x,z,level),key,'occupied',name,x,z,level)
    check(mask[index(x,z,level)]===2,key,'unreachable',name,x,z,level)
  }
  for(const c of room.cells??[]){
    const {x,z,d,side,level,label}=c
    const door=z+side*d/2
    for(const t of [-.83,-.36,0,.36,.83]){
      const v=door+side*t
      check(free(x,v,level)&&mask[index(x,v,level)]===2,key,'blocked unit',label,t)
    }
    check(roomName(key,x,z,level)===label,key,'room label',label)
  }
  for(const {entry:[u,v,dx,dz],label,level} of room.units??[]){
    for(const t of [-.74,-.37,0,.37,.74]){
      const x=u+dx*t,z=v+dz*t
      check(free(x,z,level)&&mask[index(x,z,level)]===2,key,'blocked room door',label,t)
    }
    check(roomName(key,u+dx,v+dz,level).endsWith(label),key,'room label',label)
    const y=floorAt(key,u,v,level)-room.site[1]+1.68
    const ray=new T.Raycaster(new T.Vector3(u-dx*.55,y,v-dz*.55),new T.Vector3(dx,0,dz),0,1.16)
    const hit=ray.intersectObject(inside.root)[0]
    check(!hit,key,'sealed room',label,hit?.point.toArray())
  }
  if(room.stairs?.turn){
    const {turn,dir=1,mid=0}=room.stairs
    for(let l=room.firstFlight||0;l<room.levels-1;l++){
      const x=turn+dir*.445
      check(mask[index(x,mid+.89*dir,l)]===2&&mask[index(x,mid-.89*dir,l+1)]===2,key,'landing',l)
    }
  }
  return n
}
async function run(){
  const m=surfaces(new Proxy({},{get:()=>new T.Texture()}))
  const env=await makeWorld(new T.Group(),m,async()=>{},false)
  for(const [key,room] of Object.entries(rooms)){
    if(requested.length&&!requested.includes(key))continue
    const inside=constructRoom(new T.Group(),key,m)
    const people=Object.values(room.spots).filter(o=>o.id)
    function free(x,z,l=0){
      return inRoom(key,x,z,l)&&!blocked(x,z,inside.floors?.[l]||inside.solids)&&
        !people.some(o=>(o.level||0)===l&&Math.hypot(x-o.x,z-o.z)<.62)
    }
    const start=failures.length
    if(key==='office'){
      const down=new T.Raycaster(new T.Vector3(0,4.35,138),new T.Vector3(0,-1,0),0,.335)
      for(const part of env.buildings.office.groups)if(part!==env.shells.office){
        part.updateMatrixWorld(true)
        for(const x of [0,-3.6,3.6,-5.69]){
          down.ray.origin.set(x,4.35,138)
          check(!down.intersectObject(part).length,key,'arcade fixtures pierce upper floor',x)
        }
      }
      check(room.levels===5,key,'missing upper stories')
      for(let l=0;l<5;l++){
        check(free(-13,0,l)&&free(14,0,l),key,'main corridors',l)
        if(l<4)check(free(-55,5,l)&&free(44,5,l),key,'angled wings',l)
        for(const x of [-13,14])check(Math.abs(floorAt(key,x,0,l)-(.13+l*3.88))<.001,key,'level',l,x)
      }
      check(!free(-5,0,0)&&free(-5,0,1),key,'open ground passage below bridge')
      check(!free(42,5,4),key,'exposed roof')
    }
    if(key==='jinhe')for(let l=0;l<4;l++){
      for(const k of [-2,-1,0,1,2])check(free(k*7.62,-11.21,l),key,'closed north door',k,l)
      for(const s of [-1,1])for(const f of [-1,1])check(free(s*20.04,f*7.57,l),key,'closed side door',s,f,l)
      check(Math.abs(floorAt(key,29,-6,l)-(.13+3.72*l))<.001,key,'false stair slope',l)
      check(room.units?.filter(u=>u.level===l).length===16,key,'missing extension rooms',l)
    }
    if(key==='clinic')check(!free(13.175,3.848,1),key,'missing bed collision')
    if(key==='hall')for(let l=1;l<room.levels;l++){
      check(!free(-6.27,2.786,l)&&!free(-14,0,l)&&!free(-3,-19,l),key,'missing furniture or wall collision',l)
    }
    checkDoor(key,inside,env,free)
    const n=flood(key,inside,free)
    const count=(room.cells?.length||0)+(room.units?.length||0)
    levels+=room.levels;units+=count
    console.log(key,room.levels,count||'-',n,'samples',failures.length-start,'problems')
  }
  assert.equal(failures.length,0,JSON.stringify(failures.slice(0,2)))
  console.log('PASS',levels,'level states',units,'units',checks,'checks')
}
run().catch(e=>{console.error(e);process.exitCode=1})
