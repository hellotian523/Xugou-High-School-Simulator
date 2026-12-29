// node test-teaching.cjs index.html <new output directory>
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {createHash}=require('node:crypto')
const {pathToFileURL}=require('node:url')
const {chromium}=require('playwright-core')

const [target,out]=process.argv.slice(2)
const round=n=>Math.round(n*1000)/1000
const viewport={width:1280,height:800}
async function digest(file){
  const hash=createHash('sha256')
  for await(const chunk of fs.createReadStream(file))hash.update(chunk)
  return hash.digest('hex')
}

// Reference captures stay in the adjacent evidence folder. The game and the review page run offline.
const checks={
  '00-outside':['东翼南门外','visit-southlink','入口衔接','记录原外观和进门前位置。右图为校友站南向中廊，不能用于认定东翼南门的门脸、宽度或位置。'],
  '01-entry':['进门看一层','visit-classlink','入口衔接','检查门厅到外廊之间能否直走。右图是中廊转入教室外廊的另一个位置。'],
  '1f-gallery':['一层外廊向东','view-167','同翼异位','沿廊看教室在左、庭院在右，核对柱列、顶灯和管线。两图起点不同。'],
  '1f-rear-door':['2421 班西门','2421-view-46','同处对照','核对西侧副门、上亮窗和门后通道。门扇开启状态随场景而异。'],
  '1f-2421':['2421 班后排看讲台','2421-view-130','同处对照','核对东端讲台、三组桌列及两条纵向过道。陈设尺寸以画面比例为准。'],
  '1f-2421-aisle':['2421 班北侧过道看讲台','2421-view-130','同室异位','沿后排走到北侧过道，补看中间桌组、过道和讲台前方的净空。'],
  '1f-north-windows':['2421 班北窗','2421-view-33','同室异位','核对窗与课桌、窗下墙及窗间装饰的相对位置。实走停在后排，参考镜头更靠前。'],
  '1f-front-door':['2421 班正门','2421-view-30','同处对照','核对正门在东端、门上亮窗与班牌。右图采用校友站“后来 · 2421”时期。'],
  '1f-east-end':['2420 班外廊东端','view-166','同处对照','核对端墙格栅、低位绿色箭头和楼梯口方向，构件未实测。'],
  '1f-east-stair':['2420 班东侧楼梯','view-62','同处对照','面北看左侧上行、右侧梯底封墙和平台高窗。校友模型只示范此梯到二层。'],
  '1f-east-landing':['东梯半层回望','view-122','同处对照','向南核对折返平台、中间栏杆和两跑关系。校友站注明折返及级数待核实。'],
  '2f-gallery':['二层东端向西','view-123','同处对照','检查二层出梯后外廊朝西延伸，右侧为教室，左侧为庭院。'],
  '2f-2417':['二层 2417 班','2421-view-130','异班参照','班级按报到图定位。右图仅提供一层 2421 班讲台方向和开窗参考，未证实 2417 班家具摆法。'],
  '2f-main-up':['二层主梯上行','sample-landingb','同层异位','核对主梯左跑上行、右跑下行及中部扶手。实走从左侧接近。'],
  '3f-gallery':['三层中廊向西翼','view-123','异层参照','检查主梯到西翼外廊是否连续。右图是二层东翼，不能确定三层西翼的具体栏板或柱数。'],
  '3f-2413':['三层西翼 2413 班','2421-view-130','异班参照','班级位置有报到图。右图为一层东翼，西翼内部朝向和桌列仍属推定。'],
  '3f-main-up':['三层主梯上行','sample-landingb','异层参照','检查左侧上行和右侧下行的空间关系。右图为二层，不能确定三层扶手细节。'],
  '4f-gallery':['四层向东翼','view-167','异层参照','检查外廊与东侧教室的连接。右图是首层，不据此增设四层的红筒或告示。'],
  '4f-2403':['四层东翼 2403 班','2421-view-130','异班异层','左图为主梯东侧的窄开间。右图仅对照讲台朝向和过道，四层家具与朝向未实测。'],
  '4f-main-down':['四层主梯下行','sample-landingb','异层参照','检查顶层仅保留下行入口，楼板洞口有防护。右图位于二层，仍有上行梯。'],
  '3f-main-down':['三层主梯下行','sample-landingb','异层参照','核对下行方向和折返点，三层材质及净高没有实景测量。'],
  '2f-main-down':['二层主梯下行','sample-landingb','同处对照','对照左上右下、走廊地面与踏步衔接，确认可由主梯返回首层。'],
  '1f-main':['首层主梯与梯底','visit-innerflight','同处对照','检查上行梯靠西、梯底在东，旁边仍有中廊通道。'],
  '1f-service':['中廊西墙门位','visit-spinewc','同处异向','核对西墙女厕所门与侧挂牌。两图视角相反，室内隔间和其他楼层位置未知。'],
  'return-outside':['沿原入口出楼','visit-southlink','入口衔接','对照第一张实走图检查返回位置。右图只提供南向通道参考，没有同机位室外照片。']
}
function gallery(report){
  const chapters={'00-outside':'入口','1f-gallery':'一层','1f-east-stair':'东梯','2f-gallery':'二层',
    '3f-gallery':'三层','4f-gallery':'四层','4f-main-down':'主梯下行','1f-service':'中廊','return-outside':'返回'}
  const links=report.shots.map(({file},i)=>{
    const label=chapters[file.slice(0,-4)]
    return label?`<a href="#s${i}">${label}</a>`:''
  }).join('')
  const photo=(file,caption)=>`<figure><a href="${file}"><img loading="lazy" src="${file}" alt="${caption}"></a><figcaption>${caption}</figcaption></figure>`
  const rows=report.shots.map((shot,i)=>{
    const [title,ref,scope,note]=checks[shot.file.slice(0,-4)]
    const file='../r41-reference/'+ref+'.jpg'
    const right=fs.existsSync(path.join(out,file))?photo(file,'校友站 · '+ref):`<p>缺少本地参考图 ${file}</p>`
    return `<section id="s${i}"><h2><span>${String(i+1).padStart(2,'0')}</span> ${title} <small>${scope}</small></h2>
      <p>${note}</p><div>${photo(shot.file,'候选实走 · '+shot.file)}${right}</div></section>`
  }).join('')
  return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>中楼四层实走 · 逐点核对</title><style>
  body{background:#f3f6f4;color:#18352f;margin:0 auto;padding:3vw;max-width:1510px;font:16px/1.6 system-ui,sans-serif}
  h1,h2,p,figure{margin:0}h1{font-size:clamp(25px,3vw,44px)}h2{font-size:22px}a,span{color:#146951}
  section{border-top:1px solid #becfc9;padding:24px 0}p{margin:8px 0 16px}div{display:grid;grid-template-columns:1fr 1fr;gap:16px}
  img{display:block;width:100%;aspect-ratio:8/5;object-fit:contain;background:#192f2b}
  small,figcaption{font-size:14px;color:#485e59;font-weight:400}small{padding:4px 9px;background:#dfeae6}figcaption{margin-top:6px}
  nav{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:20px}nav a{padding:5px 12px;border:1px solid #9fbeb2;border-radius:6px;text-decoration:none}nav a:hover,nav a:focus-visible{color:white;background:#146951}
  @media(max-width:720px){div{grid-template-columns:1fr}h2{font-size:18px}}
  </style><h1>中楼四层实走 · 逐点核对</h1>
  <p>${report.passed?'往返通过':'路线未完成'}　${report.metres} 米　${report.steps} 次移动　${report.shots.length} 个视角　<a href="route.json">实走记录</a></p>
  <p>左侧为候选版的连续实走，右侧为校友网站的回忆重建。点击图片查看原图。不同层或不同房间的参考图只用于核对注明的项目。
  <a href="../r41-reference/views.json">校友站机位</a> · <a href="../r41-reference/views-2421.json">2421 班机位</a></p><nav aria-label="按地点浏览">${links}</nav>${rows}</html>`
}

async function test(){
  assert(target&&out,'Usage: node test-teaching.cjs <html> <new output directory>')
  const {floorAt,worldPose,inRoom}=await import('./campus.js')
  const report={html:path.basename(target),bytes:fs.statSync(target).size,sha256:await digest(target),viewport,
    steps:0,metres:0,maxStep:0,maxRise:0,changes:[],segments:[],shots:[],issues:[]}
  fs.mkdirSync(out)
  const browser=await chromium.launch({headless:true,
    executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args:['--enable-gpu','--enable-webgl','--disable-background-timer-throttling']})
  const page=await browser.newPage({viewport})
  const issues=report.issues
  page.on('pageerror',e=>issues.push(e.message))
  page.on('console',m=>{
    if(m.type()==='error'||/GL_INVALID|GL_OUT_OF_MEMORY|CONTEXT_LOST/i.test(m.text()))issues.push(m.text().slice(0,220))
  })
  page.on('request',r=>{if(/^https?:/.test(r.url()))issues.push('Network request '+r.url())})
  const intervals=[]
  let pose
  function sample(p){
    const {x,z}=worldPose(p),y=floorAt(p.room,p.x,p.z,p.level)
    assert(Number.isFinite(y)&&(!p.room||inRoom(p.room,p.x,p.z,p.level)),'Invalid floor '+JSON.stringify(p))
    return {room:p.room,level:p.level,place:p.place,x,y,z}
  }
  function point({room,level,place,x,y,z}){
    return {room,level,place,x:round(x),y:round(y),z:round(z)}
  }
  async function walk(axis,target,barrier){
    const run=await page.evaluate(async({axis,target})=>{
      const coord=p=>axis==='x'?p.x:p.z+(p.room?100:0)
      let p=window.readWalker(),stuck=0,prev=performance.now()
      const sign=Math.sign(target-coord(p)),key=axis==='x'?sign>0?'d':'a':sign>0?'s':'w'
      const frames=[],start=prev
      window.dispatchEvent(new KeyboardEvent('keydown',{key}))
      try{
        while(sign*(target-coord(p))>(p.room?.108:.138)){
          await new Promise(requestAnimationFrame)
          const next=window.readWalker(),now=performance.now()
          if(now-start>90000)throw Error('Walk timed out at '+JSON.stringify(p))
          if(Math.abs(coord(next)-coord(p))<.00001){
            if(++stuck===12)break
          }else{
            frames.push({...next,ms:now-prev})
            stuck=0
            prev=now
          }
          p=next
        }
      }finally{window.dispatchEvent(new KeyboardEvent('keyup',{key}))}
      return {frames,key,blocked:stuck===12}
    },{axis,target})
    for(const frame of run.frames){
      const next=sample(frame),distance=Math.hypot(next.x-pose.x,next.z-pose.z),rise=Math.abs(next.y-pose.y)
      assert(distance<=.275&&rise<.15,'Discontinuous movement '+JSON.stringify({pose,next}))
      report.steps++
      report.metres+=distance
      report.maxStep=Math.max(report.maxStep,distance)
      report.maxRise=Math.max(report.maxRise,rise)
      if(pose.room!==next.room||pose.level!==next.level)report.changes.push({step:report.steps,...point(next)})
      pose=next
      intervals.push(frame.ms)
      if(!report.longestFrame||frame.ms>report.longestFrame.ms)
        report.longestFrame={step:report.steps,ms:round(frame.ms),...point(next)}
    }
    report.segments.push({key:run.key,axis,target,barrier,blocked:run.blocked,steps:run.frames.length,...point(pose)})
    if(barrier){
      assert(run.blocked&&pose.z>=barrier[0]&&pose.z<=barrier[1],'Failed collision probe '+JSON.stringify(pose))
    }else assert(!run.blocked&&Math.abs(pose[axis]-target)<.14,'Blocked on '+axis+' to '+target+' at '+JSON.stringify(pose))
  }
  const x=target=>walk('x',target)
  const z=(target,barrier)=>walk('z',100+target,barrier)
  async function look(dx,dy){
    const start=Math.round(640-dx/2)
    await page.mouse.move(start,400)
    await page.mouse.down()
    await page.mouse.move(start+dx,400+dy)
    await page.mouse.up()
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
  }
  async function shot(name,level,label,dx=0,dy=0){
    if(dx||dy)await look(dx,dy)
    const view=await page.evaluate(()=>{
      const gl=document.querySelector('#world').getContext('webgl2')
      if(gl.isContextLost()||gl.getError())throw Error('WebGL error')
      return window.readWalker()
    })
    assert.equal(view.level,level,name)
    assert.equal(view.room,label?'east':null,name)
    if(label)assert(view.place.includes(label),name+' '+view.place)
    assert(Math.abs(view.yaw-dx*.0043)<.01&&Math.abs(view.pitch+dy*.0043)<.01,'Camera drag '+name)
    const file=name+'.png'
    const png=await page.screenshot()
    assert(png.length>20000,'Blank screenshot '+file)
    fs.writeFileSync(path.join(out,file),png,{flag:'wx'})
    report.shots.push({file,step:report.steps,...point(sample(view)),yaw:round(view.yaw),pitch:round(view.pitch)})
    console.log(file,view.place,report.steps)
    if(dx||dy)await look(-dx,-dy)
  }
  async function classroom(level,number,door){
    await x(door)
    if(!level){
      await z(5.82)
      await shot('1f-rear-door',level,'外廊',0,-49)
    }
    await z(-1.42)
    await shot((level+1)+'f-'+number,level,String(number),365,19)
    if(!level){
      await shot('1f-north-windows',level,'2421',93,-24)
      await z(-3.015)
      await shot('1f-2421-aisle',level,'2421',407,32)
    }
    await z(5.15)
  }
  async function mainFlight(level,up){
    await x(up?3.04:5.78)
    await z(1.92)
    await shot((level+1)+'f-main-'+(up?'up':'down'),level,'中廊',up?47:-58,up?-22:56)
    await z(-4.62)
    await x(up?5.78:3.04)
    await z(5.15)
    assert.equal(pose.level,level+(up?1:-1))
  }
  try{
    await page.context().setOffline(true)
    await page.addInitScript(()=>{
      const key='xuzhong.3d.v7'
      localStorage.setItem(key,JSON.stringify({day:0,slot:0,stats:[80,12,56],items:[],flags:[],log:[],
        x:23,z:111.12,yaw:0,pitch:0,level:0,layout:5,room:null,third:false,done:false,sound:false,still:false,art:[]}))
      // Trigger the game's existing save handler to observe the live player without exposing a game API.
      window.readWalker=()=>{
        window.dispatchEvent(new Event('pagehide'))
        const {x,z,yaw,pitch,room,level}=JSON.parse(localStorage.getItem(key))
        return {x,z,yaw,pitch,room,level,place:document.querySelector('#place span').textContent}
      }
      const observer=new MutationObserver(records=>{
        if(records.some(r=>[...r.removedNodes].some(n=>n.id==='loading'))){
          window.readyMs=performance.now()
          observer.disconnect()
        }
      })
      observer.observe(document,{childList:true,subtree:true})
    })
    await page.goto(pathToFileURL(target).href,{timeout:90000})
    await page.waitForFunction(()=>window.readyMs>0,null,{timeout:90000})
    report.load=await page.evaluate(()=>{
      const gl=document.querySelector('#world').getContext('webgl2'),info=gl.getExtension('WEBGL_debug_renderer_info')
      return {readyMs:Math.round(window.readyMs),renderer:gl.getParameter(info?info.UNMASKED_RENDERER_WEBGL:gl.RENDERER),
        width:gl.drawingBufferWidth,height:gl.drawingBufferHeight}
    })
    pose=sample(await page.evaluate(()=>window.readWalker()))
    assert.deepEqual([pose.room,pose.x,pose.z],[null,23,111.12])
    await shot('00-outside',0,null,0,-52)
    await z(6.97)
    await shot('01-entry',0,'南门厅',222,8)
    await z(5.15)
    await shot('1f-gallery',0,'外廊',338,8)
    await x(33)
    await z(2.8,[104,104.65])
    await z(5.15)
    await z(7,[105.94,106.16])
    await z(5.15)
    await classroom(0,2421,39.66)
    await x(48.86)
    await z(5.82)
    await shot('1f-front-door',0,'外廊',44,-54)
    await z(5.15)
    await x(60.2)
    await shot('1f-east-end',0,'外廊',330,8)
    await x(61.98)
    await z(5.73)
    await shot('1f-east-stair',0,'外廊',-41,-35)
    await z(-4.3)
    await x(62.62)
    await shot('1f-east-landing',0,'东楼梯',730,24)
    await x(63.62)
    await z(5.15)
    await shot('2f-gallery',1,'外廊',-338,8)
    await classroom(1,2417,28.4)
    await mainFlight(1,true)
    await shot('3f-gallery',2,'外廊',-338,8)
    await classroom(2,2413,-15.08)
    await mainFlight(2,true)
    await shot('4f-gallery',3,'外廊',338,8)
    await classroom(3,2403,8.37)
    for(let level=3;level>0;level--)await mainFlight(level,false)
    await shot('1f-main',0,'外廊',51,0)
    await x(-1.04)
    await z(-.38)
    await shot('1f-service',0,'中廊',-194,0)
    await z(5.15)
    await x(23)
    await z(11.12)
    await shot('return-outside',0,null,0,-52)
    assert.deepEqual(report.changes.map(p=>p.room?p.level:null),[0,1,2,3,2,1,0,null])
    assert.deepEqual(report.shots.map(s=>s.file).sort(),Object.keys(checks).map(id=>id+'.png').sort())
    report.returnDistance=round(Math.hypot(pose.x-23,pose.z-111.12))
    assert(report.returnDistance<.21,'Did not return to the original entrance')
    assert.equal(await digest(target),report.sha256,'Build changed during walk')
    assert.deepEqual(issues,[])
    report.passed=true
  }catch(error){
    report.passed=false
    report.failure=error.message
    throw error
  }finally{
    for(const key of ['metres','maxStep','maxRise'])report[key]=round(report[key])
    if(intervals.length){
      intervals.sort((a,b)=>a-b)
      report.movingFrameMs={samples:intervals.length,over100:intervals.filter(ms=>ms>100).length,median:round(intervals[Math.floor(intervals.length*.5)]),
        p95:round(intervals[Math.floor(intervals.length*.95)]),max:round(intervals.at(-1))}
    }
    await browser.close()
    fs.writeFileSync(path.join(out,'route.json'),JSON.stringify(report,null,2)+'\n',{flag:'wx'})
    fs.writeFileSync(path.join(out,'index.html'),gallery(report),{flag:'wx'})
  }
  console.log('PASS',report.steps,'steps',report.metres,'m',report.load,report.movingFrameMs)
}
test().catch(e=>{console.error(e);process.exitCode=1})
