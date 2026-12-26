import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {drawn,seeded} from './model.js'
import {planter} from './details.js'
import {basket} from './sports.js'
import {swimmingPool} from './pool.js'

const {PI,cos,sin}=Math,blue=0x266580,rail=0xadbabe,padding=0x204a60

// Match the rise and span of curvedRoof. A suspended lattice follows the same arch.
function shell(b,block,pool,glass){
  const {m,box,rod,sign,group,plane,shade}=b
  const roof=x=>11.58+4.774*(1-(x/38)**2)
  const skin=new T.PlaneGeometry(75,40,48,1),p=skin.attributes.position
  for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i),roof(p.getX(i)),p.getY(i))
  skin.computeVertexNormals()
  b.put(skin,0xd0d4d0,0,0,0)
  for(const z of [-18.96,-12.64,-6.32,0,6.32,12.64,18.96]){
    for(let i=-12;i<12;i++){
      const a=i*3.115,c=a+3.115,x=(a+c)/2
      for(const y of [.17,1.389])rod([a,roof(a)-y,z],[c,roof(c)-y,z],.101,rail,.101,8)
      for(const u of [a,c])rod([u,roof(u)-.17,z],[x,roof(x)-1.41,z],.046,rail,.046,7)
      if(z<18.9&&i%2===0)rod([a,roof(a)-1.389,z],[a,roof(a)-1.389,z+6.32],.062,rail,.062,8)
      if(Math.abs(z)>18){
        const h=roof(x)-11.36
        box(x,11.36+h/2,z*1.041,3.12,h+.394,.239,0xc3c9c9)
      }else if((i+1)%3===0){
        const h=roof(x)-1.61
        box(x,h,z,1.513,.194,.713,padding)
        box(x,h-.112,z,1.42,.048,.637,m.head)
        for(const d of [-1,1])rod([x+d*.531,h,z],[x+d*.531,h+.37,z],.023,m.black)
      }
    }
  }
  for(let i=-12;i<=12;i++)box(i*3.115,roof(i*3.115)-.043,0,.111,.111,39.84,rail)
  for(const d of [-1,1]){
    for(const long of [true,false]){
      const span=long?74.59:39.56,n=long?22:11,step=span/n
      group(long?0:37.318*d,0,long?19.736*d:0,long?(d<0?0:PI):-d*PI/2,()=>{
        for(let i=0;i<3;i++){
          const y=i*3.822,low=i?y-.692:0,high=y+.91
          const door=!long&&d>0&&!i
          if(!door)box(0,(low+high)/2,0,span,high-low,.26,m.plaster)
          else for(const a of [-1,1])box(a*11.302,.455,0,16.956,.91,.26,m.plaster)
          if(i)box(0,low+.347,.1,span,.128,.161,blue)
          if(!i&&!door){
            box(0,.402,.144,span,.804,.063,pool?m.facade:blue)
            box(0,.807,.173,span,.098,.079,pool?blue:padding)
          }
          box(0,high-.015,.086,span,.091,.351,m.trim)
          for(let j=0;j<n;j++){
            const u=(j-(n-1)/2)*step
            if(door&&Math.abs(u)<3)continue
            plane(u,y+2.021,0,step-.309,2.229,glass)
            for(const h of [.938,2.514,3.11])box(u,y+h,.011,step,.067,.103,m.trim)
            for(const a of [-1,1])box(u+a*step*.142,y+2.023,.032,.059,2.222,.095,m.trim)
          }
        }
        box(0,11.291,0,span,1.076,.294,m.plaster)
        for(let j=0;j<=n;j++){
          const u=(j-n/2)*step
          const base=!long&&d>0&&Math.abs(u)<2?3.108:0
          box(u,5.907+base/2,.046,.429,11.814-base,.409,m.plaster)
          if(!base){
            box(u,.725,.091,.449,1.45,.42,pool?m.facade:padding)
            shade(u,.34,2,.95)
          }
        }
      })
    }
  }
  // East doors face the campus road. A short glazed vestibule filters the daylight.
  function doorway(x,span){
    group(x,0,0,-PI/2,()=>{
      for(const d of [-1,1]){
        const w=span/2-1.123,c=(span/2+1.123)/2*d
        plane(c,1.551,0,w,3.102,glass)
        box(c,1.097,0,w,.087,.092,blue)
        for(const u of [1.127,2.867,span/2])box(d*u,1.583,0,.074,3.166,.137,m.steel)
        block(x,c,.168,w)
      }
      box(0,2.541,0,span,.081,.133,m.steel)
      box(0,3.142,0,span,.107,.128,m.steel)
      box(0,2.845,0,1.22,.332,.102,padding)
      box(0,3.044,0,.053,.16,.043,m.steel)
      sign('安全出口',0,2.842,.064,1.12,.263,'#ffffff','#237255','Microsoft YaHei',true)
    })
  }
  doorway(37.253,5.78)
  doorway(27.281,10.1)
  for(const d of [-1,1]){
    const z=d*12.422
    box(27.28,1.919,z,.278,3.838,14.751,pool?m.facade:m.plaster)
    box(27.119,.658,z,.071,1.314,14.772,blue)
    block(27.28,z,.366,14.76)
    for(let i=0;i<4;i++){
      const v=d*(6.701+3.34*i)
      group(27.474,0,v,PI/2,()=>{
        box(0,1.92,0,1.406,1.917,.111,m.steel)
        box(0,1.92,.072,1.348,1.842,.043,m.cream)
        sign((pool?['入馆须知','游泳常识','场地公约','开放时间']:['入馆须知','篮球社团','文明观赛','器材借用'])[i],0,2.569,.098,1.04,.192,'#1f536f')
        for(let j=0;j<10;j++)box(0,2.29-j*.114,.102,j%4?1.016:.817,.018,.009,rail)
      })
    }
  }
  box(27.28,3.49,0,.301,.754,10.126,padding)
  box(32.36,3.899,0,10.301,.181,39.52,m.plaster)
  for(const z of [-16,-12,-8,-4,0,4,8,12,16])box(32.48,3.786,z,.286,.052,1.687,m.head)
  sign(pool?'游  泳  馆':'体  育  馆',27.45,3.491,0,3.187,.556,'#ffefcc','','STKaiti').rotation.y=PI/2
  for(const d of [-1,1]){
    const x=30.62,z=4.08*d
    planter(b,x,z,false,0,1.58)
    block(x,z,.887,.887)
  }
}

