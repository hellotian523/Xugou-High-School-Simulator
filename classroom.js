import * as T from 'three'
import {wing} from './campus.js'
import land from './land.json'
import {drawn,seeded} from './model.js'

const {PI,sin,cos}=Math
const skirt=0x72a399, trim=0x426461, enamel=0x48657b

export function teachingInterior(b,block,board){
  const {box,group,m,sign,rod,cylinder,ball}=b
  const {floor:h,foot,top,stairZ:z}=wing
  const fans=[]
  // The open stair shares the building's south entrance and north gallery.
  box(-3.2,-.104,z,7,.205,5.65,m.tile)
  for(const d of [-1,1]){
    const edge=z+d*2.81
    box(-1.094,h,edge,10.64,2*h,.19,m.plaster)
    box(-2.77,.604,edge-d*.113,6.91,1.208,.037,skirt)
    box(-5.25,1.416,z+d*2.16,2.3,2.832,1.24,m.facade)
    box(-6,1.53,z+d*1.421,.146,3.071,.154,m.steel)
    const side=z+d*1.723
    box(-.23,1.979,side,7.22,3.98,.161,m.plaster)
    block(-1.2,side,10,.151)
    rod([foot,1.037,side-d*.128],[top,h+1.037,side-d*.128],.04,m.steel)
    for(let j=0;j<10;j++){
      const u=j/9
      rod([foot+(top-foot)*u,h*u+.138,side-d*.128],[foot+(top-foot)*u,h*u+1.037,side-d*.128],.025,m.steel)
    }
    box(.08,5.693,side,7.94,3.273,.16,m.plaster)
    const mid=-5.21
    box(mid,3.494,edge-d*.14,1.178,.097,.17,m.steel)
  }
  box(-6,3.319,z,.345,.571,5.735,m.facade)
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
  for(const d of [-1,1])sign('二层　←　高一（6）班',4.487+d*.192,h+2.89,z,3.18,.49,'#ffffff','#245270').rotation.y=d*PI/2
  group(0,h,0,0,()=>{
    // Real window openings in the south wall. The trees outside are the courtyard trees.
    for(const origin of [0,-10.34]){
      box(0,-.122,origin,9.14,.245,10.34,m.tile)
      box(0,3.604,origin,9.35,.23,10.52,m.plaster)
      box(-4.602,.478,origin,.243,.956,10.37,m.facade)
      box(-4.602,3.21,origin,.243,.618,10.37,m.facade)
      box(-4.472,.443,origin,.045,.886,10.33,skirt)
      box(-4.498,.957,origin,.497,.067,10.33,m.tile)
      box(-4.416,.075,origin,.081,.15,10.33,m.granite)
      rod([-4.272,3.154,origin-5.096],[-4.272,3.154,origin+5.096],.028,m.steel)
      for(let j=0;j<4;j++)windowBay(b,origin+(j-1.5)*2.534,j)
      for(const x of [-2.82,0,2.82])for(const k of [-1,0,1]){
        const z=origin+k*3.07
        for(const d of [-1,1])cylinder(x+d*.476,3.404,z,.008,.22,m.steel)
        box(x,3.278,z,1.283,.093,.248,0xbec6c5)
        for(const d of [-1,1])rod([x-.589,3.21,z+.064*d],[x+.589,3.21,z+.064*d],.023,m.light)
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
      hallWall(b,block,origin)
    }
    for(const [z,d] of [[-15.51,1],[-5.17,1],[5.17,-1]]){
      box(0,1.74,z,9.15,3.496,.17,m.plaster)
      block(0,z,9.15,.17)
      for(const a of z===-5.17?[-1,1]:[d]){
        box(0,.504,z+.093*a,9.08,1.008,.036,skirt)
        box(0,.074,z+.109*a,9.1,.148,.044,m.granite)
        box(0,1.016,z+.104*a,9.1,.033,.043,trim)
      }
    }
    board()
    rearWall(b)
    geography(b,block)
    gallery(b,block)
  })
  return time=>{for(const [i,fan] of fans.entries())fan.rotation.y=time*(4.56+i*.13)}
}

function windowBay(b,z,i){
  const {box,m,put}=b
  box(-4.599,1.927,z-1.215,.24,2.001,.159,m.facade)
  box(-4.599,1.927,z+1.215,.24,2.001,.154,m.facade)
  for(const j of [-1,0,1])box(-4.499,1.916,z+j*1.14,.085,1.947,.062,m.trim)
  for(const y of [1.017,2.474,2.887])box(-4.499,y,z,.085,.069,2.333,m.trim)
  for(let j=-5;j<=5;j++)box(-4.661,1.824,z+j*.205,.017,1.608,.019,m.steel)
  for(const d of [-1,1]){
    const cloth=new T.PlaneGeometry(.53,2.383,24,9),v=cloth.attributes.position
    for(let p=0;p<v.count;p++){
      const u=v.getX(p)/.53+.5, y=v.getY(p)
      const pull=Math.exp(-(((y+.295)*1.57)**2))
      v.setXYZ(p,.068*cos(u*9*PI)+.146*pull,y+.023*cos(u*PI*9),d*(.65+u*.52+pull*.26*(1-u)))
    }
    cloth.computeVertexNormals()
    const fabric=b.mat(i===2?0x264d82:0x365886)
    fabric.side=T.DoubleSide
    put(cloth,fabric,-4.247,1.931,z)
    box(-4.08,1.638,z+d*1.047,.19,.077,.306,0x334368)
  }
  box(-4.323,.476,z,.176,.614,1.944,0xdbdfdb)
  for(let j=-12;j<=12;j++)box(-4.217,.487,z+j*.074,.064,.532,.039,m.trim)
}

function hallWall(b,block,z){
  const {box,m,group,sign,rod}=b
  for(const [u,l] of [[-4.773,.794],[0,6.017],[4.773,.794]]){
    box(4.546,1.744,z+u,.172,3.494,l,m.plaster)
    box(4.54,.491,z+u,.218,.982,l,skirt)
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
  const name=z===0?'高一（6）班':'地理教室'
  box(5.085,2.667,z+2.712,1.117,.324,.086,0x174779)
  for(const d of [-1,1])sign(name,5.085,2.667,z+2.712+d*.048,1.036,.255,'#ffffff','#1e506f').rotation.y=d>0?0:PI
}

function rearWall(b){
  const {group,box,sign,m,ball}=b
  group(0,0,5.048,PI,()=>{
    box(0,1.946,0,4.961,1.69,.056,m.steel)
    box(0,1.944,.036,4.839,1.584,.029,0x1b4340)
    sign('青 春 留 言 板',0,2.394,.055,2.086,.326,'#ffefac','','STKaiti')
    const rng=seeded(418)
    for(let i=0;i<23;i++){
      const x=(i%8-3.5)*.546+rng()*.11,y=2.084-Math.floor(i/8)*.364
      group(x,y,.073,0,g=>{
        g.rotation.z=(rng()-.5)*.238
        box(0,0,0,.323,.273,.012,[0xffd49e,0x9dc1cd,0xdcc9da,0xf9e8b5][i%4])
        ball(0,.12,.012,.018,m.red,8)
        for(let j=0;j<4;j++)box(0,.048-j*.04,.01,.18+rng()*.074,.005,.003,0x7a6962)
      })
    }
    sign('高一年级  ·  六班',0,3.075,.019,2.764,.266,'#2c4e62')
    for(const d of [-1,1]){
      box(3.436*d,1.952,.039,1.146,1.699,.077,trim)
      box(3.436*d,1.942,.084,1.03,1.581,.019,0xfaf6e5)
      sign(d<0?'每周课表':'班级公约',3.436*d,2.473,.106,.848,.156,'#164967')
      for(let j=0;j<10;j++)box(3.436*d,2.266-j*.103,.097,.859,.012,.015,0x879da0)
    }
  })
}

function gallery(b,block){
  const {m,group,box,sign,rod}=b
  box(6.306,-.151,-3.69,3.868,.302,59.334,m.tile)
  box(6.306,3.611,-3.69,3.868,.246,59.334,m.facade)
  box(8.105,.358,-3.69,.248,.716,59.34,m.facade)
  box(8.105,.741,-3.69,.33,.075,59.34,m.granite)
  for(let j=0;j<3;j++)rod([8.112,.857+j*.153,-33.3],[8.112,.857+j*.153,25.93],.029,m.steel)
  for(let i=-8;i<=6;i++){
    const z=i*3.956-1.21
    box(8.056,1.7,z,.386,3.412,.431,m.facade)
    box(6.31,3.311,z,3.589,.212,.362,m.plaster)
    box(6.31,3.165,z,1.183,.081,.238,m.light)
    for(let j=1;j<=3;j++)box(8.109,.966,z+j*.976,.051,.437,.045,m.steel)
  }
  for(const [z,d] of [[-24.517,18.1],[18.491,15.32]]){
    box(0,3.72,z,9.13,14.81,d,m.facade)
    block(0,z,9.12,d)
    for(let u=z-d*.5+2.36;u<z+d*.5-1;u+=4.58){
      box(4.626,1.207,u,.142,2.418,1.35,enamel)
      box(4.711,1.716,u,.036,.737,.954,m.glass)
      box(4.734,1.068,u+.489,.061,.039,.198,m.steel)
      box(4.621,1.876,u+1.817,.218,1.068,1.78,m.trim)
      box(4.74,1.876,u+1.817,.033,.965,1.693,m.window)
    }
  }
  for(const z of [-1.002,-11.32]){
    group(4.683,1.901,z,PI/2,()=>{
      box(0,0,0,2.767,1.293,.064,m.steel)
      box(0,0,.042,2.67,1.217,.038,0x27666e)
      sign(z< -5?'学科天地':'年级公告',0,.423,.069,1.041,.213,'#ffefd1')
      for(let i=0;i<5;i++){
        const x=(i-2)*.486
        box(x,-.119,.067,.412,.692,.013,0xfdfaf4)
        for(let j=0;j<7;j++)box(x,.051-.07*j,.078,.327,.009,.004,0x798484)
        box(x,.153,.078,.25,.022,.004,0xc32924)
      }
    })
  }
  for(const z of [-20.28,17.92]){
    box(6.217,1.052,z,3.568,2.114,.156,m.facade)
    box(6.217,2.812,z,3.568,1.425,.164,m.window)
    for(const d of [-1,1]){
      box(6.217+d*.586,1.185,z,1.162,2.372,.211,trim)
      box(6.217+d*.586,1.617,z,.768,.84,.243,m.window)
    }
    sign('年级办公室',6.217,2.555,z-Math.sign(z)*.156,1.23,.251,'#ffffff','#215268').rotation.y=z<0?0:PI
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
  box(0,1.913,-15.361,6.414,2.332,.116,m.wood)
  plane(0,1.893,-15.291,6.245,2.196,atlas)
  sign('地 理 实 验 室',0,3.255,-15.296,2.48,.247,'#324757')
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
    box(x,.819,-10.221,1.21,.071,5.127,trim)
    block(x,-10.221,1.26,5.194)
    for(let i=0;i<6;i++){
      const z=-12.312+i*.824
      box(x-side*.581,.419,z,.037,.676,.758,m.desk)
      box(x-side*.628,.607,z,.064,.033,.186,m.steel)
      globe(x,.862,z,.208+(i%3)*.039)
    }
  }
  cylinder(-.26,.42,-13.39,.371,.84,m.wood,.267)
  cylinder(-.26,.87,-13.39,.861,.087,trim,.868,36)
  globe(-.26,.924,-13.39,.546)
  block(-.26,-13.39,1.692,1.69)
  for(const x of [-1.159,1.245]){
    box(x,.424,-9.717,1.47,.842,2.46,m.wood)
    box(x,.879,-9.717,1.567,.075,2.52,m.trim)
    block(x,-9.717,1.59,2.59)
  }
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
  put(relief,new T.MeshStandardMaterial({vertexColors:true}),-1.16,.919,-9.717)
  ball(1.245,1.385,-9.717,.231,m.gold)
  cylinder(1.245,1.156,-9.717,.027,.464,m.steel)
  for(let j=0;j<4;j++){
    const r=.364+j*.201
    put(new T.TorusGeometry(r,.009,5,58),m.steel,1.245,1.385,-9.717,[-1.07,0,0]).scale.x=.62
    ball(1.245+cos(j*2.21)*r*.62,1.385+sin(j*2.21)*r*.48,-9.717-sin(j*2.21)*r*.877,.042+.015*j,j===2?planet:m.bronze)
  }
}
