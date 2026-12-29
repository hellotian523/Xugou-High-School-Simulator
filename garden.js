import * as T from 'three'
import {drawn,seeded} from './model.js'
import {bridgeDeck} from './campus.js'
import {bench,planter} from './details.js'

const {sin,cos,PI}=Math
export function cragGeometry(){
  const g=new T.IcosahedronGeometry(1,2),p=g.attributes.position
  for(let i=0;i<p.count;i++){
    const u=p.getX(i),v=p.getY(i),w=p.getZ(i)
    const n=1+.144*sin(u*8.1-v*6.7+w*4.49)+.066*cos(w*12.8+v*3.842)
    p.setXYZ(i,u*n+.165*v,v*(1+.124*sin(3.17*u+1.24*w)),w*n)
  }
  g.computeVertexNormals()
  return g
}
function stoneBridge(b,env){
  const {box,put,ball,m}=b
  const cx=106,z=88
  const arch=new T.Shape()
  arch.moveTo(-13,0)
  arch.quadraticCurveTo(0,2*bridgeDeck(cx),13,0)
  arch.lineTo(4.2,0)
  arch.quadraticCurveTo(0,2.34,-4.2,0)
  arch.closePath()
  put(new T.ExtrudeGeometry(arch,{depth:3.1,bevelEnabled:false,curveSegments:48}),m.limestone,cx,.014,z-1.55)
  function course(a,b,y0,y1,Z,h,w,mat){
    box(cx+(a+b)/2,(y0+y1)/2,Z,Math.hypot(b-a,y1-y0),h,w,mat).rotation.z=Math.atan2(y1-y0,b-a)
  }
  for(const d of [-1,1]){
    const Z=z+d*1.436
    const soffit=t=>1.17*(1-(t/4.2)**2)+.081
    for(let i=-12;i<12;i++){
      const a=i*.35+.006,b=a+.338
      course(a,b,soffit(a),soffit(b),z+d*1.558,.189,.075,m.trim)
    }
    for(let i=-5;i<=5;i++){
      const x=2.47*i,y=bridgeDeck(cx+x)
      box(cx+x,y+.559,Z,.24,1.128,.247,m.limestone)
      if(i===5)break
      const next=x+2.47,end=bridgeDeck(cx+next)
      course(x,next,y+.219,end+.219,Z,.46,.189,m.limestone)
      course(x,next,y+.826,end+.826,Z,.162,.177,m.trim)
    }
    env.block(cx,Z,24.94,.246)
    for(const x of [96.7,115.3]){
      const Z=z+d*2.51
      box(x,1.46,Z,.218,2.92,.218,m.black)
      box(x,2.196,Z,.246,1.37,.246,m.light)
      for(const a of [-.12,.12])for(const v of [-.12,.12])box(x+a,2.196,Z+v,.029,1.38,.029,m.black)
      for(let i=0;i<=4;i++)box(x,1.506+i*.345,Z,.273,.03,.273,m.black)
      env.lamps.push([x,2.23,Z])
      env.block(x,Z,.28,.28)
    }
  }
  // The existing story clue is on the inside of the middle post.
  for(const [u,v,r] of [[0,0,.047],[-.063,.047,.018],[-.026,.075,.02],[.026,.075,.02],[.063,.047,.018]])
    ball(cx+u,bridgeDeck(cx)+.571+v,z-1.312,r,m.patina,10).scale.z=.18
}

// The two wider landings bracket the offset central span.
function walkZ(x){return 101+Math.max(0,Math.min(2,(x-104)*.5))}
function walkHalf(x){return x<97||x>115?2.75:1.75}
function timberBridge(b,env){
  const {box,m}=b
  const timber=new T.MeshStandardMaterial({color:0xe78d34,bumpMap:m.wood.map,bumpScale:.026,roughness:.61})
  for(let x=92.125;x<120;x+=.25){
    const z=walkZ(x),h=walkHalf(x)
    const plank=box(x,.015,z,.244,.09,2*h,timber)
    if(x>104&&x<108){
      const p=plank.geometry.attributes.position
      for(let j=0;j<p.count;j++)p.setZ(j,p.getZ(j)+p.getX(j)*.5)
      plank.geometry.computeVertexNormals()
    }
  }
  function rail(x,z,X,Z){
    const dx=X-x,dz=Z-z,L=Math.hypot(dx,dz)
    const n=Math.ceil(L/.24)
    for(const y of [.154,.89])
      box(x+dx/2,y,z+dz/2,L,.119,.102,timber).rotation.y=-Math.atan2(dz,dx)
    for(let j=0;j<=n;j++){
      const post=j===0||j===n||j%7===0,w=post?.119:.056
      box(x+dx*j/n,post?.557:.526,z+dz*j/n,w,post?1.039:.658,w,timber)
    }
    if(!dx||!dz)env.block(x+dx/2,z+dz/2,Math.abs(dx)+.119,Math.abs(dz)+.119)
    else for(let i=0;i<8;i++)env.block(x+dx*(i+.5)/8,z+dz*(i+.5)/8,.56,.35)
  }
  for(const d of [-1,1]){
    for(const [a,b] of [[92,97],[97,104],[104,108],[108,115],[115,120]]){
      const off=d*(walkHalf((a+b)/2)-.08)
      rail(a,walkZ(a)+off,b,walkZ(b)+off)
    }
    for(const x of [97,115])rail(x,walkZ(x)+d*1.67,x,walkZ(x)+d*2.67)
  }
}

