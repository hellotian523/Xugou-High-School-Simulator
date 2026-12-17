import * as T from 'three'
import {drawn,seeded,vec} from './model.js'
import {bridgeDeck} from './campus.js'
import {bench} from './details.js'

const {sin,cos,PI}=Math
function stoneBridge(b,env){
  const {box,rod,ball,m}=b
  const cx=106,z=88
  for(let j=-13;j<13;j++){
    const x=cx+j+.5,y=bridgeDeck(x),slope=bridgeDeck(x+.5)-bridgeDeck(x-.5)
    box(x,y-.197,z,1.096,.389,3.087,m.tile).rotation.z=Math.atan(slope)
    for(const d of [-1,1]){
      const Z=z+d*1.443
      box(x,y-.091,Z,1.079,.32,.243,m.facade).rotation.z=Math.atan(slope)
      rod([x-.511,bridgeDeck(x-.511)+.813,Z],[x+.511,bridgeDeck(x+.511)+.813,Z],.074,m.trim,.074,8)
      for(const v of [-.25,.25])box(x+v,bridgeDeck(x+v)+.435,Z,.099,.8,.152,m.facade)
    }
  }
  for(let i=-6;i<=6;i++)for(const d of [-1,1]){
    const x=cx+i*2,y=bridgeDeck(x),Z=z+d*1.447
    box(x,y+.502,Z,.233,1.066,.225,m.facade)
    box(x,y+1.044,Z,.26,.09,.26,m.trim)
    ball(x,y+1.196,Z,.139,m.facade,10)
  }
  for(const d of [-1,1])env.block(cx,z+d*1.445,24.23,.186)
}
function cascades(b,env){
  const {m,put,ball,rod}=b
  const rng=seeded(872)
  const waterMap=drawn(512,512,(c,w,h)=>{
    c.fillStyle='#808080';c.fillRect(0,0,w,h)
    for(let i=0;i<4200;i++){
      const a=rng()*w,z=rng()*h
      c.strokeStyle=rng()<.45?'#42424255':'#e2e2e257'
      c.beginPath();c.moveTo(a,z);c.quadraticCurveTo(a+3,z+2,a+18*rng(),z-1);c.stroke()
    }
  })
  waterMap.wrapS=waterMap.wrapT=T.RepeatWrapping;waterMap.repeat.set(3.8,5.27)
  const water=new T.MeshStandardMaterial({color:0x345e61,bumpMap:waterMap,bumpScale:.23,metalness:.243,roughness:.284,envMapIntensity:1.11})
  const surface=put(new T.CircleGeometry(1,96),water,106,.167,77,[-PI/2,0,0],false)
  surface.scale.set(13.41,18,1)
  for(let j=0;j<144;j++){
    const a=j*PI/72,X=106+13.477*cos(a),Z=77+18.069*sin(a)
    const stone=b.box(X,.213,Z,Math.hypot(13.477*sin(a),18.069*cos(a))*.0456,.42,.343,m.facade)
    stone.rotation.y=Math.atan2(18.069*cos(a),13.477*sin(a))
  }
  for(let k=-18;k<18;k++){
    const v=k+.5,z=77+v
    if(Math.abs(z-88)<2)continue
    env.block(106,z,27.14*Math.sqrt(1-(v/18)**2),1.028)
  }
  const rockMats=[0x979081,0x726a58,0x695c4c,0xa6a094].map(color=>
    new T.MeshStandardMaterial({color,map:m.masonry.map,bumpMap:m.masonry.map,bumpScale:.21,roughness:.94}))
  function crag(x,y,z,width,height,depth,index){
    const g=new T.IcosahedronGeometry(1,2)
    const p=g.attributes.position
    for(let i=0;i<p.count;i++){
      const u=p.getX(i),v=p.getY(i),w=p.getZ(i)
      const n=1+.144*sin(u*8.1-v*6.7+w*4.49)+.066*cos(w*12.8+v*3.842)
      p.setXYZ(i,u*n+.165*v,v*(1+.124*sin(3.17*u+1.24*w)),w*n)
    }
    g.computeVertexNormals()
    const piece=put(g,rockMats[index%4],x,y,z)
    piece.rotation.y=rng()*3;piece.scale.set(width,height,depth)
  }
  for(let i=0;i<49;i++){
    const a=rng()*PI*2,u=6.14*cos(a)*rng(),v=3.162*sin(a)*rng()
    const h=.727+3.534*(1-.125*Math.abs(u))*(.54+rng()*.624)
    if(Math.abs(u)<1.48&&v>1.34)continue
    crag(106+u,h*.48,73+v,.61+rng()*.77,h*.64,.58+rng()*.54,i)
  }
  for(let i=0;i<9;i++)crag(98.3+rng()*4,.448,76+rng()*3,.969,.523+rng(),.883,i)
  crag(106,3.481,75.1,1.393,.423,1.583,1)
  const flow=drawn(256,256,(c,w,h)=>{
    for(let i=0;i<1000;i++){
      c.strokeStyle=rng()<.4?'#bbd5e657':'#f1faff69';c.lineWidth=.7+rng()
      const x=rng()*w,y=rng()*h
      c.beginPath();c.moveTo(x,y);c.lineTo(x+1.9*rng(),y+rng()*69);c.stroke()
    }
  })
  flow.wrapT=T.RepeatWrapping
  const foam=new T.MeshStandardMaterial({map:flow,color:0xd0e4e8,emissive:0x283535,side:T.DoubleSide,opacity:.68,transparent:true,depthWrite:false})
  const curtain=new T.PlaneGeometry(2.114,3.63,26,19)
  const {position:p,uv}=curtain.attributes
  for(let i=0;i<p.count;i++){
    const t=uv.getY(i),x=p.getX(i)
    p.setXYZ(i,x*(1.082-t*.187),.169+3.636*t,77.48-Math.pow(t,4)*1.65+.036*sin(x*21))
  }
  curtain.computeVertexNormals()
  put(curtain,foam,106,0,0,null,false)
  for(let i=0;i<5;i++){
    const hoop=put(new T.TorusGeometry(.24+i*.347,.026,4,48),0x9cbbb6,106,.174,77.479,[PI/2,0,0],false)
    hoop.scale.y=.678
  }
  for(let i=0;i<38;i++)ball(106+rng()*1.93-.966,.19+rng()*.08,77.3+rng()*.379,rng()*.098+.036,0xc4d7d1,6)
  const flag=env.flutter
  env.flutter=t=>{
    flag(t)
    waterMap.offset.set(.011*t,.038*t)
    flow.offset.y=t*.81
  }
  for(const [x,z] of [[95,69],[116,70],[120,84],[93,95],[114,94]]){
    for(let j=0;j<12;j++){
      const a=j*2.39
      rod([x,.24,z],[x+.986*cos(a),.727+rng()*.863,z+.95*sin(a)],.075,0x66732b,.005,5)
    }
  }
  stoneBridge(b,env)
}

