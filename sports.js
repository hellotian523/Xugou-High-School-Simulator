import * as T from 'three'
import {field} from './campus.js'
import {flatBlock} from './living.js'
import {drawn,seeded} from './model.js'
import {calligraphy,entry} from './details.js'

const {PI,cos,sin}=Math
function surfacing(base,rough=.86){
  const rand=seeded(base)
  const map=drawn(512,512,(c,w,h)=>{
    c.fillStyle='#eeeeee';c.fillRect(0,0,w,h)
    for(let j=0;j<86000;j++){
      c.fillStyle=rand()<.4?'#ffffff86':'#281d1823'
      c.fillRect(rand()*w,rand()*h,rand()*2+.4,rand()*2+.4)
    }
  })
  map.wrapS=map.wrapT=T.RepeatWrapping
  return new T.MeshStandardMaterial({color:base,map,bumpMap:map,bumpScale:.071,roughness:rough})
}
function oval(b,x,z,r,half,width,count,base){
  const {m,box,put}=b
  const band=(inner,outer,y,mat)=>{
    for(const d of [-1,1]){
      const geom=new T.RingGeometry(inner,outer,120,1,d<0?0:PI,PI)
      if(mat.map){
        const {uv,position:p}=geom.attributes
        for(let i=0;i<uv.count;i++)uv.setXY(i,p.getX(i)/5,-p.getY(i)/5)
      }
      put(geom,mat,x,y,z+d*half,[-PI/2,0,0],false)
      const straight=box(x+d*(inner+outer)/2,y-.012,z,outer-inner,.024,half*2,mat)
      straight.castShadow=false
    }
  }
  base.userData.tile=5
  const outer=r+width*count
  // Evaluate the distance to a lane in metres. Integrate the stripe over a
  // fragment so lanes don't break into dots at the scale of the whole campus.
  base.onBeforeCompile=shader=>{
    shader.uniforms.trackShape={value:new T.Vector4(x,z,r,half)}
    shader.uniforms.trackSpacing={value:width}
    shader.vertexShader='varying vec2 vTrack;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\n vTrack=(modelMatrix * vec4(transformed,1.0)).xz;'
    )
    shader.fragmentShader='varying vec2 vTrack;uniform vec4 trackShape;uniform float trackSpacing;\n'+shader.fragmentShader.replace(
      '#include <map_fragment>',
      `#include <map_fragment>
       vec2 track=abs(vTrack-trackShape.xy);
       float metres=length(vec2(track.x,max(0.,track.y-trackShape.w)))-trackShape.z;
       float laneNo=metres/trackSpacing;
       float dist=abs(fract(laneNo+.5)-.5)*trackSpacing;
       float pixel=max(.001,fwidth(metres));
       float coverage=clamp((.034-dist)/pixel+.5,0.,1.)-clamp((-.034-dist)/pixel+.5,0.,1.);
       coverage=mix(coverage,.068/trackSpacing,smoothstep(.48,1.34,pixel));
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.87,.862,.815),coverage);`
    )
  }
  base.customProgramCacheKey=()=> 'track-lines'
  band(r-.246,outer+.446,.057,base)
  for(const d of [-1,1]){
    const X=x+d*(outer+r)/2
    for(const offset of [-half+4.395,half-1.39])box(X,.067,z+offset,width*count,.011,.116,m.trim)
    for(let j=0;j<count;j++){
      const abscissa=d*(r+(j+.5)*width)
      for(let i=0;i<3;i++)box(x+abscissa,.066,z+half-5-i*6,.29,.017,.054,i===1?0xeeb238:m.trim)
      b.group(x+abscissa,0,z-half+5.679,d===1?0:PI,()=>{
        const number=b.sign(String(j+1),0,.078,0,width*.69,1.329,'#f9f6ea','','Arial')
        number.rotation.x=-PI/2
      })
    }
  }
}
function football(b){
  const {x,z}=field
  const {m,box,rod,plane}=b
  const rand=seeded(132)
  const turf=drawn(1360,2100,(c,w,h)=>{
    for(let i=0;i<22;i++){
      c.fillStyle=i%2===0?'#73983f':'#305d3f'
      c.fillRect(0,i*h/22,w,h/22+.6)
    }
    for(let i=0;i<309000;i++){
      c.fillStyle=rand()<.5?'#d6eaa52c':'#12362d45'
      c.fillRect(rand()*w,rand()*h,1+rand()*1.7,1+rand()*3)
    }
    c.strokeStyle='#f6faf4';c.fillStyle='#f6f5ea';c.lineWidth=4.8
    c.strokeRect(2,2,w-4,h-4);c.fillRect(0,h/2-2,w,4)
    c.beginPath();c.arc(w/2,h/2,183,0,PI*2);c.stroke()
    c.beginPath();c.arc(w/2,h/2,7.5,0,PI*2);c.fill()
    for(let i=0;i<2;i++){
      for(const d of [-1,1]){
        c.beginPath();c.arc(d<0?0:w,0,20,d<0?0:PI/2,d<0?PI/2:PI);c.stroke()
      }
      c.translate(w/2,0)
      c.strokeRect(-403,0,806,330);c.strokeRect(-183,0,366,110)
      c.beginPath();c.arc(0,220,5.2,0,PI*2);c.fill()
      c.beginPath();c.arc(0,220,183,.643,PI-.643);c.stroke()
      c.translate(w/2,h);c.rotate(PI)
    }
  })
  const grass=new T.MeshStandardMaterial({map:turf,roughness:.91})
  plane(x,.069,z,68,105,grass,[-PI/2,0,0])
  for(const d of [-1,1]){
    const Z=z+52.5*d,B=Z+2.226*d
    for(const side of [-1,1]){
      const X=x+side*3.66
      rod([X,.048,Z],[X,2.492,Z],.063,m.trim)
      rod([X,2.492,Z],[X,.06,B],.043,m.trim)
      rod([X,.083,Z],[X,.083,B],.05,m.trim)
    }
    rod([x-3.66,2.492,Z],[x+3.66,2.492,Z],.063,m.trim)
    for(let i=0;i<=49;i++)rod([x-3.65+i*.149,2.48,Z],[x-3.65+i*.149,.069,B],.0073,m.trim,.0073,4)
    for(let i=0;i<19;i++){
      const y=2.44-i*.132,line=Z+(2.49-y)*.914*d
      rod([x-3.65,y,line],[x+3.65,y,line],.0073,m.trim,.0073,4)
    }
    for(const s of [-1,1]){
      const X=x+34*s
      rod([X,0,Z],[X,1.67,Z],.02,m.trim)
      box(X+.165,1.504,Z,.344,.256,.02,0xeacf42)
    }
  }
}

