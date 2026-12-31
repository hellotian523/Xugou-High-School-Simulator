const assert=require('node:assert/strict')
const T=require('three')
const {makeWorld,rooms,spots,surfaces,outside,inRoom,groundHeight,constructRoom,worldPose,localPose,
       eastBays,eastClasses,eastDoorInsets,westBays,upperWest,
       floorAt,walkStep,nextLevel,roomName,insidePath,middlePassage,inMiddlePassage,approach}=require('./check-world.cjs')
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
function checkPassage(key,inside,env,free){
  const {x,width,end,ramp}=middlePassage,cz=rooms[key].site[2],outsideZ=end+ramp+.52
  // Both saved wing keys use one floor. Entering the middle from outside selects east.
  const clear=(k,u,v,l)=>k?!!rooms[k].teachingSteps&&free(u,v,l):
    groundHeight(u,v)!==null&&!blocked(u,v,env.solids)
  const height=p=>floorAt(p.room,p.x,p.z,p.level)
  const start=failures.length
  // A smooth walkStep can conceal a flat slab or an unsupported threshold.
  // Sample both ends closely enough to catch a shifted ramp's vertical face.
  const down=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,.7)
  function rampSupport(room,group,u,v,paths,length,dir){
    const offset=room?rooms[room].site[1]:0
    for(const dx of paths)for(const d of [.001,length/4,length/2,length*.75,length-.001]){
      const px=u+dx,pz=v+dir*d,y=floorAt(room,px,pz,0)
      down.ray.origin.set(px,.45-offset,pz)
      const hit=down.intersectObject(group)[0],surface=hit&&hit.point.y+offset
      check(Math.abs(surface-y)<.005,key,'threshold mesh height',px,pz,y,surface)
    }
  }
  function walk(label,wing,points){
    let p=localPose(null,{x:points[0][0],z:cz+points[0][1]})
    for(const [u,v] of points.slice(1)){
      const a=worldPose(p),dx=u-a.x,dz=cz+v-a.z,n=Math.ceil(Math.hypot(dx,dz)/.06)
      for(let j=1;j<=n;j++){
        const q=walkStep(p,dx/n,dz/n,clear),b=worldPose(q)
        if(Math.hypot(b.x-a.x-j*dx/n,b.z-a.z-j*dz/n)>1e-6||Math.abs(height(q)-height(p))>.042||
           q.level!==0||q.room&&q.room!==wing){
          check(false,key,label,'blocked or wrong floor',p,q)
          return
        }
        p=q
      }
      check(p.room===(Math.abs(v)<end?wing:null),key,label,'wrong room',u,v,p.room)
    }
  }
  const wing=spots[key],door=[wing.x,wing.z-cz+.82]
  const entry=rooms[key].door,span=entry.half-.03
  rampSupport(key,inside.root,entry.x,entry.z,[-span,0,span],.55,-1)
  if(key==='east'){
    env.middleFloor.updateMatrixWorld(true)
    env.middleCrossing.updateMatrixWorld(true)
    // The exterior view needs continuous tiles even when the indoor slab is clipped.
    for(const z of [-end+.001,3.73-.001,3.73+.001,end-.001]){
      down.ray.origin.set(x,.45,cz+z)
      const hit=down.intersectObject(env.middleFloor)[0]
      check(Math.abs(hit?.point.y-rooms[key].site[1]-.008)<.001,key,'middle tile seam',x,z,hit?.point.y)
    }
  }
  for(const side of [-1,1]){
    const middle=[x,side*outsideZ],path=[door,[wing.x,5.14],[x,5.14],middle]
    walk('wing to middle',key,path)
    walk('middle to wing','east',path.reverse())
    for(const u of [x,0]){
      if(key==='east')walk('through passage','east',[[u,side*outsideZ],[u,0],[u,-side*outsideZ]])
      for(let level=1;level<rooms[key].levels;level++){
        let p=localPose(key,{x:u,z:cz+side*5.24},level)
        check(free(p.x,p.z,level),key,'upper approach blocked',u,side,level)
        for(let i=0;i<48;i++)p=walkStep(p,0,side*.05,clear)
        check(p.room===key&&p.level===level&&side*p.z<end-.3,key,'open upper window',u,side,level)
      }
    }
    if(key!=='east')continue
    // The outer paths cross the 30 cm side slopes as well as the main incline.
    const core=width/2-.34,edge=width/2-.09
    rampSupport(null,env.middleFloor,x,cz+side*end,[-edge,-core,0,core,edge],ramp,side)
    for(const d of [-1,1]){
      const u=x+d*(width/2+.19)
      let p=localPose(null,{x:u,z:cz+side*outsideZ})
      check(clear(null,p.x,p.z,0),key,'jamb approach blocked',u,side)
      for(let i=0;i<56;i++)p=walkStep(p,0,-side*.05,clear)
      check(!p.room&&side*(p.z-cz)>end&&!inMiddlePassage(u,cz),key,'walked through jamb',u,side)
    }
    for(const u of [x,0]){
      const ray=new T.Raycaster(new T.Vector3(u,1.68,side*outsideZ),new T.Vector3(0,0,-side),0,outsideZ*2)
      check(!ray.intersectObject(inside.root).length,key,'blocked indoor passage',u,side)
      ray.ray.origin.z+=cz
      check(!ray.intersectObject(env.middleCrossing).length,key,'blocked outdoor passage',u,side)
    }
  }
  if(key==='east'){
    // Follow the actual world-space tour across both thresholds, including the x=0 stop at z=94.
    let transitions=0,room=null
    for(let i=1;i<approach.length;i++){
      const [a,b]=approach[i-1],[u,v]=approach[i],n=Math.ceil(Math.hypot(u-a,v-b)/.08)
      for(let j=1;j<=n;j++){
        const wx=a+(u-a)*j/n,wz=b+(v-b)*j/n
        if(Math.abs(wz-cz)>outsideZ)continue
        const k=inMiddlePassage(wx,wz)?'east':null,p=localPose(k,{x:wx,z:wz})
        if(k!==room)transitions++
        room=k
        check(wx===0&&!!k===(Math.abs(wz-cz)<=end)&&clear(k,p.x,p.z,0)&&
          Math.abs(height(p)-groundHeight(wx,wz))<.001,key,'tour lost the centre line',wx,wz,k)
      }
    }
    check(transitions===2&&!room,key,'tour must enter and exit once',transitions)
  }
  if(failures.length===start)console.log('PASS',key,'threshold surfaces, middle passage, both wing connections and upper barriers'+
    (key==='east'?', jambs, sightlines and x=0 tour':''))
}
function checkTeachingDoors(key,canStand){
  const [front,rear]=eastDoorInsets
  for(const [level,row] of eastClasses.entries()){
    for(const [ids,bays] of [[row,eastBays],[upperWest[level],westBays]])for(const [i,id] of ids.entries()){
      const [cx,width]=bays[i],east=cx+width/2-front
      const wing=(cx<0?'西翼':'东翼')+'一二三四'[level]+'层 · '
      // The projecting sign can intersect the eye before the wall blocks the player.
      check(!canStand(key,east+.687,4.16,level),key,'walked into class plate',id)
      for(const x of [cx-width/2+rear,east]){
        let p={room:key,x,z:5.14,level}
        for(const dir of [-1,1]){
          for(let step=0;step<58;step++)p=walkStep(p,0,dir*.05,canStand)
          const target=dir<0?2.24:5.14,label=roomName(key,p.x,p.z,p.level)
          check(p.room===key&&p.level===level&&Math.abs(p.z-target)<1e-6&&
            label===wing+(dir<0?id+' 班':'外廊'),key,'class doorway or label',id,x,dir,p.z,label)
        }
      }
    }
  }
}
function checkTeaching(key,inside,canStand){
  const {teachingSteps,site}=rooms[key],entry=spots[key],exit=spots[key==='east'?'school':'east']
  const gallery=5.14,route=[[entry.x,gallery,0]]
  for(const {x,turn,last} of teachingSteps){
    const climb=[]
    for(let l=0;l<last;l++)climb.push([x-.82,gallery,l],[x-.82,turn-.8,l],[x+.82,turn-.8,l+1],[x+.82,gallery,l+1])
    route.push(...climb,...climb.slice(0,-1).reverse())
  }
  route.push([exit.x,gallery,0],[exit.x,exit.z-site[2]+.82,0,null])
  let p={room:null,x:entry.x,z:entry.z+.82,level:0,yaw:0,pitch:0}
  for(const [x,z,level,room=key] of route){
    const start=worldPose(p),dx=x-start.x,dz=z+site[2]-start.z,n=Math.ceil(Math.hypot(dx,dz)/.075)
    for(let i=0;i<n;i++){
      const q=walkStep(p,dx/n,dz/n,canStand),before=worldPose(p),after=worldPose(q)
      const dy=floorAt(q.room,q.x,q.z,q.level)-floorAt(p.room,p.x,p.z,p.level)
      if(Math.hypot(after.x-before.x-dx/n,after.z-before.z-dz/n)>1e-6||Math.abs(dy)>.042){
        check(false,key,'blocked teaching route or height jump',p.x,p.z,p.level,x,z,dy)
        return
      }
      p=q
    }
    check(p.level===level&&p.room===room,key,'wrong wing exit or landing',x,z,level)
  }
  // Both entry keys build the same geometry. Probe every tread once.
  if(key!=='school')return
  checkTeachingDoors(key,canStand)
  const down=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,.32)
  const up=new T.Raycaster(new T.Vector3(),new T.Vector3(0,1,0),0,2.24)
  function support(x,z,y,level){
    down.ray.origin.set(x,y+.25,z)
    up.ray.origin.set(x,y+.01,z)
    const hit=down.intersectObject(inside.root)[0]
    check(Math.abs(hit?.point.y-y)<.005&&!up.intersectObject(inside.root).length,key,'stair mesh or clearance',x,z,y)
    check(Math.abs(floorAt(key,x,z,level)-site[1]-y)<.08,key,'feet too far from tread',x,z,y)
  }
  for(const {x,start,turn,east,last,count} of teachingSteps){
    for(let l=0;l<last;l++){
      for(let i=0;i<count;i++){
        const z=start+(turn-start)*(i+.5)/count
        support(x-.82,z,l*3.72+(i+1)*.155,l)
        support(x+.82,z,(l+1)*3.72-i*.155,l+1)
      }
      for(const dx of [-.82,0,.82])support(x+dx,turn-.8,(l+.5)*3.72,l+Number(dx>0))
    }
    // Sample each bin on the main stair, and the solid wall on the east stair.
    const bottom=last===3?[.5,1.5,2.5].map(i=>[i*(east-.16-x)/3,.76]):[[.82,.76]]
    for(const [dx,y] of [...bottom,[-.82,last*3.72+1.04]]){
      const ray=new T.Raycaster(new T.Vector3(x+dx,y,start+.44),new T.Vector3(0,0,-1),0,.72)
      check(ray.intersectObject(inside.root).length,key,'missing bottom closure or top guard',x,dx)
    }
  }
}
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
  const entryY=floorAt(key,x,z,0)
  const h=entryY-(room.site?.[1]||0)+1.57
  const ray=new T.Raycaster(new T.Vector3(x-Math.sin(yaw)*.47,h,z+Math.cos(yaw)*.47),
                            new T.Vector3(Math.sin(yaw),0,-Math.cos(yaw)),0,room.door.depth+.63)
  inside.root.updateMatrixWorld(true)
  const hit=ray.intersectObject(inside.root)[0]
  check(!hit,key,'closed indoor entrance',hit?.point.toArray(),hit?.object.material?.name)
  if(room.teachingSteps){
    checkTeaching(key,inside,canStand)
    checkPassage(key,inside,env,free)
  }
  for(const group of env.buildings[room.parentKey||key].groups){
    if(group===env.glazing[key])continue
    group.updateMatrixWorld(true)
    if(group===env.shells[key]){
      const down=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,1.38)
      for(const dx of [-.68,0,.68])for(const gap of [1.47,2.84,3.91,5.02]){
        down.ray.origin.set(o.x+Math.sin(a)*gap+Math.cos(a)*dx,1.6,o.z-Math.cos(a)*gap+Math.sin(a)*dx)
        const base=down.intersectObject(group)[0]
        check(!base,key,'exterior plinth through lobby floor',base?.point.toArray())
      }
    }
    const ray=new T.Raycaster(new T.Vector3(o.x-Math.sin(a)*.56,entryY+1.69,o.z+Math.cos(a)*.56),
      new T.Vector3(Math.sin(a),0,-Math.cos(a)),0,1.68)
    for(const dx of [-.69,0,.69]){
      ray.ray.origin.set(o.x-Math.sin(a)*.56+Math.cos(a)*dx,entryY+1.69,o.z+Math.cos(a)*.56+Math.sin(a)*dx)
      const outside=ray.intersectObject(group)[0]
      check(!outside,key,'closed outer entrance',outside?.point.toArray(),outside?.object.material?.name)
    }
  }
  for(const entry of room.entrances||[]){
    const {x,z}=worldPose({...entry,room:key}),l=entry.level||0
    const dx=entry.face,dz=entry.north?-1:dx?0:1
    const y=floorAt(key,entry.x-dx,entry.z-dz,l)
    for(const offset of [-.36,0,.36]){
      const ox=dx*1.08-dz*offset,oz=dz*1.08+dx*offset
      let s={room:null,x:x+ox,z:z+oz,yaw:Math.atan2(-dx,dz),pitch:0,level:0}
      for(const dir of [1,-1]){
        for(let i=0;i<57;i++){
          const before=worldPose(s),h=floorAt(s.room,s.x,s.z,s.level)
          s=walkStep(s,-.042*dir*dx,-.042*dir*dz,canStand)
          const after=worldPose(s)
          if(Math.hypot(after.x-before.x+.042*dir*dx,after.z-before.z+.042*dir*dz)>.0001||Math.abs(floorAt(s.room,s.x,s.z,s.level)-h)>.042){
            check(false,key,'secondary door blocked or jump',entry.x,entry.z,dir,offset,before.x,before.z)
            break
          }
        }
        check(s.room===(dir===1?key:null)&&s.level===(dir===1?l:0),key,'secondary threshold',dir,entry.z,offset)
      }
      const ray=new T.Raycaster(new T.Vector3(x+ox,y+1.625,z+oz),new T.Vector3(-dx,0,-dz),0,2.288)
      for(const group of env.buildings[key].groups)if(group!==env.shells[key])
        check(!ray.intersectObject(group).length,key,'secondary door covered',entry.z,offset)
      ray.ray.origin.set(entry.x+ox,y+1.625-room.site[1],entry.z+oz)
      check(!ray.intersectObject(inside.root).length,key,'inside secondary door covered',entry.z,offset)
    }
  }
  if(key==='roundHouse'){
    const groups=env.buildings.stand.groups
    const [cx,,cz]=room.site
    for(const side of [-1,1]){
      const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,0,side),0,1.7)
      for(const u of side<0?[-5.12,-2.56,0,2.56,5.12]:[2.56]){
        for(const [dx,dy,glass] of [[.16,0,true],[-.16,.11,true],[0,0,false],[0,.43,false],[.76,0,false]]){
          ray.ray.origin.set(cx+u+dx,1.65+dy,cz+2.42*side)
          const hits=ray.intersectObjects(groups)
          check(hits.length>0&&hits.every(h=>h.object.material.transparent===glass),key,'window aperture and frame',side,u,dx,dy)
        }
      }
    }
    for(let t=-6;t<6;t+=.25)check(free(t,0,0),key,'open room',t)
    check(env.trees.some(([x,z,h])=>x< -120&&x> -160&&z< -80&&z> -86&&h<6),key,'low trees beyond south fence')
    check(env.hedges.some(([x,z])=>Math.abs(x-cx)<6&&z>cz+3.2&&z<cz+4.6),key,'hedge below south window')
  }
  if(key==='arts'){
    const step=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,.12)
    for(let i=0;i<10;i++){
      step.ray.origin.set(-18.24+.32*i,(i+1)*.16+.074,.36)
      const faces=step.intersectObject(inside.root)
      check(faces.length>0&&Math.abs(faces[0].distance-.074)<.001&&
        faces.slice(1).every(hit=>hit.distance>.1),key,'overlapping stair faces',i)
    }
  }
  if(key==='pool'||key==='gym'){
    const [cx,,cz]=room.site,main=key==='gym'
    const groups=env.buildings[key].groups.filter(g=>g!==env.shells[key])
    const roof=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,18)
    const height=(fraction,along=0)=>{
      // The main arch faces the track. The pool spans the lanes on the other axis.
      roof.ray.origin.set(cx+(main?-6.5+fraction*20.795:1.4+along),22,cz+(main?-7.335+along:fraction*19.97))
      return roof.intersectObjects(groups)[0]?.point.y
    }
    const crown=height(0)
    for(const side of [-1,1]){
      const halfRise=crown-height(side*.45),rise=crown-height(side*.9)
      check(rise>1&&halfRise/rise>.18&&halfRise/rise<.32,key,'curved roof profile',side,crown,halfRise,rise)
      for(const t of [-.62,0,.62])
        check(Math.abs(height(t,side*9)-height(t))<.12,key,'roof ridge direction',side,t)
    }
  }
  if(key==='jinhe'){
    const [cx,base,cz]=room.site,group=env.buildings.jinhe.groups[0]
    const down=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,1.25)
    for(const east of [false,true])for(const offset of [-.5,0,.5]){
      for(let i=0;i<=4;i++){
        const x=east?-95.16-.32*(i-.5):cx+offset,z=east?cz+offset:94.74-.34*(i-.5)
        down.ray.origin.set(x,1.05,z)
        const h=down.intersectObject(group)[0]?.point.y??0
        check(Math.abs(h-i*.135)<.002&&Math.abs(h-groundHeight(x,z))<.01,key,'tread height',east,offset,i,h)
      }
    }
    check(base===.54,key,'raised landing')
    for(const d of [-1,1])for(const z of [12.38,14.46,16.54,18.62]){
      const look=new T.Raycaster(new T.Vector3(0,1.56,z),new T.Vector3(d,0,0),0,2.2)
      const panel=look.intersectObject(inside.root)[0]
      check(panel&&panel.distance>1.43&&panel.distance<1.9,key,'south hall side panels',d,z)
      check(free(.91*d,z,0)&&!free(1.68*d,z,0)&&free(3.18*d,z,0),key,'passages on both sides',d,z)
    }
  }
  if(key==='gym'){
    const groups=env.buildings.gym.groups.filter(g=>g!==env.shells.gym)
    const [cx,,cz]=room.site
    for(const side of [-1,1]){
      const pane=new T.Raycaster(new T.Vector3(),new T.Vector3(0,0,side),0,1.46)
      const glassAt=(x,y)=>{
        pane.ray.origin.set(cx+x,y,cz-7.335+17.7*side)
        return pane.intersectObjects(groups)[0]?.object.material.transparent
      }
      for(let i=0;i<12;i++){
        const x=-6.5+(i-5.5)*3.3
        for(const y of side<0?[6.88,8.93]:[9.47,11.25]){
          check(glassAt(x+.31,y),key,'clerestory pane',side,i,y)
          check(glassAt(x+1.65,y)===false,key,'pier between window bays',side,i,y)
          if(side<0){
            pane.ray.origin.set(x+.31,y-room.site[1],-24.94)
            check(!pane.intersectObject(inside.root).length,key,'clerestory blocked inside',i,y)
          }
        }
        check(glassAt(x+.31,side<0?7.905:10.36)===false,key,'two rows of windows',side,i)
        if(side<0)check(glassAt(x+.31,11.25)===false,key,'solid wall above north windows',i)
      }
      if(side<0)for(let i=0;i<4;i++){
        const x=15.57+1.53*i
        check(glassAt(x+.23,1.59),key,'north office window',i)
        check(glassAt(x+.765,1.59)===false,key,'north office pier',i)
      }
    }
    const arches=new T.Raycaster(new T.Vector3(),new T.Vector3(0,1,0),0,1.7)
    const columns=inside.solids.filter(([a,b,c,d])=>Math.abs((b+d)/2-11.237)<.01&&c-a<.55)
    check(columns.length>=10,key,'badminton frame count',columns.length)
    for(const [a,,c] of columns){
      const x=(a+c)/2
      if(x< -26.7||x>34.7)continue
      for(const z of [12.12,17.82,23.52]){
        const chord=8.977+1.573*(1-((z-17.82)/7.0615)**2)-.887
        arches.ray.origin.set(cx+x,chord-.36,cz+z)
        const hit=arches.intersectObjects(groups)[0]
        check(Math.abs(hit?.point.y-chord)<.095,key,'arch above column',x,z,hit?.point.y)
      }
      for(const side of [-1,1]){
        const post=new T.Raycaster(new T.Vector3(x,6.2,17.82),new T.Vector3(0,0,side),0,6.57)
        check(Math.abs(post.intersectObject(inside.root)[0]?.distance-(side<0?6.435:4.224))<.035,key,'paired badminton supports',x,side)
      }
      const foot=new T.Raycaster(new T.Vector3(x,.315,21.42),new T.Vector3(0,0,1),0,1.42)
      const base=foot.intersectObject(inside.root)[0]
      check(base?.point.z<22&&base.object.material.color.getHex()===0x506669,key,'visible south column foot',x)
    }
    const window=new T.Raycaster(new T.Vector3(),new T.Vector3(0,0,1),0,.96)
    for(const x of [-12.26,-.17,12.63,20.64])for(const y of [5.6,6.59,7.36]){
      window.ray.origin.set(cx+x,y,cz+24.1)
      const panel=window.intersectObjects(groups)[0]
      check(panel?.object.material.transparent===(y!==6.59),key,'two rows above the stand',x,y)
    }
    const across=new T.Raycaster(new T.Vector3(),new T.Vector3(0,0,-1),0,1.2)
    for(const [x,z,half,west] of [[-27,-20.97,.6,true],[14,0,1.42,true],[22,-4.92,.5,true],[20.45,1.9,.55],
      [23.39,-13.35,.5],[32.89,-13.35,.59],[9,10.95,1.6],[27,10.95,1.56]]){
      across.ray.direction.set(west?-1:0,0,west?0:-1)
      for(const dx of [-half,-half*.7,-.45,0,.45,half*.7,half]){
        for(const dz of [-.36,0,.36])
          check(free(x+(west?dz:dx),z+(west?dx:dz),0),key,'blocked internal doorway',x,z,dx,dz)
        for(const height of [.13,.64,1.19,1.29,1.68,2.04]){
          across.ray.origin.set(x+(west?.6:dx),height,z+(west?dx:.6))
          check(!across.intersectObject(inside.root).length,key,'mesh across internal doorway',...across.ray.origin.toArray())
          across.ray.origin.add(new T.Vector3(...room.site))
          check(!across.intersectObjects(groups).length,key,'shell across internal doorway',x+dx,z,height)
        }
      }
    }
    const down=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,.42)
    const up=new T.Raycaster(new T.Vector3(),new T.Vector3(0,1,0),0,1.82)
    const sight=new T.Raycaster(new T.Vector3(),new T.Vector3(0,0,-1),0,8.6)
    for(const x of [24.7,26.87,28.5]){
      for(const y of [.15,1.57,2.72]){
        sight.ray.origin.set(x,y,4.3)
        check(!sight.intersectObject(inside.root).length,key,'open foyer',x,y)
      }
      for(let k=-17;k<=17;k++)check(free(x,k*.25,0),key,'lateral foyer path',x,k*.25)
    }
    for(const z of [3.35,5.51,7.67])for(const offset of [-.8,0,.8]){
      down.ray.origin.set(22.91,offset?.62:.94,z+offset)
      const y=down.intersectObject(inside.root)[0]?.point.y
      check(Math.abs(y-(offset?.46:.76))<.035&&!free(22.91,z+offset,0),key,'hall stool/table',z,offset,y)
    }
    for(let i=-6;i<=6;i++)for(let k=0;k<=6;k++)
      check(free(27+i*.25,10.95-k*.25,0),key,'badminton entry clear',i,k)
    check(!free(13.76,-4.52,0)&&free(13.26,-4.52,0),key,'east wall pier beside the opening')
    const net=new T.Raycaster(new T.Vector3(),new T.Vector3(0,0,1),0,1.2)
    for(const x of [-21.32,-16.18,-11.04,-5.90,-.76,4.38,13.55,18.69,23.83,28.97]){
      for(const dx of [-1.74,0,1.74]){
        net.ray.origin.set(x+dx,1.21,16.7)
        const hit=net.intersectObject(inside.root)[0]
        check(hit?.object.material.transparent&&Math.abs(hit.point.z-17.32)<.02,key,'east-west net',x,dx)
        check(!free(x+dx,17.32,0)&&free(x+dx,16.4,0)&&free(x+dx,18.24,0),key,'net footprint',x,dx)
      }
      for(const d of [-1,1])check(!free(x+2.08*d,17.32,0),key,'net post',x,d)
    }
    for(let i=0;i<=216;i++)for(const z of [12.27,21.4])
      check(free(-21+i*.25,z,0),key,'badminton sideline path',i,z)
    for(let i=0;i<=40;i++)check(free(9,11+i*.25,0),key,'cross aisle from main court',i)
    for(const [x,z,h] of [[-24.23,18.76,.55],[-24.77,16.07,1.01],[-24.25,20.97,2.65],[-25.38,21.64,.3]]){
      down.ray.origin.set(x,h+.2,z)
      const hit=down.intersectObject(inside.root)[0]
      check(Math.abs(hit?.point.y-h)<.06&&!free(x,z,0),key,'west equipment profile',x,z,h,hit?.point.y)
    }
    const rung=new T.Raycaster(new T.Vector3(),new T.Vector3(-1,0,0),0,.84)
    for(const y of [1.24,2.84,4.44,6.04,7]){
      rung.ray.origin.set(-26.15,y,18.33)
      check(rung.intersectObject(inside.root)[0]?.point.x> -26.73,key,'wall rung',y)
    }
    const glassClear=new T.Raycaster(new T.Vector3(-26.63,7.28,18.33),new T.Vector3(0,1,0),0,.94)
    check(!glassClear.intersectObject(inside.root).length,key,'west ladder must end below glazing')
    for(const d of [-1,1]){
      const upright=new T.Raycaster(new T.Vector3(33.78,2,17.84+4.03*d),new T.Vector3(1,0,0),0,1.11)
      check(upright.intersectObject(inside.root).length&&!free(34.33,17.84+4.03*d,0),key,'exit post',d)
    }
    for(const dz of [-1,-.58,0,.58,1])for(const y of [.18,1.19,1.68,2.3]){
      const clear=new T.Raycaster(new T.Vector3(34.09,y,17.84+dz),new T.Vector3(1,0,0),0,1.6)
      check(!clear.intersectObject(inside.root).length,key,'badminton east door',dz,y)
      clear.ray.origin.add(new T.Vector3(...room.site))
      check(!clear.intersectObjects(groups).length,key,'badminton outer door',dz,y)
    }
    for(let j=0;j<=30;j++)check(free(-14-j*.25,18.92,0),key,'west equipment approach',j)
    for(let j=0;j<=32;j++)check(free(-23.36,18.02+j*.107,0),key,'clear of western court',j)
    for(const x of [24.83,29.17]){
      const jamb=new T.Raycaster(new T.Vector3(x,1.6,10.36),new T.Vector3(0,0,1),0,1)
      const inner=jamb.intersectObject(inside.root)[0]
      jamb.ray.origin.add(new T.Vector3(...room.site))
      const outer=jamb.intersectObjects(groups)[0]
      check(inner&&outer&&outer.distance>inner.distance+.01,key,'hall finish covers shell',x,inner?.distance,outer?.distance)
    }
    for(const z of [-11.955,-7.335,-4.865,-1.285])
      check(!free(-26.1,z,0),key,'west equipment footprint',z)
    check(!free(-23.8,-24.99,0),key,'board beside the west ladder')
    for(let i=0;i<=68;i++)check(free(-24.64,-24.2+i*.5,0),key,'west sideline passage',i)
    for(const [z,h] of [[-11.955,.48],[-7.335,1.02],[-4.865,.9]]){
      down.ray.origin.set(-26.1,h+.18,z)
      const bar=down.intersectObject(inside.root)[0]
      check(Math.abs(bar?.point.y-h)<.05,key,'west barbell rail',z,bar?.point.y)
    }
    for(const y of [.62,4,5.78]){
      across.ray.origin.set(-25.97,y,-24.43)
      const upright=across.intersectObject(inside.root)[0]
      check(upright?.point.z> -25.32,key,'corner ladder',y,upright?.point.z)
    }
    for(const y of [6.16,7.6,8.28]){
      across.ray.origin.set(-25.97,y,-24.43)
      check(!across.intersectObject(inside.root).length,key,'ladder must stop below the north window',y)
    }
    for(const d of [-1,1])for(const dx of [-.65,0,.65])for(let j=0;j<=144;j++){
      const x=-90.71+dx,z=room.site[2]+d*(2.86+.05*j),y=groundHeight(x,z)
      down.ray.origin.set(x,y+.219,z);up.ray.origin.copy(down.ray.origin)
      check(canStand(null,x,z,0)&&Math.abs((down.intersectObjects(groups)[0]?.point.y??0)-y)<.204&&
        !up.intersectObjects(groups).length,key,'exterior tread and headroom',x,z)
    }
    for(const [x,z] of [[0,0],[-17,4],[-21,-17],[14,16]]){
      up.ray.origin.set(x,.22,z);up.far=7.36
      check(!up.intersectObject(inside.root).length,key,'ceiling too low',x,z)
    }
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
  for(const {x,start,turn,west,east,last,count} of room.teachingSteps||[]){
    for(let l=0;l<last;l++)for(const side of [-1,1]){
      const floor=l+Number(side>0)
      for(const u of [x+side*.55,x+side*.82,side<0?west+.65:east-.65]){
        for(let j=0;j<=count;j++){
          const z=start+(turn-start)*j/count
          check(mask[index(u,z,floor)]===2,key,'unreachable flight',u,z,floor)
        }
        check(mask[index(u,turn-.8,floor)]===2,key,'unreachable half landing',u,floor)
      }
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
    if(room.plan?.id){
      const {left,right,back,front,offset}=room.plan,w=right-left
      const [x,y,z]=room.site,roof=y+room.height*room.levels
      const down=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,4)
      const top=(u,v)=>{
        down.ray.origin.set(x+offset+u*w,roof+4,z+(back+front)/2+v)
        return down.intersectObjects(env.buildings[key].groups)[0]?.point.y-roof
      }
      check(top(-.30,0)>1.3,key,'missing west roof room')
      for(const dx of [-.43,0,.41])check(top(dx,0)<.35,key,'roof aisle obstructed',dx)
      for(const dz of [-1.79,1.79]){
        for(const dx of [-.11,.19])check(top(dx,dz)>.42&&top(dx,dz)<1.25,key,'missing roof row',dx,dz)
        check(top(.42,dz)<.35,key,'panel over east margin',dz)
      }
    }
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
      check(Math.abs(floorAt(key,29,-6,l)-(.54+3.72*l))<.001,key,'false stair slope',l)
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
