import * as T from 'three'
import {drawn,seeded} from './model.js'
import {plaza,spots} from './campus.js'
import {bench,lamp} from './details.js'

const {PI,sin,cos}=Math
function standard(b,env){
  const {box,cylinder,ball,m}=b
  const z=-36.5
  for(let i=0;i<6;i++)box(0,.084+i*.168,z,10.89-i*.69,.168,6.773-i*.64,i===5?m.terracotta:m.granite)
  cylinder(0,10.932,z,.124,21.864,m.steel,.068,24)
  ball(0,21.96,z,.151,m.gold)
  env.block(0,z,10.94,6.8)
  const cloth=drawn(900,600,c=>{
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
  const flag=new T.Mesh(new T.PlaneGeometry(5.4,3.6,36,18),new T.MeshStandardMaterial({map:cloth,side:T.DoubleSide,roughness:.87}))
  flag.position.set(2.763,19.89-plaza.depth,z)
  flag.castShadow=true;flag.userData.mobile=true;b.root.add(flag)
  const coord=flag.geometry.attributes.position
  env.flutter=t=>{
    for(let i=0;i<coord.count;i++){
      const a=(i%37)/36,h=Math.floor(i/37)
      coord.setY(i,1.8-.2*h-a*.471+.149*a*sin(10*a-t*2.7+h*.22))
      coord.setZ(i,a*(.41*sin(8*a-t*2.6+h*.134)+.143*sin(19*a-t*3.7)))
    }
    coord.needsUpdate=true;flag.geometry.computeVertexNormals()
  }
}
function notice(b,env){
  const {m,box,cylinder,group,shade,sign}=b
  const {x,z}=spots.board
  group(x,0,z,.12,()=>{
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
    c.fillStyle='#aaa08a';c.fillRect(-1024,-1024,2048,2048)
    const rand=seeded(201)
    for(let i=0;i<48;i++){
      c.rotate(PI/24)
      for(const [r1,r2] of [[0,283],[284,465],[466,752],[753,879],[880,1024]]){
        c.fillStyle=['#b6b29e','#b2b2a3','#b6b6a1','#b3afa0'][Math.floor(rand()*4)]
        c.beginPath();c.arc(0,0,r1,0,PI/24);c.arc(0,0,r2,PI/24,0,true);c.fill()
        c.lineWidth=2;c.strokeStyle='#817c6c';c.stroke()
      }
    }
    for(const [r,l] of [[1010,28],[951,5],[901,38],[826,7],[748,14],[527,6],[320,17],[208,7],[126,16]])
      ring(r,l,'#555d56')
    for(let i=0;i<16;i++){
      c.rotate(PI/8)
      for(const d of [-1,1]){
        c.fillStyle=d===1?'#7d7562':'#565e56'
        c.beginPath();c.moveTo(0,172);c.lineTo(59*d,335);c.lineTo(0,i%2===0?751:562);c.fill()
      }
      c.save();c.rotate(PI/16)
      c.beginPath();c.arc(0,662,35,0,PI*2);c.strokeStyle='#726b58';c.lineWidth=7;c.stroke()
      c.restore()
    }
    for(let i=0;i<96;i++){
      c.rotate(PI/48);c.fillStyle='#535850'
      c.fillRect(-5,903,10,i%4===0?68:35)
    }
    for(let i=0;i<240000;i++){
      c.fillStyle=rand()<.5?'#3121151c':'#fdfbf521'
      c.fillRect(rand()*w-w*.5,rand()*h-h*.5,rand()*4,rand()*4)
    }
  })
  return new T.MeshStandardMaterial({map,roughness:.86})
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
    ground(0,15.86,inlay(),0)
    ground(15.84,16.44,m.granite,0)
    ground(16.43,r+.1,m.stone,0)
    for(const r of [19.4,31.2,42.1])ground(r-.17,r+.17,m.masonry,.008)
    for(let i=0;i<24;i++){
      const a=PI*i/12
      b.box(29.78*sin(a),.004,29.78*cos(a),.117,.011,27.15,m.masonry).rotation.y=a
    }
    for(let i=0;i<treads;i++){
      const riser=depth/treads,y=(i+1)*riser,x=r+i*width
      const geom=new T.CylinderGeometry(x,x,riser+.011,256,1,true)
      geom.scale(-1,1,1)
      put(geom,m.granite,0,y-riser/2,0)
      ground(x,x+width+.012,m.tile,y)
      ground(x,x+.074,m.masonry,y+.005)
    }
    standard(b,env)
    notice(b,env)
  })
  for(const d of [-1,1])for(const e of [-1,1]){
    for(let i=0;i<5;i++){
      const angle=.177+i*.29
      const x=d*49.3*cos(angle),z=e*49.3*sin(angle)
      if(i%2===0)lamp(b,env,x,z)
      else{
        bench(b,x,z,Math.atan2(-x,-z))
        env.block(x,z,1.74,1.23)
      }
    }
    for(const [x,z,w,l] of [[57,26,14,36],[38,39,23,11]]){
      b.box(x*d,.11,z*e,w,.22,l,m.masonry)
      b.box(x*d,.234,z*e,w-.56,.051,l-.56,m.lawn)
    }
    for(const [x,z] of [[54,13],[60,20],[54,27],[60,37],[44,40],[36,37],[30,41]])
      env.tree(x*d,z*e,7.36+x%4)
    for(let i=0;i<13;i++)env.hedges.push([51*d,e*(10+i*2.52),1.86])
  }
  bench(b,38.1,31,-2.26)
  env.block(38.1,31,1.54,1.53)
}