function sculpture(b,env){
  const {m,box,put,cylinder}=b
  const x=106,z=112.591
  box(x,.149,z,7.793,.298,4.157,m.granite)
  box(x,.31,z,7.386,.11,3.824,m.steel)
  const colors=[0xc23c33,0xe6be32,0x377a78,0x3f5693,0x963c4a,0x8b9f40]
  const rods=[[-2.637,.83,.519,3.09,0],[-2,-.31,.123,5.271,1],[-1.41,.05,.141,4.439,2],[-.93,.77,.15,3.942,3],
    [-.64,-.34,.416,7.24,4],[0,.526,.316,8.154,0],[.639,-.179,.241,6.263,5],[.866,.82,.483,4.43,0],
    [1.738,.016,.167,5.772,2],[2.304,-.684,.162,6.51,3],[2.869,-.418,.111,5.271,1]]
  for(const [dx,dz,r,h,j] of rods){
    const g=new T.CylinderGeometry(r,r,h,30,1)
    const p=g.attributes.position
    for(let i=0;i<p.count;i++)if(p.getY(i)>0)p.setY(i,h*.5-.697*p.getZ(i)-.112*p.getX(i))
    g.computeVertexNormals()
    put(g,colors[j],x+dx,.364+h/2,z+dz)
    cylinder(x+dx,.437,z+dz,r*1.126,.161,m.steel,r*1.126,18)
  }
  env.block(x,z,7.79,4.17)
}

