const path=require('node:path')
const assert=require('node:assert/strict')
const esbuild=require('esbuild')

// Assemble the actual scene offline, using a no-op drawing surface for materials.
// Nothing from this test entry point is included in the game.
const output=esbuild.buildSync({
  stdin:{contents:"export {makeWorld} from './architecture.js';export {surfaces,loadParts} from './model.js';export {constructRoom} from './interiors.js';export {walker,population} from './people.js';export {landscape} from './landscape.js';export * from './campus.js';export * from './navigation.js';export {sections} from './sections.js'",resolveDir:__dirname},
  platform:'node',nodePaths:(process.env.NODE_PATH||'').split(path.delimiter).filter(Boolean),external:['three'],
  format:'cjs',bundle:true,write:false,loader:{'.jpg':'empty','.hdr':'empty','.png':'empty','.glb':'binary'}
})
const image={data:new Uint8ClampedArray(1536*256*4)}
const dummy=new Proxy({},{get:(_,key)=>key==='getImageData'||key==='createImageData'?()=>image:()=>dummy})
const exportsForTest={exports:{}}
new Function('require','module','document',output.outputFiles[0].text)(require,exportsForTest,{createElement:()=>({getContext:()=>dummy})})
const {makeWorld,surfaces,places,spots,zone,groundHeight,anchors,lane,approach,plaza}=exportsForTest.exports
const T=require('three')
const {navigatorFor,cameraReach,insidePath,nextLevel,jinheHeight,roomName}=exportsForTest.exports
const {field,constructRoom,rooms,artsRise,libraryFloors,teachingStage,westBays}=exportsForTest.exports

// Derive clear spans independently from the original 15-bay facades. The west
// side has gallery posts, not the alternating wide piers on the east side.
function checkTeachingWindows(root){
  const faults=[],ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,0,-1),0,.58)
  const bounds=new T.Box3().setFromObject(root)
  assert(bounds.min.x>=-64.57&&bounds.max.x<=64.57,'middle wing beyond end walls '+[bounds.min.x,bounds.max.x])
  const meshes=root.getObjectsByProperty('isMesh',true).filter(o=>!o.isInstancedMesh&&!o.userData.mobile)
  const spans=[[-27.37,-16.11],[-16.11,-4.85],[7.34,16.11],[16.11,27.37],[27.37,38.63],[38.63,49.89],[49.89,61.15]]
  function openings(a,b){
    const side=a<0?-1:1,gaps=[]
    const piers=Array.from({length:16},(_,i)=>{
      const x=side*34.774+(i-7.5)*59.59/15
      const half=side<0?.228:i%3?.492:.68
      return [x-half,x+half]
    })
    for(let i=0;i<15;i++){
      const left=Math.max(a+.15,piers[i][1]+.03),right=Math.min(b-.15,piers[i+1][0]-.03)
      if(right>left)gaps.push([left,right])
    }
    return gaps.sort(([l,r],[u,v])=>(v-u)-(r-l)).slice(0,3).sort(([l],[r])=>l-r)
  }
  function probe(x,y,z,south=false){
    ray.ray.origin.set(x,y,z)
    ray.ray.direction.z=south?1:-1
    return ray.intersectObjects(meshes,false)[0]
  }
  function glass(label,x,y,z,left,right,low,high,depth=-6.673){
    const hit=probe(x,y,z,depth>0)
    if(!hit?.object.material.transparent||Math.abs(hit.point.z-depth)>.002){
      faults.push([label,'no glass',x,y,hit?.point.z])
      return
    }
    // A merged material can contain many panes. Only use the triangle we hit.
    const {object,face}=hit,pos=object.geometry.attributes.position
    const box=new T.Box3()
    for(const i of [face.a,face.b,face.c])
      box.expandByPoint(new T.Vector3().fromBufferAttribute(pos,i).applyMatrix4(object.matrixWorld))
    if(Math.abs(box.min.x-left)>.002||Math.abs(box.max.x-right)>.002||
       Math.abs(box.min.y-low)>.002||Math.abs(box.max.y-high)>.002)
      faults.push([label,'bounds',x,y,box.min.toArray(),box.max.toArray()])
    return object.material.opacity
  }
  function wall(x,y,z=-6.405,south=false){
    const hit=probe(x,y,z,south)
    if(!hit||hit.object.material.transparent)faults.push(['wall gap',x,y,z])
  }
  let count=0
  for(let l=0;l<4;l++){
    const base=l*3.72
    for(const [a,b] of spans){
      if(a<0&&l<2)continue
      const review=!l&&a===38.63,gaps=openings(a,b)
      assert.equal(gaps.length,3)
      for(const [left,right] of gaps){
        count++
        // Start behind the curtains and aim above the centre handle. Sample
        // all three lights of 2421 above and below the frosting bar.
        for(const t of review?[1/6,.5,5/6]:[.5]){
          const x=left+(right-left)*t
          const clear=glass('north',x,base+2.013,-6.53,left,right,base+(review?1.303:.896),base+2.939)
          if(clear>.24)faults.push(['north opacity',x,l])
          if(review&&glass('2421 frost',x,1.167,-6.53,left,right,.896,1.303)<.65)faults.push(['2421 frost',x])
        }
        for(const x of [left-.067,right+.067])wall(x,base+1.818,-6.53)
      }
    }
    for(const x of [7.17,7.22])wall(x,base+1.81)
    if(l>=2)for(const x of [61.62,62.8,64.12])wall(x,base+1.81)
    if(l)for(const cx of [-23,23]){
      const pitch=5.89/3
      for(const i of [-1,0,1]){
        const x=cx+i*pitch
        glass('south lobby',x,base+1.73,7.47,x-pitch*.42,x+pitch*.42,base+1.017,base+3.083,7.816)
      }
      for(const d of [-1,1])wall(cx+d*3.26,base+1.73,7.47,true)
    }
  }
  for(const [low,high] of [[2.16,4.52],[5.88,7.17]]){
    const y=low+.32
    for(const x of [61.81,63.51])glass('east stair',x,y,-6.405,61.51,63.85,low,high,-6.564)
    for(const x of [61.42,63.98])wall(x,y)
  }
  assert.equal(count,72)
  assert.equal(faults.length,0,'teaching windows '+JSON.stringify(faults.slice(0,5)))
  console.log('PASS 72 north openings, 2421 nine frosted and nine clear panes, 18 lobby panes, two stair windows and closed returns')
}

async function checkTeachingFitoutOnly(){
  const materials=surfaces(new Proxy({},{get:()=>new T.Texture()}))
  await exportsForTest.exports.loadParts(materials)
  const {root,seated}=constructRoom(new T.Group(),'east',materials)
  assert.equal(seated.length,12)
  assert(seated.every(([x,z])=>roomName('east',x,z,0).endsWith('2421 班')))
  for(const name of ['EastDesks','UpperDesks','WestDesks']){
    const set=root.getObjectByName(name)
    for(const part of ['Chair','Desk']){
      const meshes=set?.children.filter(o=>o.name===part)||[]
      assert.equal(meshes.length,0,name+' '+part+' is unverified fitout')
    }
  }
  console.log('PASS only documented 2421 classroom contains desks and chairs')
}