function parquet(fitness){
  const rand=seeded(728),w=fitness?10.2:54,d=39.36
  const map=drawn(fitness?512:2048,1536,(c,W,H)=>{
    c.scale(W/w,H/d)
    c.fillStyle='#8d6036';c.fillRect(0,0,w,d)
    for(let z=0;z<d;z+=.137)for(let x=-rand()*1.63;x<w;){
      const length=1.113+rand()*1.314,t=rand()
      c.fillStyle='hsl('+(30+t*5)+' 54% '+((fitness?43:52)+13*rand())+'%)'
      c.fillRect(x+.009,z+.004,length-.009,.133)
      for(let i=0;i<5;i++){
        c.fillStyle=rand()<.45?'#ffe4ba2d':'#64381d1a'
        c.fillRect(x+rand()*length*.29,z+rand()*.115,length*(.3+.398*rand()),.017)
      }
      x+=length
    }
    if(fitness)return
    c.translate(21,d/2)
    c.strokeStyle='#fff5dd';c.lineWidth=.064
    c.fillStyle='#006673db'
    c.fillRect(-15.697,-9.212,31.394,1.72);c.fillRect(-15.697,7.492,31.394,1.72)
    c.fillRect(-15.697,-7.495,1.7,14.99);c.fillRect(13.997,-7.495,1.7,14.99)
    c.strokeRect(-14,-7.5,28,15)
    c.beginPath();c.moveTo(0,-7.5);c.lineTo(0,7.5);c.stroke()
    function arc(x,r,a=0,b=2*PI){
      c.beginPath();c.arc(x,0,r,a,b);c.stroke()
    }
    arc(0,1.8)
    for(const s of [-1,1]){
      c.save();c.scale(s,1)
      c.fillStyle='#0c7774bf';c.fillRect(-14,-2.45,5.8,4.9)
      c.strokeRect(-14,-2.45,5.8,4.9)
      arc(-8.2,1.8,-PI/2,PI/2)
      c.setLineDash([.246,.225]);arc(-8.2,1.8,PI/2,1.5*PI);c.setLineDash([])
      arc(-12.425,1.25,-PI/2,PI/2)
      const a=Math.asin(6.6/6.75)
      arc(-12.425,6.75,-a,a)
      for(const d of [-1,1]){
        c.beginPath();c.moveTo(-14,6.6*d);c.lineTo(-12.425+6.75*cos(a),6.6*d);c.stroke()
        for(const x of [-12.25,-11.4,-10.55,-9.7])c.strokeRect(x,d*2.45,.033,.143*d)
      }
      c.restore()
    }
    c.fillStyle='#134c55'
    c.scale(.01,.01)
    c.font='bold 108px STKaiti, KaiTi, serif'
    c.textAlign='center';c.textBaseline='middle';c.fillText('徐 中',0,2)
  })
  return new T.MeshStandardMaterial({map,roughness:.36,bumpMap:map,bumpScale:.003,envMapIntensity:.36})
}

