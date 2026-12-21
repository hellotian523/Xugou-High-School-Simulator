import * as T from 'three'
import {drawn,seeded} from './model.js'
import {calligraphy} from './details.js'

const {PI,cos,sin}=Math

function relief(){
  const rand=seeded(440)
  const h=drawn(1536,256,(c,w,h)=>{
    c.fillStyle='#333';c.fillRect(0,0,w,h)
    function curve(x,y,u,v,j,k){
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(u,v,j,k);c.stroke()
    }
    c.strokeStyle='#999';c.lineWidth=4
    for(let i=0;i<8;i++){
      const x=(i+.5)*192
      for(let j=0;j<9;j++)curve(x-189,117+j*7,x,rand()*88+145+j*5,x+189,89+j*9)
      c.beginPath()
      for(let j=0;j<26;j++){
        const a=j*2*PI/26,r=j%2?97:77
        c.lineTo(x+r*cos(a),104+r*sin(a))
      }
      c.closePath();c.fillStyle='#777';c.fill()
      for(const r of [74,67,51,40]){
        c.beginPath();c.arc(x,104,r,0,PI*2);c.stroke()
      }
      c.fillStyle='#bbb';c.font='bold 47px STKaiti, KaiTi';c.textAlign='center';c.fillText('厚德笃志博学敏思'[i],x,119)
    }
    c.strokeStyle='#c9c9c9';c.lineWidth=2
    for(let i=0;i<130;i++){
      const x=rand()*w,y=rand()*h
      curve(x,y,x+21,y-24,x+51,y)
    }
    for(let i=0;i<50000;i++){
      c.fillStyle=rand()<.4?'#fafafa16':'#12040424'
      c.fillRect(rand()*w,rand()*h,2,2)
    }
    c.lineWidth=5;c.strokeRect(0,5,w,h-10)
  })
  const carved=drawn(1536,256,(c,w,height)=>{
    const src=h.image.getContext('2d').getImageData(0,0,w,height).data
    const out=c.createImageData(w,height)
    for(let y=0;y<height;y++)for(let x=0;x<w;x++){
      const i=4*(x+y*w)
      const before=i-4*(3*w+2),after=i+4*(3*w+2)
      const value=177+src[i]*.237+((src[after]||0)-(src[before]||0))*.473
      out.data[i]=out.data[i+1]=out.data[i+2]=value
      out.data[i+3]=255
    }
    c.putImageData(out,0,0)
  })
  return new T.MeshStandardMaterial({color:0xffd694,map:carved,bumpMap:h,bumpScale:.426,metalness:.12,roughness:.68})
}

