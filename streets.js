import * as T from 'three'
import {drawn,seeded} from './model.js'
import {lamp,bench} from './details.js'
import {spots} from './campus.js'

const {PI,sin,cos}=Math
const crossings=[[75.545,-52.7],[89.073,-68.8],[75.545,spots.arts.z],[75.545,25.1]]
function road(b,x,z,w,d,curbs=true){
  const {box,m}=b
  box(x,-.043,z,w,.111,d,m.asphalt).castShadow=false
  if(!curbs)return
  for(const side of [-1,1]){
    if(w>d)box(x,.033,z+side*d/2,w,.083,.262,m.facade)
    else {
      // Drop the kerb at each crossing without splitting the road texture.
      const end=z+d/2
      let start=z-d/2
      for(const [lane,at] of crossings){
        if(lane!==x||at<start||at>end)continue
        box(x+w/2*side,.033,(start+at-1.45)/2,.248,.083,at-1.45-start,m.facade)
        start=at+1.45
      }
      box(x+w/2*side,.033,(start+end)/2,.248,.083,end-start,m.facade)
    }
  }
}
function hedge(b,env,x,z,n,step,dir,scale=1){
  const rand=seeded((x+.371*z)*632.2)
  for(let i=0;i<n;i++){
    const len=i*step
    env.hedges.push([x+(dir?0:len),z+(dir?len:0),scale*(.98+rand()*.248),i%9<4?0xced981:0x8eae61])
  }
}

function avenue(b,env,x,z,n,pace,axis,h,narrow=true){
  const rand=seeded((x+.371*z)*446.2)
  for(let i=0;i<n;i++){
    const X=x+(axis?0:pace*i),Z=z+(axis?pace*i:0)
    env.tree(X+rand()*.37-.184,Z+rand()*.439-.219,h*(.777+rand()*.411),narrow)
    b.shade(X,Z,h*.92,h*.72,.065)
  }
}

function marigold(seed,petalColor){
  const rnd=seeded(seed)
  const pos=[],color=[],idx=[]
  const rgb=new T.Color(),stem=0x587929
  function vertex(x,y,z,tone,factor){
    pos.push(x,y,z)
    rgb.setHex(tone).multiplyScalar(factor)
    color.push(rgb.r,rgb.g,rgb.b)
  }
  function strip(rows,fn){
    const base=pos.length/3
    for(let i=0;i<rows;i++){
      for(let j=-1;j<=1;j++)fn(i/(rows-1),j)
      if(i>0)for(let k=0;k<2;k++){
        const v=base+(i-1)*3+k
        idx.push(v,v+3,v+4,v+4,v+1,v)
      }
    }
  }
  for(let i=0;i<4;i++){
    const a=i*PI*.5,x=cos(a)*.008,z=sin(a)*.008
    vertex(x,0,z,stem,.513)
    vertex(x,.41,z,stem,1.1)
    const s=i*2,n=(s+2)%8
    idx.push(s,s+1,n,n,s+1,n+1)
  }
  for(let j=0;j<9;j++){
    const a=j*2.4,l=.12+.135*rnd()
    strip(5,(v,u)=>{
      const d=l*v,side=u*.051*(sin(v*PI)+.019)
      vertex(d*cos(a)-side*sin(a),.022+j*.032+.127*sin(v*2.69)+.02*Math.abs(u),d*sin(a)+side*cos(a),
        j%2?0x42611a:0x78952f,.52+v*.58+.11*Math.abs(u))
    })
  }
  for(let j=0;j<15;j++){
    const a=j*2.399,L=j<9?.082:.06,h=rnd()*.025
    strip(5,(v,u)=>{
      const d=.009+L*v,side=(.007+.019*sin(PI*v*.848))*u
      vertex(d*cos(a)-side*sin(a),.4+h+v*(j<9?.014:.055)+.026*sin(v*2.5)+.012*u*u,d*sin(a)+side*cos(a),
        v<.35?0xd18424:petalColor,.657+.54*v)
    })
  }
  for(let j=0;j<11;j++){
    const k=pos.length/3,a=j*2*PI/11
    for(const t of [a,a+.58]){
      vertex(.026*cos(t),.444,.026*sin(t),0xe4a136,.9)
    }
    vertex(0,.471,0,0xefad3c,1.38)
    idx.push(k,k+1,k+2)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(color,3))
  g.setIndex(idx);g.computeVertexNormals()
  return g
}
function flowerbed(b,x,z,w,d,phase,hedgeDepth=0){
  const {m,box}=b,rnd=seeded(1217+phase)
  box(x,.113,z,w,.222,d,m.masonry)
  box(x,.236,z,w-.162,.027,d-.168,m.lawn)
  z+=hedgeDepth/2
  d-=hedgeDepth
  const live=new T.Object3D()
  const flowers=b.m.blooms??=[0xfbbc22,0xc8323e,0xe28070].map((color,i)=>marigold(904+i,color))
  const bloom=b.m.petal??=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  for(let i=0;i<3;i++){
    const count=Math.ceil(w*d*2.7)
    const mesh=new T.InstancedMesh(flowers[(i+phase)%3],bloom,count)
    for(let j=0;j<count;j++){
      live.position.set(x+(rnd()-.5)*(w-.36),.244,z+(rnd()-.5)*(d-.388))
      live.scale.setScalar(.59+rnd()*.792)
      live.rotation.set(rnd()*.52-.26,rnd()*PI*2,rnd()*.62-.31)
      live.updateMatrix()
      mesh.setMatrixAt(j,live.matrix)
    }
    mesh.receiveShadow=true;mesh.castShadow=true;b.root.add(mesh)
  }
}

