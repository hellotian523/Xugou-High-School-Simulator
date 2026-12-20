import * as T from 'three'
import {flatBlock} from './living.js'
import {entry,bench,lamp} from './details.js'
import {seeded} from './model.js'
import {rooms,libraryFloors} from './campus.js'

const {PI,sin,cos}=Math
function dome(b,x,y,z,r,observatory=false){
  const {m,group,put,cylinder,box}=b
  group(x,y,z,0,()=>{
    const base=observatory?2.587:1.555
    cylinder(0,base/2,0,r*.884,base,m.facade,r*.884,56)
    if(!observatory)for(let i=0;i<16;i++)group(0,0,0,i*PI/8,()=>{
      box(0,.78,.878*r,1.127,.928,.096,m.panes[i%4])
      box(0,.78,.934*r,.059,.928,.078,m.trim)
    })
    cylinder(0,base,0,r*1.024,.225,m.steel,r*1.024,64)
    const silver=new T.MeshStandardMaterial({color:observatory?0xb18b6e:0xced4db,metalness:.53,roughness:.4})
    const center=base+r*.209
    put(new T.SphereGeometry(r,64,40,0,2*PI,0,PI*.56),silver,0,center,0)
    for(let i=0;i<10;i++){
      const a=i*PI*.05
      put(new T.TorusGeometry((r+.004)*cos(a),.012,4,72),m.steel,0,center+r*sin(a),0,[PI/2,0,0])
    }
    for(let i=0;i<40;i++)group(0,center,0,i*PI/20,()=>{
      put(new T.TorusGeometry(r+.005,.012,4,24,PI*.56),m.steel,0,0,0,[0,0,-.06*PI])
    })
    if(observatory)group(0,center,0,-.83,()=>{
      for(const d of [-1,1])put(new T.TorusGeometry(r,.053,6,51,PI*1.09),m.bronze,d*.424,0,0,[0,PI/2,-.045*PI])
    })
  })
}
export function library(b,env){
  const {m,box,group,cylinder,sign}=b
  const blue=0x628d98
  function wing(x,z,w,d,h){
    box(x,h*.5,z,w,h,d,m.facade)
    box(x,.244,z,w+.142,.489,d+.139,m.masonry)
    box(x,h,z,w+.383,.296,d+.382,m.trim)
    box(x,h+.176,z,w-.18,.105,d-.18,m.masonry)
    for(let k=1;k<=3;k++)box(x,4.127*k,z,w+.185,.144,d+.196,blue)
    for(const a of [-1,1]){
      box(x,h+.339,z+a*(d/2-.037),w+.161,.399,.177,m.trim)
      box(x+a*(w/2-.037),h+.339,z,.177,.399,d+.157,m.trim)
    }
    for(let i=0;i<Math.floor(w/1.476);i++)box(x-w/2+.89+i*1.476,h+.245,z,.043,.039,d-.182,0x77716b)
    env.block(x,z,w+.173,d+.247)
  }
  function bank(x,y,z,w,panes=6,height=2.47){
    box(x,y,z,w+.142,height+.171,.098,0x829192)
    const step=w/panes
    for(let i=0;i<panes;i++){
      const u=x+(i+.5-panes*.5)*step
      box(u,y,z+.061,step,height,.091,m.panes[(i+Math.floor(x+y+70))%4])
      box(u-step/2,y,z+.131,.061,height+.133,.086,m.trim)
    }
    box(x+w/2,y,z+.129,.068,height+.132,.09,m.trim)
    for(const f of [-.5,-.103,.194,.5])box(x,y+height*f,z+.129,w+.096,.069,.089,m.trim)
    box(x,y-height/2-.077,z+.136,w+.211,.109,.337,m.trim)
  }
  function arc(x,z,r,h,angles,floors){
    cylinder(x,h/2,z,r,h,m.facade,r,72)
    cylinder(x,h+.084,z,r+.11,.233,m.trim,r+.11,72)
    cylinder(x,h+.21,z,r-.215,.09,m.masonry,r-.215,72)
    for(let i=1;i<=floors;i++)cylinder(x,4.127*i,z,r+.071,.144,blue,r+.071,72)
    for(const a of angles)group(x,0,z,a,()=>{
      for(let j=0;j<floors;j++)bank(0,2.22+j*4.127,r,1.331,2,2.356)
    })
    for(let i=0;i<8;i++){
      const a=PI*i*.25
      env.block(x+cos(a)*r*.64,z+sin(a)*r*.64,r*.76,r*.76)
    }
  }
  wing(101.253,26.869,35.51,15.932,12.798)
  wing(89.722,27.987,12.51,14.747,13.362)
  wing(119.12,25.106,7.865,11.57,12.788)
  wing(89.968,14.802,12.832,9.42,16.688)
  wing(114.265,14.526,9.96,9.977,16.677)
  arc(119.046,30.847,4.048,12.798,[.212,.992,1.805],3)
  arc(119.048,19.311,3.954,12.798,[1.337,2.176,2.936],3)
  arc(84.998,14.56,4.002,16.724,[3.397,4.133,4.918,5.694],4)
  for(let j=0;j<3;j++){
    const y=2.223+j*4.127
    bank(86.411,y,35.412,3.52,4)
    bank(92.018,y,35.412,5.556,6)
    for(const x of [98.898,105.659,112.417])bank(x,y,34.893,5.679)
    group(83.386,0,25.1,-PI/2,()=>{
      if(j)bank(.181,y,0,5.653)
      for(const x of [-5.443,6.552])bank(x,y,0,4.383,5)
    })
    group(123.113,0,25.112,PI/2,()=>bank(0,y,0,6.03))
  }
  for(let j=0;j<4;j++)for(const x of [89.842,114.27]){
    const y=2.217+j*4.127
    group(x,0,x<100?10.054:9.487,PI,()=>{
      for(const u of [-3.148,0,3.148])bank(u,y,0,1.488,2,2.106)
    })
  }
  group(102.861,0,18.858,PI,()=>{
    for(let j=0;j<3;j++)bank(0,2.189+j*4.127,0,10.791,12)
    box(0,6.334,1.744,13.317,3.397,3.432,m.facade)
    bank(0,6.328,3.498,12.924,15,2.415)
    for(const y of [4.612,8.044])box(0,y,1.751,13.489,.247,3.839,m.trim)
  })
  group(83.221,0,25.1,-PI/2,()=>{
    box(0,1.841,0,6.049,3.675,.555,0x353c3e)
    entry(b,0,.305,5.615)
    box(0,3.839,.65,6.802,.568,2.071,m.trim)
    sign('图 书 馆',0,3.834,1.698,3.421,.529,'#a72c1c','','STKaiti')
    for(const d of [-1,1])box(d*3.088,1.815,.561,.54,3.632,1.471,m.facade)
  })
  // The side piers project farther west than the glass doors.
  env.block(83.098,25.1,.682,6.049)
  for(const d of [-1,1])env.block(82.66,25.1+d*3.088,1.471,.54)
  const {site:[x,y,z],spots:{stars,scope}}=rooms.books
  const roof=y+libraryFloors[2],top=y+libraryFloors[3]
  dome(b,x+stars.x,roof,z+stars.z,4.663)
  dome(b,x+scope.x,top,z+scope.z,3.252,true)
  // The roof stair enclosure connects the small dome and the glazed passage below.
  box(91.69,top+1.402,14.638,7.919,3.047,4.018,m.facade)
  box(91.69,top+2.985,14.638,8.233,.182,4.312,m.trim)
  box(91.69,top+2.757,14.638,8.04,.155,4.119,blue)
  bank(91.68,top+1.604,16.691,4.201,5,1.21)
  box(x+stars.x,roof+.246,22.264,2.149,1.288,6.555,m.facade)
  box(x+stars.x,roof+2.983,22.264,2.306,.222,6.625,m.trim)
  for(const d of [-1,1])group(x+stars.x+d*.99,roof,22.264,d*PI/2,()=>{
    bank(0,1.739,0,6.434,6,1.686)
    box(0,2.721,0,6.524,.296,.168,m.facade)
  })
}

