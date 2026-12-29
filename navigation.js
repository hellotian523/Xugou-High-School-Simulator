import {groundHeight,spots,outside,isLanding} from './campus.js'

// Scalar distance field for one active objective. The route and the player's
// collision checks share the scene's rectangles. The extra grid clearance
// allows a straight line between the centres of adjacent half-metre cells.
const stride=801,rows=1029,size=stride*rows
const offsets=[-stride,1,stride,-1,-stride+1,stride+1,stride-1,-stride-1]
const cell=(x,z)=>Math.round((x+184)*2)+stride*Math.round((z+278)*2)
const point=i=>({x:i%stride*.5-184,z:Math.floor(i/stride)*.5-278})
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
// Clip the shoulder camera's arm before its near plane can cross a wall.
export function cameraReach(solids,x,z,dx,dz){
  let t=1
  const ix=1/(dx||1e-9),iz=1/(dz||1e-9)
  for(const [a,b,c,d] of solids){
    const x0=(a-x-.207)*ix,x1=(c-x+.207)*ix
    const z0=(b-z-.207)*iz,z1=(d-z+.207)*iz
    const low=Math.max(0,Math.min(x0,x1),Math.min(z0,z1))
    const high=Math.min(t,Math.max(x0,x1),Math.max(z0,z1))
    if(low<=high)t=low
  }
  return t
}
// Indoor rectangles are immutable after construction. Release the index with its floor.
const indexes=new WeakMap()
export function indoorBlocked(rectangles,x,z){
  let grid=indexes.get(rectangles)
  if(!grid){
    grid=new Map()
    for(const r of rectangles){
      for(let i=Math.floor((r[0]-.3)/3);i<=Math.floor((r[2]+.3)/3);i++)
        for(let j=Math.floor((r[1]-.3)/3);j<=Math.floor((r[3]+.3)/3);j++){
          const k=i+j*1024
          if(!grid.has(k))grid.set(k,[])
          grid.get(k).push(r)
        }
    }
    indexes.set(rectangles,grid)
  }
  const near=grid.get(Math.floor(x/3)+Math.floor(z/3)*1024)
  if(near)for(const r of near)if(x>r[0]-.3&&x<r[2]+.3&&z>r[1]-.3&&z<r[3]+.3)return true
  return false
}
// Indoor aisles need finer spacing than the half-metre outdoor grid.
export function insidePath(room,from,goal,free,toLevel=0){
  if(room.teachingSteps)return teachingPath(room,from,goal,free,toLevel)
  // The fourth-floor east reading room has its own stair, separate from the dome.
  if(room.eastLink){
    const up=toLevel===3&&goal[0]>0,down=from.level===3&&from.x>0
    if(up&&down)return aislePath(room,from,goal,(x,z)=>free(x,z,3))
    if(up||down){
      const {a,b}=room.eastLink
      const east=(start,end)=>aislePath(room,start,end,(x,z)=>free(x,z,3))
      const first=up?insidePath(room,from,a,free,2):east(from,b)
      const last=up?east({x:b[0],z:b[1]},goal):insidePath(room,{x:a[0],z:a[1],level:2},goal,free,toLevel)
      if(!first||!last)return null
      return [...first,[...up?b:a,up?0:Math.PI,up?.05:-.197],...last]
    }
  }
  const fromEntry=!from.level&&(!room.link?.eastOnly||from.x>=0)
  const toEntry=!toLevel&&(!room.link?.eastOnly||goal[0]>=0)
  if(room.link&&(fromEntry||toEntry)){
    const {a,b}=room.link
    const ground=(start,end)=>aislePath(room,start,end,(x,z)=>free(x,z,0))
    if(fromEntry&&toEntry)return ground(from,goal)
    const up=fromEntry,entrance=up?a:b,exit=up?b:a
    const landing={x:exit[0],z:exit[1],level:up?1:0}
    const first=up?ground(from,a):insidePath(room,from,b,free,1)
    const last=up?insidePath(room,landing,goal,free,toLevel):ground(landing,goal)
    if(!first||!last)return null
    return [...first,[...exit,Math.atan2(exit[0]-entrance[0],entrance[1]-exit[1]),up?.05:-.197],...last]
  }
  if(!room.stairs?.turn)return aislePath(room,from,goal,free)
  const {turn,dir=1,mid=0}=room.stairs,landing=turn+.445*dir
  // Plan each gallery separately. Only the landing joins two height fields.
  const path=[]
  let level=from.level||0
  if(isLanding(room,from.x,from.z)&&Math.abs(from.z-mid)<.18){
    const side=from.z===mid?dir:Math.sign(from.z-mid)
    from={x:from.x,z:mid+.36*side}
    path.push([from.x,from.z,side>0?Math.PI:0,-.09])
  }
  const step=Math.sign(toLevel-level),side=dir*step
  for(;;){
    const end=level===toLevel?goal:[landing,mid+side*1.02]
    const leg=aislePath(room,from,end,(x,z)=>free(x,z,level)&&(!isLanding(room,x,z)||Math.abs(z-mid)>=.18))
    if(!leg)return null
    path.push(...leg)
    if(level===toLevel)return path
    from={x:landing,z:mid-side*1.02}
    path.push([from.x,from.z,side>0?0:Math.PI,-.12])
    level+=step
  }
}
function teachingPath(room,from,goal,free,toLevel){
  const stairs=room.teachingSteps,[main,east]=stairs,path=[]
  let level=from.level||0
  if(![level,toLevel].every(l=>Number.isInteger(l)&&l>=0&&l<=main.last)||!free(...goal,toLevel))return null
  const step=Math.sign(toLevel-level)
  // Keep a single-floor search on its own side of each half-storey landing.
  // A saved position can be exactly on the seam (which belongs to the west flight).
  const seam=(x,z)=>stairs.find(s=>z<s.start+.36&&Math.abs(x-s.x)<.18)
  const sidePoint=(x,s)=>s.x+(x<=s.x?-.36:.36)
  const start=seam(from.x,from.z),end=seam(...goal)
  if(start){
    const x=sidePoint(from.x,start)
    if(!free(x,from.z,level))return null
    path.push([x,from.z,Math.sign(x-from.x)*Math.PI/2,-.09])
    from={x,z:from.z}
  }
  function walk(target){
    const leg=aislePath(room,from,target,(x,z)=>!seam(x,z)&&free(x,z,level))
    if(!leg)return false
    path.push(...leg)
    return true
  }
  while(level!==toLevel){
    // Finish a flight already in progress, even if another stair serves the final floor.
    const active=stairs.find(s=>from.z<s.start+.36&&from.x>=s.west&&from.x<=s.east&&
      (from.x<=s.x)===(step>0))
    const cost=s=>Math.abs(from.x-s.x)+Math.abs(goal[0]-s.x)
    const s=active||(Math.max(level,toLevel)<=east.last&&cost(east)<cost(main)?east:main)
    const z=s.turn-.8,x=s.x+step*.82
    if(Math.max(level,level+step)>s.last||!walk([s.x-step*.82,z]))return null
    level+=step
    if(!free(x,z,level))return null
    path.push([x,z,step*Math.PI/2,-.12])
    from={x,z}
  }
  if(!walk(end?[sidePoint(goal[0],end),goal[1]]:goal))return null
  if(end)path.push([...goal,goal[0]<=end.x?Math.PI/2:-Math.PI/2,-.09])
  return path
}
function aislePath({bounds},from,[gx,gz],free){
  const [x0,z0,x1,z1]=bounds,step=.18
  const w=Math.ceil((x1-x0)/step)+3,n=w*(Math.ceil((z1-z0)/step)+3)
  const point=i=>[x0+(i%w-1)*step,z0+(Math.floor(i/w)-1)*step]
  const start=[from.x,from.z],end=[gx,gz]
  function clear([x,z],[u,v]){
    const count=Math.ceil(Math.hypot(u-x,v-z)*25)
    let px=x,pz=z
    for(let i=1;i<=count;i++){
      const nx=x+(u-x)*i/count,nz=z+(v-z)*i/count
      if(!free(nx,nz)||!free(nx,pz)||!free(px,nz))return false
      px=nx;pz=nz
    }
    return true
  }
  const route=[end]
  if(!clear(start,end)){
    const prev=new Int32Array(n).fill(-1),queue=[],steps=[1,-1,w,-w]
    const origin=1+Math.round((from.x-x0)/step)+w*(1+Math.round((from.z-z0)/step))
    for(const i of [origin,...steps.map(d=>origin+d)])if(clear(start,point(i))){
      queue.push(i);prev[i]=i
    }
    let last=-1
    for(let j=0;j<queue.length;j++){
      const i=queue[j],[x,z]=point(i)
      if(Math.hypot(x-gx,z-gz)<.32&&clear([x,z],end)){last=i;break}
      for(const d of steps){
        const k=i+d
        if(prev[k]!==-1)continue
        prev[k]=i
        if(free(...point(k)))queue.push(k)
      }
    }
    if(last<0)return null
    for(let i=last;;i=prev[i]){
      route.push(point(i))
      if(prev[i]===i)break
    }
  }
  const path=[]
  let pos=start
  while(route.length){
    const i=route.findIndex(p=>clear(pos,p))
    if(i<0)return null
    const [x,z]=route[i]
    path.push([x,z,Math.atan2(x-pos[0],pos[1]-z),-.075])
    pos=route[i];route.length=i
  }
  return path
}
export function navigatorFor(solids){
  const blocked=new Uint8Array(size)
  const next=new Int32Array(size),queue=new Int32Array(size)
  const cost=new Float32Array(size)
  let objective=null,lastIndex=-1,last=null
  function wall(x0,z0,x1,z1,r){
    const minX=Math.max(0,Math.ceil((x0-r+184)*2)),maxX=Math.min(stride-1,Math.floor((x1+r+184)*2))
    const minZ=Math.max(0,Math.ceil((z0-r+278)*2)),maxZ=Math.min(rows-1,Math.floor((z1+r+278)*2))
    if(maxX<minX)return
    for(let j=minZ;j<=maxZ;j++)blocked.fill(1,j*stride+minX,j*stride+maxX+1)
  }
  for(let j=0;j<rows;j++)for(let i=0;i<stride;i++)
    if(groundHeight(i/2-184,j/2-278)===null)blocked[j*stride+i]=1
  for(const s of solids)wall(...s,.645)
  for(const o of Object.values(spots))if(o.id)wall(o.x,o.z,o.x,o.z,.945)
  function find(origin,valid,max=6){
    const i=cell(origin.x,origin.z)
    for(let r=0;r<=max;r++){
      let best=-1,dist=Infinity
      for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){
        if(a!==r&&a!==-r&&b!==r&&b!==-r)continue
        const q=i+stride*b+a
        if(!valid(q))continue
        const d=distance(origin,point(q))
        if(d<dist){best=q;dist=d}
      }
      if(best>=0)return best
    }
    return -1
  }
  function rebuild(goal){
    next.fill(-1)
    const [x,z]=outside(goal,1.65)
    const target=find({x,z},i=>!blocked[i],4)
    objective=goal;lastIndex=-1;last=null
    if(target<0)return
    queue[0]=target;next[target]=target;cost[target]=0
    let n=1
    for(let j=0;j<n;j++){
      const a=queue[j]
      for(let k=0;k<8;k++){
        const q=a+offsets[k]
        if(blocked[q]||next[q]!==-1)continue
        if(k>=4&&(blocked[a+offsets[k-4]]||blocked[a+offsets[(k-3)%4]]))continue
        queue[n++]=q;next[q]=a
        cost[q]=cost[a]+(k<4?.5:Math.SQRT1_2)
      }
    }
  }
  function clear(from,to){
    const steps=Math.ceil(distance(from,to)*6)
    for(let j=1;j<=steps;j++){
      const t=j/steps
      if(blocked[cell(from.x+(to.x-from.x)*t,from.z+(to.z-from.z)*t)])return false
    }
    return true
  }
  return (from,goal)=>{
    if(goal!==objective)rebuild(goal)
    const index=cell(from.x,from.z)
    if(lastIndex===index&&last)return last
    const start=next[index]>=0?index:find(from,i=>next[i]>=0)
    if(start<0)return null
    let q=start
    // Look ahead to the first turn. Prefer clear straight runs over a zigzag
    // sequence of cell centres. End on the accessible side of the doorway.
    for(let j=0;j<100&&next[q]!==q;j++){
      const step=next[q]
      if(j>0&&!clear(from,point(step)))break
      q=step
    }
    const dest=point(q)
    lastIndex=index
    last={...dest,metres:distance(from,dest)+cost[q]+1.65,final:q===next[q]}
    return last
  }
}
