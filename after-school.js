import {spots,places,rooms} from './campus.js'
import {classmates,topics} from './school-records.js'
import {trails,startTrail,guideTrail,answerTrail,pointsFor} from './trails.js'

const $=s=>document.querySelector(s)
const stars=[
  ['北斗七星','dipper','沿勺柄找到最外侧的摇光。','摇光',[[11,42],[25,30],[39,36],[52,50],[56,75],[82,80],[90,51]]],
  ['夏季大三角','triangle','找到三角形下方的牛郎星。','牛郎星',[[21,19],[78,28],[51,82]]]
]
const cast=Object.keys(classmates)
const seconds=n=>(n/1000).toFixed(2)+' 秒'

export function afterSchool({state,app,stage,button,panel,choices,grid,close,menu,enterRoom,arrive,go,nearest,
  basketball,running,has,flagged,mark,save,stats,hud,play,drawGame,toast}){
  const club=()=>state().club
  const photos=()=>topics.filter((_,i)=>flagged('shot'+i)).length
  const maps=()=>stars.filter((_,i)=>flagged('chart'+i)).length
  const secrets=()=>[has('fish'),has('note'),flagged('arch')].filter(Boolean).length
  const stories=()=>cast.filter(k=>flagged('story-'+k)).length
  const trailRun=()=>club().trail?.run||null
  const trailStop=()=>{
    const run=trailRun()
    return run&&!run.paused?trails[run.route].stops[run.index]:null
  }
  const links=(...options)=>{
    const div=document.createElement('div')
    div.className='links playfoot'
    for(const [name,fn] of options)div.append(button(name,fn,''))
    $('#contents').append(div)
  }
  function earn(id,delta){
    if(flagged(id))return ''
    mark(id)
    const gain=stats(delta)
    save();hud();play(81,.4)
    return gain
  }
  function activities(){
    const asks=cast.filter(k=>bond(k)===1).length
    panel('玩法中心　/　校园生活','课余活动','<p class="muted">随时参加，不占课表。'+(asks?'有 '+asks+' 位同学在等你赴约。':'通关后也能回来补玩。')+'</p>',true)
    grid([
      ['01　体育馆','篮球投篮','限时最佳 '+club().hoops+' 球',court],
      ['02　田径场','接力训练',club().relay?'最佳 '+seconds(club().relay):'练习、计时与同学约战',track],
      ['03　天文馆','寻星之旅','已收藏 '+maps()+' / 2 幅星图',sky],
      ['04　摄影社','取景委托','已交付 '+photos()+' / 3 幅作品',camera],
      ['05　校园彩蛋','小橘的线索','已发现 '+secrets()+' / 3 个秘密',secretsMenu],
      ['06　同学录','好友邀约','已收集 '+stories()+' / 5 篇故事',friends]
    ])
    links(['成长与纪念册',album],['返回玩法中心',menu])
  }
  function stamps(){
    const best=club().trail?.best
    if(!best?.some(Boolean))return ''
    return '<div class="stamps" role="group" aria-label="定向赛印章与个人最佳">'+trails.map(({title},i)=>
      '<div class="'+(best[i]?'earned':'')+'"><svg aria-hidden="true" class="icon"><use href="#i-'+['camera','book','energy'][i]+'"/></svg>'+
      title+'<b>'+(best[i]?best[i]+' 分':'待集章')+'</b></div>').join('')+'</div>'
  }
  function trailMenu(){
    const {run,best}=club().trail
    panel('校园漫游　/　已完成 '+best.filter(Boolean).length+' / '+trails.length+' 条路线','校园定向赛',
      '<p>点任务卡或按 H 查看线索。每站 100 分，每次答错扣 20 分，可看提示重试。按 R 自动带路，每站只扣一次 20 分。每站最低 40 分。</p>'+
      (run?'<div class="box">当前路线　<strong>'+trails[run.route].title+' · 第 '+(run.index+1)+' / 3 站</strong>　'+run.score+' 分'+(run.paused?' · 已暂停':' · 进行中')+'</div>':''),true)
    if(run)links(
      [run.paused?'继续当前路线':'查看本站线索',run.paused?resumeTrail:trailHelp],
      [run.paused?'放弃当前路线':'暂停当前路线',run.paused?confirmAbandonTrail:pauseTrail]
    )
    grid(trails.map((route,i)=>[
      '0'+(i+1)+'　'+(best[i]?'最佳 '+best[i]+' / 300 分':'尚未完成'),route.title,route.desc,()=>beginTrail(i)
    ]))
    links(['返回玩法中心',menu])
  }
  function beginTrail(route){
    const current=trailRun()
    if(current&&current.route!==route){
      panel('校园定向赛　/　路线进度','换一条路线？',
        '<p>开始「'+trails[route].title+'」会放弃「'+trails[current.route].title+'」本局进度，已记录的最佳成绩会保留。</p>')
      choices(['继续当前路线',resumeTrail],['开始新路线',()=>launchTrail(route)])
      return
    }
    if(current)return resumeTrail()
    launchTrail(route)
  }
  function launchTrail(route){
    if(!startTrail(club(),route))return
    save();hud();drawGame();close()
    toast(trailStop().clue,3000)
  }
  function resumeTrail(){
    const run=trailRun()
    if(!run)return trailMenu()
    run.paused=false
    save();hud();drawGame();close()
    toast(trailStop().clue,3000)
  }
  function pauseTrail(){
    const run=trailRun()
    if(!run)return trailMenu()
    run.paused=true
    save();hud();trailMenu()
  }
  function confirmAbandonTrail(){
    const run=trailRun()
    if(!run)return trailMenu()
    panel('校园定向赛　/　路线进度','放弃当前路线？',
      '<p>这局的临时得分和进度会清除，个人最佳成绩会保留。</p>')
    choices(['继续当前路线',resumeTrail],['放弃并返回路线选择',()=>{
      club().trail.run=null;save();hud();trailMenu()
    }])
  }
  function trailGuide(){
    const stop=trailStop()
    if(!stop)return false
    if(nearest()===stop.key&&(!rooms[stop.key]||state().room===stop.key)){go(stop.key,'trail');return true}
    if(go(stop.key,'trail')&&guideTrail(club()))save()
    return true
  }
  function trailHelp(){
    const run=trailRun(),stop=trailStop()
    if(!stop)return false
    const here=nearest()===stop.key
    panel('校园定向赛　/　第 '+(run.index+1)+' 站',stop.title,
      '<p class="dialogue">'+stop.clue+'</p><p class="muted">'+(here?'已到站，可以直接作答。':'走近后点互动按钮或按 E 作答。')+'</p>')
    const points='本题可得 '+pointsFor(run)+' 分'
    const options=here?[['现场作答',askTrail,points]]:[
      ['自己去寻找',close,points],['自动带路',trailGuide,'带路后可得 '+pointsFor({...run,guided:true})+' 分']]
    choices(...options,['暂停当前路线',pauseTrail,'保留进度，恢复课表指引'])
    return true
  }
  function trailStatus(){
    const run=trailRun()
    if(!run||run.paused)return null
    return {
      chapter:'校园定向赛　/　'+trails[run.route].title,
      mission:'第 '+(run.index+1)+' / 3 站　·　'+trailStop().title
    }
  }
  function visitTrail(key){
    if(trailStop()?.key!==key)return false
    askTrail()
    return true
  }
  function askTrail(){
    const run=trailRun(),stop=trailStop(),route=trails[run.route]
    panel('校园定向赛　/　'+route.title,stop.title,
      '<div class="chalk"><small>第 '+(run.index+1)+' 站　·　找到线索并作答</small><h2>'+stop.question+'</h2></div>'+
      (run.misses?'<p class="muted">再试一次。提示　'+stop.hint+'</p>':'')+
      '<div class="box">本题可得 <strong>'+pointsFor(run)+' 分</strong>　·　本局 '+run.score+' 分'+
      (run.guided?'　·　已带路':'')+(run.misses?'　·　答错 '+run.misses+' 次':'')+'</div>')
    choices(...stop.options.map((option,i)=>[option,()=>{
      const result=answerTrail(club(),i)
      if(!result)return
      if(!result.correct){save();askTrail();return}
      save();hud();drawGame()
      if(result.finished){
        panel('校园定向赛　/　路线完成',route.title+(result.record?'　·　新纪录':''),
          '<p>'+route.finish+'</p><div class="box">本局 <strong>'+result.score+' 分</strong>　·　个人最佳 '+club().trail.best[run.route]+' 分</div>'+
          stamps()+'<small>'+(club().trail.best.every(Boolean)?'三枚印章集齐，获得称号「校园领航员」。':'印章已收入纪念册。集齐三枚可获得「校园领航员」称号。')+'</small>')
        choices(['返回路线',trailMenu],['再跑一次',()=>launchTrail(run.route)],['查看纪念册',album])
      }else{
        const next=trailStop()
        panel('校园定向赛　/　回答正确',stop.title,
          '<p>'+stop.note+'</p><div class="box">+'+result.points+' 分　·　本局 <strong>'+result.score+' 分</strong></div>')
        choices(['下一站',()=>{close();toast(next.clue,3000)}],['查看路线',trailMenu])
      }
    }]))
    $('.stack').classList.add('trail-answers')
  }
  function court(){
    panel('课余活动　/　体育馆','篮球投篮','<p>在罚球线前出手。黄线越接近绿区中心，投得越准。单轮投进三球，可以和苏禾一起收下这段回忆。</p>'+
      '<div class="box">30 秒个人最佳　<strong>'+club().hoops+' 球</strong></div>')
    choices(['自由投篮',()=>basketball(false)],['30 秒限时赛',()=>basketball(true)],['返回课余活动',activities])
  }
  function track(){
    panel('课余活动　/　田径场','接力训练','<p>踩准五个节奏点。计时赛从起跑到第五次迈步计时，跑完动画不计入成绩。每次失误加 1.5 秒。</p>'+
      '<div class="box">个人最佳　<strong>'+(club().relay?seconds(club().relay):'等你起跑')+'</strong></div>')
    function begin(event){
      arrive(1)
      running(true,true,event)
    }
    choices(['自由练习',()=>begin('')],['100 米计时赛',()=>begin('time')],
      has('thanks')?['和高远约战',()=>begin('duel'),'8.50 秒内踩准至少 4 次，赢得称号']:['找高远聊聊',()=>friend('captain'),'归还蓝色水壶，收到比赛邀请'],
      ['返回课余活动',activities])
  }
  function finishRun(event,elapsed,hits){
    const best=!club().relay||elapsed<club().relay
    if(best)club().relay=elapsed
    const gain=earn('timed',[0,0,3])
    const won=elapsed<=8500&&hits>=4
    if(event==='duel'){
      mark('duel')
      if(won)mark('beat-captain')
    }
    save()
    const words=event==='duel'?won?'获得称号「疾风少年」。高远和你击了个掌。「下一棒就交给你了！」':'高远在终点等你。「下一趟我给你喊节奏。」':'完成了一次计时接力。'
    panel('田径场　/　'+(event==='duel'?'同学约战':'计时赛'),seconds(elapsed)+(best?' · 新纪录':''),
      '<div class="box">命中 '+hits+' / 5 次　·　最佳 '+seconds(club().relay)+'</div><p>'+words+' '+gain+'</p>')
    choices(...(event==='duel'?[['读高远的留言',()=>friend('captain')]]:[]),['再跑一轮',()=>running(true,true,event)],['返回活动',activities])
  }
  function sky(){
    panel('图书馆　/　天文馆','寻星之旅','<p>先在球幕厅认星，再去观测室用寻星镜找出目标。星图为教学示意。</p>')
    choices(...stars.map(([name,view,hint],i)=>[name,()=>{
      enterRoom('books',view)
      mark('sky'+i);save()
      toast(hint+' 按 E 继续观测。',4100)
    },flagged('chart'+i)?'已收藏 · '+hint:flagged('sky'+i)?'已认星 · '+hint:hint]),
      ['前往观测室',()=>{enterRoom('books','finder');toast('按 E 使用寻星镜')}],['返回课余活动',activities])
  }
  function scope(){
    panel('天文观测室　/　寻星镜','选择观测目标','<p>请对照在球幕厅见过的星图，点选目标星。</p>')
    choices(...stars.map(([name],i)=>[name,()=>flagged('sky'+i)?chart(i):sky(),
      flagged('chart'+i)?'查看已收藏的星图':flagged('sky'+i)?'开始观测':'先去球幕厅认星']),['返回活动',activities])
  }
  function chart(i){
    const [name,,hint,target,points]=stars[i]
    const seen=flagged('chart'+i)
    if(!seen&&(state().room!=='books'||state().level!==4))enterRoom('books','finder')
    const labels=i?['天津四','织女星','牛郎星']:['摇光','开阳','玉衡','天权','天玑','天璇','天枢']
    const trace=points.concat([points[i?0:3]]).map(([x,y])=>x+','+y*.6).join(' ')
    panel('天文观测室　/　'+(seen?'已收藏':'寻找目标'),name,
      '<p id="clue" role="status">'+(seen?'星图已收入纪念册。':hint)+'</p><div class="chart"><svg viewBox="0 0 100 60" aria-hidden="true"><polyline points="'+trace+'" fill="none" stroke="#a0c9ef" stroke-width=".36"/></svg></div>')
    points.forEach(([x,y],n)=>{
      const b=button('✦',()=>{
        if(labels[n]!==target){
          $('#clue').textContent='这是'+labels[n]+'。'+hint;return
        }
        const gain=earn('chart'+i,[0,3,2])
        $('#clue').textContent='找到了'+target+'！星图已收藏。'+gain
        b.classList.add('found')
        b.setAttribute('aria-pressed','true')
      },'spark')
      b.setAttribute('aria-label',labels[n])
      b.title=labels[n]
      if(seen&&labels[n]===target)b.classList.add('found')
      b.style.left=x+'%';b.style.top=y+'%'
      $('.chart').append(b)
    })
    links(['另一幅星图',()=>flagged('sky'+(1-i))?chart(1-i):sky()],['找陈默',()=>friend('math')],['课余活动',activities])
  }
  function camera(){
    panel('摄影社　/　叶小满的委托','三张校园明信片','<p>选一处取景地，面向画面中的建筑，按 P 或点相机。取景成功后，在照片下方交付作品。</p>')
    choices(...topics.map(([title,name,i,...subject],n)=>[title,()=>{
      mark('camera');arrive(i,subject);toast('对准'+name+'，按 P 或点相机',3400)
    },name+(flagged('shot'+n)?' · 已收入相册':' · 去取景')]),['查看相册',album],['返回课余活动',activities])
  }
  function preview(canvas,at){
    const node=document.createElement('canvas')
    node.width=336;node.height=210
    const k=Math.min(canvas.width/node.width,canvas.height/node.height)
    const w=k*node.width,h=k*node.height
    const cx=at?at.x*stage.width/innerWidth:canvas.width/2,cy=at?at.y*stage.height/innerHeight:canvas.height/2
    const x=Math.max(0,Math.min(canvas.width-w,cx-w/2)),y=Math.max(0,Math.min(canvas.height-h,cy-h/2))
    node.getContext('2d').drawImage(canvas,x,y,w,h,0,0,node.width,node.height)
    return node.toDataURL('image/jpeg',.79)
  }
  function submitPhoto(pic){
    if(!flagged('camera')||photos()===topics.length)return
    const s=state()
    let at
    const i=topics.findIndex(([,,where,x,z,h])=>{
      const [,,px,pz]=places[where]
      if(s.room||Math.hypot(s.x-px,s.z-pz)>12)return false
      at=app.project(x,h,z)
      return at&&Math.abs(at.x/innerWidth-.5)<.39&&Math.abs(at.y/innerHeight-.5)<.39
    })
    if(i<0||flagged('shot'+i)){
      links([i<0?'取景未对准 · 查看委托':'本张已交付 · 换个地点',camera])
      return
    }
    const image=preview(pic,at)
    choices(['交付「'+topics[i][0]+'」',()=>{
      club().photos[i]=image
      const gain=earn('shot'+i,[0,1,3])
      panel('摄影社　/　'+photos()+' 张已交付','照片冲洗好了','<img class="snapshot" src="'+image+'" alt="'+topics[i][0]+'"><p>叶小满把照片夹在书页里。'+gain+'</p>')
      choices(['继续摄影委托',camera],['找叶小满',()=>friend('friend')],['回到校园',close])
    }])
  }
  function secretsMenu(){
    const found=secrets()
    panel('校园彩蛋　/　'+found+' 项已发现','小橘的线索','<p>小橘从长椅下钻出来，尾巴扫过一张旧照片。照片上的桥，和东花园那座很像。</p>')
    choices([has('fish')?'✓ 爪印 · 再看小橘':'寻找小橘',()=>go('cat','side'),'下沉广场东边，树荫下的长椅'],
      [has('note')?'✓ 旧照片 · 找程雨':'寻找旧照片',()=>has('note')?friend('poet'):go('note'),'宿舍附近的林荫路'],
      [flagged('arch')?'✓ 石桥暗记':'去东花园找暗记',()=>{arrive(9);go('arch','side')},'走到拱桥最高处，看看栏杆边缘'],
      ['返回活动',activities])
  }
  const invited=k=>({
    captain:has('thanks'),friend:has('photo'),math:state().flags.some(f=>/^\d-math$/.test(f)),
    roomie:state().flags.some(f=>/^\d-snack$/.test(f)),poet:has('note')
  })[k]
  const ready=k=>({captain:flagged('duel'),friend:photos()>0,math:maps()===2,
    roomie:flagged('hooper'),poet:flagged('history')&&flagged('arch')})[k]
  function bond(k){
    return flagged('story-'+k)?3:!invited(k)?0:ready(k)?2:1
  }
  function friends(){
    panel('课余活动　/　同学录','好友邀约','<p class="muted">初识、赴约、收下留言，每位同学都有自己的故事。</p>')
    choices(...cast.map(k=>{
      const n=bond(k)
      return [spots[k].name+'　'+'♥'.repeat(n)+'♡'.repeat(3-n),()=>friend(k),
        ['去打个招呼','新邀约 · '+classmates[k][1],'等你收下留言',classmates[k][0]][n]]
    }),['返回活动',activities])
  }
  function friend(k){
    const [title,invite,story,note]=classmates[k],name=spots[k].name
    const n=bond(k)
    if(!n){
      const [hint,label,fn]={
        captain:['你看见我的蓝色水壶了吗？我刚绕着跑道跑了一圈。',has('water')?'归还水壶':'去跑道找水壶',()=>go(has('water')?'captain':'water','side')],
        friend:['我的银杏书签掉在图书馆附近了。你能帮我找找吗？',has('leaf')?'归还书签':'去找银杏书签',()=>go(has('leaf')?'friend':'leaf','side')],
        math:['来解一道题吧！等你算完，一起去找天上的星星。','去找陈默',()=>go('math')],
        roomie:['忙了一上午，一起去吃点东西？','一起去餐厅',()=>{enterRoom('hall','counter');go('menu')}],
        poet:['有人在宿舍旁捡到了一张旧照片，我想知道它的来历。','去找旧照片',()=>go('note')]
      }[k]
      panel('同学录　/　初识',name,'<p class="dialogue">“'+hint+'”</p>')
      choices([label,fn],['返回同学录',friends])
    }else if(n===1){
      panel('同学录　/　♥♡♡',name+'的邀约','<p class="dialogue">“'+invite+'”</p>')
      const action={
        captain:['赴约 · 田径场',track],friend:['赴约 · 摄影社',camera],
        math:['赴约 · 天文馆',sky],roomie:['赴约 · 体育馆',court],
        poet:!flagged('history')?['去图书馆查校史',()=>{enterRoom('books','foyer');go('archive')}]:['寻找照片里的石桥',secretsMenu]
      }[k]
      choices(action,['稍后再约',friends])
    }else if(n===2){
      panel('同学录　/　♥♥♡',title,'<p>'+story+'</p><p class="muted">'+name+'把一页留言递给你。</p>')
      choices(['收下留言和合照',()=>{
        const {x,z}=spots[k]
        app.render({room:null,x:x-.42,z:z+2.24,yaw:0,pitch:-.27,still:true,phase:2,time:0,
          photoPose:{x:x-.86,z,yaw:Math.PI,pitch:0,still:true,time:0}})
        club().photos[k]=preview(stage)
        drawGame()
        earn('story-'+k,[0,1,5])
        friend(k)
      }],['稍后再读',friends])
    }else{
      const photo=club().photos[k]
      panel('同学录　/　'+name+'　♥♥♥',title,
        (photo?'<img class="snapshot" src="'+photo+'" alt="与'+name+'的合影">':'')+
        '<p>'+story+'</p><div class="box">“'+note+'”　—— '+name+'</div>')
      choices(['翻看同学录',friends],['回到纪念册',album])
    }
  }
  function invite(k){
    if(bond(k))links([bond(k)===3?'翻看同学故事':bond(k)===2?'收下同学留言':'查看新邀约',()=>friend(k)])
  }
  function album(){
    const badges=[
      ['神投手',flagged('hooper'),'单轮投进 3 球'],['疾风少年',flagged('beat-captain'),'在接力约战中获胜'],
      ['追星人',maps()===2,'收齐 2 幅星图'],['校园摄影师',photos()===3,'交付 3 张照片'],
      ['寻迹者',secrets()===3,'找到小橘的 3 条线索'],['知心同窗',stories()===5,'收下 5 位同学的留言'],
      ['校园领航员',club().trail?.best.every(Boolean),'完成 3 条校园定向赛路线']
    ]
    const titles=badges.filter(([,ok])=>ok).map(([title])=>'<span class="tag">'+title+'</span>').join('')
    const todo=badges.filter(([,ok])=>!ok)
    panel('成长与纪念册　/　'+stories()+' 篇故事','我们的课余时光',
      '<div class="box">限时投篮 '+club().hoops+' 球　·　接力 '+(club().relay?seconds(club().relay):'暂无成绩')+'</div>'+
      '<div class="tags">'+titles+'</div>'+stamps()+
      (todo.length?'<details><summary>成长称号　'+(badges.length-todo.length)+' / '+badges.length+'　·　查看目标</summary>'+
        todo.map(([name,,hint])=>'<p>'+name+'　·　'+hint+'</p>').join('')+'</details>':'')+'<div class="album"></div>',true)
    for(const [k,src] of Object.entries(club().photos)){
      const frame=document.createElement('figure')
      const title=topics[k]?.[0]||('与'+spots[k].name+'的合照')
      const picture='<img alt="'+title+'" src="'+src+'">'
      if(classmates[k]){
        const story=button('读'+spots[k].name+'的留言',()=>friend(k),'')
        story.insertAdjacentHTML('afterbegin',picture)
        frame.append(story)
      }else frame.innerHTML=picture+'<figcaption>'+title+'</figcaption>'
      $('.album').append(frame)
    }
    links(['同学录　'+stories()+' / 5',friends],['星图　'+maps()+' / 2',scope],['摄影　'+photos()+' / 3',camera])
    choices(['返回课余活动',activities])
  }
  return {activities,court,track,finishRun,sky,scope,camera,submitPhoto,secretsMenu,friends,friend,invite,album,
    trailMenu,trailStop,trailStatus,trailGuide,trailHelp,visitTrail}
}
