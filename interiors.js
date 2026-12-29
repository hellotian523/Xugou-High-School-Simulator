import * as T from 'three'
import {seeded,workshop,drawn} from './model.js'
import {teachingInterior} from './classroom.js'
import {schoolBooks} from './classes.js'
import {livingInterior} from './rooms.js'
import {flagMap} from './plaza.js'
import {artsInterior} from './art-interior.js'
import {sportsInterior,standInterior} from './sports-interior.js'
import {rooms} from './campus.js'
import {residenceInterior} from './residences.js'
import {northInterior,serviceInterior} from './annex.js'
import {officeFloors} from './office-floors.js'
import {dutyRoom} from './gate.js'

export function constructRoom(scene,key,m,compact=false){
  const root=new T.Group()
  scene.add(root)
  if(rooms[key].plan)return residenceInterior(root,m,rooms[key])
  const b=workshop(root,m),solids=[],seated=[]
  function block(x,z,w,d){solids.push([x-w*.5,z-d*.5,x+w*.5,z+d*.5])}
  if(rooms[key].parentKey){
    if(rooms[key].booth)dutyRoom(b,block,rooms[key].booth)
    else standInterior(b,block,key)
    b.bake()
    return {root,solids,seated}
  }
  if(key==='arts')return {root,solids,seated,...artsInterior(b,block,compact)}
  if(key==='gym'||key==='pool')return {root,solids,seated,...sportsInterior(b,block,key,compact,solids)}
  if(key==='school'){
    const upper=[],desks=workshop(new T.Group(),m)
    const board=classroomBoard(b,block,seated)
    function stop(x,z,w,d){upper.push([x-w*.5,z-d*.5,x+w*.5,z+d*.5])}
    const floors=[[],solids,[],[]],extra=workshop(new T.Group(),m)
    const animate=teachingInterior(b,block,board,stop,classroomBoard(desks,stop),floors,extra)
    floors[0].push(...solids.filter(([a,z,c,u])=>z>=5.17&&u<10.83&&a<4.41))
    for(const l of [2,3])floors[l].push(...upper)
    b.bake()
    desks.bake()
    extra.bake()
    extra.root.name='WestWing'
    root.add(desks.root,extra.root)
    return {root,solids,animate,seated,desks:desks.root,floors}
  }
  let floors=livingInterior(b,block,key,seated,solids)
  if(key==='office')floors=officeFloors(b,solids)
  if(key==='labs'||key==='senior')floors=northInterior(b,rooms[key],solids)
  if(key==='hall'||key==='clinic')floors=serviceInterior(b,rooms[key],solids)
  b.bake()
  return {root,solids,seated,floors}
}

