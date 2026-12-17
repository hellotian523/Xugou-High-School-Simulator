import * as T from 'three'
import {seeded,drawn,vec} from './model.js'
import {courtRise,groundHeight} from './campus.js'

const {sin,cos,PI}=Math
const darkAluminum=0x30434b

// Front elevations face +Z. The court, flag and registration board share a level.
export function buildings(b){
  const {m,box,group,cylinder,ball,rod,plane,sign,shade,put}=b
  const rand=seeded(1946)
  function windowBay(x,y,z,w,h,large=false){
    const pane=m.panes[Math.floor(rand()*m.panes.length)]
    const frame=large?m.steel:m.trim
    box(x,y,z,w+.16,h+.2,.14,0x464440)
    box(x,y,z+.075,w,h,.026,large?(x<0&&y<10?m.window:m.glass):pane)
    for(const v of [-h/2,h/2,h*.22])box(x,y+v,z+.115,w+.13,.061,.084,frame)
    const n=large?4:3
    for(let i=0;i<=n;i++)box(x-w/2+w*i/n,y,z+.115,large?.089:.056,h,.085,frame)
    if(!large){
      box(x,y-h/2-.065,z+.11,w+.33,.115,.4,m.trim)
      box(x,y+h/2+.11,z+.1,w+.32,.13,.4,m.cream)
      if(rand()<.46)box(x+(rand()-.5)*.12,y+h*.18,z+.153,.035,h*.61,.02,0x8e9392)
    }
  }
  function doors(x,z,count,y=.85){
    for(let i=0;i<count;i++){
      const u=x+2.18*(i-(count-1)/2)
      box(u,y+1.56,z,2.17,3.12,.22,0x23282a)
      for(let side of [-1,1]){
        const at=u+side*.525
        box(at,y+1.7,z+.12,.96,2.68,.045,m.window)
        box(at,y+1.23,z+.152,.96,.118,.02,m.red)
        box(at,y+.16,z+.14,1,.28,.055,m.steel)
        rod([u+side*.17,y+.89,z+.245],[u+side*.17,y+1.64,z+.245],.023,m.steel)
        box(u+side*1.04,y+1.6,z+.14,.076,3.2,.085,m.steel)
      }
      box(u,y+1.5,z+.16,.074,3,.08,m.steel)
      box(u,y+2.44,z+.16,2.14,.076,.08,m.steel)
    }
  }
  function stairs(z,w){
    for(let i=0;i<6;i++){
      const h=(6-i)*.145
      box(0,h/2,z+i*.385,w+i*.69,h,.4,m.masonry)
      box(0,h-.024,z+i*.385,w+i*.69+.03,.048,.426,m.plaster)
    }
    for(const d of [-1,1]){
      const x=d*(w/2-.35)
      for(let j=0;j<3;j++)cylinder(x,1.3-.29*j,z+j*.77,.034,.94,m.steel)
      rod([x,1.81,z-.1],[x,.91,z+2.29],.044,m.steel)
      rod([x,1.36,z-.1],[x,.46,z+2.29],.018,m.steel)
    }
    shade(0,z+1.96,w*1.33,1.52)
  }
  function wing(x,z,bays,levels,brick){
    const w=bays*4.02,h=levels*3.73+1.08
    box(x,h/2,z-6,w,h,12,brick?m.brick:m.cream)
    box(x,.5,z+.1,w,1.04,.33,m.granite)
    box(x,1,z+.15,w,.13,.43,m.trim)
    for(let i=0;i<levels;i++){
      const y=i*3.73+1.08
      for(let k=0;k<bays;k++){
        const u=x-w*.5+2.01+4.02*k
        windowBay(u,y+1.84,z,2.96,2.08)
        if(k%3===0&&i===levels-1){
          box(u,y+4.18,z-3,1.58,1.04,2.2,m.plaster)
          box(u,y+4.76,z-3,1.78,.12,2.27,m.granite)
        }
      }
      box(x,y+3.6,z+.05,w+.13,.18,.38,m.trim)
      box(x,y+3.43,z+.005,w,.085,.24,brick?m.masonry:m.trim)
      if(!brick)box(x,y+.35,z+.045,w,.42,.15,m.brick)
    }
    for(let i=0;i<=bays;i+=2)box(x-w/2+i*4.02,h/2,z+.11,.32,h,.4,m.plaster)
    box(x,h+.24,z-6,w+.54,.42,12.78,m.plaster)
    box(x,h+.71,z-6,w+.24,.62,12.38,brick?m.brick:m.plaster)
    box(x,h+1.055,z-6,w+.41,.1,12.56,m.granite)
    for(let i=0;i<=bays;i++){
      box(x-w/2+i*4.02-.18,h*.49,z+.24,.055,h*.97,.08,m.steel)
    }
  }
  function teaching(){
    for(const d of [-1,1]){
      wing(23*d,-23,6,5,true)
      wing(41*d,-21,3,5,false)
      const x=34.45*d
      box(x,10.79,-26,3.43,21.6,14.1,m.brick)
      box(x,21.56,-26,3.78,.32,14.57,m.plaster)
      box(x,21.97,-26,3.37,.54,14,m.masonry)
      for(let j=0;j<5;j++)windowBay(x,3.1+3.78*j,-18.91,1.71,2.47)
      for(let e of [-1,1])box(x+e*1.51,10.52,-18.9,.28,20.9,.41,m.trim)
      box(10.78*d,10.7,-26,3.78,21.4,14,m.plaster)
      box(10.78*d,10.84,-18.92,2.57,18.7,.25,m.brick)
      box(10.78*d,21.43,-26,4.1,.46,14.38,m.trim)
      for(let j=0;j<5;j++)windowBay(d*10.78,3+3.82*j,-18.75,1.56,2.22)
    }
    box(0,10.5,-27,20,21,12,m.brick)
    box(0,12.7,-20.77,16.82,15.57,.38,darkAluminum)
    for(let j=0;j<4;j++){
      for(let k=0;k<4;k++)windowBay(-6.12+k*4.08,6.71+j*3.76,-20.54,4.01,3.65,true)
      box(0,4.86+j*3.76,-20.24,16.52,.22,.23,m.steel)
    }
    doors(0,-20.7,6)
    box(0,.42,-18.33,18.8,.84,5.04,m.masonry)
    stairs(-15.68,18.8)
    for(let i of [-8.4,-5.21,5.21,8.4]){
      box(i,10.45,-17.67,1.06,19.54,1.18,m.plaster,.04)
      box(i,1.63,-17.66,1.26,1.57,1.38,m.granite,.03)
      box(i,2.47,-17.66,1.31,.115,1.4,m.masonry)
      box(i,19.57,-17.65,1.35,.66,1.5,m.plaster)
    }
    box(0,20.46,-19.14,19.48,1.23,5.3,m.plaster)
    box(0,21.24,-19.14,19.76,.32,5.55,m.trim)
    box(0,21.54,-19.14,19.66,.31,5.53,m.granite)
    box(0,5.11,-18.15,18.9,.53,6.77,m.plaster)
    box(0,4.38,-14.82,18.32,1,.29,m.led)
    sign('厚 德 笃 志　　博 学 敏 思',0,4.37,-14.65,16.36,.87,'#ff4523','','Microsoft YaHei',true)
    for(let i=-8;i<=8;i+=2){
      rod([i,21.63,-18.1],[i,24.28,-18.1],.038,m.steel)
      rod([i,24.18,-18.1],[i,21.63,-20.05],.04,m.steel)
    }
    for(let i=0;i<2;i++)rod([-8.2,22.23+1.49*i,-17.98],[8.2,22.23+1.49*i,-17.98],.042,m.steel)
    for(let i=0;i<4;i++){
      const x=(i-1.5)*4.18
      for(let j=0;j<4;j++){
        const p=sign('徐沟中学'[i],x,23.68,-17.85+j*.054,4.2,4.6,j===3?'#d5210e':'#771008','','STKaiti')
        p.castShadow=true
      }
    }
    for(let i=0;i<11;i++)box(-8+i*1.6,4.83,-16.01,.46,.04,.38,m.light)
    shade(0,-16.48,112,10)
  }
  function annex(x,name,levels){
    group(x,0,-19,0,()=>{
      for(let d of [-1,1])wing(14.28*d,0,4,levels,d===1||levels===3)
      const h=levels*3.73+2
      box(0,h/2,-4.8,13.1,h,13,m.plaster)
      box(0,h/2+.3,1.88,11,h-.59,.52,m.brick)
      for(let j=1;j<levels;j++)windowBay(0,2.78+j*3.73,2.2,9.74,3.42,true)
      box(0,h+.16,-4.8,13.77,.5,13.95,m.trim)
      box(0,.43,3,12,.86,2,m.granite)
      stairs(4.11,12);doors(0,2.23,4)
      box(0,4.52,3.18,13,1.24,2.88,m.plaster)
      sign(name,0,4.54,4.637,10,1.27,'#9b251c','','STKaiti')
      for(let d of [-1,1])cylinder(5*d,2.38,4,.33,3.1,m.plaster)
    })
  }
  teaching()
  annex(68,'学 生 餐 厅',3)
  annex(118,'图 书 馆',4)
  annex(-120,'学 生 公 寓',6)
  const hands=[]
  function clockTower(x){
    group(x,0,51,0,()=>{
      cylinder(0,7.6,0,2.4,15.2,m.plaster,2.34,36)
      cylinder(0,.67,0,2.58,1.34,m.granite,2.55,36)
      for(let i=0;i<8;i++){
        const a=i*PI/4
        box(cos(a)*2.32,6.25,sin(a)*2.32,.34,9.77,.31,m.brick).rotation.y=-a
      }
      for(const height of [11.05,11.46,15.56,15.86])cylinder(0,height,0,2.63,.19,m.plaster,2.64,48)
      cylinder(0,16.74,0,2.42,1.72,m.granite,.35,36)
      cylinder(0,18.5,0,.06,2.74,m.steel,.027)
      for(const yaw of [0,PI]){
        group(0,13.5,0,yaw,()=>{
          cylinder(0,0,2.29,1.78,.41,m.steel,1.78,48).rotation.x=PI/2
          cylinder(0,0,2.52,1.63,.04,m.trim,1.63,48).rotation.x=PI/2
          for(let j=0;j<60;j++){
            const a=j*PI/30
            box(1.46*sin(a),1.46*cos(a),2.553,j%5?.025:.099,j%5?.12:.28,.02,m.black).rotation.z=-a
          }
          for(const [z,length,r] of [[2.57,.88,.078],[2.59,1.29,.051]]){
            hands.push(group(0,0,z,0,()=>{
              rod([0,-.13,0],[0,length,0],r,m.black,r*.6).userData.mobile=true
            }))
          }
          ball(0,0,2.62,.12,m.red)
        })
      }
    })
  }
  group(0,courtRise,0,0,gate)
  function gate(){
  for(let d of [-1,1])clockTower(d*14.5)
  for(let i=0;i<40;i++){
    const x=(i-19.5)*.72
    const y=8.3-1.88*(x/14)**2
    const angle=-x*.019
    for(const [v,h,d,mtr] of [[0,2.69,2.88,m.plaster],[1.4,.16,3.14,m.granite],[-1.4,.14,3.1,m.masonry]]){
      box(x,y+v,51,.8,h,d,mtr).rotation.z=angle
    }
  }
  for(const d of [-1,1]){
    for(let i=0;i<4;i++){
      const x=(i-1.5)*2.78
      sign('徐沟中学'[i],x*d,8.28-1.88*(x/14)**2,51+1.51*d,2.73,2.84,'#bd1b10','','STKaiti').rotation.y=d>0?0:PI
    }
    group(d*21.4,0,51,0,()=>{
      box(0,2.11,0,9.72,4.22,5.78,m.plaster)
      box(0,4.23,0,10.3,.29,6.34,m.granite)
      for(const yaw of [0,PI])group(0,0,0,yaw,()=>windowBay(0,2.28,2.9,8.5,1.83,true))
    })
    for(let i=0;i<19;i++){
      const x=d*(8.72+i*.153)
      box(x,1.05,51,.082,1.75,.065,m.steel)
      rod([x,.28,51],[x+d*.24,1.82,51],.02,m.black)
    }
    for(let j=0;j<2;j++)box(d*10.1,.31+j*1.51,51,3.02,.09,.08,m.steel)
  }
  }
  return clock=>{
    const [h,min]=clock.split(':').map(Number)
    hands.forEach((hand,i)=>hand.rotation.z=-PI*(i%2?min/30:(h+min/60)/6))
  }
}

