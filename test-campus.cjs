// Exercise the actual offline map, held movement keys, landing saves and independent wings.
const assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const {rooms,spots,roomName,outside,worldPose}=require('./campus.js')
const target=process.env.CAMPUS_TEST_HTML||process.argv[2]||path.join(__dirname,'index.html')
const saveKey='xuzhong.3d.v7'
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
      const [name,x,z,,,level=0]=r.interiorUnknown?r.views['floor'+(r.levels-1)]:r.plan?r.views[r.cells.at(-1).view]:r.views.duty
      await map(name)
      const saved=await state()
      assert.equal(level,r.levels-1)
      assert.deepEqual([saved.room,saved.level,saved.x,saved.z],[id,level,x,z])
      assert.equal(await label(),roomName(id,x,z,level))
      if(r.interiorUnknown){
        await map(r.views.floor0[0])
        const outside=await guide('x')
        assert.equal(outside.room,null,'5号公寓只能从可确认的首层入口离开')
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
      console.log('PASS',id,name)
    }
    assert.equal(count,23)
    await map('走进图书馆')
    await map(rooms.books.views.unit409[0])
    const exit=await guide('x')
    assert.deepEqual([exit.room,exit.x,exit.z],[null,...outside(spots.books)])
    assert.deepEqual(issues,[])
    console.log('PASS offline wings, east library stair and lobby, no requests or WebGL issues')
  }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
