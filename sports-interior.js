import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {drawn,seeded} from './model.js'
import {basket} from './sports.js'
import {mainCourt} from './campus.js'
import {swimmingPool} from './pool.js'
import {gymRooms} from './gym.js'

const {PI,cos,sin}=Math,blue=0x266580,rail=0xadbabe,padding=0x204a60

function poolFoyer(b,block){
  const {m,box,sign,group,plane}=b
  for(const d of [-1,1]){
    box(37.298,2.96,d*3.2,.062,.288,1.151,m.steel)
    sign('安全出口',37.261,2.96,d*3.2,1.12,.263,'#ffffff','#237255','Microsoft YaHei',true).rotation.y=-PI/2
    for(const s of [-1,1])block(36.903,d*3.2+s*1.115,1.052,.087)
  }
  // The deck and steps meet beyond the glass doors.
  box(37.751,-.077,0,.764,.154,12.446,m.tile)
  const wave=new T.MeshStandardMaterial({map:drawn(1024,256,(c,w,h)=>{
    c.fillStyle='#114669';c.fillRect(0,0,w,h)
    for(const [i,color] of ['#226885','#45b4bf'].entries()){
      c.fillStyle=color;c.beginPath();c.moveTo(0,h)
      for(let x=0;x<=w;x+=4)c.lineTo(x,209+20*i+23*Math.sin(x*.005+i))
      c.lineTo(w,h);c.fill()
    }
  })})
  const tile=m.sandstone.clone()
  tile.color.set(0xc1c6c9)
  box(27.279,3.263,0,.276,1.135,2.255,tile)
  box(27.35,2.643,0,.522,.14,2.535,0x154868)
  sign('泳　池',27.429,3.035,0,1.018,.352,'#effafa','#184663').rotation.y=PI/2
  box(28.284,.013,0,1.716,.025,2.256,0x397197)
  for(const d of [-1,1]){
    const z=d*10.449
    box(27.28,1.919,z,.278,3.838,18.65,tile)
    box(27.276,.56,z,.326,1.12,18.65,0x86aebb)
    box(27.28,1.12,z,.365,.052,18.65,padding)
    box(27.35,1.29,d*1.195,.522,2.58,.14,0x154868)
    block(27.29,z,.48,18.65)
    for(const x of [29.427,34.31])box(x,.006,d*10.638,.046,.009,18.143,blue)
    const benchZ=d*6.665
    for(const u of [-1.88,0,1.88])box(36.42,.22,benchZ+u,.416,.44,.138,0x47535c)
    for(let j=-1;j<=1;j++)box(36.42+j*.142,.459,benchZ,.132,.063,4.19,m.wood)
    block(36.42,benchZ,.45,4.22)
    if(d<0){
      plane(27.477,2.152,-5.363,6.442,1.61,wave,[0,PI/2,0])
      sign('←  徐 沟 中 学   游 泳 馆',27.49,2.286,-5.363,5.759,.68,'#fbfcf3','','STKaiti').rotation.y=PI/2
    }else{
      box(27.8,.115,4.201,.66,.23,4.909,padding)
      for(let j=0;j<9;j++)for(let k=0;k<3;k++){
        const v=2.026+j*.543,y=.493+k*.55
        box(27.81,y,v,.64,.542,.536,k?j%2?0x6597af:0x79a9ba:0xc3d7da)
        box(28.152,y+.01,v+.156,.048,.137,.051,padding)
        for(let a=0;a<3;a++)box(28.136,y+.13+.029*a,v,.014,.012,.108,0x43596d)
      }
      block(27.817,4.201,.72,4.919)
    }
    for(let i=0;i<4;i++){
      const v=d*(10.023+2.526*i)
      group(27.474,0,v,PI/2,()=>{
        box(0,2.059,0,1.4,1.663,.088,m.steel)
        box(0,2.059,.056,1.344,1.603,.033,m.cream)
        sign(['入馆须知','游泳常识','场地公约','开放时间'][i],0,2.607,.076,1.04,.192,'#1f536f')
        for(let j=0;j<10;j++)box(0,2.328-j*.092,.084,j%4?1.016:.817,.018,.009,rail)
      })
    }
  }
  box(32.36,3.899,0,10.301,.181,39.52,m.plaster)
  for(const x of [30.1,34.53])for(let j=-5;j<=5;j++){
    box(x,3.746,j*3.473,.397,.122,1.336,0x434e58)
    box(x,3.679,j*3.473,.333,.023,1.261,m.head)
  }
}

