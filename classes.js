import * as T from 'three'
import {eastClasses,eastBays,eastDoorInsets,seniorBays,rostrum,jinheHeight,rooms} from './campus.js'
import {drawn,seeded,workshop} from './model.js'
import {flagMap} from './plaza.js'
import {planter} from './details.js'

const {PI}=Math,paint=0xe5dcc6,trim=0x40545b,green=0x214a40
const covers=[0x527689,0xb68172,0xc6ae82,0x72a6a1,0x94a2b3,0x4b6081]

function galleryFloor(b,length,width,n){
  const {m}=b
  m.galleryFloor??=new T.MeshStandardMaterial({roughness:.73,map:drawn(512,512,(c,w,h)=>{
    const random=seeded(2421)
    c.fillStyle='#c2b6a6';c.fillRect(0,0,w,h)
    c.fillStyle='#8da798';c.strokeStyle='#696f66';c.lineWidth=2
    c.beginPath();c.moveTo(0,256);c.lineTo(256,58);c.lineTo(512,256);c.lineTo(256,454);c.closePath();c.fill();c.stroke()
    for(let i=0;i<37000;i++){
      c.fillStyle=i%2?'#fff6e852':'#33281d35'
      c.fillRect(random()*w,random()*h,2,2)
    }
  })})
  const floor=b.plane(0,.008,0,length,width,m.galleryFloor,[-PI/2,0,0])
  m.galleryFloor.map.wrapS=T.RepeatWrapping
  for(let i=0;i<4;i++)floor.geometry.attributes.uv.setX(i,i%2*n*2)
}

// Local +X follows the gallery. The classroom doors are on the +Z side.
export function galleryFinish(b,length,width,lamp){
  const {m,box,rod,cylinder}=b
  const n=Math.round(length/3.88),step=length/n
  galleryFloor(b,length,width,n)
  const rack=width/2-.453
  for(let i=-1;i<=1;i++)rod([-length/2,3.117,rack+i*.134],[length/2,3.117,rack+i*.134],.054,0xdedbd0,.054,10)
  for(let i=0;i<n;i++){
    const x=(i+.5)*step-length/2
    box(x,3.04,rack,.067,.055,.47,m.steel)
    for(const d of [-1,1])box(x,3.243,rack+d*.212,.047,.386,.041,m.steel)
    cylinder(x,3.394,0,.189,.121,trim)
    cylinder(x,3.306,0,.158,.081,lamp,.164)
  }
}

const standPositions=[-4.273,-.453,3.367]
// One set of coordinates for the two sides of the entrance clipping plane.
export function bambooGallery(b,level,lamp){
  const {box,group,rod,cylinder,m}=b,portal=rooms.east.views.entry[1]
  if(!m.bambooTile){
    const tile=m.bambooTile=m.facade.clone()
    tile.map=tile.bumpMap=m.facade.map.clone()
    tile.map.repeat.x=2.52
    tile.color.setHex(0xd7d5ce)
  }
  for(const [a,c,n] of [[-29.58,portal-3.77,4],[portal+3.77,29.58,10]]){
    const mid=(a+c)/2,w=c-a
    group(mid,0,5.178,0,()=>galleryFloor(b,w,2.689,n))
    box(mid,3.436,5.232,w,.028,2.956,m.plaster)
    box(mid,.439,6.639,w,.878,.205,m.bambooTile)
    box(mid,.897,6.639,w,.071,.283,m.bambooTile)
    rod([a,1.152,6.594],[c,1.152,6.594],.057,0x587659)
    for(const z of [4.145,4.29,4.435])rod([a,3.105,z],[c,3.105,z],.054,0xdedbd0)
    rod([a,2.994,3.914],[c,2.994,3.914],.035,0xc9c2b4)
    for(let j=0;j<n;j++){
      const x=a+(j+.5)*w/n
      box(x,3.026,4.29,.059,.047,.504,m.steel)
      for(const d of [-1,1])box(x,3.24,4.29+d*.232,.044,.416,.042,m.steel)
      rod([x+.28,2.951,3.8],[x+.28,2.951,4.29],.043,0xdedbd0)
      cylinder(x+.28,3.014,4.29,.043,.127,0xdedbd0,.043,8)
      for(const z of [3.86,4.153])rod([x+.28,2.951,z-.022],[x+.28,2.951,z+.022],.052,m.steel)
      cylinder(x,3.394,5.253,.19,.121,trim,.19,12)
      cylinder(x,3.314,5.253,.157,.073,lamp,.164,12)
    }
  }
  for(let i=-15;i<=15;i++){
    const x=i*1.91
    if(Math.abs(x-portal)<3.77)continue
    if(i%2===0){
      box(x,level?1.59:1.725,6.563,.437,level?jinheHeight:3.45,.461,m.bambooTile)
      box(x,3.34,5.2,.455,.227,2.637,m.bambooTile)
    }else{
      rod([x,.924,6.594],[x,1.15,6.594],.033,m.steel)
      rod([x-.04,1.152,6.594],[x+.04,1.152,6.594],.059,0x855541)
    }
  }
  // Only the ground-floor views 167 and 172 show these three stands.
  if(!level)for(const x of standPositions)group(x,0,6.25,0,()=>{
    box(0,.126,0,.398,.236,.39,0x922320)
    cylinder(0,.483,0,.116,.48,m.red,.116,12)
    cylinder(0,.748,0,.116,.054,m.red,.058,12)
    cylinder(0,.803,0,.032,.068,0xb69352,.032,8)
    for(const k of [0,.042])box(-.046,.848+k,0,.172,.027,.046,m.black).rotation.z=-k*7
    rod([.021,.823,0],[.127,.749,-.029],.017,m.black)
    rod([.127,.749,-.029],[.139,.31,-.045],.017,m.black)
    box(0,.473,-.112,.127,.234,.016,m.trim)
    for(let j=0;j<6;j++)box(0,.556-.032*j,-.122,.099,.012,.005,j?trim:0x3d669a)
    b.shade(0,0,.86,.83)
  })
}

export function classPlate(b,number){
  const {box,group,m,sign}=b
  box(0,2.129,0,.065,.995,.285,0x122840)
  for(const d of [-1,1]){
    box(0,2.127+d*.396,.174,.049,.033,.167,m.steel)
    group(d*.036,2.129,0,d*PI/2,()=>{
      for(const [i,ch] of [...number+'班'].entries())sign(ch,0,.369-.184*i,0,.181,.191,'#fffcf0')
    })
  }
}

function doorPendant(b){
  const {box,rod,m}=b
  for(const x of [-.472,0,.472]){
    rod([x,2.481,-.051],[x,2.481,0],.009,m.black)
    rod([x,2.482,0],[x,2.435,0],.008,m.black)
  }
  // Keep the tassel to the side of the open walk-through.
  const x=.472
  rod([x,2.439,0],[x,1.886,0],.004,m.gold,.004,6)
  if(!m.luckyShade){
    const map=drawn(768,256,c=>{
      c.fillStyle='#ab1022';c.fillRect(0,0,768,256)
      for(const u of [0,192,384,576,768]){
        c.fillStyle=u%384?'#16553c':'#e65a63'
        c.fillRect(u-76,16,152,222)
        c.strokeStyle='#edb24e';c.lineWidth=6;c.strokeRect(u-76,16,152,222)
        if(u%384)continue
        c.fillStyle='#ab1022';c.fillRect(u-80,0,160,114)
        c.fillStyle='#ffe060';c.beginPath();c.moveTo(u,21);c.lineTo(u+69,68)
        c.lineTo(u,111);c.lineTo(u-69,68);c.closePath();c.fill()
        c.fillStyle='#661121';c.font='bold 49px KaiTi,serif';c.textAlign='center'
        c.fillText('福',u,84)
        c.font='bold 40px KaiTi,serif';c.fillText('平 安',u,162);c.fillText('喜 乐',u,211)
      }
    })
    m.luckyShade=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.85})
  }
  const arc=[[.141,1.972],[.136,2.032],[.119,2.092],[.089,2.152],[.004,2.213]]
  b.put(new T.LatheGeometry(arc.map(([r,y])=>new T.Vector2(r,y)),24,-PI),m.luckyShade,x,0,0)
  for(const d of [-1,1])b.put(new T.TorusGeometry(.024,.006,6,12),m.red,x+d*.021,1.91,0)
  b.ball(x,1.91,0,.026,m.red,10)
  b.cylinder(x,1.775,0,.033,.219,m.red,.013,12)
  box(x,1.662,0,.009,.012,.009,m.gold)
}

