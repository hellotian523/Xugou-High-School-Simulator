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
const views=process.argv.includes('--floors')?floors:{...original,...compare,...baseline?{}:floors}
if(baseline)views.home.level=0
else for(const pose of [...Object.values(original),...Object.values(compare)]){
  if(pose.room==='school'||pose.room==='books'&&(pose.level||pose.x>=-15.1||pose.z>=6.02))pose.level=(pose.level||0)+1
  if(pose.room==='office'&&pose.x>4.28)pose.level=1
}

async function test(){
  const {rooms}=await import('./campus.js')
  const dest=process.argv[2]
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
    for(const [key,pose] of Object.entries(views)){
      const url=await page.evaluate(data=>{
        const canvas=document.querySelector('canvas')
        model.render({time:2.75,still:true,room:null,third:false,...data})
        const gl=canvas.getContext('webgl2')
        if(gl.isContextLost()||gl.getError())throw Error('WebGL render failed')
        const ctx=new OffscreenCanvas(32,20).getContext('2d')
        ctx.drawImage(canvas,0,0,32,20)
        const pixels=new Uint32Array(ctx.getImageData(0,0,32,20).data.buffer)
        if(new Set(pixels).size<32)throw Error('Blank or flat frame')
        return canvas.toDataURL('image/jpeg',.945)
      },pose)
      const jpg=Buffer.from(url.split(',')[1],'base64')
      const hash=createHash('sha256').update(jpg).digest('hex')
      assert(jpg.length>7000&&!seen.has(hash),'Empty or duplicate view '+key)
      seen.add(hash)
      if(dest)fs.writeFileSync(path.join(dest,key+'.jpg'),jpg,{flag:'wx'})
    }
    assert.deepEqual(issues,[])
    console.log('PASS',seen.size,'distinct offline views')
  }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