function pond(b,env,water){
  // Paired bank positions every three metres, sampled north to south.
  const banks=new T.SplineCurve([[106,106],[97,115.5],[93.7,118.5],[93,119.3],[95,119.1],
    [97.7,118.5],[97.1,117.1],[96.9,115.8],[99.2,113.1],[100.4,111.8],[100.9,111.3],
    [100.3,111.8],[98.8,113.5],[95.3,116.1],[93.1,118.1],[93.5,118.9],[95.7,117.9],
    [97.4,114.7],[98.8,108.3],[103.3,103.3]].map(([x,y])=>new T.Vector2(x,y)))
  const left=[],right=[]
  const rows=6*(banks.points.length-1)
  for(let i=0;i<=rows;i++){
    const {x:a,y:c}=banks.getPoint(i/rows)
    // Round off the ends, where the two banks are nearly horizontal.
    const z=58+i*.5+(i<6?i*(i-6)/12:i>rows-6?(rows-i)*(6-rows+i)/12:0)
    for(const [bank,x] of [[left,a],[right,c]]){
      const prev=bank.at(-1)
      bank.push(new T.Vector2(x,-z))
      if(!prev||Math.abs(z-.25-walkZ(x))<=walkHalf(x))continue
      const dx=x-prev.x,dz=z+prev.y
      b.box(x-dx/2,.099,z-dz/2,Math.hypot(dx,dz)+.029,.202,.211,b.m.limestone).rotation.y=-Math.atan2(dz,dx)
    }
    if(!i||Math.abs(z-.25-88)<1.5)continue
    // Clip the solid shoreline to the same deck outline used by the planks.
    const start=(a+left[i-1].x)/2,end=(c+right[i-1].x)/2,dz=z+left[i-1].y
    let edge=start
    if(z>98&&z<=106)for(let x=start;x<end;x+=.25){
      if(Math.abs(z-.25-walkZ(x+.125))>walkHalf(x+.125))continue
      if(x>edge)env.block((x+edge)/2,z-.25,x-edge,.51)
      edge=x+.25
    }
    if(end>edge)env.block((end+edge)/2,z-dz/2,end-edge,dz+.01)
  }
  const shape=new T.Shape([...left,...right.reverse()])
  b.put(new T.ShapeGeometry(shape),water,0,.019,0,[-PI/2,0,0],false)
}
function cascades(b,env){
  const {m,put,ball}=b
  const rng=seeded(872)
  const waterMap=drawn(512,512,(c,w,h)=>{
    c.fillStyle='#808080';c.fillRect(0,0,w,h)
    for(let i=0;i<4200;i++){
      const a=rng()*w,z=rng()*h
      c.strokeStyle=rng()<.45?'#42424255':'#e2e2e257'
      c.beginPath();c.moveTo(a,z);c.quadraticCurveTo(a+3,z+2,a+18*rng(),z-1);c.stroke()
    }
  })
  waterMap.wrapS=waterMap.wrapT=T.RepeatWrapping;waterMap.repeat.set(.142,.17)
  const water=new T.MeshStandardMaterial({color:0x1b392e,bumpMap:waterMap,bumpScale:.29,metalness:.32,roughness:.32,envMapIntensity:.56})
  pond(b,env,water)
  const rockMats=[0x979790,0x8f8073,0x626863,0xadb1a9].map(color=>
    new T.MeshStandardMaterial({color,map:m.strata.map,bumpMap:m.strata.map,bumpScale:.095,roughness:.94}))
  function crag(x,y,z,width,height,depth,index){
    const piece=put(cragGeometry(),rockMats[index%4],x,y,z)
    piece.rotation.y=rng()*3;piece.scale.set(width,height,depth)
  }
  for(let i=-5;i<=5;i++){
    const h=1.85+1.176*cos(i*.663)+rng()
    for(let j=0;j<4;j++)crag(106+i*1.38+rng()-.5,h*(.18+j*.232),64+rng()*1.9,1.04+rng()*.7,h*.25,1.44,i+5+j)
  }
  for(const [x,z,h,r] of [[99,65,2.6,.84],[101,64,2.9,1.08],[103,65,4.38,1.09],[104.5,64,5.29,1.37],
    [106,64,6.04,1.4],[107.69,64.6,5.6,1.31],[109,64,4.2,1.09],[112.6,65,3.42,.94]])
    crag(x,h*.68,z,r,h*.358,r,Math.floor(x))
  crag(112.6,.68,65,1.2,.847,1.35,2)
  crag(106,3.481,66.1,1.643,.323,1.583,1)
  const flow=drawn(256,256,(c,w,h)=>{
    for(let i=0;i<1000;i++){
      c.strokeStyle=rng()<.4?'#bbd5e657':'#f1faff69';c.lineWidth=.7+rng()
      const x=rng()*w,y=rng()*h
      c.beginPath();c.moveTo(x,y);c.lineTo(x+1.9*rng(),y+rng()*69);c.stroke()
    }
  })
  flow.wrapT=T.RepeatWrapping
  const foam=new T.MeshStandardMaterial({map:flow,color:0xd0e4e8,emissive:0x283535,side:T.DoubleSide,opacity:.68,transparent:true,depthWrite:false})
  const curtain=new T.PlaneGeometry(1.34,3.63,26,19)
  const {position:p,uv}=curtain.attributes
  for(let i=0;i<p.count;i++){
    const t=uv.getY(i),x=p.getX(i)
    p.setXYZ(i,x*(1.082-t*.187),.019+3.636*t,68.48-Math.pow(t,4)*1.65+.036*sin(x*21))
  }
  curtain.computeVertexNormals()
  put(curtain,foam,106,0,0,null,false)
  for(let i=0;i<5;i++){
    const hoop=put(new T.TorusGeometry(.24+i*.347,.018,4,48),0x9cbbb6,106,.024,68.479,[PI/2,0,0],false)
    hoop.scale.y=.678
  }
  for(let i=0;i<38;i++)ball(106+rng()*1.63-.815,.025+rng()*.08,68.3+rng()*.379,rng()*.084+.03,0xc4d7d1,6)
  const flag=env.flutter
  env.flutter=t=>{
    flag(t)
    waterMap.offset.set(.011*t,.038*t)
    flow.offset.y=t*.81
  }
  stoneBridge(b,env)
  timberBridge(b,env)
}

