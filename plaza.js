import * as T from 'three'
import {drawn,seeded} from './model.js'
import {plaza,spots,groundHeight} from './campus.js'
import {bench,lamp,planter} from './details.js'

const {PI,sin,cos}=Math
export function flagMap(){
  return drawn(900,600,c=>{
    c.fillStyle='#e0000a';c.fillRect(0,0,900,600);c.fillStyle='#ffde00'
    function star(x,y,r,angle){
      c.beginPath()
      for(let i=0;i<10;i++){
        const a=angle+i*PI/5,dist=i%2?r*.382:r
        c.lineTo(x+cos(a)*dist,y+sin(a)*dist)
      }
      c.fill()
    }
    star(150,150,90,-PI/2)
    for(const [x,y] of [[300,60],[360,120],[360,210],[300,270]])star(x,y,30,Math.atan2(150-y,150-x))
  })
}
function standard(b,env){
  const {box,cylinder,ball,m,rod}=b
  const z=plaza.flagZ
  for(let i=0;i<4;i++){
    const w=6.96-i*.62,d=4.17-i*.57
    box(0,.078+i*.156,z,w,.155,d,m.granite,.018)
    box(0,.144+i*.156,z,w+.027,.025,d+.03,m.tile,.008)
  }
  cylinder(0,.78,z,.42,.33,m.steel,.31,32)
  cylinder(0,9.94,z,.116,18.42,m.steel,.063,32)
  ball(0,19.23,z,.112,m.gold)
  cylinder(0,1.12,z,.133,.027,m.steel)
  for(const d of [-1,1]){
    rod([.144,1.76,z+d*.03],[.105,19.11,z+d*.013],.008,m.trim)
    for(let j=0;j<3;j++){
      const x=d*(.96+j*.66)
      planter(b,x,z+.864,true,.625,1.07)
    }
  }
  env.block(0,z,6.99,4.23)
  const flag=new T.Mesh(new T.PlaneGeometry(4.5,3,36,18),new T.MeshStandardMaterial({map:flagMap(),side:T.DoubleSide,roughness:.87}))
  flag.rotation.y=PI
  flag.position.set(-2.313,17.47,z)
  flag.castShadow=true;flag.userData.mobile=true;b.root.add(flag)
  env.plazaFlag=flag
  const coord=flag.geometry.attributes.position
  env.flutter=t=>{
    for(let i=0;i<coord.count;i++){
      const a=(i%37)/36,h=Math.floor(i/37)
      const wave=9*a-t*2.73+h*.09
      coord.setX(i,4.5*a-2.25-.14*a*(1-cos(wave*.56)))
      coord.setY(i,1.5-h/6-a*.347+.124*a*sin(wave+h*.12))
      coord.setZ(i,a*(.381*sin(wave)+.123*sin(19*a-t*3.7+h*.21)))
    }
    coord.needsUpdate=true;flag.geometry.computeVertexNormals()
  }
}
function notice(b,env){
  const {m,box,cylinder,group,shade,sign}=b
  const {x,z}=spots.board
  group(x,groundHeight(x,z),z,0,()=>{
    for(const x of [-1.56,1.56]){
      cylinder(x,1.24,0,.068,2.48,m.steel)
      cylinder(x,.1,0,.2,.2,m.black)
    }
    box(0,1.55,0,3.12,1.55,.14,m.black,.04)
    box(0,1.55,.081,2.98,1.36,.028,0x24473c)
    sign('高一新生分班公示',0,2.036,.105,2.44,.28,'#ffeea5')
    for(let i=0;i<5;i++){
      const x=(i-2)*.551
      box(x,1.36,.107,.481,.866,.015,0xfffdf2)
      sign('高一（'+(i+4)+'）班',x,1.693,.119,.416,.077,'#5f1310')
      for(let k=0;k<13;k++)box(x,1.589-k*.046,.118,.405,.006,.002,0x89959f)
    }
    box(0,2.46,0,3.63,.13,.82,m.black,.033)
    group(0,1.55,-.084,PI,()=>{
      box(0,0,0,3,1.36,.026,0x24473c)
      sign('高一新生分班公示',0,.19,.021,2.44,.36,'#ffecae')
      sign('名单请至背面查看',0,-.23,.021,1.71,.19)
    })
    shade(0,0,4.21,1.3)
  })
  env.block(x,z,3.4,.52)
}

