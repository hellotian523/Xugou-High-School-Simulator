const path=require('node:path')
const assert=require('node:assert/strict')
const esbuild=require('esbuild')

// Assemble the actual scene offline, using a no-op drawing surface for materials.
// Nothing from this test entry point is included in the game.
const output=esbuild.buildSync({
  stdin:{contents:"export {makeWorld} from './architecture.js';export {surfaces} from './model.js';export {constructRoom} from './interiors.js';export {walker} from './people.js';export * from './campus.js'",resolveDir:__dirname},
  platform:'node',nodePaths:(process.env.NODE_PATH||'').split(path.delimiter).filter(Boolean),external:['three'],
  format:'cjs',bundle:true,write:false,loader:{'.jpg':'empty','.hdr':'empty','.png':'empty'}
})
const image={data:new Uint8ClampedArray(1536*256*4)}
const dummy=new Proxy({},{get:(_,key)=>key==='getImageData'||key==='createImageData'?()=>image:()=>dummy})
const exportsForTest={exports:{}}
new Function('require','module','document',output.outputFiles[0].text)(require,exportsForTest,{createElement:()=>({getContext:()=>dummy})})
const {makeWorld,surfaces,places,spots,zone,groundHeight,anchors,lane,approach,plaza}=exportsForTest.exports
const T=require('three')
const {navigatorFor,cameraReach,insidePath}=require('./navigation.js')
const {schoolHeight,wing,schoolViews,routeToClass,inWing,constructRoom,rooms}=exportsForTest.exports

async function check(){
  const group=new T.Group()
  const tex=new Proxy({},{get:()=>new T.Texture()})
  const env=await makeWorld(group,surfaces(tex),async()=>{},false)
  let triangles=0,meshes=0
  group.traverse(object=>{
    if(!object.isMesh)return
    const g=object.geometry
    meshes++
    triangles+=(g.index||g.attributes.position).count/3
    g.computeBoundingBox()
    assert(g.boundingBox.min.toArray().every(Number.isFinite),'invalid mesh')
  })
  console.log({meshes,triangles,trees:env.trees.length,shrubs:env.hedges.length,solids:env.solids.length})
  const problems=[]
  const wall=[[-.5,1,.5,2]]
  assert.equal(cameraReach(wall,0,0,0,-3),1)
  assert(Math.abs(cameraReach(wall,0,0,0,3)-.793/3)<1e-6)
  const player=new T.Group()
  const walkPlayer=exportsForTest.exports.walker(player,surfaces(tex))
  const rig=player.children[0],feet=[3,5].map(i=>rig.children[i].children[0])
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
  for(const key of ['hall','dorm','books']){
    const room=rooms[key],{solids,seated,root}=constructRoom(new T.Group(),key,surfaces(tex))
    assert(env.shells[key].parent===group)
    const targets=Object.values(room.spots)
    const [,ex,ez]=room.views.entry
    assert(Math.abs(floorAt(key,ex,ez)-.13)<1e-5,key+' start floor')
    assert(Math.hypot(ex+room.site[0]-spots[key].x,ez+room.site[2]-spots[key].z)<3.5,key+' door alignment')
    root.traverse(obj=>{
      if(!obj.isMesh)return
      const bounds=obj.isInstancedMesh?obj:obj.geometry
      bounds.computeBoundingBox()
      assert(bounds.boundingBox.min.toArray().every(Number.isFinite),key+' invalid geometry')
    })
    const free=(x,z)=>inRoom(key,x,z)&&!solids.some(([a,b,c,d])=>x>a-.3&&x<c+.3&&z>b-.3&&z<d+.3)
      &&!targets.some(o=>o.id&&Math.hypot(x-o.x,z-o.z)<.62)
    for(const [label,x,z] of Object.values(room.views)){
      assert(free(x,z),'blocked view '+label)
      for(const target of targets){
        const msg=label+' -> '+target.name
        assert(free(...target.stand),'blocked stop '+msg)
        const steps=insidePath(room,{x,z},target.stand,free)
        assert(steps,'no route '+msg)
        let px=x,pz=z
        for(const [u,v,yaw,pitch] of steps){
          assert([u,v,yaw,pitch].every(Number.isFinite))
          const n=Math.ceil(Math.hypot(u-px,v-pz)/.033)
          let last=floorAt(key,px,pz)
          for(let i=1;i<=n;i++){
            const a=px+(u-px)*i/n,b=pz+(v-pz)*i/n
            assert(free(a,b),'collision '+msg)
            const floor=floorAt(key,a,b)
            assert(Math.abs(floor-last)<.025,'unexpected step '+msg)
            last=floor
          }
          px=u;pz=v
        }
        assert(Math.hypot(px-target.x,pz-target.z)<(target.radius||2.8),msg)
        assert(Math.abs(floorAt(key,px,pz)-room.site[1])<1e-5,msg+' floor')
        assert(insidePath(room,{x:px,z:pz},[ex,ez],free),'no return '+msg)
        indoorRoutes++
      }
    }
    console.log(key,{solids:solids.length,seated:seated.length,indoorRoutes})
  }
  const school=constructRoom(new T.Group(),'school',surfaces(tex))
  const {foyer,hall,lab}=schoolViews
  assert.equal(schoolHeight(...foyer),0)
  assert.equal(schoolHeight(...hall),wing.floor)
  assert.equal(school.seated.length,13)
  function indoor(x,z){
    const hit=school.solids.find(([a,b,c,d])=>x>a-.3&&x<c+.3&&z>b-.3&&z<d+.3)
    if(hit||!inWing(x,z)||Object.values(rooms.school.spots).some(o=>o.id&&Math.hypot(o.x-x,o.z-z)<.62))
      problems.push(['indoor',x,z,hit])
  }
  for(const pose of Object.values(schoolViews))indoor(...pose)
  for(const path of [[foyer,...routeToClass(...foyer)],[hall,...routeToClass(...hall)],
    [hall,[6,-6.646],[lab[0],-6.646],lab],[hall,[6,-3.7],[2,-3.7]]]){
    let [px,pz]=path[0]
    for(const [x,z] of path.slice(1)){
      const steps=Math.ceil(Math.hypot(x-px,z-pz)/.05)
      for(let i=1;i<=steps;i++)indoor(px+(x-px)*i/steps,pz+(z-pz)*i/steps)
      px=x;pz=z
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
  for(const key of ['dorm','books','hall','school']){
    test('leave '+key,...outside(spots[key],4))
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
  const navigate=navigatorFor(env.solids)
  const goals=['board','school','hall','field','books','dorm','friend','captain','poet']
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
check().catch(e=>{console.error(e.message);process.exitCode=1})