function mural(b){
  const map=drawn(2048,384,(c,w,h)=>{
    c.fillStyle='#f6f1e7';c.fillRect(0,0,w,h)
    for(const [i,color] of ['#69add2','#2878b4','#8cc9cf'].entries()){
      c.fillStyle=color;c.beginPath();c.moveTo(770,95+68*i)
      c.bezierCurveTo(1040,265+48*i,1190,14+76*i,1490,140+67*i)
      c.quadraticCurveTo(1780,283+i*46,w,172+35*i)
      c.bezierCurveTo(1620,387,1390,57+i*66,1111,234+i*42)
      c.quadraticCurveTo(963,313+31*i,770,95+68*i);c.fill()
    }
    c.lineCap='round';c.lineJoin='round'
    for(const [x,y,s,color] of [[102,267,.67,'#5b94b9'],[209,252,.88,'#699e66'],[1739,213,1.48,'#bf4354'],[1916,241,.9,'#e79e42']]){
      c.save();c.translate(x,y);c.scale(s,s);c.fillStyle=c.strokeStyle=color
      c.beginPath();c.arc(31,-100,13,0,2*PI);c.fill()
      for(const [width,path] of [[27,[[19,-73],[-13,-19]]],[14,[[-54,-42],[-17,-76],[38,-42],[71,-76]]],[19,[[-94,-15],[-50,9],[-12,-21],[42,-10],[24,45]]]]){
        c.lineWidth=width;c.beginPath()
        for(const [u,v] of path)c.lineTo(u,v)
        c.stroke()
      }
      c.restore()
    }
    c.fillStyle='#155390';c.font='italic bold 87px "Microsoft YaHei", sans-serif'
    c.fillText('生命不息',317,158);c.fillText('运动不止',395,259)
    c.font='bold 26px "Microsoft YaHei", sans-serif'
    c.textAlign='center';c.textBaseline='middle'
    for(const [i,tone] of ['#ba4769','#dc7734','#358557','#2865aa'].entries()){
      const x=1050+130*i,y=[148,115,111,138][i]
      c.fillStyle=tone;c.beginPath();c.arc(x,y,53,0,2*PI);c.fill()
      c.fillStyle='#fff';c.fillText(['健康','激情','自律','自强'][i],x,y)
    }
  })
  b.plane(0,4.29,-3.296,17.12,3.21,new T.MeshStandardMaterial({map}))
}

