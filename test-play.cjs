// Exercise the built HTML offline, with real keyboard, pointer and touch input.
const assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const target=process.argv[2]||path.join(__dirname,'index.html')
const school='xuzhong.3d.v7',free='xuzhong.sandbox.free.1',best='xuzhong.sandbox.best.1'

async function test(){
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args:['--enable-gpu','--enable-webgl','--disable-background-timer-throttling']})
  const p=await browser.newPage({viewport:{width:1140,height:680},hasTouch:true,reducedMotion:'reduce'})
  const issues=[]
  p.on('pageerror',e=>issues.push(e.message))
  p.on('console',m=>{if(m.type()==='error'||/GL_INVALID|GL_OUT_OF_MEMORY/.test(m.text()))issues.push(m.text().slice(0,180))})
  p.on('request',r=>{if(r.url().startsWith('http'))issues.push(r.url())})
  await p.context().setOffline(true)
  p.setDefaultTimeout(30000)
  const key=k=>p.keyboard.press(k)
  const click=s=>p.locator(s).first().click()
  const touch=s=>p.locator(s).first().tap()
  const choose=async(...labels)=>{
    for(const name of labels)await p.locator('#contents button').filter({hasText:name}).first().click()
  }
  const txt=s=>p.locator(s).innerText()
  const see=(s,t)=>p.locator(s).filter({hasText:t}).first().waitFor()
  const state=(k=school)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),k)
  const ready=()=>p.locator('#loading').waitFor({state:'detached',timeout:75000})
  const close=async()=>{if(await p.locator('dialog').isVisible())await key('Escape')}
  const activity=async(...labels)=>{await close();await key('j');await choose('课余活动',...labels)}
  const friend=name=>activity('好友邀约',name)
  const collect=async()=>{
    await choose('收下留言和合照')
    await see('#kicker','♥♥♥')
    assert(await p.locator('img.snapshot').evaluate(async img=>{
      await img.decode()
      return img.naturalWidth===336&&img.naturalHeight===210
    }))
  }
  const next=async()=>{await key('g');await key('e')}
  const hidden=b=>p.evaluate(value=>{
    if(value)Object.defineProperty(document,'hidden',{configurable:true,value:true})
    else delete document.hidden
    document.dispatchEvent(new Event('visibilitychange'))
  },b)
  const skip=ms=>p.evaluate(n=>window.offsetMs+=n,ms)
  try{
    await p.goto(pathToFileURL(target).href,{waitUntil:'domcontentloaded',timeout:85000})
    await ready()
    await friend('苏禾')
    await choose('一起去餐厅','烧饼','查看新邀约','赴约','30 秒限时赛')
    for(let i=1;i<=3;i++){
      await p.waitForFunction(()=>{
        const bar=document.querySelector('.runner')
        if(!bar||bar.hidden||Math.abs(parseFloat(bar.style.left)-50)>7)return false
        document.querySelector('.stack button').click()
        return true
      })
      await see('#score',i+' / '+i)
    }
    await choose('提前结算','去找苏禾')
    await p.setViewportSize({width:390,height:844})
    await collect()
    await p.setViewportSize({width:1140,height:680})
    assert.equal((await state()).club.hoops,3)
    await activity('小橘的线索','寻找小橘','蹲下来')
    await activity('小橘的线索','东花园')
    await see('#title','石桥暗记')
    await choose('翻看小橘','寻找旧照片')
    await see('#title','旧照片')
    await friend('程雨')
    await choose('校史','记下')
    await friend('程雨');await collect()
    await friend('高远')
    await choose('找水壶','去还给','归还','查看新邀约','赴约','约战')
    await hidden(true);await hidden(false)
    for(let i=0;i<5;i++){
      await p.waitForTimeout(190)
      await p.waitForFunction(()=>{
        const line=parseFloat(document.querySelector('.runner').style.left)
        const zone=document.querySelector('.zone')
        if(Math.abs(line-parseFloat(zone.style.left)-parseFloat(zone.style.width)/2)>10)return false
        document.querySelector('.stack button').click()
        return true
      })
    }
    await choose('冲过终点','读高远');await collect()
    assert((await state()).club.relay>0)
    assert((await state()).flags.includes('beat-captain'))
    await friend('陈默');await choose('去找陈默','19','查看新邀约','赴约')
    for(const [name,star] of [['北斗七星','摇光'],['夏季大三角','牛郎星']]){
      await choose(name);await key('e');await choose('前往寻星镜',name)
      if(star==='摇光'){
        await click('[aria-label=天枢]');await see('#clue','这是天枢')
        assert(!(await state()).flags.includes('chart0'))
      }
      await click('[aria-label='+star+']');await see('#clue','已收藏')
      await choose('课余活动','寻星之旅')
    }
    await friend('陈默');await collect()
    await activity('取景委托')
    for(const name of ['南门晨光','穹顶之下','舞台之外']){
      await choose(name);await key('p');await choose('交付','继续摄影委托')
    }
    await friend('叶小满')
    await choose('去找银杏书签','去还给叶小满','还给她','收下同学留言');await collect()
    await choose('回到纪念册')
    assert.equal(await p.locator('.album img').count(),8)
    await see('#contents','知心同窗')
    await choose('读苏禾的留言');await see('#title','最后一球')
    const s=await state()
    assert.deepEqual([s.day,s.slot,s.log.length,s.done],[0,0,0,false])
    assert.equal(s.flags.filter(k=>k.startsWith('story-')).length,5)
    assert(s.items.includes('fish')&&s.flags.includes('arch')&&s.items.includes('note'))
    console.log('PASS: seven activities, all five stories, two charts and eight photographs without advancing the timetable')
    await close()
    await p.reload({waitUntil:'domcontentloaded',timeout:85000});await ready()
    await activity('成长与纪念册')
    assert.equal(await p.locator('.album img').count(),8)
    await choose('返回课余活动','寻星之旅','前往观测室')
    await key('j')
    const inside=await state()
    assert(inside.room==='books'&&inside.level===4)
    await choose('自由破坏')
    await key('e');await key('f');await next()
    const initial=await state(free)
    assert.equal(initial.length,2)
    await click('#restartRound');await choose('取消')
    assert.deepEqual(await state(free),initial)
    await click('#exitRound');await choose('继续校园生活')
    assert.deepEqual(await state(),inside)
    await p.reload({waitUntil:'domcontentloaded',timeout:85000});await ready()
    await key('j');await choose('自由破坏')
    await see('#roundScore','2 / 134')
    await click('#exitRound');await choose('挑战模式','目标关卡','初试身手')
    for(const [i,n] of [3,5,7].entries()){
      if(i===2){
        await p.setViewportSize({width:320,height:568})
        await key('Home')
        for(let j=n;j>0;j--){
          await p.waitForFunction(left=>{
            const pins=[...document.querySelectorAll('.beacon:not([hidden])')]
            return pins.length===left&&pins.every(el=>{
              const r=el.getBoundingClientRect()
              return r.x>=0&&r.y>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&
                document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.id==='world'
            })
          },j)
          const r=await p.locator('.beacon').first().boundingBox()
          await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2)
        }
        await p.setViewportSize({width:1140,height:680})
      }else for(let j=0;j<n;j++)await next()
      await see('#title','★★★')
      assert.equal((await state(best)).stars[i],3)
      if(i<2)await choose('下一关')
    }
    await choose('返回挑战','成就挑战','开始成就挑战')
    for(let i=0;i<32&&!await p.locator('dialog').isVisible();i++)await next()
    await see('#title','3 枚称号')
    await choose('返回挑战','成就挑战','星云')
    assert.equal((await state(best)).palette,2)
    await choose('返回挑战','限时积分赛')
    // Advance only the round clock. The browser still renders on its own animation frames.
    await p.evaluate(()=>{
      const now=performance.now.bind(performance)
      window.offsetMs=0
      performance.now=()=>now()+window.offsetMs
    })
    await next();await next()
    await see('#roundScore','225 分')
    await hidden(true);await see('#title','已暂停')
    await skip(64000);await hidden(false);await choose('继续游戏')
    await next();await see('#roundScore','375 分')
    await skip(60000);await see('#title','375 分')
    assert.equal((await state(best)).rush,375)
    await choose('再玩一局');await see('#roundScore','0 分')
    await click('#exitRound');await choose('无尽模式')
    await skip(30001);await see('#roundGoal','失误 1 / 3')
    await next();await next();await see('#roundScore','通过 1 轮')
    await skip(30001);await see('#roundGoal','失误 2 / 3')
    await skip(30001);await see('#title','完成 1 轮')
    assert.equal((await state(best)).endless,1)
    assert.deepEqual(await state(free),initial)
    assert.deepEqual(await state(),inside)
    console.log('PASS: dual cameras, save isolation, nine stars, medals, palette, pausing and three cumulative misses')
    await choose('返回挑战','返回玩法中心','自由破坏')
    const scores=await state(best)
    await click('#restartRound');await choose('确定复原')
    assert.deepEqual(await state(free),[])
    assert.deepEqual(await state(best),scores)
    await click('#exitRound');await close()
    await p.setViewportSize({width:360,height:740})
    await touch('#modes');await choose('自由破坏')
    const cdp=await p.context().newCDPSession(p)
    const fingers=(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],id)=>({x,y,id}))})
    await fingers('touchStart',[[120,370],[240,370]])
    await fingers('touchMove',[[70,370],[290,370]])
    await fingers('touchEnd',[])
    assert.deepEqual(await state(free),[])
    await touch('#findPart');await touch('#strike')
    await touch('#swapView');await touch('#findPart');await touch('#strike')
    assert.equal((await state(free)).length,2)
    await p.setViewportSize({width:812,height:375})
    await touch('#pauseRound');await choose('继续游戏');await touch('#exitRound');await close()
    await p.setViewportSize({width:1140,height:680})
    await p.goto('about:blank')
    // Model a V10.2 save after graduation, when the new record is still absent.
    await p.addInitScript(({school,s})=>{
      if(location.protocol!=='file:'||sessionStorage.upgraded)return
      sessionStorage.upgraded='1'
      delete s.club
      localStorage.setItem(school,JSON.stringify({...s,items:['star'],flags:[],day:2,slot:5,done:true}))
    },{school,s:inside})
    await p.goto(pathToFileURL(target).href,{waitUntil:'domcontentloaded',timeout:85000});await ready()
    const old=(await state()).club.ending
    assert.equal(old.count,1)
    await activity('小橘的线索','寻找小橘','蹲下来')
    assert.deepEqual((await state()).club.ending,old)
    await close();await key('q');await choose('重新入学','清空存档并重新入学')
    assert.equal((await state()).done,false)
    assert.equal((await state(free)).length,2)
    assert.deepEqual(await state(best),scores)
    assert.deepEqual(issues,[])
    console.log('PASS: portrait and landscape touch, pinch, legacy graduation, replay and scoped reset')
  }catch(e){
    console.error('Last screen',await txt('#contents').catch(()=>''),await txt('#roundInfo').catch(()=>''),issues)
    throw e
  }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