export function eastGrounds(b,env,district){
  const {box,m}=b
  for(const d of [-1,1]){
    box(104+11.349*d,.099,2.287,15.447,.199,17.416,m.masonry)
    box(104+11.349*d,.21,2.287,15.074,.037,17.114,m.lawn)
    for(let j=0;j<3;j++){
      env.tree(104+13.643*d,j*5.3-3,6.9+j*2)
      env.hedges.push([104+8.952*d,j*4.643-1.87,1.822])
    }
    bench(b,104+3.157*d,4,-d*PI/2)
    env.block(104+3.157*d,4,.73,2.09)
  }
  const rand=seeded(3210)
  for(const [i,[z,d]] of [[59,15.96],[85,16.41],[113,17.52],[140,17.886]].entries())
    district(kit=>flatBlock(kit,env,176,z,22.457,d,3,m.cream),'eastWing'+i,'东区附楼 '+(i+1))
  // The corner wings overlap and share one roof.
  for(let i=0;i<3;i++)district(kit=>flatBlock(kit,env,112+i*27,140,20.469,12.423,3,m.facade),
    i===2?'eastWing3':'southWing'+i,'南区附楼 '+(i+1))
  for(let x=141;x<204;x+=19.328)for(let z=-52;z<48;z+=16){
    if(x===141&&z>=-12&&z<=14)continue
    env.tree(x+rand()*4,z+rand()*6,8.5+rand()*5.1,true)
  }
  for(const z of [-44.8,-21.6,33])lamp(b,env,70.486,z)
}
