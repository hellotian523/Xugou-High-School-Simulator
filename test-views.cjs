// Render the comparison cameras from source, optionally saving to a new directory.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {createHash}=require('node:crypto')
const {chromium}=require('playwright-core')
const original=require('./preview/remodel-cameras.json')
const compare=require('./preview/campus-cameras.json')
const floors=require('./preview/floor-cameras.json')
const baseline=process.argv.includes('--baseline')
const source=baseline?require('node:child_process').execFileSync('git',['rev-parse','--path-format=absolute','--git-common-dir'],{encoding:'utf8'}).trim()+'/..':__dirname
const focus=require('./preview/revision-cameras.json')
const detail=require('./preview/detail-cameras.json')
const sweep=process.argv.includes('--sweep')
const approach=sweep||process.argv.includes('--approach')
const views=approach?{}:process.argv.includes('--details')?detail:process.argv.includes('--revision')?focus:process.argv.includes('--floors')?floors:{...original,...compare,...baseline?{}:{...floors,...focus,...detail}}
if(baseline)views.home.level=0
else for(const pose of [...Object.values(original),...Object.values(compare)]){
  if(pose.room==='east'){
    if(pose===original.class){pose.x=11.78;pose.yaw=Math.PI/2}
    pose.z=-pose.z
  }
  if(pose.room==='school'||pose.room==='books'&&(pose.level||pose.x>=-15.1||pose.z>=6.02))pose.level=(pose.level||0)+1
  if(pose.room==='office'&&pose.x>4.28)pose.level=1
}

// Keep the historical JSON usable for --baseline. Only the candidate shares one
// coordinate system between the wings. The shell stayed put as the bays moved.
function teachingCameras({rooms,eastBays,eastDoorInsets}){
  const oldBays=[[-22.67,13.8],[-3.105,9.33],[6.225,9.33],[15.555,9.33],[24.885,9.33]]
  for(const [key,p] of Object.entries(views)){
    if(p.room!=='school'&&p.room!=='east')continue
    if(key==='school-lab'){
      // The former lab key now looks through the opening of the unassigned west shell.
      Object.assign(p,{x:-34.65,z:5.32,yaw:0,pitch:-.06,level:1})
      continue
    }
    const target={'school-ground':'entry',corridor:'westFloor1','bamboo-upstairs':'mainStair'}[key]
    if(target){
      const [,x,z,yaw,pitch,level]=rooms[p.room].views[target]
      Object.assign(p,{x,z,yaw,pitch,level})
      continue
    }
    if(/^view-|^bamboo-(stand|column|rail|lobby|end|wall|trim|lamp|floor)/.test(key)){
      p.x+=34.774
      if(key==='bamboo-lobby')p.yaw=1.15
      continue
    }
    const i=oldBays.findIndex(([cx,w])=>Math.abs(p.x-cx)<=w/2+.0001)
    assert(i>=0,'Unmapped teaching camera '+key)
    const [cx,w]=oldBays[i],[center,width]=eastBays[i]
    const side=p.x<cx?-1:1,edge=w/2-Math.abs(p.x-cx)
    const oldInset=side<0?1.045:1.802,inset=eastDoorInsets[side<0?0:1]
    // Preserve door close-ups, sightlines along the side walls and the central window.
    if(p.z>1.5&&Math.abs(edge-oldInset)<.65)p.x=center+side*(width/2-inset+oldInset-edge)
    else if(edge<2.5)p.x=center+side*(width/2-edge)
    else p.x=center+p.x-cx
    // Keep the board clear of the character beside it and frame the narrower podium.
    if(key==='board-sill'||key==='review-front-row')p.z+=1.08
    if(key==='review-keys'||key==='review-papers')p.pitch=-1.18
    if(key==='review-seat-view')p.yaw=2.06
  }
}

