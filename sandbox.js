import {modes,challenge,readRecords,stages,medals} from './challenges.js'
import {palettes} from './burst.js'
import {seeded} from './model.js'

const $=s=>document.querySelector(s)
const freeKey='xuzhong.sandbox.free.1',bestKey='xuzhong.sandbox.best.1'
const load=key=>{try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n)
const text=(el,value)=>{if(el.textContent!==value)el.textContent=value}

export function sandbox({app,flight,stage,panel,close,choices,button,grid,toast,play,cancelWalk,drawGame,settings,menu}){
  const overlay=$('#sandbox'),hud=$('#hud'),dialog=$('dialog')
  const score=$('#roundScore'),goal=$('#roundGoal'),fill=$('#roundBar i'),feedback=$('#roundFeedback')
  const records=readRecords(load(bestKey))
  let saved=load(freeKey)
  saved=Array.isArray(saved)?[...new Set(saved.filter(id=>typeof id==='string'&&/^[A-Za-z]+\d*-\d+$/.test(id)))]:[]
  let world,run,origin,paused=null,feedbackUntil=0,settleAt,random,focus,span,storageWarning=false
  const session={tap}
  const pose={sandbox:true,room:null,third:false,x:0,z:0,yaw:0,pitch:0}
  const aria=stage.getAttribute('aria-label')
  const aerial=()=>flight.active
  const now=()=>(paused??performance.now())-origin
  const remaining=()=>world.parts.filter(p=>!world.broken.has(p.id))
  const unlocked=()=>Math.min(palettes.length-1,records.badges.filter(Boolean).length)
  function store(key,value){
    try{localStorage.setItem(key,JSON.stringify(value))}
    catch{
      if(!storageWarning)toast('浏览器未允许存档，本次进度仅在本页保留',4400)
      storageWarning=true
    }
  }
  function save(){
    if(run.mode==='free'){
      saved=[...world.broken]
      store(freeKey,saved)
    }else store(bestKey,records)
  }
  function challenges(){
    panel('玩法中心　/　无人校园副本','挑战模式','<p class="muted">每局从完整场景开始，成绩与自由破坏分开保存。</p>',true)
    grid([
      ['60 SEC','限时积分赛','连续击碎分段得加分 · 最高 '+records.rush+' 分',()=>start('rush')],
      ['STARS','目标关卡','用有限次数点亮目标 · '+records.stars.reduce((a,b)=>a+b,0)+' / 9 星',levels],
      ['BADGES','成就挑战','解锁称号与特效配色 · '+records.badges.filter(Boolean).length+' / 3',collection],
      ['∞','无尽模式','每轮限时 · 三次失误结算 · 最佳 '+records.endless+' 轮',()=>start('endless')]
    ])
    choices(['返回玩法中心',menu])
  }
  function levels(){
    panel('挑战模式　/　目标关卡','清除橙色光标','<p>只要点中标记所在的建筑分段即可。完成得一星，每多余一次机会再加一星，上限三星。</p>')
    choices(...stages.map(({name,count,budget},i)=>[name+'　'+stars(records.stars[i]),()=>start('targets',i),
      count+' 个目标　·　'+budget+' 次机会']),['返回挑战',challenges])
  }
  function collection(){
    panel('挑战模式　/　成就挑战','烟火收藏册','<p>在同一局里完成三项。每项称号首次达成后永久保留，前两枚称号各解锁一种配色。</p>'+
      '<div class="box">'+medals.map(([title,detail],i)=>'<p><strong>'+(records.badges[i]?'✓ ':'◇ ')+title+'</strong>　'+detail+'</p>').join('')+'</div>'+
      '<div class="links" id="colors"></div>')
    palettes.forEach(([name,hex],i)=>{
      const b=button(name+(i>unlocked()?' · 未解锁':''),()=>{records.palette=i;store(bestKey,records);collection()},'')
      b.disabled=i>unlocked()
      b.setAttribute('aria-pressed',String(records.palette===i))
      b.style.borderBottom='4px solid #'+hex.toString(16).padStart(6,'0')
      $('#colors').append(b)
    })
    choices(['开始成就挑战',()=>start('medals')],['返回挑战',challenges])
  }
  function walkable(x,z){
    if(world.available(x,z)){pose.x=x;pose.z=z;return true}
    return false
  }
  function relocate(){
    if(walkable(pose.x,pose.z))return
    for(let d=1;d<60;d++)for(let i=0;i<16;i++)
      if(walkable(pose.x+Math.cos(i*Math.PI/8)*d,pose.z+Math.sin(i*Math.PI/8)*d))return
    walkable(0,163.1)
  }
  function home(){
    Object.assign(session.view,{angle:0,tilt:1.28,radius:Math.max(730,476*innerHeight/innerWidth),cx:8,cz:-3})
  }
  function changeView(){
    cancelWalk()
    if(aerial())flight.end(false)
    else flight.open(pose,pose.phase,session)
    $('#orbitTools').hidden=!aerial()
    $('#swapView').textContent=aerial()?'第一人称':'鸟瞰'
    $('#roundHelp').textContent=aerial()?'点楼体引爆 · 拖动旋转 · 缩放查看':'左侧移动 · 拖动转头 · 点楼体引爆'
    stage.focus({preventScroll:true})
    drawGame()
  }
  function focusOn(p){
    if(!p)return
    focus=p
    if(!aerial())Object.assign(pose,world.viewpoint(p))
    const tilt=1.16
    Object.assign(session.view,{angle:0,tilt,radius:Math.max(102,68*innerHeight/innerWidth),cx:p.x,cz:p.z-p.h/Math.tan(tilt)})
    stage.focus({preventScroll:true})
    drawGame()
  }
  function next(){
    const list=run.marked?run.targets:remaining()
    if(!list.length)return flash('全部完成 · 可复原再玩')
    focusOn(list[(list.indexOf(focus)+1)%list.length])
  }
  function markers(){
    const pins=$('#beacons')
    pins.replaceChildren()
    const list=run.marked?run.targets:world.sites.map(site=>{
      if(focus?.site===site&&!world.broken.has(focus.id))return focus
      return site.parts.find(p=>!world.broken.has(p.id))
    }).filter(Boolean)
    for(const p of list){
      const el=document.createElement('i')
      el.className=run.marked?'beacon':'beacon soft'
      el.hidden=true
      el.partData=p
      pins.append(el)
    }
  }
  function wave(t){
    if(remaining().length<6){world.reset();relocate()}
    run.wave(t,remaining(),random)
    span=run.deadline-t
    markers()
  }
  function start(mode,level=0){
    if(world)retire()
    close();cancelWalk()
    world=app.playground()
    run=challenge(mode,level,records,world.parts.length)
    world.reset(mode==='free'?saved:[])
    if(mode==='free')saved=[...world.broken]
    random=seeded(mode==='targets'?level+248:Date.now())
    Object.assign(pose,{x:0,z:163.1,yaw:0,pitch:.41,phase:1,still:settings().still,quality:settings().quality})
    session.view={};focus=null;paused=null;settleAt=Infinity
    stage.setAttribute('aria-label','无人校园副本。F 切换视角，G 聚焦，E 引爆，Esc 暂停。')
    hud.hidden=true;overlay.hidden=false
    $('#roundTitle').textContent=mode==='targets'?stages[level].name:modes[mode]
    $('#restartRound').textContent=mode==='free'?'复原':'重开'
    feedback.textContent='';feedbackUntil=0
    span=60000
    if(run.marked)wave(0)
    else markers()
    home()
    if(!run.marked)Object.assign(session.view,{radius:Math.max(205,121*innerHeight/innerWidth),tilt:.94,cz:124,cx:0})
    origin=performance.now()
    changeView()
    origin=performance.now()
  }
  function flash(label){
    feedback.textContent=label;feedbackUntil=now()+1450
  }
  function status(t){
    const {mode,score:points,hits,level,combo,misses,rounds,targets,deadline,total}=run
    const sec=Math.ceil(Math.max(0,deadline-t)/1000)
    let top,sub,ratio
    if(mode==='rush'){
      top=sec+' 秒　'+points+' 分';sub='连击 × '+combo+'　最佳 '+records.rush
      ratio=(deadline-t)/60000
    }else if(mode==='targets'){
      top='还剩 '+targets.length+' 个目标';sub='剩余 '+(stages[level].budget-hits)+' 次　·　橙色光标'
      ratio=1-targets.length/stages[level].count
    }else if(mode==='medals'){
      const i=medals.findIndex((_,i)=>!run.badges[i])
      top='称号 '+run.badges.filter(Boolean).length+' / 3'
      sub=i<0?'全部完成':medals[i][1]+' · '+hits+' 段'
      ratio=run.badges.filter(Boolean).length/3
    }else if(mode==='endless'){
      top='通过 '+rounds+' 轮　'+sec+' 秒';sub='剩 '+targets.length+' 个目标 · 失误 '+misses+' / 3'
      ratio=(deadline-t)/span
    }else{
      top=world.broken.size+' / '+total+' 段'
      sub=storageWarning?'仅在本页保留':world.broken.size===total?'全部完成 · 可复原再玩':
        (aerial()?'青色标记':'对准楼体')+' · 进度自动保存'
      ratio=world.broken.size/total
    }
    text(score,top);text(goal,sub)
    fill.style.transform='scaleX('+Math.min(1,Math.max(0,ratio))+')'
    if(t>feedbackUntil)text(feedback,'')
  }
  function tap(x,y){
    if(!world||paused!==null||run.done)return true
    const t=now()
    if(t>=run.deadline){advance(t);return true}
    // On a phone the projected marker can be wider than the roof beneath it.
    let p,nearest=16
    if(aerial()&&run.marked)for(const el of $('#beacons').children){
      if(!el.at)continue
      const d=Math.hypot(x-el.at.x,y-el.at.y)
      if(d<nearest){p=el.partData;nearest=d}
    }
    p??=world.pick(x,y)
    if(!p)return false
    if(!world.destroy(p,t,records.palette,pose.still))return true
    const count=run.targets.length,before=run.badges.filter(Boolean).length
    run.hit(p,t)
    play(42,.4,0,.35,'triangle');play(31,.65,.06,.36,'sine')
    let message=run.mode==='rush'?'连击 × '+run.combo:p.name+' · 已破坏'
    if(run.marked)message=run.targets.length<count?'命中标记':'未命中标记'
    if(run.mode==='medals'&&run.badges.filter(Boolean).length>before)message='获得新称号！'
    if(run.mode==='endless'&&!run.targets.length){
      message='通过第 '+run.rounds+' 轮'
      wave(t)
    }else if(run.marked){
      // Keep the other targets clickable between this input and the next frame.
      for(const el of $('#beacons').children)if(el.partData===p){el.remove();break}
    }else markers()
    flash(message);save();status(t)
    if(run.done)settleAt=t+(pose.still?0:950)
    else if(world.broken.size===run.total)flash('校园全清 · 可复原再玩')
    return true
  }
  function advance(t){
    run.tick(t)
    if(run.done)return result()
    if(run.mode==='endless'&&!run.targets.length){
      flash('本轮超时 · 还剩 '+(3-run.misses)+' 次机会')
      wave(t)
    }
  }
  function draw(time){
    const t=now()
    if(paused===null){
      if(!run.done)advance(t)
      else if(t>=settleAt)return result()
    }
    world.tick(t)
    pose.time=time
    if(aerial())flight.draw(pose,time)
    else app.render(pose)
    status(t)
    for(const el of $('#beacons').children){
      const p=el.partData
      const at=(aerial()||run.marked&&Math.hypot(pose.x-p.x,pose.z-p.z)<55)&&app.project(p.x,p.h+.15,p.z)
      el.at=at
      el.hidden=!at
      if(at){el.style.left=at.x+'px';el.style.top=at.y+'px'}
    }
  }
  function move(dt,held,stick){
    if(aerial())return
    const fw=stick?-stick.dy:Number(held.has('w')||held.has('arrowup'))-Number(held.has('s')||held.has('arrowdown'))
    const side=stick?stick.dx:Number(held.has('d'))-Number(held.has('a'))
    pose.yaw+=(Number(held.has('arrowright'))-Number(held.has('arrowleft')))*dt*1.93
    if(!fw&&!side)return
    const d=dt*(held.has('shift')?11:6)/Math.hypot(fw,side),c=Math.cos(pose.yaw),s=Math.sin(pose.yaw)
    const dx=(fw*s+side*c)*d,dz=(side*s-fw*c)*d
    const steps=Math.ceil(Math.hypot(dx,dz)/.28)
    for(let i=0;i<steps;i++){
      walkable(pose.x+dx/steps,pose.z)
      walkable(pose.x,pose.z+dz/steps)
    }
  }
  function freeze(){
    if(paused===null)paused=performance.now()
    flight.clear();cancelWalk()
  }
  function onClose(){
    if(!world)return
    if(run.done)return retire()
    if(paused!==null)origin+=performance.now()-paused
    paused=null
  }
  function retire(){
    if(aerial())flight.end(false)
    world.dispose()
    // Focus and remaining targets link back to every sliced mesh via their parent.
    world=run=focus=paused=null
    overlay.hidden=true;hud.hidden=false
    $('#beacons').replaceChildren()
    stage.setAttribute('aria-label',aria)
    cancelWalk()
    drawGame()
  }
  function leave(){
    const free=run.mode==='free'
    retire();close()
    if(free)menu()
    else challenges()
  }
  function result(){
    freeze();save()
    const {mode,level,rounds,score,hits,badges}=run
    const title=mode==='rush'?score+' 分':mode==='targets'?run.stars?stars(run.stars):'机会用完了':
      mode==='endless'?'完成 '+rounds+' 轮':'收获 '+badges.filter(Boolean).length+' 枚称号'
    const detail=mode==='rush'?'个人最佳 '+records.rush+' 分':mode==='targets'?'本关最佳 '+stars(records.stars[level]):
      mode==='endless'?'累计三次失误 · 个人最佳 '+records.endless+' 轮':'已解锁的称号与特效可在烟火收藏册查看。'
    panel('本局结算　/　'+modes[mode],title,'<div class="box">击碎 '+hits+' 段　·　'+detail+'</div>')
    const next=run.stars&&level+1<stages.length?[['下一关',()=>start(mode,level+1)]]:[]
    choices(...next,['再玩一局',()=>start(mode,level)],['返回挑战',leave])
    play(76,.32);play(83,.6,.12)
  }
  function pause(){
    if(!world||dialog.open||run.done)return
    freeze()
    const info=run.mode==='medals'?medals.map(([name,detail],i)=>(run.badges[i]?'✓ ':'◇ ')+name+' · '+detail).join('\n'):
      run.mode==='endless'?'每轮限时，三次超时结束。已通过的轮数会保留在个人纪录中。':
      run.mode==='targets'?'点击橙色标记下的楼体。每多留一次机会多一颗星。':
      run.mode==='rush'?'2.6 秒内连续击碎新分段可获得连击加分。':'点击建筑或对准中心按 E。进度单独保存。'
    panel('校园沙盒　/　'+modes[run.mode],'已暂停','<p>'+info+'</p><div class="box">F 切换视角　·　G 聚焦下一处<br>鸟瞰时拖动旋转、滚轮缩放。步行时按 WASD 或在屏幕左下方滑动，拖动右侧转头。</div>')
    choices(['继续游戏',close],['重新开始',restart],['退出本局',leave])
  }
  function restart(){
    if(run.done)return result()
    freeze()
    const free=run.mode==='free'
    panel('校园沙盒　/　'+modes[run.mode],free?'复原整座校园？':'重新开始本局？',
      '<p>'+(free?'这会清空自由破坏的场景进度。校园生活、挑战纪录和已解锁的奖励都会保留。':'本局进度会重置，最佳纪录和已获奖励会保留。')+'</p>')
    choices([free?'确定复原':'确定重开',()=>{
      if(!free)return start(run.mode,run.level)
      world.reset();relocate();markers();save();close();drawGame();flash('校园已复原')
    }],['取消',close])
  }
  function strike(){
    if(!tap(innerWidth/2,innerHeight/2))flash('对准楼体，或点「下一处」')
  }
  function key(k){
    const fn={f:changeView,c:changeView,t:()=>{
      pose.phase=(pose.phase+1)%5
      if(aerial()){flight.end(false);flight.open(pose,pose.phase,session)}
    },e:strike,' ':strike,g:next,escape:pause,home:home}[k]
    if(typeof fn==='function'){fn();return true}
    if(aerial()&&['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','+','=','-'].includes(k))return flight.key(k)
    return false
  }
  $('#swapView').onclick=changeView
  $('#wideShot').onclick=home
  $('#zoomIn').onclick=()=>flight.zoom(.8)
  $('#zoomOut').onclick=()=>flight.zoom(1.25)
  $('#findPart').onclick=next
  $('#strike').onclick=strike
  $('#pauseRound').onclick=pause
  $('#restartRound').onclick=restart
  $('#exitRound').onclick=leave
  return {get active(){return !!world},get progress(){return saved.length},pose,start,challenges,collection,
    tap,draw,move,key,pause,onClose}
}