function bleachers(b,block,pool){
  const {box,part,shade,m}=b
  for(const d of [-1,1])for(const x of (pool?[-25.1,-15.55,-6,3.55,13.1]:[-19.56,-10.52,-1.48,7.56])){
    const rows=pool?3:6
    for(let i=0;i<rows;i++){
      const z=(18.737-i*.889)*d,h=(rows-i)*.344
      box(x,h/2,z,8.97,h,.897,m.limestone)
      box(x,h-.026,z-d*.422,8.97,.057,.086,blue)
      box(x,h+.221,z,7.493,.066,.083,m.black)
      for(let k=-6;k<=6;k++){
        const u=x+.572*k
        part('MouldedSeat',u,h-.101,z,d<0?0:PI)
        if(k%3===0)box(u,h+.112,z,.078,.224,.077,m.black)
      }
      for(const s of [-1,1])box(x+s*4.12,h-.26,z-.669*d,.71,.173,.45,m.limestone)
    }
    block(x,d*(19.21-.445*rows),9.01,.89*rows+.48)
    shade(x,d*(19.1-.88*rows),11.11,3.029)
  }
}

function tableTennis(b,block){
  const {group,box,rod,ball,cylinder,shade,plane,m}=b
  const net=drawn(512,64,c=>{
    c.fillStyle='#202c36'
    for(let x=0;x<512;x+=4)c.fillRect(x,0,1,64)
    for(let y=0;y<64;y+=4)c.fillRect(0,y,512,1)
  })
  const cloth=new T.MeshStandardMaterial({map:net,side:T.DoubleSide,alphaTest:.18})
  box(19.64,.003,0,14.292,.006,38.294,0x397367)
  for(const x of [16.041,19.2,22.359])for(const z of [-11.56,-5.78,5.78,11.56]){
    group(x,0,z,0,()=>{
      box(0,.731,0,1.525,.058,2.74,0x245e95)
      box(0,.761,0,.006,.004,2.74,m.trim)
      for(const d of [-1,1]){
        box(d*.752,.761,0,.02,.004,2.74,m.trim)
        box(0,.761,d*1.36,1.525,.004,.02,m.trim)
        box(0,.645,d*.909,1.371,.123,.061,padding)
        for(const s of [-1,1]){
          const a=d*.577,v=s*.908
          box(a,.361,v,.067,.633,.068,blue)
          rod([a,.17,v],[a,.643,v*.33],.026,blue)
          cylinder(a,.051,v,.047,.056,m.black,.047,8).rotation.z=PI/2
        }
        box(.882*d,.828,0,.026,.255,.036,m.black)
        box(.817*d,.732,0,.148,.052,.062,m.black)
        shade(0,1.006*d,2.639,1.753,.015)
        const u=.33*d,v=d*1.06
        group(u,.777,v,d*.418,()=>{
          cylinder(0,0,0,.085,.017,m.wood,.085,16)
          cylinder(0,.011,0,.081,.006,d<0?m.red:m.black,.081,16)
          box(0,0,-.097,.033,.021,.141,m.desk)
        })
      }
      plane(0,.843,0,1.784,.152,cloth)
      box(0,.921,0,1.792,.012,.01,m.trim)
      ball(.23,.785,-.844,.02,m.trim,12)
    })
    block(x,z,1.717,2.741)
  }
}

