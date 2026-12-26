const path=require('node:path')
const assert=require('node:assert/strict')
const esbuild=require('esbuild')

// Assemble the actual scene offline, using a no-op drawing surface for materials.
// Nothing from this test entry point is included in the game.
const output=esbuild.buildSync({
  stdin:{contents:"export {makeWorld} from './architecture.js';export {surfaces} from './model.js';export {constructRoom} from './interiors.js';export {walker,population} from './people.js';export {landscape} from './landscape.js';export * from './campus.js';export * from './navigation.js';export {sections} from './sections.js'",resolveDir:__dirname},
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
const {schoolHeight,wing,field,constructRoom,rooms,artsRise,libraryFloors}=exportsForTest.exports

async function check(){
  const group=new T.Group()
  const tex=new Proxy({},{get:()=>new T.Texture()})
  const materials=surfaces(tex)
  const env=await makeWorld(group,materials,async()=>{},false)
  assert(materials.sashes.length>0)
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
  const update=exportsForTest.exports.landscape({root:grove,m:{...materials,sashes:[]},shade(){}},env,false)
  function treePass(air){
    update(26,190,air)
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
    const room=rooms[key],{solids,seated,root,floors,desks}=constructRoom(new T.Group(),key,materials)
    assert(room.plan||room.parentKey?env.buildings[room.parentKey||key].groups.every(o=>o.parent===group):env.shells[key].parent===group)
    const targets=Object.values(room.spots)
    const [,ex,ez]=room.views.entry
    const school=key==='school'
    if(school){
      assert.equal(seated.length,13)
      assert.equal(root.getObjectByName('WestWing').getObjectByName('Chair').count,180)
    }
    if(school||key==='jinhe'){
      for(let level=0;level<(school?2:4);level++){
        const set=school?(level?desks:root):root.getObjectByName('Homeroom'+level)
        for(const name of ['Chair','Desk']){
          const parts=set.children.filter(o=>o.name===name)
          assert.equal(parts.length,materials.parts.get(name).length)
          const bounds=new T.Box3()
          for(const part of parts){
            assert.equal(part.count,school?(level?96:48):36,name+' count on floor '+level)
            part.computeBoundingBox()
            bounds.union(part.boundingBox)
          }
          const floor=school&&!level?wing.floor:0
          assert(Math.abs(bounds.min.y-floor)<.005,name+' feet')
          assert(Math.abs(bounds.max.y-floor-(name==='Desk'?.792:.887))<.005,name+' height')
          if(!school)assert.equal(set.position.y,level*jinheHeight)
        }
      }
    }
    assert(Math.abs(floorAt(key,ex,ez)-(school?0:.13))<1e-5,key+' start floor')
    const [mx,mz]=school?[wing.x+ez,wing.z-ex]:[ex+room.site[0],ez+room.site[2]]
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
    if(key==='east'||school){
      if(!school)assert.equal(root.getObjectByName('EastDesks').getObjectByName('Desk').count,264)
      // West to east, as printed on the 2024 registration map.
      const plan=school?[[],[],[2414,2413],[2401,2402]]:
        [[2424,2423,2422,2421,2420],[2415,2416,2417,2418,2419],[2412,2411,2410,2409,2408],[2403,2404,2405,2406,2407]]
      const actual=plan.map(()=>[])
      for(const [view,[name,x,z,,,level]] of Object.entries(room.views))if(view.startsWith('class')){
        assert(roomName(key,x,z,level).endsWith(name),'wrong class '+name)
        actual[level].push([school?z:x,Number(name.split(' ')[0])])
        if(school){
          const center=z-4.47
          for(const d of [-1,1])for(let i=0;i<=30;i++)
            assert(free(3.6+i*.08,center+3.694*d,level),'blocked classroom door '+[name,d,i])
          for(let i=0;i<=80;i++){
            assert(free(3.83,center-3.75+i*.1,level),'blocked side aisle '+name)
            assert(free(-3.6+i*.09,center+4.47,level),'blocked back aisle '+name)
          }
          assert(!free(4.54,center,level)&&!free(.852,center-1.273,level),'classroom wall and desk '+name)
        }
      }
      assert.deepEqual(actual.map(row=>row.sort(([a],[b])=>a-b).map(([,n])=>n)),plan)
    }
    if(key==='east'||school||key==='books'||key==='labs'||key==='senior'||key==='clinic'||key==='hall'||key==='office'){
      const {start,run,count,turn,dir=1,mid=0}=room.stairs
      const last=room.levels-1,base=school?0:key==='office'?.13:room.site[1],first=room.firstFlight||0
      assert(!free(start+dir,mid-dir,first)&&!free(start+dir,mid+dir,last),'closed top and bottom flights')
      assert(!free(start+2*dir,mid,first+1)&&!free(start+2*dir,mid+1.87,first+1),'stair rails')
      root.updateMatrixWorld(true)
      const shared=new Set(school?desks.getObjectsByProperty('isMesh',true):[])
      const slabs=root.getObjectsByProperty('isMesh',true).filter(o=>!shared.has(o)&&!o.isInstancedMesh&&!o.material.transparent)
      const down=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,.68)
      const up=new T.Raycaster(new T.Vector3(),new T.Vector3(0,1,0),0,1.7)
      function checkHeight(x,z,level){
        const y=floorAt(key,x,z,level)-(school?0:room.site[1])
        assert(free(x,z,level))
        down.ray.origin.set(x,y+.34,z)
        up.ray.origin.copy(down.ray.origin)
        const top=down.intersectObjects(slabs,false)[0]?.point.y
        assert(Math.abs(top-y)<.11,key+' floor '+[level,x,z,top,y])
        assert(!up.intersectObjects(slabs,false).length,key+' headroom '+[level,x,z])
      }
      if(school){
        for(let i=0;i<22;i++)checkHeight(wing.foot+(i+.5)*(wing.top-wing.foot)/22,wing.stairZ,0)
        for(const [name,[,,z,,,level]] of Object.entries(room.views))if(name.startsWith('class'))
          for(const d of [-1,1])checkHeight(4.54,z-4.47+3.694*d,level)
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
      const set=root.getObjectByName('EastDesks')
      for(const key of ['Bookends','DeskFan','PenCup'])assert(set.getObjectByName(key)?.count>1,key+' desk detail')
      for(const [name,count] of [['WindowDrape',120],['WallClock',20],['LouvreLight',180]])
        assert.equal(root.getObjectByName(name)?.count,count,'middle building '+name)
      const {eastBays}=exportsForTest.exports
      const down=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,.6)
      root.updateMatrixWorld(true)
      for(const [cx,w] of eastBays)for(let level=0;level<4;level++){
        const left=cx-w/2,y=level*jinheHeight
        for(const dx of [.97,2.51]){
          down.ray.origin.set(left+dx,y+.43,1.42+2.127)
          const hit=down.intersectObject(root,true)[0]
          const floor=floorAt(key,left+dx,1.42+2.127,level)-room.site[1]
          assert(Math.abs(floor-y-(dx<2?.158:0))<.001&&Math.abs(hit?.point.y-floor)<.005,'platform at '+[left,level])
        }
        for(const x of [left+1.802,left+w-1.045])for(let z=-5.5;z<=(x<cx?-.74:5.59);z+=.11)
          assert(free(x,z,level),'blocked east class door '+[x,level,z])
      }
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
    if(key==='labs'||key==='senior'||key==='east'){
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
        assert(!free(-34.29,10.4)&&!free(19.2,5.78),'bike and table')
        assert(free(-6,0)&&free(-27,12.778),'court and fitness room access')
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
        assert(Math.abs(floorAt(key,stop.x,z,level)-.13-(i+.5)*jinheHeight)<1e-6)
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
        const height=school?0:key==='arts'?.13+artsRise(px,pz):key==='office'?.13:room.site[1]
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
  assert.equal(schoolHeight(...rooms.school.views.hall.slice(1,3)),wing.floor)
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
    const centres=d<0?[13.6,20.4,27.2,34,40.8,47.6]:[9.3,17.3,25.3,33.3,41.3,49.3]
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
  for(const [cx,cz,w] of [[-78,-82,5.85],[-78,-29,6.4],[-78,13,6.4],[0,-160,10],[89.073,-67.55,5.96]])
    for(let x=cx-w;x<=cx+w;x+=.206)for(const dz of [-.758,0,.758])test('crosswalk',x,cz+dz)
  // The west sidewalk turns along the arcade wall. The garden paving begins at |x| = 20.
  for(let x=-90;x<=-69.65;x+=.18)for(const dz of [-1,0,1])test('Jinhe crosswalk',x,97.41+dz)
  for(let z=81;z<=117;z+=.18)for(const x of [-70.55,-69.65])test('west sidewalk',x,z)
  for(const dir of [-1,1])for(let r=12;r<70;r+=.275){
    const z=174-2.85*Math.cos((Math.max(r,20)-20)*.282)
    for(const dz of [-.85,0,.85])test('front garden path',dir*r,z+dz)
  }
  for(const [x,rows] of [[-148.45,[129,147,165]],[-106.04,[114.7,132.7]]])
    for(const z of rows)for(const d of [-1,1]){
      test('Jinhe court',x+d*13.9,z)
      const u=x+d*15.39
      assert(env.solids.some(([a,b,c,e])=>a<u&&u<c&&b<z&&z<e),'Jinhe hoop')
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
  for(const key of ['gym','pool']){
    const {x,z}=spots[key]
    for(let dx=.5;dx<10;dx+=.25)for(let dz=-2.5;dz<=2.5;dz+=.25)test(key+' approach',x+dx,z+dz)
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
  for(const [x,z] of [[-52,-224],[-55,-193]])assert(env.solids.some(([a,b,c,d])=>a<=x&&x<=c&&b<=z&&z<=d),'court net or bars '+[x,z])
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