function parterres(b,env){
  const {m,box,group,cylinder,sign,shade}=b
  for(const d of [-1,1]){
    // Parallel spurs with curved paths to either side of the sculpture.
    const right=d>0
    const n=right?14:6
    for(let i=0;i<n;i++){
      const x=d*(25+i*7.69)
      if(right&&Math.abs(x-75.545)<4.4)continue
      for(const side of [-1,1]){
        const z=174+side*8.084
        if(i!==0||side===1)env.tree(x,z,5.76+(i*3%5)+side*.427,i%4===1)
        shade(x,z,9,6,.097)
      }
    }
    for(const side of [-1,1]){
      for(const [a,c] of right?[[20,71.67],[79.42,138]]:[[-70,-20]]){
        hedge(b,env,a+1,174+side*10.57,Math.floor((c-a-1)/1.311),1.311,false,1.282)
        box((a+c)/2,.177,174+side*11.427,c-a,.337,.287,m.sandstone)
      }
    }
    hedge(b,env,d*20.621,164,10,2.053,true,1.992)
    flowerbed(b,d*17.317,176.338,3.26,12.35,d>0?1:0)
    flowerbed(b,d*18.44,166.626,2.23,5.216,d>0?2:4)
    for(let i=0;i<42;i++){
      const x=(21.031+i*(right?2.763:1.143))*d
      if(right&&Math.abs(x-75.545)<5.6)continue
      const z=174.447+2.902*sin(i*.333)
      const path=box(x,.098,z,right?3.135:1.737,.064,2.42,m.stone)
      path.rotation.y=-.283*cos(i*.333)*d
    }
    for(let i=0;i<(right?4:2);i++){
      const x=right&&i===2?67.2:(26+i*23.8)*d
      bench(b,x,171.35,0,.073)
      env.block(x,171.35,2.137,.612)
      lamp(b,env,x+1.697*d,179.276)
    }
    group(d*25.74,0,161.44,0,()=>{
      for(const s of [-1,1])cylinder(4.121*s,1.535,0,.094,3.07,m.steel)
      box(0,1.875,0,8.416,2.331,.172,m.metalPanel)
      box(0,3.147,0,8.91,.169,1.148,m.steel)
      box(0,2.733,.106,8.11,.427,.085,0x285270)
      sign(right?'校 园 风 采':'校 园 文 化',0,2.749,.163,4.184,.427,'#fff6d7')
      for(let i=-2;i<=2;i++){
        box(i*1.57,1.727,.108,1.416,1.328,.079,0xeeebde)
        for(let j=0;j<6;j++)box(i*1.57,2.167-j*.154,.159,1.116,.037,.019,j?0x7b8489:0xa83d31)
      }
    })
    env.block(d*25.74,161.44,8.47,.315)
    for(let k=0;k<3;k++)env.tree(d*(31.36+5.474*k),196.862,6.985+2.48*k)
    for(let k=0;k<7;k++)env.tree(d*(45.6+5.566*k),197.48,11.473+1.429*(k%3),true)
    for(let i=0;i<7;i++){
      const x=(24.937+i*5.133)*d
      box(x,.06,152.242,4.954,.12,2.096,m.lawn)
      hedge(b,env,x-1.663,152.289,4,1.074,false,1.423)
    }
  }
  for(const [x,z,title] of [[39,184.414,'桃李园'],[-31,184.123,'小花园']]){
    box(x,.636,z,2.516,1.271,.776,m.masonry,.319)
    sign(title,x,.694,z+.413,1.96,.69,'#8f1f1d','','STXingkai')
    env.block(x,z,2.413,.764)
  }
}

