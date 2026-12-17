import * as T from 'three'
import {drawn,vec,seeded} from './model.js'
import {glazing,calligraphy,lamp,entry} from './details.js'

const {PI,sin,cos}=Math

function badge(){
  const map=drawn(512,512,(c,w,h)=>{
    c.translate(w/2,h/2)
    c.fillStyle='#dedfd5';c.strokeStyle='#234979'
    c.beginPath();c.arc(0,0,244,0,PI*2);c.fill()
    for(const [r,weight] of [[242,11],[221,5],[155,6]]){
      c.beginPath();c.lineWidth=weight;c.arc(0,0,r,0,PI*2);c.stroke()
    }
    c.fillStyle='#244d7e';c.textAlign='center';c.textBaseline='middle'
    c.font='bold 50px STXingkai,KaiTi'
    for(let i=0;i<4;i++){
      c.save();c.rotate((i-1.5)*.529);c.fillText('徐沟中学'[i],0,-189);c.restore()
    }
    c.font='bold 33px Georgia'
    const letters='XUGOU MIDDLE SCHOOL'
    for(let i=0;i<letters.length;i++){
      c.save();c.rotate((9-i)*.149);c.fillText(letters[i],0,188);c.restore()
    }
    c.lineWidth=18
    for(const d of [-1,1]){
      c.beginPath();c.moveTo(0,73);c.quadraticCurveTo(48*d,34,112*d,30)
      c.lineTo(d*96,-67);c.quadraticCurveTo(d*52,-38,0,23);c.closePath();c.stroke()
    }
    c.beginPath();c.arc(0,-71,32,0,PI*2);c.fill()
    c.font='bold 38px Georgia';c.fillText('1946',0,111)
  })
  return new T.MeshStandardMaterial({map,roughness:.36,alphaTest:.45})
}

function tower(b,x,z,hands,env){
  const {m,box,rod,ball,group}=b
  const side=Math.sign(x)
  group(x,0,z,0,()=>{
    box(0,10.365,-2.53,4.54,20.73,6,m.terracotta)
    box(0,20.85,-2.53,4.82,.24,6.2,0x86392e)
    box(0,8.01,.511,3.39,15.77,.14,m.facade)
    for(let i=0;i<4;i++){
      const y=2.36+3.69*i
      box(0,y,.606,3.6,2.13,.11,m.wallGlass)
      for(const d of [-1,0,1])box(.78*d,y,.677,.059,2.17,.088,m.steel)
    }
    for(const d of [-1,1])box(d*1.727,8.24,.71,.61,16.48,.384,m.terracotta)
    box(0,15.74,.70,3.04,.93,.274,m.facade)
    for(const angle of [0,side*PI/2]){
      group(0,18.46,-1.76,angle,()=>{
        box(0,0,2.33,3.69,3.7,.205,m.granite)
        box(0,0,2.461,3.41,3.44,.09,m.trim)
        for(let j=0;j<60;j++){
          const a=j*PI/30
          box(1.46*sin(a),1.46*cos(a),2.521,j%5?.026:.096,j%5?.124:.28,.02,m.black).rotation.z=-a
        }
        for(const [face,length,r] of [[2.559,.87,.097],[2.593,1.31,.058]]){
          hands.push(group(0,0,face,0,()=>{
            rod([0,-.18,0],[0,length,0],r,m.black,r*.53).userData.mobile=true
          }))
        }
        ball(0,0,2.65,.11,m.red)
      })
    }
  })
  env.block(x,z-2,4.84,6.42)
}