export function southGate(b,env){
  const {box,group,m,part,shade,plane,cylinder}=b
  const z=201,span=1.099
  const block=(x,z,w,d)=>env.block(x*span,z,w*span,d)
  const crest=relief()
  group(0,0,z,0,()=>{
    part('Gate',0,0,0)
    for(const d of [-1,1]){
      group(0,0,0,d<0?PI:0,()=>{
        for(const [i,letter] of [...'徐沟中学'].entries()){
          const x=(i-1.5)*1.62
          calligraphy(b,letter,x,6.21-.006*x*x,1.098,1.13,1.176)
        }
      })
      for(const [x,r,height] of [[5.36,.465,7.76],[11.23,.429,7.17]]){
        cylinder(d*x,.247,.79,r+.038,.093,m.limestone,r+.016,36)
        cylinder(d*x,.313,.79,r+.018,.041,m.bronze,r+.018,36)
        cylinder(d*x,height-.154,.79,r+.019,.054,m.bronze,r+.019,36)
        cylinder(d*x,height+.027,.79,r+.044,.066,m.trim,r+.012,36)
        shade(d*x,.79,2.7,2.6,.027)
        block(d*x,z+.79,2*r,2*r)
      }
      // Paired stone tablets fit the solid street-facing panels of the guardrooms.
      const post=d*8.096
      box(post,1.996,.954,1.064,3.132,.089,m.granite,.035)
      box(post,1.996,1.003,.942,3.016,.041,m.bronze)
      box(post,1.996,1.028,.879,2.953,.039,m.strata)
      for(const [i,letter] of [...(d<0?'厚德笃志':'博学敏思')].entries())
        calligraphy(b,letter,post,2.983-i*.659,1.142,.49,.544)
      box(post,3.945,.277,3.064,.092,1.956,m.trim,.023)
      box(post,3.819,.976,2.94,.056,.126,m.bronze)
      for(const u of [-1,1])box(post+u*1.282,1.992,.95,.093,3.541,.129,m.limestone)
      box(d*18.61,1.44,-.197,16.96,2.88,.66,m.limestone)
      box(d*18.61,2.88,-.197,17,.112,.78,m.trim)
      box(d*18.61,.225,-.197,17,.45,.752,m.granite)
      plane(d*19.11,1.598,.146,15.8,2.09,crest)
      for(const y of [.533,2.66])box(d*19.11,y,.169,15.92,.064,.087,m.bronze)
      for(let j=0;j<6;j++){
        const x=d*(12.31+3*j)
        box(x,2.1,.965,.559,4.2,.667,m.limestone).rotation.x=.041
        box(x,4.02,.17,.56,.478,2.28,m.limestone).rotation.x=-.132
        box(x,.096,.858,.61,.192,.83,m.masonry)
        box(x,.241,.873,.605,.097,.761,m.trim)
        box(x,3.818,.91,.601,.091,.917,m.trim)
      }
      block(d*17.76,z,22.28,2.72)
      block(d*8.44,z-1.39,3.07,3.05)
      part('Concertina',d*3.71,0,-.42,d<0?PI:0)
      shade(d*5.14,-.42,5.245,1.43,.029)
      shade(d*8.45,-.95,7.73,7.42,.028)
      block(d*5.14,z-.42,2.88,.58)
    }
    for(const s of [-1,1])box(0,.021,-.42+s*.21,13.35,.012,.042,m.steel)
  }).scale.x=span
}
export function streetApron({box,m}){
  // Entrance apron, curb and the marking of the public street beyond.
  box(0,-.054,221,1390,.116,26,m.asphalt)
  for(let x=-234;x<=234;x+=9){
    for(const a of [216,225])box(x,.017,a,4.27,.007,.123,0xebe8db)
    for(const a of [220.36,220.62])box(x,.017,a,9,.009,.115,0xc99e50)
  }
  for(let i=-5;i<=5;i++)box(-18+i*.57,.019,220.48,.32,.009,21,m.trim)
}

export function enclosure(b,env){
  const {group,box,m,cylinder,sign}=b
  function fence(x,z,w,angle){
    group(x,0,z,angle,()=>{
      const n=Math.round(w/5)
      box(0,.33,0,w,.66,.48,m.masonry)
      box(0,.67,0,w,.087,.57,m.trim)
      for(const y of [.88,2.09])box(0,y,0,w,.06,.072,m.black)
      for(let i=0;i<n;i++){
        const X=(i/n-.5)*w
        box(X,1.2,0,.405,2.4,.415,m.sandstone)
        box(X,2.4,0,.494,.121,.5,m.trim)
        for(let j=1;j<16;j++)box(X+w*j/n/16,1.482,0,.031,1.57,.035,m.black)
      }
    })
    env.block(x,z,angle?.51:w,angle?w:.51)
  }
  fence(-107.437,201,155.126,0);fence(122.908,201,186.184,0)
  fence(-185,-36.5,475,PI/2);fence(216,-36.5,475,PI/2)
  fence(-95.95,-274,178.1,0);fence(111.5,-274,209,0)
  for(const d of [-1,1]){
    cylinder(d*6.42,2.8,-274,.58,5.6,m.sandstone)
    box(d*6.42,.436,-274,1.34,.872,1.34,m.granite)
    env.block(d*6.42,-274,1.37,1.37)
  }
  box(0,5.68,-274,15.08,1.15,2.04,m.sandstone)
  box(0,6.31,-274,15.38,.17,2.28,m.trim)
  sign('徐 沟 中 学',0,5.68,-272.957,5.74,1.139,'#a11517','','STXingkai')
  box(0,-.072,-287,1390,.158,18,m.asphalt)
}