function bleachers(b,env){
  const {box,rod,group,m,sign}=b
  const west=field.x-51.877,east=field.x+51.8
  const palette=[0x99cee4,0xf1c36e,0xf197a6]
  const yellow=palette[1]
  function tier(x,width,rows,index){
    const color=palette[index%3],front=rows*.329
    for(let k=0;k<rows;k++){
      const y=(k+1)*.316,z=front-(k+.5)*.658
      box(x,y/2,z,width,y,.658,color)
      box(x,y-.021,z+.328,width,.042,.021,color)
    }
    box(x,rows*.158+.376,-front-.117,width,rows*.316+.752,.226,yellow)
    box(x,rows*.316+.782,-front-.118,width,.061,.259,yellow)
  }
  group(west,0,field.z,PI/2,()=>{
    const wall=0xffde8b
    for(const d of [-1,1]){
      for(let j=0;j<6;j++)tier(d*(13.6+j*6.8),6.8,11,j)
      for(let k=0;k<15;k++){
        const h=(k+1)*.172,z=3.51-k*.296
        box(d*9.55,h/2,z,1.3,h,.296,wall)
        if(k%3===0)box(d*10.12,h+.455,z,.041,.911,.041,m.steel)
      }
      for(const y of [.57,.92])rod([d*10.12,y+.129,3.588],[d*10.12,y+2.609,-.68],.034,m.steel)
      box(d*9.55,1.29,-2.213,1.3,2.58,2.864,wall)
      const x=d*5.27
      for(const [a,c] of [[0,.927],[2.81,4.401],[6.139,6.626],[8.514,8.9]])
        box(d*(a+c)/2,1.219,3.576,c-a,2.438,.175,wall)
      box(x,2.336,3.589,1.756,.2,.195,wall)
      for(const t of [-1,1])box(x+t*.833,1.182,3.651,.087,2.144,.174,0x587080)
      box(x,2.246,3.656,1.731,.086,.172,0x587080)
      box(x+d*.807,1.182,2.921,.06,2.108,1.389,0x87b4cf)
      box(x+d*.728,1.091,2.423,.146,.295,.061,m.steel)
      sign(d>0?'器材室':'准备室',x-d*1.57,1.841,3.676,1.052,.354,'#fff','#276284')
      for(const u of [1.87,7.57]){
        box(d*u,.785,3.577,1.891,1.57,.167,wall)
        box(d*u,2.387,3.577,1.891,.112,.167,wall)
        for(const t of [-1,1]){
          box(d*u+t*.9,1.951,3.667,.102,.781,.105,m.trim)
          box(d*u,1.951+t*.367,3.667,1.856,.073,.105,m.trim)
        }
        b.plane(d*u,1.951,3.663,1.714,.687,new T.MeshStandardMaterial({color:0xadd6e3,transparent:true,opacity:.19,depthWrite:false,side:T.DoubleSide}))
        for(let i=-5;i<=5;i++)box(d*u+i*.148,1.95,3.788,.022,.711,.028,m.steel)
        for(const s of [-1,1]){
          const X=d*u+.05*s
          for(const a of [-1,1])rod([X,1.918+.109*s,3.81],[X+.131*a,1.918,3.81],.011,m.trim)
          for(const a of [-1,1])rod([X,1.918-.109*s,3.81],[X+.131*a,1.918,3.81],.011,m.trim)
        }
      }
    }
    box(0,.061,0,17.8,.138,7.3,m.tile)
    for(const u of [-8.822,0,8.822])box(u,1.26,0,.156,2.451,7.29,m.plaster)
    box(0,1.242,-3.568,17.8,2.476,.169,m.plaster)
    box(0,2.383,0,17.8,.117,7.281,m.plaster)
    box(0,2.461,0,17.868,.25,7.599,0xbf4940)
    box(0,2.58,0,17.891,.069,7.612,wall)
    box(0,4.322,-3.468,17.732,3.562,.31,m.plaster)
    mural(b)
    for(let k=0;k<3;k++){
      const y=2.618+k*.151,z=.92-k*1.293
      if(k)box(0,2.612+k*.076,z,17.29,k*.152,1.286,wall)
      for(let i=-9;i<=9;i++){
        const x=i*.796
        box(x,y+.232,z,.1,.464,.114,m.steel)
        box(x,y+.452,z,.569,.093,.483,0x265b7a)
        box(x,y+.68,z-.233,.569,.392,.091,0x265b7a).rotation.x=-.113
      }
    }
    box(0,3.012,3.193,4.71,.799,.914,m.plush,.023)
    for(const d of [-1,1])for(const z of [-3.3,1.863]){
      box(d*8.71,4.279,z,.299,3.426,.372,wall)
      rod([d*8.71,5.013,z],[d*7.685,5.973,z],.075,m.black)
    }
    box(0,6.119,0,23.214,.238,8.194,0x337eae)
    box(0,5.949,0,23.208,.109,8.19,0x74787e)
    for(let i=-4;i<=4;i++)box(i*2.605,5.846,0,.164,.318,8.204,m.black)
    for(let i=-4;i<=4;i++)box(0,5.856,i*.892,23.163,.108,.116,m.black)
    box(0,5.974,4.127,23.213,.759,.105,0xb41e29)
    sign('徐 沟 中 学　金 河 中 学　秋 季 田 径 运 动 会',0,5.968,4.19,19.13,.663,'#fff4e9')
    for(let i=-31;i<=31;i++)box(i*.366,6.257,0,.045,.049,8.196,0x448ab7)
    for(let i=-1;i<=1;i++)calligraphy(b,'體育場'[i+1],i*6.97,7.431,2.966,2.053,2.324,true)
  })
  // Side stairs meet the rear aisle. The two rooms beneath the stand have separate collision lists.
  env.block(west-3.47,field.z,.39,20.47)
  env.block(west+3.536,field.z,.358,17.8)
  env.block(west-.378,field.z,3.272,15.037)
  env.block(west+3.193,field.z,.929,4.731)
  for(const d of [-1,1]){
    env.block(west,field.z+30.6*d,7.71,40.8)
    env.block(west+.907,field.z+8.901*d,5.623,.15)
  }
  group(east,0,field.z,-PI/2,()=>{
    for(const d of [-1,1]){
      for(let i=0;i<6;i++)tier(d*(9.3+i*8),8,7,i)
      env.block(east+.112,field.z+29.3*d,4.846,48)
    }
    // Flag plinth with stairs to the track and each side, leaving two through paths.
    box(0,.341,0,4.32,.682,2.448,m.sandstone)
    box(0,.701,0,4.399,.065,2.534,m.limestone)
    for(const d of [-1,1]){
      for(let i=0;i<6;i++)for(const y of [.179,.513])
        box((i-2.5)*.72,y,d*1.225,.711,.321,.021,m.limestone)
      for(let i=-1;i<=1;i++)for(const y of [.179,.513])
        box(2.16*d,y,i*.816,.021,.321,.807,m.limestone)
      box(d*1.651,.739,0,.494,.014,.398,m.granite)
    }
    for(const side of [-1,0,1])group(side*2.16,0,side?0:1.224,side*PI/2,()=>{
      for(let k=1;k<=4;k++)box(0,.073*k,1.26-.28*k,1.487,.146*k,.28,m.limestone)
      for(const d of [-1,1])box(.788*d,.398,.56,.118,.148,1.325,m.masonry).rotation.x=.545
    })
    b.cylinder(0,.769,0,.192,.075,m.steel)
    b.cylinder(0,7.763,0,.085,14,m.steel,.044)
    b.ball(0,14.83,0,.092,m.gold)
    rod([.106,1.424,0],[.063,14.7,0],.009,m.trim)
  })
  env.block(east,field.z,2.54,4.4)
  env.block(east-1.79,field.z,1.14,1.71)
  for(const d of [-1,1])env.block(east,field.z+d*2.72,1.71,1.14)
}

