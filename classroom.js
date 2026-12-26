import * as T from 'three'
import {wing,rooms,upperWest,westBays,westAnnex} from './campus.js'
import {windowWall,classroomSet} from './annex.js'
import {schoolFlights,chalkboard,galleryFinish,classPlate} from './classes.js'
import land from './land.json'
import {drawn,seeded} from './model.js'

const {PI,sin,cos}=Math
const skirt=0xe5ddc9, trim=0x40575b, enamel=0xd4d5d0

export function teachingInterior(b,block,board,upperBlock,upperBoard,floors,extra){
  const {box,group,m,sign,rod,cylinder,ball}=b
  const {floor:h,foot,top,stairZ:z}=wing
  const fans=[],swings=[]
  // The open stair shares the building's south entrance and north gallery.
  box(-3.2,-.104,z,7,.205,5.65,m.tile)
  for(const d of [-1,1]){
    const edge=z+d*2.81
    box(-1.094,h,edge,10.64,2*h,.19,m.plaster)
    box(-2.77,.604,edge-d*.113,6.91,1.208,.037,skirt)
    box(d>0?-6.125:-5.25,1.416,z+d*2.16,d>0?.55:2.3,2.832,1.24,m.facade)
    box(-6,1.53,z+d*1.421,.146,3.071,.154,m.steel)
    const side=z+d*1.723
    box(-.23,1.979,side,7.22,3.98,.161,m.plaster)
    if(d<0)block(-1.2,side,10,.151)
    else block(-.23,side,7.22,.151)
    const ramp=box((foot+top)/2,h/2+.57,side-d*.086,top-foot,1.14,.024,skirt)
    ramp.geometry.applyMatrix4(new T.Matrix4().makeShear(h/(top-foot),0,0,0,0,0))
    rod([foot,1.037,side-d*.143],[top,h+1.037,side-d*.143],.04,m.wood)
    for(let j=0;j<10;j++){
      const u=j/9
      rod([foot+(top-foot)*u,h*u+.138,side-d*.128],[foot+(top-foot)*u,h*u+1.037,side-d*.128],.025,m.steel)
    }
    box(.08,5.693,side,7.94,3.273,.16,m.plaster)
    const mid=-5.21
    box(mid,3.494,edge-d*.14,1.178,.097,.17,m.steel)
  }
  box(-6,3.319,z,.345,.571,5.735,m.facade)
  group(-4.96,1.69,z-1.509,0,()=>{
    box(0,0,0,1.536,1.264,.054,m.steel)
    box(0,0,.033,1.466,1.188,.024,0x1f4b55)
    sign('中楼西翼　楼层索引',0,.416,.052,1.219,.174,'#ffde9b')
    for(const [i,label] of ['4F　 2401　 2402','3F　 2414　 2413','2F　 六班 · 学科教室','1F　 西廊　→'].entries()){
      box(0,.259-i*.26,.046,1.304,.007,.007,m.trim)
      sign(label,0,.133-i*.26,.052,1.205,.145)
    }
  })
  box(-6,5.485,z,.18,3.735,5.73,m.plaster)
  box(-5.08,7.32,z,2.77,.22,5.76,m.plaster)
  box(-.27,7.317,z,9.763,.24,5.74,m.plaster)
  box(-.17,6.988,z,.312,.094,1.469,m.light)
  box(-3.62,5.545,z,.177,3.71,3.41,m.plaster)
  const treads=22,run=(top-foot)/treads,rise=h/treads
  for(let i=0;i<treads;i++){
    const x=foot+run*(i+.5),y=rise*(i+1)
    box(x,y-.107,z,run+.008,.214,3.3,m.tile)
    box(x-run*.5+.027,y+.004,z,.054,.011,3.29,m.granite)
    for(const d of [-1,1])box(x,y+.002,z+d*1.55,run,.012,.167,m.granite)
  }
  const span=box((top+foot)*.5,h/2-.21,z,Math.hypot(h,top-foot),.214,3.38,m.plaster)
  span.rotation.z=Math.atan2(h,top-foot)
  box(3.72,h-.131,z,1.44,.258,5.57,m.tile)
  box(4.512,h+2.977,z,.27,1.077,5.68,m.trim)
  for(const d of [-1,1]){
    box(4.41,h+1.267,z+d*2.243,.45,2.542,1.18,m.facade)
    block(4.41,z+d*2.243,.45,1.18)
  }
  for(const d of [-1,1])sign(d<0?'← 六班　　2F　　美术 →':'↓ 一层　　南门出口',4.487+d*.192,h+2.89,z,3.18,.49,'#ffffff','#245270').rotation.y=d*PI/2
  for(const d of [-1,1]){
    group(-2.08,2.93,z+d*1.621,d<0?0:PI,()=>{
      box(0,0,0,1.674,.693,.045,trim)
      sign('中楼　/　1F → 2F',0,0,.025,1.622,.625,'#124850','#f9f3dd')
    })
    for(const x of [-1.18,1.4])box(x,6.948,z+d*1.014,1.38,.062,.153,m.light)
  }
  box(1.51,-.093,10.24,9.59,.185,1.124,m.tile)
  box(3.891,1.612,8,.851,3.202,3.373,m.plaster)
  for(const [level,row] of upperWest.entries())group(0,h*(level+1),0,0,()=>{
    const stop=level===0?block:level===1?upperBlock:()=>{}
    // Real window openings in the south wall. The trees outside are the courtyard trees.
    for(const [i,origin] of (row?westBays:[0,-10.34,-20.68,16]).entries()){
      box(0,-.056,origin,9.14,.116,10.34,m.tile)
      box(0,3.552,origin,9.35,.125,10.34,m.plaster)
      box(-4.602,.478,origin,.243,.956,10.37,m.facade)
      box(-4.602,3.21,origin,.243,.618,10.37,m.facade)
      box(-4.472,.443,origin,.045,.886,10.33,skirt)
      box(-4.498,.957,origin,.497,.067,10.33,m.tile)
      box(-4.416,.075,origin,.081,.15,10.33,m.granite)
      rod([-4.272,3.154,origin-5.096],[-4.272,3.154,origin+5.096],.028,m.steel)
      for(let j=0;j<4;j++)windowBay(b,origin+(j-1.5)*2.534)
      for(const x of [-2.82,0,2.82])for(const k of [-1,0,1]){
        const z=origin+k*3.07
        b.part('LouvreLight',x,3.135,z)
      }
      for(const k of [-1,1]){
        const z=origin+1.65*k
        cylinder(0,3.255,z,.024,.529,m.steel)
        cylinder(0,2.995,z,.142,.171,m.trim,.162)
        const rotor=group(0,2.966,z,0,()=>{
          for(let j=0;j<3;j++)group(0,0,0,2*PI*j/3,()=>{
            const blade=box(.426,0,0,.637,.015,.129,m.trim)
            blade.rotation.x=.19;blade.userData.mobile=true
          })
        })
        fans.push(rotor)
      }
      hallWall(b,stop,origin,row&&row[i]+' 班')
      if(row){
        const lesson=level===1?(i?['劝 学　　荀 子','不积跬步','无以至千里','比喻论证　　积累的力量']:0):
          (i?1:['二次函数　　顶点式','y = x² − 4x + 3','  = (x − 2)² − 1','顶点 (2, −1)　　对称轴 x = 2'])
        b.plane(0,1.88,origin-4.91,4.87,1.49,chalkboard(lesson))
        group(0,0,origin,0,()=>rearWall(b,row[i]+' 班'))
        if(level===1)upperBoard(origin,i)
      }
    }
    const walls=row?[[.49,1],[10.83,1],[21.17,-1]]:[[-25.85,1],[-15.51,1],[-5.17,1],[5.17,-1],[10.83,1],[21.17,-1]]
    for(const [z,d] of walls){
      box(0,1.74,z,9.15,3.496,.17,m.plaster)
      stop(0,z,9.15,.17)
      for(const a of (row?z===10.83:z===-5.17||z===-15.51)?[-1,1]:[d]){
        box(0,.504,z+.093*a,9.08,1.008,.036,skirt)
        box(0,.074,z+.109*a,9.1,.148,.044,m.granite)
        box(0,1.016,z+.104*a,9.1,.033,.043,trim)
      }
    }
    if(!row){
      board()
      rearWall(b)
      geography(b,block)
      physics(b,block,swings)
      studio(b,block)
    }
    gallery(b,stop,level)
    westStairs(b,level)
  })
  for(const [l,row] of westAnnex.entries())group(0,h*l,0,0,()=>{
    const stop=(x,z,w,d)=>floors[l].push([x-w/2,z-d/2,x+w/2,z+d/2])
    if(!l){
      gallery(b,stop,-1)
      box(0,1.8,23.558,8.99,3.601,4.768,m.facade)
    }
    for(const [i,[z,d,title]] of row.entries()){
      const code=(l+1)*100+i+1
      box(0,-.098,z,9.14,.196,d,m.tile)
      box(0,3.543,z,9.168,.142,d,m.plaster)
      windowWall(b,-4.594,z,d,3.49,3,PI/2)
      const a=z-d/2
      box(0,1.746,a,9.113,3.492,.16,m.plaster)
      stop(0,a,9.126,.165)
      if(!l&&i===4){
        box(0,1.747,z+d/2,9.129,3.494,.16,m.plaster)
        stop(0,z+d/2,9.126,.165)
      }
      const t=d/2-1.54
      for(const s of [-1,1]){
        const door=z+s*t
        box(4.541,1.745,z+s*(d/2-.39),.187,3.49,.78,m.plaster)
        stop(4.541,z+s*(d/2-.39),.187,.78)
        box(4.541,2.885,door,.181,1.21,1.55,m.plaster)
        for(const k of [-1,1])box(4.54,1.14,door+k*.732,.218,2.28,.081,trim)
        box(4.72,1.131,door-s*1.448,.076,2.262,1.397,enamel)
        box(4.767,1.64,door-s*1.448,.044,.747,1.115,m.window)
        stop(4.72,door-s*1.448,.097,1.397)
        sign(code+' '+title,4.655,2.659,door,1.367,.32,'#fff','#215268').rotation.y=PI/2
      }
      box(4.541,1.745,z,.194,3.49,2*t-1.508,m.plaster)
      stop(4.541,z,.194,2*t-1.508)
      for(const x of [-2.272,2.272])for(const k of [-1,0,1])box(x,3.316,z+k*d*.332,1.072,.108,.244,m.light)
      extra.group(0,h*l,z,0,()=>classroomSet(extra,title,(x,u,w,d)=>stop(x,z+u,w,d),9.107,d,code))
    }
  })
  return time=>{
    for(const [i,fan] of fans.entries())fan.rotation.y=time*(4.56+i*.13)
    for(const [arm,length] of swings)arm.rotation.z=.194*cos(time*Math.sqrt(9.81/length))
  }
}