function inlay(){
  const map=drawn(2048,2048,(c,w,h)=>{
    c.translate(w/2,h/2)
    const ring=(r,line,color)=>{
      c.beginPath();c.arc(0,0,r,0,2*PI);c.lineWidth=line;c.strokeStyle=color;c.stroke()
    }
    c.fillStyle='#b8b3a5';c.fillRect(-1024,-1024,2048,2048)
    const rand=seeded(201)
    for(let i=0;i<96;i++){
      c.rotate(PI/48)
      for(const [r1,r2] of [[0,245],[245,401],[401,512],[512,627],[627,766],[766,876],[876,985],[985,1024]]){
        c.fillStyle=['#c9c5bc','#c5c4c0','#c3bdb5','#c6c2bc'][Math.floor(rand()*4)]
        c.beginPath();c.arc(0,0,r1,0,PI/48);c.arc(0,0,r2,PI/48,0,true);c.fill()
        c.lineWidth=1.16;c.strokeStyle='#938678';c.stroke()
      }
    }
    const dark='#414749'
    for(const [r,l] of [[1012,24],[978,9],[768,20],[401,24],[249,29],[213,5]])ring(r,l,dark)
    c.textAlign='center';c.textBaseline='middle'
    c.font='bold 134px "STKaiti", "KaiTi", serif'
    for(let i=0;i<8;i++){
      c.fillStyle=dark;c.fillRect(-9,405,18,572)
      c.rotate(PI/8)
      c.fillText('厚德笃志博学敏思'[i],0,-587)
      c.save();c.translate(0,-873);c.rotate(PI/4)
      c.strokeStyle=dark;c.lineWidth=9;c.strokeRect(-33,-33,66,66);c.fillRect(-17,-17,34,34)
      c.restore()
      c.rotate(PI/8)
    }
    ring(155,4,'#817d75')
    c.beginPath();c.arc(0,0,32,0,2*PI);c.fill()
    for(let i=0;i<240000;i++){
      c.fillStyle=rand()<.5?'#3121151c':'#fdfbf521'
      c.fillRect(rand()*w-w*.5,rand()*h-h*.5,rand()*4,rand()*4)
    }
  })
  return new T.MeshStandardMaterial({map,roughness:.72,bumpMap:map,bumpScale:.012})
}
// Each tread meets the opposite arc of the bowl at the same elevation.
function apron(b){
  const {platformZ:z,platformR:r,width,depth,treads}=plaza
  const {m,put}=b
  for(let j=0;j<treads;j++){
    const y=-j*depth/treads,a=r+j*width,rim=plaza.r+(treads-j)*width
    const half=Math.acos((z*z+a*a-rim*rim)/(2*z*a))
    const geo=new T.CylinderGeometry(a,a,depth/treads+.004,100,1,true,PI-half,2*half)
    put(geo,m.granite,0,y-depth/(2*treads),z)
    const shape=new T.Shape()
    shape.absarc(0,0,a,PI/2-half,PI/2+half,false)
    const back=Math.asin(a*sin(half)/rim)
    shape.absarc(0,z,rim,1.5*PI-back,1.5*PI+back,false)
    shape.closePath()
    const top=new T.ShapeGeometry(shape,120)
    const uv=top.attributes.uv
    const mat=j?m.tile:m.stone
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/mat.userData.tile,uv.getY(i)/mat.userData.tile)
    put(top,mat,0,y+.006,z,[-PI/2,0,0],false)
    put(new T.RingGeometry(a-.09,a,96,1,PI/2-half,2*half),m.granite,0,y+.012,z,[-PI/2,0,0],false)
  }
}