function approaches({rooms,portals,localPose,groundHeight},solids){
  const counters={}
  function clear({x,z}){
    return groundHeight(x,z)!==null&&!solids.some(([a,b,c,d])=>a-.301<x&&x<c+.301&&b-.301<z&&z<d+.301)
  }
  for(const door of portals){
    const {key,face,x,z}=door
    const id=key+(counters[key]=(counters[key]||0)+1)
    const wing=rooms[key].plan||rooms[key].parentKey
    if(!sweep&&wing&&!['dorm','house8','gateWest','podiumNorth','roundHouse'].includes(key))continue
    const distances=[9,0]
    if(key==='arts')distances.unshift(x-57)
    if(key==='jinhe'&&!face)distances.unshift(29)
    if(sweep)distances.unshift(wing?14:key==='arts'||key==='jinhe'?32:21)
    if(sweep&&!baseline&&door.crossing){
      // Straddle the old 11 m reveal radius both on the door centreline and on
      // the south-gate tour axis. The latter is offset from the doorway.
      for(const [axis,px] of [['centre',x],['tour',0]])for(const side of [1,-1]){
        const dz=Math.sqrt((11+side*.0005)**2-(px-x)**2)
        const p={x:px,z:z+(door.north?-dz:dz),yaw:door.north?Math.PI:0,pitch:.112}
        assert(clear(p),'Obstructed crossing camera '+id+' '+axis)
        views[id+'-11-'+axis+(side===1?'-far':'-near')]={phase:0,third:false,...p}
      }
    }
    // Follow the closest unobstructed approach. A straight line can put the lens inside a tree or a raised planter.
    for(const d of distances){
      const pos=(yaw,r)=>({x:x-Math.sin(yaw)*r,z:z+Math.cos(yaw)*r,yaw,pitch:d?.165:.013})
      let yaw=door.north?Math.PI:-face*Math.PI/2
      if(d){
        const angles=[yaw]
        for(let i=1;i<=18;i++)angles.push(yaw-i*.08,yaw+i*.08)
        yaw=angles.find(a=>clear(pos(a,d)))
        assert(Number.isFinite(yaw),'No clear approach '+id+' '+d)
      }
      for(const side of [1,-1]){
        const delta=d+side*.0005,p=pos(yaw,delta)
        const suffix=side===1?'far':'near'
        views[id+'-'+Math.round(d)+'-'+suffix]={phase:0,...delta<0?localPose(key,p,door.level):p}
        if(!d&&sweep){
          const out={...p,yaw:yaw+Math.PI-.22}
          views[id+'-exit-'+suffix]={phase:3,...delta<0?localPose(key,out,door.level):out}
        }
      }
    }
  }
  if(sweep)assert.equal(Object.keys(counters).length,Object.keys(rooms).length)
  if(sweep&&!baseline)assert.equal(portals.filter(p=>p.crossing).length,2,'Both ends of the middle passage')
}