export function windowBay(b,z,color){
  const {box,m,put}=b
  box(-4.599,1.927,z-1.215,.24,2.001,.159,m.facade)
  box(-4.599,1.927,z+1.215,.24,2.001,.154,m.facade)
  for(const j of [-1,0,1])box(-4.499,1.916,z+j*1.14,.085,1.947,.062,trim)
  for(const y of [1.017,2.474,2.887])box(-4.499,y,z,.085,.069,2.333,trim)
  for(let j=-5;j<=5;j++)box(-4.661,1.824,z+j*.205,.017,1.608,.019,m.steel)
  for(const d of [-1,1]){
    if(!color){
      b.part('WindowDrape',-4.27,.764,z+d*.948,PI/2)
      continue
    }
    const cloth=new T.PlaneGeometry(.53,2.383,24,9),v=cloth.attributes.position
    for(let p=0;p<v.count;p++){
      const u=v.getX(p)/.53+.5, y=v.getY(p)
      const pull=Math.exp(-(((y+.295)*1.57)**2))
      v.setXYZ(p,.068*cos(u*9*PI)+.146*pull,y+.023*cos(u*PI*9),d*(.65+u*.52+pull*.26*(1-u)))
    }
    cloth.computeVertexNormals()
    const fabric=b.mat(color)
    fabric.side=T.DoubleSide
    put(cloth,fabric,-4.247,1.931,z)
    box(-4.08,1.638,z+d*1.047,.19,.077,.306,0x334368)
  }
  box(-4.323,.476,z,.176,.614,1.944,0xdbdfdb)
  for(let j=-12;j<=12;j++)box(-4.217,.487,z+j*.074,.064,.532,.039,m.trim)
}

