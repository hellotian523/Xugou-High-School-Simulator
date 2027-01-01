// Run with Node and playwright-core on NODE_PATH. No dependencies are used by the game.
const assert = require('node:assert/strict')
const { chromium } = require('playwright-core')
const { pathToFileURL } = require('node:url')
const path = require('node:path')
const fs = require('node:fs')
const target = process.argv[2] || path.join(__dirname,'index.html')
const chrome = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const storageKey = 'xuzhong.3d.v7'
const captures = process.env.CAMPUS_SCREENSHOTS
async function test() {
  const {spots,places,lane,groundHeight,rooms,outside,roomName}=await import('./campus.js')
  for(const [name,,x,z] of places)assert.notEqual(groundHeight(x,z),null,name)
  for(const [key,{x,z}] of Object.entries(spots))assert.notEqual(groundHeight(x,z),null,key)
  for(const n of [2,3,4]){
    let distance=0,previous=lane(0,n)
    for(let i=1;i<=1000;i++){
      const next=lane(i/10,n)
      assert.notEqual(groundHeight(next.x,next.z),null)
      distance+=Math.hypot(next.x-previous.x,next.z-previous.z)
      previous=next
    }
    assert(Math.abs(distance-100)<.2,'track length on lane '+n)
  }
  const browser=await chromium.launch({headless:true,executablePath:chrome,args:['--enable-gpu','--enable-webgl','--disable-background-timer-throttling']})
  try {
    const page=await browser.newPage({viewport:{width:1366,height:768}})
    await page.context().setOffline(true)
    const issues=[]
    page.on('pageerror',e=>issues.push(e.message))
    page.on('console',m=>{if(m.type()==='error'||/GL_INVALID|GL_OUT_OF_MEMORY/.test(m.text()))issues.push(m.text().slice(0,240))})
    page.on('request',r=>{if(r.url().startsWith('http'))issues.push('Network request '+r.url())})
    page.setDefaultTimeout(22000)
    const shot=async name=>{
      if(!captures)return
      await page.waitForTimeout(220)
      await page.screenshot({path:path.join(captures,'v11-'+name+'.png')})
    }
    const click=selector=>page.locator(selector).first().click()
    const choose=label=>page.locator('#contents button').filter({hasText:label}).first().click()
    const press=key=>page.keyboard.press(key)
    const close=()=>press('Escape')
    const state=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),storageKey)
    const ready=async()=>{
      await page.locator('#loading').waitFor({state:'detached',timeout:58000})
      assert.equal(await page.evaluate(()=>document.getElementById('world').getContext('webgl2').getError()),0)
    }
    const expectTitle=title=>page.locator('#title').filter({hasText:title}).waitFor()
    const mission=async()=>{await click('#quest');await page.locator('dialog').waitFor()}
    async function report(){
      await expectTitle('下一个安排')
      const {day,slot,stats}=await state()
      assert(stats.every(x=>x>=0&&x<=100))
      if(day===0&&slot===1)assert.equal(await page.locator('#contents .box p').innerText(),'中楼东翼一层 · 2421 班讲台')
      console.log('Day '+(day+1)+', step '+slot+': '+stats)
      await choose('先自由逛逛')
    }
    async function quiz(keys){
      for(const key of keys){
        await choose(key+'　')
        await click('#contents .primary')
      }
      await report()
    }
    async function mapTo(name){
      await press('m');await click('.destination:has-text("'+name+'")')
    }
    async function nearby(name){
      await press('m');await choose(name)
      await page.locator('dialog').waitFor()
    }
    try {
      await page.goto(pathToFileURL(target).href)
      await ready()
      assert.equal(await page.locator('#place span').innerText(),'南校门')
      assert.equal(await page.locator('#marker').getAttribute('data-side'),'bearing')
      for(const third of [false,true]){
        await press('c')
        assert.equal((await state()).third,third)
        assert.equal(await page.locator('#perspective').getAttribute('aria-pressed'),String(third))
      }
      for(const key of ['books','dorm','hall']){
        await press('m');await choose('走进'+spots[key].name)
        assert.equal((await state()).room,key)
        await close()
        const out=await state()
        assert.deepEqual([out.x,out.z],outside(spots[key]))
        await mapTo('南校门')
      }
      await press('m');await choose('看北侧雕塑')
      assert.equal(await page.locator('#place span').innerText(),'下沉广场')
      for(const [name,button] of [['田径场','从球门后看主席台'],['艺术馆','艺术馆西路口']]){
        await mapTo(name)
        await press('m');await choose(button)
        assert.equal(await page.locator('#place span').innerText(),name)
      }
      await mapTo('南校门')
      await press('t')
      assert.equal(await page.locator('#previewTime').innerText(),'晴昼')
      await click('#timeToggle')
      assert.equal(await page.locator('#previewTime').innerText(),'夕照')
      assert.equal(await page.locator('#clock').innerText(),'07:20')
      for(let step=0;step<3;step++)await press('t')
      assert.equal(await page.locator('#previewTime').innerText(),'')
      await shot('campus')
      await page.keyboard.down('w');await page.waitForTimeout(430);await page.keyboard.up('w')
      await page.keyboard.down('ArrowLeft');await page.waitForTimeout(350);await page.keyboard.up('ArrowLeft')
      await press('b');await choose('拍纪念照')
      const download=page.waitForEvent('download')
      await choose('保存到本机')
      const file=await download
      assert(fs.statSync(await file.path()).size>20000)
      const fullSize=page.waitForEvent('download')
      await choose('保存无边框原图')
      const data=fs.readFileSync(await (await fullSize).path())
      assert.equal(data.readUInt32BE(16),1366)
      assert.equal(data.readUInt32BE(20),768)
      await close()
      await page.reload();await ready()
      const moved=await state()
      assert(moved.z<231 && moved.yaw<0,'walking or rotation was not restored')
      await press('f')
      await page.locator('#atlas').waitFor()
      await shot('flight')
      await click('#overhead')
      await click('#labels')
      assert.equal(await page.locator('.pin:visible').count(),0)
      await click('#hour')
      await click('#nearer');await click('#farther')
      await shot('above')
      const imageReady=page.waitForEvent('download')
      await click('#airShot')
      assert(fs.statSync(await (await imageReady).path()).size>30000)
      await click('#orient');await click('#labels')
      await page.locator('.pin:visible').nth(15).waitFor()
      assert.equal(await page.locator('.pin:visible').count(),16)
      await page.locator('.pin').filter({hasText:'下沉广场'}).click()
      assert.equal(await page.locator('#place span').innerText(),'下沉广场')
      await click('#map');await shot('map');await choose('小橘')
      await choose('蹲下来');await close()
      assert((await state()).items.includes('fish'))
      await mapTo('图书馆');await nearby('银杏书签');await expectTitle('发现了');await close()
      await press('b');await choose('归还书签');await choose('还给她');await close()
      assert((await state()).items.includes('photo'))
      await mapTo('田径场');await nearby('蓝色水壶');await expectTitle('发现了');await close()
      await nearby('高远');await choose('归还水壶');await close()
      assert((await state()).items.includes('thanks'))
      await mapTo('学生公寓');await nearby('旧照片');await expectTitle('发现了');await close()
      await mission();await choose('领取校园卡');await report()
      await page.reload();await ready();assert.equal((await state()).slot,1)
      // The east entrance serves the same story classroom without an outdoor detour.
      await press('m');await choose('走进中楼东翼');await press('r')
      await page.locator('#promenade.leading').waitFor()
      await page.locator('#promenade.leading').waitFor({state:'detached',timeout:90000})
      const lesson=await state()
      assert.deepEqual([lesson.room,lesson.level,lesson.x,lesson.z],['east',0,...rooms.school.spots.school.stand])
      assert.equal(await page.locator('#place span').innerText(),'东翼一层 · 2421 班')
      await press('e');await choose('课余活动');await expectTitle('课堂练习');await close()
      assert.equal((await state()).slot,1)
      await mission();assert.equal((await state()).room,'east')
      await shot('class');await quiz(['A','B','C'])
      await mission();await shot('food');await choose('刀削面');await report()
      await mission();await shot('run')
      assert.equal(await page.locator('#metres').textContent(),'0 m')
      await close()
      assert.equal((await state()).slot,3,'leaving the track must not advance the timetable')
      await mission()
      for(let i=0;i<5;i++){await page.waitForTimeout(240);await press('Space')}
      await page.locator('#metres').filter({hasText:'100 m'}).waitFor({timeout:45000})
      await choose('冲过终点');await report()
      await mission();await shot('pairs')
      const known={}
      for(let i=0;i<8;i+=2){
        for(const index of [i,i+1]){
          const tile=page.locator('.tile').nth(index)
          await tile.click()
          const word=await tile.innerText()
          assert.notEqual(word,'?')
          ;(known[word]??=[]).push(index)
        }
        await page.waitForTimeout(750)
      }
      for(const [a,b] of Object.values(known)){
        if(await page.locator('.tile').nth(a).isEnabled()){
          await page.locator('.tile').nth(a).click()
          await page.locator('.tile').nth(b).click()
        }
      }
      await choose('放回原位');await report()
      await mission();await choose('研究解法');await report()
      await mission();await shot('dorm');await choose('睡一觉')
      assert.equal((await state()).day,1)
      await mission();await quiz(['A','C','A'])
      await mission();await quiz(['B','A','C'])
      await mission();await choose('莜面');await report()
      await mission();await choose('换个主题');await choose('更换配色');await shot('art')
      await choose('完成海报');await report()
      assert.deepEqual((await state()).art,[1,1])
      await mission();await choose('一起贴');await report()
      await mission();await choose('睡一觉')
      assert.equal((await state()).day,2)
      await mission();await choose('接过');await report()
      await mission();await choose('慢跑');await report()
      await mission();await choose('烧饼');await report()
      await mission();await choose('未来');await report()
      await mission();await shot('music')
      const performance=await state()
      assert.equal(performance.room,'arts')
      assert.deepEqual([performance.x,performance.z],rooms.arts.spots.arts.stand)
      for(const key of '512343454343231')await press(key)
      await choose('谢幕');await report()
      await mission();await choose('收好三天');await expectTitle('最暖心')
      await shot('end')
      assert.equal((await state()).done,true)
      console.log('PASS: three-day programme and graduation')
      await close();await page.reload();await ready();await shot('night')
      await mission();await choose('清晨')
      assert.equal(await page.locator('#clock').textContent(),'07:25')
      assert((await state()).done && (await state()).items.includes('star'))
      await mission();await choose('重新入学');await choose('保留进度')
      assert.equal((await state()).done,true)
      await mission();await choose('重新入学');await choose('清空存档')
      assert.deepEqual((await state()).items,[])
      // A V8 save on the former south doorstep now falls inside the new wing.
      await page.addInitScript(key=>{
        if(sessionStorage.getItem('v8-restored'))return
        const save=JSON.parse(localStorage.getItem(key))
        localStorage.setItem(key,JSON.stringify({...save,room:null,x:104,z:-13.2,items:['water'],log:['旧存档']}))
        sessionStorage.setItem('v8-restored','1')
      },storageKey)
      await page.reload();await ready()
      const recovered=await state()
      assert.deepEqual([recovered.x,recovered.z],places[10].slice(2,4))
      assert.deepEqual(recovered.items,['water'])
      assert.deepEqual(recovered.log,['旧存档'])
      // Preserve known classrooms, use a same-floor gallery for unknown or blocked poses.
      for(const [room,layout,x,z,level,view] of [
        ['east',4,15.555,-1.42,0,'class2421'],['school',4,0,-13.52,1,'westFloor1'],
        ['east',5,4.41,-1.8,3,'floor3'],['jinhe',5,-10.79,-7.59,0,'entry']
      ]){
        await page.addInitScript(({key,room,layout,x,z,level})=>{
          const tag=room+'-'+layout+'-restored'
          if(sessionStorage.getItem(tag))return
          const prior=JSON.parse(localStorage.getItem(key))
          localStorage.setItem(key,JSON.stringify({...prior,room,layout,x,z,level}))
          sessionStorage.setItem(tag,'1')
        },{key:storageKey,room,layout,x,z,level})
        await page.reload();await ready()
        const safe=await state()
        assert.equal(safe.room,room)
        assert.deepEqual([safe.x,safe.z,safe.level,safe.layout],[...rooms[room].views[view].slice(1,3),level,5])
        for(const k of ['items','stats','day','slot','log','flags','club'])assert.deepEqual(safe[k],recovered[k])
      }
      await close()
      for(const [name,door,room] of [
        ['中楼','走进中楼东翼','east'],['北楼','走进高三教学区','senior'],['学生公寓','走进医务室','clinic'],
        ['北楼','走进实验楼','labs'],['体育中心','走进体育馆','gym'],['体育中心','走进游泳馆','pool'],
        ['艺术馆','走进艺术馆','arts'],
        ['金河中学','走进红楼','jinhe'],['中楼','走进中楼西翼','school'],['办公楼','走进办公楼','office'],['学生餐厅','走进学生餐厅','hall'],
        ['图书馆','走进图书馆','books'],['学生公寓','走进学生公寓','dorm']
      ]){
        console.log('Visiting',room,Object.keys(rooms[room].views).length,'views')
        await mapTo(name)
        await press('m')
        assert.equal(await page.locator('.buildings button').count(),Object.keys(rooms).length)
        await page.locator('.buildings').getByRole('button',{name:door,exact:true}).click()
        await page.locator('#leave').waitFor()
        assert.equal((await state()).room,room)
        await shot('room-'+room)
        if(room==='school'){
          await press('g')
          await page.locator('#promenade.leading').waitFor()
          await page.locator('#place span').filter({hasText:'东翼一层 · 外廊'}).waitFor({timeout:80000})
          await press('Escape')
          const paused=await state()
          assert(paused.room==='school'&&paused.x>=0&&paused.level===0)
          await page.reload();await ready()
          assert.equal(await page.locator('#place span').innerText(),'东翼一层 · 外廊')
          await press('g')
          await page.locator('#promenade.leading').waitFor()
          await page.locator('#promenade.leading').waitFor({state:'detached',timeout:110000})
          const after=await state()
          assert.deepEqual([after.x,after.z,after.level],[...rooms.school.spots.school.stand,0])
          assert.equal(await page.locator('#place span').innerText(),'东翼一层 · 2421 班')
          await press('m')
          assert.equal(await page.locator('.floor-row button').filter({hasText:/六班|（6）班|地理教室|物理教室|美术教室|办公室/}).count(),0)
          await choose('西翼二层外廊')
          await page.reload();await ready()
          assert.equal(await page.locator('#place span').innerText(),'西翼二层 · 外廊')
          await shot('west-gallery')
        }
        for(const [view,[name,x,z,,,level=0]] of Object.entries(rooms[room].views)){
            await press('m')
            await page.locator('#contents').getByRole('button',{name,exact:true}).click()
            const pose=await state()
            assert.deepEqual([pose.x,pose.z,pose.room],[x,z,room])
            assert.equal(pose.level,level)
            assert.equal(await page.locator('#place span').innerText(),roomName(room,x,z,level))
            if(['gym','pool','labs','senior','clinic'].includes(room)||room==='east'&&['class2424','class2407','floor3'].includes(view))await shot(room+'-'+view)
            if(room==='jinhe')await shot('jinhe-'+view)
            if(room==='school'&&['westFloor1','class2414','class2402'].includes(view))await shot('west-'+view)
            if(room==='books'&&level)await shot('books-'+view)
            if(view==='corridor'||view==='shelves'||view==='counter')await shot(room+'-'+view)
        }
        if(room==='school'){
          await press('m');await choose('一楼门厅')
          await press('e');await expectTitle('西翼楼层索引')
          await choose('步行去四层 · 2402 班黑板')
          await page.locator('#promenade.leading').waitFor()
          await page.locator('#place span').filter({hasText:'中楼 · 主楼梯'}).waitFor({timeout:90000})
          await page.locator('#promenade.leading').waitFor({state:'detached',timeout:160000})
          assert.equal(await page.locator('#place span').innerText(),'西翼四层 · 2402 班')
          await page.reload();await ready()
          assert.equal((await state()).level,3)
          await press('e');await expectTitle('2402 班黑板')
          await close();await press('g')
          await page.locator('#promenade.leading').waitFor()
          await page.locator('#promenade.leading').waitFor({state:'detached',timeout:200000})
          assert.equal(await page.locator('#place span').innerText(),'东翼一层 · 2421 班')
          assert.equal((await state()).level,0)
          await press('e');await expectTitle('课堂练习');await choose('做单摆练习')
          await choose('左边');await expectTitle('观察正确');await close()
          await nearby('剧情课堂 · 讲台');await choose('做地理练习')
          await choose('更高');await expectTitle('夏日的影子');await close()
          await nearby('剧情课堂 · 讲台');await choose('做海报练习');await choose('换个主题')
          const practice=page.waitForEvent('download')
          await choose('保存练习稿')
          assert(fs.statSync(await (await practice).path()).size>10000)
          const practiceState=await state()
          assert.equal(practiceState.slot,0)
          assert.deepEqual(practiceState.art,[])
          assert(practiceState.flags.includes('0-swing')&&practiceState.flags.includes('0-globe'))
          await close()
        }else{
          if(room==='arts'){
            for(const [view,[title,x,z]] of Object.entries(rooms.arts.views)){
              await press('m')
              await page.getByRole('button',{name:title,exact:true}).click()
              assert.equal(await page.locator('#place span').innerText(),roomName(room,x,z))
              await shot('arts-'+view)
            }
            await page.reload();await ready()
            assert.equal(await page.locator('#place span').innerText(),'艺术馆 · 画室')
            await nearby('艺术馆导览牌');await choose('步行去琴房')
            await page.locator('#promenade.leading').waitFor()
            await page.locator('#promenade.leading').waitFor({state:'detached',timeout:60000})
            const before=await state()
            assert.deepEqual([before.x,before.z],rooms.arts.spots.keys.stand)
            await press('e');await expectTitle('弹一段放学铃')
            for(const key of '12343454343231')await press(key)
            await choose('结束试奏')
            const after=await state()
            for(const k of ['day','slot','items','stats','log'])assert.deepEqual(after[k],before[k])
            await press('m');await choose('艺术馆西门厅')
          }
          if(room==='jinhe'){
            await nearby('教师机');await expectTitle('屏幕上的正方形')
            await page.getByRole('button',{name:'0 步',exact:true}).click();await expectTitle('答对了');await close()
            await nearby('显微镜');await choose('400 倍');await expectTitle('答对了');await close()
            await nearby('临帖台');await expectTitle('临一遍')
            const pad=page.locator('canvas.snapshot')
            const bounds=await pad.boundingBox()
            const digest=()=>pad.evaluate(c=>c.toDataURL().length)
            const clean=await digest()
            await page.mouse.move(bounds.x+80,bounds.y+78)
            await page.mouse.down()
            await page.mouse.move(bounds.x+136,bounds.y+152,{steps:8})
            await page.mouse.up()
            assert.notEqual(await digest(),clean)
            await choose('重新蘸墨');assert.equal(await digest(),clean);await choose('收笔')
            await nearby('红楼导览牌');await choose('步行去四层计算机教室')
            await page.locator('#place span').filter({hasText:'东楼梯'}).waitFor({timeout:65000})
            await page.waitForTimeout(1600)
            await close()
            const paused=await state()
            assert.equal(paused.room,'jinhe')
            assert(paused.x>20,'pause on east staircase')
            await page.reload();await ready()
            const resumed=await state()
            assert.deepEqual([resumed.x,resumed.z,resumed.level],[paused.x,paused.z,paused.level])
            await press('x')
            await page.locator('#promenade.leading').waitFor()
            await page.locator('#promenade.leading').waitFor({state:'detached',timeout:77000})
            assert.equal((await state()).room,null)
            await press('m');await choose('走进红楼')
          }
          if(room==='hall'){
            await press('m');await choose('从窗口看大厅')
            await press('g')
            await expectTitle('窗口小黑板')
            await close()
            await press('m');await choose('取餐长廊')
          }
          if(room==='east'){
            await press('m');await choose('2407 班')
            await page.reload();await ready()
            assert.equal((await state()).level,3)
            assert.equal(await page.locator('#place span').innerText(),'东翼四层 · 2407 班')
            await press('m');await choose('东翼二层外廊')
            await press('x')
            await page.locator('#promenade.leading').waitFor()
            await page.locator('#promenade.leading').waitFor({state:'detached',timeout:75000})
            assert.equal((await state()).room,null,'east stairs and door')
            await press('m');await choose('走进中楼东翼')
          }
          if(['gym','pool','labs','senior','clinic'].includes(room)){
            await press('m');await choose(rooms[room].views.entry[0])
          }
          await press('g')
          await page.locator('#promenade.leading').waitFor()
          // Match test-campus.cjs for long indoor tours such as the 181-view dorm route.
          await page.locator('#promenade.leading').waitFor({state:'detached',timeout:180000})
          const stop=await state()
          const [sx,sz]=rooms[room].spots[room].stand
          assert(Math.hypot(stop.x-sx,stop.z-sz)<.01,room+' indoor walkthrough')
          await press('e')
          await page.locator('dialog').waitFor()
          await close()
          for(const [k,o] of Object.entries(rooms[room].spots)){
            await nearby(o.name)
            const at=await state()
            assert(at.room===room&&[at.yaw,at.pitch].every(Number.isFinite),k+' invalid pose')
            assert.deepEqual([at.x,at.z],o.stand,k+' interaction')
            if(k==='listening'){
              await choose('试听')
              await choose('暂停试听')
              await choose('继续试听')
              await page.getByText('试听结束').waitFor()
            }
            await close()
          }
          if(room==='books'){
            await nearby('电子检索台')
            await choose('登鹳雀楼')
            await page.locator('#promenade.leading').waitFor()
            await page.locator('#promenade.leading').waitFor({state:'detached',timeout:29000})
            await press('e');await expectTitle('登鹳雀楼');await close()
            async function walkTo(label,level){
              await choose(label)
              await page.locator('#promenade.leading').waitFor()
              await page.locator('#promenade.leading').waitFor({state:'detached',timeout:110000})
              assert.equal((await state()).level,level,label)
              await press('e')
            }
            await nearby('电子检索台')
            await walkTo('步行去球幕厅',3);await expectTitle('穹顶下的星空')
            for(const [label,view] of [['看北斗七星','dipper'],['看夏季大三角','triangle']]){
              await choose(label)
              const {x,z,yaw,pitch}=await state()
              assert.deepEqual([x,z,yaw,pitch],rooms.books.views[view].slice(1,5))
              await press('e');await expectTitle('穹顶下的星空')
            }
            await walkTo('步行去观测室',4);await expectTitle('折射望远镜')
            await page.reload();await ready()
            assert.equal(await page.locator('#place span').innerText(),'天文天象馆 · 观测室')
            await press('e');await expectTitle('折射望远镜')
            await walkTo('下楼去借阅处',1)
            await page.locator('dialog').waitFor()
            await close()
          }
          if(room==='office'){
            await nearby('备课本');await choose('做单摆练习');await expectTitle('哪只摆球先回来')
            await close();await nearby('教研投影');await choose('做海报练习');await expectTitle('给社团设计一张海报')
            await choose('结束练习')
            assert.equal((await state()).room,'office')
            await nearby('荣誉陈列柜')
            await choose('去一层看校史')
            await page.locator('#promenade.leading').waitFor()
            await page.locator('#promenade.leading').waitFor({state:'detached',timeout:42000})
            await press('e');await expectTitle('从金河书院到徐中');await close()
            await page.reload();await ready()
            assert.equal(await page.locator('#place span').innerText(),'办公楼一层 · 校史展廊')
          }
        }
        await close()
        assert.equal((await state()).room,null)
        {
          await mapTo(name)
          if(['gym','senior','east','clinic'].includes(room)){
            await press('m');await choose(spots[room].name+(spots[room].east?'东门外':'南门外'))
          }
          await press('g')
          await page.locator('#promenade.leading').waitFor()
          await page.locator('#place span').filter({hasText:'门厅'}).waitFor({timeout:46000})
          await page.locator('#promenade.leading').waitFor({state:'detached',timeout:room==='school'?180000:76000})
          const at=await state(),[tx,tz]=rooms[room].spots[room].stand
          assert(at.room===room&&Math.hypot(at.x-tx,at.z-tz)<.01,'arrival from outside '+room)
          if(room==='jinhe'){
            assert.equal(at.level,1)
            await press('e');await expectTitle('黑板上的直角三角形')
            await choose('7');await choose('再试一次')
            await page.getByRole('button',{name:'5',exact:true}).click()
            await expectTitle('答对了');await close()
          }
          await press('x')
          await page.locator('#promenade.leading').waitFor()
          await page.locator('#promenade.leading').waitFor({state:'detached',timeout:room==='school'?180000:75000})
          assert.equal((await state()).room,null,'return from '+room)
          assert.deepEqual([(await state()).x,(await state()).z],outside(spots[room]))
          if(room==='clinic')assert.equal(await page.locator('#place span').innerText(),'医务室南门外')
          // Back through the doorway, then retrace the path without reversing the camera.
          for(const expected of [room,null]){
            const direction=expected?'s':'w'
            await page.keyboard.down(direction)
            try{
              await page.locator('#leave').waitFor({state:expected?'visible':'hidden'})
              assert.equal((await state()).room,expected,'walking through '+room+' door')
            }finally{await page.keyboard.up(direction)}
          }
          console.log('PASS: walked in and out of',room)
        }
      }
      await mapTo('北楼')
      await press('r')
      await page.locator('#promenade.leading').waitFor()
      await page.locator('#promenade.leading').waitFor({state:'detached',timeout:43000})
      const arrived=await state()
      assert(Math.hypot(arrived.x-spots.board.x,arrived.z-spots.board.z)<2.8)
      await mapTo('南校门');await shot('gate')
      await click('#promenade')
      for(const name of ['教师办公楼','中楼','北楼','下沉广场'])
        await page.locator('#place span').filter({hasText:name}).waitFor({timeout:37000})
      await page.locator('#promenade.leading').waitFor({state:'detached',timeout:37000})
      const finish=await state()
      assert(Math.hypot(finish.x-spots.board.x,finish.z-spots.board.z-2.3)<.2)
      await mapTo('下沉广场')
      for(const [width,height] of [[390,844],[320,600],[812,375],[1024,768],[1920,1080]]){
        await page.setViewportSize({width,height});await shot('layout'+width)
        assert.equal(await page.evaluate(()=>document.body.scrollWidth>innerWidth),false)
      }
      const mobile=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
      mobile.on('pageerror',e=>issues.push(e.message))
      await mobile.goto(pathToFileURL(target).href)
      await mobile.locator('#loading').waitFor({state:'detached',timeout:58000})
      if(captures)await mobile.screenshot({path:path.join(captures,'v10-mobile-gate.png')})
      const session=await mobile.context().newCDPSession(mobile)
      const touch=(type,x,y)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
      await touch('touchStart',90,640);await touch('touchMove',90,565)
      await mobile.locator('#touchpad').waitFor()
      await mobile.waitForTimeout(380)
      const dual=(type,x)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:[{x:90,y:565,id:0},{x,y:395,id:1}]})
      await dual('touchStart',254);await dual('touchMove',322);await touch('touchEnd')
      await mobile.locator('#sound').tap()
      await mobile.waitForFunction(key=>localStorage.getItem(key)!==null,storageKey)
      const pose=await mobile.evaluate(key=>JSON.parse(localStorage.getItem(key)),storageKey)
      assert(pose.z<231 && pose.yaw>.2 && pose.sound,'touch movement, turning and one audio toggle')
      await mobile.locator('#sound').tap()
      await mobile.waitForFunction(key=>!JSON.parse(localStorage.getItem(key)).sound,storageKey)
      await mobile.locator('#vista').tap()
      if(captures)await mobile.screenshot({path:path.join(captures,'v10-mobile-flight.png')})
      await mobile.locator('#nearer').tap()
      await mobile.locator('#orient').tap()
      await mobile.locator('#exitView').tap()
      await mobile.locator('#marker').tap()
      await mobile.locator('dialog[open] #title').filter({hasText:'新生分班榜'}).waitFor()
      await mobile.locator('#close').tap()
      for(const name of ['走进艺术馆','舞蹈练功房','乐队演奏室']){
        await mobile.locator('#map').tap()
        await mobile.getByRole('button',{name,exact:true}).tap()
      }
      assert.equal(await mobile.locator('#place span').innerText(),'艺术馆 · 乐队演奏室')
      for(const width of [320,371,390]){
        await mobile.setViewportSize({width,height:844})
        await mobile.locator('#timeToggle').tap()
        const fit=await mobile.evaluate(()=>{
          const rect=s=>document.querySelector(s).getBoundingClientRect()
          const label=document.querySelector('#place span')
          return label.scrollWidth<=label.clientWidth&&rect('.clock-panel').right<rect('nav').left&&rect('#notice').top>=rect('#leave').bottom
        })
        assert(fit,'mobile room controls at '+width)
      }
      await mobile.locator('#leave').tap()
      assert.equal(await mobile.locator('#place span').innerText(),'艺术馆')
      for(const [title,place] of [['走进中楼东翼','东翼一层 · 南门厅'],['2407 班','东翼四层 · 2407 班'],
        ['走进中楼西翼','西翼一层 · 南门厅'],['2402 班','西翼四层 · 2402 班'],['剧情课堂 · 2421 班','东翼一层 · 2421 班'],
        ['走进实验楼','实验楼 · 南门厅'],['化学实验室','化学实验室'],['走进游泳馆','游泳馆 · 东门厅'],
        ['走进体育馆','体育馆 · 东门厅'],['走进高三教学区','高三教学区 · 南门厅'],['走进医务室','医务室 · 南门厅']]){
        await mobile.locator('#map').tap()
        if(title==='2407 班'||title==='2402 班'){
          await mobile.locator('dialog[open]').evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)))
          for(const [width,height] of [[320,640],[812,375],[390,844]]){
            await mobile.setViewportSize({width,height})
            await mobile.waitForFunction(w=>innerWidth===w,width)
            assert(await mobile.evaluate(expected=>{
              const map=document.querySelector('dialog[open]')
              const buttons=map.querySelectorAll('.floor-row button,.buildings button')
              return buttons.length===expected&&map.scrollWidth<=map.clientWidth+1&&[...buttons].every(b=>
                b.offsetHeight>=44&&b.scrollWidth<=b.clientWidth+1)
            },Object.keys(rooms).length-1+Object.keys(rooms[title==='2407 班'?'east':'school'].views).length),'touch map '+title+' at '+width)
          }
        }
        await mobile.locator('#contents').getByRole('button',{name:title,exact:true}).tap()
        assert.equal(await mobile.locator('#place span').innerText(),place)
      }
      await mobile.locator('#map').tap()
      await mobile.getByRole('button',{name:'走进8 号公寓',exact:true}).tap()
      await mobile.locator('#map').tap()
      const filter=mobile.getByRole('searchbox',{name:'查找楼内地点'})
      await filter.fill('8-313')
      assert.equal(await mobile.locator('.floor-row button:visible').count(),1)
      await mobile.locator('.floor-row button:visible').tap()
      assert.match(await mobile.locator('#place span').innerText(),/^8-313/)
      await mobile.close()
      assert.deepEqual(issues,[])
      console.log('PASS: three days, race, quests, saves, downloads, restart, '+Object.keys(rooms).length+' interiors, doors, stairs, roads, stadium, promenade, flight, layouts and touch')
    } catch(error){
      console.error('Last screen:',await page.locator('#contents').innerText({timeout:1000}).catch(()=>''),issues)
      await shot('failed')
      throw error
    }
  } finally {await browser.close()}
}
test().catch(error=>{console.error(error);process.exitCode=1})