function mainWing(b,d,env){
  const {m,box,group,rod}=b
  const degrees=PI/180
  const segments=[[22.8,19.02,9],[41.2,14.23,15.4]]
  let front=147.4
  // Two tangent planes on each side wrap around the school motto court.
  for(let j=0;j<2;j++){
    const [start,w,deg]=segments[j]
    const a=deg*degrees
    const cx=d*(start+w*.5*cos(a)),cz=front+w*.5*sin(a)
    group(cx,0,cz,-d*a,()=>{
      box(0,7.85,-6.13,w+.15,15.7,12.22,m.terracotta)
      box(0,13.825,-5.96,w+.32,3.75,12.53,m.facade)
      box(0,.306,-.08,w,.61,.53,m.granite)
      for(const [y,h,depth] of [[3.86,.27,.89],[11.84,.27,1.04],[15.84,.39,1.13],[16.13,.104,1.32]])
        box(0,y,0,w+.37,h,depth,m.facade)
      box(0,15.94,-6.05,w+.42,.31,12.96,m.facade)
      box(0,16.13,-6.15,w-.32,.09,11.69,m.masonry)
      const n=j?5:6,step=w/n
      for(let i=0;i<n;i++){
        const x=(i+.5-n/2)*step
        box(x,7.747,.168,step-.21,7.41,.32,m.metalPanel)
        for(let k=0;k<4;k++){
          const y=[2.073,5.633,9.85,13.84][k]
          glazing(b,x,y,k===0?.068:.38,step-(k===3?.99:.794),k===3?2.27:2.24,(i*5+k+j+2*d+4)%4)
        }
        for(const sign of [-1,1])
          box(x+sign*(step*.5-.13),7.89,.481,.232,7.7,.447,m.terracotta)
        box(x,13.988,.38,step-.139,.064,.09,m.steel)
      }
      for(const y of [3.79,7.68,11.57,15.59])box(0,y,-12.3,w+.26,.19,.63,m.facade)
      group(0,0,-12.27,PI,()=>{
        for(let f=0;f<4;f++)env.ribbon(b,0,2.08+f*3.9,.041,w-.54,2.33,n,f)
      })
      for(let i=0;i<2;i++){
        const x=(i-.5)*w*.47
        const text=d>0?'博学敏思':'厚德笃志'
        calligraphy(b,text[d>0?2*j+i:2-2*j+i],x,17.57,.045,2.22,2.435,true)
      }
    })
    for(let i=0;i<Math.ceil(w/2);i++){
      const t=(i+.5)*w/Math.ceil(w/2)
      env.block(d*(start+t*cos(a)),front+t*sin(a)-6.21,2.05,13.92)
      if(j)env.block(d*(start+t*cos(a)+2.71),front+t*sin(a)-8.5,2.1,9)
    }
    front+=w*sin(a)
  }
  // Articulated corners at the outside of the arcade.
  group(d*23.8,0,147.7,0,()=>{
    box(0,8,-.23,3.8,16,2.46,m.terracotta)
    box(0,13.97,-.07,4.15,4.03,2.43,m.facade)
    box(0,16.09,-.12,4.38,.23,2.86,m.trim)
    glazing(b,0,13.77,1.18,1.964,2.26,1)
    for(const y of [2,5.72,9.78])glazing(b,0,y,1.064,1.98,2.09,0)
  })
  for(let i=0;i<2;i++){
    const x=d*(19.75+5.6*i)
    for(const y of [16.5,18.48])rod([x,y,146],[x,y-.1,142],.044,m.steel)
  }
}