function court(b,block,glass){
  const {m,box,plane,rod,sign,shade,group,put,ball}=b
  plane(0,0,0,54,39.36,parquet(false),[-PI/2,0,0])
  for(const d of [-1,1]){
    const x=-6+14*d
    basket(b,x,0,-d*PI/2,glass)
    block(x+1.48*d,0,2.193,1.02)
    shade(x+1.313*d,0,4.054,2.061)
    for(const a of [-1,1]){
      const u=-6+d*11.26,z=11.577*a
      b.part('Bench',u,0,z,a>0?PI:0)
      shade(u,z,3.043,1.468)
      block(u,z,2.077,.651)
    }
    const z=d*18.996
    group(-6,6.42,z,d<0?0:PI,()=>{
      for(const side of [-1,1])box(side*1.791,0,-.468,.197,1.33,.774,m.black)
      box(0,0,0,5.656,2.681,.361,m.black)
      box(0,0,.188,5.48,2.539,.039,0x15222a)
      sign('徐 沟 中 学',0,.789,.212,3.363,.564,'#ffeac4','','STKaiti',true)
      sign('主 队          客 队',0,.176,.212,4.923,.328,'#f1f5eb','#15222a','Microsoft YaHei',true)
      for(const a of [-1,0,1])sign(a?'00':'10:00',a*1.821,-.616,.219,a?1.383:2.135,.852,'#ff7d45','','Consolas',true)
    })
  }
  for(const d of [-1,1]){
    const x=-5+5.63*d,z=11.917
    group(x,0,z,0,()=>{
      for(const s of [-1,1])for(const a of [-1,1]){
        rod([s*.808,.073,a*.173],[s*.808,1.313,a*.173],.021,m.steel)
        for(const y of [.157,.578,.999])rod([-.822,y,a*.137],[.822,y,a*.137],.021,m.steel)
      }
      for(let j=0;j<3;j++)for(let i=-2;i<=2;i++){
        const u=i*.315,y=.21+.421*j
        ball(u,y,0,.124,0xb45424,14)
        for(let k=0;k<3;k++)put(new T.TorusGeometry(.124,.003,4,22),m.black,u,y,0,[0,k*1.047,.191*i])
      }
    })
    block(x,z,1.71,.422)
    shade(x,z,2.786,1.239)
  }
  tableTennis(b,block)
}