export function courtyard(b,scene){
  const {box,group,shade,sign,put,rod,plane,cylinder,ball,m}=b
  const trees=[],hedges=[],solids=[],lamps=[]
  function block(x,z,w,d){solids.push([x-w*.5,z-d*.5,x+w*.5,z+d*.5])}
  box(0,-.136,16,328,.27,125,m.stone).castShadow=false
  box(0,courtRise/2,56.09,328,courtRise,44.82,m.stone)
  for(let i=0;i<4;i++){
    const h=(i+1)*courtRise/4,z=32.21+i*.42
    box(0,h/2,z,328,h,.42,m.masonry)
    box(0,h-.017,z,328,.037,.424,m.plaster)
    box(0,h+.003,z-.14,328,.003,.027,m.granite)
  }
  box(0,-.29,0,850,.19,680,m.lawn).castShadow=false
  for(let d of [-1,1]){
    for(let p of [7.8,15.8,26]){
      box(d*p,0,18,.25,.01,67,m.granite)
      box(d*(p+.32),.001,18,.065,.009,67,m.masonry)
    }
    for(let x of [12,23,36,48,58,78,92,104,135]){
      for(const z of [36,-6]){
        if(z<0&&(x===12||d<0&&x>=48&&x<=96))continue
        const u=d*x
        trees.push([u,z,7+(x%5)])
        const h=groundHeight(u,z)
        box(u,h+.11,z,3.3,.2,3.3,m.masonry,.04)
        box(u,h+.21,z,3,.04,3,m.lawn)
        block(u,z,3.4,3.4)
        shade(u,z,6,5,h+.016)
      }
    }
    for(let side of [0,1]) {
      const x=d*(21+side*6),z=16+side*3
      box(x,.21,z,5,.42,19,m.masonry,.045)
      box(x,.435,z,4.7,.08,18.8,m.lawn)
      block(x,z,5.2,19.2)
      shade(x,z,10,30)
      for(let i=-1;i<=1;i++)trees.push([x,z+i*6,10.4+side*1.5+(i%2)*.73])
      for(let i=0;i<9;i++)hedges.push([x-d*1.6,z+i*2-8,.92])
    }
    for(let i=0;i<8;i++){
      const x=d*(4.6+i*1.72)
      cylinder(x,.085,30.3,.295,.17,m.granite)
      ball(x,.414,30.3,.304,m.masonry)
      shade(x,30.3,1.8,1.57)
      block(x,30.3,.52,.52)
    }
    for(let z of [-4,9,24,35,47])for(let a of [16.8,48,92,139]){
      if(a>20&&z!==24&&z!==35||d<0&&a===92&&z===24)continue
      const x=d*a
      const ground=groundHeight(x,z)
      cylinder(x,ground+.29,z,.21,.58,m.granite,.18)
      cylinder(x,2.86,z,.089,5.24,m.black,.057)
      for(const s of [-1,1]){
        rod([x,4.56,z],[x+s*.71,5.32,z],.04,m.black)
        cylinder(x+s*.71,5.33,z,.16,.23,m.black,.24)
        ball(x+s*.71,5.6,z,.26,m.light)
      }
      ball(x,5.51,z,.31,m.light)
      lamps.push([x,5.6,z])
      shade(x,z,1.24,1.24,ground+.015);block(x,z,.28,.28)
    }
    for(let z of [9,17,24]){
      const x=17.87*d
      group(x,0,z,-d*PI/2,()=>{
        for(let j=0;j<6;j++){
          box(0,.475,-.23+j*.097,2.3,.053,.083,m.wood,.012)
          box(0,.573+.074*j,-.255-.011*j,2.3,.068,.055,m.wood,.008)
        }
        for(let a of [-.92,.92]){
          box(a,.24,0,.07,.44,.44,m.black)
          box(a,.648,-.25,.064,.63,.08,m.black)
          box(a,.65,0,.075,.072,.63,m.black)
          cylinder(a,.524,.26,.044,.26,m.black)
        }
        shade(0,0,3.82,1.62)
      })
      block(x,z,.75,2.3)
    }
    for(const z of [-9,9,24]){
      for(const a of [9.35,13.3]){
        if(a===13.3&&z===9&&d<0)continue
        const x=d*a
        cylinder(x,.37,z,.47,.74,m.granite,.68,32)
        cylinder(x,.73,z,.73,.15,m.masonry,.72,32)
        cylinder(x,.805,z,.655,.032,m.bark)
        hedges.push([x,z,1.12]);shade(x,z,2.36,2.02);block(x,z,1.19,1.22)
      }
    }
  }
  for(let z of [-11,2,18,31.8,48])box(0,groundHeight(0,z)+.009,z,40,.009,.22,m.masonry)
  group(0,0,2,0,()=>{
    const finish=new T.MeshStandardMaterial({color:0x4a4a4c,metalness:.69,roughness:.23,side:T.DoubleSide})
    for(let j=0;j<3;j++)box(0,.105+j*.205,0,6.1-.46*j,.21,3.1-.37*j,m.masonry,.05)
    box(0,1.27,0,5,1.4,2.21,m.plaster,.075)
    box(0,1.98,0,5.08,.13,2.23,m.granite,.025)
    sign('徐 沟 中 学',0,1.32,1.112,4.63,1.22,'#a41a0d','','STKaiti')
    const curve=new T.CatmullRomCurve3([
      [-.04,2,0],[.89,2.74,.27],[1.92,4.06,.31],[1.82,5.62,-.31],[.11,6.81,-.4],
      [-1.69,6.36,-.25],[-2.08,5.22,.69],[-1.18,4.47,.72],[.52,4.31,0],[1.68,4.86,-.68],[2.36,6.26,-.36],[2.88,8.07,.03]
    ].map(a=>vec(...a)))
    const points=[],faces=[]
    for(let i=0;i<=148;i++){
      const t=i/148,p=curve.getPoint(t),tangent=curve.getTangent(t)
      const axis=vec(0,0,1).cross(tangent).normalize().applyAxisAngle(tangent,t*PI*2.3)
      const thickness=tangent.clone().cross(axis).normalize().multiplyScalar(.116)
      const width=axis.multiplyScalar((.65-.38*t)*Math.min(1,(1-t)*10)+.029)
      for(let [a,e] of [[1,1],[-1,1],[-1,-1],[1,-1]]){
        points.push(...p.clone().addScaledVector(width,a).addScaledVector(thickness,e).toArray())
      }
      if(i>0)for(let j=0;j<4;j++){
        const a=(i-1)*4+j,e=(i-1)*4+(j+1)%4
        faces.push(a,e,a+4,e,e+4,a+4)
      }
    }
    const geom=new T.BufferGeometry()
    geom.setAttribute('position',new T.Float32BufferAttribute(points,3));geom.setIndex(faces)
    geom.computeVertexNormals()
    put(geom,finish,0,0,0)
    shade(0,0,10,6)
  })
  block(0,2,6.2,3.2)
  const flagX=-14,flagZ=-.2
  for(let i=0;i<4;i++)box(flagX,.09+.18*i,flagZ,3.9-.5*i,.18,3.4-i*.47,m.granite)
  cylinder(flagX,9,flagZ,.123,17.9,m.steel,.067,28)
  ball(flagX,18,flagZ,.139,m.gold)
  block(flagX,flagZ,4,3.6)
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
    for(let [x,y] of [[300,60],[360,120],[360,210],[300,270]])star(x,y,30,Math.atan2(150-y,150-x))
  })
  const flag=new T.Mesh(new T.PlaneGeometry(5.4,3.6,36,18),new T.MeshStandardMaterial({map:cloth,side:T.DoubleSide,roughness:.83}))
  flag.position.set(flagX+2.72,15.9,flagZ)
  flag.castShadow=true;scene.add(flag)
  const coord=flag.geometry.attributes.position
  function flutter(t){
    for(let i=0;i<coord.count;i++){
      const a=(i%37)/36,h=Math.floor(i/37)
      coord.setY(i,1.8-.2*h-a*.54+.13*a*sin(10*a-t*2.7+h*.22))
      coord.setZ(i,a*(.39*sin(8*a-t*2.6+h*.13)+.13*sin(19*a-t*3.7)))
    }
    coord.needsUpdate=true;flag.geometry.computeVertexNormals()
  }
  group(-11,0,11,.17,()=>{
    for(let x of [-1.56,1.56]){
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
  block(-11,11,3.4,.52)
  for(let i=-9;i<=9;i++){
    const x=i*15
    if(Math.abs(x)>25){
      box(x,.68,52,15,1.36,.5,m.masonry)
      box(x,1.46,52,15,.18,.63,m.trim)
      for(let j=0;j<12;j++)box(x+j*1.25-7.5,2.05,52,.08,1.3,.1,m.black)
      box(x,2.65,52,15,.076,.08,m.black)
      trees.push([x,54,8+Math.abs(i)%4])
    }
  }
  for(const d of [-1,1]){
    block(d*14.5,51,5.8,5.7);block(d*21.4,51,10,6)
  }
  group(-103,0,6,0,()=>{
    for(let i=0;i<5;i++){
      box(0,.52,-.21+i*.092,2.43,.055,.081,m.wood)
      box(0,.67+.083*i,-.26,2.43,.072,.049,m.wood)
    }
    for(let d of [-1,1])box(d*.94,.273,0,.141,.52,.47,m.black)
  })
  block(-103,6,2.47,.57)
  return {trees,hedges,lamps,solids,flutter}
}

export function surroundings(b,env){
  const {box,group,shade,rod,plane,cylinder,ball,put,sign,m}=b
  const random=seeded(2002)
  const track=drawn(1536,3072,(c,w,h)=>{
    c.fillStyle='#a64731';c.fillRect(0,0,w,h)
    c.translate(w/2,h/2)
    c.fillStyle='#548331'
    c.beginPath();c.roundRect(-530,-1250,1060,2500,530);c.fill()
    for(let i=0;i<22;i++){
      c.fillStyle=i%2?'#629040':'#56813a';c.fillRect(-449,-932+i*84.7,898,85)
    }
    c.strokeStyle='#f6eee0';c.lineWidth=3
    for(let i=0;i<=6;i++){
      const r=530+i*36
      c.beginPath();c.roundRect(-r,-720-r,r*2,1440+2*r,r);c.stroke()
    }
    c.lineWidth=4
    c.strokeRect(-449,-930,898,1860);c.fillStyle='#eee6d8';c.fillRect(-449,-2,898,4)
    c.beginPath();c.arc(0,0,176,0,PI*2);c.stroke();c.fillRect(-5,-5,10,10)
    for(let i=0;i<2;i++){
      c.rotate(PI);c.strokeRect(-288,-930,576,228);c.strokeRect(-155,-930,310,92)
      c.beginPath();c.arc(0,-780,139,.595,PI-.595);c.stroke()
      c.fillRect(-5,-781,10,10)
      c.fillRect(531,592,216,6)
      c.font='bold 27px Arial';c.textAlign='center'
      for(let k=1;k<=6;k++)c.fillText(k,512+k*36,630)
    }
    c.fillRect(531,-662,216,8)
    for(let k=1;k<=6;k++)c.fillText(k,512+k*36,-675)
    for(let i=0;i<250000;i++){
      c.fillStyle=random()<.46?'#1c241217':'#e6dacc1c'
      c.fillRect(random()*w-w/2,random()*h-h/2,1+random()*6,1+random()*5)
    }
  })
  const sporting=new T.MeshStandardMaterial({map:track,roughness:.95})
  group(-72,0,-20,0,()=>{
    plane(0,.035,0,46,95,sporting,[-PI/2,0,0])
    for(const d of [-1,1]){
      const z=28.78*d
      for(let x of [-3.5,3.5]){
        rod([x,0,z],[x,2.4,z],.062,m.trim)
        rod([x,2.4,z],[x,.2,z+d*1.75],.035,m.steel)
        env.solids.push([x-72.075,z-20+Math.min(0,d*1.75),x-71.925,z-20+Math.max(0,d*1.75)])
      }
      rod([-3.5,2.4,z],[3.5,2.4,z],.062,m.trim)
      for(let i=-17;i<=17;i++)rod([i*.2,2.4,z],[i*.2,0,z+d*1.75],.006,m.trim,.006,4)
      for(let j=1;j<12;j++)rod([-3.5,2.4-j*.2,z+d*1.75*j/12],[3.5,2.4-j*.2,z+d*1.75*j/12],.007,m.trim,.007,4)
      for(let x of [-22,22]){
        cylinder(x,8,d*43,.18,16,m.steel,.12)
        env.solids.push([x-72.18,d*43-20.18,x-71.82,d*43-19.82])
        box(x,16,d*43,3.6,1.54,.29,m.black)
        for(let j=0;j<2;j++)for(let i=-2;i<=2;i++)box(x+i*.674,15.7+.68*j,d*43-.186*d,.59,.58,.08,m.light)
      }
    }
    env.solids.push([-101.8,-41,-95.5,1.08],[-75.55,-51,-68.45,-50.5],[-75.55,10.33,-68.45,10.61])
    for(let j=0;j<8;j++){
      const a=.48*(j+1)
      box(-24-.77*j,a/2,0,.82,a,42,m.plaster)
      for(let k=0;k<27;k++)box(-24-.77*j,a+.065,-20+k*1.51,.55,.13,1.38,j%3?0x4077a0:0xafc4d3)
    }
    for(let i=-3;i<=3;i++)cylinder(-29,5,i*6,.08,10,m.steel)
    box(-26.3,10,0,9,.3,44,m.plaster).rotation.z=.064
    box(-26.2,9.76,0,9,.18,44,0x32465b).rotation.z=.064
    box(0,2.95,-46.8,16,4.22,.51,m.black)
    sign('徐沟中学　秋季运动会',0,3.17,-46.52,14.6,1.42,'#ff792c','','Microsoft YaHei',true)
    for(let d of [-1,1])cylinder(d*5.6,1.2,-46.8,.14,2.4,m.steel)
  })
  // Neighbouring streets close the horizon from every walkable position.
  box(0,courtRise+.011,69,320,.026,11,0x43484a)
  for(let i=-17;i<=17;i++)if(i!==0)box(i*9,courtRise+.033,69,4.78,.012,.13,0xe9bf60)
  for(let i=-6;i<=6;i++)box(0,courtRise+.031,69+i*.75,5.25,.01,.39,m.trim)
  for(const z of [63.7,74.3])box(0,courtRise+.04,z,320,.11,.21,m.masonry)
  for(let i=-10;i<=10;i++){
    if(i%2===0)env.trees.push([i*13,77,8+random()*4])
    env.trees.push([i*13,-79,9+random()*4])
  }
  for(const d of [-1,1]){
    for(let i=-12;i<=12;i++){
      const h=6+Math.floor(random()*6)*3.1
      const x=i*14.8,z=d*(85+random()*19)
      box(x,h/2,z,14.67,h,11,random()>.31?m.plaster:m.masonry)
      box(x,h+.18,z,15,.36,11.34,m.granite)
      for(let j=0;j<Math.floor(h/3);j++) {
        const y=j*3.1+1.8
        box(x,y,z-5.56*d,13.1,1.62,.18,m.window)
        for(let a=-2;a<=2;a++)box(x+a*2.6,y,z-5.66*d,.61,1.7,.19,m.plaster)
      }
    }
    for(let z=-80;z<90;z+=18){
      const h=8+random()*20
      box(d*165,h/2,z,15,h,16,m.masonry)
      for(let i=0;i<h/4;i++)box(d*157.44,2+i*4,z,.15,1.76,14,m.glass)
      env.trees.push([d*152,z,9+random()*3])
    }
    for(let j=0;j<13;j++){
      const x=(j-6)*28
      const mountain=ball(x,-14,d*(175+random()*33),45,0x6c8280,10)
      mountain.scale.set(1.05,.75+random()*.83,.99)
    }
  }
  for(let i=0;i<5;i++){
    const x=45+i*.88,z=21+random()*.25
    group(x,0,z,.18,()=>{
      for(let d of [-1,1]){
        put(new T.TorusGeometry(.325,.027,7,26),m.black,0,.36,.53*d,[0,PI/2,0])
        for(let k=0;k<7;k++){
          const a=k/7*PI
          rod([0,.36+.32*cos(a),.53*d+.32*sin(a)],[0,.36-.32*cos(a),.53*d-.32*sin(a)],.005,m.steel,.005,4)
        }
      }
      rod([0,.36,-.53],[0,.94,-.17],.035,m.black)
      rod([0,.94,-.17],[0,.3,0],.031,m.black)
      rod([0,.3,0],[0,.36,-.53],.025,m.black)
      rod([0,.3,0],[0,.76,.35],.036,0x277292)
      rod([0,.36,.53],[0,1.04,.29],.03,m.steel)
      rod([-.29,1.04,.29],[.29,1.04,.29],.022,m.black)
      box(0,.94,-.17,.17,.08,.29,m.black,.035)
      shade(0,0,.8,2.26)
    })
    env.solids.push([x-.29,z-1,x+.29,z+1])
  }
}