export function streets(b,env){
  const {m,box}=b
  // End at the cross streets' edges so neither the kerbs nor a second surface span the junction.
  const north=-60.74-9.517/2,south=-60.74+9.517/2
  function section(x,w,a,c){road(b,x,(a+c)/2,w,c-a)}
  section(-78,8.36,-86,north)
  section(-78,8.36,south,48.97-4.815/2)
  section(-78,8.36,48.97+4.815/2,186.29)
  section(75.545,7.713,south,48.97-4.815/2)
  section(75.545,7.713,48.97+4.815/2,186.29)
  section(89.073,7.56,-261.11+6.23/2,north)
  road(b,151.5,-33.923,8.188,458)
  road(b,0,-163,10.963,234)
  road(b,0,-60.74,354,9.517,false)
  road(b,-1.39,48.97,161.58,4.815,false)
  road(b,78,-261.11,157.884,6.23,false)
  road(b,-214,-33.44,20.437,497.286,false)
  road(b,244,-36.16,17.612,489.146,false)
  for(let i=-5;i<7;i++)box(4+i*10,.021,-60.749,4.433,.012,.116,0xe6ded1)
  for(const [x,z] of crossings){
    for(let j=-4;j<=4;j++)box(x+j*.8,.018,z,.42,.009,2.6,0xe9e7d9).castShadow=false
  }
  for(const z of [-260,-217,-172,-123,-82]){
    lamp(b,env,6.72,z)
    lamp(b,env,-6.72,z+6.16)
  }
  for(const z of [-242,-157,-92,-51,1,60,114,151]){
    lamp(b,env,z===-157?-66.67:-72.657,z)
    if(z<0)lamp(b,env,95.619,z)
    else lamp(b,env,70.486,z)
  }
  parterres(b,env)
  avenue(b,env,-181,-264,65,7.048,true,11.1)
  avenue(b,env,-172,-79,12,7.04,false,10.2,false)
  avenue(b,env,-65.786,-254,25,6.991,true,12.816)
  avenue(b,env,-4.421,-241,23,7.156,true,10.441)
  avenue(b,env,9.172,-251,27,6.938,true,11.676,false)
  avenue(b,env,-168,-270,24,6.563,false,10.873)
  avenue(b,env,13,-269,27,6.894,false,12.367)
  avenue(b,env,-86.916,-45,2,8.881,true,10.486)
  avenue(b,env,-86.916,-18.357,22,8.881,true,10.486)
  avenue(b,env,-71.328,61,14,7.987,true,10.428)
  env.tree(80.481,-55.05,9.619)
  // Leave the portico, the west approach and the view of the sign clear.
  env.tree(80.481,-49.36,8.98,true)
  avenue(b,env,80.481,-17.058,2,8.788,true,9.619)
  avenue(b,env,80.481,.518,16,8.788,true,9.619,false)
  avenue(b,env,144.597,-140.714,32,10.113,true,12.41)
  avenue(b,env,132.466,-48.849,22,9.17,true,9.109,false)
  avenue(b,env,206.319,-247,58,7.461,true,12.813)
  for(const [x,z,w,d] of [[175,3,71.68,91.24],[170,174,59,41],[195,-161,19,175],
    [-66,-168,4.22,186],[-87,103,4.72,166],[10,-161,4.05,171],[138,64,11,169]]){
    box(x,.003,z,w,.1,d,m.lawn).castShadow=false
  }
  for(const x of [155.947,165.71,179.337,188.191,199.273])avenue(b,env,x,-36.77,10,8.588,true,11.434,false)
  for(const d of [-1,1]){
    for(const e of [-1,1]){
      for(let i=0;i<5;i++){
        const x=d*(17.802+i*6.494),z=e*(44.148-1.654*i)
        if(Math.hypot(x,z)>47.8)env.tree(x,z,8.887+i*.791)
      }
    }
    flowerbed(b,d*60,50,9.66,2.827,3)
    // Keep the hedge and flowers inside one raised bed, south of the crossing.
    flowerbed(b,d*60,-49.25,9.66,3.9,3,1.8)
    hedge(b,env,d*60-3.8,-50.3,9,.95,false,.99)
    env.block(d*60,-49.25,9.66,3.9)
    hedge(b,env,d*11,-84,20,1.76,false,1.61)
  }
  flowerbed(b,92.53,105.709,11,2.716,0)
  flowerbed(b,116.68,102.736,9,2.533,2)
  for(let j=0;j<4;j++){
    const cx=106+(j<2?-1:1)*10.561,Z=111.41+j%2*5.137
    hedge(b,env,cx-3.22,Z,7,1.023,false,1.186)
  }
}