function sculpture(b,env){
  const {m,box,put,cylinder}=b
  const x=106,z=132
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
    for(let i=0;i<5;i++){
      c.lineWidth=3.5;c.strokeStyle=['#489588','#237679','#ad3528','#c98a3f','#42779a'][i%5]
      c.strokeRect(i*9,4*i,w-i*18,h-i*8)
    }
    c.fillStyle='#f2e8d5';c.fillRect(53,21,662,74)
    c.fillStyle='#b95932';c.beginPath();c.arc(533,43,10,0,2*PI);c.fill()
    for(let j=0;j<3;j++){
      c.fillStyle=['#a7bec0','#668992','#2b555a'][j]
      c.beginPath();c.moveTo(53,95)
      for(let x=53;x<=715;x+=2)c.lineTo(x,55+12*j+12*cos(x*.051+j*3)+5*sin(x*.128+j))
      c.lineTo(715,95);c.fill()
    }
  })
  return new T.MeshStandardMaterial({map,roughness:.57})
}
function gallery(b,env){
  const {m,box,cylinder,ball,group,rod,put}=b
  const lacquer=0xab1e16,jade=0x166959,tile=0xa94018
  const trim=beams()
  const x=124,z=86.16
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
        if(d===1){
          box(0,3.971,Z,4.14,.481,.28,trim)
          box(0,3.692,Z,4.22,.082,.296,jade)
        }
        if(j===6)continue
        const mid=Z+1.839
        group(X,0,mid,d*PI/2,()=>{
          box(0,3.97,0,3.688,.479,.307,trim)
          box(0,3.678,0,3.658,.09,.34,jade)
          for(let i=-4;i<=4;i++){
            const y=3.394-.068*Math.abs(i)
            box(i*.398,y,0,.059,2*(3.669-y),.063,lacquer)
            if(i)box((i-.5*Math.sign(i))*.398,2*y-3.533,0,.455,.058,.063,lacquer)
          }
          if(j===1||j===0||j===-4||j===4||j===-1)return
          box(0,.547,0,3.68,.094,.384,0x22867e)
          box(0,.135,0,3.68,.078,.146,jade)
          for(let i=-3;i<=3;i++){
            for(const a of [-.147,.147])box(i*.447+a,.333,0,.057,.353,.079,lacquer)
            box(i*.447,.322,0,.245,.053,.077,jade)
          }
          env.block(x+X,z+mid,.389,3.697)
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
          for(let i=0;i<5;i++)rod(point(i/5,v),point((i+1)/5,v),.062,0xca5b26,.062,5)
          ball(...point(1,v),.077,0xe99833,6)
        }
        for(let k=0;k<13;k++){
          const Z=center+(k-6)*1.23
          box(d*1.98,4.116+lift,Z,2.023,.157,.154,lacquer).rotation.z=-d*.068
        }
        box(d*2.333,4.21+lift,center,.279,.316,len,jade)
        for(const end of [-1,1]){
          for(let i=0;i<6;i++)rod(point(i/6,end),point((i+1)/6,end),.128,0xb64922,.125,8)
          rod(point(1,end),[d*3.215,5.292+lift,center+end*len*.514],.097,tile,.038)
        }
      }
      rod([0,5.817+lift,center-len*.526],[0,5.817+lift,center+len*.526],.149,tile)
      box(0,4.177,center,4.453,.149,len,lacquer)
    }
  })
  cylinder(x,.407,83,.223,.741,m.masonry,.134)
  cylinder(x,.821,83,.632,.107,m.limestone,.632,32)
  env.block(x,83,1.24,1.24)
  for(const d of [-1,1])for(const side of [-1,1]){
    const a=x+d*.636,c=83+side*.687
    cylinder(a,.276,c,.179,.452,m.masonry,.136)
    cylinder(a,.491,c,.199,.079,m.limestone)
    env.block(a,c,.387,.387)
  }
  const X=106,Z=50
  group(X,0,Z,0,()=>{
    cylinder(0,.025,0,3.319,.061,m.tile,3.231,6).rotation.y=PI/6
    for(let j=0;j<6;j++){
      const angle=(j+.5)*PI/3
      const x=2.488*sin(angle),z=2.488*cos(angle)
      cylinder(x,2.17,z,.16,4.185,lacquer,.136,14)
      cylinder(x,.236,z,.275,.402,m.facade,.217,12)
      env.block(X+x,Z+z,.546,.546)
      ball(x*1.237,3.489,z*1.237,.239,m.red).scale.y=1.21
      cylinder(x*1.237,3.809,z*1.237,.046,.129,m.gold)
      group(0,0,0,angle+PI/6,()=>{
        box(0,4.037,2.164,2.528,.514,.364,trim)
        box(0,3.751,2.164,2.58,.143,.407,jade)
        const curve=(u,v)=>[u*1.937*v,6.899-3.682*v+1.207*v*v+.863*u*u*v*v,v*3.356]
        const face=new T.PlaneGeometry(1,1,18,12),{uv,position:p}=face.attributes
        for(let i=0;i<p.count;i++)p.setXYZ(i,...curve(2*uv.getX(i)-1,uv.getY(i)))
        face.computeVertexNormals()
        put(face,tile,0,0,0).material.side=T.DoubleSide
        for(let k=-8;k<=8;k++)for(let i=0;i<6;i++)
          rod(curve(k/8,i/6),curve(k/8,(i+1)/6),k===8?.128:.051,0xd36525,k===8?.129:.061,6)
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
  for(const [x,z,w,l] of [[85,78,9,34],[85,119,9,30],[136,86,11,54],[135,133,13,27]]){
    box(x,.102,z,w,.206,l,m.masonry)
    box(x,.218,z,w-.323,.044,l-.315,m.lawn)
    env.block(x,z,w,l)
    for(let i=0;i<l/3;i++)env.hedges.push([x+w*.364,z-l*.43+i*2.536,1.23+rnd()])
    if(l>10)for(let i=0;i<l/7;i++)env.tree(x-.5,z-l*.417+i*7.373,6.259+rnd()*3)
  }
  for(const z of [68,86,97]){
    bench(b,128.3,z,PI/2)
    env.block(128.3,z,.618,2.108)
  }
  for(const [x,z] of [[106,56.7],[96,59.8],[116,59.8],[91.2,69],[93,80.5],[95.1,84.6],[94.6,91.7],
    [92,96],[117.2,84.2],[117,91.5],[120.5,75.7],[120.5,97.7],[96,112],[119,110]]){
    planter(b,x,z,false,.018,1.29)
    env.block(x,z,.58,.58)
  }
  for(let i=0;i<8;i++)for(const d of [-1,1]){
    const x=106+13.8*d,z=118+3.19*i
    planter(b,x,z,false,.018,1.37)
    env.block(x,z,.63,.63)
  }
  for(const [x,z] of [[97,56.4],[114.7,55],[114,113.3],[99,117],[121.23,117.1],[125.5,114.3],[93,74],
    [97,122],[117,124],[121,128],[111,145],[99,145],[123,142],[90,61]]){
    env.tree(x,z,8.5+rnd()*2.846)
  }
}
