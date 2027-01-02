// Exercise the actual offline map, held movement keys, landing saves and independent wings.
const assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const fs=require('node:fs')
const {rooms,spots,roomName,outside,worldPose}=require('./campus.js')
const target=process.argv[2]||process.env.TEST_HTML||path.join(__dirname,'index.html')
const house9Shots=process.env.HOUSE9_SHOTS
const house9ShotPrefix=process.env.HOUSE9_SHOT_PREFIX||'house9-physical-02'
if(house9Shots)for(const suffix of ['outside','inside','exit'])assert(!fs.existsSync(path.join(house9Shots,house9ShotPrefix+'-'+suffix+'.png')),'Refusing to replace house9 screenshot')
const saveKey='xuzhong.3d.v7'
const candidateTarget=path.resolve(target)!==path.join(__dirname,'index.html')
async function test(){
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args:['--enable-gpu','--enable-webgl','--disable-background-timer-throttling']})
  try{
    const page=await browser.newPage({viewport:{width:1100,height:690},reducedMotion:'reduce'})
    const issues=[]
    page.on('pageerror',e=>issues.push(e.message))
    page.on('console',m=>{if(m.type()==='error'||/GL_INVALID|GL_OUT_OF_MEMORY/.test(m.text()))issues.push(m.text().slice(0,180))})
    page.on('request',r=>{if(/^https?:/.test(r.url()))issues.push(r.url())})
    await page.context().setOffline(true)
    page.setDefaultTimeout(30000)
    page.setDefaultNavigationTimeout(120000)
    const key=k=>page.keyboard.press(k)
    const state=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),saveKey)
    const label=()=>page.locator('#place span').innerText()
    const ready=()=>page.locator('#loading').waitFor({state:'detached',timeout:85000})
    async function map(name){
      await key('m')
      await page.locator('#contents').getByRole('button',{name,exact:true}).click()
    }
    async function hold(dir,enter){
      await page.keyboard.down(dir)
      try{
        await page.waitForFunction(({k,enter})=>!!JSON.parse(localStorage.getItem(k)).room===enter,{k:saveKey,enter})
      }finally{await page.keyboard.up(dir)}
      return state()
    }
    async function holdFor(dir,ms){
      await page.keyboard.down(dir)
      try{await page.waitForTimeout(ms)}finally{await page.keyboard.up(dir)}
      return state()
    }
    async function guide(k){
      await key(k)
      await page.locator('#promenade.leading').waitFor()
      await page.locator('#promenade.leading').waitFor({state:'detached',timeout:180000})
      return state()
    }
    await page.goto(pathToFileURL(target).href)
    await ready()
    await key('c')
    await map('南门东值班室西门外')
    const start=await state()
    const inside=await hold('w',true)
    assert.equal(inside.room,'gateEast')
    const end=await hold('s',false)
    for(const pos of [inside,end]){
      const w=worldPose(pos)
      assert.equal(w.yaw,start.yaw)
      assert.equal(w.pitch,start.pitch)
      assert(Math.abs(w.z-start.z)<1e-6&&Math.abs(w.x-spots.gateEast.x)<.23,'physical crossing')
    }
    console.log('PASS W/S through the gatehouse in both directions')
    let count=0
    for(const [id,r] of Object.entries(rooms)){
      if(!r.booth&&r.parentKey!=='stand'&&(!r.plan||id==='dorm'))continue
      await map('走进'+spots[id].name)
      assert.equal((await state()).room,id)
      let name,x,z,level=0
      if(id==='house9'){
        if(candidateTarget){
          assert.deepEqual(Object.keys(r.views),['entry'])
          const [outsideX,outsideZ]=outside(spots[id])
          await page.addInitScript(({key,x,z})=>{
            const prior=JSON.parse(localStorage.getItem(key))
            localStorage.setItem(key,JSON.stringify({...prior,room:null,x,z,yaw:0,pitch:0,level:0,layout:4}))
          },{key:saveKey,x:outsideX,z:outsideZ})
          await page.reload();await ready()
          assert.equal((await state()).room,null)
          if(house9Shots)await page.screenshot({path:path.join(house9Shots,house9ShotPrefix+'-outside.png')})
          const entered=await hold('w',true)
          assert.equal(entered.room,id)
          // Ordinary movement is not persisted until a room transition.
          const inside=await holdFor('w',1800)
          assert.equal(inside.room,id)
          assert.equal(await label(),'9号公寓 · 未知内部')
          if(process.env.HOUSE9_FPS){
            const frameStats=await page.evaluate(()=>new Promise(resolve=>{
              const intervals=[];let last
              function frame(now){
                if(last!==undefined)intervals.push(now-last)
                last=now
                if(intervals.length<120)return requestAnimationFrame(frame)
                intervals.sort((a,b)=>a-b)
                resolve({medianMs:intervals[60],p95Ms:intervals[113],fps:1000/intervals[60]})
              }
              requestAnimationFrame(frame)
            }))
            console.log('HOUSE9_FRAME_STATS',JSON.stringify(frameStats))
          }
          if(house9Shots)await page.screenshot({path:path.join(house9Shots,house9ShotPrefix+'-inside.png')})
          await hold('s',false)
          const exited=await holdFor('s',1800)
          assert.equal(exited.room,null)
          const outsideDistance=exited.z-(outsideZ-4)
          assert(exited.z>outsideZ-4&&outsideDistance<1.5,'S exits house9 through the same doorway')
          if(house9Shots)await page.screenshot({path:path.join(house9Shots,house9ShotPrefix+'-exit.png')})
          console.log('PASS physical W entry, interior W movement, and S exit through the same doorway')
        }else console.log('PASS legacy root-index house9 entry compatibility baseline')
      }else{
        const pose=r.plan?r.views[r.cells.at(-1).view]:r.views.duty
        ;[name,x,z]=pose
        level=pose[5]??0
        await map(name)
        const saved=await state()
        assert.equal(level,r.levels-1)
        assert.deepEqual([saved.room,saved.level,saved.x,saved.z],[id,level,x,z])
        assert.equal(await label(),roomName(id,x,z,level))
      }
      if(id==='house8'){
        await page.reload()
        await ready()
        assert.equal(await label(),roomName(id,x,z,level))
        assert.equal((await state()).level,level)
        await key('x')
        await page.locator('#promenade.leading').waitFor()
        await page.waitForFunction(()=>document.querySelector('#place span').innerText.includes('楼梯间'),null,{timeout:60000})
        await key('Escape')
        const stairs=await state()
        assert.equal(stairs.room,id)
        await page.reload()
        await ready()
        const resumed=await state()
        assert.deepEqual([resumed.x,resumed.z,resumed.level],[stairs.x,stairs.z,stairs.level])
        const home=await guide('x')
        assert.deepEqual([home.room,home.x,home.z],[null,...outside(spots[id])])
        const entered=await guide('g')
        assert.equal(entered.room,id)
        assert.equal(entered.level,0)
        console.log('PASS stairs, pause, reload, X and G')
      }
      if(id==='store'){
        for(const k of ['unit107','unit108']){
          const [title]=r.views[k]
          await map(title)
          assert.equal(await label(),title)
        }
      }
      assert.equal(await page.evaluate(()=>document.getElementById('world').getContext('webgl2').getError()),0)
      count++
      console.log('PASS',id,name||r.name)
    }
    assert.equal(count,23)
    if((await state()).room){
      const outdoor=await guide('x')
      assert.equal(outdoor.room,null,'leave last indoor space before opening the campus map')
    }
    await key('m')
    const libraryEntry=page.locator('#contents').getByRole('button',{name:'走进图书馆',exact:true})
    await libraryEntry.waitFor({state:'visible'})
    await libraryEntry.focus()
    await key('Enter')
    await map(rooms.books.views.unit409[0])
    const exit=await guide('x')
    assert.deepEqual([exit.room,exit.x,exit.z],[null,...outside(spots.books)])
    assert.deepEqual(issues,[])
    console.log('PASS offline wings, east library stair and lobby, no requests or WebGL issues')
  }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