export function stadium(b,env){
  const {x,z,r,half,width,lanes}=field
  const {m,box,rod,cylinder}=b
  const red=surfacing(0xb5443c)
  const fieldTurf=surfacing(0x458055)
  fieldTurf.userData.tile=4.62
  box(x,-.011,z,96,.06,180,fieldTurf).castShadow=false
  const apron=surfacing(0xb44c45)
  for(const d of [-1,1]){
    const curve=new T.CircleGeometry(r-.183,112,d<0?0:PI,PI)
    const {uv,position}=curve.attributes
    for(let i=0;i<uv.count;i++)uv.setXY(i,position.getX(i)/5,position.getY(i)/5)
    b.put(curve,apron,x,.043,z+d*half,[-PI/2,0,0],false)
  }
  oval(b,x,z,r,half,width,lanes,red)
  football(b)
  bleachers(b,env)
  for(const dx of [-50.44,50.44])for(const dz of [-64.31,64.31]){
    const X=x+dx,Z=z+dz
    cylinder(X,10.542,Z,.248,21.084,m.steel,.123,12)
    env.block(X,Z,.501,.507)
    b.group(X,20.641,Z,Math.atan2(-dx,-dz),()=>{
      box(0,0,0,3.814,1.93,.249,m.granite)
      for(let i=0;i<5;i++)for(let j=0;j<3;j++)box((i-2)*.73,(j-1)*.619,.167,.61,.481,.134,m.light).rotation.x=.449
      rod([0,-1.737,0],[1.376,-.821,0],.061,m.steel)
    })
  }
}