function northSculpture(b,env){
  const {group,m,box,cylinder,ball,rod,shade,plane}=b
  const z=plaza.spireZ
  const silver=new T.MeshStandardMaterial({color:0xd6d5cb,roughness:.245,metalness:.72})
  const redStone=m.granite.clone()
  redStone.color.setHex(0x85352f)
  const tiles=drawn(512,512,c=>{
    const rand=seeded(112)
    c.fillStyle='#635148';c.fillRect(0,0,512,512)
    for(let i=0;i<12;i++)for(let j=0;j<12;j++){
      c.fillStyle=['#dfd2c2','#ae8979','#e0cbbc','#897060','#b9a697'][Math.floor(rand()*5)]
      c.fillRect(i*512/12,j*512/12,41,41)
    }
  })
  tiles.wrapS=tiles.wrapT=T.RepeatWrapping
  const stone=new T.MeshStandardMaterial({map:tiles,roughness:.74})
  stone.userData.tile=4.9
  group(0,0,z,0,()=>{
    for(let i=0;i<5;i++)box(0,.085+i*.17,0,14.7-i*.56,.17,11.63-i*.57,m.granite)
    box(0,.87,0,12.69,.132,9.54,stone)
    box(0,1.43,0,6.93,1.04,5.642,redStone,.084)
    box(0,2.037,0,7.335,.191,5.993,m.granite,.046)
    box(0,2.39,0,5.17,.543,4.73,m.steel,.045)
    shade(0,0,11.61,8.9,.944)
    // Tapered open ribs and horizontal ties follow the silhouette in the flyover.
    for(let i=0;i<4;i++){
      const a=PI/4+i*PI/2
      const point=(u,j)=>[(2.91-2.796*u)*sin(a)+j*cos(a)*(1-u),2.66+19.46*u,(2.91-2.796*u)*cos(a)-j*sin(a)*(1-u)]
      const side=(u)=>[(2.91-2.796*u)*sin(a+PI/2),2.66+19.46*u,(2.91-2.796*u)*cos(a+PI/2)]
      rod(point(0,0),point(1,0),.236,silver,.073,14)
      for(const d of [-1,1])rod(point(0,.52*d),point(1,0),.085,silver,.033)
      for(let j=0;j<11;j++){
        const u=(j+.24)/11
        rod(point(u,0),side(u),.059,silver,.059,8)
        if(j<10)rod(point(u,0),side(u+1/11),.027,m.steel,.027,6)
      }
      cylinder(...point(0,0),.39,.39,m.granite,.326)
    }
    cylinder(0,13.3,0,.153,21.28,silver,.04,20)
    ball(0,24.026,0,.151,m.gold)
    for(const d of [-1,1]){
      for(let i=0;i<3;i++){
        const x=d*5.698,Z=(i-1)*3.778
        cylinder(x,1.257,Z,.304,.626,redStone,.234)
        ball(x,1.595,Z,.26,m.trim)
        if(i<2)for(const y of [1.178,1.395])rod([x,y,Z],[x,y,Z+3.778],.047,m.steel)
      }
    }
    const mound=box(0,1.256,5.976,10.26,.536,5.442,redStone,.061)
    mound.rotation.x=.44
    const bed=drawn(768,384,c=>{
      const rand=seeded(902)
      c.fillStyle='#425022';c.fillRect(0,0,768,384)
      for(let i=0;i<56000;i++){
        const x=rand()*768,y=rand()*384
        const ring=Math.min(x,768-x,y,384-y)
        c.fillStyle=(ring<44||ring>82&&ring<102?['#de2223','#9f0c12','#ed4233','#b41524']:['#31541b','#415a21','#354b1e','#5f8225'])[i%4]
        c.fillRect(x,y,2+rand()*6,2+rand()*5)
      }
    })
    const flowers=new T.MeshStandardMaterial({map:bed,bumpMap:bed,bumpScale:.079,roughness:.9})
    plane(0,1.534,6.09,10.094,5.29,flowers,[.44-PI/2,0,0])
    shade(0,2.65,21.78,18.63)
  })
  env.block(0,z,14.77,11.67)
  env.block(0,z+6.864,10.34,3.754)
  for(const d of [-1,1])env.lamps.push([d*5.7,1.7-plaza.depth,z+3.77])
}