function hallWall(b,block,z,title){
  const {box,m,group,sign,rod}=b
  for(const [u,l] of [[-4.773,.794],[0,6.017],[4.773,.794]]){
    box(4.546,1.744,z+u,.172,3.494,l,m.plaster)
    box(4.54,.491,z+u,.218,.982,l,m.facade)
    box(4.54,.071,z+u,.24,.142,l,m.granite)
    block(4.54,z+u,.206,l)
  }
  for(const d of [-1,1]){
    const gate=z+3.694*d
    box(4.532,2.947,gate,.19,1.147,1.4,m.plaster)
    for(const k of [-1,1])box(4.548,1.175,gate+.657*k,.244,2.363,.067,trim)
    box(4.548,2.338,gate,.244,.087,1.404,trim)
    box(4.548,2.644,gate,.23,.474,1.307,m.window)
    box(4.548,2.647,gate,.281,.496,.054,trim)
    box(4.548,2.899,gate,.259,.064,1.396,trim)
    group(4.742,0,gate+1.309*d,0,()=>{
      box(0,.617,0,.081,1.232,1.244,enamel)
      box(0,1.708,0,.047,1.03,1.154,m.glass)
      for(const l of [-1,1])box(0,1.771,l*.571,.088,1.125,.123,enamel)
      box(0,2.269,0,.08,.134,1.263,enamel)
      rod([.066,1.055,d*.462],[.141,1.055,d*.312],.018,m.steel)
    })
    block(4.742,gate+1.307*d,.088,1.248)
  }
  const name=title||(z===0?'高一（6）班':z>0?'美术教室':z< -15?'物理教室':'地理教室')
  if(title){
    group(4.873,0,z+2.712,-PI/2,()=>classPlate(b,title.slice(0,4)))
    return
  }
  box(5.085,2.667,z+2.712,1.117,.324,.086,0x174779)
  for(const d of [-1,1])sign(name,5.085,2.667,z+2.712+d*.048,1.036,.255,'#ffffff','#1e506f').rotation.y=d>0?0:PI
}

