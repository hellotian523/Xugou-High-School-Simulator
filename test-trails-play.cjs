// Offline regression for the built game. Only the outdoor approach to each stop is skipped.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const {chromium}=require('playwright-core')
const {spots,rooms,outside,groundHeight}=require('./campus.js')
const target=process.argv[2]||path.join(__dirname,'index.html'),captures=process.argv[3]
const saveKey='xuzhong.3d.v7'

async function test(){
  const {trails}=await import('./trails.js')
  if(captures)fs.mkdirSync(captures,{recursive:true})
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args:['--enable-gpu','--enable-webgl','--disable-background-timer-throttling']})
  const p=await browser.newPage({viewport:{width:1140,height:680},hasTouch:true,reducedMotion:'reduce'})
  const issues=[]
  p.on('pageerror',e=>issues.push(e.message))
  p.on('console',m=>{if(m.type()==='error'||/GL_INVALID|GL_OUT_OF_MEMORY/.test(m.text()))issues.push(m.text().slice(0,180))})
  p.on('request',r=>{if(/^https?:/.test(r.url()))issues.push(r.url())})
  const key=k=>p.keyboard.press(k)
  const choose=text=>p.locator('#contents button').filter({hasText:text}).first().click()
  const state=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),saveKey)
  const trail=async()=>(await state()).club.trail
  const ready=()=>p.locator('#loading').waitFor({state:'detached',timeout:85000})
  const answers=p.locator('#contents .trail-answers button')
  async function capture(name){
    if(captures)fs.writeFileSync(path.join(captures,'trail-'+name+'.png'),await p.screenshot(),{flag:'wx'})
  }
  async function reload(save){
    await p.evaluate(s=>sessionStorage.setItem('trail-fixture',JSON.stringify(s)),save)
    await p.reload({waitUntil:'domcontentloaded',timeout:85000})
    await ready()
  }
  try{
    await p.context().setOffline(true)
    p.setDefaultTimeout(18000)
    // The game saves again on pagehide. Apply each fixture once, before the next load.
    await p.addInitScript(k=>{
      const data=sessionStorage.getItem('trail-fixture')
      if(data){sessionStorage.removeItem('trail-fixture');localStorage.setItem(k,data)}
    },saveKey)
    await p.goto(pathToFileURL(target).href,{waitUntil:'domcontentloaded',timeout:85000})
    await ready()
    await key('j')
    await capture('menu')
    const legacy=await state()
    const best=[0,0,0]
    assert.deepEqual(legacy.club.trail,{best,run:null})
    delete legacy.club.trail
    legacy.club.hoops=4
    await reload(legacy)
    await key('j')
    assert.deepEqual(await trail(),{best,run:null})
    await choose('校园定向赛')
    assert.match(await p.locator('#kicker').innerText(),/已完成 0 \/ 3 条路线/)
    await capture('routes')
    for(const [route,name] of ['新生报到','墨香寻迹','运动接力'].entries()){
      await choose(name)
      await p.locator('dialog').waitFor({state:'hidden'})
      const start=(await trail()).run
      assert.equal(start.route,route)
      assert.equal(start.index,0)
      if(route===0){
        await key('j')
        await choose('校园定向赛')
        await choose('暂停当前路线')
        const paused=await trail()
        assert.equal(paused.run.paused,true)
        await key('Escape')
        assert.equal(await p.locator('#mission').innerText(),'查看分班榜')
        await key('h')
        assert.equal(await p.locator('dialog').isVisible(),false)
        await key('q')
        await p.locator('button').filter({hasText:'领取校园卡'}).waitFor()
        assert.deepEqual(await trail(),paused)
        await capture('paused-story')
        await key('Escape')
        await key('j')
        await choose('校园定向赛')
        await capture('paused')
        await choose('继续当前路线')
        assert.equal((await trail()).run.paused,false)
        await key('h')
        await p.locator('dialog').waitFor()
        assert.match(await p.locator('#contents').innerText(),/现场作答/)
        await key('Escape')
        await reload({...legacy,club:{...legacy.club,trail:await trail()}})
        await key('h')
        assert.match(await p.locator('#contents').innerText(),/带路后可得 80 分/)
        await key('Escape')
        await key('r')
        assert.equal((await trail()).run.guided,true)
        await p.locator('#promenade.leading').waitFor()
        await key('r')
        await p.locator('#promenade.leading').waitFor({state:'detached'})
      }
      if(route===2){
        const stop=trails[route].stops[0],o=spots[stop.key],[x,z]=outside(o,1.6)
        const before=await state()
        await reload({...before,x,z,room:null,level:0,yaw:Math.atan2(o.x-x,z-o.z),pitch:0})
        await key('r')
        const stand=rooms[stop.key].spots[stop.key].stand
        await p.waitForFunction(({key,stand})=>{
          const s=JSON.parse(localStorage.getItem('xuzhong.3d.v7'))
          return s.room===key&&Math.hypot(s.x-stand[0],s.z-stand[1])<1.5
        },{key:stop.key,stand},{timeout:85000})
        assert.equal((await trail()).run.guided,true)
        await key('e')
        await answers.first().waitFor()
        assert.match(await p.locator('#contents').innerText(),/本题可得 80 分/)
        await capture('pool')
        await key('Escape')
      }
      for(const [index,stop] of trails[route].stops.entries()){
        const o=spots[stop.key],[x,z]=outside(o,1.6)
        assert.notEqual(groundHeight(x,z),null,stop.key)
        const before=await state()
        assert.equal(before.club.trail.run.index,index)
        const bridge=stop.key==='arch'
        await reload({...before,x:bridge?o.x-5:x,z,room:null,level:0,yaw:Math.atan2(o.x-x,z-o.z),pitch:0,third:bridge?false:before.third})
        assert.deepEqual(await trail(),before.club.trail)
        if(bridge){
          await key('r')
          await p.locator('#promenade.leading').waitFor()
          await p.locator('#promenade.leading').waitFor({state:'detached'})
          const arrived=await state()
          assert(arrived.pitch<-.4&&Math.hypot(arrived.x-o.x,arrived.z-o.z)<o.radius)
          assert(await p.locator('#marker').isHidden(),'到站后收起指引，避免遮住猫爪印')
          await capture('bridge')
        }
        await p.locator('#action').waitFor()
        assert(await p.locator('#marker').isHidden(),stop.title)
        if(!route&&index===1){
          await key('r')
          assert.equal((await trail()).run.guided,false)
          assert(await p.locator('dialog').isVisible())
          await key('Escape')
        }
        if(!route&&!index){
          await capture('hud')
          await key('q')
          await p.locator('#title').filter({hasText:'新生分班榜'}).waitFor()
          await key('Escape')
          assert.deepEqual(await trail(),before.club.trail)
        }
        if(index===2&&route<2){
          const progress=await trail()
          await key('j')
          await choose('课余活动')
          await choose('小橘的线索')
          await choose(route?'去东花园找暗记':'寻找小橘')
          await p.locator('#title').filter({hasText:route?'石桥暗记':'喵？'}).waitFor()
          assert.deepEqual(await trail(),progress)
          await key('Escape')
        }
        if(index===1){
          await p.setViewportSize({width:360,height:740})
          await p.locator('#quest').tap()
          await p.locator('dialog').waitFor()
          assert.match(await p.locator('#contents').innerText(),/现场作答/)
          if(!route)await capture('mobile-clue')
          if(!route)await choose('现场作答')
          else{
            await key('Escape')
            await p.locator('#action').tap()
          }
        }else if(!route&&index===2){
          await key('r')
          assert.equal((await trail()).run.guided,false)
        }else await key('e')
        await answers.first().waitFor()
        assert.equal(await answers.count(),3)
        if(!route&&!index){
          await answers.nth((stop.answer+1)%3).click()
          assert.equal((await trail()).run.misses,1)
          await capture('retry')
          await key('Escape')
          await p.reload({waitUntil:'domcontentloaded',timeout:85000})
          await ready()
          assert.equal((await trail()).run.misses,1)
          await p.locator('#action').waitFor()
          await key('e')
          const retry=await p.locator('#contents').innerText()
          assert(retry.includes(stop.hint))
          assert.match(retry,/本题可得 60 分/)
          await capture('retry-reloaded')
        }
        if(index===1){
          if(!route)await capture('mobile')
          await answers.nth(stop.answer).tap()
          await p.setViewportSize({width:1140,height:680})
        }else await answers.nth(stop.answer).press('Enter')
        if(index<2){
          await choose('下一站')
          const next=(await trail()).run
          assert.equal(next.index,index+1)
          assert.equal(next.score,(index+1)*100-(route===0?40:route===2?20:0))
          assert.equal(next.guided,false)
          assert.equal(next.misses,0)
        }
      }
      best[route]=route===0?260:280
      assert.deepEqual(await trail(),{best,run:null})
      assert.equal(await p.locator('.stamps .earned').count(),route+1)
      if(!route)await capture('finish')
      await choose('返回路线')
      console.log('PASS:',name,best[route])
    }
    assert.match(await p.locator('#kicker').innerText(),/已完成 3 \/ 3 条路线/)
    await capture('records')
    await p.setViewportSize({width:360,height:740})
    await capture('records-mobile')
    await choose('墨香寻迹')
    await key('j')
    await choose('校园定向赛')
    await choose('新生报到')
    await choose('继续当前路线')
    assert.equal((await trail()).run.route,1)
    await key('j')
    await choose('校园定向赛')
    await choose('新生报到')
    await choose('开始新路线')
    assert.equal((await trail()).run.route,0)
    await key('h')
    await choose('暂停当前路线')
    await choose('放弃当前路线')
    await choose('放弃并返回路线选择')
    assert.deepEqual(await trail(),{best,run:null})
    await p.reload({waitUntil:'domcontentloaded',timeout:85000})
    await ready()
    const s=await state()
    assert.deepEqual(s.club.trail,{best,run:null})
    assert.deepEqual([s.day,s.slot,s.log,s.done,s.club.hoops],[0,0,[],false,4])
    await key('b')
    await choose('成长与纪念册')
    assert.match(await p.locator('.tags').innerText(),/校园领航员/)
    assert.deepEqual(await p.locator('.stamps b').allTextContents(),best.map(n=>n+' 分'))
    await capture('stampbook')
    await p.setViewportSize({width:320,height:600})
    assert(await p.locator('.stamps').evaluate(el=>[el,...el.children].every(e=>e.scrollWidth<=e.clientWidth+1)))
    await p.setViewportSize({width:390,height:844})
    const [x,z]=outside(spots.friend,1.6)
    const run={route:0,index:2,score:200,misses:0,guided:false}
    for(const third of [false,true]){
      await reload({...s,x,z,third,room:null,level:0,club:{...s.club,trail:{best,run}}})
      await key('r')
      await p.locator('#promenade.leading').waitFor()
      await p.locator('#promenade.leading').waitFor({state:'detached',timeout:65000})
      const pose=await state()
      const dx=spots.cat.x-pose.x,dz=spots.cat.z-pose.z
      const lateral=dx*Math.cos(pose.yaw)+dz*Math.sin(pose.yaw)
      assert(Math.hypot(dx,dz)<2.8&&pose.pitch<-.4)
      assert(third?lateral>.7&&lateral<1.45:Math.abs(lateral)<.01)
      await capture(third?'cat-shoulder':'cat-first')
    }
    assert.deepEqual(issues,[])
    console.log('PASS: legacy saves, quest controls, retry, guidance, touch, reload and timetable isolation')
  }catch(error){
    console.error('Last screen',await p.locator('#contents').innerText().catch(()=>''),issues)
    throw error
  }finally{await browser.close()}
}
test().catch(error=>{console.error(error);process.exitCode=1})
