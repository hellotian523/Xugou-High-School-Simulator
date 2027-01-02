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
  const {box,group,m,part,shade,plane,cylinder,sign}=b
  const z=201,span=1.099
  const block=(x,z,w,d)=>env.block(x*span,z,w*span,d)
  const crest=relief()
  const glass=new T.MeshStandardMaterial({color:0xaed0dc,transparent:true,opacity:.211,roughness:.13,depthWrite:false,side:T.DoubleSide})
  group(0,0,z,0,()=>{
    part('Gate',0,0,0)
    for(const d of [-1,1]){
      group(0,0,0,d<0?PI:0,()=>{
        for(const [i,letter] of [...'徐沟中学'].entries()){
          const x=(i-1.5)*1.75
          calligraphy(b,letter,x,6.37-.005*x*x,1.098,1.05,1.115)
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
      for(const x of [3.34,7.71])part('Lantern',d*x,5.6-.47*(x/11.86)**2,.865).scale.x=1/span
      group(d*5.053,2.588,-1.71,-d*PI/2,()=>{
        box(0,0,0,2.16,.476,.085,0x142840)
        sign('门 卫 室',0,0,.048,1.42,.379,'#fff0c8')
      })
      plane(d*7.614,1.745,-3.645,4.445,1.735,glass)
      for(const t of [-1,1])plane(d*5.195,1.745,-1.71+t*1.35,.786,1.735,glass).rotation.y=PI/2
      for(const x of [5.66,7.58,9.5]){
        cylinder(d*x,.383,1.728,.101,.752,m.black)
        for(const y of [.55,.684])cylinder(d*x,y,1.728,.103,.072,0xf6b632)
        block(d*x,z+1.728,.221,.221)
      }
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
      block(d*18.57,z,17.44,2.72)
      block(d*7.614,z-1.72,4.91,3.96)
      block(d*7.95,z+.569,4.228,.785)
      part('Concertina',d*1.39,0,-.42,d<0?PI:0)
      shade(d*3.155,-.42,6.527,1.43,.029)
      shade(d*8.45,-.95,7.73,7.42,.028)
      block(d*3.17,z-.42,3.83,.68)
    }
    box(-7.925,3.212,.987,3.94,.993,.112,0x112440)
    for(const y of [2.78,3.647])box(-7.925,y,1.049,3.83,.027,.016,m.gold)
    sign('徐沟派出所',-7.925,3.4,1.052,2.598,.36,'#ffefc8')
    sign('徐沟中学校警务室',-7.925,3.021,1.052,3.42,.366,'#ffefc8')
    for(const x of [6.961,7.306])box(x,2.01,.98,.303,1.933,.103,m.gold,.013)
    for(const s of [-1,1])box(0,.021,-.42+s*.21,10.33,.012,.042,m.steel)
  }).scale.x=span
}
export function dutyRoom(b,block,side){
  if(side<0)return
  const {box,part,m,sign,shade}=b
  box(0,2.638,0,1.24,.116,.362,m.trim)
  box(0,2.574,0,1.172,.026,.325,m.light)
  const x=1.176*side
  box(x,.757,-1.207,1.991,.077,.784,m.desk)
  for(const d of [-1,1])box(x+d*.886,.361,-1.207,.069,.723,.725,m.wood)
  box(x,.566,-1.538,1.792,.379,.055,m.wood)
  shade(x,-1.207,2.446,1.419)
  block(x,-1.207,2.024,.812)
  box(x,.918,-1.286,.117,.259,.102,m.steel)
  box(x,1.22,-1.299,.644,.411,.057,m.black)
  box(x,1.22,-1.261,.592,.365,.024,0x6590a3)
  box(x,.818,-.982,.511,.032,.162,m.black)
  box(x-.61*side,.812,-1.211,.282,.038,.36,m.trim)
  part('Chair',x,0,-.301,0)
  block(x,-.301,.591,.579)
  box(1.523*side,.937,1.411,1.419,1.874,.484,m.metalPanel)
  for(const d of [-1,1]){
    box(1.523*side+d*.346,.933,1.159,.669,1.798,.035,0xbac4c4)
    box(1.523*side+d*.098,1.057,1.114,.043,.203,.052,m.steel)
  }
  block(1.523*side,1.411,1.427,.546)
  sign('值班记录',-.62*side,1.81,1.714,1.518,.486,'#fff','#305968').rotation.y=PI
}
export function streetApron({box,m}){
  // Entrance apron, curb and the marking of the public street beyond.
  const yellow=0xe4a527
  for(const d of [-1,1]){
    box(0,.022,205.5+d*2.25,21,.005,.102,yellow)
    box(d*10.5,.022,205.5,.102,.005,4.5,yellow)
    for(let x=-12;x<=12;x+=1.5){
      const lo=Math.max(-2.25,-10.5-x),hi=Math.min(2.25,10.5-x)
      box(x+(lo+hi)/2,.022+d*.001,205.5+d*(lo+hi)/2,(hi-lo)*Math.SQRT2,.004,.055,yellow).rotation.y=-d*PI/4
    }
  }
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
