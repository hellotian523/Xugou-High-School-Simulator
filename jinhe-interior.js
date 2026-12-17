import * as T from 'three'
import {jinheHeight,westRooms} from './campus.js'
import {seeded,drawn} from './model.js'
import {flagMap} from './plaza.js'

const {PI}=Math
const teal=0x507878,ink=0x264641,metal=0x738181,green=0xa6bbb1,edge=0x636763
const covers=[0x36575f,0xc17753,0x99723f,0x6b7e9a,0x789587,0xe4cf98]

function lettering(w,h,background,draw){
  const map=drawn(w,h,(c,W,H)=>{
    c.fillStyle=background;c.fillRect(0,0,W,H)
    c.textBaseline='middle'
    function text(s,x,y,px,color,font='Microsoft YaHei'){
      c.font='bold '+px+'px "'+font+'",sans-serif';c.fillStyle=color;c.fillText(s,x,y)
    }
    draw(c,text)
  })
  return new T.MeshStandardMaterial({map,roughness:.84})
}

export function jinheInterior(b,{desk,chair,book,lamp,glass},seated){
  const {box,group,plane,shade,sign,rod,cylinder,ball,m}=b
  const random=seeded(2003),floors=[[],[],[],[]]
  const roof=jinheHeight-.25
  let level=0
  function block(x,z,w,d){floors[level].push([x-w/2,z-d/2,x+w/2,z+d/2])}
  const walls=m.plaster,paint=m.plaster.clone()
  paint.color.setHex(0xabc4ba)
  const boards=lettering(1536,506,'#204b42',(c,text)=>{
    for(let i=0;i<3200;i++){
      c.fillStyle=random()<.5?'#14342d14':'#d6e5d812'
      c.fillRect(random()*1536,random()*506,random()*26,random()*1.9)
    }
    const chalk='#f3f2dc',gold='#ffe495'
    text('直角三角形的应用',74,82,54,chalk,'KaiTi')
    text('已知  AB = 3，BC = 4',78,192,45,chalk,'KaiTi')
    text('∠B = 90°，求 AC 的长度。',78,280,43,gold,'KaiTi')
    text('AC²  =  AB²  +  BC²',82,409,52,chalk,'Cambria')
    c.strokeStyle=chalk;c.lineWidth=5;c.lineJoin='round'
    c.beginPath();c.moveTo(916,96);c.lineTo(916,396);c.lineTo(1316,396);c.closePath()
    c.moveTo(916,363);c.lineTo(949,363);c.lineTo(949,396);c.stroke()
    for(const [s,x,y] of [['A',868,85],['B',862,408],['C',1340,400],['3',842,242],['4',1100,442],['?',1141,196]])
      text(s,x,y,43,gold,'Cambria')
  })
  const schedule=lettering(402,532,'#f8f2e4',(c,text)=>{
    text('课 程 表',114,48,34,'#91412e')
    const list=['语数英物化','英物数语体','数英生化语','物语体数英','化生语英数','体数物美生','英史地物音']
    for(let j=0;j<8;j++)for(let k=0;k<5;k++){
      const x=24+k*71,y=86+j*51
      if(!j){c.fillStyle='#507878';c.fillRect(x,y,71,51)}
      c.strokeStyle='#99a194';c.strokeRect(x,y,71,51)
      text(j?list[j-1][k]:'一二三四五'[k],x+21,y+28,24,j?'#304b49':'#ffffff')
    }
  })
  const national=new T.MeshStandardMaterial({map:flagMap()})
  const leaf=0x487344
  function pot(x,z,r=.241){
    cylinder(x,.218,z,r*.78,.435,0x98604a,r)
    cylinder(x,.421,z,r+.026,.066,0xb77757)
    cylinder(x,.454,z,r*.935,.018,0x463732)
    for(let i=0;i<8;i++){
      const a=i*2.4,y=.71+random()*.48,u=Math.cos(a)*r,v=Math.sin(a)*r
      rod([x,.405,z],[x+u,y,z+v],.009,leaf)
      const blade=ball(x+u,y,z+v,.1,i%2?0x466b3a:0x647e3d,8)
      blade.scale.set(1,2.44,.4);blade.rotation.set(-.57,a,-.68)
    }
    shade(x,z,r*5,r*5)
    block(x,z,r*2,r*2)
  }

  function classroomFront(x,title){
    wall(x,11.204,5.36,.164,1.403)
    box(x,3.064,11.204,5.36,.83,.164,walls)
    box(x,2.026,11.204,.171,1.246,.164,walls)
    box(x,1.404,11.204,5.36,.043,.286,m.trim)
    function leaf(){
      box(0,.713,0,1.353,1.426,.076,m.wood)
      box(0,2.27,0,1.353,.216,.076,m.wood)
      for(const a of [-1,1]){
        box(a*.556,1.794,0,.241,.736,.076,m.wood)
        box(a*.427,1.794,0,.031,.751,.087,metal)
        box(0,1.794+a*.355,0,.851,.036,.092,metal)
      }
      plane(0,1.794,0,.85,.721,glass)
      box(.518,1.015,0,.078,.162,.104,m.steel)
      box(.47,1.035,.073,.164,.041,.041,m.steel)
    }
    for(const d of [-1,1]){
      const u=x+d*3.464
      box(x+d*2.548,2.026,11.204,.264,1.246,.164,walls)
      wall(x+d*4.536,11.204,.518,.164)
      box(u,3.029,11.204,1.606,.898,.164,walls)
      box(u,2.469,11.204,1.638,.176,.196,m.wood)
      for(const t of [-1,1])box(u+.755*t,1.205,11.204,.077,2.41,.239,m.wood)
      const hinge=u+d*.741
      if(x<0&&d<0){
        group(u+1.41,0,11.369,0,leaf)
        block(u+1.41,11.39,1.365,.128)
      }else{
        group(hinge,0,11.954,-PI/2,leaf)
        block(hinge,11.954,.117,1.381)
      }
      const xx=x+d*1.249
      plane(xx,2.026,11.204,2.331,1.217,glass)
      for(const a of [-1,1]){
        box(xx+a*1.151,2.026,11.204,.067,1.245,.197,metal)
        box(xx+a*.38,2.026,11.204,.052,1.214,.106,m.trim)
        box(xx,2.026+a*.589,11.204,2.339,.059,.201,metal)
      }
      box(xx,2.281,11.204,2.299,.044,.113,m.trim)
    }
    placard(x+3.464,11.088,PI,title,teal,2.829)
    plane(x-1.48,.742,11.092,.607,.787,schedule,[0,PI,0])
    for(const k of [-1,0,1]){
      const u=x+k*3.2
      box(u,.471,20.054,3.2,.942,.143,walls)
      box(u,3.276,20.054,3.2,.416,.143,walls)
      for(const d of [-1,1])box(u+d*1.333,2.006,20.054,.536,2.135,.143,walls)
      box(u,.919,19.994,2.254,.057,.258,m.trim)
      box(u,.434,19.864,1.641,.578,.14,0xc7c3b7)
      for(let i=0;i<17;i++)box(u+(i-8)*.092,.429,19.775,.052,.552,.046,m.trim)
    }
    for(const u of [-3.88,-1.725,1.68,3.891]){
      const g=new T.PlaneGeometry(.831,2.516,22,5)
      const p=g.attributes.position
      for(let i=0;i<p.count;i++){
        const t=p.getX(i)
        p.setX(i,t*(.9-.157*p.getY(i)))
        p.setZ(i,.075*Math.sin(t*37)+.022*Math.cos(t*14+p.getY(i)*2))
      }
      g.computeVertexNormals()
      b.put(g,drape,x+u,1.966,19.721,[0,PI,0])
    }
    rod([x-4.571,3.264,19.704],[x+4.571,3.264,19.704],.027,m.steel)
    block(x,19.969,9.43,.377)
    for(const u of [-2.889,0,2.889])for(const v of [-2.17,2.17])strip(x+u,15.731+v,PI/2)
  }
  const drape=m.plaster.clone()
  drape.color.setHex(0x92b5bb);drape.side=T.DoubleSide
  function blackboard(){
    group(4.945,0,15.732,PI/2,()=>{
      box(0,1.872,0,5.325,1.751,.106,metal)
      plane(0,1.873,.064,5.233,1.665,boards)
      box(0,.996,.085,5.37,.054,.184,m.steel)
      box(.979,1.072,.116,.189,.081,.079,0xd6a55c)
      for(let i=0;i<4;i++)rod([-.57+.123*i,1.034,.108],[-.493+.123*i,1.034,.116],.011,i%2?m.trim:0xf4d593)
      plane(0,3.092,.035,.866,.577,national)
      for(const d of [-1,1]){
        sign(d<0?'勤 学 善 思':'笃 行 致 远',d*1.672,3.084,.057,1.984,.368,'#913427','','STKaiti')
        box(d*2.238,3.159,.516,1.675,.079,.171,metal)
        box(d*2.238,3.111,.516,1.587,.035,.133,lamp)
        rod([d*2.238,3.124,.516],[d*2.238,3.475,.516],.016,metal)
      }
      plane(3.486,1.819,.051,.882,1.168,schedule)
      desk(0,.814,1.634,.634)
      box(0,.416,1.095,1.52,.706,.048,m.wood)
      book(.309,.798,.701,.221,0x974932)
      book(.31,.827,.713,.208,0x337179)
    })
    block(5.76,15.731,.655,1.673)
    group(14.235,0,15.714,-PI/2,()=>{
      box(0,1.825,0,5.544,1.737,.089,metal)
      box(0,1.825,.048,5.463,1.661,.031,ink)
      sign('班 级 园 地',0,2.285,.079,1.488,.342,'#ffebbd','','STKaiti')
      for(let i=-3;i<=3;i++){
        const u=i*.737
        box(u,1.578,.081,.575,.807,.016,i%3?m.trim:0xf4e4ba)
        for(let j=0;j<7;j++)box(u,1.716-j*.065,.092,.439,.013,.012,metal)
        box(u,1.86,.102,.293,.031,.011,0x994735)
        ball(u,1.952,.109,.018,m.red,8)
      }
    })
  }
  function homeroom(){
    classroomFront(9.6,(level+1)+'01  教室')
    blackboard()
    for(let i=0;i<6;i++)for(let col=0;col<6;col++){
      const x=7.565+i*.941,z=13.216+Math.floor(col/2)*2.123+col%2*.691
      const c=metal
      box(x,.763,z,.454,.046,.665,m.desk)
      box(x,.633,z,.402,.184,.622,0x809491)
      box(x+.204,.639,z,.019,.136,.552,0x384949)
      for(const d of [-1,1]){
        box(x,.292,z+d*.279,.045,.56,.051,c)
        box(x,.047,z+d*.279,.404,.049,.051,c)
        box(x+.478,.231,z+d*.173,.043,.428,.034,c)
        box(x+.483,.044,z+d*.173,.331,.043,.042,c)
        box(x+.626,.597,z+d*.173,.036,.448,.036,c)
      }
      box(x+.47,.447,z,.383,.036,.401,m.desk)
      box(x+.614,.773,z,.047,.167,.411,m.desk)
      shade(x+.224,z,1.58,1.035)
      if(random()<.76){
        const n=random()<.24?4:1
        for(let k=0;k<n;k++)book(x-.064,.789+k*.029,z+.141,.178,covers[Math.floor(random()*6)])
        if(random()<.54)rod([x-.119,.797,z-.128],[x+.024,.797,z-.196],.007,0x42484f)
      }
      if(level===1&&[2,3,7,11,14,19,28,31,34].includes(i*6+col))seated.push([x+.478,z,-PI/2,jinheHeight])
    }
    for(let i=0;i<3;i++)block(10.172,13.561+i*2.123,5.768,1.364)
  }
  function wall(x,z,w,d,h=roof){
    box(x,h/2,z,w,h,d,walls)
    box(x,.582,z,w+.012,1.164,d+.012,paint)
    box(x,1.164,z,w+.024,.031,d+.024,teal)
    box(x,.069,z,w+.028,.138,d+.028,edge)
    block(x,z,w,d)
  }
  function strip(x,z,yaw=0){
    group(x,roof-.084,z,yaw,()=>{
      box(0,0,0,1.274,.082,.217,metal)
      for(const d of [-1,1])cylinder(0,-.048,d*.054,.026,1.173,lamp,.026,8).rotation.z=PI/2
    })
  }
  function placard(x,z,yaw,name,color=teal,y=2.356){
    group(x,y,z,yaw,()=>{
      box(0,0,0,1.22,.377,.062,color)
      box(-.535,0,.034,.021,.272,.012,0xe2c690)
      sign(name,.032,0,.04,1.01,.235,'#fff6de')
    })
  }
  function landing(){
    const caption=['一层','二层','三层','四层'][level]
    wall(22.56,2.137,5.3,.19)
    wall(22.56,-2.137,5.3,.19)
    wall(25.296,0,.192,4.45)
    for(const d of [-1,1])wall(20.038,d*6.693,.198,9.13)
    if(!level)wall(20.038,-1.03,.198,2.06)
    if(level===3)wall(20.038,1.03,.198,2.06)
    if(level<3){
      group(25.17,0,0,-PI/2,()=>{
        box(0,3.455,0,2.59,1.37,.052,teal)
        sign('0'+(level+1)+'     /     0'+(level+2),0,3.664,.04,2.178,.666,'#fff9dc')
        sign('东 楼 梯     ·     请 靠 右 行',0,3.128,.041,2.01,.21)
      })
      group(0,jinheHeight/2,0,0,()=>strip(24.12,0,PI/2))
    }
    placard(19.909,2.911,-PI/2,caption+' · 东梯')
    box(20.048,2.922,0,.21,1.082,4.104,walls)
    if(level<3)placard(19.92,.994,-PI/2,'上楼  ↗')
    if(level)placard(19.92,-1.019,-PI/2,'↙  下楼')
    wall(-20.04,0,.182,22.5)
    for(const side of [-1,1]){
      wall(side*17.243,11.21,5.727,.166)
      for(let i=-1;i<=1;i++){
        strip(side*18.137,i*6,PI/2)
        box(side*18.117,roof-.113,i*5.53,3.841,.239,.283,walls)
      }
      for(let i=-2;i<=2;i++)strip(i*7.84,side*9.718)
    }
    wall(0,-11.21,40,.195)
    for(let k=-2;k<=2;k++){
      const x=k*7.62
      box(x,1.236,-11.073,1.194,2.474,.105,m.wood)
      box(x,1.185,-11.002,1.061,2.365,.061,0x996342)
      box(x,1.836,-10.967,.642,.729,.021,m.wallGlass)
      box(x+.378,1.006,-10.921,.17,.035,.082,m.steel)
      placard(x+1.037,-11.061,0,(level+1)+'0'+(k+4),teal,1.374)
      for(const u of [x-2.21,x+2.21]){
        box(u,2.029,-11.079,2.198,1.08,.085,metal)
        box(u,2.029,-11.029,2.126,1.012,.019,m.panes[(level+k+2)%4])
        box(u,2.029,-11.012,.058,1.055,.042,m.trim)
      }
    }
    for(const d of [-1,1]){
      for(const i of [-2,-1,0,1,2])if(level||i||d<0)block(i*7.86,d*8.364,.47,.47)
      for(const z of [-5.53,0,5.53])block(d*16.51,z,.45,.41)
      pot(d*18.933,-9.75)
      if(!level)pot(d*5.274,8.967)
    }
    if(level){
      for(const s of [-1,1]){
        box(0,.006,s*8.587,32.49,.011,.102,teal)
        box(0,-.177,s*7.97,32.37,.211,.091,teal)
        box(s*16.153,-.177,0,.12,.211,16.029,teal)
      }
    }
    group(-19.893,0,0,PI/2,()=>{
      box(0,1.882,0,7.57,1.87,.073,teal)
      sign('金 河 中 学',0,2.079,.048,4.788,.683,'#f8e9bd','','STXingkai')
      sign('J I N H E    M I D D L E    S C H O O L',0,1.448,.05,4.263,.247,'#e0ebde')
    })
  }
  function lobby(){
    for(const d of [-1,1]){
      wall(d*4.8,15.743,.18,9.173)
      wall(d*14.4,15.743,.18,9.173)
      box(d*4.55,1.757,20.33,.501,3.514,1.087,walls)
    }
    for(const z of [12.72,17.04])strip(0,z)
    if(!level){
      group(-4.654,0,15.2,PI/2,()=>{
        box(0,1.68,0,2.728,1.891,.095,teal)
        sign('金河中学　楼层索引',0,2.341,.064,2.196,.278,'#ffefbd')
        for(const [i,t] of ['计算机教室','生物教室','书法教室','阅览室'].entries()){
          const y=1.997-i*.318
          box(0,y-.144,.049,2.295,.008,.009,m.trim)
          sign('0'+(4-i)+' F',-.914,y,.063,.444,.184,'#f9deac')
          sign(t,-.102,y,.064,1.059,.184,'#ffffff')
          sign('教室  →',.839,y,.064,.586,.168,'#e6f2eb')
        }
      })
      for(const d of [-1,1])pot(d*3.785,12.43)
    }else{
      for(const d of [-1,1]){
        box(d*3.881,.462,15.72,.679,.079,2.741,m.desk,.015)
        for(const z of [14.602,16.838])box(d*3.881,.217,z,.559,.432,.097,metal)
        shade(d*3.881,15.72,1.542,4.132)
        block(d*3.881,15.72,.717,2.83)
        pot(d*3.76,19.129)
      }
    }
    group(4.65,1.72,15.2,-PI/2,()=>{
      box(0,0,0,3.74,1.352,.086,m.wood)
      box(0,0,.05,3.674,1.286,.027,m.cream)
      sign(['静 以 修 身','学 而 不 厌','知 行 合 一','志 存 高 远'][level],0,0,.078,2.903,.679,'#263d3a','','STKaiti')
    })
  }
  const screen=lettering(576,330,'#163049',(c,text)=>{
    c.fillStyle='#294863';c.fillRect(0,0,576,46)
    text('绘图练习     ·     square.py',21,23,22,'#d2ebe7')
    text('for i in range(4):',22,93,26,'#efba84','Consolas')
    text('forward(60)',69,141,26,'#e6efc2','Consolas')
    text('right(90)',69,189,26,'#bce7ea','Consolas')
    c.lineWidth=5;c.strokeStyle='#93d3aa';c.strokeRect(351,96,151,151)
  })
  screen.emissive.set(0x8499ac);screen.emissiveMap=screen.map
  function monitor(x,z){
    box(x,.809,z,.238,.031,.174,m.black)
    box(x,.993,z-.043,.068,.394,.061,m.black)
    box(x,1.172,z,.584,.357,.052,m.black)
    plane(x,1.178,z+.029,.548,.317,screen)
    box(x,1.007,z+.03,.025,.005,.005,lamp)
    box(x,.818,z+.297,.397,.043,.131,0x393d42)
    for(let i=-1;i<2;i++)box(x,.842,z+.299+i*.034,.373,.006,.019,edge)
    ball(x+.289,.818,z+.29,.041,m.black,8).scale.set(.85,.59,1.31)
  }
  function microscope(x,z){
    box(x,.835,z,.219,.072,.278,m.cream,.016)
    rod([x,.876,z-.09],[x,1.223,z-.128],.041,m.steel)
    rod([x,1.199,z-.121],[x,1.287,z+.044],.048,m.cream)
    rod([x,1.279,z+.015],[x,1.381,z+.101],.033,m.black)
    cylinder(x,1.214,z+.048,.032,.108,m.steel,.041,10)
    box(x,1.046,z+.034,.181,.027,.152,m.black)
    box(x,1.066,z+.035,.081,.011,.042,0xc9e0d4)
    cylinder(x,1.007,z-.097,.043,.143,m.black,.043,10).rotation.z=PI/2
    cylinder(x,.884,z+.039,.036,.028,lamp)
  }
  function inkstone(x,z){
    box(x,.802,z,.514,.011,.502,m.cream)
    for(let i=-1;i<=1;i++)for(const yaw of [0,PI/2])
      box(x+(yaw?.163*i:0),.81,z+(yaw?0:.163*i),.491,.002,.003,0xbb7875).rotation.y=yaw
    cylinder(x+.368,.834,z,.081,.069,m.black,.086,14)
    rod([x-.393,.818,z-.218],[x-.359,.819,z+.194],.011,m.wood)
    rod([x-.359,.819,z+.194],[x-.354,.819,z+.268],.018,m.black,.001)
  }
  function bookcase(x,z){
    box(x,1.116,z,2.493,2.232,.311,m.wood)
    for(let j=0;j<6;j++){
      const y=.108+j*.347
      box(x,y,z+.124,2.438,.041,.398,m.desk)
      for(let k=-15;k<=15;k++){
        const h=.219+random()*.082
        box(x+k*.075,y+.021+h/2,z+.214,.069,h,.177,covers[Math.floor(random()*6)])
        box(x+k*.075,y+.079,z+.304,.058,.043,.006,m.cream)
      }
    }
  }
  function westClass(){
    classroomFront(-9.6,westRooms[level])
    const prop=[null,inkstone,microscope,monitor][level]
    group(-14.251,0,15.72,PI/2,()=>{
      if(!level){
        for(const x of [-2.72,0,2.72])bookcase(x,.154)
      }else if(level===1){
        for(const [i,c] of [...'永字八法'].entries()){
          const u=(i-1.5)*1.285
          box(u,1.914,.042,1.041,2.16,.012,m.cream)
          sign(c,u,2.053,.054,.857,.985,'#201f1c','','STKaiti')
          for(const d of [-1,1])rod([u-.571,1.915+1.071*d,.053],[u+.571,1.915+1.071*d,.053],.024,m.wood)
          box(u+.345,1.103,.061,.087,.144,.009,m.red)
        }
      }else{
        box(0,1.936,.019,4.174,1.685,.11,metal)
        if(level===3)plane(0,1.934,.082,3.009,1.642,screen)
        else{
          box(0,1.933,.086,4.092,1.592,.023,ink)
          sign('显微镜的使用',0,2.251,.102,2.374,.397,'#fff9e0','','STKaiti')
          sign('取镜   ·   对光   ·   观察   ·   整理',0,1.708,.103,3.427,.219,'#f5dfa8')
        }
      }
      if(level){
        desk(0,1.637,2.242,.835)
        prop(0,1.588)
      }
    })
    block(-13.973,15.72,.576,8.525)
    if(level)block(-12.614,15.72,.861,2.279)
    if(level===2)for(const d of [-1,1]){
      const x=-13.597,z=15.72+d*2.985
      box(x,1.11,z,.704,2.22,1.615,m.wood)
      for(let j=0;j<3;j++){
        const y=.54+j*.519
        box(x+.381,y,z,.284,.036,1.602,m.desk)
        for(let k=-2;k<=2;k++){
          const u=z+.284*k
          cylinder(x+.39,y+.212,u,.094,.384,glass,.097,12)
          cylinder(x+.39,y+.41,u,.102,.038,teal,.102,12)
          ball(x+.39,y+.181,u,.063,covers[k+2],8).scale.set(1,1.81,1)
          box(x+.494,y+.075,u,.009,.076,.152,m.cream)
        }
      }
      block(x+.189,z,1.051,1.71)
    }
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){
      const x=-10.831+1.993*i,z=13.332+2.39*j
      group(x,0,z,PI/2,()=>{
        desk(0,0,1.717,.769)
        for(const d of [-1,1]){
          chair(d*.418,.708,0)
          if(!level){
            book(d*.418,.801,-.051,.218,covers[(j+i+2*d+2)%6])
            book(d*.418,.831,-.051,.193,covers[j])
          }else if(level===2)microscope(d*.418,-.057)
          else if(level===3)monitor(d*.418,-.099)
        }
        if(level===1)inkstone(0,0)
      })
      block(x+.268,z,1.343,1.74)
    }
  }
  for(;level<4;level++)group(0,level*jinheHeight,0,0,()=>{
    landing()
    lobby()
    homeroom()
    westClass()
  })
  for(const d of [-1,1]){
    box(0,.008,d*7.253,30.66,.014,.132,teal)
    box(d*15.25,.008,0,.146,.014,14.454,teal)
    for(let j=-1;j<=1;j++){
      if(d>0&&j===0)continue
      const x=j*7.86,z=d*7.034
      box(x,.459,z,3.298,.092,.61,m.desk,.028)
      for(const t of [-1,1])box(x+t*1.265,.207,z,.189,.413,.466,m.granite)
      shade(x,z,5.106,1.599)
      floors[0].push([x-1.669,z-.32,x+1.669,z+.32])
    }
  }
  for(const [r,w] of [[2.916,.083],[3.159,.034],[3.413,.154]])
    b.put(new T.RingGeometry(r,r+w,96),teal,0,.018,0,[-PI/2,0,0],false)
  const mark=sign('金 河',0,.017,0,4.253,1.908,'#49675e','','STXingkai')
  mark.rotation.x=-PI/2
  return floors
}