export function square(b,env){
  const {m,group,put}=b
  const {r,depth,treads,width}=plaza
  function ground(inner,outer,mat,y){
    const geom=new T.RingGeometry(inner,outer,256,1)
    if(mat.userData.tile){
      const {uv,position:p}=geom.attributes
      for(let i=0;i<uv.count;i++)uv.setXY(i,p.getX(i)/mat.userData.tile,p.getY(i)/mat.userData.tile)
    }
    put(geom,mat,0,y,0,[-PI/2,0,0],false)
  }
  group(0,-depth,0,0,()=>{
    ground(0,14.05,inlay(),.005)
    ground(14.046,14.22,m.granite,.004)
    const paving=m.tile.clone()
    paving.userData.tile=4.49
    paving.color.setHex(0xfff3e5)
    ground(14.19,r+.1,paving,0)
    for(let i=0;i<treads;i++){
      const riser=depth/treads,y=(i+1)*riser,x=r+i*width
      const geom=new T.CylinderGeometry(x,x,riser+.011,256,1,true)
      geom.scale(-1,1,1)
      put(geom,m.granite,0,y-riser/2,0)
      // Share the outer edge with the 256-segment opening in the paving.
      ground(x,x+width,m.tile,y)
      ground(x,x+.074,m.masonry,y+.005)
    }
    northSculpture(b,env)
  })
  apron(b)
  standard(b,env)
  notice(b,env)
  for(const d of [-1,1])for(const e of [-1,1]){
    for(let i=0;i<5;i++){
      const angle=i===4&&e>0?1.183:.177+i*.29
      const x=d*49.3*cos(angle),z=e*49.3*sin(angle)
      if(i%2===0)lamp(b,env,x,z)
      else{
        bench(b,x,z,Math.atan2(-x,-z))
        env.block(x,z,1.74,1.23)
      }
    }
    for(const [x,z,w,l] of [[57,26,14,36],[40.9,41,17.9,9.2]]){
      b.box(x*d,.11,z*e,w,.22,l,m.masonry)
      b.box(x*d,.234,z*e,w-.56,.051,l-.56,m.lawn)
    }
    for(const [x,z] of [[54,13],[60,20],[54,27],[60,37],[44,40],[36,38],[32,42],[28,45],[22,46]])
      env.tree(x*d,z*e,8.79+x%4)
    for(let i=0;i<13;i++)env.hedges.push([51*d,e*(10+i*2.52),1.86])
    for(const [start,end] of e<0?[[.251,.628],[.678,.809],[.862,.993],[1.037,1.408]]:[[.619,.798],[.993,1.418]]){
      const n=Math.ceil((end-start)*26),R=e===1?47.39:42.67
      for(let i=0;i<n;i++){
        const a=start+(end-start)*(i+.5)/n
        const x=d*R*sin(a),z=e*R*cos(a)
        b.group(x,0,z,Math.atan2(x,z),()=>{
          const w=R*(end-start)/n
          b.box(0,-.344,0,w+.074,1.014,3.51,m.granite)
          b.box(0,.162,0,w+.045,.061,3.532,m.sandstone)
          b.box(0,.477,0,w+.069,.586,3.102,m.lawn,.077)
        })
        env.hedges.push([x,z,2.44])
        env.block(x,z,3.1,3.1)
      }
    }
  }
  bench(b,38.1,31,-2.26)
  env.block(38.1,31,1.54,1.53)
}