// The north and middle blocks share the door and window module.
export function schoolFitout(b,block,glass,skirt=paint){
  const {box,sign,m}=b
  function partition(x,z,w,d){
    box(x,1.725,z,w,3.45,d,m.plaster)
    box(x,.54,z,w+.024,1.08,d+.024,skirt)
    box(x,1.083,z,w+.033,.018,d+.033,skirt===paint?trim:0xc7b995)
    box(x,.057,z,w+.04,.114,d+.04,m.granite)
    block(x,z,w+.033,d+.033)
  }
  function entrance(x){
    for(const d of [-1,1]){
      box(x+d*2.43,1.691,7.786,2.725,3.382,.105,glass)
      for(const u of [1.11,2.422,3.715])box(x+d*u,1.713,7.781,.078,3.426,.134,m.steel)
      box(x+d*2.43,1.096,7.705,2.651,.077,.025,m.steel)
    }
    box(x,2.989,7.763,7.511,.949,.14,m.plaster)
    sign('安全出口',x,2.79,7.669,1.044,.253,'#ffffff','#1b7851','Microsoft YaHei',true).rotation.y=PI
  }
  function doors(cx,width,title,sideLights=false,bamboo=false){
    const insets=bamboo?eastDoorInsets:[1.802,1.802]
    const review=bamboo&&title.startsWith('2421')
    const [front,rear]=insets.map(n=>n-.838),mid=cx+(front-rear)/2
    const span=width-front-rear-2*1.676
    function panel(x,y,w,h,depth=.174){
      box(x,y,-3.73,w,h,depth,bamboo?m.bambooTile:m.plaster)
      if(review&&glass)b.plane(x,y,-3.73+depth/2+.004,w,h,m.plaster)
    }
    if(bamboo){
      const pane=1.581,flank=(span-pane)/2
      for(const d of [-1,1])panel(mid+d*(pane+flank)/2,1.725,flank,3.45)
      panel(mid,.492,pane,.984)
      panel(mid,3.135,pane,.63)
      if(review&&glass){
        const clear=glass.clone()
        clear.color.setHex(0x7895a0);clear.opacity=.294;clear.roughness=.45
        b.plane(mid,1.902,-3.742,pane,1.836,clear)
      }else box(mid,1.902,-3.73,pane,1.836,.024,m.wallGlass)
      for(const v of [-.5,0,.5])box(mid+v*pane,1.902,-3.73,.057,1.879,.092,m.black)
      for(const y of [.984,2.295,2.82])box(mid,y,-3.73,pane+.056,.058,.093,m.black)
      for(const d of [-1,1])box(mid+d*.069,1.633,-3.776,.022,.158,.039,trim)
      block(mid,-3.73,span,.234)
      const x=mid-1.632
      box(x,.383,-3.833,.321,.157,.032,m.black)
      sign('←  →',x,.384,-3.852,.275,.119,'#a9ffda','#075439','Microsoft YaHei',true).rotation.y=PI
      if(review){
        box(x,1.524,-3.83,.566,.442,.026,0x996136)
        box(x,1.524,-3.846,.542,.421,.012,0xc18e5a)
        sign('班级公约',x,1.657,-3.855,.237,.066,'#452918').rotation.y=PI
        for(let i=0;i<6;i++)box(x,1.584-i*.041,-3.855,.433-i%3*.03,.007,.004,0x65442c)
      }else if(/^242[234]/.test(title)){
        box(x,1.658,-3.848,.608,1.178,.062,0x411f20)
        box(x,1.658,-3.884,.558,1.118,.017,m.red)
        for(const d of [-1,1])for(let j=0;j<4;j++)
          box(x,1.658+d*(.215+j*.083),-3.895,.442-j%2*.063,j===3?.026:.009,.007,0xebd29d)
        for(const d of [-1,1])for(let j=-1;j<=1;j++){
          box(x+j*.155,1.658+d*.081,-3.895,.138,.141,.007,m.trim)
          box(x+j*.155,1.672+d*.081,-3.9,.116,.081,.006,0x607789)
        }
      }
    }else if(sideLights){
      box(mid,.553,-3.73,span,1.106,.154,skirt)
      box(mid,3.188,-3.73,span,.524,.154,m.plaster)
      box(mid,1.112,-3.73,span,.047,.264,m.trim)
      box(mid,2.022,-3.73,span,1.812,.028,glass)
      for(let i=-3;i<=3;i++)box(mid+i*span/6,2.012,-3.73,.058,1.829,.088,trim)
      box(mid,2.491,-3.73,span,.052,.087,trim)
      block(mid,-3.73,span,.234)
    }else partition(mid,-3.73,span,.154)
    for(const d of [-1,1]){
      const end=d<0?front:rear
      if(bamboo){
        panel(cx+d*(width-end)/2,1.725,end,3.45)
        block(cx+d*(width-end)/2,-3.73,end,.207)
      }else partition(cx+d*(width-end)/2,-3.73,end,.154)
      const x=cx+d*(width/2-end-.838)
      panel(x,3.181,1.676,.538,.158)
      const transom=review&&d<0&&glass
      box(x,2.715,-3.73,1.674,.417,.053,transom?glass:bamboo?m.wallGlass:m.window)
      for(const a of [-1,1])box(x+a*.791,1.246,-3.73,.084,2.506,.207,trim)
      box(x,2.474,-3.73,1.676,.092,.218,trim)
      box(x,2.92,-3.73,1.676,.054,.213,trim)
      if(review&&d<0)b.group(x,0,-3.859,PI,()=>doorPendant(b))
      if(/^24\d\d/.test(title)){
        if(d===-1)b.group(x-1.081,0,-4.043,0,()=>classPlate(b,title.slice(0,4)))
      }else{
        box(x,2.791,-3.852,1.401,.311,.11,trim)
        sign(title,x,2.791,-3.915,1.293,.226,'#fffbe9').rotation.y=PI
      }
      if(bamboo&&!glass){
        box(x,1.222,-3.65,1.504,2.444,.065,m.trim)
        box(x-d*.608,1.036,-3.706,.183,.035,.075,m.steel)
        continue
      }
      box(x+d*.699,1.202,-3.027,.076,2.404,1.408,m.trim)
      if(!bamboo)box(x+d*.655,1.68,-3.027,.027,.684,.908,0xadc8ce)
      box(x+d*.61,1.023,-2.601,.114,.028,.183,m.steel)
      block(x+d*.699,-3.027,.091,1.407)
    }
  }
  return {partition,entrance,doors}
}