function parquet(fitness){
  const rand=seeded(728),w=fitness?12.65:41,d=fitness?12.17:mainCourt.depth
  const map=drawn(fitness?768:2048,fitness?768:1536,(c,W,H)=>{
    c.scale(W/w,H/d)
    c.fillStyle=fitness?'#8d6036':'#5c3437';c.fillRect(0,0,w,d)
    if(fitness)for(let z=0;z<d;z+=.137)for(let x=-rand()*1.63;x<w;){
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
    const {xs,halfLength:L,halfWidth:B,freeThrow,overhang}=mainCourt
    const arc=(x,r,a=0,b=2*PI)=>{c.beginPath();c.arc(x,0,r,a,b);c.stroke()}
    c.strokeStyle='#e5e4d8';c.lineWidth=.047
    for(const x of xs){
      c.save();c.translate(27+x,d/2);c.rotate(PI/2)
      c.fillStyle='#244747';c.fillRect(-L,-B,L*2,B*2)
      c.fillStyle='#672e34';c.beginPath();c.arc(0,0,1.32,0,PI*2);c.fill()
      c.strokeRect(-L,-B,L*2,B*2)
      c.beginPath();c.moveTo(0,-B);c.lineTo(0,B);c.stroke()
      arc(0,1.32)
      for(const s of [-1,1]){
        c.save();c.scale(s,1)
        c.fillRect(-L,-1.98,freeThrow,3.96)
        c.strokeRect(-L,-1.98,freeThrow,3.96)
        arc(-L+freeThrow,1.51,-PI/2,PI/2)
        c.setLineDash([.23,.2]);arc(-L+freeThrow,1.51,PI/2,1.5*PI);c.setLineDash([])
        arc(-L+overhang,1.05,-PI/2,PI/2)
        const a=Math.asin(4.54/5.18)
        arc(-L+overhang,5.18,-a,a)
        for(const side of [-1,1]){
          c.beginPath();c.moveTo(-L,4.54*side);c.lineTo(-L+overhang+5.18*cos(a),4.54*side);c.stroke()
          for(let j=0;j<4;j++)c.strokeRect(-L+1.75+.85*j,side*1.98,.033,.143*side)
        }
        c.restore()
      }
      c.restore()
    }
  })
  return new T.MeshStandardMaterial({map,roughness:fitness?.36:.5,bumpMap:map,bumpScale:.003,envMapIntensity:fitness?.36:.19})
}

function bleachers(b,block){
  const {box,part,shade,m}=b
  for(const d of [-1,1])for(const x of [-25.1,-15.55,-6,3.55,13.1]){
    const rows=3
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
  for(const x of [16.041,19.2,22.359,25.518])for(const z of [-5.78,5.78]){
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
  const {m,box,plane,shade}=b
  plane(-6.5,.002,mainCourt.z,41,mainCourt.depth,parquet(false),[-PI/2,0,0])
  for(const x of mainCourt.xs)for(const d of [-1,1]){
    const z=mainCourt.z+d*mainCourt.halfLength
    basket(b,x,z,d>0?PI:0,glass,0x82272b,'indoor')
    block(x,z+1.44*d,1.02,2.13)
    shade(x,z+1.34*d,1.929,3.433)
  }
  for(const d of [-1,1]){
    const x=-2.96,z=d<0?-24.96:10.27
    for(const s of [-1,1])box(x+s*.704,.212,z,.085,.424,.421,m.black)
    for(const y of [.44,.71])box(x,y,z+(y>.5?d*.195:0),2.06,y>.5?.383:.082,y>.5?.067:.495,0x488475)
    block(x,z,2.06,.507)
    shade(x,z,2.95,1.23)
  }
}

function training(b,block,compact){
  const {m,box,rod,shade,plane,part,cylinder}=b
  // Equipment is documented, placement in the east wing remains provisional.
  const wall=m.plaster.clone(),walnut=0x8d533b,cx=31,cz=-19.485
  wall.color.set(0xc1866f)
  plane(cx,.004,cz,12.65,12.17,parquet(true),[-PI/2,0,0])
  box(24.782,1.862,cz,.048,3.724,12.04,wall)
  box(24.816,.097,cz,.061,.194,12.04,walnut)
  const grid=drawn(256,256,c=>{
    c.fillStyle='#19191b';c.fillRect(0,0,256,256)
    for(let i=0;i<8;i++){
      c.fillStyle='#4b4846';c.fillRect(0,i*32,256,3);c.fillRect(i*32,0,3,256)
      c.fillStyle='#2c282b';c.fillRect(0,i*32+2,256,2);c.fillRect(i*32+2,0,2,256)
    }
  })
  grid.wrapS=grid.wrapT=T.RepeatWrapping
  const panels=new T.MeshStandardMaterial({map:grid});panels.userData.tile=1.48
  box(cx,3.923,cz,12.62,.221,12.04,panels)
  const poolOfLight=drawn(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64)
    g.addColorStop(0,'#ffcb77ad');g.addColorStop(.429,'#ffb44f4d');g.addColorStop(1,'#ffab3600')
    c.fillStyle=g;c.fillRect(0,0,128,128)
  })
  const glint=new T.MeshBasicMaterial({map:poolOfLight,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  for(const z of [cz-2.962,cz+2.962]){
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
    box(cx+s*5.966,3.719,cz,.147,.283,12.01,walnut)
    shade(cx+5.868*s,cz,1.8,14,.016)
  }
  const fabric=b.mat(0xb4d6e8).clone()
  Object.assign(fabric,{transparent:true,opacity:.49,depthWrite:false,side:T.DoubleSide})
  for(let j=-1;j<=1;j++){
    const z=cz+j*3.957
    const cloth=new T.PlaneGeometry(3.468,2.602,76,2),p=cloth.attributes.position
    for(let k=0;k<p.count;k++)p.setZ(k,.051*sin(42*p.getX(k)))
    cloth.computeVertexNormals()
    b.put(cloth,fabric,37.105,2.163,z,[0,-PI/2,0],false)
    box(37.099,.452,z,.173,.667,2.027,rail)
    for(let k=-9;k<=9;k++)box(36.991,.458,z+k*.1,.058,.538,.064,m.trim)
    box(37.089,1.855,z+1.978,.239,3.714,.321,wall)
  }

  box(cx,1.923,-25.418,12.48,3.849,.138,wall)
  box(cx,.104,-25.332,12.48,.208,.082,walnut)
  block(cx,-25.418,12.48,.188)
  for(const z of [-16.37,-18.49,-20.62,-22.68]){
    for(const d of [-1,0,1])part('MouldedSeat',36.511,0,z+d*.534,-PI/2)
    box(36.501,.243,z,.093,.142,1.544,m.black)
    for(const d of [-1,1])box(36.501,.13,z+d*.664,.461,.26,.064,m.black)
    block(36.52,z,.672,1.564)
    shade(36.51,z,1.668,2.734)
  }
  for(const [name,x,z,w,d,yaw] of [
    ['AirBike',26.1,-17.3,.662,1.091,-.721],['SpinBike',26.1,-15.19,.662,1.091,-.721],
    ['WeightStation',26.6,-23.23,1.599,1.715,.412],['WeightStation',34.81,-23.14,1.622,1.699,-PI/2],
    ['PressBench',34.28,-17.34,1.807,1.161,.976],['PressBench',34.28,-19.92,1.81,1.161,.976],
    ['AirBike',28.24,-19.56,.668,1.098,-.411],['SpinBike',28.24,-21.33,.668,1.098,-.498]
  ]){
    part(name,x,.004,z,yaw)
    block(x,z,Math.max(w,1.042),d)
    shade(x,z,2.64*w,1.876*d,.021)
    if(name.endsWith('Bike'))for(const u of [-.44,.417])shade(x+sin(yaw)*u,z+cos(yaw)*u,.941,.456,.022)
  }
  for(const [x,z] of [[28.94,-23.82],[35.52,-14.79]]){
    cylinder(x,.213,z,.448,.406,m.black,.343)
    cylinder(x,.506,z,.098,.398,m.black)
    cylinder(x,1.279,z,.281,1.292,m.red,.27,24)
    for(const y of [.652,1.834])cylinder(x,y,z,.291,.108,m.black,.288,24)
    shade(x,z,2.105,2.232)
    block(x,z,.93,.93)
  }
  for(const [x,z] of [[25.50,-20.04],[31.72,-22.86]]){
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
  box(cx,1.831,-25.293,8.451,3.049,.085,m.steel)
  mirror.position.set(cx,1.831,-25.233)
  mirror.visible=false
  return mirror
}

export function standInterior(b,block,key){
  const {box,m,part,cylinder,ball,shade}=b
  if(key==='roundHouse'){
    for(const side of [-1,1]){
      box(0,.064,side*2.951,13.73,.128,.081,m.granite)
      box(side*6.808,.064,-2.01,.081,.128,1.876,m.granite)
      box(side*6.808,.064,2.01,.081,.128,1.876,m.granite)
    }
    box(-6.808,.064,0,.081,.128,2.144,m.granite)
    return
  }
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
export function sportsInterior(b,block,key,compact,ground=[]){
  const pool=key==='pool'
  const glass=new T.MeshStandardMaterial({color:0xbceafa,roughness:.12,metalness:.29,transparent:true,opacity:.207,depthWrite:false,side:T.DoubleSide})
  if(pool){
    poolFoyer(b,block)
    bleachers(b,block)
    b.box(32.289,-.066,0,10.579,.132,39.561,b.m.tile)
    return swimmingPool(b,block,compact)
  }
  const upper=gymRooms(b,block,glass,tableTennis)
  court(b,block,glass)
  const mirror=training(b,block,compact)
  b.bake()
  b.root.add(mirror)
  // The studio mirror and floor reflection never render one another.
  if(compact)return {mirror,floors:[ground,upper]}
  const finish=new Reflector(new T.PlaneGeometry(40.65,mainCourt.depth-.46),{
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
  finish.position.set(-6.5,.027,mainCourt.z);finish.rotation.x=-PI/2
  finish.visible=false
  b.root.add(finish)
  return {mirror,finish,floors:[ground,upper]}
}
