import * as T from 'three'
import {seeded,workshop,drawn} from './model.js'
import {teachingInterior} from './classroom.js'
import {flagMap} from './plaza.js'

export function constructRoom(scene,key,m){
  const root=new T.Group()
  scene.add(root)
  const b=workshop(root,m),solids=[],seated=[]
  const {box,cylinder,rod,ball,group,shade,sign,put}=b
  const rand=seeded(1846),pi=Math.PI,metal=0x69777a
  const tile=key==='dorm'?m.wood:m.tile
  function block(x,z,w,d){solids.push([x-w*.5,z-d*.5,x+w*.5,z+d*.5])}
  if(key==='school'){
    const animate=teachingInterior(b,block,board)
    b.bake()
    return {root,solids,animate,seated}
  }
  box(0,-.082,0,9.4,.16,10.6,tile)
  box(0,3.85,0,9.46,.18,10.7,m.plaster)
  for(const [x,z,yaw,w] of [[0,-5.19,0,9.4],[4.62,0,-pi/2,10.58],[0,5.19,pi,9.4]]){
    group(x,0,z,yaw,()=>{
      box(0,1.87,0,w,3.78,.17,m.plaster)
      box(0,.55,.093,w,1.1,.036,key==='dorm'?m.wood:0xa6bcb6)
      box(0,.074,.112,w,.148,.06,0x59534f)
      box(0,1.12,.105,w,.045,.05,m.masonry)
    })
  }
  box(-4.62,.51,0,.2,1.02,10.53,m.plaster)
  box(-4.62,3.46,0,.2,.67,10.53,m.plaster)
  box(-4.55,1.03,0,.37,.065,10.47,m.trim)
  for(let z of [-5,-2.5,0,2.5,5]){
    box(-4.62,2.1,z,.28,2.11,.22,m.plaster)
    if(z<5) {
      box(-4.54,2.1,z+1.25,.06,2.11,.058,m.steel)
      box(-4.54,2.58,z+1.24,.06,.062,2.44,m.steel)
      for(let j=0;j<9;j++){
        const curtain=box(-4.37+Math.sin(j*2)*.048,1.97,z+.041+j*.041,.085,2.4,.07,0x98b7b8)
        curtain.rotation.x=(j-4)*.029
      }
    }
  }
  rod([-4.31,3.26,-5],[-4.31,3.26,5],.031,m.steel)
  for(let z of [-2.83,.18,3.15])for(let x of [-2.36,0,2.36]){
    box(x,3.58,z,1.26,.076,.34,metal)
    for(let d of [-1,1]){
      cylinder(x+d*.48,3.7,z,.013,.19,metal)
      box(x,3.536,z+.078*d,1.14,.046,.094,m.light)
    }
  }
  for(let z of [-2.16,2.4]){
    const light=new T.PointLight(0xfff0d7,12,9)
    light.position.set(.14,2.96,z)
    root.add(light)
  }
  box(0,1.24,5.03,1.43,2.48,.17,m.wood)
  box(0,1.76,4.91,.98,.95,.13,m.window)
  ball(.52,1.05,4.86,.047,m.steel)
  sign('出 口',0,2.72,5.045,1.02,.34,'#fff','#246d55').rotation.y=pi
  function desk(x,z,w,d,h=.78){
    box(x,h,z,w,.061,d,m.desk,.019)
    box(x,h-.032,z,w-.022,.018,d-.01,0x805136,.007)
    for(const a of [-1,1])for(const c of [-1,1]){
      const side=x+(w*.5-.068)*a,end=z+(d*.5-.067)*c
      box(side,h*.5,end,.042,h,.042,metal)
      box(side,.029,end,.046,.058,.046,m.black)
    }
    box(x,h-.144,z,w-.109,.168,d-.105,0x7c8785)
    box(x,h-.139,z+d*.5-.051,w-.147,.119,.009,0x263637)
    if(h<.9)box(x,.22,z-d*.5+.066,w-.1,.042,.05,metal)
    shade(x,z,w+1,d+1)
    block(x,z,w,d)
  }
  function chair(x,z){
    box(x,.45,z,.407,.058,.373,m.desk,.019)
    for(const a of [-1,1]){
      box(x+.16*a,.225,z-.16,.032,.45,.032,metal)
      box(x+.16*a,.44,z+.16,.032,.88,.032,metal)
    }
    box(x,.79,z+.16,.41,.192,.05,m.desk,.016)
    for(const d of [-1,1])ball(x+d*.155,.815,z+.187,.009,metal,8)
    block(x,z,.44,.43)
  }
  function stationery(x,z,y=.84){
    for(let j=0,n=1+Math.floor(rand()*4);j<n;j++){
      box(x,y+.024*j,z,.176,.021,.249,m.trim)
      box(x,y+.011+.024*j,z,.18,.003,.25,[0x2c697a,0x71373a,0xb09558,0xa2b5c0][j])
      box(x,y+.013+.024*j,z-.046,.116,.002,.05,m.trim)
    }
    box(x+.26,y-.007,z,.27,.01,.224,m.trim).rotation.y=.04
    for(let j=0;j<7;j++)box(x+.26,y,z-.055+j*.021,.216,.001,.001,0x829796)
    rod([x+.15,y+.011,z-.035],[x+.27,y+.011,z+.056],.0054,0x203875)
    if(rand()<.2){
      cylinder(x+.49,y+.102,z-.12,.037,.233,0x507f8b)
      cylinder(x+.49,y+.23,z-.12,.038,.036,m.steel)
    }
  }
  function board(){
    const chalk=drawn(1024,320,(c,w,h)=>{
      c.fillStyle='#1f473f';c.fillRect(0,0,w,h)
      for(let i=0;i<1150;i++){
        const x=rand()*w,y=rand()*h
        c.strokeStyle=rand()<.5?'#d4ddd50a':'#113a300e'
        c.lineWidth=rand()*8
        c.beginPath();c.moveTo(x,y);c.lineTo(x+rand()*80,y+rand()*20);c.stroke()
      }
    })
    box(0,1.881,-5,4.96,1.58,.12,m.steel)
    box(0,1.88,-4.922,4.87,1.49,.02,new T.MeshStandardMaterial({map:chalk}))
    box(0,1.125,-4.88,5,.055,.19,m.steel)
    box(-1.28,1.182,-4.825,.164,.067,.083,0xb77c32)
    b.plane(0,3.065,-4.95,.957,.638,new T.MeshStandardMaterial({map:flagMap()}))
    for(const d of [-1,1]){
      const x=d*1.538
      box(x,3.034,-5,1.995,.484,.043,m.steel)
      sign(d<0?'厚 德 笃 志':'博 学 敏 思',x,3.035,-4.97,1.95,.445,'#a02316','#f3efe5','STKaiti')
    }
    sign('高一（6）班',0,2.116,-4.904,2.39,.39,'#fbf4d5','','STKaiti')
    sign('新学期　新起点',0,1.68,-4.904,2,.26,'#fff6bf','','STKaiti')
    sign('9 月',1.98,2.4,-4.904,.52,.175,'#fffdf4')
    sign('a² + b² = c²',-1.818,2.35,-4.904,.93,.16,'#f3f6e8')
    for(let [v,u] of [[[-2.13,1.56],[-2.13,2.09]],[[-2.13,2.09],[-1.47,1.56]],[[-1.47,1.56],[-2.13,1.56]]])rod([...v,-4.904],[...u,-4.904],.007,m.trim)
    box(-3.46,1.87,-5.034,1.06,1.31,.08,m.wood)
    box(-3.46,1.85,-4.98,.96,1.2,.036,m.trim)
    sign('值 日 表',-3.46,2.243,-4.953,.78,.194,'#872015')
    for(let j=0;j<6;j++)box(-3.46,2.063-j*.131,-4.956,.81,.008,.006,metal)
    for(let j=0;j<5;j++)sign('周'+'一二三四五'[j]+'　 第'+(j+1)+'组',-3.46,1.991-.131*j,-4.932,.65,.107,'#36464a')
    box(3.42,2.99,-4.964,1.39,.43,.31,m.trim,.052)
    box(3.42,2.866,-4.794,1.22,.083,.065,0x455459)
    box(3.42,2.868,-4.757,1.21,.025,.086,m.trim).rotation.x=-.36
    ball(3.894,3.008,-4.798,.016,0x3aa790)
    rod([4.07,3,-4.968],[4.54,3,-4.968],.028,m.trim)
    group(4.396,1.91,0,-pi/2,()=>{
      box(0,0,0,3.33,1.24,.075,m.steel)
      box(0,0,.044,3.25,1.18,.021,0x235d5a)
      sign('班 级 园 地',0,.413,.063,1.28,.237,'#fce7a8','','STKaiti')
      for(let j=0;j<5;j++){
        const x=(j-2)*.611
        box(x,-.133,.063,.514,.678,.01,j%2?0xf0e5c2:m.trim)
        box(x,.089,.074,.284,.053,.005,0x9c3c23)
        for(let k=0;k<9;k++)box(x,.007-.046*k,.074,.394,.008,.005,0x8c9892)
        ball(x,.181,.077,.019,m.red)
      }
    })
    desk(0,-3.48,2.18,.87,1.04)
    box(0,.5,-3.085,2.03,.957,.044,m.desk)
    stationery(.1,-3.32,1.084)
    const occupied=[[0,3],[1,2],[0,4],[2],[1],[0,3],[2,4],[1]]
    for(const [col,x] of [-3.39,-2.692,-1.55,-.852,.852,1.55,2.692,3.39].entries())for(let row=0;row<6;row++){
      const z=-1.273+row*.947
      desk(x,z,.664,.448,.761)
      const chairX=x+.028*(rand()-.5)
      chair(chairX,z+.437)
      if(occupied[col].includes(row))seated.push([chairX,z+.437])
      if(rand()<.86)stationery(x-.212,z,.803)
      if(rand()<.393){
        const pack=[0x2a3951,0x394145,0x854637,0x41576a][Math.floor(rand()*4)]
        box(x,.568,z+.714,.301,.35,.179,pack,.061)
        for(const d of [-1,1])rod([x+d*.118,.683,z+.644],[x+d*.123,.868,z+.551],.012,pack)
        box(x,.52,z+.788,.274,.165,.072,pack,.024)
        box(x,.606,z+.825,.23,.011,.004,m.steel)
      }
    }
  }
  function shelf(x,z,text){
    box(x,1.18,z,2.31,2.36,.48,m.wood)
    box(x,1.19,z+.238,2.2,2.21,.029,0x503324)
    for(let j=0;j<6;j++){
      const y=.139+j*.349
      box(x,y,z+.336,2.24,.03,.235,m.wood)
      for(let i=0;i<34;i++){
        const h=.19+rand()*.108,u=x-1.054+i*.063
        const color=[0x8f392b,0xf8e7c9,0x543932,0xa78743,0x325575,0x395753][Math.floor(rand()*6)]
        box(u,y+h*.5+.014,z+.343,.056,h,.19,color)
        box(u,y+h-.051,z+.44,.047,.016,.006,0xffdfaf)
      }
    }
    sign(text,x,2.59,z+.36,2.08,.326,'#fff2cc','#533724','STKaiti')
    block(x,z,2.4,.97)
  }
  if(key==='books'){
    shelf(-3.07,-4.78,'校 史 文 献');shelf(3.07,-4.78,'古 典 诗 词')
    sign('金 河 书 院',0,2.6,-5.02,3.15,.65,'#623619','','STKaiti')
    sign('阅　览　室',0,1.92,-4.99,1.9,.341,'#734232')
    desk(0,-3.5,2.86,1,1.03)
    box(0,.526,-3.034,2.79,.986,.066,m.wood)
    sign('借 阅 处',0,.747,-2.99,1.22,.266,'#fcecc2')
    stationery(.46,-3.34,1.08)
    group(-.8,1.448,-3.34,-.44,()=>{
      cylinder(0,-.354,0,.157,.053,m.wood,.135)
      cylinder(0,-.294,0,.046,.099,m.gold)
      ball(0,0,0,.105,m.gold)
      rod([-.132,-.26,0],[.132,.26,0],.008,m.gold)
      for(const angle of [0,.49,1.18,1.57])put(new T.TorusGeometry(.254,.009,8,56),m.gold,0,0,0,[angle,0,-.37])
      put(new T.TorusGeometry(.21,.006,8,56),m.gold,0,0,0,[pi/2,.39,.82])
    })
    for(let d of [-1,1]){
      desk(d*2.75,1.53,1.58,3.1)
      for(const z of [.64,2.4]){
        const x=d*3.13
        cylinder(x,.84,z,.118,.047,m.bronze)
        cylinder(x,1.026,z,.015,.36,m.gold)
        box(x,1.227,z,.157,.108,.393,0x19554a,.046)
        box(x,1.173,z,.139,.019,.33,m.light)
      }
      for(let z of [.48,1.53,2.52]){
        stationery(d*2.74,z)
        chair(d*1.63,z)
      }
    }
  }
  if(key==='hall'){
    box(0,1.97,-4.99,8.94,3.57,.19,0xf4dfbc)
    for(let i of [-1,0,1]){
      const x=i*2.98
      box(x,1.582,-4.82,2.8,1.87,.24,0x866749)
      box(x,1.53,-4.67,2.67,1.55,.139,0x8e9a96)
      for(let d of [-1,1])cylinder(x+d*1.386,1.852,-3.475,.029,1.626,m.steel)
      box(x,2.466,-3.91,2.957,.069,1.31,m.steel)
      box(x,2.41,-3.76,1.495,.048,.154,m.light)
      for(const shelf of [1.23,1.76]){
        box(x,shelf,-4.36,2.65,.064,.485,m.steel)
        for(let k=0;k<3;k++){
          const u=x-.97+.406*k
          for(let layer=0;layer<4+k;layer++)cylinder(u,shelf+.09+.049*layer,-4.31,.086,.104,m.trim,.141)
        }
        cylinder(x+.652,shelf+.194,-4.32,.226,.3,m.steel,.231)
        cylinder(x+.652,shelf+.354,-4.32,.244,.036,m.steel)
        ball(x+.652,shelf+.398,-4.32,.044,m.black)
      }
      box(x,2.776,-3.326,2.976,.596,.117,m.steel)
      sign(['小米粥　烧饼','番茄鸡蛋刀削面','清徐醋拌莜面'][i+1],x,2.778,-3.257,2.924,.54,'#fffce4','#8c2718','STKaiti')
      box(x,.49,-3.87,2.95,.98,1.16,m.masonry)
      sign('0'+(i+2)+'　号窗口',x,.665,-3.27,1.12,.296,'#fffce4','#862e25')
      box(x,1.033,-3.87,2.98,.105,1.24,m.steel)
      for(let j=-2;j<=2;j++){
        cylinder(x+j*.48,1.14,-3.72,.08,.113,m.trim,.143)
        cylinder(x+j*.48,1.197,-3.72,.124,.012,[0xffdc94,0xcc7040,0xc6a56e][i+1])
        for(let k=0;k<8;k++){
          const topping=ball(x+j*.48+(rand()-.5)*.151,1.207,-3.72+(rand()-.5)*.144,.012+k*.0018,k%3?0xe5c477:0x50823c,8)
          topping.scale.y=.54
        }
      }
    }
    block(0,-4.06,9,1.61)
    for(let d of [-1,1]){
      desk(d*2.83,1.27,2.32,1.03)
      for(let j of [-1,1]){
        chair(d*2.83+j*.7,2.21)
        cylinder(d*2.83+j*.7,.887,1.27,.082,.137,m.trim,.169)
      }
      cylinder(d*2.83,.946,1.231,.053,.24,0x552e19)
      cylinder(d*2.83,1.092,1.231,.032,.083,m.red)
    }
  }
  if(key==='dorm'){
    for(let d of [-1,1])for(let z of [-2.42,2.28]){
      const x=3.04*d
      for(const edge of [-.21,.21])cylinder(x-.607*d,1.08,z-.756+edge,.02,2.14,metal)
      for(let j=0;j<6;j++)rod([x-.607*d,.273+j*.299,z-.966],[x-.607*d,.273+j*.299,z-.546],.017,metal)
      for(let a of [-1,1])for(let k of [-1,1])cylinder(x+a*.57,1.105,z+k*1.095,.039,2.21,metal)
      for(let y of [.39,1.85]){
        box(x,y,z,1.21,.113,2.24,metal)
        box(x,y+.12,z,1.16,.157,2.186,m.trim,.049)
        box(x,y+.236,z+.29,1.17,.183,1.614,0x42728c,.086)
        box(x,y+.32,z-.301,1.142,.041,.231,0x769dab,.02)
        box(x,y+.262,z-.792,.71,.165,.44,0xd9e2e8,.081)
        rod([x-.57*d,y+.434,z+.97],[x-.57*d,y+.434,z-.42],.024,metal)
        for(let k=0;k<6;k++)cylinder(x-.57*d,y+.263,z+k*.271-.404,.012,.38,metal)
      }
      box(x,.16,z+.34,1.016,.24,.92,0x455968,.046)
      box(x-.511*d,.176,z+.34,.027,.039,.254,0xd3d5d0)
      shade(x,z,2,3.38)
      block(x,z,1.33,2.35)
    }
    for(const d of [-1,1]){
      const x=d*2.96
      box(x,1.18,-4.64,2.11,2.36,.72,m.masonry)
      for(const j of [-1,0,1]){
        const u=x+j*.69
        box(u,1.18,-4.261,.669,2.276,.051,0xa4b3b5,.013)
        box(u+.227,1.18,-4.224,.036,.196,.064,m.bronze)
        for(let k=0;k<4;k++)box(u,2.124-.064*k,-4.232,.37,.014,.007,0x48616b)
      }
      block(x,-4.64,2.13,.792)
    }
    desk(0,-3.39,2.5,.816)
    chair(.075,-2.664)
    for(let j=0;j<8;j++)box(.563+j*.051,.94,-3.514,.049,.246+rand()*.079,.202,[m.red,m.trim,m.desk,0x25405a][j%4])
    stationery(.22,-3.23)
    cylinder(-.81,1.147,-3.45,.016,.62,metal)
    cylinder(-.81,1.427,-3.45,.243,.228,0xd4a259,.132)
    ball(-.81,1.335,-3.45,.097,m.light)
    sign('静 以 修 身',0,2.4,-5,2.41,.54,'#49362b','','STKaiti')
  }
  b.bake()
  return {root,solids}
}