// A local lesson slide, including the desktop behind the presentation window.
export function lessonScreen(b,x,y,z,w,geometry=false){
  const {m,box,plane}=b
  const map=m[geometry?'geometryLesson':'lesson']??=new T.MeshBasicMaterial({toneMapped:false,map:drawn(960,540,(c,W,H)=>{
    const blue=c.createLinearGradient(0,0,W,H)
    blue.addColorStop(0,'#064aaf');blue.addColorStop(.53,'#1686dc');blue.addColorStop(1,'#103b99')
    c.fillStyle=blue;c.fillRect(0,0,W,H)
    const icons=['#9de6f5','#f6cb69','#93d49b','#f5f8ed']
    for(let i=0;i<17;i++){
      const x=18+Math.floor(i/9)*52,y=13+i%9*56
      c.fillStyle=icons[i%4];c.fillRect(x,y,24,23)
      c.fillStyle='#fafbfd';c.fillRect(x-3,y+27,31,3)
    }
    c.fillStyle='#102960';c.fillRect(0,516,W,24)
    for(let i=0;i<9;i++){c.fillStyle=icons[i%4];c.fillRect(13+i*32,520,16,16)}
    if(geometry){
      c.fillStyle='#ffffff';c.font='bold 52px Microsoft YaHei, sans-serif';c.fillText('数学课堂',376,279)
      c.font='25px Microsoft YaHei, sans-serif';c.fillText('直角三角形的应用',383,333)
      return
    }
    c.fillStyle='#f6f8fa';c.fillRect(196,82,616,356)
    c.fillStyle='#18376f';c.fillRect(196,82,616,25)
    c.fillStyle='#d7b065';c.fillRect(263,226,466,4)
    c.fillStyle='#182f59';c.font='bold 46px Microsoft YaHei, sans-serif';c.fillText('三角函数复习',262,195)
    c.font='29px Georgia';c.fillText('y = sin x',268,306)
    c.strokeStyle='#37547e';c.lineWidth=3;c.beginPath()
    c.moveTo(429,322);c.lineTo(761,322);c.moveTo(479,248);c.lineTo(479,401);c.stroke()
    c.strokeStyle='#c04734';c.lineWidth=5;c.beginPath()
    for(let u=-37;u<261;u++)c.lineTo(479+u,322-56*Math.sin(u*PI/120))
    c.stroke()
  })})
  box(x,y,z,w+.084,w*9/16+.083,.064,m.black)
  plane(x,y,z+.035,w,w*9/16,map)
}

export function chalkboard(kind){
  const map=drawn(1536,416,(c,w,h)=>{
    const rnd=seeded(821)
    c.fillStyle='#244942';c.fillRect(0,0,w,h)
    for(let i=0;i<2500;i++){
      c.fillStyle=i%2?'#e8edd70b':'#0e201c0a'
      c.fillRect(rnd()*w,rnd()*h,20+100*rnd(),rnd()*9)
    }
    c.font='41px KaiTi, serif';c.fillStyle='#faf8e4'
    if(kind===0){
      c.fillText('函数的图象',86,88)
      c.fillText('y = sin x',125,185);c.fillText('T = 2π',125,264)
      c.strokeStyle='#f9f7df';c.lineWidth=3;c.beginPath()
      c.moveTo(470,209);c.lineTo(1414,209);c.lineTo(1402,201)
      c.moveTo(612,378);c.lineTo(612,36);c.lineTo(604,48);c.stroke()
      c.strokeStyle='#f2d391';c.beginPath()
      for(let x=-123;x<=745;x++)c.lineTo(x+612,209-102*Math.sin(x*PI/283))
      c.stroke();c.font='29px serif'
      c.fillText('O',578,242);c.fillText('π',891,245);c.fillText('2π',1159,245);c.fillText('x',1429,230);c.fillText('y',636,54)
    }else{
      const lines=Array.isArray(kind)?kind:kind===1?['登 高　　杜 甫','无边落木萧萧下','不尽长江滚滚来','意象　　节奏　　情景交融']:
        ['高三第一轮复习','梳理知识框架','整理典型例题','归纳方法　　回看错题']
      c.fillStyle='#f4dc9b';c.fillText(lines[0],111,85)
      c.fillStyle='#f4f1df';c.fillText(lines[1],135,192);c.fillText(lines[2],135,283)
      c.fillText(lines[3],764,182)
      c.strokeStyle='#f4f1df';c.lineWidth=2;c.beginPath()
      c.moveTo(670,67);c.lineTo(671,349);c.moveTo(765,216);c.lineTo(1316,215);c.stroke()
    }
  })
  return new T.MeshStandardMaterial({map,emissive:0x070d0c})
}

// Six covers and two open spreads share one material across the desks.
export function schoolBooks(b){
  const map=drawn(768,512,c=>{
    const rnd=seeded(561)
    for(const [i,subject] of ['数学','语文','地理','生物','英语','物理'].entries()){
      const x=128*i
      c.fillStyle='#'+covers[i].toString(16);c.fillRect(x,0,128,200)
      c.fillStyle='#fffcf0';c.fillRect(x+8,19,120,56)
      c.fillStyle='#243440';c.font='bold 26px KaiTi';c.fillText(subject,x+35,55)
      c.strokeStyle='#fbf5d880';c.lineWidth=1.3
      for(let k=0;k<6;k++){
        c.beginPath();c.moveTo(x+12,144+k*8);c.lineTo(x+55,88+k*8);c.lineTo(x+127,125+k*8);c.stroke()
      }
      c.fillStyle='#f1e9d5';c.font='11px serif';c.fillText('学习笔记',x+44,181)
    }
    c.fillStyle='#fcf9ee';c.fillRect(0,200,768,312)
    for(let i=0;i<4;i++){
      const x=i*192
      c.fillStyle='#274666';c.font='bold 13px KaiTi'
      c.fillText(['三角函数','例题与练习','古诗词赏析','课堂笔记'][i],x+23,240)
      for(let j=0;j<16;j++){
        const y=260+j*14
        c.fillStyle=i===3?'#b1c6ce':'#566370'
        if(i===3)c.fillRect(x+16,y,160,1)
        else for(let u=20;u<160;u+=8)c.fillRect(x+u,y,3+4*rnd(),1.5+rnd()*3)
      }
      c.fillStyle='#b3453d';c.fillRect(x+54,292,86,1.7);c.fillRect(x+21,362,106,1.7)
      c.fillStyle='#253c69';c.font='12px KaiTi'
      if(i===3)c.fillText('无边落木萧萧下',x+25,286)
      if(i%2){c.fillStyle='#897d6d';c.fillRect(x-2,202,4,308)}
    }
  })
  const pages=new T.MeshStandardMaterial({map,roughness:.86})
  return (x,y,z,yaw,i,open=false)=>{
    const g=new T.PlaneGeometry(open?.306:.18,open?.231:.267,open?16:1,1)
    const {position,uv}=g.attributes
    for(let k=0;k<uv.count;k++){
      const u=uv.getX(k),v=uv.getY(k)
      uv.setXY(k,open?(i*384+3+u*378)/768:(i*128+2+u*124)/768,open?(3+v*306)/512:(314+v*196)/512)
      if(open)position.setZ(k,.013*Math.sin(Math.abs(u-.5)*PI*2))
    }
    if(open)g.computeVertexNormals()
    b.put(g,pages,x,y,z,[-PI/2,0,yaw+PI/2],false)
  }
}