function classroomBoard(b,stop,seated){
  const {box,cylinder,rod,ball,group,shade,sign,m}=b
  const rand=seeded(seated?1846:2414),pi=Math.PI,metal=0x69777a
  const print=seated?null:schoolBooks(b)
  let offset=0
  function block(x,z,w,d){stop(x,z+offset,w,d)}
  return (origin=0,j=0)=>{
    offset=origin
    group(0,0,origin,0,()=>board(j))
  }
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
  function board(j){
    const chalk=seated?drawn(1024,320,(c,w,h)=>{
      c.fillStyle='#1f473f';c.fillRect(0,0,w,h)
      for(let i=0;i<1150;i++){
        const x=rand()*w,y=rand()*h
        c.strokeStyle=rand()<.5?'#d4ddd50a':'#113a300e'
        c.lineWidth=rand()*8
        c.beginPath();c.moveTo(x,y);c.lineTo(x+rand()*80,y+rand()*20);c.stroke()
      }
    }):null
    box(0,1.881,-5,4.96,1.58,.12,m.steel)
    for(const d of [-1,1]){
      const x=d*1.296
      box(x,3.294,-4.365,1.966,.067,.134,m.trim)
      box(x,3.254,-4.365,1.874,.021,.109,m.head)
      for(const s of [-1,1])rod([x+s*.81,3.318,-4.365],[x+s*.81,3.495,-4.365],.008,m.steel)
      box(d*2.373,1.868,-4.878,.023,.219,.048,metal)
    }
    box(-3.346,2.987,-4.883,.373,.475,.276,m.black)
    cylinder(-3.346,2.947,-4.74,.126,.027,0x46484b).rotation.x=pi/2
    box(0,2.745,-4.963,.254,.112,.145,m.black,.009)
    if(chalk)box(0,1.88,-4.922,4.87,1.49,.02,new T.MeshStandardMaterial({map:chalk}))
    box(0,1.125,-4.88,5,.055,.19,m.steel)
    box(-1.28,1.182,-4.825,.164,.067,.083,0xb77c32)
    for(let i=0;i<6;i++)rod([.31+.127*i,1.162,-4.823],[.384+.127*i,1.162,-4.846],.009,i%3?m.trim:0xf4cb73)
    b.plane(0,3.065,-4.95,.957,.638,new T.MeshStandardMaterial({map:flagMap()}))
    for(const d of [-1,1]){
      const x=d*1.538
      box(x,3.034,-5,1.995,.484,.043,m.steel)
      sign(d<0?'厚 德 笃 志':'博 学 敏 思',x,3.035,-4.97,1.95,.445,'#a02316','#f3efe5','STKaiti')
    }
    if(seated){
      sign('高一（6）班',0,2.116,-4.904,2.39,.39,'#fbf4d5','','STKaiti')
      sign('新学期　新起点',0,1.68,-4.904,2,.26,'#fff6bf','','STKaiti')
      sign('9 月',1.98,2.4,-4.904,.52,.175,'#fffdf4')
      sign('a² + b² = c²',-1.818,2.35,-4.904,.93,.16,'#f3f6e8')
      for(let [v,u] of [[[-2.13,1.56],[-2.13,2.09]],[[-2.13,2.09],[-1.47,1.56]],[[-1.47,1.56],[-2.13,1.56]]])rod([...v,-4.904],[...u,-4.904],.007,m.trim)
    }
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
    for(const side of [-1,1]){
      box(side*1.016,.516,-3.48,.082,1.031,.812,m.slats)
      box(side*.983,.512,-3.042,.067,.974,.056,m.slats)
    }
    stationery(.1,-3.32,1.084)
    box(-.642,1.091,-3.623,.403,.039,.303,m.canvas,.011)
    box(-.642,1.112,-3.623,.38,.009,.289,m.trim)
    for(let i=0;i<9;i++)box(-.642,1.119,-3.712+.024*i,.326,.002,.002,0x607981)
    rod([-.427,1.131,-3.647],[-.753,1.131,-3.494],.012,m.red)
    b.part('Thermos',.874,1.072,-3.621,pi)
    const occupied=[[0,3],[1,2],[0,4],[2],[1],[0,3],[2,4],[1]]
    // Keep the saved window seat in six. Upstairs, leave a full aisle beside both doors.
    const columns=seated?[-3.39,-2.692,-1.55,-.852,.852,1.55,2.692,3.39]:[-2.94,-2.246,-1.55,-.852,.852,1.55,2.246,2.94]
    for(const [col,x] of columns.entries())for(let row=0;row<6;row++){
      const z=-1.273+row*(seated?.947:.92)
      b.part('Desk',x,0,z)
      shade(x,z,1.52,1.15)
      block(x,z,.664,.448)
      const chairX=x+.028*(rand()-.5)
      b.part('Chair',chairX,0,z+.437)
      shade(chairX,z+.437,.93,.8)
      block(chairX,z+.437,.44,.43)
      if(seated&&occupied[col].includes(row))seated.push([chairX,z+.437])
      const detail=(row*5+col)%7
      if(detail===0||detail===3){
        b.part('Bookends',x-.183,.792,z-.05,.016*col)
        box(x+.081,.801,z+.029,.285,.017,.211,m.cream)
        rod([x+.051,.813,z-.032],[x+.157,.813,z+.071],.006,m.black)
        if(!detail)b.part('DeskFan',x+.18,.792,z-.124,(col-4)*.091).scale.setScalar(.73)
        else b.part('PenCup',x+.181,.792,z-.152)
      }else if(print&&rand()<.58){
        const yaw=(rand()-.5)*.15-pi/2
        print(x-.093,.795,z,yaw,j,true)
        box(x+.175,.81,z-.037,.18,.031,.267,m.trim)
        print(x+.175,.827,z-.037,-pi/2,(row+col)%6)
        rod([x-.167,.813,z+.14],[x+.015,.813,z+.106],.006,m.denim)
      }else if(rand()<.86)stationery(x-.212,z,.803)
      if(detail===1){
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
