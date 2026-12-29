import * as T from 'three'
import {jinheHeight,westRooms,rooms} from './campus.js'
import {classroomSet} from './annex.js'
import {seeded,drawn,workshop} from './model.js'
import {flagMap} from './plaza.js'
import {microscope} from './labs.js'
import {lessonScreen} from './classes.js'

const {PI}=Math
const teal=0x507878,ink=0x264641,metal=0x738181,edge=0x636763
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
  const walls=m.plaster,paint=m.plaster.clone(),tiles=m.tile.clone()
  tiles.color.setHex(0xb3c6d0)
  paint.color.setHex(0xd7bfa0)
  const door=0xe1d4bf,frame=0x594b43
  const boards=lettering(1920,506,'#222530',(c,text)=>{
    for(let i=0;i<3200;i++){
      c.fillStyle=random()<.5?'#14342d14':'#d6e5d812'
      c.fillRect(random()*1920,random()*506,random()*26,random()*1.9)
    }
    const chalk='#f3f2dc',gold='#ffe495'
    text('例题　直角三角形',46,84,44,chalk,'KaiTi')
    text('已知 AB = 3，BC = 4',45,184,39,chalk,'KaiTi')
    text('∠B = 90°，求斜边 AC。',45,264,38,gold,'KaiTi')
    text('AC²  =  AB²  +  BC²',44,400,46,chalk,'Cambria')
    c.translate(586,0)
    c.strokeStyle=chalk;c.lineWidth=5;c.lineJoin='round'
    c.beginPath();c.moveTo(916,141);c.lineTo(916,396);c.lineTo(1256,396);c.closePath()
    c.moveTo(916,363);c.lineTo(949,363);c.lineTo(949,396);c.stroke()
    for(const [s,x,y] of [['A',877,111],['B',872,410],['C',1273,400],['3',854,242],['4',1080,442],['?',1103,223]])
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
    box(x,-.002,15.612,9.41,.016,8.718,tiles)
    wall(x,11.204,5.36,.164,1.403)
    box(x,3.064,11.204,5.36,.83,.164,walls)
    box(x,2.026,11.204,.171,1.246,.164,walls)
    box(x,1.404,11.204,5.36,.043,.286,m.trim)
    function leaf(){
      box(0,.668,0,1.353,1.336,.076,door)
      box(0,2.27,0,1.353,.216,.076,door)
      for(const a of [-1,1]){
        box(a*.51,1.749,0,.335,.826,.076,door)
        box(a*.34,1.749,0,.031,.834,.087,metal)
        box(0,1.749+a*.404,0,.684,.036,.092,metal)
        box(.47,1.035,a*.073,.164,.041,.041,m.steel)
      }
      plane(0,1.749,0,.68,.814,glass)
      box(.518,1.015,0,.078,.162,.104,m.steel)
      box(0,.103,0,1.339,.18,.084,m.steel)
    }
    for(const d of [-1,1]){
      const u=x+d*3.464
      box(x+d*2.548,2.026,11.204,.264,1.246,.164,walls)
      wall(x+d*4.536,11.204,.518,.164)
      box(u,3.029,11.204,1.606,.898,.164,walls)
      box(u,2.469,11.204,1.638,.176,.196,frame)
      for(const t of [-1,1])box(u+.755*t,1.205,11.204,.077,2.41,.239,frame)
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
    for(const u of [-4.15,-2.25,-.95,.95,2.25,4.15])b.part('WindowDrape',x+u,.884,19.707,PI)
    rod([x-4.571,3.264,19.704],[x+4.571,3.264,19.704],.027,m.steel)
    block(x,19.969,9.43,.377)
    for(const u of [-2.889,0,2.889])for(const v of [-2.17,2.17])strip(x+u,15.731+v,PI/2,.395)
  }
  function blackboard(){
    group(4.945,0,15.732,PI/2,()=>{
      box(0,1.872,0,6.434,1.751,.106,metal)
      plane(0,1.873,.064,6.362,1.665,boards)
      lessonScreen(b,0,1.877,.103,2.817,true)
      box(0,.996,.085,6.48,.054,.221,m.steel)
      box(.979,1.072,.139,.189,.081,.079,0xd6a55c)
      for(let i=0;i<4;i++)rod([-.57+.123*i,1.034,.108],[-.493+.123*i,1.034,.116],.011,i%2?m.trim:0xf4d593)
      box(0,3.087,.004,5.86,.614,.044,m.facade)
      plane(0,3.092,.042,.933,.622,national)
      for(const d of [-1,1]){
        sign(d<0?'厚德笃志':'博学敏思',d*1.673,3.084,.057,2.157,.532,'#99271e','','STKaiti')
        strip(d*2.241,.682,0,.411)
      }
      plane(3.8,1.819,.051,.752,1.056,schedule)
      box(0,.48,.814,1.592,.922,.641,0x9fa9af,.018)
      box(0,.979,.814,1.701,.084,.727,0xbfc6c9,.014)
      for(const d of [-1,1]){
        box(d*.387,.398,1.145,.756,.685,.037,0xb7bfc4)
        box(d*.387,.837,1.145,.756,.162,.037,0xb7bfc4)
        box(d*.387,.822,1.176,.171,.029,.034,m.steel)
        for(const s of [-1,1])box(-1.162+d*.178,.296,.805+s*.154,.035,.58,.035,0x50715b)
      }
      box(-1.162,.54,.805,.415,.141,.38,0x50715b)
      box(-1.162,.639,.805,.446,.061,.417,m.desk,.016)
      book(.309,1.021,.701,.221,0x974932)
      book(.31,1.048,.713,.208,0x337179)
      b.part('PenCup',-.533,1.021,.871,-.21)
      shade(0,.816,2.898,1.627)
    })
    block(5.76,15.731,.727,1.701)
    block(5.75,16.894,.417,.446)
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
    const furniture=workshop(new T.Group(),m)
    for(let i=0;i<6;i++)for(let col=0;col<6;col++){
      const x=7.565+i*.941,z=13.216+Math.floor(col/2)*2.123+col%2*.691
      furniture.part('Desk',x,0,z,PI/2)
      furniture.part('Chair',x+.47,0,z,PI/2)
      shade(x+.224,z,1.58,1.035)
      const n=1+Math.floor(random()*6)
      for(let k=0;k<n;k++)book(x-.06,.792+k*.027,z+.134,.181,covers[Math.floor(random()*6)])
      if((i+col+level)%3===0)furniture.part('Thermos',x-.102,.792,z-.191,-PI/2)
      else if(random()<.7)rod([x-.119,.799,z-.128],[x+.024,.799,z-.196],.007,0x42484f)
      if((i*5+col+level)%4===0){
        box(x+.709,.511,z,.172,.364,.287,col%2?m.denim:m.canvas,.037)
        box(x+.798,.471,z,.061,.193,.244,m.canvas,.019)
        for(const d of [-1,1])rod([x+.702,.693,z+d*.106],[x+.63,.871,z+d*.099],.014,m.black)
      }
      if(level===1&&[2,3,7,11,14,19,28,31,34].includes(i*6+col))seated.push([x+.478,z,-PI/2,jinheHeight])
    }
    furniture.bake()
    furniture.root.position.y=level*jinheHeight
    furniture.root.name='Homeroom'+level
    b.root.add(furniture.root)
    for(let i=0;i<3;i++)block(10.172,13.561+i*2.123,5.768,1.364)
  }
  function wall(x,z,w,d,h=roof){
    box(x,h/2,z,w,h,d,walls)
    box(x,.582,z,w+.012,1.164,d+.012,paint)
    box(x,1.164,z,w+.024,.031,d+.024,frame)
    box(x,.069,z,w+.028,.138,d+.028,edge)
    block(x,z,w,d)
  }
  function strip(x,z,yaw=0,drop=.084){
    group(x,roof-drop,z,yaw,()=>{
      for(const d of [-1,1])box(d*.464,drop/2,0,.012,drop,.012,metal)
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
  function partition(a,end,at,vertical,doors=[]){
    const segment=(lo,hi)=>{
      if(hi<=lo)return
      const mid=(lo+hi)/2
      if(vertical)wall(at,mid,.18,hi-lo)
      else wall(mid,at,hi-lo,.18)
    }
    for(const u of doors){
      segment(a,u-.839)
      group(vertical?at:u,0,vertical?u:at,vertical?PI/2:0,()=>{
        box(0,(roof+2.48)/2,0,1.678,roof-2.48,.18,walls)
        box(0,2.452,0,1.718,.093,.221,frame)
        for(const s of [-1,1])box(s*.807,1.216,0,.085,2.432,.217,frame)
      })
      a=u+.839
    }
    segment(a,end)
  }
  function wings(){
    function lining(n,span,pier=.34){
      const w=n*span
      box(0,.462,0,w,.924,.032,paint)
      box(0,.902,0,w,.056,.14,frame)
      box(0,3.273,0,w,.402,.032,walls)
      for(let i=0;i<=n;i++){
        const edge=i===0?1:i===n?-1:0
        box((i-n/2+edge*pier/4)*span,2,0,span*pier/(edge?2:1),2.15,.032,walls)
      }
    }
    group(0,0,-20.1,0,()=>lining(21,3.2))
    for(const s of [-1,1]){
      group(s*24,0,20.1,0,()=>lining(6,3.2))
      if(s<0)group(-33.293,0,0,PI/2,()=>lining(9,2.4))
      else if(level)group(33.293,0,0,PI/2,()=>lining(5,4.32,1-3.096/4.32))
      else for(const t of [-1,1])box(33.272,roof/2,t*8.15,.048,roof,5.3,walls)
      for(const t of [-1,1])box(s*33.293,roof/2,t*15.455,.046,roof,9.31,walls)
    }
    const north=[-2,-1,0,1,2].map(k=>k*7.62)
    partition(-33.31,33.31,-11.21,false,[-21.235,...north,21.235])
    for(const x of [-11.43,-3.81,3.81,11.43])wall(x,-15.66,.18,8.9)
    for(const s of [-1,1]){
      for(const d of [-1,1]){
        wall(s*20.04,d*15.66,.18,8.9)
        strip(s*21.235,6*d,PI/2)
      }
      const gates=[17.28*s,21.235*s].sort((a,b)=>a-b)
      partition(s<0?-33.31:14.4,s<0?-14.4:33.31,11.21,false,gates)
      if(s<0){
        for(const x of [-20.04,-22.43])partition(-11.21,11.21,x,true,[-7.57,7.57])
        wall(-27.87,0,10.88,.18)
      }else{
        for(const x of [20.04,22.43]){
          partition(-11.21,-2.137,x,true,[-7.57])
          partition(2.137,11.21,x,true,[7.57])
        }
        partition(25.296,33.31,-2.137,false,[26.66])
        partition(25.296,33.31,2.137,false,level?[]:[26.66])
      }
    }
    for(const u of rooms.jinhe.units){
      if(u.level!==level)continue
      const {x,z,w,d,kind,code,entry:[a,c,dx,dz]}=u
      const yaw=Math.atan2(-dx,-dz)
      if(Math.abs(a)>16)placard(a+1.42*dz,c-1.42*dx,yaw,code+' · '+kind,teal,1.748)
      if(kind==='东门厅'){
        strip(x,z)
        placard(25.407,0,PI/2,'金 河 中 学',scarlet,1.83)
        for(const t of [-1,1])group(30.18,1.627,t*2.006,t<0?0:PI,()=>{
          box(0,0,0,3.68,1.544,.072,teal)
          sign(t<0?'校园风貌':'社团活动',0,.52,.044,1.299,.231,'#f9f7df')
          for(const j of [-1,0,1]){
            box(j*1.16,-.104,.047,1.065,.953,.018,m.cream)
            for(let k=0;k<8;k++)box(j*1.16,-.427+.09*k,.064,.833,.021,.009,metal)
          }
        })
        continue
      }
      if(kind==='资料室'){
        for(const t of [-1,1]){
          box(31.162,1.066,t*1.666,3.92,2.133,.53,m.wood)
          for(let j=0;j<5;j++)box(31.162,.285+j*.388,t*1.382,3.814,.302,.079,j%2?teal:m.cream)
          block(31.162,t*1.666,3.92,.58)
        }
        strip(x,z)
        continue
      }
      const side=dx!==0,turn=side?Math.sign(z):-(Math.sign(x)||1)
      const angle=side?(turn>0?PI:0):turn*PI/2
      const stop=side?(a,c,r,t)=>block(x-turn*a,z-turn*c,r,t):(a,c,r,t)=>block(x+turn*c,z-turn*a,t,r)
      group(x,0,z,angle,()=>{
        classroomSet(b,kind,stop,(side?w:d)-.18,(side?d:w)-.18,code,boards)
        for(const s of [-1,1])for(const t of [-1,1])strip(s*1.956,t*(side?d:w)*.247)
      })
    }
  }
  function landing(){
    const caption=['一层','二层','三层','四层'][level]
    wall(22.56,2.137,5.3,.19)
    wall(22.56,-2.137,5.3,.19)
    wall(25.296,0,.192,4.45)
    wings()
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
    for(const side of [-1,1]){
      for(let i=-1;i<=1;i++){
        strip(side*18.137,i*6,PI/2)
        box(side*18.117,roof-.113,i*5.53,3.841,.239,.283,walls)
      }
      for(let i=-2;i<=2;i++)strip(i*7.84,side*9.718)
    }
    for(let k=-2;k<=2;k++){
      const x=k*7.62
      placard(x,-11.061,0,(level+1)+'0'+(k+4),teal,2.765)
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
      for(const x of [-12.141,-4.114,4.114,12.141]){
        box(x,1.857,-11.031,.918,1.131,.041,m.wood)
        box(x,1.857,-11.004,.868,1.094,.022,m.cream)
        sign(['勤','思','问','行'][Math.round((x+12)/8)],x,1.879,-10.984,.684,.726,'#2e4a46','','STKaiti')
        box(x+.32,1.427,-10.974,.063,.097,.019,m.red)
      }
      for(const s of [-1,1]){
        box(0,.006,s*8.587,32.49,.011,.102,frame)
        box(0,-.305,s*7.989,32.37,.606,.153,m.facade)
        box(s*16.159,-.305,0,.181,.606,16.029,m.facade)
      }
    }
    for(const d of [-1,1]){
      group(-19.893,0,d*3.346,PI/2,()=>{
        box(0,1.747,0,3.058,1.656,.073,teal)
        sign(['阅 览 室','书 法 教 室','生 物 教 室','计算机教室'][level],0,1.936,.048,2.378,.464,'#f8e9bd')
        sign('←　南侧回廊　'+caption,0,1.441,.05,2.11,.251,'#e0ebde')
      })
      for(const a of [-1,1])placard(a*19.906,d*7.57,-a*PI/2,a<0?'西廊':'东廊',teal,2.765)
    }
  }
  function lobby(){
    for(const d of [-1,1]){
      wall(d*4.8,15.743,.18,9.173)
      wall(d*14.4,15.743,.18,9.173)
      box(d*4.55,1.757,20.33,.501,3.514,1.087,walls)
    }
    if(!level){
      // The south entrance looks through a narrow tiled passage into the atrium.
      const lining=m.tile.clone()
      lining.color.setHex(0xded4bf)
      lining.userData.tile=1.74
      box(0,3.177,15.625,3.73,.566,9.05,lining)
      box(0,.004,15.625,3.37,.008,9.05,tiles)
      for(const d of [-1,1]){
        box(d*1.775,1.45,15.625,.178,2.9,9.05,lining)
        box(d*1.775,.073,15.625,.224,.146,9.05,edge)
        block(d*1.775,15.625,.236,9.05)
        for(let i=0;i<4;i++){
          const z=12.38+2.08*i
          box(d*1.662,1.557,z,.06,1.259,1.519,m.trim)
          box(d*1.625,1.557,z,.024,1.218,1.478,i%2?0x8e1f27:0x1a3d77)
        }
        strip(d*3.23,15.55,PI/2)
      }
      for(let i=0;i<5;i++){
        const z=19.22-1.887*i
        cylinder(0,2.88,z,.202,.037,m.trim,.202,20)
        cylinder(0,2.855,z,.169,.018,lamp,.169,20)
      }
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
      for(const z of [12.72,17.04])strip(0,z)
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
    box(x-.241,.348,z,.142,.381,.331,0x454d52)
    box(x-.241,.458,z+.169,.121,.026,.02,m.black)
    box(x-.241,.155,z,.177,.017,.365,m.steel)
    for(const d of [-1,1])box(x-.241+d*.079,.342,z,.013,.394,.108,m.steel)
    rod([x-.241,.439,z-.163],[x-.23,.842,z-.27],.006,m.black)
    rod([x-.23,.842,z-.27],[x,1.041,z-.044],.006,m.black)
    rod([x+.289,.814,z+.233],[x+.218,.811,z+.047],.004,m.black)
  }
  const scope=(x,z)=>microscope(b,x,z)
  function inkstone(x,z){
    box(x,.802,z,.514,.011,.502,m.cream)
    for(let i=-1;i<=1;i++)for(const yaw of [0,PI/2])
      box(x+(yaw?.163*i:0),.81,z+(yaw?0:.163*i),.491,.002,.003,0xbb7875).rotation.y=yaw
    cylinder(x+.368,.834,z,.081,.069,m.black,.086,14)
    rod([x-.393,.818,z-.218],[x-.359,.819,z+.194],.011,m.wood)
    rod([x-.359,.819,z+.194],[x-.354,.819,z+.268],.018,m.black,.001)
    box(x,.816,z-.206,.416,.014,.034,m.bronze,.005)
    box(x+.389,.83,z+.261,.122,.048,.091,m.wood)
    box(x+.389,.856,z+.261,.108,.009,.077,m.red)
    cylinder(x+.384,.886,z-.239,.055,.175,teal,.06,14)
    for(let i=-1;i<=1;i++){
      const top=x+.384+i*.084
      rod([x+.384+.023*i,.948,z-.236],[top,1.186+.021*i,z-.208],.009,m.wood)
      rod([top,1.186+.021*i,z-.208],[top+i*.014,1.226+.021*i,z-.204],.015,m.black,.003)
    }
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
    const prop=[null,inkstone,scope,monitor][level]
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
      const x=-13.924,z=15.72+d*2.985
      box(x-.092,1.11,z,.514,2.22,1.615,m.wood)
      for(const side of [-1,1])box(x+.281,1.11,z+side*.777,.311,2.22,.053,m.wood)
      for(let j=0;j<3;j++){
        const y=.54+j*.519
        box(x+.29,y,z,.317,.036,1.602,m.desk)
        for(let k=-2;k<=2;k++){
          const u=z+.284*k
          cylinder(x+.295,y+.212,u,.094,.384,glass,.097,12)
          cylinder(x+.295,y+.41,u,.102,.038,teal,.102,12)
          ball(x+.295,y+.181,u,.063,covers[k+2],8).scale.set(1,1.81,1)
          box(x+.399,y+.075,u,.009,.076,.152,m.cream)
        }
      }
      block(x+.05,z,.804,1.615)
    }
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){
      const x=-10.831+1.993*i,z=13.64+2.265*j
      group(x,0,z,PI/2,()=>{
        desk(0,0,1.58,.769)
        for(const d of [-1,1]){
          chair(d*.418,.708,0)
          if(!level){
            book(d*.418,.801,-.051,.218,covers[(j+i+2*d+2)%6])
            book(d*.418,.831,-.051,.193,covers[j])
          }else if(level===2)scope(d*.418,-.057)
          else if(level===3)monitor(d*.418,-.099)
        }
        if(level===1){
          inkstone(0,0)
          if(i+j!==2)sign(['永','山','水','人'][i+j>3?0:i+j],0,.811,.024,.187,.188,'#37302a','','STKaiti').rotation.x=-PI/2
        }
      })
      block(x+.268,z,1.343,1.602)
    }
  }
  // Four cross-court markings share a continuous, walkable surface.
  const courts=new T.MeshStandardMaterial({roughness:.87,map:drawn(2048,1024,(c,w,h)=>{
    c.fillStyle='#2c5a46';c.fillRect(0,0,w,h)
    const rnd=seeded(2140)
    for(let k=0;k<72000;k++){
      c.fillStyle=k%2?'#dddacf24':'#17281021'
      c.fillRect(rnd()*w,rnd()*h,2,2)
    }
    c.translate(w/2,h/2)
    c.scale(w/32.4,h/16)
    c.lineWidth=.044;c.strokeStyle='#f1eee1'
    for(const x of [-10.56,-3.52,3.52,10.56]){
      c.strokeRect(x-3.05,-6.4,6.1,13.4)
      c.strokeRect(x-2.59,-6.4,5.18,13.4)
      for(const d of [-1,1]){
        c.beginPath()
        for(const a of [1.98,5.94]){
          c.moveTo(x-3.05,.3+a*d);c.lineTo(x+3.05,.3+a*d)
        }
        c.moveTo(x,.3+1.98*d);c.lineTo(x,.3+6.7*d);c.stroke()
      }
    }
  })})
  courts.name='Badminton'
  plane(0,.008,0,32.4,16,courts,[-PI/2,0,0])
  const scarlet=0x9b1b24
  for(const d of [-1,1]){
    const verse=d<0?'勤学以求知　拼搏以致远':'勇攀书山甘洒汗水　放飞心中梦想'
    const ribbon=lettering(96,1920,'#9b1520',(c,text)=>{
      for(let i=0;i<verse.length;i++)text(verse[i],9,121+i*1678/(verse.length-1),78,'#fff6e1','STKaiti')
    })
    for(const x of [-7.86,7.86])group(x,0,d*7.827,d>0?PI:0,()=>{
      box(0,7.33,0,.551,14.56,.024,scarlet)
      plane(0,7.33,.018,.541,14.527,ribbon)
      for(const y of [.06,14.62])box(0,y,-.086,.636,.042,.241,m.steel)
      block(x,d*7.827,.593,.148)
    })
  }
  // Keep the student exhibition on the north margin and the east stair accessible.
  const pages=lettering(848,416,'#fffaf0',(c,text)=>{
    for(let i=0;i<6;i++){
      const x=i*140+9
      text(['春','夏','秋','冬','山','河'][i]+'　记',x+29,40,24,'#69382c','STKaiti')
      for(let k=0;k<24;k++){
        c.fillStyle='#645c56'
        c.fillRect(x+6+(k%6?0:19),72+k*13,k%6===5?64:110-(k%6?0:19),3)
      }
      c.fillStyle='#ad3433';c.fillRect(x+98,378,14,14)
    }
  })
  for(const side of [-1,1])for(const end of [-1,1]){
    const x=7.86*side+1.84*end,z=-7.602
    group(x,0,z,0,()=>{
      for(const t of [-1,1]){
        box(t*1.492,1.061,0,.037,2.122,.054,m.steel)
        box(t*1.492,.031,0,.053,.048,.54,m.steel)
      }
      box(0,1.38,0,3.62,1.746,.089,scarlet)
      sign(side<0?'书 法 习 作':'校 园 诗 文',0,2.105,.052,1.556,.235,'#ffedb5')
      if(side<0)for(let i=0;i<4;i++){
        const u=(i-1.5)*.882
        box(u,1.279,.053,.833,1.326,.012,m.cream)
        sign((end<0?'学思知行':'真善美新')[i],u,1.329,.063,.72,.832,'#273837','','STKaiti')
        box(u+.29,.798,.062,.085,.105,.003,m.red)
      }
      else for(const k of [-1,1])plane(k*.884,1.271,.056,1.712,1.334,pages)
      shade(0,0,4.116,.97)
    })
    block(x,z,3.62,.192)
  }
  const slide=lettering(960,540,'#d6dff6',(c,text)=>{
    text('语文一周重点知识',290,246,46,'#22334e')
    c.fillStyle='#304675';c.fillRect(180,310,600,3)
  })
  slide.emissive.setHex(0x81889e);slide.emissiveMap=slide.map
  group(15.921,0,0,-PI/2,()=>{
    box(0,5.9,0,6.281,3.604,.192,m.black)
    plane(0,5.9,.104,6.045,3.386,slide)
    for(const d of [-1,1]){
      box(2.8*d,5.923,-.138,.098,3.517,.119,m.steel)
      box(2.8*d,7.326,-.199,.138,.121,.411,m.steel)
      box(2.8*d,4.403,-.199,.138,.121,.411,m.steel)
    }
    box(0,8.071,0,9.773,.936,.093,scarlet)
    sign('比状态　比干劲　比落实　比效力',0,8.071,.059,9.16,.746,'#ffead7')
    box(0,.478,0,10.555,.798,.096,scarlet)
    sign('有志者自有千方百计　无志者只感千难万难',0,.478,.053,10.191,.591,'#ffead7')
    for(const z of [-5,0,5])box(z,.459,-.085,.066,.918,.066,m.steel)
  })
  block(15.921,0,.22,10.555)
  for(;level<4;level++)group(0,level*jinheHeight,0,0,()=>{
    landing()
    lobby()
    homeroom()
    westClass()
  })
  return floors
}