function rearWall(b,title='高一年级  ·  六班'){
  const {group,box,sign,m,ball}=b
  group(0,0,5.048,PI,()=>{
    box(0,1.946,0,4.961,1.69,.056,m.steel)
    box(0,1.944,.036,4.839,1.584,.029,0x1b4340)
    sign('青 春 留 言 板',0,2.394,.055,2.086,.326,'#ffefac','','STKaiti')
    const rng=seeded(parseInt(title)||418)
    for(let i=0;i<23;i++){
      const x=(i%8-3.5)*.546+rng()*.11,y=2.084-Math.floor(i/8)*.364
      group(x,y,.073,0,g=>{
        g.rotation.z=(rng()-.5)*.238
        box(0,0,0,.323,.273,.012,[0xffd49e,0x9dc1cd,0xdcc9da,0xf9e8b5][i%4])
        ball(0,.12,.012,.018,m.red,8)
        for(let j=0;j<4;j++)box(0,.048-j*.04,.01,.18+rng()*.074,.005,.003,0x7a6962)
      })
    }
    sign(title,0,3.075,.019,2.764,.266,'#2c4e62')
    for(const d of [-1,1]){
      box(3.436*d,1.952,.039,1.146,1.699,.077,trim)
      box(3.436*d,1.942,.084,1.03,1.581,.019,0xfaf6e5)
      sign(d<0?'每周课表':'班级公约',3.436*d,2.473,.106,.848,.156,'#164967')
      for(let j=0;j<10;j++)box(3.436*d,2.266-j*.103,.097,.859,.012,.015,0x879da0)
    }
  })
}

function westStairs(b,level){
  const {box,group,sign,m}=b,{floor:h}=wing
  const stairs=rooms.school.stairs,{start,run,count,landing,mid}=stairs
  const end=start-run*count-landing
  const floor=level+2
  box((start+4.57)/2,-.132,mid,4.57-start,.266,4.792,m.tile)
  box(end-.075,h/2,mid,.15,h,3.9,m.plaster)
  box((-4.61+end)/2,h/2,mid,end+4.61,h,4.83,m.facade)
  for(const d of [-1,1]){
    box((end+4.58)/2,h/2,mid+d*1.911,4.58-end,h,.157,m.plaster)
    box(3.928,1.127,mid+d*1.817,1.246,2.254,.036,skirt)
    sign(floor+'F',3.928,1.752,mid+d*1.791,.89,.63,'#fffce2','#245270').rotation.y=d>0?PI:0
    if(d>0?level===0:level===2){
      box(start,.517,mid+d*.958,.083,1.034,1.84,skirt)
      box(start,1.049,mid+d*.958,.154,.058,1.887,m.steel)
    }
  }
  if(level<2)group(start,0,mid,PI,()=>schoolFlights(b,{...stairs,start:0},floor))
  if(!level)box((start+end)/2,-.133,mid,start-end,.265,3.83,m.tile)
  if(level===2)box((4.53+end)/2,h-.125,mid,4.53-end,.25,4.81,m.plaster)
  box(4.496,3.083,mid,.23,.85,4.81,m.facade)
  box(3.912,3.285,mid,.276,.095,1.391,m.light)
  sign(['上行　3F · 4F','↓ 2F　　 ↑ 4F','下行　3F · 2F'][level],4.626,3.029,mid,2.53,.432,'#fff8da','#22556a').rotation.y=PI/2
}

function gallery(b,block,level){
  const {m,group,box,sign,rod}=b
  box(6.306,-.08,-3.69,3.868,.16,59.334,m.tile)
  box(6.306,3.543,-3.69,3.868,.11,59.334,m.facade)
  box(8.105,.358,-3.69,.248,.716,59.34,m.facade)
  box(8.105,.741,-3.69,.33,.075,59.34,m.granite)
  group(6.31,0,-3.69,-PI/2,()=>galleryFinish(b,59.28,3.34,m.light))
  rod([8.112,1.129,-33.3],[8.112,1.129,25.93],.056,0x426859)
  for(let i=-8;i<=6;i++){
    const z=i*3.956-1.21
    box(8.056,1.7,z,.386,3.412,.431,m.facade)
    box(6.31,3.387,z,3.589,.184,.362,m.plaster)
    for(let j=1;j<=3;j++)box(8.109,.966,z+j*.976,.051,.437,.045,m.steel)
  }
  const row=upperWest[level]
  for(const z of row?[4.66,15]:[-1.002,-11.32,-21.663,15]){
    group(4.683,1.901,z,PI/2,()=>{
      box(0,0,0,2.767,1.293,.064,m.steel)
      box(0,0,.042,2.67,1.217,.038,0x27666e)
      sign(row?(z>5?'经典诵读':'数学园地'):z>5?'习作展览':z< -15?'实验守则':z< -5?'学科天地':'年级公告',0,.423,.069,1.041,.213,'#ffefd1')
      for(let i=0;i<5;i++){
        const x=(i-2)*.486
        box(x,-.119,.067,.412,.692,.013,0xfdfaf4)
        for(let j=0;j<7;j++)box(x,.051-.07*j,.078,.327,.009,.004,0x798484)
        box(x,.153,.078,.25,.022,.004,0xc32924)
      }
    })
  }
  for(const z of [-33.32,25.923]){
    box(6.217,1.052,z,3.568,2.114,.156,m.facade)
    box(6.217,2.812,z,3.568,1.425,.164,m.window)
    for(const d of [-1,1]){
      box(6.217+d*.586,1.185,z,1.162,2.372,.211,trim)
      box(6.217+d*.586,1.617,z,.768,.84,.243,m.window)
    }
    const label=z<0?'年级办公室':'西翼　'+(level+2)+'F'
    sign(label,6.217,2.555,z-Math.sign(z)*.156,z<0?1.23:2.134,.283,'#ffffff','#215268').rotation.y=z<0?0:PI
  }
}