async function check(){
  if(process.argv.includes('--teaching-fitout-only'))return checkTeachingFitoutOnly()
  const group=new T.Group()
  const tex=new Proxy({},{get:()=>new T.Texture()})
  const materials=surfaces(tex)
  const env=await makeWorld(group,materials,async()=>{},false)
  const sashes=group.getObjectsByProperty('name','Sash').filter(o=>o.isInstancedMesh)
  assert(sashes.length>0)
  const originalCounts=sashes.map(o=>o.count)
  for(const [part,height] of [['Drape',7.91],['WindowDrape',2.38]]){
    const box=new T.Box3()
    for(const [geometry] of materials.parts.get(part)){
      geometry.computeBoundingBox()
      box.union(geometry.boundingBox)
    }
    assert(Math.abs(box.max.y-box.min.y-height)<.03,part+' height')
  }
  const enamel=materials.parts.get('Glyph'+'徐'.codePointAt(0))[0][1].color
  assert(enamel.r>4*Math.max(enamel.g,enamel.b),'enamel must export red')
  let triangles=0,meshes=0
  group.traverse(object=>{
    if(!object.isMesh)return
    const g=object.geometry
    meshes++
    triangles+=(g.index||g.attributes.position).count/3*(object.isInstancedMesh?object.count:1)
    g.computeBoundingBox()
    assert(g.boundingBox.min.toArray().every(Number.isFinite),'invalid mesh')
  })
  console.log({meshes,triangles,trees:env.trees.length,shrubs:env.hedges.length,solids:env.solids.length})
  const grove=new T.Group()
  const update=exportsForTest.exports.landscape({root:grove,m:materials,shade(){}},env,false)
  function treePass(air){
    update(26,190,air)
    assert.deepEqual(sashes.map(o=>o.visible?o.count:0),originalCounts,'changing distance must keep every sash')
    let trees=0,faces=0
    for(const mesh of grove.children){
      if(mesh.material===materials.bark)trees+=mesh.count
      const geometry=mesh.geometry
      geometry.computeBoundingSphere()
      assert(Number.isFinite(geometry.boundingSphere.radius))
      faces+=geometry.index.count/3*mesh.count
    }
    assert.equal(trees,env.trees.length,'one trunk per tree across detail levels')
    return faces
  }
  const near=treePass(false),far=treePass(true)
  assert(far<near&&treePass(false)===near,'reversible foliage detail')
  console.log('vegetation triangles at the gate / aerial',near,far)
  const demo=exportsForTest.exports.sections(env)
  // Gate and both rooms share one structure in the sandbox.
  const sites=new Set(Object.values(rooms).filter(r=>r.parentKey!=='stand').map(r=>r.parentKey||r.key))
  assert.deepEqual(demo.sites.map(s=>s.key).sort(),[...sites].sort())
  assert(demo.sites.some(site=>site.key==='entrance'))
  assert.equal(demo.parts.length,demo.byId.size)
  assert.equal(demo.parts.length,134)
  assert(Math.abs(demo.byId.get('office-4').x)<.05,'office centre retains its saved index')
  assert.equal(demo.byId.get('arts-1').site.parts.length,3,'preserve three theatre sections')
  demo.reset(['clinic-4','northWing3-0','southWing0-1','southWing1-2','missing-9'])
  assert.deepEqual([...demo.broken],['clinic-4','store-0','hospital-1','staff-2'])
  demo.reset()
  for(const part of demo.parts){
    const ray=new T.Raycaster(new T.Vector3(part.x,80,part.z),new T.Vector3(0,-1,0))
    assert.equal(demo.pick(ray)?.id,part.id,'selectable roof '+part.id)
    assert(demo.viewpoint(part),'visible on foot '+part.id)
  }
  const probe=demo.byId.get('school-2')
  assert(!demo.available(probe.x,probe.z))
  for(const part of demo.parts){
    assert(demo.hit(part)&&!demo.hit(part))
    assert(part.group.children.length,'renderable '+part.id)
    for(const o of part.group.children){
      const g=o.geometry
      for(const i of g.index.array){
        const x=g.attributes.position.getX(i)
        assert((part.i===0||x>=part.lo-.001)&&(part.i===part.site.parts.length-1||x<=part.hi+.001))
      }
    }
  }
  assert(demo.available(probe.x,probe.z))
  demo.reset([probe.id,'unknown'])
  assert(demo.available(probe.x,probe.z)&&demo.broken.size===1)
  demo.reset()
  assert(!demo.available(probe.x,probe.z))
  console.log('tested sections',demo.parts.length,'sites',demo.sites.length)
  demo.dispose()
  const problems=[]
  const wall=[[-.5,1,.5,2]]
  assert.equal(cameraReach(wall,0,0,0,-3),1)
  assert(Math.abs(cameraReach(wall,0,0,0,3)-.793/3)<1e-6)
  const player=new T.Group()
  const walkPlayer=exportsForTest.exports.walker(player,materials)
  const rig=player.children[0],feet=[3,5].map(i=>rig.children[i].children[0])
  assert.equal(rig.children[0].children.length,materials.parts.get('Satchel').length)
  const pose={x:7,z:15.24,yaw:0,pitch:-.27,still:true,time:0}
  const photoPose={...pose,x:6.14,z:13,yaw:Math.PI,pitch:0}
  const pair=new T.Group()
  const animate=exportsForTest.exports.population(materials)(pair,{friend:spots.friend,math:spots.math,cat:spots.cat},true)
  const arms=[rig.children[2],pair.children[0].children[4]]
  const sleeves=arms.map(arm=>arm.geometry)
  walkPlayer(photoPose,true,true)
  animate({...pose,photoPose})
  assert(pair.children[0].visible&&!pair.children[2].visible)
  arms.forEach((arm,i)=>{
    assert.notEqual(arm.geometry,sleeves[i])
    arm.geometry.computeBoundingBox()
    assert(arm.geometry.boundingBox.max.y>.18&&arm.geometry.boundingBox.min.y>-.3,'raised hand')
  })
  walkPlayer(pose,true)
  animate(pose)
  arms.forEach((arm,i)=>assert.equal(arm.geometry,sleeves[i],'restore walking arm'))
  assert(pair.children[2].visible)
  const kitten=pair.children[4].children[0],farTilt=kitten.rotation.x
  animate({...pose,x:spots.cat.x,z:spots.cat.z+.8})
  assert(kitten.rotation.x<farTilt,'kitten looks up at close range')
  for(const group of [player,pair])group.traverse(o=>{
    if(!o.isMesh)return
    const g=o.geometry
    assert(g.attributes.position.array.every(Number.isFinite))
    assert(g.attributes.normal.array.every(Number.isFinite))
    if(g.attributes.color)assert.equal(g.attributes.color.count,g.attributes.position.count)
  })
  animate({...pose,sandbox:true})
  assert(pair.children.every(o=>!o.visible),'empty sandbox')
  for(let frame=0;frame<120;frame++){
    const z=7-frame*.055
    walkPlayer({x:0,z,yaw:0,pitch:0,time:frame/60},true)
    rig.updateMatrixWorld(true)
    let bottom=Infinity
    for(const foot of feet){
      const p=foot.geometry.attributes.position
      for(let i=0;i<p.count;i++)bottom=Math.min(bottom,new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(foot.matrixWorld).y)
    }
    assert(Math.abs(bottom-groundHeight(0,z))<.036,'shoe height at frame '+frame)
  }
  const {inRoom,outside,floorAt}=exportsForTest.exports
  let indoorRoutes=0
  for(const key of Object.keys(rooms)){
    if(process.argv.length>2&&!process.argv.slice(2).includes(key))continue
    const room=rooms[key],{solids,seated,root,floors}=constructRoom(new T.Group(),key,materials)
    assert(room.plan||room.parentKey?env.buildings[room.parentKey||key].groups.every(o=>o.parent===group):env.shells[key].parent===group)
    const targets=Object.values(room.spots)
    const [,ex,ez]=room.views.entry
    if(room.teachingSteps){
      assert(seated.length>0&&seated.every(([x,z])=>roomName(key,x,z,0).endsWith('2421 班')))
      assert.equal(seated.length,12)
      for(const name of ['EastDesks','UpperDesks','WestDesks']){
        const set=root.getObjectByName(name)
        for(const part of ['Chair','Desk'])assert.equal(set?.children.filter(o=>o.name===part).length||0,0,name+' '+part+' is an unknown empty fitout')
      }
    }
    if(key==='jinhe'){
      for(let level=0;level<4;level++){
        const set=root.getObjectByName('Homeroom'+level)
        for(const name of ['Chair','Desk']){
          const parts=set.children.filter(o=>o.name===name)
          assert.equal(parts.length,materials.parts.get(name).length)
          const bounds=new T.Box3()
          for(const part of parts){
            assert.equal(part.count,36,name+' count on floor '+level)
            part.computeBoundingBox()
            bounds.union(part.boundingBox)
          }
          assert(Math.abs(bounds.min.y)<.005,name+' feet')
          assert(Math.abs(bounds.max.y-(name==='Desk'?.792:.887))<.005,name+' height')
          assert.equal(set.position.y,level*jinheHeight)
        }
      }
    }
    assert(Math.abs(floorAt(key,ex,ez)-(key==='arts'?.868:key==='jinhe'?.54:.13))<1e-5,key+' start floor')
    const [mx,mz]=[ex+room.site[0],ez+room.site[2]]
    assert(Math.hypot(mx-spots[key].x,mz-spots[key].z)<3.5,key+' door alignment')
    root.traverse(obj=>{
      if(!obj.isMesh)return
      const bounds=obj.isInstancedMesh?obj:obj.geometry
      bounds.computeBoundingBox()
      assert(bounds.boundingBox.min.toArray().every(Number.isFinite),key+' invalid geometry')
    })
    const free=(x,z,level=0)=>{
      if(!inRoom(key,x,z,level))return false
      if(exportsForTest.exports.indoorBlocked(floors?.[level]||solids,x,z))return false
      return !targets.some(o=>o.id&&(o.level||0)===level&&Math.hypot(x-o.x,z-o.z)<.62)
    }
    if(key==='east'||key==='senior'){
      root.updateMatrixWorld(true)
      const deck=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,.65)
      const east=key==='east',{eastBays,seniorBays,rostrum}=exportsForTest.exports
      const overlap=[]
      const measured=east?[[eastBays[3][0],eastBays[3][1],0]]:seniorBays.slice(0,2).map(([cx,w])=>[cx,w,0])
      for(const [cx,w,f] of measured){
        const y=f*jinheHeight+(east?teachingStage:rostrum).rise
        for(const dz of [-2.614,2.614]){
          deck.ray.origin.set(cx+(east?1:-1)*(w/2-1.183),y+.43,(east?-1.42:1.42)+dz)
          const faces=deck.intersectObject(root).filter(hit=>Math.abs(hit.point.y-y)<.001)
          if(new Set(faces.map(h=>h.object.material)).size!==1)overlap.push([cx,f,dz])
        }
      }
      assert.equal(overlap.length,0,key+' overlapping platform surfaces '+JSON.stringify(overlap.slice(0,2)))
      console.log('PASS',key,east?2:4,'platform surface samples')
      if(east){
        const [center,w]=eastBays[3],front=center+w/2,back=center-w/2
        deck.ray.origin.set(front-teachingStage.desk,1.317,-1.42)
        const controls=deck.intersectObject(root)[0]
        assert(controls.point.y>.941&&controls.point.y<1.03&&controls.object.material!==materials.desk,'2421 control panel')
        const rear=new T.Raycaster(new T.Vector3(back+2,3.092,-1.42),new T.Vector3(-1,0,0),0,3)
        assert(rear.intersectObject(root).some(h=>h.object.material===materials.red),'2421 rear banner')
        for(let i=-2;i<=2;i++){
          rear.ray.origin.set(back+2,2.677,-1.42-i*.55)
          const hit=rear.intersectObject(root)[0]
          assert(hit?.point.x>back+.162&&hit.point.x<back+.30,'2421 award '+i)
        }
        console.log('PASS 2421 control panel, banner and five awards')
        checkTeachingWindows(root)
        const panes=new T.Raycaster(new T.Vector3(),new T.Vector3(0,0,-1),0,1.45)
        const faults=[]
        panes.ray.direction.z=1
        for(const x of [center-.71,center+.477]){
          panes.ray.origin.set(x,1.873,2.787)
          const face=panes.intersectObject(root)[0]
          if(!face?.object.material.transparent||face.object.material.opacity>.45)faults.push(['corridor',x])
        }
        panes.ray.direction.z=-1
        for(const x of [front-1.03,back+1.03]){
          panes.ray.origin.set(x,2.715,4.68)
          const glass=panes.intersectObject(root)[0]?.object.material
          if(!glass?.transparent||glass.opacity>.45)faults.push(['transom',x])
        }
        // The 2421 view shows three short hooks and a clear opening below.
        for(const dx of [-.472,0,.472]){
          panes.ray.origin.set(front-1.03+dx,2.448,4.68)
          const hook=panes.intersectObject(root)[0]
          if(!hook||hook.point.z<3.85||hook.object.material!==materials.black)faults.push(['hook',dx])
          panes.ray.origin.y=2.162
          if(panes.intersectObject(root).length)faults.push(['door obstruction',dx])
        }
        assert.equal(faults.length,0,'2421 '+JSON.stringify(faults.slice(0,5)))
        console.log('PASS 2421 two gallery views, clear transoms and three bare hooks')
        const wall=new T.Raycaster(new T.Vector3(),new T.Vector3(1,0,0),0,1.3)
        const finish=[]
        function checkFinish(x,y,z,material){
          wall.ray.origin.set(x,y,z)
          const hit=wall.intersectObject(root)[0]?.object.material
          if(typeof material==='number'?hit?.color.getHex()!==material:hit!==material)finish.push([x,y,z,hit?.color.getHex()])
        }
        for(const z of [-3.57,-1.42,.88]){
          checkFinish(front-1,.616,z,0xdccba2)
          checkFinish(front-1,jinheHeight+.616,z,materials.facade)
        }
        checkFinish(front-.84,2.742,2.013,materials.trim)
        checkFinish(front-.84,2.536,-1.427,0x40545b)
        wall.ray.direction.set(0,0,1)
        for(const x of [center-1.772,center+1.466,front-.12]){
          checkFinish(x,1.884,2.987,materials.plaster)
          checkFinish(x,1.884+jinheHeight,2.987,materials.bambooTile)
        }
        assert.equal(finish.length,0,'2421 front and corridor finishes '+JSON.stringify(finish))
        console.log('PASS 2421 front wall, light dial, board top, painted inner face and unchanged second floor')
      }
    }
    if(room.teachingSteps){
      // Independent copy of the class order printed in the registration plan.
      const plan=[[2424,2423,2422,2421,2420],[2415,2416,2417,2418,2419],
        [2414,2413,2412,2411,2410,2409,2408],[2401,2402,2403,2404,2405,2406,2407]]
      const actual=plan.map(()=>[])
      for(const [view,[name,x,z,,,level]] of Object.entries(room.views))if(view.startsWith('class')){
        assert(roomName(key,x,z,level).endsWith(name),'wrong class '+name)
        actual[level].push([x,Number(name.split(' ')[0])])
      }
      assert.deepEqual(actual.map(row=>row.sort(([a],[b])=>a-b).map(([,n])=>n)),plan)
      for(let level=0;level<4;level++){
        assert.equal(roomName(key,-40,0,level),'西翼'+'一二三四'[level]+'层 · 未知空间')
        for(let x=-62;x<(level>1?-28:-6);x+=.5)assert(free(x,0,level),'fictitious western partition')
      }
      if(key==='east'){
        const deskRay=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,.36)
        const furniture=root.getObjectsByProperty('isMesh',true).filter(o=>!o.userData.mobile)
        for(let row=0;row<7;row++)for(const side of [-1,0,1])for(const n of [-1,0,1]){
          const x=49.89-2.29-row*1.14,z=-1.42+side*3.19+n*.684
          deskRay.ray.origin.set(x+.186,.931,z)
          const top=deskRay.intersectObjects(furniture,false)[0]?.point.y
          assert(Math.abs(top-.792)<.005,'2421 tabletop '+[row,side,n,top])
          deskRay.ray.origin.set(x-.473,.594,z)
          assert(Math.abs(deskRay.intersectObjects(furniture,false)[0]?.point.y-.45)<.005,'2421 stool')
        }
        console.log('PASS 2421 three groups, seven rows, 63 desktops and stools')
      }
    }
    if(key==='books'||key==='labs'||key==='senior'||key==='clinic'||key==='hall'||key==='office'||key==='gym'){
      const {start,run,count,turn,dir=1,mid=0}=room.stairs
      const last=room.levels-1,base=key==='office'?.13:room.site[1],first=room.firstFlight||0
      assert(!free(start+dir,mid-dir,first)&&!free(start+dir,mid+dir,last),'closed top and bottom flights')
      assert(!free(start+2*dir,mid,first+1)&&!free(start+2*dir,mid+1.87,first+1),'stair rails')
      root.updateMatrixWorld(true)
      const slabs=root.getObjectsByProperty('isMesh',true).filter(o=>!o.isInstancedMesh&&!o.material.transparent)
      const down=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,.68)
      const up=new T.Raycaster(new T.Vector3(),new T.Vector3(0,1,0),0,1.7)
      function checkHeight(x,z,level){
        const y=floorAt(key,x,z,level)-room.site[1]
        assert(free(x,z,level))
        down.ray.origin.set(x,y+.34,z)
        up.ray.origin.copy(down.ray.origin)
        const top=down.intersectObjects(slabs,false)[0]?.point.y
        assert(Math.abs(top-y)<.11,key+' floor '+[level,x,z,top,y])
        assert(!up.intersectObjects(slabs,false).length,key+' headroom '+[level,x,z])
      }
      if(key==='books'){
        assert.equal(root.getObjectByName('DomeSeat').count,20)
        for(const name of ['StarProjector','Refractor'])assert(materials.parts.has(name))
        const {stars,scope}=room.spots
        assert.deepEqual([stars,scope].map(o=>[room.site[0]+o.x,floorAt(key,o.x,o.z,o.level),room.site[2]+o.z].map(n=>Number(n.toFixed(3)))),
          [[89.493,13.629,29.291],[84.989,16.883,14.638]])
        for(const o of [stars,scope]){
          assert(!free(o.x,o.z,o.level))
          checkHeight(...o.stand,o.level)
        }
        for(let l=0;l<=2;l++)for(let z=mid;z< -6.9;z+=.18)checkHeight(-14.205,z,l)
        for(let z=mid;z<0;z+=.18)checkHeight(stars.x,z,3)
        for(let x=-14;x> -17.1;x-=.15)checkHeight(x,mid,4)
        for(let z=-1.21;z<6.9;z+=.1)checkHeight(-16.661,z,z<room.link.at?0:1)
        for(let z=-9.26;z> -16.32;z-=.1)checkHeight(7.16,z,z>room.eastLink.at?2:3)
        for(let l=0;l<=2;l++)for(let z=-7;z>=-13;z-=.19)checkHeight(13.36,z,l)
        for(const d of [-1,1]){
          assert(!free(stars.x+d*1.71,stars.z+.556,3),'seat')
          for(let z=-1.15;z<1.15;z+=.06)assert(free(stars.x+d*.93,stars.z+z,3),'aisle around projector')
        }
        const ray=new T.Raycaster(new T.Vector3(stars.x,libraryFloors[3]+2.438,stars.z))
        for(const u of [-.19,0,.19])for(const v of [.057,.126,.23,.97]){
          ray.ray.direction.set(u,v,-1).normalize()
          const hit=ray.intersectObjects(slabs,false)[0]
          assert(hit&&Math.abs(hit.distance-3.945)<.01,'obstruction above dome doorway '+[u,v,hit?.distance])
        }
        assert(!free(-14,-8,4)&&!free(1,0,3)&&!free(10,-12,4),'closed exits')
      }
      for(let i=first;i<last;i++){
        for(const d of [-.096,0,.094]){
          const z=mid+dir*d,level=i+(d<0?1:0),stop={x:turn+.433*dir,z,level,room:key}
          assert(free(stop.x,z,level)&&insidePath(room,stop,[ex,ez],free,0),'resume from '+key+' landing '+[level,z])
          const half=key==='books'?(libraryFloors[i]+libraryFloors[i+1])/2:(i+.5)*(room.height||jinheHeight)
          assert(Math.abs(floorAt(key,stop.x,z,level)-base-half)<1e-6)
        }
        for(const d of [-1,1])for(let j=0;j<=count;j++)
          checkHeight(start+dir*run*(j+.5),mid+dir*d,i+(d<0?1:0))
      }
    }
    if(key==='clinic'){
      assert(!free(13.528,-3.842)&&!free(.327,-2.863)&&!free(6.725,-3.876))
      assert(free(-2.19,3.244)&&free(8.72,2.41),'clinic doors')
    }
    if(key==='office'){
      assert(!free(2.159,3.97),'campus model has a case')
      for(const x of [.934,3.455])for(let z=2.29;z<5.51;z+=.09)assert(free(x,z),'aisle beside scale model')
      assert.equal(floorAt(key,2.159,1.538),.13)
    }
    if(key==='east'){
      for(const [name,count] of [['WindowDrape',6],['WallClock',0],['LouvreLight',9]])
        assert.equal(root.getObjectByName(name)?.count||0,count,'middle building '+name)
      const {eastBays}=exportsForTest.exports
      const down=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,.6)
      root.updateMatrixWorld(true)
      env.shells.east.updateMatrixWorld(true)
      const galleryErrors=[]
      const [ox,oy,oz]=room.site
      function galleryFace(x,y,front,material,z,seeThrough=false){
        const dir=new T.Vector3(0,0,front)
        for(const surface of [root,env.shells.east]){
          const origin=new T.Vector3(x,y,5.25)
          if(surface!==root)origin.add(new T.Vector3(ox,oy,oz))
          const hit=new T.Raycaster(origin,dir,0,2).intersectObject(surface)[0]
          const matches=seeThrough&&surface===root?hit?.object.material.transparent:hit?.object.material===material
          if(!matches||Math.abs(hit.point.z-(surface===root?0:oz)-z)>.017)
            galleryErrors.push([surface===root?'inside':'outside',x,y,material===materials.wallGlass?'window':'tile',hit?.point.z])
        }
      }
      for(let level=0;level<4;level++){
        const y=level*jinheHeight
        if(level)for(const x of [-3.82,0,3.82]){
          const edge=new T.Raycaster(new T.Vector3(34.774+x,oy+y-.13,oz+7.45),new T.Vector3(0,0,-1),0,1)
          const z=edge.intersectObject(env.shells.east)[0]?.point.z
          if(!(Math.abs(z-oz-6.7935)<.005))galleryErrors.push(['column gap',x,level,z])
        }
        for(const [index,[cx]] of eastBays.entries()){
          const mid=cx
          galleryFace(mid+.41,y+1.81,-1,materials.wallGlass,3.742,exportsForTest.exports.eastClasses[level][index]===2421)
          // The red notices on 2422–2424 cover the tile up to y=2.247.
          for(const side of [-1,1])galleryFace(mid+side*1.444,y+2.42,-1,materials.bambooTile,3.817)
        }
        for(const x of [-26.74,-19.1,-3.82,0,3.82,11.46,22.92,26.74])
          galleryFace(x+34.774,y+1.686,1,materials.bambooTile,6.3325)
        for(const side of [-1,1])for(let i=-7;i<=7;i++){
          const x=side*34.774+3.82*i
          if(Math.abs(x-side*23)<3.77)continue
          // The offset also keeps this probe clear of the three floor-one stands to the west.
          assert(!free(x+.15,6.09,level)&&free(x+.15,5.95,level),'gallery column clearance '+[x,level])
        }
        for(const dx of [-4.273,-.453,3.367]){
          const x=dx+34.774
          down.ray.origin.set(x,y+1.014,6.25)
          down.far=1.04
          const top=down.intersectObject(root)[0]?.point.y-y
          // z=5.91 reaches the stand but stays clear of the adjacent column on every floor.
          if(free(x,5.91,level)!==!!level||!(level?top<.035:top>.65&&top<1))
            galleryErrors.push(['stand',x,level,top,free(x,5.91,level)])
        }
        down.far=.6
      }
      assert.equal(galleryErrors.length,0,'east gallery '+JSON.stringify(galleryErrors.slice(0,5)))
      console.log('PASS east gallery 184 wall, window and column rays, 9 slab edges, 12 floor-specific checks')
      for(let level=0;level<4;level++){
        for(const [cx,w] of (level>1?[...westBays,...eastBays]:eastBays)){
          const right=cx+w/2,y=level*jinheHeight
          const furnished=level===0&&cx===eastBays[3][0]
          for(const dx of [.97,1.749]){
              down.ray.origin.set(right-dx,y+.43,-1.42-2.127)
              const hit=down.intersectObject(root,true)[0]
              const floor=floorAt(key,right-dx,-1.42-2.127,level)-room.site[1]
              const expected=furnished&&dx<1?.135:0
              assert(Math.abs(floor-y-expected)<.001&&Math.abs(hit?.point.y-floor)<.005,'platform at '+[right,level])
            }
          for(const x of [right-1.03,right-w+1.03]){
            for(let z=5.5;z>=(x>cx?.74:-5.59);z-=.11)
              assert(free(x,z,level),'blocked class door '+[x,z,level])
            const line=new T.Raycaster(new T.Vector3(),new T.Vector3(0,0,-1),0,2.53)
            for(const height of [.16,.81,1.66,2.2]){
              line.ray.origin.set(x,y+height,5.35)
              assert(!line.intersectObject(root).length,'south door clear '+[x,level,height])
            }
          }
          if(!furnished)continue
          // Probe a player radius just inside the first desk, last chair and outer desktop edges.
          for(const bank of [-1,0,1]){
            const z=-1.42+bank*3.19
            assert(!free(right-2.29+.224+.29,z,level),'front desk clearance '+[cx,level,bank])
            assert(!free(right-w+1.52-.29,z,level),'rear chair clearance '+[cx,level,bank])
            for(const d of [-1,1])assert(!free(cx,z+d*(.684+.332+.29),level),'desk width '+[cx,level,bank,d])
          }
          for(let x=right-w+2.24;x<right-2.42;x+=.15){
            for(const d of [-1,1]){
              assert(free(x,-1.42+d*1.595,level),'side aisle '+[x,d,level])
              assert(!free(x,-1.42+d*3.19,level),'side desks '+[x,d,level])
            }
            assert(!free(x,-1.42,level),'middle desks '+[x,level])
          }
          assert(!free(cx,3.73,level)&&!free(right,-1.42,level),'window or side wall '+[cx,level])
          for(let z=-5.62;z<2.11;z+=.1)assert(free(right-w+.91,z,level),'rear aisle '+[cx,level])
          // The centre of 2424 lines up with a column. Look past it through the east half of the window.
          const south=new T.Raycaster(new T.Vector3(cx+.75,y+1.63,5.18),new T.Vector3(0,0,1),0,2)
          assert(!south.intersectObject(root).length,'class to courtyard sight '+[cx,level])
        }
        for(let x=-64;x<64;x+=.1){
          assert(free(x,5.19,level),'blocked south gallery at '+[level,x])
          const span=x> -4&&x<1.54?'中廊与外廊交汇':'外廊'
          assert.equal(roomName(key,x,5.19,level).split(' · ')[1],span,'south gallery label '+[level,x])
        }
      }
      console.log('PASS 48 doors, 72 desk banks, 24 courtyard views and four unobstructed galleries')
    }
    if(key==='senior'){
      const down=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,.6)
      root.updateMatrixWorld(true)
      for(const x of [-28.41,-15.51])for(const z of [1.42-2.1,1.42+2.1,1.42+3.6]){
        const y=floorAt(key,x,z)-room.site[1]
        down.ray.origin.set(x,.49,z)
        const hit=down.intersectObject(root,true)[0]
        assert(Math.abs(hit?.point.y-y)<.004&&Math.abs(y-(z>4.8?0:.158))<.001,'rostrum '+[x,z])
      }
      assert.equal(root.getObjectByName('WallClock').count,2)
      assert.equal(root.getObjectByName('LouvreLight').count,18+3*4*9)
      assert(seated.length>15)
      env.setClock('09:10')
      for(const [i,hand] of materials.clockHands.entries()){
        const angle=(i%2?10/60:(9+10/60)/12)*Math.PI*2
        assert(Math.abs(hand.rotation.z+angle)<1e-5,'clock hand '+i)
      }
    }
    if(key==='labs'||key==='senior'){
      for(let x=-28;x<28;x+=.1)assert(free(x,-5.19),'north gallery at '+x)
    }
    if(key==='labs'){
      for(const [name,n] of [['WetBench',11],['ITBench',20],['LabStool',110],['Fan',16],['LouvreLight',36+3*4*9]])
        assert(root.getObjectsByProperty('name',name).every(part=>part.count===n)&&root.getObjectByName(name),name)
    }
    if(key==='pool'||key==='gym'){
      assert(spots[key].east&&mx<spots[key].x&&outside(spots[key])[0]>spots[key].x)
      for(let x=27;x<36.85;x+=.1)assert(free(x,0),'east entrance '+key)
      if(key==='pool'){
        for(let x=-31;x<=19;x+=.35){
          assert(!free(x,0)&&!free(x,10.42)&&!free(x,-10.42),'cannot enter water')
          assert(free(x,13.941)&&free(x,-13.941),'pool deck at '+x)
        }
      }else{
        assert(!free(26.1,-17.3)&&free(27.5,-17.3)&&!free(19.2,5.78,1)&&free(19.2,3.63,1),'bike and upstairs table')
        assert(!free(-27,-9)&&free(-27,-20.97)&&!free(-9,10.95)&&free(9,10.95),'west and south halls')
        assert(free(6,-13.35)&&!free(-18,10.95)&&free(27,10.95),'open court with doorways to south hall')
        assert(!free(16.8,1.9)&&free(16.8,0)&&free(16.8,-1),'honours corridor')
        assert(free(-6,0)&&!free(-27,12.778)&&free(32.89,-13.35)&&free(23.39,-13.35),'court and east wing access')
        root.updateMatrixWorld(true)
        const hoops=root.getObjectsByProperty('isMesh',true).filter(o=>o.material.color?.getHex()===0xd05b31)
        const vertical=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,.24)
        for(const x of [-17.85,-7.15])for(const sign of [-1,1]){
          const z=-7.335+sign*12.411
          assert(!free(x,z+sign*3)&&free(x,z-sign*2),'basket footprint and approach')
          for(const side of [-1,1]){
            vertical.ray.origin.set(x+side*.23,3.16,z)
            const ring=vertical.intersectObjects(hoops,false)[0]
            assert(ring&&Math.abs(ring.point.y-3.067)<.004,'main hall hoop '+[x,z])
          }
          vertical.ray.origin.set(x,3.16,z)
          assert(!vertical.intersectObjects(hoops,false).length,'ball fits through rim')
        }
        for(const [x,z,dx,dz] of [[5.92,-5.08,1,0],[5.92,4.04,1,0],[-11.04,17.32,0,1],[13.55,17.32,0,1]]){
          assert(!free(x,z)&&free(x-dx,z-dz)&&free(x+dx,z+dz),'movable net and side clearance')
          const across=new T.Raycaster(new T.Vector3(x-dx,1.21,z-dz),new T.Vector3(dx,0,dz),0,2)
          const material=across.intersectObject(root)[0]?.object.material
          assert(material?.transparent&&material.map&&!material.depthWrite,'net must stay see-through when minified')
        }
        for(let x=.1;x<14;x+=.15)assert(free(x,0),'clear aisle from honours wall')
      }
    }
    if(key==='arts'){
      for(const [name,n] of [['HouseSeat',760],['HouseArm',820]]){
        const batches=root.getObjectsByProperty('name',name)
        assert.equal(batches.length,materials.parts.get(name).length)
        for(const batch of batches)assert.equal(batch.count,n,name)
      }
      assert(!free(11.9,0)&&!free(11.9,11.1),'stage lip and wings')
      assert(!free(7.95,0)&&!free(-17.2,2.3),'seats and stair rails')
      // Check the physical mesh as well as the navigation height, on both stairs.
      root.updateMatrixWorld(true)
      const surfaces=root.getObjectsByProperty('isMesh',true).filter(o=>!o.isInstancedMesh&&!o.material.transparent)
      const down=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,.63)
      function checkStep(x,z,tolerance){
        assert(free(x,z),'obstructed aisle at '+[x,z])
        const y=artsRise(x,z)
        down.ray.origin.set(x,y+.33,z)
        const top=down.intersectObjects(surfaces,false)[0]?.point.y
        assert(Math.abs(top-y)<tolerance,'floor at '+[x,z]+' mesh '+top+' vs '+y)
      }
      for(let x=-19.91;x< -12.5;x+=.156)checkStep(x,0,.177)
      for(const d of [-1,1]){
        for(let x=-12.61;x<9.6;x+=.397)checkStep(x,d*5.366,.02)
        for(let z=0;z<13.5;z+=.4)assert(free(-1.71,d*z),'middle cross aisle')
        for(let x=9.4;x<14.32;x+=.133)checkStep(x,d*9.851,.168)
        for(let z=0;z<9.9;z+=.398)checkStep(14.27,d*z,.018)
      }
    }
    if(key==='jinhe'){
      assert.equal(floors.length,4)
      assert(free(0,0,0)&&!free(0,0,1),'atrium floor and void')
      const markings=root.children.find(o=>o.material?.name==='Badminton')
      assert(markings,'indoor court surface')
      root.updateMatrixWorld(true)
      const floorBounds=new T.Box3().setFromObject(markings)
      for(let x=-13.61;x<=13.61;x+=.269)for(let z=-6.4;z<=7;z+=.213){
        assert(free(x,z)&&!free(x,z,3),'badminton court free of furniture')
        assert(floorBounds.containsPoint(new T.Vector3(x,floorBounds.max.y,z)),'inside court')
      }
      assert(Math.abs(floorBounds.max.y)<.014,'court floor height')
      for(let i=0;i<4;i++){
        for(const x of [-13.064,-6.136,6.136,13.064])
          for(let z=10.64;z<12.5;z+=.066)assert(free(x,z,i),'classroom door '+[x,z,i])
        const ray=new T.Raycaster(new T.Vector3(6.684,i*jinheHeight+1.87,15.72),new T.Vector3(-1,0,0))
        assert.equal(ray.intersectObject(root)[0]?.object.material,materials.geometryLesson,'red school board '+i)
      }
      assert(!free(-8.5,-7.602)&&free(-8.5,-6.4),'exhibition at side')
      assert(!free(21,-1,0)&&!free(21,1,3),'closed top and bottom return flights')
      for(let i=0;i<3;i++)for(const z of [-.105,-.006,0,.028,.109]){
        const level=i+(z<0?1:0)
        const stop={x:24.16,z,level,room:key}
        assert(free(stop.x,z,level))
        assert(insidePath(room,stop,[ex,ez],free,0),'resume from landing '+[level,z])
        assert(Math.abs(floorAt(key,stop.x,z,level)-room.site[1]-(i+.5)*jinheHeight)<1e-6)
      }
      for(let z=ez;z>0;z-=.1)assert(free(0,z,0),'clear hall at '+z)
      assert.equal(new T.Box3().setFromObject(group.getObjectByName('金河中学教学楼')).max.y>18,true)
    }
    const exit={name:'出口',stand:[ex,ez],x:ex,z:ez}
    for(const [label,x,z,,,startLevel=0] of Object.values(room.views)){
      assert(free(x,z,startLevel),'blocked view '+label)
      for(const target of [...targets,exit]){
        const msg=label+' -> '+target.name
        const goal=target.level||0
        assert(free(...target.stand,goal),'blocked stop '+msg)
        const steps=insidePath(room,{x,z,level:startLevel},target.stand,free,goal)
        assert(steps,'no route '+msg)
        let px=x,pz=z,level=startLevel
        for(const [u,v,yaw,pitch] of steps){
          assert([u,v,yaw,pitch].every(Number.isFinite))
          const n=Math.ceil(Math.hypot(u-px,v-pz)/.033)
          let last=floorAt(key,px,pz,level),prevX=px,prevZ=pz
          for(let i=1;i<=n;i++){
            const a=px+(u-px)*i/n,b=pz+(v-pz)*i/n
            level=nextLevel({room:key,level,x:prevX,z:prevZ},a,b)
            prevX=a;prevZ=b
            assert(free(a,b,level),'collision '+msg+' '+[a,b,level])
            const floor=floorAt(key,a,b,level)
            assert(Math.abs(floor-last)<.025,'unexpected step '+msg+' '+[prevX,prevZ,last,floor])
            last=floor
          }
          px=u;pz=v
        }
        assert(Math.hypot(px-target.x,pz-target.z)<(target.radius||2.8),msg)
        const height=key==='arts'?room.site[1]+artsRise(px,pz):key==='office'?.13:room.site[1]
        assert.equal(level,goal,msg+' storey')
        assert.equal(roomName(key,px,pz,level),roomName(key,target.x,target.z,goal),msg+' interaction')
        const rise=key==='books'?libraryFloors[goal]:goal*(room.height||jinheHeight)
        assert(Math.abs(floorAt(key,px,pz,level)-height-rise)<1e-5,msg+' floor')
        if(target!==exit)assert(insidePath(room,{x:px,z:pz,level},[ex,ez],free),'no return '+msg)
        indoorRoutes++
      }
    }
    console.log(key,{solids:floors?floors.flat().length:solids.length,seated:seated.length,indoorRoutes})
  }
  assert.equal(floorAt('school',...rooms.school.views.floor1.slice(1,3),1),.13+jinheHeight)
  group.updateMatrixWorld(true)
  const facadeRay=new T.Raycaster(new T.Vector3(),new T.Vector3(0,0,1))
  for(const x of [-16,0,16]){
    facadeRay.ray.origin.set(x,16.75,50)
    const hits=facadeRay.intersectObject(group)
    assert(hits[0]?.object.material.isMeshBasicMaterial&&hits[1]?.object.material===materials.red,
      'unobstructed central motto at '+x)
  }
  const enamelMaterial=materials.parts.get('Glyph'+ '徐'.codePointAt(0))[0][1]
  for(const [key,d] of [['senior',-1],['labs',1]])for(let i=-3;i<=3;i++){
    let visible=false
    for(let dx=-.87;dx<1&&!visible;dx+=.145)for(let dy=-1;dy<=1&&!visible;dy+=.125){
      facadeRay.ray.origin.set(39.28*d+i*5.726+dx,17.13+dy,50)
      visible=facadeRay.intersectObject(env.shells[key])[0]?.object.material===enamelMaterial
    }
    assert(visible,'raised roof letter '+key+' '+i)
  }
  const stepRay=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,1.1)
  for(let z=51;z<56.3;z+=.047){
    stepRay.ray.origin.set(0,1,z)
    assert(Math.abs(stepRay.intersectObject(group)[0]?.point.y-groundHeight(0,z))<.074,'north staircase '+z)
    test('north through hall',0,z)
  }
  const asphalt=[],stands=[],tiers=[0x99cee4,0xf1c36e,0xf197a6]
  group.traverse(o=>{
    if(!o.isMesh)return
    if(o.material===materials.asphalt)asphalt.push(o)
    if([0x337eae,...tiers].includes(o.material.color?.getHex()))stands.push(o)
  })
  const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0))
  for(const [name,x,z,h] of [['Plum',-36,79.31,3.896],['Orchid',36,79.31,4.83],
                            ['Chrysanthemum',-36,119.55,2.596],['Bamboo',36,119.55,3.315]]){
    const parts=materials.parts.get(name),bounds=new T.Box3()
    for(const [geometry] of parts){
      geometry.computeBoundingBox()
      bounds.union(geometry.boundingBox)
    }
    assert(Math.abs(bounds.min.y)<.005&&Math.abs(bounds.max.y-h)<.11,'sculpture size '+name)
    ray.ray.origin.set(x+1.168,2,z+.859)
    const plinth=ray.intersectObject(group)[0]
    assert(plinth?.object.material===parts[0][1]&&Math.abs(plinth.point.y-.303)<.005,'plinth '+name)
    ray.ray.origin.set(x+4.5,2,z)
    assert(ray.intersectObject(group)[0]?.object.material===materials.lawn,'separate lawn material '+name)
    assert(env.solids.some(([a,b,c,d])=>a<x&&x<c&&b<z&&z<d),'sculpture collision '+name)
    for(const d of [-1,1])for(let t=-6;t<=6;t+=.09){
      test(name+' side path',x+2.19*d,z+t)
      if(Math.abs(t)<2.2)test(name+' cross path',x+t,z+2.37*d)
    }
  }
  const gateMats=new Set(['Gate','Concertina'].flatMap(key=>materials.parts.get(key).map(([,m])=>m)))
  const gate=[]
  group.traverse(mesh=>{if(mesh.isMesh&&gateMats.has(mesh.material))gate.push(mesh)})
  for(const x of [-1,0,1])for(const z of [200.58,201.46]){
    ray.ray.origin.set(x,9,z)
    const hits=ray.intersectObjects(gate,false).filter(h=>h.point.y>.1)
    assert(hits.some(o=>o.point.y>6.8)&&hits.every(o=>o.point.y>5),'gate clearance at '+x)
    test('south gate opening',x,z)
  }
  for(const d of [-1,1]){
    ray.ray.origin.set(d*1.54,9,200.58)
    assert(ray.intersectObjects(gate,false).some(h=>h.point.y>1.45&&h.point.y<1.7),'sliding gate motor')
    for(const [x,z] of [[1.54,200.58],[4.95,200.58],[6.2,198.14]])
      assert(env.solids.some(([a,b,c,e])=>a<d*x&&d*x<c&&b<z&&z<e),'gate barrier '+d*x)
  }
  for(const d of [-1,1]){
    const x=field.x+d*51.86
    const centres=d<0?[13.6,20.4,27.2,34,40.8,47.6]:[11.8,24.8,37.8,50.8,63.8,76.8]
    for(const side of [-1,1])for(const [j,dz] of centres.entries()){
      const z=field.z+side*dz
      ray.ray.origin.set(x,10,z)
      const hit=ray.intersectObjects(stands,false)[0]
      assert(hit?.point.y>.5&&hit.point.y<4,'tier at '+[x,z])
      assert.equal(hit.object.material.color.getHex(),tiers[j%3],'painted tier '+[x,z])
      assert(env.solids.some(([a,b,c,e])=>a<x&&x<c&&b<z&&z<e),'stand collision')
    }
    ray.ray.origin.set(x,10,field.z)
    const hit=ray.intersectObjects(stands,false)[0]
    if(d<0){
      assert.equal(hit?.object.material.color.getHex(),0x337eae,'west stadium roof')
      assert(Math.abs(spots.dorm.x-x)>Math.abs(spots.dorm.x-field.x),'podium away from dorm')
      const face=new T.Raycaster(new T.Vector3(),new T.Vector3(-1,0,0),0,8)
      for(const side of [-1,1]){
        face.ray.origin.set(x+6,1.29,field.z+side*5.27)
        const first=face.intersectObject(group)[0]
        assert(!first||first.distance>3.46,'stage entrance should be open')
        const west=field.x-51.877
        for(let v=3.82;v>=-2.52;v-=.061){
          const X=west+v,Z=field.z+side*9.55
          test('podium steps',X,Z)
          ray.ray.origin.set(X,3.91,Z)
          const y=ray.intersectObject(group)[0]?.point.y
          assert(Math.abs(y-groundHeight(X,Z))<.126,'podium tread '+[X,Z,y,groundHeight(X,Z)])
        }
        for(let j=0;j<=95;j++)test('podium back aisle',west-2.591,field.z+side*j*.1)
        for(let j=0;j<50;j++)test('podium side aisle',west-2.591+j*.1,field.z+side*8.473)
      }
      for(let j=-1;j<=1;j++){
        let visible=false
        for(let dy=-.64;dy<=.64&&!visible;dy+=.11){
          face.ray.origin.set(x+6,7.23+dy,field.z+j*6.97)
          visible=face.intersectObject(group)[0]?.object.material===enamelMaterial
        }
        assert(visible,'stadium roof letter '+j)
      }
    }else{
      assert(!hit,'no canopy over the east stands')
      ray.ray.origin.set(field.x+51.8,20,field.z)
      assert(ray.intersectObject(group)[0]?.point.y>12,'east flagpole')
      const flag=new T.Raycaster(new T.Vector3(x-1.4,13.44,field.z+1),new T.Vector3(0,0,-1),0,2)
      const cloth=flag.intersectObject(group)[0]?.object
      assert(cloth?.userData.mobile&&cloth.material.map,'east stand flag carried by the mast')
      for(const side of [-1,1]){
        for(const dz of [7.55,77.25])
          assert(env.solids.some(([a,b,c,d])=>a<=field.x+49.18&&c>=field.x+49.18&&b<field.z+side*dz&&d>field.z+side*dz),'front half-step collision')
        ray.ray.origin.set(field.x+51.8-1.77,1.1,field.z+side*.788)
        assert.equal(ray.intersectObject(group)[0]?.object.material,materials.limestone,'stone stair cheek')
        ray.ray.origin.set(-68.7,2.93,field.z+side*4.17)
        const header=ray.intersectObject(group)[0]
        assert(header?.point.y>2.44&&header.point.y<2.57,'east gate transom')
      }
      const apron=[[-75.6,-176],[-71,-172.1],[-69.2,-179.9],[-65,-98],[-63,-134],[-66,-224]]
      for(const [sx,sz] of apron){
        ray.ray.origin.set(sx,.76,sz)
        const hit=ray.intersectObject(group)[0]
        assert.equal(hit?.object.material.color.getHex(),0x458055,'continuous green surface at '+[sx,sz])
        assert(Math.abs(hit.point.y-groundHeight(sx,sz))<.054,'field edge ground height')
      }
      for(const side of [-1,1])for(const end of [5.3,79.5]){
        const direction=side*(end===5.3?1:-1)
        const face=new T.Raycaster(new T.Vector3(),new T.Vector3(0,0,direction),0,1.5)
        for(const dx of [-1.7,-.97,0,1.14,2.15]){
          face.ray.origin.set(field.x+51.8+dx,.32,field.z+side*end-direction)
          assert.equal(face.intersectObject(group)[0]?.object.material.color.getHex(),tiers[1],'ochre end wall '+[side,end,dx])
        }
      }
      assert(env.solids.some(([a,b,c,e])=>a<x&&x<c&&b<field.z&&field.z<e),'flag base collision')
      for(const side of [-1,1])for(let i=-4;i<=4;i+=.12)
        for(const dz of [3.95,4.4,4.87])test('beside the flag base',x+i,field.z+side*dz)
    }
  }
  for(const [x,z0,z1] of [[75.545,-60.74,189],[89.073,-261.11,-60.74],[-78,-85,189],[0,-270,-56]]){
    const radius=x===0?4.72:3
    for(let z=z0;z<z1;z+=.25)for(const dx of [-radius,0,radius]){
      test('road',x+dx,z)
      ray.ray.origin.set(x+dx,1,z)
      assert(ray.intersectObjects(asphalt,false).length,'missing asphalt at '+x+', '+z)
    }
    for(const [lx,,lz] of env.lamps)assert(Math.abs(lx-x)>3.91||lz<z0||lz>z1,'lamp in road '+lx+', '+lz)
    for(const [u,v,r] of env.hedges)assert(v<z0||v>z1||Math.abs(u-x)>radius+r*.5,'hedge in road '+u+', '+v)
  }
  for(let x=-80;x<79;x+=.25)for(const dz of [-1.81,0,1.81]){
    const z=48.97-2.49*T.MathUtils.smoothstep(Math.abs(x),50,60)+dz
    test('north arcade bend',x,z)
    ray.ray.origin.set(x,.73,z)
    assert(ray.intersectObjects(asphalt,false).length,'north road surface '+x)
  }
  for(const [cx,cz,w] of [[-78,-82,5.85],[-78,spots.gym.z,6.4],[-78,spots.pool.z,6.4],[0,-160,10],[89.073,-67.55,5.96]])
    for(let x=cx-w;x<=cx+w;x+=.206)for(const dz of [-.758,0,.758])test('crosswalk',x,cz+dz)
  // The west sidewalk turns along the arcade wall. The garden paving begins at |x| = 20.
  for(let x=-90;x<=-69.65;x+=.18)for(const dz of [-1,0,1])test('Jinhe crosswalk',x,97.41+dz)
  for(let x=-98.38;x<=-78;x+=.135)for(const dz of [-.38,0,.38])test('Jinhe east entry',x,71+dz)
  for(const d of [-1,1])for(const z of [71+8*d,71+13*d,71+17*d])
    assert(env.solids.some(([a,b,c,e])=>a<=-91.68&&c>=-91.68&&b<=z&&e>=z),'Jinhe east fence '+z)
  assert(!env.trees.some(([x,z])=>x>-165&&x< -99&&z>92.7&&z<95.45),'Jinhe front hedge only')
  for(const x of [-133.47,-132,-130.53]){
    ray.ray.origin.set(x,16,100.461)
    const pole=ray.intersectObject(group)[0]
    assert(pole?.point.y>11&&pole.point.y<14,'three Jinhe flagpoles '+x)
  }
  for(const d of [-1,1]){
    const face=new T.Raycaster(new T.Vector3(),new T.Vector3(d,0,0),0,1.2)
    const x=-132+5.74*d
    for(const z of [93.21,94.11,95.01]){
      face.ray.origin.set(x-.9*d,1.46,z)
      assert(face.intersectObject(group)[0]?.object.material.transparent,'Jinhe board facing the steps '+[x,z])
      assert(env.solids.some(([a,b,c,e])=>a<x&&x<c&&b<z&&z<e),'short board collision '+[x,z])
    }
    face.ray.direction.set(0,0,-1)
    for(const i of [-1.5,-.5,.5,1.5]){
      face.ray.origin.set(-132+21.72*d+i*3.515,1.49,96.51)
      assert(face.intersectObject(group)[0]?.object.material.transparent,'four panels facing the track '+[d,i])
    }
  }
  for(let x=-164;x<=-100;x+=.25)for(const z of [96.3,97.41,98.52])test('Jinhe south road',x,z)
  for(let z=92;z<99;z+=.25)for(const x of [-134,-132,-130])test('Jinhe steps',x,z)
  for(let z=81;z<=117;z+=.18)for(const x of [-70.55,-69.65])test('west sidewalk',x,z)
  const arcadeHits=[]
  for(const d of [-1,1]){
    for(const z of [79.75,119.35]){
      for(const side of [-1,1])for(let t=1.68;t<3.48;t+=.093){
        const x=66.448*d,v=z+t*side
        test('gallery steps',x,v)
        stepRay.ray.origin.set(x,1,v)
        assert(Math.abs(stepRay.intersectObject(group)[0]?.point.y-groundHeight(x,v))<.158,'floor under gallery steps '+[x,v])
      }
      for(const offset of [-.76,0,.76]){
        for(let t=59;t<=71;t+=.104)test('open arcade to garden',t*d,z+offset)
        const sight=new T.Raycaster(undefined,undefined,0,11)
        for(const dir of [-1,1])for(const y of [.17,.44,.78,1.03,1.6,2.22]){
          sight.ray.origin.set(d*(dir>0?60:71),y,z+offset)
          sight.ray.direction.set(d*dir,0,0)
          const hit=sight.intersectObject(group)[0]
          if(hit)arcadeHits.push([d,z,offset,dir,y,Number(hit.point.x.toFixed(3))])
        }
      }
    }
    const tower=new T.Raycaster(new T.Vector3(d*73,8,148.8),new T.Vector3(-d,0,0),0,5.26)
    assert(tower.intersectObject(group).some(h=>h.object.material===materials.terracotta),'tower red side '+d)
  }
  assert.equal(arcadeHits.length,0,'arcade blocked [side,door,offset,direction,height,x] '+JSON.stringify(arcadeHits))
  for(const z of [79.75,119.35])for(const side of [-1,1]){
    for(let i=0;i<6;i++){
      const v=z+side*(1.64+.298*(i+.5))
      stepRay.ray.origin.set(66.448,1.1,v)
      const y=stepRay.intersectObject(group)[0]?.point.y
      assert(Math.abs(y-(i+1)*.143)<.012&&Math.abs(y-groundHeight(66.448,v))<.078,'six east arcade steps '+[z,side,i,y])
    }
    const panel=new T.Raycaster(new T.Vector3(66.448,2.31,z+side*2.94),new T.Vector3(1,0,0),0,1.475)
    const hit=panel.intersectObject(group)[0]
    assert(hit?.object.material.map&&hit.distance>1.3&&hit.distance<1.45,'notice facing inward above stairs '+[z,side])
    panel.ray.origin.y=1.197
    const lip=panel.intersectObject(group)[0]
    assert(lip?.distance>1.376&&lip.distance<1.414,'notice ledge behind handrail '+[z,side,lip?.distance])
    const wall=new T.Raycaster(new T.Vector3(66.448,1.46,z+side*5.15),new T.Vector3(-1,0,0),0,1.8)
    assert(wall.intersectObject(group)[0]?.object.material===materials.facade,'east parapet above raised floor')
    wall.ray.origin.y=2.21
    assert(wall.intersectObject(group)[0]?.object.material===materials.trim,'east courtyard white rail')
    wall.ray.origin.y=2.45
    assert(!wall.intersectObject(group).length,'open between grille bars')
    const lamp=new T.Raycaster(new T.Vector3(66.448,3,z+4.4*side),new T.Vector3(0,1,0),0,.4)
    assert(lamp.intersectObject(group)[0]?.object.material===materials.light,'round east passage lamp')
    lamp.ray.origin.x+=.21
    assert(!lamp.intersectObject(group).length,'edge of passage lamp')
  }
  for(let t=111;t<=127;t+=.13)test('cycle aisle',61.334,t)
  for(const dir of [-1,1])for(let r=12;r<70;r+=.275){
    const z=174-2.85*Math.cos((Math.max(r,20)-20)*.282)
    for(const dz of [-.85,0,.85])test('front garden path',dir*r,z+dz)
  }
  for(let z=103;z<167;z+=.35)for(let j=-3;j<=3;j++)test('Jinhe straight',-132+j*1.155,z)
  for(const [x,rows] of [[-152.88,[129,147,165]],[-106.04,[114.7,132.7]]])
    for(const z of rows)for(const d of [-1,1]){
      test('Jinhe court',x+d*13.9,z)
      const u=x+d*14.66
      assert(env.solids.some(([a,b,c,e])=>a<u&&u<c&&b<z&&z<e),'Jinhe hoop')
      test('Jinhe rear clearance',u+d*.75,z)
      for(const side of [-1,1]){
        ray.ray.origin.set(x+d*8.2+side*1.81,1,z)
        assert.equal(ray.intersectObject(group)[0]?.object.material,materials.trim,'complete free throw circle')
      }
      const pane=new T.Raycaster(new T.Vector3(x+d*12.12,3.709,z+.53),new T.Vector3(d,0,0),0,1.27)
      assert(pane.intersectObject(group)[0]?.object.material.transparent,'Jinhe clear backboard '+[x,z,d])
      ray.ray.origin.set(u,4.41,z)
      assert(ray.intersectObject(group)[0]?.point.y>3.82,'Jinhe truss upright '+[x,z,d])
    }
  for(const z of [144.63,149.66,154.69]){
    ray.ray.origin.set(-106.04,3.1,z)
    assert(ray.intersectObject(group)[0]?.point.y>2.12,'Jinhe court net top '+z)
    assert(env.solids.some(([a,b,c,d])=>a< -106.04&&c> -106.04&&b<z&&z<d),'Jinhe court net collision '+z)
  }
  for(let x=-121;x< -91;x+=.29)for(const z of [143.66,156.44])test('Jinhe net bypass',x,z)
  for(const z of [160,169]){
    ray.ray.origin.set(-106.04+1.98,1,z)
    assert.notEqual(ray.intersectObject(group)[0]?.object.material,materials.trim,'obsolete south court lines')
  }
  // Include the two metres of pavement at each end of the painted crossing.
  for(const [x,z,size] of env.hedges){
    if(Math.abs(z+52.7)<1.3+size)assert(Math.abs(x-75.545)>7.713/2+2+size,'hedge in art crossing at '+x+', '+z)
  }
  for(let x=70;x<=81;x+=.25)for(const z of [-53.7,-52.7,-51.7])test('art crossing',x,z)
  const door=spots.arts,[,,westX,westZ,heading]=places[10]
  assert(door.west&&westX<door.x&&door.x<rooms.arts.site[0])
  assert.equal(westZ,door.z)
  assert.equal(heading,Math.PI/2)
  assert(outside(door)[0]>75.545+7.713/2,'return to the pavement')
  for(let x=westX;x<door.x-.32;x+=.1)for(const dz of [-.87,0,.87])test('west entrance',x,door.z+dz)
  for(const dz of [-7,0,7]){
    const steps=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,2)
    let h=0
    for(let x=79.63;x<=82.98;x+=.046){
      steps.ray.origin.set(x,1.282,door.z+dz)
      const y=groundHeight(x,door.z+dz)
      assert(Math.abs(y-h)<.04&&Math.abs(steps.intersectObject(group)[0]?.point.y-y)<.079,'arts front stairs '+[x,dz,y])
      h=y
    }
    assert(Math.abs(h-.868)<.001,'arts front landing at '+dz)
  }
  for(const key of ['gym','pool']){
    const {x,z}=spots[key]
    for(let dx=.5;dx<10;dx+=.25)for(let dz=-2.5;dz<=2.5;dz+=.25)test(key+' approach',x+dx,z+dz)
  }
  const [px,,pz]=rooms.pool.site
  const poolFrame=env.buildings.pool.groups.filter(o=>o!==env.shells.pool)
  const beam=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,24)
  function roof(x,z){
    beam.ray.origin.set(px+x,22,pz+z)
    return beam.intersectObjects(poolFrame)[0]?.point.y
  }
  assert(roof(2,0)>roof(2,18)+2&&Math.abs(roof(2,0)-roof(31,0))<.25,'barrel spans the width of the pool')
  for(const direction of [-1,1])for(let i=-36;i<=36;i++){
    const z=i*.53
    assert(Math.abs(roof(direction*37.65,z)-roof(2,z))<.12,'pool gable follows the roof at '+z)
  }
  for(const z of [-6.4,0,6.4]){
    assert(env.solids.some(([a,b,c,d])=>a<px+40&&px+40<c&&b<pz+z&&pz+z<d),'pool canopy column '+z)
  }
  for(const z of [-3.2,3.2])for(let x=38.3;x<44;x+=.2)test('pool lobby steps',px+x,pz+z)
  for(const p of exportsForTest.exports.porches){
    for(const delta of [.51,1.36,p.depth-.69,p.depth-.43,p.depth-.16]){
      const x=p.x+(p.east?delta:0),z=p.z+(p.east?0:delta)
      beam.ray.origin.set(x,.49,z)
      assert(Math.abs(beam.intersectObject(group)[0]?.point.y-groundHeight(x,z))<.034,'visible tread '+[x,z])
    }
  }
  assert(plaza.spireZ<0 && plaza.flagZ>0 && Math.hypot(spots.board.x,spots.board.z-plaza.flagZ)<10)
  assert.equal(groundHeight(0,plaza.flagZ),0)
  assert.equal(groundHeight(0,plaza.spireZ),-plaza.depth)
  assert.equal(groundHeight(0,0),-plaza.depth)
  for(const z of [plaza.spireZ,plaza.flagZ])assert(env.solids.some(([a,b,c,d])=>a<0&&c>0&&b<z&&d>z))
  for(let z=0;z<51;z+=.25)assert(groundHeight(0,z+.25)>=groundHeight(0,z))
  function test(label,x,z){
    const hit=env.solids.find(([x0,z0,x1,z1])=>x>x0-.3&&x<x1+.3&&z>z0-.3&&z<z1+.3)
    if(hit||groundHeight(x,z)===null)problems.push([label,x,z,hit])
  }
  for(const [i,[name,,x,z]] of places.entries()){
    test(name,x,z)
    if(zone(x,z)!==i)problems.push([name,'district',zone(x,z)])
    assert.equal(anchors[i].length,3)
  }
  for(const key of Object.keys(rooms)){
    test('leave '+key,...outside(spots[key]))
    const door=spots[key]
    for(const offset of [undefined,door.east?10:5.7])
      assert.equal(zone(...outside(door,offset)),zone(door.x,door.z),'door district '+key)
  }
  for(const n of [2,3,4])for(let i=0;i<101;i++){
    const {x,z}=lane(i,n)
    test('running '+n,x,z)
  }
  let [, ,ax,az]=places[5]
  for(const [x,z] of approach){
    for(let i=0;i<=128;i++)test('south approach',ax+(x-ax)*i/128,az+(z-az)*i/128)
    ax=x;az=z
  }
  for(let x=92;x<121;x+=.25)test('garden bridge',x,88)
  for(const [x,z] of [[85,78],[85,119],[136,86],[135,133]])
    assert(env.solids.some(([a,b,c,d])=>x>a&&x<c&&z>b&&z<d),'unblocked raised bed '+x+', '+z)
  for(const [x,z] of [[90,101],[104,101],[108,103],[121,103]])test('wood bridge',x,z)
  for(const z of [78,95,109])
    assert(env.solids.some(([a,b,c,d])=>106>a&&106<c&&z>b&&z<d),'walkable pond '+z)

  // Flood the walkable half-metre grid with the same clearance as free().
  const width=801,height=1029,walk=new Uint8Array(width*height)
  const idx=(x,z)=>Math.round((x+184)*2)+width*Math.round((z+278)*2)
  for(let j=0;j<height;j++)for(let i=0;i<width;i++){
    if(groundHeight(i/2-184,j/2-278)===null)walk[i+j*width]=1
  }
  for(const [x0,z0,x1,z1] of env.solids){
    for(let x=Math.ceil((x0-.3)*2);x<=(x1+.3)*2;x++)for(let z=Math.ceil((z0-.3)*2);z<=(z1+.3)*2;z++){
      if(x>=-368&&x<=432&&z>=-556&&z<=472)walk[idx(x/2,z/2)]=1
    }
  }
  const queue=new Int32Array(walk.length)
  let n=1
  queue[0]=idx(0,230);walk[queue[0]]=2
  for(let j=0;j<n;j++){
    for(const delta of [1,-1,width,-width]){
      const q=queue[j]+delta
      if(walk[q]===0){walk[q]=2;queue[n++]=q}
    }
  }
  for(const [name,,x,z] of places)if(walk[idx(x,z)]!==2)problems.push(['unreachable',name])
  for(const [key,{x,z}] of Object.entries(spots)){
    if(![1,1.5,2,2.5].some(r=>[[0,r],[0,-r],[r,0],[-r,0]].some(([dx,dz])=>walk[idx(x+dx,z+dz)]===2)))
      problems.push(['out of reach',key])
  }
  assert(!env.trees.some(([x,z])=>x>-74&&x< -61&&z< -75&&z> -259),'east stand strip must be treeless')
  for(const [x,z] of [[-52,-224],[-65,-111],[-62,-78.9],[-86,-86.6],[-68.7,-176],[-39,-200]])
    assert(env.solids.some(([a,b,c,d])=>a<=x&&x<=c&&b<=z&&z<=d),'court net, gate or bars '+[x,z])
  for(let t=-3;t<=3;t+=.12)for(const offset of [-.52,0,.52]){
    test('court gate',-66+offset,-78.9+t)
    test('track gate',-78+offset,-86.6+t)
    for(const side of [-1,1])test('flag side gate',-68.7+t,field.z+side*4.26+offset)
  }
  for(const [x,z] of [[-53,-212],[-45,-224],[-48,-196],[-64,-160],[-34,-246],[-14,-80]])test('ball court access',x,z)
  const navigate=navigatorFor(env.solids)
  const goals=['board','field','friend','captain','poet',...Object.keys(rooms)]
  let routes=0
  // Walk the real guide waypoints with frame times that vary between steps.
  for(const goal of goals)for(const [name,,x,z] of places){
    const target=spots[goal],start={x,z}
    let length=0,arrived=false
    for(let j=0;j<3300;j++){
      const turn=navigate(start,target)
      if(!turn)break
      const dx=turn.x-start.x,dz=turn.z-start.z,d=Math.hypot(dx,dz)
      const amount=Math.min(d,.21+.041*(j%7))
      start.x+=amount*dx/(d||1);start.z+=amount*dz/(d||1)
      length+=amount
      // Check the continuous position against the game collision rule. A valid
      // diagonal turn can be a few centimetres from a blocked sample.
      if(walk[idx(start.x,start.z)]!==2&&env.solids.some(([x0,z0,x1,z1])=>
          start.x>x0-.3&&start.x<x1+.3&&start.z>z0-.3&&start.z<z1+.3))break
      if(Object.values(spots).some(o=>o.id&&Math.hypot(o.x-start.x,o.z-start.z)<.62))break
      if(turn.final&&d<=.37){
        arrived=Math.hypot(start.x-target.x,start.z-target.z)<(target.radius||2.8)
        break
      }
    }
    if(!arrived)problems.push(['route blocked',name,goal,start,length])
    else routes++
  }
  console.log(routes+' guided routes tested')
  console.log(n+' accessible samples, '+places.length+' destinations, '+Object.keys(spots).length+' interactions')
  if(problems.length)console.error(problems.slice(0,12))
  assert.equal(problems.length,0)
}
if(require.main===module)check().catch(e=>{console.error(e.stack);process.exitCode=1})
module.exports=exportsForTest.exports
