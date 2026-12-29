import * as T from 'three'
import {flatBlock} from './living.js'
import {bench,lamp,plinth} from './details.js'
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
    const silver=new T.MeshStandardMaterial({color:observatory?0x676967:0xecebe6,metalness:.34,roughness:.48})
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
export function libraryPortico(b,env){
  const {m,box,group,cylinder}=b
  const gold=m.facade.clone()
  gold.color.setHex(0xf0d8b2)
  const blue=0x74a2a8
  group(82.8,0,25.1,-PI/2,()=>{
    box(1.118,8.453,.578,17.831,8.678,2.146,gold)
    box(1.118,4.086,.596,17.929,.273,2.28,m.limestone)
    for(const y of [4.336,4.611,7.748,9.064,12.116,12.504])
      box(1.118,y,1.663,17.923,.126,.192,blue)
    for(const y of [6.168,10.561]){
      for(let k=-8;k<=8;k++){
        const x=1.118+1.033*k
        box(x,y,1.674,1.031,2.691,.084,m.panes[(k+9)%4])
        box(x-.504,y,1.774,.075,2.771,.084,m.trim)
        if(k===(y>8?-6:1))box(x,y+.982,1.868,.909,.659,.088,0x253943).rotation.x=-.194
      }
      for(const h of [-1.373,.564,.725,1.369])box(1.118,y+h,1.784,17.683,.075,.083,m.trim)
    }
    for(const [i,c] of [...'图书馆'].entries()){
      const x=(i-1)*1.71
      b.sign(c,x+.045,8.308,1.722,1.224,1.337,'#663d2e','','STKaiti')
      b.sign(c,x,8.369,1.793,1.224,1.337,'#a0211f','','STKaiti')
    }
    for(const x of [-6.982,-2.844,5.991]){
      cylinder(x,2.058,1.22,.448,3.94,0xb97d6d,.448,28)
      cylinder(x,.206,1.22,.492,.262,0x744e41,.492,28)
      cylinder(x,3.861,1.22,.511,.214,gold,.531,28)
      env.block(81.58,25.1+x,.918,.918)
    }
    for(let j=-3;j<=5;j++)box(j*1.81,3.914,.743,.821,.051,.231,m.light)
    box(1.118,12.909,.576,18.021,.232,2.39,gold)
    for(let j=-4;j<=5;j++)box(.462+1.828*j,13.316,1.634,.051,.669,.049,m.black)
    box(1.118,13.643,1.634,17.959,.068,.063,m.black)
    for(let i=0;i<3;i++)box(1.118,.0215+i*.043,1.422-.143*i,17.91,.043,2.844-.286*i,m.granite)
  })
}
export function library(b,env){
  const {m,box,group,cylinder}=b
  const gold=m.facade.clone()
  gold.color.setHex(0xf2dbba)
  const blue=0x628d98
  function wing(x,z,w,d,h){
    box(x,h*.5,z,w,h,d,gold)
    plinth(b,x,z,w+.142,.489,d+.139,m.masonry)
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
    cylinder(x,h/2,z,r,h,gold,r,72)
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
    group(123.113,0,25.112,PI/2,()=>{
      if(j)bank(0,y,0,6.03)
      else{
        box(0,1.67,.026,3.149,3.336,.105,m.wallGlass)
        for(let i=-2;i<=2;i++)box(i*.773,1.694,.107,.066,3.388,.117,m.steel)
        box(0,2.617,.118,3.141,.081,.131,m.steel)
        for(const s of [-1,1]){
          box(s*.103,1.279,.221,.032,.792,.036,m.trim)
          bank(3.026*s,2.136,.042,2.427,3,2.13)
        }
        box(0,.073,.361,3.648,.146,.764,m.granite)
      }
    })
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
  group(82.917,0,25.1,-PI/2,()=>{
    box(1.118,1.918,-.346,16.935,3.878,.639,m.wallGlass)
    for(let j=-6;j<=8;j++)box(j*1.137,1.957,.074,.086,3.914,.115,m.steel)
    for(const y of [.139,2.688,3.855])box(1.118,y,.068,16.951,.094,.127,m.steel)
    for(const j of [-5,-3,-1,1,3,5,7])box(1.137*j,1.248,.197,.039,.702,.066,m.trim)
  })
  env.block(83.098,26.218,.682,16.935)
  const {site:[x,y,z],spots:{stars,scope}}=rooms.books
  const roof=y+libraryFloors[3],top=y+libraryFloors[4]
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

export function eastGrounds(b,env){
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
  for(let x=141;x<204;x+=19.328)for(let z=-52;z<48;z+=16){
    if(x===141&&z>=-12&&z<=14)continue
    env.tree(x+rand()*4,z+rand()*6,8.5+rand()*5.1,true)
  }
  for(const z of [-44.8,-21.6,33])lamp(b,env,70.486,z)
}