function physics(b,block,swings){
  const {box,group,rod,cylinder,ball,sign,m,shade}=b
  const resin=0x284846,casework=0xd9e2e1
  box(0,1.876,-25.669,5.96,1.726,.126,m.steel)
  box(0,1.876,-25.592,5.86,1.614,.036,0x16403d)
  sign('单摆的周期',-.12,2.404,-25.568,1.62,.269,'#ffe4a6','','STKaiti')
  sign('T ≈ 2π √( L / g )',-.22,1.864,-25.566,2.193,.393,'#fffdec')
  sign('摆长 L　　　 周期 T',1.921,2.111,-25.566,1.45,.208,'#e8f5f2')
  sign('0.36 m　　 1.20 s',1.921,1.831,-25.566,1.45,.193,'#fff7d6')
  sign('0.81 m　　 1.81 s',1.921,1.544,-25.566,1.45,.193,'#fff7d6')
  for(const dx of [0,.374,-.374]){
    rod([-2.203,2.467,-25.559],[-2.203+dx,1.37+dx*dx*.47,-25.559],.008,m.trim)
    ball(-2.203+dx,1.37+dx*dx*.47,-25.56,.051,dx?0xebcf8d:m.trim,10)
  }
  function table(x,z,w,deep){
    box(x,.42,z,w-.088,.821,deep-.08,casework)
    box(x,.862,z,w,.069,deep,resin,.016)
    box(x,.067,z,w-.068,.134,deep-.066,m.granite)
    for(const d of [-1,1]){
      box(x+d*w*.236,.457,z+deep/2-.04,w*.455,.676,.041,0xb5ccce)
      box(x+d*.16,.702,z+deep/2-.002,.166,.025,.041,m.steel)
    }
    shade(x,z,w*1.55,deep*2.1)
    block(x,z,w,deep)
  }
  table(0,-23.64,3.236,1.056)
  for(const d of [-1,1]){
    const x=.587*d,length=d<0?.36:.81
    box(x,.921,-23.64,.95,.046,.403,m.black,.017)
    cylinder(x,1.469,-23.779,.015,1.086,m.steel)
    rod([x,1.946,-23.79],[x,1.946,-23.551],.018,m.steel)
    group(x,1.94,-23.6,0,arm=>{
      cylinder(0,-length/2,0,.004,length,0xe4e2cd).userData.mobile=true
      ball(0,-length,0,.046,m.gold,24).userData.mobile=true
      swings.push([arm,length])
    })
    sign(d<0?'36 cm':'81 cm',x,.729,-23.062,.354,.134,'#fefcf0','#234848')
    for(let j=0;j<3;j++){
      const X=d*2.112,z=-21.54+j*1.985
      table(X,z,2.421,.802)
      b.part('PenCup',X-.935,.897,z-.213)
      box(X-.596,.91,z+.095,.31,.027,.181,m.trim)
      for(let k=0;k<6;k++)box(X-.596,.924,z+.039+.021*k,.274,.002,.004,trim)
      box(X,1.029,z-.226,.692,.269,.271,0xb7c6cd,.018)
      box(X-.106,1.034,z-.087,.361,.152,.016,0x193033)
      for(const s of [-1,1]){
        cylinder(X+s*.259,1.088,z-.046,.029,.046,m.black).rotation.x=PI/2
        const u=X+s*.576
        cylinder(u,.487,z+.721,.2,.058,0x526672)
        cylinder(u,.239,z+.721,.03,.478,m.steel)
        cylinder(u,.019,z+.721,.183,.038,m.black)
        shade(u,z+.721,.878,.72)
        block(u,z+.721,.405,.405)
      }
      box(X+.711,.904,z,.356,.014,.261,m.trim).rotation.y=.15
      rod([X+.641,.921,z-.064],[X+.83,.921,z+.036],.007,m.black)
      for(let k=0;k<6;k++)box(X-.23+.054*k,1.033+.035*sin(k*1.31),z-.075,.05,.011,.008,0x99fbae)
    }
  }
  for(let i=-2;i<=2;i++){
    const x=1.228*i
    box(x,1.128,-15.899,1.205,2.256,.548,0x637579)
    for(let j=0;j<3;j++){
      const y=.963+j*.412
      box(x,y,-16.18,1.12,.372,.042,0x354a51)
      for(let k=-2;k<=2;k++){
        cylinder(x+k*.192,y-.083,-16.238,.048,.185,j===1?m.gold:m.steel)
        cylinder(x+k*.192,y+.03,-16.238,.022,.065,m.black)
      }
      box(x,y-.184,-16.231,1.106,.035,.173,m.trim)
    }
    block(x,-15.955,1.202,.739)
  }
}