function beams(){
  const map=drawn(768,116,(c,w,h)=>{
    c.fillStyle='#193754';c.fillRect(0,0,w,h)
    for(let i=0;i<10;i++){
      c.lineWidth=3.5;c.strokeStyle=['#489588','#237679','#ad3528','#c98a3f','#42779a'][i%5]
      c.strokeRect(i*9,4*i,w-i*18,h-i*8)
    }
    for(let i=0;i<7;i++){
      c.save();c.translate(60+108*i,58)
      for(let j=0;j<8;j++){
        c.rotate(PI/4);c.beginPath();c.moveTo(0,0)
        c.quadraticCurveTo(20,-18,38,0);c.quadraticCurveTo(20,18,0,0)
        c.fillStyle=j%2?'#196067':'#377f8a';c.fill()
        c.lineWidth=1.86;c.strokeStyle='#d1ad5b';c.stroke()
      }
      c.fillStyle='#ac4836';c.beginPath();c.arc(0,0,9,0,2*PI);c.fill();c.restore()
    }
  })
  return new T.MeshStandardMaterial({map,roughness:.57})
}
function gallery(b,env){
  const {m,box,cylinder,ball,group,rod,put}=b
  const lacquer=0xb72518,jade=0x19685d,tile=0xd58628
  const trim=beams()
  const x=124,z=82.11
  group(x,0,z,0,()=>{
    box(0,-.028,0,4.782,.155,45.684,m.tile)
    for(const d of [-1,1]){
      for(let j=-6;j<=6;j++){
        const X=d*2.063,Z=j*3.678
        cylinder(X,1.978,Z,.152,3.83,lacquer,.139,16)
        cylinder(X,.176,Z,.293,.271,m.masonry,.226,16)
        cylinder(X,.373,Z,.204,.157,m.facade,.19,16)
        for(let i=0;i<3;i++){
          box(X,3.442+i*.194,Z,.396+i*.307,.189,.434+i*.39,i===1?0x245d85:jade)
          box(X,3.369+i*.186,Z,.464+i*.277,.113,.566+i*.398,lacquer)
        }
        env.block(x+X,z+Z,.423,.424)
        if(j===6)continue
        const mid=Z+1.839
        group(X,0,mid,d*PI/2,()=>{
          box(0,3.97,0,3.688,.479,.307,trim)
          box(0,3.678,0,3.658,.09,.34,jade)
          for(let i=-2;i<=2;i++){
            box(i*.621,3.398,0,.072,.457,.082,lacquer)
            box(i*.621+.159,3.443,0,.302,.06,.07,lacquer)
          }
          box(0,3.198,0,3.63,.084,.136,lacquer)
          if(j===1||j===0||j===-4||j===4)return
          box(0,.253,0,3.68,.408,.348,m.facade)
          box(0,.984,0,3.68,.092,.168,jade)
          box(0,.493,0,3.68,.073,.146,lacquer)
          for(let i=-3;i<=3;i++){
            box(i*.447,.721,0,.064,.495,.079,lacquer)
            box(i*.447+.109,.772,0,.219,.041,.08,jade)
          }
          env.block(x+X,z+mid,.331,3.697)
        })
      }
    }
    // Layered, concave tiled roofs with curled corners and projecting ridges.
    for(const [center,len,lift] of [[-15.363,15.33,0],[0,15.322,.435],[15.363,15.33,0]]){
      for(const d of [-1,1]){
        const point=(u,v)=>[d*u*3.01,4.284+lift+1.457*(1-u)**2+.153*u+.552*(Math.abs(v)**9)*u,center+v*len*.5]
        const roof=new T.PlaneGeometry(1,1,10,34)
        const p=roof.attributes.position,uv=roof.attributes.uv
        for(let i=0;i<p.count;i++)p.setXYZ(i,...point(uv.getX(i),uv.getY(i)*2-1))
        roof.computeVertexNormals()
        put(roof,tile,0,0,0).material.side=T.DoubleSide
        for(let j=-35;j<=35;j++){
          const v=j/35
          for(let i=0;i<5;i++)rod(point(i/5,v),point((i+1)/5,v),.062,0xf1aa47,.062,5)
          ball(...point(1,v),.077,0xe99833,6)
        }
        for(let k=0;k<13;k++){
          const Z=center+(k-6)*1.23
          box(d*1.98,4.116+lift,Z,2.023,.157,.154,lacquer).rotation.z=-d*.068
        }
        box(d*2.333,4.21+lift,center,.279,.316,len,jade)
        for(let i=0;i<6;i++)rod(point(i/6,1),point((i+1)/6,1),.128,0xc88429,.125,8)
        rod(point(1,1),[d*3.215,5.292+lift,center+len*.514],.097,tile,.038)
      }
      rod([0,5.817+lift,center-len*.526],[0,5.817+lift,center+len*.526],.149,tile)
      box(0,4.177,center,4.453,.149,len,lacquer)
    }
  })
  const X=97,Z=61.459
  group(X,0,Z,0,()=>{
    cylinder(0,.117,0,3.319,.234,m.tile,3.231,6)
    for(let j=0;j<6;j++){
      const angle=j*PI/3
      const x=2.488*sin(angle),z=2.488*cos(angle)
      cylinder(x,2.17,z,.16,4.185,lacquer,.136,14)
      cylinder(x,.354,z,.275,.402,m.facade,.217,12)
      env.block(X+x,Z+z,.379,.379)
      group(0,0,0,angle+PI/6,()=>{
        box(0,4.037,2.164,2.528,.514,.364,trim)
        box(0,3.751,2.164,2.58,.143,.407,jade)
        const curve=(u,v)=>[u*1.937*v,6.899-3.682*v+1.207*v*v+.863*u*u*v*v,v*3.356]
        const face=new T.PlaneGeometry(1,1,18,12),{uv,position:p}=face.attributes
        for(let i=0;i<p.count;i++)p.setXYZ(i,...curve(2*uv.getX(i)-1,uv.getY(i)))
        face.computeVertexNormals()
        put(face,tile,0,0,0).material.side=T.DoubleSide
        for(let k=-8;k<=8;k++)for(let i=0;i<6;i++)
          rod(curve(k/8,i/6),curve(k/8,(i+1)/6),k===8?.128:.051,0xe99b37,k===8?.129:.061,6)
        rod(curve(1,1),[2.18,5.792,3.613],.112,tile,.017)
      })
    }
    for(let j=0;j<4;j++)ball(0,6.873+j*.247,0,.259-j*.032,tile,12)
  })
}

export function eastGarden(b,env){
  const {m,box}=b
  gallery(b,env)
  cascades(b,env)
  sculpture(b,env)
  const rnd=seeded(310)
  for(const [x,z,w,l] of [[85,78,9,34],[102,104,31,4],[85,115,9,10],[136,86,11,54],[125,117,13,6]]){
    box(x,.102,z,w,.206,l,m.masonry)
    box(x,.218,z,w-.323,.044,l-.315,m.lawn)
    for(let i=0;i<l/3;i++)env.hedges.push([x+w*.364,z-l*.43+i*2.536,1.23+rnd()])
    if(l>10)for(let i=0;i<l/7;i++)env.tree(x-.5,z-l*.417+i*7.373,6.259+rnd()*3)
  }
  for(const z of [68,86,97]){
    bench(b,128.3,z,PI/2)
    env.block(128.3,z,.618,2.108)
  }
}
