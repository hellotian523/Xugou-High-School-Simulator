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
    for(let i=0;i<18;i++){
      c.fillStyle=i%2===0?'#538641':'#367450'
      c.fillRect(0,i*117,w,117.5)
    }
    for(let i=0;i<309000;i++){
      c.fillStyle=rand()<.5?'#d6eaa52c':'#12362d45'
      c.fillRect(rand()*w,rand()*h,1+rand()*1.7,1+rand()*3)
    }
    c.strokeStyle='#ebeada';c.fillStyle='#f6f5ea';c.lineWidth=3.8
    c.strokeRect(2,2,w-4,h-4);c.fillRect(0,h/2-2,w,4)
    c.beginPath();c.arc(w/2,h/2,183,0,PI*2);c.stroke()
    c.beginPath();c.arc(w/2,h/2,7.5,0,PI*2);c.fill()
    for(let i=0;i<2;i++){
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

function bleachers(b,env){
  const {box,rod,group,m,sign}=b
  const west=field.x-51.877,east=field.x+51.8
  group(west,0,field.z,PI/2,()=>{
    const palette=[0xf1b7bf,0xf6dcaa,0xafcedc,0xffdaaa,0xeab0b3]
    for(const d of [-1,1]){
      for(let j=0;j<5;j++){
        const x=d*(13.35+j*8.459)
        for(let k=0;k<11;k++){
          box(x,.171+k*.157,3.313-k*.657,8.413,.342+k*.314,.669,palette[(j+(d>0?2:0))%5])
          box(x,.322+k*.314,3.593-k*.657,8.338,.06,.14,m.trim)
        }
        box(x,1.752,-3.599,8.463,3.496,.431,m.facade)
        box(x,3.731,-3.396,8.5,.607,.399,0xf4d793)
      }
    }
    box(0,1.218,0,17.847,2.436,7.3,m.cream)
    box(0,2.478,0,18.271,.233,7.599,m.facade)
    box(0,3.977,-3.468,17.732,3.003,.31,m.facade)
    sign('厚德笃志   博学敏思',0,4.23,-3.279,11.66,1.38,'#355989','','STKaiti')
    for(let i=-4;i<=4;i++)box(i*2.029,2.946,.13,1.641,.846,.594,m.wood)
    for(const d of [-1,1])for(const Z of [-3.23,2.923]){
      box(d*8.694,3.998,Z,.276,3.249,.296,m.terracotta)
      rod([d*8.694,4.689,Z],[d*7.797,5.52,Z],.072,m.steel)
    }
    box(0,5.766,0,20.174,.611,8.194,0x922039)
    sign('徐 沟 中 学　·　秋 季 运 动 会',0,5.77,4.111,13.37,.612,'#fff4d9')
    for(let i=0;i<4;i++)calligraphy(b,'徐沟中学'[i],(i-1.5)*3.51,6.989,.394,1.414,1.616,true)
    for(const d of [-1,1])for(let i=0;i<3;i++)box(d*4.14,.913,3.668+i*.037,3.655,1.681,.066,i===2?m.wallGlass:m.steel)
  })
  env.block(west,field.z,7.63,103)
  for(const d of [-1,1]){
    for(let k=0;k<6;k++)box(east-1.75+k*.71,.199+k*.308,field.z+27*d,.72,.397,52.15,m.facade)
    box(east+2.022,1.063,field.z+27*d,.391,2.126,52.43,m.masonry)
  }
  env.block(east,field.z,4.44,106.8)
  box(east-.59,4.377,field.z,7.136,.279,25.13,0x3e82a8)
  for(let j=0;j<6;j++)box(east+1.904,2.308,field.z-10+4*j,.214,4.491,.126,m.steel)
}

export function stadium(b,env){
  const {x,z,r,half,width,lanes}=field
  const {m,box,rod,cylinder}=b
  const red=surfacing(0xbf5d4d)
  const fieldTurf=surfacing(0x458055)
  fieldTurf.userData.tile=4.62
  box(x,-.011,z,96,.06,180,fieldTurf).castShadow=false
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
export function basket(b,x,z,yaw,board){
  const {m,box,rod,put}=b
  const color=0x2b6459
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
  const northCourts=[-52,-34,-16]
  for(const [z,centers] of [[-91,northCourts],[-125,northCourts],[-159,northCourts],
    [115.5,[-103]],[149.5,[-103]],[147,[-152,-134]]]){
    for(const x of centers){
      box(x,.018,z,17.988,.062,33.972,green).castShadow=false
      for(const d of [-1,1]){
        stripe(x+d*7.5,z,.078,28)
        stripe(x,z+d*14,15,.076)
        box(x,.049,z+d*11.1,4.909,.015,5.797,rubber)
        stripe(x,z+d*8.2,4.899,.075)
        for(const e of [-1,1])stripe(x+e*2.45,z+d*11.1,.075,5.8)
        basket(b,x,z+d*14,d>0?PI:0)
        env.block(x,z+d*15.39,1.1,2.192)
        put(new T.RingGeometry(6.696,6.781,64,1,d>0?0:PI,PI),m.trim,x,.063,z+d*12.375,[-PI/2,0,0],false)
        put(new T.RingGeometry(1.77,1.847,48),m.trim,x,.065,z+d*8.2,[-PI/2,0,0],false)
      }
      stripe(x,z,15,.079)
      put(new T.RingGeometry(1.77,1.847,48),m.trim,x,.065,z,[-PI/2,0,0],false)
    }
  }
  for(const [row,Z] of [-189,-213,-235].entries()){
    const n=row===0?4:6,span=54/n
    for(let i=0;i<n;i++){
      const x=-61+(i+.5)*span,width=row===0?9:6.1,length=row===0?18:13.4,h=row===0?2.35:1.53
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
  const green=surfacing(0x407d68)
  green.userData.tile=5.206
  box(-134,-.011,147,86,.061,96,green)
  oval(b,-143,147,18.18,20.34,1.155,6,surfacing(0xb46653))
  for(let j=-3;j<=3;j++)box(-103+j*2.214,.06,175,1.761,.022,15.11,0x568756)
}