function studio(b,block){
  const {box,ball,cylinder,rod,group,plane,shade,sign,m}=b
  const sketches=Array.from({length:7},(_,i)=>new T.MeshStandardMaterial({map:drawn(512,640,(c,w,h)=>{
    const rand=seeded(1632+i),color=i%2===1
    c.fillStyle=['#f1eadb','#e7e1ce','#fffaec'][i%3];c.fillRect(0,0,w,h)
    c.fillStyle=color?'#9999784a':'#87785d1a'
    c.fillRect(0,377,w,h-377)
    c.save()
    if(i%3===1){c.translate(w,0);c.scale(-1,1)}
    c.translate((i%3-1)*21,11*i-40)
    const shadow=(x,y,a,b,shade)=>{
      c.save();c.translate(x,y);c.scale(a,b);c.beginPath();c.arc(0,0,1,0,PI*2)
      const g=c.createRadialGradient(-.43,-.5,.02,-.3,-.39,1.48)
      g.addColorStop(0,'#fffaee');g.addColorStop(.84,shade);g.addColorStop(1,'#aba89e')
      c.fillStyle=g;c.fill();c.restore()
    }
    c.fillStyle='#887f7144';c.beginPath();c.ellipse(292,448,185,33,-.11,0,PI*2);c.fill()
    if(i===0||i===3||i===4){
      shadow(226,325,118,118,color?'#867762':'#696057')
    }else if(i===1||i===2){
      c.fillStyle=color?'#375955':'#706d64'
      c.beginPath();c.moveTo(166,154);c.lineTo(249,154);c.bezierCurveTo(202,258,358,274,268,426)
      c.bezierCurveTo(255,454,167,451,148,422);c.bezierCurveTo(57,274,217,249,166,154);c.fill()
      c.fillStyle='#fcf7e677';c.beginPath();c.ellipse(156,307,12,43,.31,0,2*PI);c.fill()
      c.fillStyle='#323e41';c.fillRect(165,151,86,11)
    }else{
      for(const [face,tone] of [[[102,266,235,308,235,458,102,413],'#dad1bd'],[[235,308,314,274,314,423,235,458],'#817363'],[[102,266,172,234,314,274,235,308],'#fff9ed']]){
        c.fillStyle=tone;c.beginPath()
        for(let j=0;j<face.length;j+=2)c.lineTo(face[j],face[j+1])
        c.fill()
      }
      shadow(211,197,71,71,'#8b837a')
    }
    shadow(339,407,68,68,color?'#973629':'#514d48')
    if(i%3)shadow(219,448,41,41,color?'#b9771c':'#777066')
    c.restore()
    for(let j=0;j<3600;j++){
      const x=rand()*w,y=rand()*h
      c.strokeStyle=rand()>.5?'#302b2423':'#fff9ee56'
      c.beginPath();c.moveTo(x,y);c.lineTo(x+3+rand()*14,y-rand()*21);c.stroke()
    }
  })}))
  box(0,1.958,10.987,6.16,2.077,.1,m.wood)
  box(0,1.958,11.044,6.024,1.941,.033,0x956c43)
  sign('光影与形体',0,2.627,11.073,2.379,.32,'#ffeaca','','STKaiti')
  for(let i=-3;i<=3;i++){
    plane(i*.792,1.833,11.075,.674,.843,sketches[i+3]).rotation.z=.032*sin(i*37)
    ball(i*.792,2.212,11.079,.025,m.red,8)
  }
  box(0,.774,13.52,2.771,.112,1.079,m.wood,.023)
  for(const x of [-1.21,1.21])for(const z of [13.119,13.923])box(x,.364,z,.074,.73,.074,m.wood)
  box(0,.836,13.52,2.769,.019,1.074,0x778b85)
  box(.724,1.068,13.51,.449,.45,.451,0xf9f6eb).rotation.y=.481
  ball(.644,1.507,13.493,.219,m.trim,34)
  ball(-.128,1.087,13.74,.242,m.trim,36)
  const path=[[.117,0],[.135,.022],[.111,.045],[.224,.176],[.24,.323],[.184,.433],[.091,.523],[.084,.664],[.112,.687],[.108,.709],[.089,.707],[.067,.634],[.069,.56]]
  const porcelain=new T.MeshStandardMaterial({color:0x396365,roughness:.205,side:T.DoubleSide})
  b.put(new T.LatheGeometry(path.map(v=>new T.Vector2(...v)),48),porcelain,-.721,.844,13.438)
  for(let j=0;j<3;j++)ball(.36-j*.323,.931,13.911,.089,[0xb6341d,0xef9924,0x98aa49][j]).scale.y=.925
  block(0,13.52,2.78,1.086);shade(0,13.52,4.412,2.28)
  for(const d of [-1,1])for(let j=0;j<3;j++){
    const x=d*(1.779+.287*(2-j)),z=15.88+j*1.556
    group(x,0,z,-d*(.674-.175*j),()=>{
      for(const s of [-1,1])rod([s*.35,.025,.28],[s*.142,1.67,-.084],.033,m.wood)
      rod([0,.025,-.585],[0,1.536,-.112],.036,m.wood)
      box(0,1.236,0,.773,1.013,.046,m.desk).rotation.x=-.214
      plane(0,1.236,.029,.672,.84,sketches[2*j+(d>0?1:0)]).rotation.x=-.214
      box(0,1.662,-.053,.126,.057,.038,m.steel)
      box(0,.704,.141,.905,.046,.153,m.wood)
      b.part('PenCup',.324,.728,.158).scale.setScalar(.837)
      for(let k=0;k<3;k++)rod([.122,.741+k*.008,.155],[.293,.741+k*.008,.169],.005,m.desk)
      for(let k=0;k<4;k++)box(-.319+.09*k,.737,.182,.075,.027,.046,[0x872817,0x194964,0xf3d05b,m.trim][k])
      box(0,.416,.838,.388,.05,.388,m.desk,.014)
      for(const a of [-1,1])for(const t of [-1,1])box(a*.154,.196,.838+t*.154,.038,.392,.038,m.wood)
      shade(0,.211,1.71,2.49)
    })
    block(x, z+.195,1.305,1.536)
  }
  for(let i=-2;i<=2;i++){
    const x=i*1.285
    box(x,.427,20.761,1.264,.853,.59,m.wood)
    box(x,.868,20.761,1.278,.049,.611,m.desk)
    for(const s of [-1,1]){
      box(x+s*.307,.454,20.453,.588,.724,.042,m.desk)
      box(x+s*.095,.598,20.418,.046,.133,.039,m.steel)
    }
    cylinder(x,.985,20.628,.083,.192,porcelain)
    for(let j=-3;j<=3;j++)rod([x,.931,20.628],[x+j*.051,1.273+sin(j*7)*.058,20.616],.008,m.wood)
    block(x,20.761,1.265,.647)
  }
}