function fenceTexture(){
  const map=drawn(128,128,(c,w,h)=>{
    c.lineWidth=2;c.strokeStyle='#26674e'
    for(let j=-4;j<=8;j++){
      c.beginPath();c.moveTo(j*32,0);c.lineTo(j*32+128,128)
      c.moveTo(j*32,0);c.lineTo(j*32-128,128);c.stroke()
    }
  })
  map.wrapS=map.wrapT=T.RepeatWrapping
  return new T.MeshStandardMaterial({map,side:T.DoubleSide,alphaTest:.35,roughness:.77})
}
export function basket(b,x,z,yaw,board,color=0x2b6459){
  const {m,box,rod,put}=b
  b.group(x,board?-.054:0,z,yaw,()=>{
    box(0,.35,-1.44,.99,.636,2.11,color)
    box(0,1.938,-.961,.221,2.899,.212,color)
    rod([0,3.174,-.963],[0,3.621,1.128],.104,color)
    rod([0,2.438,-.963],[0,3.554,.441],.05,color)
    if(board){
      box(0,1.204,-.897,.541,1.485,.457,0x184c65,.049)
      box(0,3.536,1.161,1.801,1.046,.043,board)
      for(const d of [-1,1]){
        box(d*.882,3.536,1.167,.039,1.053,.084,m.trim)
        box(0,3.536+d*.501,1.167,1.779,.042,.084,m.trim)
      }
    }else{
      box(0,3.536,1.161,1.801,1.046,.074,m.trim)
      box(0,3.536,1.207,1.733,.993,.021,m.metalPanel)
    }
    box(0,3.088,1.284,.151,.045,.214,0xd05b31)
    for(const d of [-1,1]){
      box(d*.281,3.287,1.224,.044,.444,.025,m.trim)
      box(0,3.287+d*.2,1.224,.606,.044,.025,m.trim)
    }
    put(new T.TorusGeometry(.23,.017,6,32),0xd05b31,0,3.104,1.589,[PI/2,0,0])
    for(let j=0;j<12;j++)for(const d of [-1,1]){
      const a=j*PI/6,r=a+d*.57
      rod([.23*cos(a),3.111,1.589+.23*sin(a)],[.149*cos(r),2.77,1.589+.149*sin(r)],.0052,m.trim,.0052,4)
    }
  })
}