export function schoolFlights(b,{start,run,count,landing},floor,height=jinheHeight){
  const {box,rod,sign,m}=b,end=start+run*count,half=height/2
  box(end+landing/2,half-.113,0,landing,.226,3.652,m.tile)
  for(const d of [-1,1]){
    const y=d>0?0:height,z=.951*d
    for(let i=0;i<count;i++){
      const x=start+(i+.5)*run,top=y+(i+(d>0?1:0))*d*half/count
      box(x,top-.099,z,run,.198,1.762,m.tile)
      box(x-d*(run/2-.026),top+.003,z,.053,.009,1.76,m.granite)
      rod([x,top,.089*d],[x,y+d*(i+.5)*half/count+.968,.089*d],.018,m.steel)
    }
    const slope=box((start+end)/2,(y+half)/2-.158,z,Math.hypot(run*count,half),.19,1.754,m.plaster)
    slope.rotation.z=Math.atan2(d*half,run*count)
    rod([start,y+.976,.089*d],[end,half+.976,.089*d],.044,m.wood)
    rod([start,y+1.014,d*1.739],[end,half+1.014,d*1.739],.035,m.steel)
    for(const t of [.06,.34,.62,.94]){
      const x=start+run*count*t,h=y+d*half*t+.908
      rod([x,h,d*1.852],[x,h,d*1.739],.017,m.steel)
      rod([x,h,d*1.739],[x,h+.11,d*1.739],.017,m.steel)
    }
    const nosing=box((start+end)/2,(y+half)/2+.087,d*1.798,Math.hypot(run*count,half),.183,.076,m.granite)
    nosing.rotation.z=slope.rotation.z
  }
  rod([end,half+.976,-.09],[end,half+.976,.09],.044,m.wood)
  const back=end+landing
  box(back-.015,half+.475,0,.034,.949,3.616,paint)
  box(back-.034,half+.945,0,.022,.038,3.616,trim)
  box(back-.034,half+.072,0,.025,.144,3.616,m.granite)
  sign('↓ '+floor+'F　　 ↑ '+(floor+1)+'F',back-.022,half+1.541,0,1.852,.418,'#faffff','#275d63').rotation.y=-PI/2
  box(back-.108,half+2.684,0,.198,.125,1.268,m.light)
}