function geography(b,block){
  const {m,group,box,ball,rod,sign,cylinder,put,plane}=b
  const earth=drawn(2048,1024,(c,w,h)=>{
    const water=c.createLinearGradient(0,0,0,h)
    water.addColorStop(0,'#badcdb');water.addColorStop(.34,'#267eb2')
    water.addColorStop(.69,'#206897');water.addColorStop(1,'#bfdbd3')
    c.fillStyle=water;c.fillRect(0,0,w,h)
    const base=c.createLinearGradient(0,0,0,h)
    for(const [t,color] of [[0,'#e0d8b4'],[.21,'#759059'],[.35,'#eace86'],[.52,'#71a064'],[.63,'#ccb475'],[.74,'#99ac6e'],[.88,'#ebede8']])base.addColorStop(t,color)
    c.fillStyle=base;c.lineWidth=1.576;c.strokeStyle='#204c57'
    for(const {geometry} of land.features){
      c.beginPath()
      for(const ring of geometry.coordinates){
        for(const [x,y] of ring)c.lineTo((x+180)*w/360,(90-y)*h/180)
        c.closePath()
      }
      c.fill('evenodd');c.stroke()
    }
    c.strokeStyle='#e7f4fc72';c.lineWidth=1
    for(let x=0;x<=24;x++)for(let y=0;y<=12;y++)c.strokeRect(x*w/24,y*h/12,w/24,h/12)
  })
  const planet=new T.MeshStandardMaterial({map:earth,roughness:.48})
  const atlas=new T.MeshStandardMaterial({map:earth,roughness:.78})
  // The pair of reliefs faces the windows on the viewer's right.
  const region=drawn(1024,768,(c,w,h)=>{
    const crop=[(69+180)/360*2048,32/180*1024,79/360*2048,49/180*1024]
    c.drawImage(earth.image,...crop,0,0,w,h)
    c.globalCompositeOperation='overlay'
    for(const [x,y,r,tone] of [[.254,.546,.331,'#ad3512'],[.473,.554,.224,'#fb8322'],[.689,.589,.245,'#49974b'],[.399,.26,.203,'#d7a541']]){
      const g=c.createRadialGradient(x*w,y*h,0,x*w,y*h,r*w)
      g.addColorStop(0,tone);g.addColorStop(1,tone+'00')
      c.fillStyle=g;c.fillRect(0,0,w,h)
    }
  })
  const east=new T.MeshStandardMaterial({map:region,bumpMap:region,bumpScale:.037})
  group(0,0,-5.346,PI,()=>{
    for(const d of [-1,1]){
      box(d*1.674,1.776,0,3.342,2.439,.128,m.wood)
      box(d*1.674,1.776,.073,3.259,2.35,.05,0xead7ac)
      plane(d*1.674,1.685,.107,3.116,2.029,d===1?east:atlas)
      sign(d===1?'东 亚 地 形':'世 界 地 形',d*1.674,2.821,.108,1.627,.19,'#523826','','STKaiti')
      for(let j=0;j<7;j++){
        const z=.054+.05*cos(j*PI)
        box(d*(3.38+j*.087),1.722,z,.104,3.333,.151,j%2?m.valance:m.velvet)
      }
    }
  })
  sign('地 理 实 验 室',0,2.621,-15.359,2.87,.326,'#324757','','STKaiti')
  const globe=(x,y,z,r)=>{
    group(x,y,z,0,()=>{
      cylinder(0,.043,0,r*.61,.086,m.bronze,r*.457)
      cylinder(0,.102,0,.029,.107,m.gold)
      const cy=r*1.14+.132
      group(0,cy,0,0,rot=>{
        rot.rotation.z=-.409
        ball(0,0,0,r,planet,42).rotation.y=2.97
        put(new T.TorusGeometry(r*1.096,.012,7,66,PI),m.gold,0,0,0,[0,0,PI/2])
        rod([0,-r*1.102,0],[0,r*1.102,0],.01,m.gold)
      })
    })
  }
  for(const side of [-1,1]){
    const x=side*3.207
    box(x,.41,-10.221,1.141,.82,5.045,m.wood)
    box(x,.819,-10.221,1.21,.071,5.127,m.bronze)
    block(x,-10.221,1.26,5.194)
    for(let i=0;i<6;i++){
      const z=-12.312+i*.824
      box(x-side*.581,.419,z,.037,.676,.758,m.desk)
      box(x-side*.628,.607,z,.064,.033,.186,m.steel)
      group(x-side*.61,.681,z,-side*PI/2,()=>{
        box(0,0,0,.548,.152,.028,0x344e50)
        sign(['经纬网','地轴倾角','昼夜变化','山脊','山谷','鞍部'][i],0,0,.016,.492,.111,'#fff4c9')
      })
      if(i<3)globe(x,.862,z,.167+(i%3)*.052)
      else{
        box(x,.967,z,.842,.222,.72,0xe9bd52)
        for(let j=-2;j<=2;j++){
          const r=.179+.038*cos(i*2-j)
          cylinder(x+.115*j,1.071+r*.57,z+.136*sin(j),r,r*1.334,0xb5612c,.023,8)
        }
      }
    }
  }
  cylinder(-1.467,.42,-13.52,.371,.84,m.wood,.267)
  cylinder(-1.467,.87,-13.52,.811,.087,m.bronze,.818,36)
  globe(-1.467,.915,-13.52,.449)
  block(-1.467,-13.52,1.648,1.648)
  box(-1.681,.424,-8.032,1.47,.842,2.46,m.wood)
  box(-1.681,.879,-8.032,1.567,.075,2.52,m.trim)
  block(-1.681,-8.032,1.59,2.59)
  const rand=seeded(810)
  const relief=new T.PlaneGeometry(1.38,2.32,62,96).rotateX(-PI/2)
  const p=relief.attributes.position,colors=[]
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i)
    const ridge=Math.exp(-6*(x+.267*sin(z*4))**2-1.28*z*z)
    const height=.04+ridge*(.422+.077*sin(x*18+z*22)+.024*rand())
    const edge=Math.min(.69-Math.abs(x),1.16-Math.abs(z))
    p.setY(i,height*Math.min(1,edge*21))
    const index=Math.min(5,Math.floor(height*11.2))
    new T.Color([0x416994,0x658549,0xa3ab57,0xcaad6d,0xad7053,0xe9eae4][index]).toArray(colors,3*i)
  }
  relief.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  relief.computeVertexNormals()
  put(relief,new T.MeshStandardMaterial({vertexColors:true}),-1.681,.919,-8.032)
  const glass=new T.MeshStandardMaterial({transparent:true,depthWrite:false,roughness:.067,metalness:.45,
    color:0xd0f4ff,opacity:.304,envMap:m.window.envMap,envMapIntensity:1.069,side:T.DoubleSide})
  for(const [x,z,r,h] of [[.161,-9.613,.829,1.049],[1.961,-6.913,.551,.612]]){
    group(x,0,z,0,()=>{
      cylinder(0,h-.026,0,r+.063,.05,m.bronze,r+.063,48)
      cylinder(0,h,0,r,.013,trim,r,48)
      put(new T.SphereGeometry(r,46,19,0,2*PI,0,PI/2),glass,0,h,0)
      for(let j=0;j<8;j++)put(new T.TorusGeometry(r,.0031,4,44,PI),m.steel,0,h,0,[0,j*PI/8,0])
      for(const y of [.29,.533,.762])put(new T.TorusGeometry(r*Math.sqrt(1-y*y),.0036,4,48),m.steel,0,h+y*r,0,[PI/2,0,0])
      if(h>1){
        for(let i=0;i<3;i++)group(0,0,0,i*PI*2/3,()=>{
          rod([0,h-.054,r*.77],[0,.125,r*.716],.022,m.black)
          rod([0,.115,r*.716],[0,.021,r*.874],.024,m.black)
          rod([0,.214,r*.716],[0,h-.11,r*.41],.012,m.black)
          put(new T.TorusGeometry(.115,.014,6,29),m.black,0,h-.159,r*.644,[0,PI/2,0])
        })
      }else{
        put(new T.SphereGeometry(r,32,14,0,2*PI,PI/2,PI/2),0x255188,0,h-.034,0)
        cylinder(0,.08,0,.257,.16,m.gold,.139)
      }
      globe(0,h+.007,0,r*.298)
      b.shade(0,0,r*2.961,r*2.961)
    })
    block(x,z,2*r+.098,2*r+.098)
  }
  {
    const x=-1.564,z=-11.49
    box(x,.816,z,1.201,.082,1.998,m.wood)
    for(const d of [-1,1])for(const k of [-1,1])cylinder(x+d*.532,.397,z+k*.93,.029,.793,m.black)
    for(const d of [-1,1])for(const k of [-1,0,1])globe(x+d*.297,.861,z+k*.611,.126+(.047+.044*d)*cos(k))
    block(x,z,1.23,1.999)
    b.shade(x,z,2.192,3.482)
  }
}