export function courts(b,env){
  const {box,cylinder,put,m,plane}=b
  const stripe=(x,z,w,d)=>box(x,.066,z,w,.012,d,m.trim).castShadow=false
  const green=surfacing(0x46837b),rubber=surfacing(0xb55e48)
  green.userData.tile=rubber.userData.tile=5.206
  const net=fenceTexture()
  function fence(x,z,length,yaw=0){
    const steps=Math.round(length/3)
    b.group(x,0,z,yaw,()=>{
      for(let i=0;i<=steps;i++)cylinder((i/steps-.5)*length,1.791,0,.052,3.582,0x255f51,.052,8)
      for(const h of [.211,3.536])box(0,h,0,length,.048,.046,0x266248)
      const {uv}=plane(0,1.875,0,length,3.343,net).geometry.attributes
      for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*length*1.8,uv.getY(i)*6)
    })
    env.block(x,z,yaw?.108:length,yaw?length:.108)
  }
  function basketball(cx,cz,across=false,postColor){
    b.group(cx,0,cz,across?PI/2:0,()=>{
      if(!across)box(0,.018,0,17.988,.062,33.972,green).castShadow=false
      for(const d of [-1,1]){
        stripe(d*7.5,0,.078,28)
        stripe(0,d*14,15,.076)
        box(0,.049,d*11.1,4.909,.015,5.797,rubber)
        stripe(0,d*8.2,4.899,.075)
        for(const e of [-1,1])stripe(e*2.45,d*11.1,.075,5.8)
        basket(b,0,d*14,d>0?PI:0,null,postColor)
        if(across)env.block(cx+d*15.39,cz,2.192,1.1)
        else env.block(cx,cz+d*15.39,1.1,2.192)
        put(new T.RingGeometry(6.696,6.781,64,1,d>0?0:PI,PI),m.trim,0,.063,d*12.375,[-PI/2,0,0],false)
        put(new T.RingGeometry(1.77,1.847,48),m.trim,0,.065,d*8.2,[-PI/2,0,0],false)
      }
      stripe(0,0,15,.079)
      if(across)put(new T.CircleGeometry(1.79,48),rubber,0,.053,0,[-PI/2,0,0],false)
      put(new T.RingGeometry(1.77,1.847,48),m.trim,0,.065,0,[-PI/2,0,0],false)
    })
  }
  for(const z of [-91,-125,-159])for(const x of [-52,-34,-16])basketball(x,z)
  for(const z of [129,147,165])basketball(-148.45,z,true)
  for(const z of [114.7,132.7])basketball(-106.04,z,true,0x2c558b)
  for(const z of [151,160,169]){
    for(const d of [-1,1]){
      stripe(-106.04,z+3.05*d,13.4,.068)
      stripe(-106.04+6.7*d,z,.068,6.1)
      stripe(-106.04+1.98*d,z,.068,6.1)
      stripe(-106.04+4.34*d,z,4.72,.068)
    }
  }
  // Registration diagram: tennis and horizontal bars between the track and the eastern courts.
  const cx=-52,cz=-224
  box(cx,.018,cz,18.021,.062,43.928,green)
  box(cx,.046,cz,10.97,.016,23.77,0x477993)
  for(const d of [-1,1]){
    for(const gap of [4.115,5.485])stripe(cx+d*gap,cz,.063,23.77)
    stripe(cx,cz+d*11.885,10.98,.063)
    stripe(cx,cz+d*6.4,8.23,.063)
    cylinder(cx+d*6.402,.554,cz,.057,1.108,0x285855,.057,12)
    box(cx+d*3.201,1.02,cz,6.41,.062,.05,m.trim).rotation.z=d*.026
  }
  stripe(cx,cz,.061,12.8)
  const mesh=plane(cx,.536,cz,12.801,.977,net)
  const pos=mesh.geometry.attributes.position,uv=mesh.geometry.attributes.uv
  for(let i=0;i<uv.count;i++){
    uv.setXY(i,uv.getX(i)*24,uv.getY(i)*1.84)
    if(pos.getY(i)>0)pos.setY(i,.533)
  }
  env.block(cx,cz,12.912,.122)
  for(const z of [-199,-193,-187,-181]){
    box(-52,.018,z,17.981,.062,5.973,rubber)
    for(const x of [-56.25,-47.75]){
      for(let i=-1;i<=1;i++){
        const X=x+i*2.53
        cylinder(X,1.216,z,.068,2.43,0x29816c,.068,12)
        cylinder(X,.163,z,.101,.291,m.steel,.101,12)
      }
      for(const s of [-1,1])b.rod([x,z===-193?2.32:2.16,z],[x+s*2.53,z===-193?2.32:2.16,z],.027,m.steel)
      env.block(x,z,5.19,.171)
    }
  }
  for(const [row,Z] of [-189,-213,-235].entries()){
    const n=row===0?3:4,span=36/n
    for(let i=0;i<n;i++){
      const x=-43+(i+.5)*span,width=row===0?9:6.1,length=row===0?18:13.4,h=row===0?2.35:1.53
      box(x,.017,Z,span-.055,.064,21.947,green)
      for(const d of [-1,1]){
        stripe(x+d*width*.5,Z,.067,length)
        stripe(x,Z+d*length/2,width,.061)
        stripe(x,Z+d*(row===0?3:1.98),width,.061)
        cylinder(x+d*(width/2+.35),h/2,Z,.052,h,0x215949,.052,8)
      }
      box(x,h,Z,width+.7,.066,.03,m.trim)
      const {uv}=plane(x,h-.349,Z,width+.7,.698,net).geometry.attributes
      for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*width*2,uv.getY(i)*1.37)
      env.block(x,Z,width+.701,.07)
    }
  }
  for(const x of [-61.39,-6.889])for(const z of [-115,-205])fence(x,z,78.1,PI/2)
  for(const z of [-74,-246])for(const x of [-48.433,-19.52])fence(x,z,25.13)
}