function training(b,block,compact){
  const {m,box,group,rod,shade,plane,sign,part,cylinder}=b
  const wall=m.plaster.clone(),walnut=0x8d533b,cx=-32.11
  wall.color.set(0xc1866f)
  plane(cx,.003,0,10.23,39.34,parquet(true),[-PI/2,0,0])
  for(const [z,length] of [[-4.137,31.17],[16.916,5.62]]){
    box(-27,1.962,z,.211,3.924,length,m.cream)
    box(-27.113,1.862,z,.048,3.724,length,wall)
    box(-27.149,.097,z,.061,.194,length,walnut)
    box(-26.861,.631,z,.072,1.262,length,padding)
    block(-27,z,.353,length)
  }
  for(const z of [11.449,14.106])box(-27,1.294,z,.345,2.588,.126,walnut)
  box(-27,3.286,12.777,.293,1.384,2.676,m.cream)
  for(const y of [0,PI])sign(y?'篮球馆':'健 身 房',-27+(y?-.16:.16),3.133,12.777,1.933,.407,'#23536b','','STKaiti').rotation.y=PI/2+y
  const grid=drawn(256,256,c=>{
    c.fillStyle='#19191b';c.fillRect(0,0,256,256)
    for(let i=0;i<8;i++){
      c.fillStyle='#4b4846';c.fillRect(0,i*32,256,3);c.fillRect(i*32,0,3,256)
      c.fillStyle='#2c282b';c.fillRect(0,i*32+2,256,2);c.fillRect(i*32+2,0,2,256)
    }
  })
  grid.wrapS=grid.wrapT=T.RepeatWrapping
  const panels=new T.MeshStandardMaterial({map:grid});panels.userData.tile=1.48
  box(cx,3.923,0,10.307,.221,39.379,panels)
  const poolOfLight=drawn(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64)
    g.addColorStop(0,'#ffcb77ad');g.addColorStop(.429,'#ffb44f4d');g.addColorStop(1,'#ffab3600')
    c.fillStyle=g;c.fillRect(0,0,128,128)
  })
  const glint=new T.MeshBasicMaterial({map:poolOfLight,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  for(const z of [-14,-7,0,7,14]){
    for(const d of [-1,1]){
      box(cx+2.831*d,3.748,z,1.021,.131,5.212,m.trim)
      box(cx,3.748,z+2.141*d,4.642,.131,.929,m.trim)
      for(const x of [cx-2.817,cx,cx+2.817]){
        cylinder(x,3.668,z+2.169*d,.174,.035,m.gold,.167,16)
        cylinder(x,3.644,z+2.169*d,.12,.034,m.head,.12,16)
        plane(x,.014,z+2.16*d,3.67,3.678,glint,[-PI/2,0,0])
      }
    }
  }
  for(const s of [-1,1]){
    box(cx+s*4.916,3.719,0,.147,.283,38.491,walnut)
    for(const z of [-14.24,-7.12,0,7.12,14.24])shade(cx+4.868*s,z,1.8,16,.016)
  }
  const fabric=b.mat(0xb4d6e8).clone()
  Object.assign(fabric,{transparent:true,opacity:.49,depthWrite:false,side:T.DoubleSide})
  for(let j=-5;j<=5;j++){
    const z=j*39.56/11
    const cloth=new T.PlaneGeometry(3.059,2.602,76,2),p=cloth.attributes.position
    for(let k=0;k<p.count;k++)p.setZ(k,.051*sin(42*p.getX(k)))
    cloth.computeVertexNormals()
    b.put(cloth,fabric,-36.987,2.163,z,[0,PI/2,0],false)
    box(-37.027,.452,z,.173,.667,2.027,rail)
    for(let k=-9;k<=9;k++)box(-36.917,.458,z+k*.1,.058,.538,.064,m.trim)
    box(-36.934,1.855,z+1.793,.239,3.714,.421,wall)
  }

  for(const d of [-1,1]){
    const z=19.315*d
    box(cx,1.923,z,10.06,3.849,.138,wall)
    box(cx,.104,z-d*.085,10.06,.208,.082,walnut)
    block(cx,z,10.083,.188)
  }
  for(const z of [-4.62,-2.82,9.622,11.422]){
    for(const d of [-1,0,1])part('MouldedSeat',-36.514,0,z+d*.534,PI/2)
    box(-36.501,.243,z,.093,.142,1.544,m.black)
    for(const d of [-1,1])box(-36.501,.13,z+d*.664,.461,.26,.064,m.black)
    block(-36.52,z,.672,1.564)
    shade(-36.51,z,1.668,2.734)
  }
  for(const [name,x,z,w,d,yaw] of [
    ['AirBike',-34.29,10.4,.662,1.091,-.721],['SpinBike',-29.819,10.294,.662,1.091,-2.391],
    ['WeightStation',-34.237,5.234,1.599,1.715,.412],['WeightStation',-34.394,-4.218,1.622,1.699,PI/2],
    ['PressBench',-29.121,3.533,1.807,1.161,.976],['PressBench',-29.124,.38,1.81,1.161,.976],
    ['AirBike',-34.31,-11.834,.668,1.098,-.411],['SpinBike',-34.135,-15.318,.668,1.098,-.498]
  ]){
    part(name,x,.004,z,yaw)
    block(x,z,Math.max(w,1.042),d)
    shade(x,z,2.64*w,1.876*d,.021)
    if(name.endsWith('Bike'))for(const u of [-.44,.417])shade(x+sin(yaw)*u,z+cos(yaw)*u,.941,.456,.022)
  }
  for(const z of [-6.4,-11.7]){
    const x=-28.92
    cylinder(x,.213,z,.448,.406,m.black,.343)
    cylinder(x,.506,z,.098,.398,m.black)
    cylinder(x,1.279,z,.281,1.292,m.red,.27,24)
    for(const y of [.652,1.834])cylinder(x,y,z,.291,.108,m.black,.288,24)
    shade(x,z,2.105,2.232)
    block(x,z,.93,.93)
  }
  for(const z of [-.123,7.368]){
    const x=-34.52
    for(const s of [-1,1])box(x+s*.202,.52,z,.063,.065,2.46,m.black)
    for(const d of [-1,1])box(x,.263,z+d*1.06,.51,.514,.066,padding)
    for(let j=-3;j<=3;j++){
      const r=.11+.006*j,v=z+j*.316
      rod([x-.27,.648,v],[x+.27,.648,v],.024,m.steel)
      for(const s of [-1,1])cylinder(x+s*.196,.65,v,r,.095,m.black,r,10).rotation.z=PI/2
    }
    shade(x,z,1.452,3.629)
    block(x,z,.69,2.587)
  }
  const mirror=new Reflector(new T.PlaneGeometry(8.321,2.927),{
    color:0xd2ccba,textureWidth:compact?384:960,textureHeight:compact?256:576,clipBias:.002,multisample:0
  })
  if(compact)mirror.getRenderTarget().texture.type=T.UnsignedByteType
  box(cx,1.831,-19.179,8.451,3.049,.085,m.steel)
  mirror.position.set(cx,1.831,-19.119)
  mirror.visible=false
  return mirror
}

export function standInterior(b,block,key){
  const {box,m,part,cylinder,ball,shade}=b
  const store=key==='podiumNorth',d=store?-1:1
  block(2.903,1.627*d,1.421,.075)
  for(const z of [-2.591,0,2.591])box(0,2.127,z,1.394,.09,.33,m.light)
  for(const s of [-1,1]){
    const z=s*3.854
    part('Bench',.01,0,z,s>0?PI:0)
    block(.01,z,2.421,.805)
  }
  if(store){
    for(const z of [-1.757,1.757]){
      for(const s of [-1,1])box(-2.824,.884,z+s*1.514,.723,1.743,.061,m.steel)
      for(const y of [.258,.751,1.244]){
        box(-2.824,y,z,.691,.063,3.017,m.metalPanel)
        box(-2.481,y+.071,z,.033,.122,3.017,0x276284)
        for(let i=-4;i<=4;i++){
          const a=z+.323*i
          ball(-2.763,y+.165,a,.133,z>0?0xc76732:m.trim)
          cylinder(-2.763,y+.165,a,.135,.009,0x344037,.135,14)
        }
      }
      block(-2.824,z,.754,3.094)
      shade(-2.814,z,1.309,3.687)
    }
    for(const z of [-1.811,-.953,-.095,.763,1.621])b.part('LockerPair',-1.236,0,z,PI/2)
    block(-1.236,-.095,.551,4.359)
  }else{
    for(const z of [-1.81,.31,2.43])part('LockerPair',-3,0,z,PI/2)
    for(const z of [-1.81,.31,2.43])block(-3,z,.563,.903)
    box(-.887,.769,0,1.171,.071,3.551,m.desk)
    for(const s of [-1,1])box(-.887,.371,s*1.496,.996,.742,.111,m.steel)
    block(-.887,0,1.178,3.552)
    for(let i=-1;i<=1;i++){
      part('Chair',.157,0,i*1.154,PI/2)
      block(.157,i*1.154,.589,.589)
      box(-.538,.823,i*1.154,.369,.025,.269,m.trim)
    }
  }
}
export function sportsInterior(b,block,key,compact){
  const pool=key==='pool'
  const glass=new T.MeshStandardMaterial({color:0xbceafa,roughness:.12,metalness:.29,transparent:true,opacity:.207,depthWrite:false,side:T.DoubleSide})
  shell(b,block,pool,glass)
  bleachers(b,block,pool)
  b.box(32.289,-.066,0,10.579,.132,39.561,b.m.tile)
  if(pool)return swimmingPool(b,block,compact)
  court(b,block,glass)
  const mirror=training(b,block,compact)
  b.bake()
  b.root.add(mirror)
  // The studio mirror and floor reflection never render one another.
  if(compact)return {mirror}
  const finish=new Reflector(new T.PlaneGeometry(39.99,26.99),{
    textureWidth:640,textureHeight:384,multisample:0,clipBias:.001,
    shader:{
      ...Reflector.ReflectorShader,
      fragmentShader:`
        uniform sampler2D tDiffuse;
        varying vec4 vUv;
        void main(){
          vec2 uv=vUv.xy/vUv.w;
          vec3 reflected=vec3(0.);
          for(int i=-2;i<=2;i++)reflected+=texture2D(tDiffuse,uv+vec2(0.,.0045*float(i))).rgb;
          gl_FragColor=vec4(.2*reflected,.12);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    }
  })
  finish.material.transparent=true;finish.material.depthWrite=false
  finish.position.set(-7,.004,0);finish.rotation.x=-PI/2
  finish.visible=false
  b.root.add(finish)
  return {mirror,finish}
}