// The surrounding blocks are scenery for the skyline, not additional playable schools.
export function horizon(b,env){
  const rand=seeded(730671)
  const {m,box,plane,group}=b
  const highRise=drawn(768,1024,(c,w,h)=>{
    c.fillStyle='#c0b6a5';c.fillRect(0,0,w,h)
    for(let i=0;i<12;i++)for(let j=0;j<16;j++){
      const x=64*i,y=64*j
      c.fillStyle=['#615e5b','#777a7b','#526274','#898681'][Math.floor(rand()*4)]
      c.fillRect(x+11,y+12,44,39)
      c.fillStyle='#ebe2d2';c.fillRect(x+32,y+12,2,43);c.fillRect(x+9,y+24,48,2)
      c.fillRect(x+2,y+58,64,5)
      if(i%4===0){c.fillStyle='#a2a8a8';c.fillRect(x+5,y+35,55,22)}
    }
  })
  const facing=new T.MeshStandardMaterial({map:highRise,color:0xb4b7b4,roughness:.73})
  const city=[0xc4b3a0,0xc4c7c3,0xa19e94,0xb1b1a5]
  function block(x,z,width,h,angle){
    group(x,0,z,angle,()=>{
      box(0,h/2-.91,0,width,h+1.82,16.641,city[Math.floor(rand()*4)])
      box(0,h+.129,0,width+.713,.3,17.298,m.masonry)
      box(-width*.187,h+1.429,0,width*.281,3.424,9.368,m.plaster)
      for(const d of [-1,1]){
        plane(0,h*.496,d*8.482,width-.431,h*.969,facing,[0,d===1?0:PI,0])
        box(d*width*.355,h/2,0,1.239,h,17.785,m.cream)
      }
    })
  }
  for(const d of [-1,1]){
    for(let i=0;i<12;i++){
      const z=-285+i*52.54
      block(d*316+rand()*48,z,40+rand()*10,29+rand()*24,PI/2)
      if(i%3>0)block(d>0?282:-257,z,20+rand()*18,9+rand()*13,PI/2)
      block(-302+i*54,d===1?288+rand()*20:-371-rand()*50,35+rand()*14,d===1?17+rand()*34:24+rand()*18,0)
    }
    avenue(b,env,d<0?-193:227,-280,72,7.11,true,13.45)
    avenue(b,env,-251,d===1?244:-310,75,7.284,false,11.87,true)
  }
  // Outer blocks use a low-contrast ground plan so the campus silhouette
  // stays legible from above without a sharp-edged scenery cut-off.
  const outskirts=drawn(2048,2048,(c,w,h)=>{
    c.fillStyle='#73795d';c.fillRect(0,0,w,h)
    for(let j=0;j<10;j++)for(let i=0;i<10;i++){
      const x=i*205,y=j*205
      c.fillStyle='#918e81';c.fillRect(x,y,202,201)
      c.fillStyle=['#656d54','#737c5d','#787f62','#6d785a'][Math.floor(rand()*4)]
      c.fillRect(x+11,y+9,188,189)
      for(let k=0;k<4;k++){
        c.fillStyle='#898778';c.fillRect(x+14,y+17+k*46,181,5)
        const u=x+28+rand()*20,v=y+25+k*46
        if(rand()<.769){
          c.fillStyle='#545b4b';c.fillRect(u-5,v-4,119,25)
          c.fillStyle='#9b998a';c.fillRect(u,v,118,22)
          c.fillStyle='#848478';c.fillRect(u+2,v+9,113,4)
        }
      }
      for(let k=0;k<128;k++){
        c.beginPath();c.arc(x+15+rand()*182,y+10+rand()*186,1.44+rand()*6.81,0,2*PI)
        c.fillStyle=rand()>.5?'#4251396d':'#55654272';c.fill()
      }
    }
    for(let i=0;i<148000;i++){
      c.fillStyle=rand()<.5?'#25342131':'#f8e9dc28'
      c.fillRect(rand()*w,rand()*h,2.63,2.65)
    }
  })
  outskirts.wrapS=outskirts.wrapT=T.RepeatWrapping
  outskirts.repeat.set(8,8)
  plane(0,-1.63,0,7900,7900,new T.MeshLambertMaterial({map:outskirts}),[-PI/2,0,0])
  for(const [x,z,w,d] of [[-229,-38,87,478],[241,-38,50,478],[0,-303,537,58],[0,254,539,41]]){
    box(x,-.324,z,w,.61,d,m.lawn).castShadow=false
  }
}
