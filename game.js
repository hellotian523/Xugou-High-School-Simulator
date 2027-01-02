import {createCampus} from './scene.js'
import {birdView} from './flight.js'
import {sandbox} from './sandbox.js'
import {schoolRecords,ending,shotAt} from './school-records.js'
import {readTrail} from './trails.js'
import {afterSchool} from './after-school.js'
import {navigatorFor,insidePath,indoorBlocked} from './navigation.js'
import {worldPose,localPose,walkStep,restorePose} from './campus.js'
import {places,spots,rooms,songs,zone,lane,groundHeight,approach,clinicApproach,roomName,inRoom,outside,floorAt,nextLevel} from './campus.js'

async function main(){
  'use strict'
  const $=selector=>document.querySelector(selector)
  const stage=$('#world')
  const dialog=$('dialog'), body=$('#contents')
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
  const icon=id=>'<svg class="icon" aria-hidden="true"><use href="#i-'+id+'"/></svg>'
  const schedule=[
    [
      ['07:20',0,'board','查看分班榜','roll'],
      ['08:00',0,'school','去教室上课','class'],
      ['11:50',1,'hall','到餐厅吃午饭','lunch'],
      ['15:40',1,'field','参加体育课','run'],
      ['17:20',2,'books','图书馆寻书','memory'],
      ['19:00',3,'school','去上晚自习','study'],
      ['21:30',4,'dorm','回宿舍休息','sleep']
    ],
    [
      ['07:10',0,'friend','和小满晨读','read'],
      ['09:10',0,'school','上科学课','science'],
      ['12:00',1,'hall','和同学拼桌','lunch'],
      ['16:10',1,'books','设计社团海报','paint'],
      ['18:10',2,'friend','送出招新海报','deliver'],
      ['21:20',4,'dorm','回宿舍休息','sleep']
    ],
    [
      ['07:25',0,'captain','领取号码布','race'],
      ['10:00',1,'field','运动会接力','relay'],
      ['12:10',1,'hall','吃庆功午餐','lunch'],
      ['16:30',2,'poet','筹备校园广播','radio'],
      ['19:00',3,'arts','参加社团展演','music'],
      ['21:40',4,'dorm','收好这段时光','sleep']
    ]
  ]
  const days=['初到徐中','社团招新','秋日运动会']
  const keepsakes={
    card:['校园卡','高一（6）班 · 宿舍 1-302-1'],
    fish:['小橘的爪印','它把爪印留在了你的笔记本上。'],
    thanks:['手写感谢信','高远说，接力赛的第一棒交给你了。'],
    leaf:['银杏书签','图书馆外捡到的书签，背面写着「满」。'],
    photo:['合影底片','叶小满把摄影社的第一张底片送给了你。'],
    water:['蓝色水壶','瓶底写着「校田径队 · 高远」。'],
    note:['旧照片','泛黄的相纸背后，写着「一九四六」。'],
    art:['手绘海报','你的第一张社团招新海报。'],
    number:['接力号码布','有汗水，有呐喊，还有一起跑过的人。'],
    star:['全勤印章','完成了徐中的三天校园生活。']
  }
  const labels=[['energy','体力','#f7b22b'],['book','学识','#429cf3'],['heart','心情','#f76263']]
  const saveKey='xuzhong.3d.v7'
  function fresh(){
    const [,,x,z,yaw,pitch]=places[5]
    return {day:0,slot:0,stats:[80,12,56],items:[],flags:[],log:[],x,z,yaw,pitch,room:null,done:false,art:[],sound:false,club:schoolRecords({}),
      level:0,layout:4,third:true,still:matchMedia('(prefers-reduced-motion: reduce)').matches}
  }
  function load(){
    try {
      const s=JSON.parse(localStorage.getItem(saveKey))
      if(!s||!Number.isInteger(s.day)||!Number.isInteger(s.slot)||!schedule[s.day]?.[s.slot]||
         !Array.isArray(s.stats)||s.stats.length!==3||!s.stats.every(v=>Number.isInteger(v)&&v>=0&&v<=100)||
         !Array.isArray(s.items)||!s.items.every(i=>typeof i==='string'&&Object.hasOwn(keepsakes,i))||
         ![s.flags,s.log].every(arr=>Array.isArray(arr)&&arr.every(i=>typeof i==='string'))||
         !Array.isArray(s.art)||![0,2].includes(s.art.length)||!s.art.every(i=>Number.isInteger(i)&&i>=0&&i<3)||
         ![s.x,s.z,s.yaw,s.pitch].every(Number.isFinite)||typeof s.done!=='boolean'||
         (s.room!==null&&!(typeof s.room==='string'&&Object.hasOwn(rooms,s.room))))return fresh()
      const pose=restorePose(s)
      return {...s,...pose,club:schoolRecords(s),third:s.third!==false,pitch:clamp(s.pitch,-1.25,1.25),yaw:(pose.yaw??s.yaw)%(2*Math.PI)}
    } catch {return fresh()}
  }
  let s=load(),saved=true
  const current=()=>schedule[s.day][s.slot]
  const skyNames=['晨光','晴昼','夕照','晚自习','夜色']
  let daylight=null
  const lighting=()=>daylight??current()[1]
  function changeLight(){
    const n=(lighting()+1)%5
    daylight=n===current()[1]?null:n
    hud();drawGame()
    toast(daylight===null?'光照已跟随课表':skyNames[n]+'　·　仅预览光照，课表时间不变',1250)
  }
  const has=id=>s.items.includes(id)
  const flagged=id=>s.flags.includes(id)
  const mark=id=>{if(!flagged(id))s.flags.push(id)}
  const once=id=>flagged(s.day+'-'+id)
  const use=id=>mark(s.day+'-'+id)
  function receive(id){
    if(has(id))return
    s.items.push(id)
    $('#bag').classList.add('new')
  }
  function save(){
    try {localStorage.setItem(saveKey,JSON.stringify(s)); saved=true}
    catch {
      if(saved)toast('浏览器未允许存档，进度仅在本页保留')
      saved=false
    }
  }
  function stats(delta){
    const changed=[]
    delta.forEach((amount,i)=>{
      const old=s.stats[i]
      s.stats[i]=clamp(old+amount,0,100)
      const d=s.stats[i]-old
      if(d)changed.push(labels[i][1]+(d>0?' +':' ')+d)
    })
    return changed.join('　')
  }
  function hud(){
    const trail=life.trailStatus()
    app.setClock(current()[0])
    $('#clock').textContent=current()[0]
    $('#date').textContent='9月'+(s.day+1)+'日　周'+'二三四'[s.day]
    $('#weather').setAttribute('href',lighting()>=3?'#i-moon':'#i-sun')
    $('#timeToggle').title=skyNames[lighting()]+' · 切换校园光照 (T)'
    $('#timeToggle').setAttribute('aria-label',$('#timeToggle').title)
    $('#previewTime').textContent=daylight===null?'':skyNames[lighting()]
    $('#perspective span').textContent=s.third?'第三人称':'第一人称'
    $('#perspective').setAttribute('aria-pressed',String(s.third))
    $('#mission').textContent=trail?.mission||(s.done?'查看三日纪念册':current()[3])
    $('#chapter').textContent=trail?.chapter||(s.done?'自由探索':'第'+'一二三'[s.day]+'天 · '+days[s.day])
    $('#quest').title=trail?'校园定向赛 · 查看当前站点线索 (Q)':'直接前往当前任务 (Q)'
    marker.title=trail?'点此查看线索，按 R 自动带路':'按箭头步行，R 自动带路，点击直接前往'
    $('#stats').innerHTML=labels.map(([i,text,color],j)=>
      '<span class="stat">'+icon(i)+text+'<span class="meter"><i style="width:'+s.stats[j]+'%;background:'+color+'"></i></span><b>'+s.stats[j]+'</b></span>'
    ).join('')
    $('#sound use').setAttribute('href',s.sound?'#i-sound':'#i-muted')
    $('#sound').title=(s.sound?'关闭':'开启')+'声音 (V)'
    $('#sound').setAttribute('aria-label',$('#sound').title)
  }
  let notification
  function toast(text,duration=2350){
    const el=$('#notice')
    clearTimeout(notification)
    el.textContent=text
    notification=setTimeout(()=>el.textContent='',duration)
  }

  // Short, original pentatonic phrases played locally after a user gesture.
  let audio,volume,beat=0,nextBeat=0
  function audioStart(){
    if(!s.sound||!window.AudioContext)return
    if(!audio){
      audio=new AudioContext()
      volume=audio.createGain(); volume.gain.value=.36;volume.connect(audio.destination)
    }
    if(audio.state==='suspended')audio.resume().catch(()=>{})
  }
  function play(note,len=.32,delay=0,gain=.22,wave='sine'){
    if(!audio||!s.sound||document.hidden)return
    const t=audio.currentTime+delay,osc=audio.createOscillator(),amp=audio.createGain()
    osc.type=wave;osc.frequency.value=440*2**((note-69)/12)
    amp.gain.setValueAtTime(.0001,t);amp.gain.linearRampToValueAtTime(gain,t+.015)
    amp.gain.exponentialRampToValueAtTime(.0001,t+len)
    osc.connect(amp);amp.connect(volume);osc.start(t);osc.stop(t+len+.01)
  }
  function chime(){[72,76,79,84].forEach((v,i)=>play(v,.52,i*.095,.28))}
  function toggleAudio(){
    s.sound=!s.sound
    audioStart()
    if(volume)volume.gain.value=s.sound?.36:0
    if(s.sound)chime()
    save();hud();toast(s.sound?'已开启校园音乐与音效':'已静音',1250)
  }
  function music(now){
    if(!s.sound||!audio||dialog.open||now<nextBeat)return
    const night=current()[1]>=3
    const score=[76,79,81,0,79,76,74,0,72,74,76,79,74,0,0,0,69,72,74,0,76,79,81,0,79,76,74,72,69,0,0,0]
    const i=beat++%score.length
    if(i%4===0)play([48,52,53,55,45,52,50,55][i/4],1.8,0,.13,'triangle')
    if(score[i])play(score[i]-(night?12:0),1.15,0,.12)
    nextBeat=now+(night?.47:.36)
  }

  const app=await createCampus(stage,async (text,fraction)=>{
    $('#loading small').textContent=text
    $('#loading i').style.setProperty('--loaded',fraction*100+'%')
    await new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,0)))
  },s.quality!==false)
  const held=new Set()
  const outdoorSpots=Object.entries(spots)
  const roomSpots=Object.fromEntries(Object.entries(rooms).map(([key,room])=>[key,Object.entries(room.spots)]))
  const entries=()=>roomSpots[s.room]||outdoorSpots
  const spot=key=>rooms[s.room]?.spots[key]||spots[key]
  const district=()=>s.room?zone(spots[s.room].x,spots[s.room].z):zone(s.x,s.z)
  const place=()=>s.room?roomName(s.room,s.x,s.z,s.level):clinicApproach(s.x,s.z)?'医务室南门外':places[district()][0]
  const doors=Object.keys(rooms)
  const buildingName=key=>key==='school'?'中楼西翼':key==='jinhe'?'红楼':spots[key].name
  function venue(){
    if(s.room)return
    let nearest,d=15
    for(const key of doors){
      const length=distance(spots[key])
      if(length<d){d=length;nearest=key}
    }
    if(nearest)return nearest
    if(clinicApproach(s.x,s.z))return 'clinic'
    return ({0:'dorm',3:'hall',4:'books',6:'office',7:s.x>5?'east':'school',8:s.x<0?'senior':'labs',
      10:'arts',11:s.z< -8?'gym':'pool',13:'jinhe'})[district()]
  }
  const exists=o=>!o.item||(!has(o.item)&&!flagged(o.item+'-given'))
  const sameRoom=o=>!s.room||s.level===(o.level||0)&&place()===roomName(s.room,o.x,o.z,o.level)
  const distance=o=>Math.hypot(o.x-s.x,o.z-s.z)
  let time=3,prior=0,aim=null,hover=null,step=0,bob=0,stick=null,drag=null,guide=null
  const nearBtn=$('#action'),marker=$('#marker'),tip=$('#tip')
  const flight=birdView(stage,app,{freeze:cancelWalk,walk:drawGame,select:arrive,toast})
  const arena=sandbox({app,flight,stage,panel,close,choices,button,grid,toast,play,cancelWalk,drawGame,settings:()=>s,menu:playMenu})
  const life=afterSchool({state:()=>s,app,stage,button,panel,choices,grid,close,menu:playMenu,enterRoom,arrive,
    go,nearest,basketball,running,has,flagged,mark,save,stats,hud,play,drawGame,toast})
  const navigate=navigatorFor(app.solids(null))
  function arrive(i,subject){
    const [name,,x,z,...angles]=places[i]
    if(dialog.open)close()
    if(subject){
      const [px,pz,y]=subject
      angles[0]=Math.atan2(px-x,z-pz)
      angles[1]=Math.atan2(y-1.68,Math.hypot(px-x,z-pz))
    }
    teleport(x,z,...angles)
    toast('已到达 · '+name,1100)
  }
  function fly(){
    if(dialog.open)close()
    toast('')
    flight.open(s.room?spots[s.room]:s,lighting())
    drawGame()
  }
  function nearest(){
    let min=Infinity,found=null
    for(const [key,o] of entries()){
      const d=distance(o)
      if(!exists(o)||d>(o.radius||2.8))continue
      if(!sameRoom(o))continue
      const alignment=(Math.sin(s.yaw)*(o.x-s.x)-Math.cos(s.yaw)*(o.z-s.z))/(d||1)
      const cost=d-alignment*.85
      if(cost<min){found=key;min=cost}
    }
    return found
  }
  function cancelWalk(){
    if(guide)save()
    held.clear();aim=null;stick=null;drag=null;bob=0;guide=null
    $('#touchpad').hidden=true
  }
  function tour(){
    if(guide)return cancelWalk()
    if(dialog.open)close()
    teleport(...places[5].slice(2))
    hideHints()
    guide={index:0,stuck:0}
  }
  function walkToTask(){
    if(guide)return cancelWalk()
    if(life.trailGuide())return
    if(s.done)return summary()
    if(dialog.open)close()
    if(s.room===current()[2])return indoorWalk()
    if(s.room)return indoorWalk('exit',current()[2])
    walkOutside(current()[2])
  }
  function walkOutside(key){
    const goal=spots[key]
    cancelWalk();hideHints()
    if(!rooms[key]&&distance(goal)<(goal.radius||2.5))return visit(key)
    guide={key,goal,stuck:0}
  }
  function walkThrough(key,exit=false,after){
    const [,x,z]=rooms[key].views.entry
    const [ox,oz]=outside(spots[key])
    guide={key,exit,after,stuck:0,cross:exit?{x:ox,z:oz}:worldPose({room:key,x,z})}
  }
  function crossDoor(dt){
    const {key,exit,cross,after}=guide
    const p=worldPose(s)
    const goal=localPose(s.room,cross)
    const dx=goal.x-s.x,dz=goal.z-s.z,d=Math.hypot(dx,dz)
    if(d<1e-6&&s.room===(exit?null:key)){
      if(exit)Object.assign(s,{x:cross.x,z:cross.z,level:0})
      guide=null;save()
      if(after)return walkOutside(after)
      if(!exit&&rooms[key].spots[key])return indoorWalk()
      toast(exit?'已走出'+spots[key].name:'走进'+spots[key].name)
      return
    }
    const delta=Math.atan2(dx,-dz)-s.yaw
    s.yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,dt*6)
    const r=Math.min(1,dt*2.56/(d||1))
    Object.assign(s,walkStep(s,dx*r,dz*r,canStand))
    const q=worldPose(s)
    guide.stuck=Math.hypot(p.x-q.x,p.z-q.z)<.0001?guide.stuck+dt:0
    if(guide.stuck>.6){cancelWalk();toast('门前有障碍，请稍微挪开后再试。')}
  }
  function follow(dt){
    if(guide.cross)return crossDoor(dt)
    const goal=guide.goal,turn=goal&&navigate(s,goal)
    if(goal&&!turn){
      cancelWalk();toast(life.trailStop()?'请移到开阔处再试，或按 Q 查看线索。':'请移到开阔处再试，或按 Q 直达任务。');return
    }
    const [x,z,yaw,pitch]=goal?[turn.x,turn.z,Math.atan2(turn.x-s.x,s.z-turn.z),.041]:(guide.lesson||approach)[guide.index]
    const dx=x-s.x,dz=z-s.z,d=Math.hypot(dx,dz)
    const speed=guide.lesson?2.37:goal?turn.metres<8?4.8:8.69:guide.index<6?5.4:guide.index>15?4.31:9.2
    const r=Math.min(speed*dt,d)/(d||1)
    const nx=s.x+r*dx,nz=s.z+r*dz
    const delta=yaw-s.yaw
    s.yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,dt*(goal||guide.indoors?5.22:1.89))
    const level=nextLevel(s,nx,nz)
    const slope=guide.lesson&&d>.1?Math.atan2(floorAt(s.room,nx,nz,level)-floorAt(s.room,s.x,s.z,s.level),d*r):0
    s.pitch+=(pitch+slope*.82-s.pitch)*Math.min(1,dt*4.36)
    if(!free(nx,nz,level)){
      guide.stuck+=dt
      if(guide.stuck>.47){cancelWalk();toast('前方有障碍，请稍微挪开后再试。')}
      return
    }
    s.x=nx;s.z=nz;s.level=level;guide.stuck=0
    if(goal){
      if(!turn.final||d>.37)return
      if(rooms[guide.key]?.views)return walkThrough(guide.key)
      const station=life.trailStop()?.key===guide.key
      s.yaw=Math.atan2(goal.x-s.x,s.z-goal.z)
      // Frame the subject to the right of the player's backpack.
      if(station&&s.third&&(goal.id||goal.cat))s.yaw-=.65
      s.pitch=station&&goal.y<1.68?Math.atan2(goal.y-1.68,distance(goal)):0
      cancelWalk();save();toast('到达'+goal.name+'　·　按 E 互动')
    }else if(d<=speed*dt&&++guide.index===(guide.lesson||approach).length){
      if(guide.lesson){
        if(guide.exit)return walkThrough(s.room,true,guide.after)
        const target=rooms[s.room].spots[guide.key||s.room]
        s.yaw=Math.atan2(target.x-s.x,s.z-target.z)
        s.pitch=Math.atan2((target.y??1.57)-1.68,distance(target))
        guide=null;save();toast('到达'+target.name+'　·　按 E 互动');return
      }
      guide=null;save();toast('到达国旗台　·　走近分班榜查看班级')
    }
  }
  function teleport(x,z=17,yaw=0,pitch=.08,room=null,level=0){
    cancelWalk()
    Object.assign(s,{x,z,yaw,pitch,room,level})
    hover=null
    drawGame();save()
  }
  function enterRoom(key,view=rooms[key].views.foyer?'foyer':'entry'){
    if(dialog.open)close()
    const [,x,z,yaw,pitch,level]=rooms[key].views[view]
    teleport(x,z,yaw,pitch,key,level)
    play(72,.24)
  }
  function indoorWalk(key=s.room,after){
    if(dialog.open)close()
    if(guide)return cancelWalk()
    const room=rooms[s.room],o=room.spots[key],exit=key==='exit'||!o
    if(!exit&&sameRoom(o)&&distance(o)<(o.radius||2.3))return visit(key)
    const lesson=insidePath(room,s,exit?room.views.entry.slice(1,3):o.stand,free,exit?0:o.level)
    if(!lesson)return toast('请挪到过道上再试，也可按 M 选地点。')
    cancelWalk();guide={key,lesson,index:0,stuck:0,indoors:true,exit,after}
  }
  function leaveRoom(){
    if(!s.room)return
    const o=spots[s.room]
    teleport(...outside(o),o.west?-Math.PI/2:o.east?Math.PI/2:Math.PI,0)
    play(67,.24)
  }
  function go(key,flow){
    guide=null
    if(dialog.open)close()
    if(flow==='trail'){
      if(nearest()===key&&(!rooms[key]||s.room===key))return visit(key)
      if(!s.room)walkOutside(key)
      else if(s.room===key)indoorWalk(key)
      else indoorWalk('exit',key)
      return !!guide
    }
    if(s.room&&!Object.hasOwn(rooms[s.room].spots,key))leaveRoom()
    const o=spot(key)
    if(!o||!exists(o))return
    hideHints()
    if(s.room&&o.stand){
      const [x,z]=o.stand
      if(free(x,z,o.level||0))teleport(x,z,Math.atan2(o.x-x,z-o.z),Math.atan2((o.y??1.57)-1.68,Math.hypot(o.x-x,o.z-z)),s.room,o.level)
      return visit(key,flow)
    }
    if(!s.room&&rooms[key])return enterRoom(key)
    if(!s.room&&distance(o)>24){
      for(const offset of key==='entrance'?[6,-6]:[5,3.1,-4.25]){
        if(free(o.x,o.z+offset)){
          teleport(o.x,o.z+offset,offset<0?Math.PI:0,0);break
        }
      }
    }
    if(distance(o)<(o.radius||2.65))return visit(key,flow)
    aim={x:o.x,z:o.z,key,flow,blocked:0}
  }
  function mission(){
    if(life.trailHelp())return
    if(s.done)return summary()
    const key=current()[2]
    if(rooms[key]&&s.room!==key)enterRoom(key,key==='school'?'seat':key==='arts'?'stage':'foyer')
    go(key,'main')
  }
  const free=(x,z,level=s.level)=>canStand(s.room,x,z,level)
  function canStand(room,x,z,level){
    if(room?!inRoom(room,x,z,level):groundHeight(x,z)===null)return false
    if(room){
      if(indoorBlocked(app.solids(room,level),x,z))return false
    }else for(const r of app.solids(room,level))if(x>r[0]-.3&&x<r[2]+.3&&z>r[1]-.3&&z<r[3]+.3)return false
    for(const [,o] of roomSpots[room]||outdoorSpots){
      if(o.id&&(o.level||0)===level&&Math.hypot(x-o.x,z-o.z)<.62)return false
    }
    return true
  }
  function move(dt){
    let forward=Number(held.has('w')||held.has('arrowup'))-Number(held.has('s')||held.has('arrowdown'))
    let side=Number(held.has('d'))-Number(held.has('a'))
    const turn=Number(held.has('arrowright'))-Number(held.has('arrowleft'))
    if(stick){forward=-stick.dy;side=stick.dx}
    if(side||forward||turn){if(guide)save();aim=null;guide=null}
    if(guide)return follow(dt)
    s.yaw+=turn*dt*1.93
    let dx=side*Math.cos(s.yaw)+forward*Math.sin(s.yaw)
    let dz=side*Math.sin(s.yaw)-forward*Math.cos(s.yaw)
    if(aim){
      const {key,flow}=aim
      dx=aim.x-s.x;dz=aim.z-s.z
      const d=Math.hypot(dx,dz)
      if(key){
        const look=Math.atan2(dx,-dz)-s.yaw
        s.yaw+=Math.atan2(Math.sin(look),Math.cos(look))*Math.min(1,dt*10)
        s.pitch+=(clamp(((spot(key).y||1.68)-1.98)/Math.max(3,d),-.28,.17)-s.pitch)*Math.min(1,dt*9)
      }
      if(d<(key?spot(key).radius||2.29:.16)||aim.blocked>.24){
        if(key&&d>(spot(key).radius||2.8)){
          const o=spot(key)
          for(const yaw of [0,Math.PI/2,-Math.PI/2,Math.PI]){
            const x=o.x-2.14*Math.sin(yaw),z=o.z+2.14*Math.cos(yaw)
            if(free(x,z)){teleport(x,z,yaw,-.03,s.room,s.level);break}
          }
        }
        aim=null;bob=0
        if(key)visit(key,flow)
        return
      }
    }
    const len=Math.hypot(dx,dz)
    if(!len){bob*=Math.max(0,1-dt*12);return}
    const speed=s.room?(aim?4.8:2.85):aim?10:held.has('shift')?7.5:3.65
    const stepSize=Math.min(speed*dt,aim?len:10)
    const a=s.x,b=s.z
    const room=s.room
    Object.assign(s,walkStep(s,dx/len*stepSize,dz/len*stepSize,canStand))
    if(room!==s.room){aim=null;hover=null;save();return}
    const travelled=Math.hypot(s.x-a,s.z-b)
    if(aim)aim.blocked=travelled<stepSize*.24?aim.blocked+dt:0
    step+=travelled*(aim?1.8:3.5)
    bob=s.still?0:Math.sin(step)*.024
  }
  function position(el,p){
    el.style.left=p.x+'px';el.style.top=p.y+'px'
  }
  function projection(o){
    return app.project(o.x,o.y||1.92,o.z)
  }
  function drawGame(){
    if(arena.active)return arena.draw(time)
    if(flight.active)return flight.draw(s,time)
    app.render({...s,phase:lighting(),time,bob})
    const near=nearest(),stop=life.trailStop(),key=stop?.key||current()[2],o=spot(key)
    const value=place()
    const walk=$('#promenade')
    const indoors=!!s.room
    const nearby=venue()
    walk.hidden=!guide&&!indoors&&!nearby&&district()!==5
    const primary=rooms[s.room]?.spots[s.room]
    const label=guide?'停止导览':indoors?primary?'去'+primary.name:'步行出楼':nearby?'走进'+(nearby==='school'?'中楼西翼':nearby==='jinhe'?'红楼':spots[nearby].name):'步行入校'
    if(walk.dataset.label!==label){
      walk.dataset.label=label
      walk.title=guide?'停止导览 (Esc)':indoors||nearby?label+' (G)':'从南门步行前往分班榜 (G)'
      walk.classList.toggle('leading',!!guide)
      walk.innerHTML=guide?'停止导览　×':label+' '+icon('arrow')
    }
    if($('#place span').textContent!==value)$('#place span').textContent=value
    $('#leave').hidden=!s.room
    $('#perspective').hidden=!!s.room
    nearBtn.hidden=!near
    if(near&&nearBtn.lastElementChild.textContent!==spot(near).name)nearBtn.lastElementChild.textContent=spot(near).name
    const p=(!s.done||stop)&&(!s.room||key===s.room)&&projection(o)
    marker.hidden=!!guide||indoors||distance(o)<1.4||(stop?near===key:s.done)
    if(!marker.hidden){
      const step=!s.room&&distance(o)>5?navigate(s,o):null
      const at=step||o
      const angle=Math.atan2(at.x-s.x,s.z-at.z)-s.yaw
      const inside=p&&(!step||step.final)&&p.x>82&&p.x<innerWidth-82&&p.y>138&&p.y<innerHeight-112&&
        (p.x<innerWidth-212||p.y>260)
      marker.dataset.side=inside?'':'bearing'
      if(!inside)marker.style.setProperty('--bearing',angle+'rad')
      position(marker,inside?p:{x:innerWidth*.5,y:innerWidth<400?204:innerWidth<800?Math.min(innerHeight*.45,167):75})
      const text=(key==='school'&&!s.room?'中楼':o.name)+'　'+Math.round(step?.metres??distance(o))+' m'
      if(marker.lastElementChild.textContent!==text)marker.lastElementChild.textContent=text
    }
    const point=hover&&projection(spot(hover))
    tip.hidden=!point||hover===key||dialog.open
    if(!tip.hidden){
      position(tip,point)
      if(tip.textContent!==spot(hover).name)tip.textContent=spot(hover).name
    }
  }
  function loop(ms){
    const now=ms/1000,dt=Math.min(.075,now-prior)
    if(dt>=.014){
      prior=now
      if(!dialog.open){
        if(!s.still)time+=dt
        if(arena.active)arena.move(dt,held,stick)
        else if(!flight.active)move(dt)
        drawGame();music(now)
      }
    }
    requestAnimationFrame(loop)
  }
  let dispose=null,modalKey=null
  function clearPanel(){
    if(dispose)dispose()
    dispose=null;modalKey=null
  }
  function close(){
    clearPanel()
    dialog.close()
    arena.onClose()
    stage.focus({preventScroll:true})
  }
  function panel(kicker,title,html='',wide=false){
    clearPanel();cancelWalk();hover=null;$('#tip').hidden=true
    toast('')
    dialog.className=wide?'wide':''
    $('#kicker').textContent=kicker
    body.innerHTML='<h2 id="title"></h2>'+html
    $('#title').textContent=title
    if(!dialog.open)dialog.showModal()
    dialog.scrollTop=0
    $('#close').focus({preventScroll:true})
  }
  function button(label,click,cls='primary',detail=''){
    const btn=document.createElement('button')
    btn.className=cls
    const span=document.createElement('span')
    span.textContent=label
    if(detail){
      const sub=document.createElement('small')
      sub.textContent=detail;span.append(sub)
    }
    btn.append(span)
    btn.onclick=()=>{play(76,.12,0,.13);click()}
    return btn
  }
  function choices(...options){
    const div=document.createElement('div')
    div.className='stack'
    options.forEach(([name,fn,detail])=>div.append(button(name,fn,detail?'choice':'primary',detail)))
    body.append(div)
  }
  function grid(options){
    const div=document.createElement('div')
    div.className='playgrid'
    options.forEach(([tag,name,detail,fn],i)=>{
      const b=button(name,fn,'playcard'+(i<2?' feature':''),detail)
      const badge=document.createElement('i')
      badge.textContent=tag
      b.prepend(badge)
      div.append(b)
    })
    body.append(div)
  }
  function playMenu(){
    s.club.trail??=readTrail({})
    save()
    panel('徐中时光　/　V11.2','玩法中心','<p class="muted">新增校园定向赛。破坏模式使用无人校园副本，离开即可回到现在的位置。</p>',true)
    grid([
      ['01　校园生活','课余活动','运动、观星、摄影与同学故事',activities],
      ['02　校园漫游','校园定向赛','新生报到、墨香寻迹、运动接力',life.trailMenu],
      ['03　破坏模式','自由破坏',arena.progress?'继续上次的 '+arena.progress+' 处破坏 · 自动保存':'自由切换视角 · 自动保存',()=>arena.start('free')],
      ['04　挑战','挑战模式','限时积分、目标关卡、成就与无尽',arena.challenges],
      ['05　收藏','烟火收藏册','查看称号 · 切换特效配色',arena.collection]
    ])
    choices(['继续校园生活',close])
  }
  function activities(){life.activities()}
  function talk(key,role,words,...options){
    const o=spot(key)
    panel(place()+'　/　'+role,o.name,'<p class="dialogue">“'+words+'”</p>')
    choices(...(options.length?options:[['回头见',close]]))
  }
  function reward(title,message,delta,item){
    if(item)receive(item)
    const change=stats(delta)
    save();hud();chime()
    panel('校园拾光',title,'<p>'+message+'</p>'+
      (item?'<div class="box">收进书包　·　'+keepsakes[item][0]+'</div>':'')+
      '<div class="muted">'+change+'</div>')
    choices(['继续探索',close])
  }
  function advance(message,delta,item){
    daylight=null
    const [clock,,,title]=current()
    if(item)receive(item)
    const change=stats(delta)
    s.log.push('9月'+(s.day+1)+'日 '+clock+'  '+message)
    s.slot++
    save();hud();chime()
    drawGame()
    panel('完成　/　'+title,'下一个安排',
      '<p>'+message+'</p><div class="muted">'+change+'</div>'+
      '<div class="box"><strong>'+current()[0]+'　'+current()[3]+'</strong><p>'+places[zone(spots[current()[2]].x,spots[current()[2]].z)][0]+' · '+spots[current()[2]].name+'</p></div>')
    choices(['现在前往',mission],['先自由逛逛',close,'点击任务即可继续'])
  }
  function tourMap(){
    panel('太原 · 清徐 · 徐沟镇','校园地图','<button id="fly" class="primary">鸟瞰全校　·　旋转与缩放</button>'+
      '<h3 class="map-label">'+(s.room?'楼内地点与互动':'附近')+'</h3><div class="links"></div>'+
      '<h3 class="map-label">室内漫游</h3><div class="links buildings"></div>'+
      '<h3 class="map-label">室外地点</h3><div class="destinations"></div>',true)
    $('#fly').onclick=fly
    $('#fly').after(button('从南门步行到分班榜',tour,'primary stroll'))
    const stop=life.trailStop()
    if(stop||!s.done)$('#fly').after(button(stop?'定向赛 · 选择是否带路':'步行前往当前任务',stop?life.trailHelp:walkToTask,'primary stroll'))
    const z=district(),local=$('.links')
    if(s.room){
      $('#fly').after(button('沿过道步行出楼',()=>indoorWalk('exit'),'primary stroll'))
      const {levels,views}=rooms[s.room]
      const rows=Array.from({length:levels},(_,level)=>{
        const row=document.createElement('div')
        const title=(level+1)+' 层'+(level===s.level?' · 当前':'')
        row.className='floor-row'
        row.setAttribute('role','group')
        row.setAttribute('aria-label',title)
        if(level===s.level)row.classList.add('current-floor')
        local.append(row)
        return row
      })
      for(const [view,[title,,,,,level=0]] of Object.entries(views)){
        rows[level].append(button(title,()=>enterRoom(s.room,view),''))
      }
      if(Object.keys(views).length>30){
        const filter=document.createElement('input'),empty=document.createElement('span')
        filter.type='search'
        filter.placeholder='输入房号或房间名称'
        filter.setAttribute('aria-label','查找楼内地点')
        empty.textContent='没有匹配的地点'
        empty.setAttribute('role','status')
        empty.hidden=true
        local.prepend(filter,empty)
        filter.oninput=()=>{
          const q=filter.value.trim()
          for(const row of rows){
            for(const b of row.children)b.hidden=!b.textContent.includes(q)
            row.hidden=!row.querySelector('button:not([hidden])')
          }
          empty.hidden=rows.some(row=>!row.hidden)
        }
      }
    }
    const buildings=$('.buildings')
    for(const key of doors)if(s.room!==key){
      buildings.append(button('走进'+buildingName(key),()=>enterRoom(key),''))
    }
    if(!s.room)for(const key of doors){
      const o=spots[key]
      if(zone(o.x,o.z)!==z)continue
      const offset=key==='pool'||key==='gym'?10:['clinic','east','senior','labs'].includes(key)?5.7:undefined
      local.append(button(buildingName(key)+(o.east?'东门外':o.west?'西门外':'南门外'),()=>{
        close();teleport(...outside(o,offset),o.east?-Math.PI/2:o.west?Math.PI/2:0,.086)
      },''))
    }
    if(!s.room&&z===10)local.append(button('艺术馆西路口',()=>{close();teleport(79.77,-54,-3.044,-.041)},''))
    if(!s.room&&z===1)local.append(button('从球门后看主席台',()=>{close();teleport(-128,-111,.019,.041)},''))
    if((z===2||z===5)&&!s.room){
      local.append(button('看北侧雕塑',()=>{close();teleport(6,1,-.162,.262)},''),
        button('看教学楼与国旗台',()=>arrive(2),''))
    }
    for(const [i,[name,desc]] of places.entries()){
      const b=button(name,()=>arrive(i),'destination'+(i===z?' active':''))
      const number=document.createElement('i')
      number.textContent=String(i+1).padStart(2,'0')
      b.prepend(number)
      const sub=document.createElement('small');sub.textContent=desc;b.append(sub)
      if(i===z){const here=document.createElement('span');here.className='here';here.textContent='当前';b.append(here)}
      $('.destinations').append(b)
    }
    for(const [key,o] of entries()){
      if(!s.room&&rooms[key])continue
      if((s.room||zone(o.x,o.z)===z)&&exists(o))local.append(button(o.name,()=>go(key),''))
    }
    if(!local.childElementCount)local.previousElementSibling.hidden=true
    choices([stop?'查看线索　·　'+stop.title:s.done?'查看纪念册':'前往任务　·　'+current()[3],mission])
  }
  function listLog(){
    const div=document.createElement('div')
    div.className='box'
    for(const entry of s.log.slice(-6)){
      const p=document.createElement('p')
      p.textContent=entry
      div.append(p)
    }
    body.append(div)
  }
  function bag(){
    $('#bag').classList.remove('new')
    panel('我的书包　/　高一（6）班','第 '+(s.day+1)+' 天 · '+days[s.day],
      '<p class="muted">'+(saved?'进度自动保存在本机':'浏览器未允许保存')+'　·　'+s.items.length+' 件纪念品</p>'+
      '<div class="tags">'+labels.map(([i,name],j)=>'<span class="tag">'+icon(i)+name+' '+s.stats[j]+'</span>').join('')+'</div>'+
      '<div class="box" id="items"></div><div class="links"></div>')
    if(!s.items.length)$('#items').textContent='书包还是空的。去国旗下看看分班榜吧。'
    for(const item of s.items) {
      const p=document.createElement('p')
      p.textContent=keepsakes[item][0]+'　·　'+keepsakes[item][1]
      $('#items').append(p)
    }
    const links=$('.links')
    links.append(button('拍纪念照',postcard,''),button('校园日记',diary,''),button('我的课表',timetable,''))
    links.append(button('成长与纪念册',life.album,''),button('好友邀约',life.friends,''))
    if(s.art.length)links.append(button('看海报',()=>paint(true),''))
    if(has('leaf'))links.append(button('归还书签',()=>go('friend','side'),''))
    if(has('water'))links.append(button('归还水壶',()=>go('captain','side'),''))
    if(s.done)links.append(button('纪念册',summary,''))
    choices(['回到校园',close])
  }
  function diary(){
    panel('我的书包　/　校园日记','最近的六件小事',s.log.length?'':'<p>今天还没写日记。完成活动会自动记录。</p>')
    if(s.log.length)listLog()
    choices(['返回书包',bag])
  }
  function timetable(){
    panel('我的书包　/　课表',days[s.day],'<div class="stack"></div>')
    schedule[s.day].forEach(([clock,,key,action],i)=>{
      const btn=button(clock+'　'+action,()=>go(key),i===s.slot&&!s.done?'primary':'choice',
        (i<s.slot||s.done?'已完成 · ':'')+spots[key].name)
      $('.stack').append(btn)
    })
  }
  function download(canvas,name){
    const a=document.createElement('a')
    a.href=canvas.toDataURL('image/png');a.download='徐中时光-'+name+'.png';a.click()
  }
  function postcard(){
    const pic=document.createElement('canvas')
    const width=pic.width=stage.width, height=stage.height
    pic.height=height+Math.round(width*.068)
    const x=pic.getContext('2d')
    drawGame()
    x.drawImage(stage,0,0)
    x.fillStyle='#f8f6f1';x.fillRect(0,height,width,width*.07)
    x.fillStyle='#283037';x.font='bold '+Math.round(width*.022)+'px Microsoft YaHei, sans-serif'
    x.fillText('徐中时光　·　'+place(),width*.03,height+width*.043)
    x.fillStyle='#876f45';x.textAlign='right';x.font=Math.round(width*.021)+'px monospace'
    x.fillText('2026.09.0'+(s.day+1)+'   '+(daylight===null?current()[0]:skyNames[lighting()]),width*.966,height+width*.043)
    panel('我的书包　/　相机','校园纪念照','',true)
    pic.className='snapshot';body.append(pic)
    life.submitPhoto(pic)
    choices(['保存到本机',()=>download(pic,place())],['保存无边框原图',()=>{
      const original=document.createElement('canvas')
      original.width=width;original.height=height
      original.getContext('2d').drawImage(pic,0,0)
      download(original,place()+'-'+skyNames[lighting()])
    },'不带日期和文字'],['回到校园',close,'换个地点，再拍一张'])
  }
  const lessons={
    class:[
      ['语文','「欲穷千里目」的下一句是？',['更上一层楼','白日依山尽','低头思故乡'],0,'王之涣《登鹳雀楼》，写于山西永济的鹳雀楼。'],
      ['数学','若 2x + 5 = 19，求 x 的值。',['6','7','12'],1,'两边同时减 5，再除以 2，得 x = 7。'],
      ['校史','徐沟中学创办于哪一年？',['1958 年','2002 年','1946 年'],2,'1946 年创办，2002 年迁建新校园。']
    ],
    science:[
      ['物理','跑完 400 米用时 80 秒，平均速率是多少？',['4 米/秒','5 米/秒','8 米/秒'],1,'路程除以时间，400 ÷ 80 = 5。'],
      ['化学','清徐老陈醋的酸味主要来自哪种物质？',['乙酸','乙醇','葡萄糖'],0,'乙酸也叫醋酸，化学式是 CH₃COOH。'],
      ['生物','一片绿叶中，光合作用主要在哪儿发生？',['细胞核','线粒体','叶绿体'],2,'叶绿体含有叶绿素，可以吸收光能。']
    ],
    read:[
      ['晨读','「白日依山尽」',['长河落日圆','黄河入海流','孤帆一片日边来'],1,'王之涣《登鹳雀楼》'],
      ['晨读','「明月松间照」',['江清月近人','山色有无中','清泉石上流'],2,'王维《山居秋暝》'],
      ['晨读','「会当凌绝顶」',['一览众山小','欲上青天览明月','不尽长江滚滚来'],0,'杜甫《望岳》']
    ]
  }
  function quiz(kind){
    const questions=lessons[kind]
    let step=0,hits=0
    function ask(){
      const [subject,question,answers,solution,comment]=questions[step]
      panel('高一（6）班　/　'+subject,'第 '+(step+1)+' 题　·　共 '+questions.length+' 题',
        '<div class="chalk"><small>黑板随堂练习</small><h2>'+question+'</h2></div>')
      $('.chalk small').replaceWith($('#title'))
      choices(...answers.map((text,i)=>[String.fromCharCode(65+i)+'　'+text,()=>{
        const ok=solution===i
        if(ok)hits++
        play(ok?81:55)
        $('.stack').remove()
        const p=document.createElement('p')
        p.textContent=(ok?'答对了！':'正确答案是「'+answers[solution]+'」。')+' '+comment
        $('.chalk').append(p)
        choices([step===questions.length-1?'完成练习':'下一题',()=>{
          if(++step<questions.length)ask()
          else advance((kind==='read'?'晨读':'课堂练习')+'答对 '+hits+' / 3 题。'+(hits===3?'同桌在草稿纸上画了一颗星。':'把易错的地方折了个角。'),
            [kind==='read'?-15:-24,2+hits*(s.stats[0]>=35?3:2),hits*2-6])
        }])
      }]))
    }
    ask()
  }
  const dishes=[
    ['番茄鸡蛋刀削面','浇头多加一勺，端起来还冒着热气。',[22,0,2]],
    ['清徐醋拌莜面','同桌递来一小碟醋，酸香正好。',[16,2,4]],
    ['小米粥配烧饼','和新朋友分了半块烧饼。',[12,0,8]]
  ]
  function lunch(){
    panel('学生餐厅　/　'+current()[0],'今天吃点什么？',
      '<p>'+['打饭窗口前排起了长队。靠窗的座位上，叶小满正冲你招手。','苏禾帮你占了座。你俩一边吃饭，一边商量社团招新的事。','今天校队坐了一大桌。高远端着空碗，准备再添一份。'][s.day]+'</p>')
    choices(...dishes.map(([name,story,d])=>[name,()=>advance('午饭选了'+name+'。'+story,d),effect(d)]))
  }
  function effect(d){
    return d.map((v,i)=>v?labels[i][1]+(v>0?' +':' ')+v:'').filter(Boolean).join('　')
  }
  function basketball(timed){
    enterRoom('gym','court')
    const startBall=shotAt(0,0)
    const heldBall={x:startBall.x+.27,y:1.71,z:startBall.z,spin:.4}
    panel('体育馆　/　篮球场',timed?'30 秒投篮赛':'自由投篮',
      '<strong id="metres"></strong><div class="track"><div class="zone" style="left:40%;width:20%"></div><div class="runner"></div></div>'+
      '<div id="score" aria-live="polite">黄线进入绿色区时出手，越靠近中心越准。'+(timed?'首次出手开始计时。':'可随时结束练习。')+'</div>')
    dialog.className='racing'
    const bar=$('.runner'),status=$('#score'),timer=$('#metres')
    let frame,start=0,launched=0,offset=0,aim=0,hits=0,tries=0,scored=false,frozen=0
    function finish(){
      const best=timed&&hits>s.club.hoops
      if(best)s.club.hoops=hits
      const trained=hits>=3&&!flagged('hooper')
      if(trained)mark('hooper')
      const gain=trained?stats([0,1,4]):''
      save()
      panel('体育馆　/　'+(timed?'限时赛':'练习'),best?'新的个人纪录！':'投篮结束',
        '<div class="box">命中 '+hits+' / '+tries+' 球　·　限时最佳 '+s.club.hoops+' 球</div>'+
        (trained?'<p>获得称号「神投手」　'+gain+'。苏禾在场边向你挥手。</p>':''))
      choices(['再投一轮',()=>basketball(timed)],['去找苏禾',()=>life.friend('roomie')],['返回活动',activities])
    }
    function shoot(){
      const t=performance.now()
      if(launched||frozen||timed&&start&&t-start>=30000)return
      if(!start)start=t
      launched=t;tries++;scored=false
      offset=(aim-50)*.0106
      bar.hidden=true
      status.textContent='出手！'
      play(53,.14)
    }
    function tick(t){
      if(frozen)return
      const left=timed&&start?Math.max(0,30000-t+start):30000
      const u=launched?Math.max(0,(t-launched)/1000):0
      if(launched&&u>=1.22&&!scored){
        scored=true
        const hit=Math.abs(offset)<=.106
        if(hit)hits++
        play(hit?83:45,.29)
        status.textContent=(hit?'空心入网！':offset<0?'偏左了，等黄线靠近中间再投。':'偏右了，试着早一点出手。')+'　'+hits+' / '+tries
      }
      if(u>=1.78)launched=0
      if(!launched){
        if(!left)return finish()
        aim=50+49*Math.sin(t*.0033)
        bar.style.left=aim+'%';bar.hidden=false
      }
      timer.textContent=(timed?Math.ceil(left/1000)+' 秒　':'')+hits+' 球'
      const ball=launched?shotAt(s.still?1.22:u,offset):heldBall
      app.render({...s,x:startBall.x,z:startBall.z+1.89,yaw:0,pitch:.239,phase:lighting(),time,ball})
      frame=requestAnimationFrame(tick)
    }
    function visibility(){
      if(document.hidden){
        frozen=performance.now();cancelAnimationFrame(frame)
      }else if(frozen){
        const dt=performance.now()-frozen
        if(start)start+=dt
        if(launched)launched+=dt
        frozen=0;frame=requestAnimationFrame(tick)
      }
    }
    choices(['投篮　·　空格',shoot],[timed?'提前结算':'结束练习',finish,'结算本轮'])
    modalKey=key=>{if(key===' '){shoot();return true}}
    document.addEventListener('visibilitychange',visibility)
    tick(performance.now())
    dispose=()=>{cancelAnimationFrame(frame);document.removeEventListener('visibilitychange',visibility);dialog.className='';drawGame()}
  }
  function running(relay,practice=false,event=''){
    panel('田径场　/　'+(relay?'运动会':'体育课'),relay?'4 × 100 米接力':'100 米节奏跑',
      '<strong id="metres">0 m</strong><div class="track"><div class="zone"></div><div class="runner"></div></div>'+
      '<div id="score" aria-live="polite">黄线进入绿色区时按空格或点迈步，共 5 次。</div>')
    dialog.className='racing'
    let attempts=0,hits=0,frame=0,last=0,position=0,metres=0,prev=0
    const bar=$('.runner'),area=$('.zone')
    let started=performance.now(),elapsed=0,frozen=0
    if(event)$('#score').textContent=(event==='duel'?'8.50 秒内踩准至少 4 次。':'踩中绿色区 5 次。')+'失误每次加 1.5 秒。'
    const width=(s.stats[0]>=40?29:22)+(has('thanks')?6:0)
    const centers=[52,31,65,40,55]
    area.style.width=width+'%'
    function update(){
      area.style.left=(centers[attempts]-width/2)+'%'
    }
    function tick(t){
      const dt=Math.min(.075,(t-prev)/1000)
      prev=t
      const moving=metres<attempts*20
      if(moving)metres=s.still?attempts*20:Math.min(attempts*20,metres+dt*(8.6+hits*.39))
      if(attempts<5){
        position=50+48*Math.sin((t-started)*.00285*(relay?1.23:1))
        bar.style.left=position+'%'
      }
      $('#metres').textContent=Math.floor(metres)+' m'
      if(!s.still)time+=dt
      app.render({...s,...lane(s.still?57:metres),pitch:-.135,phase:current()[1],time,
        bob:s.still?0:.034*Math.sin(metres*3.14),race:{metres:s.still?57:metres,hits,moving:!s.still&&moving}})
      if(metres<100)frame=requestAnimationFrame(tick)
      else{
        $('#score').textContent='到达终点！　命中 '+hits+' / 5 次'+(event?'　'+(elapsed/1000).toFixed(2)+' 秒':'')
        $('.stack').remove()
        choices(['冲过终点',()=>finish(false)])
        $('.stack button').focus({preventScroll:true})
      }
    }
    function finish(easy){
      const msg=easy?'和同学绕操场慢跑了一圈。':(relay?'接力赛':'节奏跑')+'命中 '+hits+' / 5 次。'+(hits>=4?'全班都在为你欢呼！':'吹着风，听见身后的加油声。')
      const delta=easy?[-12,0,2]:[relay?-28:-24,0,hits*2]
      if(practice){
        if(event&&!easy)return life.finishRun(event,elapsed,hits)
        const first=!once('practice')
        use('practice');reward('训练结束',msg,first?delta:[0,0,0])
      } else advance(msg,delta)
    }
    function hit(){
      if(frozen||performance.now()-last<170||attempts>=5)return
      last=performance.now()
      const ok=Math.abs(position-centers[attempts])<=width/2
      if(ok)hits++
      play(ok?79:57)
      attempts++
      $('#score').textContent=(ok?'踩准了！':'差一点。')+'　进度 '+attempts+'/5　命中 '+hits+' 次'
      if(attempts===5) {
        elapsed=Math.round(last-started)+(5-hits)*1500
        modalKey=null
        $('.runner').hidden=true
        $('.stack button').disabled=true
        $('#score').textContent='最后冲刺　·　命中 '+hits+' / 5 次'
      } else update()
    }
    choices(['迈步　·　空格',hit],...(event?[['退出计时',activities,'放弃本轮']]:[['改为慢跑',()=>finish(true),'不用计时']]))
    modalKey=key=>{if(key===' '){hit();return true}}
    function visibility(){
      if(metres>=100)return
      if(document.hidden){
        frozen=performance.now();cancelAnimationFrame(frame)
      }else if(frozen){
        const dt=performance.now()-frozen
        started+=dt;last+=dt;prev+=dt
        frozen=0;frame=requestAnimationFrame(tick)
      }
    }
    document.addEventListener('visibilitychange',visibility)
    update();frame=requestAnimationFrame(tick)
    dispose=()=>{cancelAnimationFrame(frame);document.removeEventListener('visibilitychange',visibility);dialog.className='';drawGame()}
  }
  function memory(practice=false){
    const cards=['诗','书','画','乐','诗','书','画','乐']
    for(let i=cards.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1))
      ;[cards[j],cards[i]]=[cards[i],cards[j]]
    }
    panel('图书馆　/　借阅室','给书架配对',
      '<p>翻开两本相同的书，找齐四对就能整理好书架。</p><div class="pairs"></div><div id="score" aria-live="polite">已找到 0 / 4 对</div>')
    let first=-1,pairs=0,turns=0,timeout,busy=false
    const flip=(i,up)=>{
      tiles[i].classList.toggle('up',up)
      tiles[i].textContent=up?cards[i]:'?'
      tiles[i].setAttribute('aria-label','第'+(i+1)+'本'+(up?'，'+cards[i]:'，未翻开'))
    }
    const tiles=cards.map((word,i)=>{
      const tile=button('?',()=>{
        if(busy||i===first)return
        flip(i,true)
        if(first===-1){first=i;return}
        turns++
        if(cards[first]===word){
          pairs++
          for(const j of [i,first]){
            tiles[j].classList.add('found');tiles[j].disabled=true
          }
          first=-1;play(76+pairs)
        } else {
          busy=true
          timeout=setTimeout(()=>{flip(i,false);flip(first,false);first=-1;busy=false},650)
        }
        $('#score').textContent='已找到 '+pairs+' / 4 对　·　翻找 '+turns+' 次'
        if(pairs===4)choices(['把书放回原位',()=>{
          const message='整理好了四对书，一共翻找 '+turns+' 次。'
          const d=[-14,turns<=7?10:7,2]
          if(practice){
            const boost=!once('books');use('books')
            reward('书架整理完毕',message,boost?d:[0,0,0])
          } else advance(message,d)
        }])
      },'tile')
      tile.setAttribute('aria-label','第'+(i+1)+'本，未翻开')
      $('.pairs').append(tile)
      return tile
    })
    dispose=()=>clearTimeout(timeout)
  }
  function paint(readonly=false,practice=false){
    let [theme=0,palette=0]=s.art
    panel('美术社　/　海报设计',readonly?'我的招新海报':'给社团设计一张海报',
      '<canvas class="snapshot" width="900" height="560" aria-label="海报预览"></canvas><div class="links"></div>')
    const canvas=$('.snapshot'),ctx=canvas.getContext('2d')
    const themes=['金河书影','银杏之约','追风少年']
    const inks=[['#ffedd0','#9d2e1a'],['#143e40','#f7d991'],['#f2e9dc','#234974']]
    function draw(){
      const [paper,ink]=inks[palette]
      ctx.fillStyle=paper;ctx.fillRect(0,0,900,560)
      ctx.fillStyle=ctx.strokeStyle=ink;ctx.lineWidth=2
      ctx.strokeRect(28,28,844,504)
      ctx.font='bold 28px Microsoft YaHei, sans-serif'
      ctx.fillText('徐沟中学　/　秋季社团招新',72,104)
      ctx.font='bold 88px STKaiti, KaiTi, serif';ctx.fillText(themes[theme],62,300)
      ctx.font='30px Microsoft YaHei, sans-serif'
      ctx.fillText('2026.09　·　下沉广场',72,466)
      ctx.save();ctx.translate(643,277)
      if(theme===1){
        ctx.lineWidth=4
        for(let i=-36;i<=36;i++){
          const a=i*.035
          ctx.beginPath();ctx.moveTo(0,167)
          ctx.quadraticCurveTo(20,32,Math.sin(a)*192,60-199*Math.cos(a)+11*Math.sin(i*.59));ctx.stroke()
        }
      }else if(theme===0){
        for(let i=0;i<22;i++){
          for(let d of [-1,1]){
            ctx.beginPath();ctx.moveTo(0,-36+8*i)
            ctx.quadraticCurveTo(76*d,-108+8*i,174*d,-99+8*i);ctx.stroke()
          }
        }
      }else{
        ctx.lineWidth=5
        for(let i=0;i<7;i++){
          ctx.beginPath();ctx.arc(57,30,86+i*15,Math.PI*.68,Math.PI*1.74);ctx.stroke()
        }
        ctx.beginPath();ctx.arc(91,66,69,0,Math.PI*2);ctx.fill()
      }
      ctx.restore()
    }
    draw()
    if(!readonly){
      $('.links').append(button('换个主题',()=>{theme=(theme+1)%3;draw()},''),
        button('更换配色',()=>{palette=(palette+1)%3;draw()},''))
      if(practice)choices(['保存练习稿',()=>download(canvas,themes[theme])],[s.room==='arts'?'回到画室':'回到美术教室',close])
      else choices(['完成海报',()=>{
        s.art=[theme,palette]
        advance('为社团设计了《'+themes[theme]+'》，可以在书包里翻看。',[-18,4,5],'art')
      }])
    }else choices(['保存海报',()=>download(canvas,themes[theme])],['回到书包',bag,'查看其他纪念品'])
  }
  const notes=[60,62,64,67,69]
  function listening(rehearsal=false){
    panel(rehearsal?'艺术馆　/　乐队演奏室':'图书馆　/　视听阅览','放学铃 · 试听',
      '<p>这段旋律来自学校音乐社的排练。跟着亮起的音符听一遍。</p><div class="chalk"><small>第一段</small><div class="notes"></div></div>')
    let i=0,timer=null
    function show(){
      const line=Math.floor(i/5)
      $('.chalk small').textContent='第 '+(line+1)+' / 3 小节'
      $('.notes').innerHTML=songs[line].map((n,k)=>'<b class="'+(k===i%5?'now':'')+'">'+(n+1)+'</b>').join('')
    }
    function tick(){
      if(i===15){
        clearInterval(timer);timer=null
        $('.chalk small').textContent='试听结束'
        toggle.textContent='再听一次';i=0;return
      }
      show()
      const n=songs[Math.floor(i/5)][i%5]
      if(n!==undefined)play(notes[n],.76,0,.341)
      i++
    }
    show()
    choices([s.sound?'开始试听':'开启声音并试听',()=>{
      if(timer){clearInterval(timer);timer=null;toggle.textContent='继续试听';return}
      if(!s.sound){s.sound=true;audioStart();if(volume)volume.gain.value=.36;save();hud()}
      if(!audio){toggle.textContent='当前设备不支持音频';return}
      toggle.textContent='暂停试听'
      timer=setInterval(tick,416);tick()
    }],[rehearsal?'放下指挥棒':'放回耳机',close])
    const toggle=$('.stack button span')
    dispose=()=>clearInterval(timer)
  }
  function recital(practice=false){
    const names=['哆','来','咪','嗦','啦']
    let verse=0,idx=0,miss=0
    panel(practice?place()+'　/　试奏':'艺术馆　/　社团展演','弹一段放学铃',
      '<p>按谱面顺序点琴键，或按键盘 1 到 5。点错了可以继续。</p><div class="chalk"></div><div class="piano"></div>')
    function refresh(){
      $('.chalk').innerHTML='<small>第 '+(verse+1)+' / 3 小节</small><div class="notes">'+
        songs[verse].map((v,i)=>'<b class="'+(i===idx?'now':i<idx?'past':'')+'">'+(v+1)+'</b>').join('')+'</div>'
    }
    function press(i){
      if(verse===songs.length)return
      play(notes[i],.75,0,.4)
      if(i!==songs[verse][idx]){
        miss++;$('.chalk small').textContent='再试试第 '+(songs[verse][idx]+1)+' 个琴键'
        return
      }
      if(++idx===songs[verse].length){
        verse++;idx=0
      }
      if(verse===songs.length){
        $('.chalk').textContent=practice?'三小节练完了，最后一个音还在回响。':'演奏完成！台下传来了掌声。'
        $('.piano').remove();$('.stack').remove();modalKey=null
        if(practice)return choices(['再练一次',()=>recital(true)],['结束试奏',close])
        choices(['谢幕',()=>advance('在社团展演上弹完了放学铃。'+(miss?'紧张过，也坚持到了最后。':'每个音都踩中了！'),[-20,miss?6:10,6])])
      } else refresh()
    }
    names.forEach((name,i)=>{
      const b=button((i+1)+' '+name,()=>press(i),'')
      b.onclick=()=>press(i)
      $('.piano').append(b)
    })
    modalKey=key=>{
      if(/^[1-5]$/.test(key)){press(Number(key)-1);return true}
    }
    choices(['试听这一小节',()=>{
      audioStart()
      if(!s.sound){
        s.sound=true;audioStart();if(volume)volume.gain.value=.36;save();hud()
      }
      songs[verse].forEach((i,j)=>play(notes[i],.7,j*.38,.35))
    }])
    refresh()
  }
  function night(){
    const end=s.day===days.length-1
    const recovery=30+Math.floor(s.stats[2]/4)
    panel('学生公寓　/　'+current()[0],'晚安，徐中',
      '<p>'+['舍友在上铺探出头来，问明天早读要不要一起走。','熄灯前，大家还在小声讨论明天的接力赛。','最后一个音落下，窗外路灯还亮着。三天里，校道上的人慢慢都有了名字。'][s.day]+'</p>')
    if(!end){
      const p=document.createElement('p')
      p.className='muted'
      p.textContent='心情越好，睡得越香。今晚可恢复 '+recovery+' 点体力。'
      body.append(p)
    }
    listLog()
    choices([end?'收好三天的纪念册':'睡一觉，迎接明天',()=>{
      daylight=null
      if(end){
        s.done=true;receive('star');s.club.ending=ending(s)
        save();hud();chime();summary()
      } else {
        s.day++;s.slot=0;stats([recovery,0,0])
        teleport(...places[0].slice(2));hud();close();chime()
        toast('第 '+(s.day+1)+' 天　·　'+days[s.day]+'\n体力已恢复')
      }
    }])
  }
  function summary(){
    const {friends,knowledge,mood,count,days}=s.club.ending
    const title=friends===3?'最暖心的同桌':knowledge>=86?'图书馆常客':mood>=92?'操场上的小太阳':'青春收藏家'
    panel('徐中时光　/　三日纪念册',title,
      '<p>三天，'+days+' 段日记，'+count+' 件纪念品。'+
      ['你还可以留在校园，去长椅旁找找小橘。','班里已经有人给你留座了。','下次经过广场，记得跟熟人挥挥手。','高远、叶小满和小橘，都会记得这三天。'][friends]+'</p>'+
      '<div class="box">第三晚　·　学识 '+knowledge+'　·　心情 '+mood+'　·　友情纪念品 '+friends+'/3</div>'+
      '<p class="muted">选择时段，自由漫游</p><div class="links"></div>')
    schedule[s.day].forEach(([clock,phase],i)=>{
      if(schedule[s.day][i-1]?.[1]===phase)return
      const timeButton=button(['清晨','日间','傍晚','入夜','夜晚'][phase]+' '+clock,()=>{
        daylight=null;s.slot=i;save();hud();close();drawGame()
      },'')
      timeButton.setAttribute('aria-pressed',String(phase===current()[1]))
      $('.links').append(timeButton)
    })
    choices(['同学故事与收藏',life.album],['继续自由探索',close],['拍一张纪念照',postcard,'保存当前视角的校园明信片'],['重新入学',confirmReset,'开始一段新的校园生活'])
  }
  function story(){
    switch(current()[4]){
      case 'roll':
        panel('下沉广场　/　国旗下','新生分班榜',
          '<p>人群里有同学喊着「六班在这边！」你在第三张名单上找到了自己的名字。</p>'+
          '<div class="box"><strong>高一（6）班　·　学号 26</strong><p>中楼西侧，二层靠窗的座位。从楼梯上去左转，沿外廊走到六班。</p><strong>住宿安排　1-302-1</strong><p>1 号公寓三层，302 室 1 号床。床位号已印在校园卡上。</p></div>')
        choices(['领取校园卡',()=>advance('找到了自己的班级，被分到高一（6）班。',[0,0,3],'card')])
        break
      case 'class': case 'science':case 'read':quiz(current()[4]);break
      case 'lunch':lunch();break
      case 'run':case 'relay':running(current()[4]==='relay');break
      case 'memory':memory();break
      case 'study':
        panel('教学楼　/　晚自习','最后一节自习课',
          '<p>值日生擦完了黑板。还有半个小时，陈默拿着一道几何题走到你桌前。</p>')
        choices(['一起研究解法',()=>advance('和陈默用两种方法解出了同一道几何题。',[-18,7,3]),'体力 -18　学识 +7　心情 +3'],
          ['整理自己的错题本',()=>advance('把今天的易错点记在了本子的第一页。',[-22,11,-3]),'体力 -22　学识 +11　心情 -3'])
        break
      case 'paint':paint();break
      case 'deliver':
        talk('friend','摄影社','海报印好了！趁晚霞还没散，一起去广场贴上吧。',['一起贴海报',()=>advance('晚霞下，和叶小满把招新海报挂在广场。',[-10,1,4])])
        break
      case 'race':
        talk('captain','校田径队',has('thanks')?'多亏你上次帮我找回水壶。第一棒就交给你了！':'别紧张，听到加油声就往前跑。接力赛咱们一起上！',['接过号码布',()=>advance('把号码布别在校服上，准备上场。',[0,0,2],'number')])
        break
      case 'radio':
        talk('poet','广播站','今晚轮到咱们班演出了。广播稿还差最后一句，你想把这首曲子送给谁？',
          ['送给一起奔跑的人',()=>advance('在广播稿上写下「送给并肩跑过终点的你」。',[-16,3,5]),'为今天的接力赛留个纪念'],
          ['送给未来的自己',()=>advance('在广播稿上写下「愿未来的我，还记得今天的晚霞」。',[-16,6,1]),'把心里话留在稿纸上'])
        break
      case 'music':recital();break
      case 'sleep':night();break
    }
  }
  function give(key,item,gift,message){
    s.items.splice(s.items.indexOf(item),1)
    mark(item+'-given')
    reward(spots[key].name+'的谢礼',message,[0,2,8],gift)
    life.invite(key)
  }
  const exhibits={
    westGuide:'从门厅上二楼，到外廊右转，经过美术教室就能看到通往三、四层的折返楼梯。选一间教室，沿路走过去。',
    westMath:'顺着黑板上的曲线，从原点往右看。横坐标每增加 2π，正弦函数的图象就重复一次。出后门右转，隔壁是 2413 班。',
    westProse:'黑板上摘的是《劝学》中的两句。把脚下的一小步和眼前的千里路放在一起，荀子想说明什么？',
    westGraph:'把函数式写成顶点式，就能读出抛物线的顶点和对称轴。出后门右转是 2402 班。',
    westPoem:'黑板上的两句诗出自杜甫的《登高》。从四层向南看，窗外是菊园和办公楼。沿外廊向西走能到 2401 班。',
    east:'一层最西边是 2424 班。站在讲台边往回看，前后两扇门都通向竹苑一侧的外廊，北窗下方是一排暖气片。',
    eastStudy:'2417 班在二层中段。讲台上还放着教案。从前门出去，沿外廊向西就能找到楼梯间。',
    eastWall:'三层的教室从西向东依次是 2412 到 2408 班。走廊转角的楼层牌和门上的班牌可以帮你辨认方向。',
    eastWindow:'从四层的 2403 班走出来，沿外廊向东依次是 2404、2405、2406、2407 班。班号取自 2024 级报到图。',
    senior:'靠窗的位置还摞着几本练习册。穿过中间过道，出后门向东就到答疑室。',
    revision:'讲台上方的屏幕正在讲怎么整理错题。窗边的桌角摊着练习册，最后一排后面贴着学习园地。',
    tutorial:'几张课桌面对面拼在一起，桌上摊着练习本。推开北边的门，隔壁就是年级办公室。',
    seniorOffice:'各科资料分层收在西墙的文件柜里。窗边是老师的办公桌，键盘旁还留着备课用的笔记本。',
    clinic:'面向登记台，左手是校医办公室，右手是候诊区。2024 级报到图上，医务室就在库房东侧。',
    beds:'浅绿色隔帘收在床头，沿天花板上的轨道可以把床位分开。绕过床尾可以回到候诊区。',
    wait:'长椅背后是一排朝北的窗户。对面的办公室里能看到视力表和带玻璃门的储物柜。',
    labs:'一排排深绿色实验台之间，水槽两侧伸出浅色排风罩。窗台下方，还能看到一长排暖气片。',
    drawingDesk:'制图台给图纸留出了整块桌面，键盘收在滑轨里。看一看幕布上的三视图，试着想象它在桌上的样子。',
    lens:'窗边的显微镜旁放着一盒玻片。抬头看看黑板，图中的叶脉把一片叶子分成无数小格。',
    apparatus:'玻璃柜里陈列着光具座、透镜和棱镜。展柜前的刻度能帮助你看清各个镜片的相对位置。',
    gym:'穿过光荣榜长廊，红绿相间的主场就在眼前。西北角通往训练馆，南边是羽毛球馆。健身房在东门厅北侧，乒乓球室在楼上。',
    doubles:'球台正中拉着一张低网，两边的白线把台面分成左右两半。球拍和白球还留在近端。',
    bike:'健身房尽头的镜子里，能看到窗边的组合器械和橙色仰卧板。试着换个角度，从镜中找找两台单车。',
    pool:'四号台正对池底的深蓝标线。沿池边往前走，可以看到水面上的分道浮标和远端的转身旗。',
    lifeguard:'观察椅旁挂着橙白救生圈。站在池畔向两边望去，出发台和另一端的转身标志尽收眼底。',
    turns:'池底的竖线在靠近池壁处收成一个 T 字。抬头看，横跨泳池的三角旗也标出了转身区。'
  }
  function visit(key,flow){
    cancelWalk();hideHints()
    if(flow!=='side'&&life.visitTrail(key))return
    if(!s.room&&rooms[key])return walkOutside(key)
    if(!s.done&&current()[2]===key&&flow!=='side'){
      if(!flow&&['field','books','friend','captain','hall','arts'].includes(key)){
        panel(place(),'现在想做什么？')
        choices([current()[3],story,'继续课表'],['课余活动',()=>visit(key,'side'),'不推进课表'])
        return
      }
      return story()
    }
    const o=spot(key)
    if(s.room&&Object.hasOwn(exhibits,key)){
      panel(place(),o.name,'<p>'+exhibits[key]+'</p>')
      if(key==='gym')choices(['上场投篮',life.court])
      const nearby=entries().filter(([id,o])=>id!==key&&(key!=='westGuide'||o.level||id==='school'))
      choices(...nearby.map(([id,target])=>['步行去'+target.name,()=>indoorWalk(id)]),
        ['拍张照片',postcard],['继续参观',close])
      return
    }
    if(o.item&&exists(o)){
      reward('发现了'+o.name,keepsakes[o.item][1],[0,1,2],o.item)
      if(key==='note')life.invite('poet')
      else choices([key==='water'?'去还给高远':'去还给叶小满',()=>go(key==='water'?'captain':'friend','side')])
      return
    }
    switch(key){
      case 'artsGuide':
        panel('艺术馆　/　西门厅','馆内导览',
          '<p>从下沉广场进门，拾级而上就是影剧院。沿两侧过道下行，从台口两旁的木阶登台。</p><p>进门右转到南廊，依次是舞蹈练功房、琴房、乐队演奏室和画室。</p>')
        choices(['步行上舞台',()=>indoorWalk('arts')],['步行去练功房',()=>indoorWalk('barre')],
          ['步行去琴房',()=>indoorWalk('keys')],['步行去乐队演奏室',()=>indoorWalk('score')],['步行去画室',()=>indoorWalk('sketch')])
        break
      case 'arts':
        panel('艺术馆　/　影剧院','舞台试音','<p>面对观众席，轻轻说一句「下午好，徐中」。话音从最后一排折回来，台口的灯照亮了脚边的木地板。</p>')
        choices(['彩排放学铃',()=>recital(true)],['从台上拍照',postcard],['走回门厅',()=>indoorWalk('artsGuide')])
        break
      case 'keys':return recital(true)
      case 'score':return listening(true)
      case 'sketch':return paint(false,true)
      case 'barre':
        panel('艺术馆　/　舞蹈练功房','镜前排练','<p>看着镜中的把杆，默数两个八拍。窗边的阳光正好落在木地板上。</p>')
        choices(['拍下练功房',postcard],['走去琴房',()=>indoorWalk('keys')],['继续参观',close])
        break
      case 'directory':
        panel('金河中学　/　一层门厅','红楼导览',
          '<p>穿过门厅就是采光中庭。面向中庭右转，沿回廊走到东楼梯。上半层后在平台转身，就能走完另一段台阶。</p><p>一层西侧是阅览室，楼上南窗正对小操场。</p>')
        choices(['步行去二层教室',()=>indoorWalk('jinhe')],['步行去书法教室',()=>indoorWalk('copybook')],
          ['步行去三层生物教室',()=>indoorWalk('specimen')],['步行去四层计算机教室',()=>indoorWalk('terminal')])
        break
      case 'jinhe':
      case 'specimen':
      case 'terminal':{
        const [title,question,answers,right,explain]={
          jinhe:['黑板上的直角三角形','两条直角边分别长 3 和 4，斜边 AC 有多长？',['5','7','25'],0,'3² + 4² = 25，取正平方根得到 5。'],
          specimen:['调一调显微镜','目镜上写着 10×，物镜上写着 40×。这时放大了多少倍？',['40 倍','50 倍','400 倍'],2,'目镜和物镜的放大倍数相乘，10 × 40 = 400。'],
          terminal:['屏幕上的正方形','向前走 60 步，右转 90°。重复四次之后，离起点有多远？',['60 步','0 步','240 步'],1,'四段路一共 240 步，正好沿正方形走了一圈，回到起点。']
        }[key]
        panel(place(),title,'<div class="chalk"><p>'+question+'</p></div>')
        choices(...answers.map((a,i)=>[a,()=>{
          if(i!==right){
            panel(place(),'再想一想','<p>'+question+'</p>')
            choices(['再试一次',()=>visit(key)],['继续探索',close])
            return
          }
          const done=once(key)
          use(key);reward('答对了',explain,[0,done?0:2,0])
        }]))
        break
      }
      case 'copybook':{
        panel('红楼二层　/　书法教室','临一遍「永」字','<p>按住鼠标或用手指在米字格里写字。</p><canvas class="snapshot" width="560" height="560" style="touch-action:none;max-width:48vh" aria-label="练习永字的米字格"></canvas>')
        const pad=$('.snapshot'),ctx=pad.getContext('2d')
        function reset(){
          ctx.lineCap='butt'
          ctx.fillStyle='#fbf1dc';ctx.fillRect(0,0,560,560)
          ctx.strokeStyle='#ce927b';ctx.lineWidth=2;ctx.strokeRect(18,18,524,524)
          ctx.setLineDash([6,7]);ctx.beginPath()
          for(const [x,y] of [[18,18],[18,280],[18,542],[280,18]]){
            ctx.moveTo(x,y);ctx.lineTo(560-x,560-y)
          }
          ctx.stroke();ctx.setLineDash([])
          ctx.font='452px STKaiti, KaiTi, serif';ctx.fillStyle='#d9cbb5'
          ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('永',280,291)
          ctx.lineCap='round';ctx.strokeStyle='#24221f'
        }
        function brush(e){
          const r=pad.getBoundingClientRect()
          return [(e.clientX-r.left)*560/r.width,(e.clientY-r.top)*560/r.height]
        }
        pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);ctx.beginPath();ctx.moveTo(...brush(e))}
        pad.onpointermove=e=>{
          if(!pad.hasPointerCapture(e.pointerId))return
          const p=brush(e)
          ctx.lineWidth=e.pointerType==='pen'?4+e.pressure*32:17
          ctx.lineTo(...p);ctx.stroke();ctx.beginPath();ctx.moveTo(...p)
        }
        reset();choices(['重新蘸墨',reset],['收笔',close])
        break
      }
      case 'overlook':return postcard()
      case 'bulletin':
        panel('高一（6）班　/　值日表','今天轮到哪一组？',
          '<p>黑板擦旁边贴了张字条，「最后走的同学，记得把讲台收拾好。」</p>')
        if(once('duty'))choices(['讲台已经打扫过了',close])
        else choices(['帮忙擦黑板',()=>{use('duty');reward('干干净净','一束阳光落在了黑板上。值日生把一颗糖塞进你手里。',[-5,0,4])},'体力 -5　心情 +4'])
        break
      case 'window':return postcard()
      case 'office':
        panel('办公楼二层　/　荣誉廊','玻璃柜里的奖杯','<p>奖杯映着走廊的灯光。底座旁夹着一张旧纸条，上面写着「接力不用回头看，听见我的声音就伸手」。</p>')
        choices(['去教师办公室',()=>indoorWalk('planner')],['去教研室',()=>indoorWalk('seminar')],['去一层看校史',()=>indoorWalk('history')])
        break
      case 'planner':
        panel('教师办公室　/　备课本','写在页边的问题','<p>「如果把摆线从 36 厘米换成 81 厘米，往返一次要多久？」旁边画了两段长短不同的线。中楼物理教室里摆着这组实验。</p>')
        choices(['去物理教室',()=>enterRoom('school','physics')],['合上备课本',close])
        break
      case 'seminar':
        panel('教研室　/　校园速写','画面里的对称轴','<p>投影上画着双钟塔和校门前的大路。试试以楼顶校徽为中心，让两座钟塔和画面边缘的距离相等。</p>')
        choices(['去楼前取景',()=>arrive(6)],['去美术教室',()=>enterRoom('school','studio')],['留在教研室',close])
        break
      case 'easel':return paint(false,true)
      case 'pendulum':
        panel('物理教室　/　单摆演示','哪只摆球先回来？','<p>两只摆球从相同的小角度释放。左边的摆线长 36 厘米，右边长 81 厘米。哪只摆球先完成一次往返？</p>')
        choices(['左边',()=>{const learned=once('swing');use('swing');reward('观察正确','短摆往返三次，长摆刚好往返两次。试着看它们什么时候再次同步。',[0,learned?0:2,0])}],
          ['右边',()=>reward('再观察一下','小角度摆动时，摆线越长，往返一次的时间越长。',[0,0,0])])
        break
      case 'globe':
        panel('中楼二层　/　地理教室','倾斜的地轴','<p>地球仪的转轴是倾斜的。北半球的夏季，太阳在太原的正午高度更高，还是更低？</p>')
        choices(['更高',()=>{const learned=once('globe');use('globe');reward('夏日的影子','正午的太阳升得更高，旗杆的影子会更短。',[0,learned?0:2,0])}],['更低',()=>reward('再看一眼地球仪','夏季北半球朝向太阳倾斜，正午太阳高度会升高。',[0,0,0])])
        break
      case 'catalog':
        panel('图书馆　/　电子检索台','馆藏定位',
          '<p>从阅览区往西，沿着书架端头的编号找书。选择一个条目就能步行到书架旁。</p>')
        choices(['01　徐中校史',()=>indoorWalk('archive'),'校史资料　·　可阅览'],
          ['09　登鹳雀楼',()=>indoorWalk('poem'),'古典诗词　·　可阅览'],
          ['步行去球幕厅',()=>indoorWalk('stars'),'经书库西侧北楼梯'],['退出检索',close])
        break
      case 'stars':
        panel('天文天象馆　/　球幕厅','穹顶下的星空',
          '<p>抬头看球幕。先找勺形的北斗七星，再转过身，找出织女星、牛郎星和天津四连成的夏季大三角。</p><p>两幅星图是教学示意，未按当前时间排星。</p>')
        choices(['看北斗七星',()=>{mark('sky0');enterRoom('books','dipper')}],['看夏季大三角',()=>{mark('sky1');enterRoom('books','triangle')}],
          ['寻星之旅',life.sky],['前往寻星镜',()=>{enterRoom('books','finder');life.scope()}],
          ['步行去观测室',()=>indoorWalk('scope'),'沿连廊返回北楼梯，再上一层'])
        break
      case 'scope':
        panel('天文天象馆　/　观测室','折射望远镜',
          '<p>镜筒前端的大透镜把星光汇聚成像，后端的目镜把这个像放大。旁边那支细镜筒是寻星镜，视野更宽，方便先找到目标。</p>')
        choices(['使用寻星镜',life.scope],['近看镜筒',()=>enterRoom('books','finder')],['步行回球幕厅',()=>indoorWalk('stars')],['下楼去借阅处',()=>indoorWalk('books')])
        break
      case 'listening':return listening()
      case 'history':case 'archive':
        panel(key==='history'?'办公楼一层　/　校史展廊':'借阅室　/　校史书架','从金河书院到徐中',
          '<p>翻开校史，几行年份映入眼帘。</p><div class="box"><p>1862 年　金河书院创立</p><p>1946 年　徐沟中学创办</p><p>2002 年　学校迁建新校园</p></div>')
        choices([flagged('history')?'合上书':'记下这三个年份',()=>{
          if(flagged('history'))return close()
          mark('history');reward('校史笔记','你在本子上写下「厚德笃志，博学敏思」。',[0,4,0])
        }])
        break
      case 'poem':
        panel('借阅室　/　诗集','《登鹳雀楼》','<p>王之涣</p><div class="chalk">白日依山尽，黄河入海流。<br>欲穷千里目，更上一层楼。</div>')
        choices(['把诗集放回书架',close])
        break
      case 'vinegar':
        if(once('vinegar'))return reward('清徐醋香','今天的调味已经刚刚好啦。',[0,0,0])
        use('vinegar')
        return reward('清徐醋香','同桌给你讲了个记忆口诀，「老陈醋的酸，乙酸来帮忙」。',[0,2,1])
      case 'bed':
        if(!s.done&&current()[4]==='sleep')return night()
        if(once('rest'))return reward('叠好的被子','今天已经休息过了，桌上还放着一杯温水。',[0,0,0])
        use('rest');return reward('歇了个午觉','窗帘在风里轻轻摆动。',[18,0,4])
      case 'journal':return diary()
      case 'entrance':return tourMap()
      case 'board':
        panel('下沉广场　/　国旗下','公告栏',
          '<p>高一（6）班的同学们，今天的安排已经写进课表啦。放学后别忘了去看看社团活动。</p>')
        choices(['查看课表',timetable],['查看校园地图',tourMap,'可以快速到达其他地方'])
        break
      case 'friend':
        if(has('leaf'))return talk(key,'摄影社','这片叶子是我压在书里的！你是在哪儿找到它的？',
          ['把银杏书签还给她',()=>give(key,'leaf','photo','叶小满小心地收好书签，递给你一张合影底片。')])
        talk(key,'摄影社',has('photo')?'照片洗出来啦。你看，银杏叶刚好落在你肩上。':'我在图书馆丢了一枚银杏书签，背面有个「满」字。你要是路过，能帮我留意一下吗？',
          ['摄影委托',life.camera],['拍张纪念照',postcard],['一会儿见',close,'继续在校园走走'])
        life.invite(key)
        break
      case 'math':
        talk(key,'学习委员',once('math')?'下一次换你给我出题！':'等差数列 3、7、11、15，下一项是多少？',
          ...(once('math')?[]:[['19',()=>{use('math');reward('推理正确','公差是 4。陈默冲你比了个大拇指。',[-3,5,2]);life.invite(key)},'每一项比前一项多 4'],
            ['18',()=>{use('math');reward('再想一想','陈默用铅笔标出了相邻两项的差，每次都增加 4，下一项是 19。',[0,1,0]);life.invite(key)},'给出答案']]))
        life.invite(key)
        break
      case 'arch':
        if(flagged('arch'))return life.secretsMenu()
        mark('arch')
        reward('石桥暗记','在栏杆内侧，你发现一枚小小的猫爪。它和旧照片右下角的印记一模一样。',[0,2,3])
        choices(['翻看小橘的线索',life.secretsMenu])
        break
      case 'cat':
        if(has('fish'))return reward('小橘认得你','它伸了个懒腰，把尾巴卷到了你的鞋面上。',[0,0,0])
        panel('树荫下　/　小橘','喵？','<p>一只橘猫趴在长椅旁边，正用前爪去够一片打转的树叶。</p>')
        choices(['蹲下来陪它玩',()=>reward('小橘的新朋友','你翻开随身的小本子，它很认真地踩了一脚。',[-2,0,7],'fish')])
        break
      case 'captain':
        if(has('water'))return talk(key,'校田径队','这不是我落在操场边上的水壶吗？',
          ['归还水壶',()=>give(key,'water','thanks','高远给你讲了接力的小窍门。节奏跑的绿色区间会变宽。')])
        talk(key,'校田径队',has('thanks')?'放松肩膀，跟着呼吸找节奏。':'我刚绕场跑完一圈，找不到我的蓝色水壶了。好像落在跑道左边了。')
        life.invite(key)
        break
      case 'roomie':
        talk(key,'同班同学','清徐的醋香是慢慢酿出来的。食堂有莜面，一起去看看？',
          ['看看菜单',()=>visit('menu')],['下次一起',close,'继续探索'])
        life.invite(key)
        break
      case 'poet':
        talk(key,'广播站',has('note')?'一九四六，是徐沟中学创办的年份。这张老照片真难得。':'我听说，徐中的历史可以追溯到金河书院。宿舍旁边的路上，好像有人落下了一张旧照片。')
        life.invite(key)
        break
      case 'field':return life.track()
      case 'books':return memory(true)
      case 'menu':case 'hall':
        panel('学生餐厅　/　今日菜单','窗口小黑板',
          dishes.map(([name,text])=>'<p><b>'+name+'</b><br><small>'+text+'</small></p>').join(''))
        choices(...(once('snack')?[['回到校园',close]]:[['课间加餐 · 吃个烧饼',()=>{use('snack');reward('热乎的烧饼','咬开酥皮，芝麻掉了一手。',[12,0,1]);life.invite('roomie')},'每日一次，体力 +12']]))
        life.invite('roomie')
        break
      case 'school':
        panel('教学楼　/　高一（6）班','靠窗的座位','<p>黑板的右上角写着今天的值日生。走廊里传来阵阵读书声。</p>')
        choices(['查看今日课表',timetable],['看看窗外',postcard,'拍一张校园纪念照'])
        break
      case 'dorm':
        panel('学生寝室　/　书桌','台灯还亮着','<p>把今天写进日记，也可以看一看接下来的安排。完成今天的活动后再回来熄灯吧。</p>')
        choices(['校园日记',diary],['今日课表',timetable,'查看活动时间和地点'])
        break
      case 'rest':
        if(once('rest'))return reward('树影摇曳','你已经休息过了，出去走走吧。',[0,0,0])
        panel('公寓楼下　/　长椅','坐一会儿吧','<p>树影在地砖上慢慢挪动。要不要在这里歇一会儿？</p>')
        choices(['坐下休息',()=>{use('rest');reward('小憩片刻','树叶沙沙作响，又有了精神。',[18,0,4])},'每日一次，体力 +18　心情 +4'])
        break
    }
  }
  function settings(){
    panel('徐中时光　/　游戏设置','校园生活指南',
      '<p>拖动转头，点地面行走，走近后点击人物或入口互动。左下角任务可以直接前往。手机上可在左下区域拖动行走，右侧拖动转头。</p>'+
      '<p>按 J 或点「玩法中心」参加课余活动，或进入无人校园副本。定向赛中按 H 查看线索，按 R 自动带路。副本中按 F 换视角，G 聚焦，E 引爆，Esc 暂停。</p>'+
      '<div class="box"><p>WASD 移动　·　← → 转头　·　Shift 加速<br>C 室外切换人称　·　G 自动带路　·　X 步行出楼<br>R 步行去任务点　·　Q 直达任务或查看定向赛线索　·　E 互动<br>M 地图　·　F 鸟瞰　·　T 切换光照<br>B 书包　·　P 拍照　·　V 声音　·　Esc 返回</p><p>中楼两翼各有南门。进西翼按 E 查看楼层索引，二层是六班和学科教室，三、四层与东翼共 24 间教室按 2024 级报到图编号。红楼是金河中学教学楼，东楼梯连通四层。北楼西翼是高三教学区，医务室在库房东侧。按 M 选择建筑和房间。</p><p>按 T 可预览五种光照。鸟瞰时拖动旋转，滚轮或双指缩放。点地面聚焦，点地名到达。H 隐藏地名，P 保存全景。</p></div>'+
      '<div class="links"></div><p>艺术馆西门朝向下沉广场。进门直走是影剧院，右转去南廊。北楼东翼是实验楼。体育中心北侧为体育馆，南侧为游泳馆，开放池畔步道。按 G 从楼外步行到室内，按 X 走回门口，Esc 可停止带路或直接离开。</p><p class="muted">山西省太原市清徐县徐沟镇<br>参照校园图集、航拍和 2024 级报到图制作。室内布局、展品与陈设为模拟设计，人物与剧情虚构。本作品为非官方模拟。'+(saved?'进度保存在本浏览器。':'当前无法写入浏览器存档。')+'</p>')
    $('.links').append(button(s.sound?'关闭声音':'开启声音',()=>{toggleAudio();settings()},''),
      button(s.still?'恢复场景动画':'减少场景动画',()=>{s.still=!s.still;save();settings()},''),
      button(document.fullscreenElement?'退出全屏':'进入全屏',async()=>{
        try{
          if(document.fullscreenElement)await document.exitFullscreen()
          else await document.documentElement.requestFullscreen()
          settings()
        } catch { $('.muted').textContent='当前浏览器不支持全屏，可以用系统的全屏快捷键。' }
      },''),button('重新入学',confirmReset,''))
    if(app.enhanced)$('.links').prepend(button(s.quality===false?'开启接触阴影':'切换流畅画面',()=>{
      s.quality=s.quality===false;save();drawGame();settings()
    },''))
    choices(['回到校园',close])
  }
  function confirmReset(){
    panel('徐中时光　/　重新入学','重新开始第一天？','<p>本机的校园生活进度、背包、画作、日记、课余纪录和纪念册都会被清空。已下载的照片、自由破坏和挑战纪录会保留。</p>')
    choices(['保留进度',close],['清空存档并重新入学',()=>{
      daylight=null
      s={...fresh(),sound:s.sound,still:s.still,quality:s.quality,third:s.third}
      teleport(...places[5].slice(2));hud();close();$('#bag').classList.remove('new')
      $('#hints').style.opacity=1
    },'此操作无法撤销'])
  }
  function hideHints(){$('#hints').style.opacity=0}
  function hitAt(x,y){
    let hit=null,best=Infinity
    for(const [key,o] of entries()){
      if(!exists(o)||distance(o)>43)continue
      if(!s.room&&rooms[key]&&(o.west?s.x>=o.x:o.east?s.x<=o.x:s.z<=o.z))continue
      if(!sameRoom(o))continue
      const top=projection(o),low=app.project(o.x,.08,o.z)
      if(!top)continue
      const h=(low?.y||innerHeight)-top.y
      const width=(rooms[key]&&!s.room||key==='board')?h*1.06:h*.29
      const d=Math.abs(x-top.x)
      if(d<Math.max(16,width)&&y>=top.y-12&&y<=top.y+h+11&&d<best){
        hit=key;best=d
      }
    }
    return hit
  }
  stage.onpointerdown=e=>{
    if(e.button!==0)return
    if(flight.pointer(e))return
    stage.focus({preventScroll:true})
    stage.setPointerCapture(e.pointerId)
    const data={x:e.clientX,y:e.clientY,id:e.pointerId,dx:0,dy:0}
    if(guide)save()
    aim=null;guide=null;hideHints()
    if(e.pointerType==='touch'&&e.clientX<innerWidth*.38&&e.clientY>innerHeight*.49&&!stick)stick=data
    else drag=data
  }
  stage.onpointermove=e=>{
    if(flight.pointer(e))return
    const {clientX:x,clientY:y,pointerId:id}=e
    if(stick?.id===id){
      const dx=x-stick.x,dy=y-stick.y,len=Math.hypot(dx,dy)
      if(len>9)stick.moved=true
      stick.dx=len>8?dx:0;stick.dy=len>8?dy:0
      const pad=$('#touchpad')
      pad.hidden=false;position(pad,stick)
      pad.firstElementChild.style.transform='translate('+dx/Math.max(1,len/25)+'px,'+dy/Math.max(1,len/25)+'px)'
    }else if(drag?.id===id){
      const dx=x-drag.x,dy=y-drag.y
      if(!drag.moved&&Math.hypot(dx,dy)<4)return
      drag.moved=true;drag.x=x;drag.y=y;hover=null
      const k=e.pointerType==='touch'?.0066:.0043
      const player=arena.active?arena.pose:s
      player.yaw+=dx*k;player.pitch=clamp(player.pitch-dy*k,-1.25,1.25)
    }else if(e.pointerType==='mouse'){
      if(arena.active)return
      hover=hitAt(x,y)
      stage.style.cursor=hover?'pointer':'grab'
    }
  }
  stage.onpointerup=e=>{
    if(flight.pointer(e))return
    const p=stick?.id===e.pointerId?stick:drag?.id===e.pointerId?drag:null
    if(!p)return
    if(p===stick){stick=null;$('#touchpad').hidden=true}
    else drag=null
    if(!p.moved){
      if(arena.active)return arena.tap(p.x,p.y)
      const key=hitAt(p.x,p.y)
      if(key)return go(key)
      const pt=app.ground(p.x,p.y)
      if(pt)aim={x:pt.x,z:pt.z,blocked:0}
    }
  }
  stage.onpointercancel=e=>{if(!flight.pointer(e))cancelWalk()}
  stage.onpointerleave=()=>hover=null
  // A fast two-finger turn can suppress the next synthetic click in Chromium.
  $('#hud').addEventListener('touchend',e=>{
    const touch=e.changedTouches[0],btn=e.target.closest('button')
    if(!e.cancelable||!btn||!btn.contains(document.elementFromPoint(touch.clientX,touch.clientY)))return
    e.preventDefault()
    btn.click()
  },{passive:false})
  $('#camera').onclick=postcard
  $('#modes').onclick=playMenu
  $('#timeToggle').onclick=changeLight
  $('#vista').onclick=fly
  $('#promenade').onclick=()=>guide?cancelWalk():s.room?indoorWalk():venue()?walkOutside(venue()):tour()
  marker.onclick=mission
  $('#action').onclick=()=>{const key=nearest();if(key)visit(key)}
  $('#close').onclick=close
  dialog.oncancel=e=>{e.preventDefault();close()}
  $('#quest').onclick=mission
  $('#leave').onclick=leaveRoom
  $('#place').onclick=$('#map').onclick=tourMap
  $('#settings').onclick=settings
  $('#profile').onclick=$('#bag').onclick=bag
  $('#sound').onclick=toggleAudio
  $('#perspective').onclick=()=>{
    if(s.room)return toast('室内使用第一人称，回到室外可切换视角',1500)
    s.third=!s.third;save();hud();drawGame()
  }
  const movement=['w','a','s','d','arrowleft','arrowright','arrowup','arrowdown','shift']
  window.addEventListener('pointerdown',audioStart)
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return
    audioStart()
    const key=e.key.toLowerCase()
    if(arena.active&&!dialog.open){
      if((key===' '||key==='enter')&&e.target.closest('button'))return
      if(!e.repeat||movement.includes(key)||['+','=','-'].includes(key)){
        if(!arena.key(key)&&movement.includes(key))held.add(key)
      }
      if(key!=='tab')e.preventDefault()
      return
    }
    if(flight.active&&!dialog.open){
      if(!e.repeat||movement.includes(key)||key==='+'||key==='='||key==='-'){
        if(flight.key(key))e.preventDefault()
      }
      return
    }
    if(dialog.open) {
      if(!e.repeat&&modalKey?.(key))e.preventDefault()
      else if(e.repeat&&key===' ')e.preventDefault()
      return
    }
    if(movement.includes(key)){
      held.add(key);e.preventDefault();hideHints();return
    }
    if(e.repeat)return
    if(key==='j')return playMenu()
    if(key==='x'&&rooms[s.room]?.views)return indoorWalk('exit')
    if(key==='c'){$('#perspective').click();return}
    const fn={q:mission,r:walkToTask,m:tourMap,t:changeLight,f:fly,g:()=>$('#promenade').click(),b:bag,p:postcard,v:toggleAudio,h:life.trailHelp,escape:guide?cancelWalk:s.room?leaveRoom:settings,e:()=>{
      const o=nearest()
      if(o)visit(o)
      else toast(life.trailStop()?'走近站点后再互动，按 Q 查看线索。':'走近人物或地点再互动，按 Q 可前往任务。',1600)
    }}[key]
    if(typeof fn==='function'){e.preventDefault();fn()}
  })
  window.addEventListener('keyup',e=>held.delete(e.key.toLowerCase()))
  window.addEventListener('blur',cancelWalk)
  window.addEventListener('resize',()=>{app.resize();flight.resize();drawGame()})
  window.addEventListener('pagehide',save)
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){arena.pause();save();cancelWalk();if(audio)audio.suspend()}
    else if(s.sound)audioStart()
  })
  // Older first-floor saves can now be inside the 2421 desks or a gallery stand.
  if(s.room==='east'&&!s.level&&!free(s.x,s.z)){
    const here=roomName(s.room,s.x,s.z)
    for(let i=1;i<=32;i++){
      const d=i*.05
      const spot=[[s.x,s.z-d],[s.x,s.z+d],[s.x-d,s.z],[s.x+d,s.z]].find(
        ([x,z])=>free(x,z)&&roomName(s.room,x,z)===here)
      if(spot){[s.x,s.z]=spot;break}
    }
  }
  if(!free(s.x,s.z)){
    if(s.room)enterRoom(s.room,'entry')
    else teleport(...places[district()===10?10:5].slice(2))
  }
  if(s.done)save()
  hud();drawGame()
  requestAnimationFrame(()=>{
    $('#loading').remove()
    requestAnimationFrame(loop)
  })
}
main().catch(error=>{
  console.error(error)
  document.querySelector('#loading small').textContent='3D 场景载入失败。请检查浏览器是否支持 WebGL 2 并开启硬件加速，再刷新重试。'
})