export function lessons(b,block,key,{windows,desk,book,lamp,glass},seated,solids){
  const east=key==='east',bays=east?eastBays:seniorBays,portal=east?-11.774:0
  const {box,plane,sign,rod,group,part,shade,m}=b
  const flag=new T.MeshStandardMaterial({map:flagMap()})
  const boards=(east?[0,1]:[2]).map(chalkboard)
  const random=seeded(east?297:681)
  const {start,run,count,landing}=rooms.east.stairs,end=start+run*count
  const floor=m.tile.clone();floor.color.setHex(0xe9e8df)
  // Four bays share the same desks on all levels. The bay above 2421 changes on the first landing.
  const seats=east?workshop(new T.Group(),m):b
  const upperSeats=east&&workshop(new T.Group(),m)
  const [reviewCenter,reviewWidth]=eastBays[eastClasses[0].indexOf(2421)]
  let upperOnly
  // Rotate the classroom fittings and their solid footprints together, keeping each bay in place.
  const classBlock=east?(x,z,w,d)=>block(-x,-z,w,d):block
  const print=schoolBooks(seats),detail=seeded(143)
  for(let level=0;level<(east?4:1);level++)group(0,level*jinheHeight,0,0,()=>{
    const stop=level?()=>{}:block
    const {partition,entrance}=schoolFitout(b,stop,glass,east?m.facade:0xede0bf)
    function slab(x0,x1,z0,z1,material=floor){
      box((x0+x1)/2,-.135,(z0+z1)/2,x1-x0,.27,z1-z0,material)
    }
    if(east&&!level){
      const west=reviewCenter-reviewWidth/2,eastEdge=reviewCenter+reviewWidth/2
      const stone=m.granite.clone()
      stone.color.setHex(0x848e98);stone.roughness=.87
      slab(-29.76,west,-6.74,6.74)
      slab(west,eastEdge,-6.74,3.73,stone)
      slab(west,eastEdge,3.73,6.74)
      slab(eastEdge,29.76,-6.74,6.74)
    }else if(!level)slab(-29.76,29.76,-6.74,6.74)
    else{
      slab(-29.76,start,-6.74,6.74)
      slab(end+landing,29.76,-6.74,6.74)
      slab(start,end+landing,-6.74,-1.853)
      slab(start,end+landing,1.853,6.74)
    }
    slab(portal-3.81,portal+3.81,6.74,7.85)
    if(level===3){
      box(0,3.585,0,59.55,.27,13.48,m.plaster)
      box(portal,3.585,7.29,7.62,.27,1.12,m.plaster)
    }
    if(!level)entrance(portal)
    else windows(portal,7.787,PI,7.62,3,1.04)
    for(const d of [-1,1]){
      partition(d*29.67,0,.18,13.47)
      if(east){
        partition(portal+d*4,-1.48,.16,10.398)
        partition(portal+d*3.77,7.221,.14,1.257)
      }else partition(portal+d*3.81,2.016,.16,11.568)
    }
    if(east&&!level){
      // 165/166 show a vent grille and a low green exit plate at the east end.
      const ventX=29.555,ventZ=5.178
      box(ventX,3.34,ventZ,.09,.16,2.15,m.black)
      box(ventX,1.84,ventZ,.052,1.46,1.92,m.steel)
      for(const z of [-.82,-.41,0,.41,.82])box(ventX-.034,1.84,ventZ+z,.027,1.26,.026,m.black)
      for(const y of [1.24,1.55,1.86,2.17,2.48])box(ventX-.034,y,ventZ,.027,.026,1.72,m.black)
      sign('←',ventX-.049,.84,ventZ,.46,.24,'#f6fff7','#216346','Microsoft YaHei',true).rotation.y=-PI/2
    }
    if(east)bambooGallery(b,level,lamp)
    else group(0,0,-5.178,0,()=>galleryFinish(b,59.11,2.689,lamp))
    for(const z of east?[-4.91,-2.84,3.02,7.12]:[-2.84,3.02,5.97])light(portal,z,0)
    if(east){
      windows(portal,-6.644,0,7.84,3,1.04)
      for(const d of [-1,1])partition((start-8.17)/2,d*1.863,-8.17-start,.13)
      partition(-8.173,0,.164,3.82)
      if(level<3)schoolFlights(b,rooms.east.stairs,level+1)
      const row=eastClasses[level]
      box(-10.81,1.769,1.955,4.498,1.417,.071,m.steel)
      box(-10.81,1.769,1.987,4.37,1.301,.05,trim)
      sign('竹苑　中楼东翼　'+(level+1)+'F',-10.81,2.025,2.018,3.17,.431,'#f6ecc3')
      sign('← '+row[0]+'　　 '+row.slice(1).join('　')+' →',-10.81,1.494,2.019,4.073,.279)
      sign('← 楼梯',-12.39,2.856,1.977,1.184,.345,'#ffffff','#286163')
      planter(b,-8.859,2.566,false,.009,1.139)
      stop(-8.859,2.566,.536,.536)
      sign((level+1)+'F',-10.775,1.901,-1.962,.864,.834,'#ffffff','#286163').rotation.y=PI
      for(const d of [-1,1])if(d>0?level===3:level===0){
        box(start,.47,d*.962,.068,.94,1.791,paint)
        box(start,.967,d*.962,.126,.054,1.864,m.steel)
      }
    }else{
      windows(0,-6.642,0,59.23,15,1.04,2.987)
      box(0,1.81,-6.219,5.121,1.608,.133,trim)
      for(const d of [-1,1])box(d*1.82,.508,-6.214,.086,1.016,.089,m.steel)
      sign('北 楼　高 三 教 学 区',0,2.147,-6.143,3.7,.451,'#f8edc6','','STKaiti')
      sign('← 教室　自习室　　 答疑室　年级办公室 →',0,1.518,-6.141,4.624,.306)
      stop(0,-6.205,5.11,.18)
      for(const d of [-1,1]){
        planter(b,d*3.076,-6.036,false,.012,1.14)
        stop(d*3.076,-6.036,.594,.597)
        group(d*3.665,1.791,1.66,-d*PI/2,()=>{
          box(0,0,0,5.3,1.898,.074,m.wood)
          box(0,0,.049,5.204,1.807,.032,green)
          sign(d<0?'学 习 园 地':'年 级 通 知',0,.579,.069,2.044,.317,'#f6e2ac','','STKaiti')
          for(let j=-3;j<=3;j++){
            const u=j*.691
            box(u,-.219,.078,.541,.791,.013,j%2?m.trim:0xf4edcf)
            box(u,.069,.09,.322,.024,.007,0x983926)
            for(let k=0;k<7;k++)box(u,-.038-k*.065,.09,.438,.012,.008,trim)
            b.ball(u,.145,.095,.02,m.red,8)
          }
        })
      }
    }
    group(0,0,0,east?PI:0,()=>fitClasses(level))
  })
  function fitClasses(level){
    const stop=level?()=>{}:classBlock
    const {partition,doors}=schoolFitout(b,stop,glass,east?m.facade:0xede0bf)
    for(const [j,[center,width,label]] of bays.entries()){
      const cx=east?-center:center
      const left=cx-width/2,right=cx+width/2
      const title=east?eastClasses[level][j]+' 班':label
      const review=east&&eastClasses[level][j]===2421
      if(east?j>1:j&&Math.abs(left-portal)>4.05)partition(east?right:left,1.42,.152,10.338)
      const seniorRoom=!east&&j<2
      // Align the rear door with the clear aisle behind the last row of chairs.
      doors(cx,width,title,seniorRoom,east)
      windows(cx,6.644,PI,width,3,.896,2.939,trim,review)
      if(review)group(cx-width/6,0,6.49,PI,()=>{
        box(0,2.036,0,.46,1.472,.055,m.wood)
        box(0,2.036,.031,.416,1.427,.012,0xf0d9ad)
        for(const [i,line] of ['天下难事必作于易','天下大事必作于细'].entries())
          for(const [j,ch] of [...line].entries())
            sign(ch,(i-.5)*.171,2.603-.138*j,.04,.107,.127,'#261b16','','KaiTi')
        for(let i=-2;i<=2;i++){
          const y=1.432+.017*Math.abs(i)
          rod([0,1.367,.039],[i*.063,y,.039],.006,green,.006,6)
          b.cylinder(i*.063,y,.043,.021,.006,m.red,.021,8).rotation.x=PI/2
        }
      })
      for(const dx of [-1,0,1]){
        const x=cx+dx*width/3
        for(const z of [-1.42,1.42,4.336]){
          if(seniorRoom||east)part('LouvreLight',x,3.097,z)
          else light(x,z,PI/2)
        }
        for(const d of [-1,1])part('WindowDrape',x+d*width*.125,.733,6.338)
        rod([x-width*.158,3.116,6.338],[x+width*.158,3.116,6.338],.022,m.steel)
        box(x,.435,6.338,width*.192,.581,.175,m.trim)
        for(let i=-6;i<=6;i++)box(x+i*width*.014,.441,6.239,.026,.535,.035,0x9ea8a7)
      }
      if(!east&&j===3){staff(left);continue}
      if(!seniorRoom)for(const d of [-1,1])for(const s of [-1,1])part('Fan',cx+width*.174*d,2.983,1.42+s*1.48)
      group(left,0,1.42,PI/2,()=>{
        box(0,1.767,.156,5.619,1.606,.128,m.steel)
        if(east)middleWall(width,j,level)
        else if(seniorRoom)seniorWall(j)
        else plane(0,1.767,.228,5.515,1.504,boards[0])
        box(0,.982,.237,5.716,.058,.178,m.steel)
        if(!east){
          for(const d of [-1,1]){
            box(1.865*d,2.961,.133,2.289,.444,.035,m.trim)
            sign(d<0?'厚 德 笃 志':'博 学 敏 思',1.865*d,2.962,.157,2.213,.407,'#a62623','','STKaiti')
          }
          plane(0,2.958,.145,.876,.584,flag)
        }
        for(let i=0;i<4;i++)box(.71+i*.11,1.024,.253,.081,.024,.026,i%2?m.cream:m.trim)
        box(-1.313,1.055,.243,.194,.088,.099,m.wood)
        if(east||seniorRoom){
          const {width,depth,rise}=rostrum
          box(0,(rise-.03)/2,depth/2,width,rise-.03,depth,m.granite)
          box(0,rise-.015,depth/2,width+.018,.03,depth+.014,review?m.masonry:m.tile,.006)
          for(const v of [.044,.07])box(0,rise+.001,depth-v,width-.034,.002,.012,m.granite)
        }
        group(0,east||seniorRoom?rostrum.rise:0,0,0,()=>{
          if(review)controlDesk()
          else desk(0,1.514,1.832,.706)
          box(0,.372,1.83,1.71,.683,.047,m.wood)
          for(const d of [-1,1]){
            box(.826*d,.383,1.514,.066,.759,.68,m.slats)
            box(.79*d,.39,1.862,.059,.682,.035,m.slats)
          }
          if(!review){
            book(.473,.792,1.614,.194,0x984130)
            book(.475,.821,1.611,.188)
            part('Thermos',-.616,.792,1.411)
          }
        })
        stop(left+1.514,1.42,.705,1.83)
      })
      group(right-.145,0,1.42,-PI/2,()=>{
        if(review)return reviewWall()
        if(east)plane(0,2.945,.04,.864,.576,flag)
        box(0,1.718,0,4.851,1.611,.068,trim)
        sign(title+'　·　学习园地',0,2.213,.043,2.63,.29,'#fff2cf','','STKaiti')
        for(let i=-3;i<=3;i++){
          const u=i*.64
          box(u,1.525,.057,.505,.733,.017,i%2?m.trim:0xf8eabd)
          box(u,1.762,.071,.333,.021,.009,0x8e5140)
          for(let k=0;k<5;k++)box(u,1.656-.081*k,.071,.38,.012,.009,trim)
        }
      })
      if(level)continue
      if(!east&&j===2)tutorial(cx)
      else if(review){
        const start=solids.length
        pupils(left,width,false,upperSeats,schoolBooks(upperSeats))
        upperOnly=solids.splice(start)
      }
      else pupils(left,width,!east&&j===0)
    }
  }
  if(east){
    seats.bake()
    upperSeats.bake()
    upperSeats.root.name='UpperDesks'
    upperSeats.root.visible=false
    seats.root.add(upperSeats.root)
    seats.root.rotation.y=PI
    seats.root.traverse(o=>o.userData.mobile=true)
    seats.root.name='EastDesks'
    b.root.add(seats.root)
    const upper=solids.concat(upperOnly)
    group(0,0,0,PI,()=>reviewSeats(-reviewCenter-reviewWidth/2,reviewWidth))
    for(const x of standPositions)block(x,6.25,.398,.39)
    return [solids,upper,upper,upper]
  }
  function light(x,z,yaw){
    group(x,3.286,z,yaw,()=>{
      box(0,.098,0,.081,.146,.052,m.steel)
      box(0,0,0,1.237,.087,.193,m.trim)
      for(const d of [-1,1])box(0,-.053,d*.047,1.163,.036,.036,lamp)
    })
  }
  function controlDesk(){
    const top=m.desk.clone()
    top.color.setHex(0xd28d48)
    box(0,.759,1.514,1.832,.07,.706,top,.012)
    box(0,.683,1.514,1.647,.098,.597,top)
    box(0,.806,1.514,.914,.024,.553,m.black)
    box(.167,.833,1.714,.312,.03,.096,m.led)
    for(let i=0;i<6;i++)
      box(.287-i*.048,.853,1.714,.033,.011,.052,i===0?green:i===5?m.red:trim)
    box(.064,.828,1.433,.407,.02,.185,m.led)
    for(let row=0;row<5;row++)for(let j=0;j<15;j++){
      if(!row&&j>4&&j<10)continue
      const wide=!row&&j===4
      box(.245-(j+(wide?2.5:0))*.026,.841,1.369+row*.032,wide?.153:.023,.007,.028,0x353a40)
    }
    box(-.271,.821,1.447,.184,.006,.287,0x191d22)
    b.ball(-.271,.841,1.453,.047,m.led,12).scale.set(.76,.58,1.36)
    rod([-.271,.841,1.504],[-.267,.825,1.621],.005,m.black)
    rod([-.267,.825,1.621],[-.196,.825,1.673],.005,m.black)
    part('PenCup',.666,.794,1.693)
    for(let i=0;i<3;i++)box(-.654,.806+.024*i,1.541,.277,.024,.36,i===1?m.cream:m.trim).rotation.y=(2-i)*.09
    for(let i=0;i<26;i++)box(-.654,.868,1.687-i*.011,.231-i%5*.009,.002,.0018,0x797b79)
    for(let i=0;i<3;i++)box(-.575,.871,1.646-i*.125,.051,.003,.004,m.red).rotation.y=-.39
    shade(0,1.514,2.66,1.425)
  }
  function reviewWall(){
    box(0,.595,-.033,10.135,.986,.067,0xdccba2)
    box(0,3.081,0,4.817,.393,.066,m.red)
    for(const [j,ch] of [...'志在必赢'].entries())sign(ch,(j-1.5)*1.336,3.081,.037,.32,.387,'#fff3d7')
    for(let j=-2;j<=2;j++){
      const x=j*.55
      box(x,2.677,0,.522,.322,.061,m.bronze)
      box(x,2.677,.035,.497,.294,.021,j<2?0xc88e39:m.cream)
      sign('奖  状',x,2.752,.049,.228,.074,'#783522')
      for(let k=0;k<3;k++)box(x,2.678-k*.043,.047,.392,.006,.005,0x966740)
      b.cylinder(x+.145,2.605,.052,.032,.009,0x9d3c29,.032,12).rotation.x=PI/2
    }
    const map=drawn(1536,408,c=>{
      const rnd=seeded(2121)
      c.fillStyle='#f4e5de';c.fillRect(0,0,1536,408)
      c.fillStyle='#e8c88b';c.beginPath();c.moveTo(0,0)
      c.bezierCurveTo(320,30,29,380,529,396);c.quadraticCurveTo(1090,413,1536,282)
      c.lineTo(1536,408);c.lineTo(0,408);c.fill()
      c.fillStyle='#ae731d';c.font='bold 63px KaiTi, serif';c.fillText('奋 斗 正 当 时',135,111)
      c.fillStyle='#423531';c.font='bold 32px KaiTi, serif'
      c.fillText('路虽远行则将至',146,218);c.fillText('事虽难做则必成',146,279)
      c.fillStyle='#282533';c.fillRect(514,148,197,146)
      c.fillStyle='#773530';c.fillRect(514,148,197,21)
      c.fillStyle='#fbf0d7'
      for(let j=0;j<6;j++)for(let i=0;i<14;i++)c.fillRect(522+i*13,180+j*18,9,11)
      c.fillStyle='#a88037';c.font='bold 23px Microsoft YaHei';c.fillText('青春风采',757,52)
      for(let j=0;j<4;j++)for(let i=0;i<2;i++){
        c.fillStyle=['#b3a690','#80675b','#a29874','#6c8380'][j]
        c.fillRect(756+i*57,68+j*66,48,54)
        c.fillStyle='#fff1ce';c.fillRect(762+i*57,109+j*66,19,3)
      }
      c.lineCap='round'
      function branch(x,y,u,v,size){
        c.strokeStyle='#392927';c.lineWidth=size
        c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+(u-x)*.23,v+32,u,v);c.stroke()
      }
      branch(1149,413,1156,232,35)
      for(let i=-4;i<=4;i++){
        const x=1156+60*i,y=85+10*i*i
        branch(1151,302+Math.abs(i)*10,x,y,10)
        for(let j=0;j<9;j++){
          const px=x+(rnd()-.5)*88,py=y-50+rnd()*138
          branch(x,y+32,px,py,3)
          c.fillStyle=j%2?'#56833c':'#779c48';c.beginPath();c.ellipse(px+10,py-12,12,5,-.67,0,PI*2);c.fill()
          c.fillStyle=j%3?'#e7a52b':'#e49534';c.beginPath();c.arc(px,py,13,0,PI*2);c.fill()
          c.fillStyle='#ffe6a8';c.beginPath();c.arc(px-3,py-3,6,0,PI*2);c.fill()
        }
      }
    })
    box(0,1.791,0,5.66,1.462,.069,m.bronze)
    plane(0,1.791,.037,5.586,1.395,new T.MeshStandardMaterial({map}))
    box(3.514,1.786,0,.029,1.374,.04,m.steel)
    box(3.514,2.321,.029,1.077,.319,.054,m.trim)
    sign('下一站 · 金榜题名',3.514,2.394,.06,1.08,.181,'#361616','#971929')
    sign('高考倒计时　♥　　天',3.514,2.233,.06,.942,.134,'#312d2b')
    for(const d of [-1,1]){
      const x=3.514+d*.251,y=1.749-d*.243
      box(x,y,.033,.449,.153,.041,m.red)
      box(x+d*.224,y,.033,.108,.108,.04,m.red).rotation.z=PI/4
      sign(d<0?'全力以赴':'为梦想而战',x,y,.057,.426,.112,'#fff6eb')
    }
    b.cylinder(3.743,1.818,.058,.164,.048,m.cream,.164,24).rotation.x=PI/2
    b.put(new T.TorusGeometry(.161,.007,5,24),m.bronze,3.743,1.818,.084)
    box(3.288,1.664,.039,.356,.252,.029,m.cream)
    sign('追梦人',3.288,1.636,.057,.197,.075,'#901929')
  }
  function middleWall(width,j,level){
    const review=eastClasses[level][j]===2421
    if(review||!(j%2)){
      box(0,1.767,.227,5.53,1.527,.026,0x202529)
      lessonScreen(b,0,1.768,.265,2.523)
      if(!review){
        sign('复 习　　图 象',-2.067,2.248,.244,1.044,.167,'#f0ead9','','KaiTi')
        sign('周期　2π',-2.138,1.895,.244,.912,.146,'#e2c987','','KaiTi')
        for(const [i,title] of ['值日　第三组','语文　背诵','数学　订正'].entries())
          sign(title,2.078,2.265-i*.249,.244,.982,.138,'#eef1ec','','KaiTi')
      }
    }else plane(0,1.767,.228,5.515,1.504,boards[(level+j)%2])
    box(0,2.919,.15,6.178,.551,.054,m.red)
    sign('争分夺秒用心复习　　勤学苦练争创佳绩',0,2.912,.188,5.938,.406,'#fff4df')
    if(review){
      box(0,.592,.089,10.09,.964,.014,0xdccba2)
      box(0,1.083,.095,10.09,.018,.013,0xc7b995)
      box(0,2.536,.228,.213,.094,.034,m.black)
      b.cylinder(0,2.536,.248,.021,.016,trim,.021,12).rotation.x=PI/2
      for(const d of [-1,1]){
        const x=1.737*d
        box(x,3.024,.781,1.873,.068,.154,m.steel)
        box(x,2.981,.781,1.802,.021,.119,lamp)
        for(const u of [-.679,.679])rod([x+u,3.058,.781],[x+u,3.45,.781],.007,m.steel)
      }
      const z=width*.464
      box(0,2.856,z,5.986,.445,.027,0xab1625)
      sign('因为梦想　甘心披星戴月　　为了无悔　不惧风雨兼程',0,2.853,z+.019,5.667,.335,'#fff6df')
      for(const d of [-1,1])rod([2.843*d,3.072,z],[2.843*d,3.45,z],.009,m.steel)
    }
    box(-3.64,2.583,.244,.49,.637,.33,m.black)
    b.cylinder(-3.64,2.572,.41,.158,.048,0x393d46).rotation.x=PI/2
    for(const x of review?[-4.237,-3.278]:[-3.76,-3.128]){
      box(x,1.28,.203,.41,.548,.237,m.trim)
      if(review){
        box(x,1.204,.329,.226,.243,.019,0x848b87)
        box(x+.097,1.444,.329,.098,.106,.019,0xc7b995)
        box(x-.093,1.381,.329,.067,.043,.019,trim)
      }else{
        box(x,1.317,.33,.302,.183,.032,0x848b87)
        rod([x,1.554,.218],[x,1.945,.218],.012,m.steel)
      }
    }
    if(review){
      box(-3.752,1.713,.179,.322,.413,.182,m.steel)
      box(-3.752,1.774,.276,.246,.188,.017,0xbc8332)
      for(const x of [-3.822,-3.682])b.cylinder(x,1.58,.28,.048,.028,trim).rotation.x=PI/2
      box(-3.077,1.967,.183,.382,.438,.196,m.cream)
      rod([-3.674,1.579,.284],[-3.122,1.587,.252],.009,m.black)
      rod([-3.122,1.587,.252],[-2.99,1.75,.221],.009,m.black)
    }
    wallClock(review)
    box(4.003,1.077,.324,.818,2.154,.481,0xd7d9d7)
    for(const d of [-1,1]){
      box(4.003+d*.198,1.096,.574,.385,2.052,.037,0xe8eae9)
      box(4.003+d*.049,1.136,.606,.023,.159,.026,m.steel)
    }
    if(!level)classBlock(-eastBays[j][0]-width/2+.327,1.42-4.003,.554,.819)
  }
  function seniorWall(j){
    // Side boards, recessed display, clock and pennant as seen in the SDU visit.
    if(j)plane(0,1.767,.228,5.515,1.504,boards[0])
    else{
      box(0,1.77,.235,5.495,1.482,.018,0x212229)
      box(0,1.769,.257,2.561,1.462,.058,m.black)
      const map=drawn(1024,576,c=>{
        c.fillStyle='#f6f6ff';c.fillRect(0,0,1024,576)
        c.fillStyle='#365592';c.fillRect(0,0,1024,19)
        c.font='bold 52px Microsoft YaHei, sans-serif'
        c.fillText('高三复习　·　整理错题',74,126)
        c.fillStyle='#bfcadb';c.fillRect(74,171,860,3)
        const steps=['写下卡住的那一步','回看题目里的已知条件','合上答案，独立再做一次']
        for(let k=0;k<steps.length;k++){
          c.font='bold 34px Arial'
          c.fillStyle='#4773a6';c.fillText('0'+(k+1),76,262+k*93)
          c.font='36px Microsoft YaHei, sans-serif'
          c.fillStyle='#304466';c.fillText(steps[k],173,262+k*93)
        }
        c.fillStyle='#b84637';c.fillRect(74,520,80,7)
      })
      plane(0,1.769,.291,2.474,1.392,new T.MeshBasicMaterial({map,toneMapped:false}))
      sign('数学　复习',-2.274,2.299,.252,.752,.129,'#deddd1','','STKaiti')
      for(let i=0;i<4;i++)sign(['语文　晨读','数学　订正','英语　单词','晚自习'][i],2.26,2.283-i*.195,.252,.771,.145,'#f0efdd','','KaiTi')
    }
    for(const d of [-1,1]){
      box(d*1.626,3.241,.763,1.836,.089,.152,m.trim)
      box(d*1.626,3.189,.763,1.765,.022,.114,lamp)
      for(const u of [-.673,.673])rod([d*1.626+u,3.241,.763],[d*1.626+u,3.451,.763],.007,m.steel)
    }
    wallClock()
    rod([3.745,2.745,.163],[4.296,2.745,.163],.017,m.gold)
    for(let i=0;i<28;i++)box(4.017,2.716-i*.021,.164,.526-.018*i,.022,.024,m.red)
    sign('流动红旗',4.017,2.631,.18,.407,.125,'#ffe5a2','','STKaiti')
    box(-3.908,2.933,.189,.403,.579,.205,0x8d9393)
    for(let i=-7;i<=7;i++)box(-3.908,2.933+i*.029,.296,.329,.013,.018,0x606569)
    box(-3.916,1.36,.159,.553,.576,.134,0xddded9)
    box(-3.916,1.354,.235,.433,.42,.025,m.trim)
    rod([-3.92,1.085,.197],[-3.682,.761,.141],.009,m.black)
    rod([-3.682,.761,.141],[-3.291,1.606,.131],.009,m.black)
    box(-3.291,1.601,.118,.173,.099,.05,m.trim)
  }
  function wallClock(review=false){
    box(3.23,1.709,.121,.661,1.317,.063,0xaaa89f)
    if(review){
      for(let i=0;i<=7;i++)box(2.924+i*.087,2.034,.161,.005,.227,.01,trim)
      for(let i=0;i<=6;i++)box(3.228,1.921+i*.038,.162,.614,.005,.01,trim)
    }
    for(let i=0;i<(review?2:3);i++){
      const x=3.052+i*(review?.335:.166),y=review?1.642:i%2?1.454:2.128
      box(x,y,.164,.236,.327,.011,m.trim).rotation.z=.03*i
      if(review)b.cylinder(x,y+.135,.176,.012,.012,m.black).rotation.x=PI/2
      for(let k=0;k<7;k++)box(x,y+.093-k*.029,.174,.191,.01,.004,0x718382)
    }
    if(review){
      group(3.375,2.682,.09,0,()=>{
        b.cylinder(0,0,.033,.237,.078,m.black,.237,48).rotation.x=PI/2
        b.cylinder(0,0,.074,.213,.007,m.trim,.213,48).rotation.x=PI/2
        for(let j=0;j<12;j++){
          const a=j*PI/6
          box(.189*Math.sin(a),.189*Math.cos(a),.08,.008,j%3?.017:.027,.004,m.black).rotation.z=-a
        }
        b.cylinder(0,0,.096,.014,.033,m.black).rotation.x=PI/2
      })
    }else part('WallClock',3.375,2.682,.104)
    for(const i of [0,1]){
      const hand=group(3.375,2.682,(review?.18:.17)+i*.006,0,()=>{
        rod([0,-.021,0],[0,i?.148:.099,0],i?.004:.007,review?m.black:m.trim).userData.mobile=true
      })
      hand.rotation.z=m.clockHands[i]?.rotation.z||0
      m.clockHands.push(hand)
    }
  }
  function reviewSeats(left,width){
    const wood=m.desk.clone(),paint=0x4e614b,leg=0x4e5752
    wood.color.setHex(0xac8956)
    const rng=seeded(2421),page=schoolBooks(b)
    // The two views agree on three banks. The number of rows is inherited from this bay.
    for(const side of [-1,0,1]){
      const mid=1.42+side*3.19
      classBlock(left+width/2+.645,mid,width-4.191,2.04)
      for(let row=0;row<6;row++)for(const seat of [-1,0,1]){
        const x=left+2.962+row*(width-5.086)/5,z=mid+seat*.684
        box(x,.767,z,.453,.05,.675,wood)
        box(x,.739,z,.459,.011,.679,0xb1b2a8)
        box(x-.017,.619,z,.369,.223,.623,paint)
        for(const h of [.567,.676])box(x-.204,h,z,.012,.018,.412,0x29342d)
        box(x+.171,.618,z,.011,.158,.539,0x27342a)
        box(x-.206,.695,z-.268,.013,.045,.052,m.red).rotation.x=.63
        for(const d of [-1,1]){
          box(x,.279,z+d*.28,.329,.558,.035,leg)
          for(const s of [-1,1])box(x+.473+s*.132,.214,z+d*.135,.029,.428,.029,leg)
        }
        box(x+.473,.427,z,.339,.046,.365,wood)
        shade(x+.197,z,1.23,1.045)
        const count=2+Math.floor(rng()*6)
        for(let k=0;k<count;k++){
          const angle=(rng()-.5)*.21,h=.805+.026*k,u=x-.013+rng()*.042,v=z+.163
          const subject=Math.floor(rng()*covers.length)
          box(u,h,v,.281,.026,.192,covers[subject]).rotation.y=angle
          box(u+.002,h,v,.282,.021,.19,m.cream).rotation.y=angle
          if(k===count-1)page(u,h+.014,v,angle,subject)
        }
        if(rng()<.74){
          box(x+.08,.801,z-.113,.24,.016,.31,m.cream)
          page(x+.08,.811,z-.113,0,row%2,true)
          rod([x+.053,.83,z-.205],[x+.156,.83,z-.144],.005,m.black)
        }
        const item=rng()
        if(item<.105)part('DeskFan',x-.137,.792,z-.17,PI/2).scale.setScalar(.81)
        else if(item<.51){
          box(x-.118,.857,z-.167,.113,.13,.122,seat?0x365667:0xb87e7c)
          for(let i=-2;i<=2;i++)
            rod([x-.118,.91,z-.167],[x-.118+rng()*.061,.987+rng()*.055,z-.167+i*.029],.009,i?m.black:m.red)
        }else if(item<.87){
          const bottle=[0x3c4557,0x28384c,0x749598,0xc69799][Math.floor(rng()*4)]
          b.cylinder(x-.121,.923,z-.184,.046,.26,bottle,.046,10)
          b.cylinder(x-.121,1.048,z-.184,.047,.015,m.steel,.047,10)
          b.cylinder(x-.121,1.073,z-.184,.046,.037,bottle,.046,10)
        }
      }
    }
  }
  function pupils(left,width,occupied,seatsBatch=seats,bookPrint=print){
    const seats=seatsBatch,print=bookPrint
    const rows=width<10?6:9,spacing=(width-5.086)/(rows-1)
    for(const d of [-1,1])for(const side of [1.194,3.221]){
      const mid=1.42+d*side
      classBlock(left+width/2+.645,mid,width-4.191,1.321)
      for(let i=0;i<rows;i++)for(const c of [-1,1]){
        const x=left+2.962+i*spacing,z=mid+c*.342
        seats.part('Desk',x,0,z,PI/2)
        seats.part('Chair',x+.448,0,z,PI/2)
        seats.shade(x+.207,z,1.29,.998)
        const rack=detail()<.31
        const n=rack?0:east?2+Math.floor(random()*6):4+Math.floor(random()*8)
        if(rack)seats.part('Bookends',x-.053,.792,z+.177,PI/2+(detail()-.5)*.143)
        for(let k=0;k<n;k++){
          const y=.805+k*.026,u=x-.071+random()*.04,v=z+.15+random()*.024
          const subject=Math.floor(random()*6),angle=(random()-.5)*.173
          const length=k===n-1?.274:.243+detail()*.057
          seats.box(u,y,v,length,.026,.184,covers[subject]).rotation.y=angle
          seats.box(u+.003,y,v,length+.001,.021,.18,m.cream).rotation.y=angle
          if(k===n-1)print(u,y+.014,v,angle,subject)
        }
        const item=detail()
        if(random()<.91){
          const yaw=(detail()-.5)*.11
          seats.box(x+.058,.8,z-.117,.234,.014,.309,m.cream).rotation.y=yaw
          print(x+.058,.808,z-.117,yaw,i%2,true)
          seats.rod([x-.046,.826,z-.232],[x+.111,.826,z-.169],.005,i%2?m.black:m.denim)
          if(item>.81){
            seats.box(x-.144,.819,z-.092,.069,.054,.189,c===1?m.canvas:m.denim,.021)
            seats.box(x-.144,.847,z-.092,.008,.004,.175,m.steel)
          }
        }
        if(item<.075)seats.part('DeskFan',x-.132,.792,z-.121,PI/2+(detail()-.5)*.43).scale.setScalar(.84)
        else if(item<.41)seats.part('PenCup',x-.14,.792,z-.143)
        else if(item<.665)seats.part('Thermos',x-.14,.792,z-.236,-PI/2).scale.setScalar(.53+.2*detail())
        if(occupied&&(i*3+(d>0?3:0)+(side>2?2:0)+(c>0?1:0))%7<5&&i<8)seated.push([x+.455,z,-PI/2])
        if(random()<.24)seats.box(x+.656,.485,z,.121,.335,.276,c===1?m.denim:m.canvas,.034)
      }
    }
  }
  function tutorial(cx){
    for(const d of [-1,1])for(const s of [-1,1]){
      const x=cx+2.119*d,z=1.42+s*2.417
      for(const a of [-1,1]){
        desk(x,z+a*.397,2.463,.795)
          part('PenCup',x-.453,.793,z+a*.172)
        for(const i of [-1,0,1]){
          part('Chair',x+i*.795,0,z+a*1.034,a<0?PI:0)
          book(x+i*.795,.792,z+a*.49,.179,covers[i+2])
        }
      }
      part('Thermos',x+.458,.793,z-.232)
      block(x,z,2.462,2.537)
    }
  }
  function staff(left){
    for(let i=0;i<5;i++){
      const z=-.936+i*1.178
      box(left+.365,1.024,z,.526,2.048,1.144,0xa0aeb2)
      for(let j=0;j<4;j++){
        box(left+.641,.677+j*.342,z,.029,.323,1.062,green)
        for(let k=-5;k<=5;k++)box(left+.668,.675+j*.342,z+k*.091,.028,.293,.078,covers[(k+6+j)%6])
      }
      box(left+.64,.251,z,.034,.415,1.095,m.trim)
    }
    block(left+.39,1.42,.629,5.864)
    for(const d of [-1,1])for(let i=0;i<3;i++){
      const x=left+3.642+i*3.063,z=1.42+d*2.267
      desk(x,z,2.18,.878)
      part('Swivel',x,0,z+.776)
      box(x,.955,z,.056,.332,.063,m.steel)
      box(x,1.146,z,.535,.334,.063,m.black)
      box(x,1.146,z+.036,.483,.286,.011,0x52707e)
      box(x,.806,z+.29,.392,.023,.151,m.black)
      book(x+.658,.792,z+.151,.206)
      part('Bookends',x+.799,.792,z-.149)
      part('PenCup',x-.552,.792,z-.187)
      part('Thermos',x-.81,.792,z)
      block(x,z+.326,2.181,1.643)
    }
  }
}