function curvedRoof(b,x,z,w,d,h,mat){
  const {m,box,put}=b
  const g=new T.PlaneGeometry(w,d,48,1)
  const p=g.attributes.position
  for(let i=0;i<p.count;i++){
    const X=p.getX(i),Z=p.getY(i)
    p.setXYZ(i,X,4.774*(1-(X*2/w)**2),-Z)
  }
  g.computeVertexNormals()
  put(g,mat,x,h,z)
  for(let i=0;i<=24;i++){
    const X=(i/24-.5)*w
    box(x+X,h+4.774*(1-(X*2/w)**2),z,.16,.11,d+.324,m.steel)
  }
  for(const d1 of [-1,1])for(let i=0;i<32;i++){
    const X=((i+.5)/32-.5)*w,rise=4.774*(1-(X*2/w)**2)
    box(x+X,h+rise/2-.08,z+d1*d*.497,w/32+.024,rise+.16,.201,m.metalPanel)
  }
}

export function sportsHall(b,env,z,title){
  const {box,sign,m}=b
  flatBlock(b,env,-129.6,z,74.92,39.85,3,m.facade)
  curvedRoof(b,-129.6,z,76,40.576,11.885,0x9cb4b3)
  b.group(-92.07,0,z,PI/2,()=>{
    box(0,5.809,.264,17.289,11.618,.39,m.wallGlass)
    for(let i=-6;i<=6;i++){
      const base=Math.abs(i)<=2?3.53:0
      box(i*1.397,5.789+base/2,.53,.098,11.577-base,.137,m.steel)
    }
    entry(b,0,.602,5.588)
    box(0,4.63,1.99,20.048,1.01,5.238,m.facade)
    sign(title,0,4.636,4.628,8.649,1.037,'#21506c','','STKaiti')
    for(const d of [-1,1]){
      box(d*8.827,2.117,3.75,.398,4.232,.509,m.steel)
      box(d*3.92,4.1,2.41,2.01,.071,.21,m.light)
    }
  })
  env.block(-91.98,z,1.08,17.376)
  for(const d of [-1,1])env.block(-88.32,z+8.827*d,.519,.401)
}
export function west(b,env){
  const {box}=b
  const green=surfacing(0x477b60)
  green.userData.tile=5.206
  box(-133.64,-.011,147,88.31,.061,96,green)
  box(-133.64,-.021,97.41,88.31,.082,3.18,b.m.asphalt).castShadow=false
  oval(b,-148.45,147,18.18,20.34,1.155,6,surfacing(0xa4433d))
  for(let j=-3;j<=3;j++)box(-106.04+j*2.214,.034,182,1.761,.027,15.11,0x568756)
}
