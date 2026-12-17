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

function archedBand(b,l,r,low,high,z,depth,mat){
  const shape=new T.Shape()
  shape.moveTo(l,low(l))
  for(let i=1;i<=48;i++){const x=l+(r-l)*i/48;shape.lineTo(x,low(x))}
  for(let i=48;i>=0;i--){const x=l+(r-l)*i/48;shape.lineTo(x,high(x))}
  shape.closePath()
  const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false})
  if(mat.userData.tile){
    const uv=g.attributes.uv,t=mat.userData.tile
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/t,uv.getY(i)/t)
  }
  b.put(g,mat,0,0,z-depth*.5)
}

function retractable(b,x,z,length){
  const {group,box,rod,ball,m}=b
  group(x,0,z,0,()=>{
    const count=Math.ceil(length/.205)
    const width=length/count
    for(let j=0;j<=count;j++){
      const X=j*width
      for(const side of [-1,1])box(X,.771,side*.203,.031,1.24,.047,m.steel)
      box(X,1.389,0,.041,.043,.45,m.steel)
      if(j%2===0)ball(X,.105,.17,.08,m.black,8)
      if(j>=2){
        rod([X,.192,.227],[X-width*2,1.25,.227],.019,m.steel,.019,6)
        rod([X,1.25,.238],[X-width*2,.192,.238],.019,m.steel,.019,6)
      }
    }
    box(0,.786,0,.24,1.5,.66,m.steel,.055)
    box(.01,1.17,.331,.2,.38,.018,m.led)
    box(.01,1.195,.342,.146,.038,.018,m.red)
  })
}

export function southGate(b,env){
  const {box,group,m,cylinder,shade,plane,sign}=b
  const z=201,outer=11.86,span=1.099
  const block=(x,z,w,d)=>env.block(x*span,z,w*span,d)
  const low=x=>5.34-.35*(x/outer)**2
  const high=x=>7.08-.96*(x/outer)**2
  const crest=relief()
  group(0,0,z,0,()=>{
    archedBand(b,-outer,outer,low,x=>low(x)+.59,0,2.06,m.sandstone)
    archedBand(b,-outer,outer,x=>high(x)-.61,high,0,2.1,m.sandstone)
    archedBand(b,-5.42,5.42,x=>low(x)+.55,x=>high(x)-.54,0,1.92,m.sandstone)
    for(const t of [0,.57])archedBand(b,-outer,outer,x=>low(x)+t,x=>low(x)+t+.057,0,2.18,m.trim)
    archedBand(b,-outer,outer,high,x=>high(x)+.071,0,2.18,m.trim)
    for(const [i,letter] of [...'徐沟中学'].entries()){
      const x=(i-1.5)*1.62
      calligraphy(b,letter,x,6.21-.029*x*x/3,1.176,1.25,1.19)
    }
    group(0,0,0,PI,()=>sign('徐 沟 中 学',0,6.14,1.097,6.2,1.19,'#a11315','','STXingkai'))
    for(const d of [-1,1]){
      for(const [x,h,r] of [[5.36,7.76,.465],[11.23,7.17,.429]]){
        cylinder(d*x,h/2,.79,r,h,m.sandstone,r,40)
        cylinder(d*x,.093,.79,r+.069,.186,m.granite,r+.069,40)
        for(let y=.24;y<h-.33;y+=1.48)cylinder(d*x,y,.79,r+.011,.019,m.steel,r+.011,40)
        cylinder(d*x,h-.046,.79,r+.013,.092,m.trim,r+.013,40)
        shade(d*x,.79,3,2.5)
        block(d*x,z+.79,2*r,2*r)
      }
      box(d*9.76,3.73,-.18,.58,7.46,2.86,m.sandstone)
      box(d*8.38,1.93,.03,3.43,3.86,1.7,m.sandstone)
      box(d*8.44,2.1,-1.39,3.07,4.2,3.05,m.sandstone)
      box(d*8.44,4.24,-1.39,3.45,.136,3.48,m.trim)
      box(d*8.55,2.63,-2.927,2.43,1.34,.049,m.glass)
      box(d*7.02,2.63,-1.42,.044,1.34,2.52,m.glass)
      box(d*7.01,2.42,-1.42,.13,.035,2.56,m.steel)
      box(d*7.01,2.63,-1.42,.13,1.35,.053,m.steel)
      box(d*18.61,1.44,-.197,16.96,2.88,.66,m.sandstone)
      box(d*18.61,2.88,-.197,17,.112,.78,m.trim)
      box(d*18.61,.225,-.197,17,.45,.752,m.granite)
      plane(d*19.11,1.598,.146,15.8,2.09,crest)
      for(let j=0;j<6;j++){
        const x=d*(12.31+3*j)
        box(x,2.1,.965,.559,4.2,.667,m.sandstone).rotation.x=.041
        box(x,4.02,.17,.56,.478,2.28,m.sandstone).rotation.x=-.132
        box(x,.096,.858,.61,.192,.83,m.masonry)
      }
      block(d*17.76,z,22.28,2.72)
      block(d*8.44,z-1.39,3.07,3.05)
      const start=d===1?3.71:-6.57
      retractable(b,start,-.42,2.86)
      block(d*5.14,z-.42,2.88,.58)
    }
  }).scale.x=span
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
