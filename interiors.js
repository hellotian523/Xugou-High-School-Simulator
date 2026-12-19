import * as T from 'three'
import {seeded,workshop,drawn} from './model.js'
import {teachingInterior} from './classroom.js'
import {livingInterior} from './rooms.js'
import {flagMap} from './plaza.js'
import {artsInterior} from './art-interior.js'
import {sportsInterior} from './sports-interior.js'

export function constructRoom(scene,key,m,compact=false){
  const root=new T.Group()
  scene.add(root)
  const b=workshop(root,m),solids=[],seated=[]
  const {box,cylinder,rod,ball,group,shade,sign,put}=b
  const rand=seeded(1846),pi=Math.PI,metal=0x69777a
  function block(x,z,w,d){solids.push([x-w*.5,z-d*.5,x+w*.5,z+d*.5])}
  if(key==='arts')return {root,solids,seated,...artsInterior(b,block,compact)}
  if(key==='gym'||key==='pool')return {root,solids,seated,...sportsInterior(b,block,key,compact)}
  if(key==='school'){
    const animate=teachingInterior(b,block,board)
    b.bake()
    return {root,solids,animate,seated}
  }
  const floors=livingInterior(b,block,key,seated,solids)
  b.bake()
  return {root,solids,seated,floors}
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
    shade(x,z,w+1,d+1)
    block(x,z,w,d)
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
    for(let i=0;i<6;i++)rod([.31+.127*i,1.162,-4.823],[.384+.127*i,1.162,-4.846],.009,i%3?m.trim:0xf4cb73)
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
    box(-.642,1.091,-3.623,.403,.039,.303,m.canvas,.011)
    box(-.642,1.112,-3.623,.38,.009,.289,m.trim)
    for(let i=0;i<9;i++)box(-.642,1.119,-3.712+.024*i,.326,.002,.002,0x607981)
    rod([-.427,1.131,-3.647],[-.753,1.131,-3.494],.012,m.red)
    b.part('Thermos',.874,1.072,-3.621,pi)
    const occupied=[[0,3],[1,2],[0,4],[2],[1],[0,3],[2,4],[1]]
    for(const [col,x] of [-3.39,-2.692,-1.55,-.852,.852,1.55,2.692,3.39].entries())for(let row=0;row<6;row++){
      const z=-1.273+row*.947
      b.part('Desk',x,0,z)
      shade(x,z,1.52,1.15)
      block(x,z,.664,.448)
      const chairX=x+.028*(rand()-.5)
      b.part('Chair',chairX,0,z+.437)
      shade(chairX,z+.437,.93,.8)
      block(chairX,z+.437,.44,.43)
      if(occupied[col].includes(row))seated.push([chairX,z+.437])
      if(rand()<.86)stationery(x-.212,z,.803)
      if((row*5+col)%4===1){
        box(x+.181,.828,z-.164,.196,.062,.091,(row+col)%3?m.denim:0x83322b,.022)
        box(x+.181,.861,z-.164,.154,.004,.007,m.steel)
      }
      if(rand()<.393){
        const pack=[0x2a3951,0x394145,0x854637,0x41576a][Math.floor(rand()*4)]
        box(x,.568,z+.714,.301,.35,.179,pack,.061)
        for(const d of [-1,1])rod([x+d*.118,.683,z+.644],[x+d*.123,.868,z+.551],.012,pack)
        box(x,.52,z+.788,.274,.165,.072,pack,.024)
        box(x,.606,z+.825,.23,.011,.004,m.steel)
      }
    }
  }
}