async function test(){
  const campus=await import('./campus.js')
  const {rooms}=campus
  if(!baseline&&!approach)teachingCameras(campus)
  const dest=process.argv.slice(2).find(arg=>!arg.startsWith('--'))
  const only=process.argv.find(arg=>arg.startsWith('--only='))?.slice(7).split(',')
  if(only){
    assert(!approach&&!baseline,'Select fixed cameras only')
    for(const key of only)assert(Object.hasOwn(views,key),'Unknown camera '+key)
  }
  assert.equal(Object.keys(original).length,25)
  assert(Object.keys(compare).length>=13)
  for(const [key,pose] of Object.entries(views)){
    assert.match(key,/^[a-zA-Z0-9-]+$/)
    assert(pose.room==null||Object.hasOwn(rooms,pose.room),key)
    assert([pose.x,pose.z,pose.yaw,pose.pitch,pose.phase].every(Number.isFinite),key)
    if(pose.aerial){
      const {angle,cx,cz,tilt,radius}=pose.aerial
      assert([angle,cx,cz,tilt,radius].every(Number.isFinite)&&radius>0,key)
    }
  }
  if(dest)fs.mkdirSync(dest)
  const scene=await require('esbuild').build({
    entryPoints:[path.join(source,'scene.js')],bundle:true,globalName:'campus',write:false,
    nodePaths:[path.join(__dirname,'node_modules')],
    target:'es2022',loader:{'.jpg':'dataurl','.png':'dataurl','.hdr':'binary','.glb':'binary'}
  })
  const chrome=process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'
  const browser=await chromium.launch({headless:true,executablePath:chrome,args:['--enable-gpu','--enable-webgl','--disable-background-timer-throttling']})
  try{
    const page=await browser.newPage({viewport:{width:1280,height:800}})
    const issues=[],seen=new Set()
    page.on('pageerror',e=>issues.push(e.message))
    page.on('console',m=>{if(m.type()==='error'||/GL_INVALID|GL_OUT_OF_MEMORY/.test(m.text()))issues.push(m.text().slice(0,240))})
    page.on('request',r=>{if(r.url().startsWith('http'))issues.push('Network request '+r.url())})
    await page.context().setOffline(true)
    await page.setContent('<style>*{margin:0}canvas{display:block;width:100vw;height:100vh}</style><canvas></canvas>')
    await page.addScriptTag({content:scene.outputFiles[0].text})
    await page.evaluate(async()=>{
      window.model=await campus.createCampus(document.querySelector('canvas'),async()=>{})
      model.setClock('07:20')
    })
    if(approach){
      approaches(campus,await page.evaluate(()=>model.solids(null)))
      await page.evaluate(()=>window.measure=true)
    }
    const jumps=[]
    for(const key of only||Object.keys(views).sort((a,b)=>approach?a.localeCompare(b,'en',{numeric:true}):0)){
      const pose=views[key]
      const url=await page.evaluate(data=>{
        const canvas=document.querySelector('canvas')
        model.render({time:2.75,still:true,room:null,third:false,...data})
        const gl=canvas.getContext('webgl2')
        if(gl.isContextLost()||gl.getError())throw Error('WebGL render failed')
        const ctx=new OffscreenCanvas(32,20).getContext('2d')
        ctx.drawImage(canvas,0,0,32,20)
        const pixels=new Uint32Array(ctx.getImageData(0,0,32,20).data.buffer)
        if(new Set(pixels).size<32)throw Error('Blank or flat frame '+JSON.stringify(data))
        if(window.measure){
          const sample=new OffscreenCanvas(320,200).getContext('2d')
          sample.imageSmoothingQuality='high'
          sample.drawImage(canvas,0,0,320,200)
          const pixels=sample.getImageData(0,0,320,200).data
          if(window.before){
            let changed=0,total=0
            for(let i=0;i<pixels.length;i+=4){
              const diff=(Math.abs(pixels[i]-before[i])+Math.abs(pixels[i+1]-before[i+1])+Math.abs(pixels[i+2]-before[i+2]))/3
              if(diff>24)changed++
              total+=diff
            }
            window.delta=[changed/640,total/64000]
            window.before=null
          }else window.before=pixels
        }
        return canvas.toDataURL('image/jpeg',.945)
      },pose)
      const jpg=Buffer.from(url.split(',')[1],'base64')
      const hash=createHash('sha256').update(jpg).digest('hex')
      assert(jpg.length>7000&&(approach||!seen.has(hash)),'Empty or duplicate view '+key)
      if(approach&&key.endsWith('-near')){
        const [changed,mean]=await page.evaluate(()=>window.delta)
        console.log(key,changed.toFixed(2)+'%',mean.toFixed(2))
        if(changed>1.5||mean>1.2)jumps.push(key)
      }
      seen.add(hash)
      if(dest)fs.writeFileSync(path.join(dest,key+'.jpg'),jpg,{flag:'wx'})
    }
    assert.deepEqual(issues,[])
    if(approach)assert.equal(await page.evaluate(()=>window.before),null,'Unpaired frame')
    assert.deepEqual(jumps,[],'Visible jumps across 1 mm of travel')
    console.log('PASS',seen.size,'distinct offline views')
  }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