// Layered limestone. A rounded superellipse gives the face enough flat area
// for the inscription while the strata carry through to the sides.
function limestone(){
  const g=new T.PlaneGeometry(1,1,288,126)
  const p=g.attributes.position,uv=g.attributes.uv
  const colors=[],rnd=seeded(189)
  const pow=t=>Math.sign(t)*Math.pow(Math.abs(t),.41)
  for(let i=0;i<p.count;i++){
    const a=(uv.getX(i)-.5)*2*PI,t=uv.getY(i)
    const w=1-.185*t**1.4-.073*Math.max(0,t-.88)*8
    const x=2.583*w*pow(sin(a))
    const layer=98*t+2.153*sin(x*3.2+t*2.83)+2.12*sin(x*5.6+t*7)+1.016*sin(x*8.94-t*3.21)+
      1.155*sin(x*2.44-t*19.32)+.492*sin(x*24.76+t*2.35)+rnd()*.671
    const crack=.42*sin(layer)+.26*sin(layer*1.95)+.27*sin(layer*.45)+.382*(rnd()-.5)
    const r=.054*crack+.02*sin(x*11.4+t*7)+.019*rnd()+.027*sin(x*4.383-t*6.3)
    const cap=t>.944?Math.sqrt((1-t)/.056):1
    const y=2.013*t+.084*sin(3.77*x+t*1.9)*t+.041*sin(8.03*x)*t+.039*sin(x*12.8-1.2)*t+.013*rnd()
    p.setXYZ(i,cap*(x+r*sin(a)),y,cap*(.934*w*pow(cos(a))+r*cos(a)))
    const lum=.392+.196*crack+.191*rnd()
    colors.push(lum,lum*.968,lum*.926)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.computeVertexNormals()
  return g
}
function metalRibbon(){
  const c=new T.CatmullRomCurve3([
    [-.33,1.89,.25],[-1.16,2.37,.17],[-1.65,3.05,.07],[-1.26,3.59,-.07],
    [-.76,3.72,-.16],[-.227,3.32,-.23],[.32,2.36,-.19],[.82,2.19,-.11],
    [1.38,2.52,-.025],[1.61,3.18,.19],[1.36,3.246,.28],[.73,2.743,.31],
    [.08,2.175,.27]
  ].map(a=>vec(...a)),true)
  const frames=c.computeFrenetFrames(160,true)
  const positions=[],indices=[]
  for(let j=0;j<=160;j++){
    const t=j/160,p=c.getPointAt(t)
    const n=frames.normals[j].clone().applyAxisAngle(frames.tangents[j],t*PI*2+.57)
    const v=vec().crossVectors(n,frames.tangents[j])
    for(const [a,d] of [[1,1],[-1,1],[-1,-1],[1,-1]])
      positions.push(...p.clone().addScaledVector(n,a*.207).addScaledVector(v,d*.115).toArray())
    for(let k=0;k<4&&j<160;k++){
      const a=4*j+k,b=4*j+(k+1)%4
      indices.push(a,b,b+4,a,b+4,a+4)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(indices)
  const flat=g.toNonIndexed();flat.computeVertexNormals()
  return flat
}
function planter(b,x,z,flowers=false){
  const {m,group,cylinder,rod,put,ball,shade}=b
  const rnd=seeded(Math.round(x*151+z*17))
  group(x,0,z,0,()=>{
    const pot=flowers?0x975134:m.granite
    cylinder(0,.173,0,.179,.346,pot,.244)
    cylinder(0,.332,0,.25,.072,pot,.251)
    cylinder(0,.373,0,.22,.017,0x563c27)
    shade(0,0,1.23,1.1)
    if(flowers){
      for(let i=0;i<12;i++){
        const a=i*2.39,h=.76+rnd()*1.36
        const p=[.547*cos(a),h,.391*sin(a)]
        rod([0,.35,0],p,.016,m.bark,.009,5)
        for(let j=0;j<9;j++){
          const xyz=[p[0]+rnd()*.43-.195,h+rnd()*.35-.16,p[2]+rnd()*.332-.16]
          rod(p,xyz,.009,m.bark,.004,4)
          ball(...xyz,.035+rnd()*.029,[0xe77a83,0xc22854,0xef8593,0x862943,0x3e6a25][j%5],6)
        }
      }
    }else{
      cylinder(0,.581,0,.116,.49,m.bark,.176,10)
      for(let j=0;j<21;j++){
        const a=j*2.4,L=.29+.42*rnd(),rise=.37+rnd()*.43
        const geom=new T.PlaneGeometry(.21,1,2,6)
        const pos=geom.attributes.position,uv=geom.attributes.uv
        for(let k=0;k<pos.count;k++){
          const v=uv.getY(k),u=uv.getX(k)-.5
          const r=L*v,side=.21*u*sin(PI*v)**.7
          pos.setXYZ(k,cos(a)*r-sin(a)*side,.704+rise*(1.7*v-1.42*v*v)-.14*Math.abs(u),sin(a)*r+cos(a)*side)
        }
        geom.computeVertexNormals()
        const leaf=put(geom,[0x20481b,0x426221,0x4e742e,0x234422][j%4],0,0,0)
        leaf.material.side=T.DoubleSide
      }
    }
  })
}
export function monument(b,env){
  const {m,box,group,sign,ball,shade,put}=b
  const z=184.48
  group(0,0,z,0,()=>{
    box(0,.104,0,5.68,.208,2.24,m.granite,.033)
    box(0,.21,0,5.49,.062,2.13,m.masonry,.019)
    shade(0,0,9.1,4.55,.025)
    const stone=new T.MeshStandardMaterial({vertexColors:true,roughness:.89,side:T.DoubleSide})
    put(limestone(),stone,0,.231,0)
    put(metalRibbon(),new T.MeshStandardMaterial({color:0x292724,metalness:.66,roughness:.39,side:T.DoubleSide}),0,.16,0)
    sign('厚德笃志  博学敏思',0,1.391,.947,4.03,.538,'#803037','','STXingkai')
  })
  env.block(0,z,5.71,2.26)
  for(const d of [-1,1]){
    planter(b,d*3.445,z,true)
    for(let i=0;i<8;i++){
      const x=d*(4.051+1.969*i)
      ball(x,.258,z+1.264,.243,m.tile,20)
      shade(x,z+1.264,.976,.79,.021)
      env.block(x,z+1.264,.382,.382)
    }
    for(let i=0;i<8;i++)planter(b,11.19*d,152+i*3.196)
  }
}

export function officeSide(b,env,d=1){
  const {m,box,group,shade}=b
  const Z=146
  mainWing(b,d,env)
  if(d>0)group(5.386,0,138.67,-PI/2,()=>{
    entry(b,0,0,2.8)
    box(0,3.136,.103,2.89,.947,.189,0x82261e)
    b.sign('办公楼',0,3.196,.203,1.827,.683,'#ffe6aa','','STKaiti')
    box(0,.03,.548,2.666,.021,1.02,0x793b30)
    for(const side of [-1,1])box(side*.667,1.195,.126,1.258,.086,.019,0xa9382b)
  })
  group(0,0,Z,0,()=>{
    // Tall square tiled arcade with a deep reveal between each pair of columns.
      const X=d*15.38
      box(X,9.547,-7.57,19.23,19.094,14.38,m.facade)
      box(X,7.122,-.155,18.95,14.244,.55,m.terracotta)
      box(X,.21,.094,19.2,.42,.99,m.granite)
      for(let i=0;i<5;i++){
        const x=d*(7.84+i*3.205)
        for(let f=0;f<4;f++){
          const y=1.833+f*3.217
          box(x,y,.152,2.866,3.132,.27,m.metalPanel)
          glazing(b,x,y,.31,2.512,1.9,(i+3*f+3+d)%4)
        }
      }
      for(const y of [1.39,3.764,5.02,7.79,11.48,13.29])
        box(d*14.078,y,1.17,16.24,.543,1.23,m.facade)
      for(let j=0;j<=5;j++){
        const x=d*(6.238+j*3.16)
        box(x,6.776,1.51,.817,13.552,1.04,m.facade)
        box(x,.242,1.51,.862,.484,1.076,m.granite)
        box(x,13.46,1.45,1.049,.214,1.24,m.trim)
        shade(x,1.75,2.47,2)
        env.block(x,Z+1.45,.891,1.14)
      }
      for(let i=0;i<6;i++)glazing(b,d*(7.734+3.123*i),16.14,-.29,2.11,2.288,(i+1)%3)
      box(X,18.86,-.114,19.33,.42,.85,m.facade)
      box(X,19.25,-7.424,19.86,.34,15.39,m.facade)
      box(X,19.52,-7.446,20.17,.184,15.67,m.trim)
      box(X,19.63,-7.446,19.36,.066,14.78,m.granite)
      group(X,0,-14.82,PI,()=>{
        for(let f=0;f<5;f++){
          env.ribbon(b,0,2.26+f*3.763,0,18.22,2.309,6,f)
          box(0,3.747+f*3.763,0,19.2,.149,.74,m.facade)
        }
      })
      env.block(X,Z-7.3,19.27,15.42)
      for(let j=0;j<2;j++){
        const text=d>0?'中学':'徐沟'
        calligraphy(b,text[j],d*(d>0?13.5+5.82*j:19.32-5.82*j),21.137,.027,2.664,2.812,true)
      }
  })
}
export function office(b,env){
  const {m,box,group,sign,plane,rod,cylinder}=b
  const hands=[],Z=146
  officeSide(b,env,-1)
  group(0,0,Z,0,()=>{
    // Central curtain wall, a walk-through ground floor and the tile penthouse.
    box(0,12.37,-7.56,11.78,16.54,14.84,m.facade)
    box(0,10.428,.104,11.67,12.047,.557,m.wallGlass)
    for(let i=-5;i<=5;i++)box(i*1.158,10.382,.446,.046,12,.097,0x18232d)
    for(let i=0;i<=7;i++)box(0,4.45+i*1.702,.437,11.84,.045,.079,0x172029)
    for(let i=-4;i<=4;i+=4)for(const y of [8.005,11.42,14.82]){
      const light=box(i*1.156,y,.483,1.06,.367,.086,m.glass)
      light.rotation.x=-.21
    }
    box(0,6.125,.538,11.84,1.12,.302,m.led)
    sign('厚 德 笃 志　　 博 学 敏 思',0,6.143,.694,10.61,.786,'#f54538','','Microsoft YaHei',true)
    box(0,4.517,1.58,13.03,.584,4.37,m.facade)
    box(0,4.874,1.558,13.37,.142,4.69,m.trim)
    for(const d of [-1,1]){
      if(d<0)box(d*5.69,2.116,-7.392,.28,4.232,14.774,m.granite)
      else for(const side of [-1,1])box(5.69,2.116,-7.33+side*4.44,.28,4.232,5.94,m.granite)
      box(d*4.28,2.097,.045,2.774,4.18,.167,m.wallGlass)
      for(const a of [2.91,4.309,5.569])box(d*a,2.097,.177,.084,4.18,.148,m.steel)
      box(d*4.28,2.934,.174,2.81,.089,.155,m.steel)
      for(let i=0;i<5;i++){
        if(d===1&&i===2)continue
        box(d*5.513,2.194,-1.69-i*2.82,.087,3.671,2.73,m.facade)
        box(d*5.428,1.956,-1.69-i*2.82,.086,1.52,1.96,m.wood)
        box(d*5.388,1.958,-1.69-i*2.82,.087,1.345,1.77,m.cream)
        group(d*5.319,1.99,-1.69-i*2.82,-d*PI/2,()=>sign('厚德笃志博学敏思徐中'[i+d*2+3],0,0,0,.923,.97,'#3f2d21','','STXingkai'))
      }
      env.block(d*4.29,Z+.06,2.83,.24)
      env.block(d*5.54,Z-7.28,.45,14.36)
    }
    box(3.844,3.49,1.21,2.814,.547,.11,0x7a2821)
    sign('办公楼入口　↗',3.844,3.49,1.271,2.568,.41,'#fff2c9')
    box(0,3.626,.021,5.98,1.082,.174,m.glass)
    box(0,3.061,.126,6,.11,.222,m.steel)
    for(const z of [-2,-5,-8,-11,-14]){
      box(0,4.057,z,2.41,.072,.445,m.light)
      for(const x of [-3.6,3.6])box(x,4.083,z,1.19,.048,.293,m.light)
    }
    box(0,.01,-6.41,11.04,.02,17,m.tile)
    box(0,19.629,-4.018,12.65,6.533,10.07,m.facade)
    for(let i=-6;i<=6;i++){
      box(i*1.019,19.767,1.057,.058,6.607,.102,m.steel)
      if(Math.abs(i)>1)box(i*1.019,19.767,1.126,.096,6.609,.112,m.facade)
    }
    for(let i=0;i<7;i++)box(0,16.493+i*1.039,1.039,12.79,.035,.058,m.steel)
    for(const d of [-1,1])for(let i=0;i<3;i++){
      const x=d*(7.47+i*1.598)
      cylinder(x,21.218,.326,.135,4.028,m.steel,.124,16)
      cylinder(x,22.941,.326,.194,.22,m.trim)
      cylinder(x,18.206,.326,.091,2.77,m.trim,.094,12)
    }
    box(0,23.142,-3.412,22.689,.304,13.792,m.facade)
    box(0,23.367,-3.412,23.056,.146,14.04,m.steel)
    box(0,23.444,-3.412,23.124,.086,14.157,m.trim)
    for(let i=-11;i<=11;i++)box(i,22.95,-3.4,.063,.164,13.76,m.steel)
    plane(0,19.527,1.336,2.86,2.86,badge())
    // Fine silhouette of the rooftop mast, visible just to the right of the crest.
    for(let i=0;i<3;i++){
      const a=i*PI*2/3
      rod([16+cos(a)*1.29,19.6,-5.4+sin(a)*1.29],[16+cos(a)*.31,28.53,-5.4+sin(a)*.31],.037,m.steel)
      for(let j=0;j<5;j++){
        const point=(level,t)=>[16+cos(t)*(1.29-level*.192),19.63+level*1.771,-5.4+sin(t)*(1.29-level*.192)]
        rod(point(j,a),point(j+1,a+PI*2/3),.019,m.steel)
        rod(point(j,a),point(j,a+PI*2/3),.021,m.steel)
      }
      rod([16+cos(a)*.46,26.1,-5.4+sin(a)*.46],[16+cos(a)*.46,29+i*.46,-5.4+sin(a)*.46],.032,m.steel)
    }
  })
  for(const d of [-1,1]){
    tower(b,d*54.8,153.93,hands,env)
    lamp(b,env,d*14.48,162.2,true)
  }
  return value=>{
    const [hours,minutes]=value.split(':').map(Number)
    for(let i=0;i<hands.length;i++)hands[i].rotation.z=-(i%2?minutes/60:(hours+minutes/60)/12)*2*PI
  }
}
