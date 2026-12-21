import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {vec,seeded} from './model.js'
import {lane,groundHeight} from './campus.js'

const {sin,cos,abs,PI}=Math
const cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.78})
const axis=vec(0,1,0)

// Cross-sections run from the chin to the crown, in metres around the neck joint.
function face(female){
  const rings=[
    [-.047,.012,.078,.043],[-.042,.026,.088,.012],[-.033,.043,.092,-.028],
    [-.018,.06,.094,-.059],[-.008,.065,.096,-.071],[0,.069,.097,-.076],
    [.009,.073,.095,-.08],[.016,.076,.096,-.083],[.022,.079,.096,-.086],
    [.029,.081,.095,-.088],[.036,.082,.094,-.091],[.045,.082,.093,-.093],
    [.055,.081,.095,-.096],[.067,.081,.098,-.097],[.078,.082,.098,-.099],
    [.095,.084,.095,-.099],[.118,.085,.088,-.097],[.147,.075,.067,-.082],
    [.169,.05,.041,-.059],[.18,.008,.004,-.014]
  ]
  const positions=[],faces=[],n=48
  for(const [j,[y,r,front,back]] of rings.entries())for(let i=0;i<n;i++){
    const a=i*2*PI/n,x=r*sin(a)*(female&&y<.015?.96:1)
    let z=(front+back+(front-back)*cos(a))*.5
    if(cos(a)>0){
      const ridge=(cx,cy,w,h)=>Math.exp(-(((abs(x)-cx)/w)**2+((y-cy)/h)**2))
      z+=.015*ridge(0,.023,.012,.011)+.009*ridge(0,.038,.009,.027)
        +.004*ridge(.04,.028,.023,.018)-.003*ridge(.032,.046,.018,.009)
    }
    positions.push(x,y,z)
    if(j){
      const u=(j-1)*n+i,v=(j-1)*n+(i+1)%n
      faces.push(u,v,u+n,v,v+n,u+n)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setIndex(faces);g.computeVertexNormals()
  return g
}

// A single coloured mesh per joint keeps the moving crowd independent of the buildings.
function part(paint){
  const parts=[]
  function add(g,x,y,z,col,q){
    if(q)g.applyQuaternion(q)
    g.translate(x,y,z)
    const tint=new T.Color(col),n=g.attributes.position.count
    const values=new Float32Array(n*3)
    for(let i=0;i<n;i++)tint.toArray(values,3*i)
    g.setAttribute('color',new T.BufferAttribute(values,3))
    // Cloth only reads vertex colour. Keep shared vertices even on the detailed heads.
    g.deleteAttribute('uv')
    if(!g.index)g.setIndex(Array.from({length:n},(_,i)=>i))
    parts.push(g)
  }
  function ell(x,y,z,w,h,d,col,segments=10){
    add(new T.SphereGeometry(1,segments,Math.max(6,Math.round(segments*.65))).scale(w,h,d),x,y,z,col)
  }
  function box(x,y,z,w,h,d,col,r){
    add(r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),x,y,z,col)
  }
  function line(a,b,r,t,col,n=8){
    const start=vec(...a),end=vec(...b),middle=start.clone().lerp(end,.5)
    const q=new T.Quaternion().setFromUnitVectors(axis,end.clone().sub(start).normalize())
    add(new T.CylinderGeometry(t,r,start.distanceTo(end),n),middle.x,middle.y,middle.z,col,q)
  }
  function profile(rows,depth,color,n=18){
    const path=rows.map(([y,r])=>new T.Vector2(r,y))
    const geom=new T.LatheGeometry(path,n).scale(1,1,depth)
    add(geom,0,0,0,color)
  }
  paint({ell,box,line,profile,add})
  const obj=new T.Mesh(mergeGeometries(parts),cloth)
  obj.castShadow=true;obj.receiveShadow=true
  return obj
}
function makePupil(id,racing,seated=false){
  const female=id%2===1,glasses=id===2||id===5
  const skin=[0xe5ac82,0xf0bf9c,0xe3ac86,0xebaf88,0xd89c72,0xeec09a][id]
  const navy=0x192c4b,blue=0x135da8,white=0xe4e9f3,hair=[0x261e20,0x302323,0x201d20,0x462e24,0x211d1f,0x302326][id]
  const bag=[0x2a394a,0xac4c3d,0x26394a,0x81776a,0x242222,0x47534f][id]
  const body=part(({profile,ell,line,box,add})=>{
    profile([[.816,0],[.816,.155],[.85,.163],[.87,.18],[.89,.177],[.91,.181],[1.03,.16],[1.16,.19],[1.18,.19]],.687,blue)
    profile([[1.17,.19],[1.26,.204],[1.34,.209],[1.39,.173],[1.426,.09],[1.431,0]],.696,white)
    profile([[1.39,.096],[1.443,.082],[1.45,.075],[1.442,.052]],.86,navy)
    profile([[1.432,.086],[1.438,.084]],.87,blue)
    profile([[.805,.16],[.836,.159]],.72,navy)
    for(const d of [-1,1]){
      line([0,1.17,.136],[d*.128,1.195,.108],.006,.005,navy)
      line([d*.073,.931,.11],[d*.15,1.01,.049],.006,.005,navy)
      line([d*.079,.937,.11],[d*.146,1.005,.055],.002,.003,white)
    }
    ell(.078,1.283,.132,.032,.032,.011,navy,16)
    ell(.078,1.283,.135,.029,.029,.011,white,16)
    ell(.078,1.283,.137,.026,.026,.011,blue,16)
    for(const d of [-1,1])line([.078,1.272,.149],[.078+.017*d,1.286,.147],.004,.003,white)
    ell(.078,1.293,.149,.005,.005,.002,white)
    const zip=[[.85,.115],[.87,.126],[.91,.127],[1.03,.113],[1.17,.135],[1.26,.145],[1.34,.148],[1.39,.123],[1.424,.066]]
    for(let i=1;i<zip.length;i++)line([0,...zip[i-1]],[0,...zip[i]],.004,.004,navy)
    line([0,1.418,.079],[0,1.45,.071],.004,.004,0xabb3ba)
    box(0,1.377,.134,.014,.036,.009,0xa3a9ab,.003)
    box(0,1.373,.139,.006,.013,.002,navy)
    line([0,1.37,0],[0,1.54,.008],.052,.046,skin)
    for(let u of [-1,1])ell(u*.093,.834,.001,.092,.086,.098,navy)
    if(seated)return
    if(racing){
      box(0,1.177,-.133,.2,.147,.016,white,.006)
      box(.04,1.18,-.145,.018,.084,.009,navy)
      box(-.058,1.18,-.145,.018,.084,.009,navy)
      if(id===4){
        box(-.02,1.197,-.145,.018,.05,.009,navy)
        box(-.04,1.17,-.145,.055,.014,.009,navy)
      }
      return
    }
    if(id!==0){
      box(0,1.153,-.172,.325,.456,.196,bag,.068)
      box(0,1.061,-.274,.273,.214,.078,bag,.038)
      box(0,1.132,-.309,.245,.019,.007,0x162330)
      box(.068,1.024,-.315,.061,.033,.009,0xcfb89c)
    }
    for(let u of [-1,1]){
      const strap=[[.126,1.329,-.147],[.132,1.389,-.074],[.133,1.411,0],[.14,1.39,.072],
        [.143,1.317,.116],[.139,1.21,.114],[.145,1.125,.09],[.166,1.049,.023],[.159,.953,-.165]]
      const path=new T.CatmullRomCurve3(strap.map(([x,y,z])=>vec(u*x,y,z)))
      const belt=new T.TubeGeometry(path,18,.012,8)
      const p=belt.attributes.position
      for(let i=0;i<=18;i++){
        const x=path.getPointAt(i/18).x
        for(let k=i*9;k<i*9+9;k++)p.setX(k,x+2*(p.getX(k)-x))
      }
      belt.computeVertexNormals()
      add(belt,0,0,0,bag)
      box(u*.139,1.241,.118,.053,.033,.024,0x26323d,.005)
      box(u*.139,1.241,.131,.037,.012,.004,0x97a0a9)
    }
  })
  const head=part(({ell,line,box,add})=>{
    const skull=face(female)
    add(skull,0,0,0,skin)
    const {position:p,color:colors}=skull.attributes
    for(let i=0;i<p.count;i++){
      const x=abs(p.getX(i)),y=p.getY(i),z=p.getZ(i)
      const blush=z>.052?Math.exp(-(((x-.048)/.025)**2+((y-.02)/.017)**2)):0
      const shade=1-.22*T.MathUtils.smoothstep(y,.057,.108)
      colors.setXYZ(i,colors.getX(i)*shade,colors.getY(i)*shade*(1-.18*blush),colors.getZ(i)*shade*(1-.12*blush))
    }
    ell(0,.113,-.015,.094,.085,.11,hair,22)
    ell(0,.056,-.063,.084,.091,.055,hair,18)
    for(let d of [-1,1]){
      ell(d*.081,.036,-.002,.013,.026,.015,skin,12)
      ell(d*.09,.037,0,.004,.015,.009,0xbf805b)
      ell(d*.08,.082,-.008,.014,.048,.05,hair)
      const eye=new T.SphereGeometry(1,16,10).scale(.016,.007,.0046)
      add(eye.rotateY(d*.438),d*.031,.045,.085,0xf9efe3)
      ell(d*.03,.045,.091,.0069,.0067,.003,0x583629)
      ell(d*.03,.046,.093,.0048,.0053,.0023,0x1b1616)
      ell(d*.028,.048,.095,.0018,.0018,.001,0xfff9ea,8)
      line([d*.015,.044,.093],[d*.027,.052,.092],.0008,.0019,hair)
      line([d*.027,.052,.092],[d*.04,.051,.086],.002,.0019,hair)
      line([d*.04,.051,.086],[d*.05,.045,.078],.0019,.0007,hair)
      line([d*.014,.067,.097],[d*.035,.069,.091],.0014,.0024,hair)
      line([d*.035,.069,.091],[d*.054,.063,.076],.0024,.0005,hair)
      ell(d*.006,.016,.104,.0023,.0013,.002,0x915a46,8)
      line([0,-.004,.0975],[d*.013,-.003,.096],.0023,.0019,0x883e36)
      line([d*.013,-.003,.096],[d*.02,0,.094],.002,.0008,0x883e36)
      if(glasses){
        const ring=new T.TorusGeometry(.027,.0018,6,24).scale(1,id===5?.93:.77,1)
        add(ring,d*.032,.044,.104,navy)
        line([d*.058,.047,.104],[d*.088,.059,.003],.002,.002,navy)
      }
    }
    if(glasses)box(0,.047,.105,.014,.003,.0024,navy)
    ell(0,-.007,.096,.012,.0022,.0017,0xbd7658)
    const random=seeded(512+id)
    // Flat, tapered locks follow the scalp from a parting to the temple or nape.
    const parting=[-.04,-.019,.044,-.042,.023,.008][id]
    const sheen=new T.Color(hair)
    for(let j=0;j<36;j++){
      const angle=(j-18)*PI/18,front=cos(angle),s=sin(angle)
      const fringe=[.08,.092,.078,.099,.108,.073][id]
      const framing=female&&front>0&&abs(s)>.78
      const endY=front>0?fringe-(framing?.118:.058)*s*s+.02*random():.024-.039*front*front+.017*random()
      const end=Math.acos((endY-.087)/.122)
      const lock=new T.SphereGeometry(1,6,front>0?8:6),v=lock.attributes.position
      for(let i=0;i<v.count;i++){
        const t=(1-v.getY(i))*.5,a=t*end
        const sweep=front>0?parting*10*sin(t*PI):0
        const q=angle+sweep+v.getX(i)*(.19+.06*cos(3*j))
        const taper=front>0?1:1-.19*t**4
        const depth=sin(Math.min(1.57,a*1.16))*(1+.084*v.getZ(i))*taper
        const x=.096*sin(q)*depth+parting*.58*(1-t)**2
        const z=-.013+(front>0?.12:.113)*cos(q)*depth
        v.setXYZ(i,x,.086+.12*cos(a),z)
      }
      lock.computeVertexNormals()
      add(lock,0,0,0,sheen.clone().multiplyScalar(.82+.64*random()))
    }
    if(female)for(const d of [-1,1]){
      line([d*.071,.111,.042],[d*.085,.035,.045],.018,.011,hair)
      line([d*.085,.035,.045],[d*.073,-.024,.041],.011,.0005,hair)
    }
    if(id===5){
      for(let d of [-1,1])ell(.07*d,.023,-.048,.036,.107,.077,hair,16)
      ell(0,.012,-.089,.09,.093,.048,hair,18)
      for(let j=0;j<2;j++)box(.083,.083+j*.01,.048,.008,.005,.036,0xd69558,.002)
    }else if(female){
      const lift=id===3?.055:0
      ell(0,.092+lift,-.121,.048,.049,.05,hair,16)
      ell(0,.073+lift,-.137,.048,.015,.047,id===3?0xd9ae52:0x933737)
      for(let j=-2;j<=2;j++){
        const tail=new T.SphereGeometry(1,9,10).scale(.025,.106,.029)
        add(tail.rotateX(.25+lift*3),j*.012,-.012+lift+abs(j)*.013,-.167,sheen.clone().multiplyScalar(1+j*.09))
      }
    }
  })
  head.position.y=1.518
  head.scale.setScalar(1.055)
  const rig=new T.Group()
  rig.add(body,head)
  for(let d of [-1,1]){
    const arm=part(({ell,line})=>{
      ell(0,-.026,0,.067,.087,.07,white)
      line([0,-.026,0],[0,-.24,0],.068,.049,white)
      line([d*.061,0,0],[d*.049,-.225,0],.009,.009,blue)
      if(racing||seated){
        line([0,-.219,0],[0,-.322,0],.055,.05,blue)
        ell(0,-.32,.012,.052,.054,.054,blue)
        line([0,-.321,0],[0,-.303,.241],.054,.036,blue)
        line([0,-.304,.228],[0,-.301,.27],.038,.036,navy)
        ell(0,-.297,.305,.039,.041,.055,skin)
        return
      }
      line([0,-.22,0],[0,-.35,.028],.055,.048,blue)
      line([0,-.231,.002],[0,-.245,.005],.056,.056,navy)
      ell(0,-.335,.025,.054,.06,.053,blue)
      line([0,-.331,.02],[0,-.528,.099],.053,.037,blue)
      line([0,-.479,.079],[0,-.514,.094],.043,.041,blue)
      line([0,-.508,.094],[0,-.56,.108],.038,.035,navy)
      ell(0,-.599,.111,.024,.05,.042,skin,12)
      for(let j=0;j<4;j++){
        const z=.087+j*.017
        line([0,-.617,z],[-.012*d,-.676+.007*abs(j-2),z+.006],.009,.007,skin)
      }
      ell(-.017*d,-.598,.147,.012,.034,.012,skin)
    })
    arm.position.set(d*.197,1.334,0)
    arm.rotation.z=d*.105
    const thigh=part(({profile,line,ell})=>{
      profile([[-.395,.072],[-.365,.084],[-.34,.08],[-.32,.079],[-.307,.083],[-.279,.079],[-.15,.091],[-.01,.095],[.04,.084]],1.1,navy,16)
      line([d*.09,.012,0],[d*.078,-.38,0],.007,.007,white)
      ell(0,-.39,0,.076,.072,.076,navy)
    })
    const calf=part(({profile,line,box,ell})=>{
      profile([[-.38,.062],[-.357,.077],[-.339,.071],[-.312,.076],[-.287,.071],[-.146,.076],[-.081,.072],[-.057,.078],[-.04,.073],[-.02,.079],[.013,.071]],1.02,navy,16)
      line([d*.077,.01,0],[d*.068,-.361,0],.007,.007,white)
      ell(0,-.383,.054,.066,.052,.126,white)
      ell(0,-.417,.053,.068,.017,.129,0xd8d8cd,16)
      ell(0,-.353,.041,.052,.037,.069,white)
      for(let j=0;j<4;j++)line([-.03,-.322-j*.006,.049+j*.015],[.03,-.322-j*.006,.049+j*.015],.003,.003,0xaebdce,6)
      line([d*.062,-.37,.073],[d*.062,-.39,.01],.008,.009,blue)
      line([d*.06,-.39,.01],[d*.054,-.362,-.019],.009,.005,blue)
      ell(0,-.384,-.052,.049,.026,.023,navy)
    })
    thigh.position.set(d*.093,.828,0)
    thigh.rotation.y=d*.105
    calf.position.set(0,-.394,0)
    rig.add(arm,thigh);thigh.add(calf)
  }
  return rig
}

// Swap just the outer sleeve for a raised hand during the album exposure.
const photoArms=new Map()
function photoArm(arm,side,wave,active){
  if(!active){
    if(arm.userData.rest)arm.geometry=arm.userData.rest
    return
  }
  arm.userData.rest??=arm.geometry
  const key=side+':'+wave
  if(!photoArms.has(key)){
    const hand=part(({ell,line})=>{
      const skin=0xe7b18c,white=0xe4e9f3,blue=0x135da8
      const elbow=[side*.191,-.208,.098],wrist=[side*.216,.055,.207]
      ell(0,-.014,0,.068,.073,.072,white)
      line([0,0,0],[side*.13,-.142,.067],.069,.056,white)
      line([side*.129,-.14,.066],elbow,.056,.052,blue)
      ell(...elbow,.054,.055,.054,blue)
      line(elbow,wrist,.053,.036,blue)
      line([side*.213,.019,.192],wrist,.039,.036,0x192c4b)
      ell(side*.216,.093,.21,.043,.054,.026,skin,12)
      for(let j=0;j<4;j++){
        const x=side*(.188+j*.019)
        if(!wave&&j>1)line([x,.124,.21],[x,.102,.241],.011,.009,skin)
        else line([x,.124,.21],[x+side*(j-(wave?1.5:.5))*(wave?.014:.036),.2-.009*abs(j-1),.205],.011,.008,skin)
      }
      line([side*.189,.086,.221],[side*(wave?.152:.21),.125,.244],.015,.011,skin)
    })
    photoArms.set(key,hand.geometry)
  }
  arm.geometry=photoArms.get(key)
  arm.rotation.set(0,0,0)
}
function kitten(){
  const fur=0xd38233,stripe=0x9f4a19,cream=0xffecd1
  const cat=part(({line,ell,add})=>{
    ell(0,.166,0,.096,.156,.129,fur,16)
    ell(0,.193,.095,.065,.11,.047,cream)
    const tail=new T.CatmullRomCurve3([[0,.09,-.076],[.142,.041,-.156],[.219,.036,-.08],
      [.206,.032,.064],[.147,.031,.136],[.118,.035,.117]].map(p=>vec(...p)))
    add(new T.TubeGeometry(tail,18,.026,8),0,0,0,fur)
    for(const t of [.32,.51,.69,.84])line(tail.getPointAt(t).toArray(),tail.getPointAt(t+.043).toArray(),.027,.027,stripe)
    ell(.118,.035,.117,.027,.027,.029,cream)
    for(let d of [-1,1]){
      line([d*.05,.187,.066],[d*.044,.032,.114],.038,.027,fur)
      ell(d*.044,.025,.13,.032,.023,.046,cream)
      ell(d*.068,.078,-.033,.057,.072,.094,fur)
    }
  })
  const head=part(({ell,line})=>{
    ell(0,0,0,.113,.099,.097,fur,18)
    for(const d of [-1,1]){
      line([d*.068,.049,0],[d*.097,.144,.007],.046,.004,fur)
      line([d*.072,.063,.027],[d*.094,.128,.012],.024,.002,0xdd8d72)
      ell(d*.044,.008,.087,.017,.02,.011,0x4c461f)
      ell(d*.044,.009,.094,.012,.017,.007,0x201b15)
      ell(d*.04,.016,.1,.004,.005,.002,cream)
      ell(d*.024,-.031,.08,.042,.032,.021,cream)
      for(let k=0;k<3;k++)line([d*.043,-.042+k*.007,.098],[d*.163,-.063+k*.019,.111],.001,.0006,cream)
      line([d*.031,.081,.046],[d*.022,.04,.087],.01,.002,stripe)
    }
    line([0,.09,.038],[0,.038,.09],.012,.002,stripe)
    ell(0,-.02,.102,.013,.009,.006,0x934e42)
  })
  head.position.set(0,.331,.072)
  cat.add(head)
  return cat
}
// Layer 1 tracks animated silhouettes without invalidating the campus shadow map.
function movingPart(o){
  o.castShadow=false
  o.layers.enable(1)
}
export function walker(root,m){
  const rig=makePupil(0,false)
  const [body,head,left,leg,right,other]=rig.children
  for(const [geometry,material] of m.parts.get('Satchel')){
    const bag=new T.Mesh(geometry,material)
    bag.position.y=.925;bag.receiveShadow=true
    body.add(bag)
  }
  const shade=new T.Mesh(new T.PlaneGeometry(1.256,.941),m.shade)
  shade.rotation.x=-PI/2
  rig.traverse(movingPart)
  root.add(rig,shade)
  let gait=0,weight=0,px=NaN,pz=NaN,prior=0
  return (pose,active,photo=false)=>{
    const {x,z,yaw,time,still}=pose
    const dt=Math.min(.1,Math.max(0,time-prior)),dx=x-px,dz=z-pz,dist=Math.hypot(dx,dz)
    const cut=!rig.visible||!(dist<2)||!active
    prior=time;px=x;pz=z
    rig.visible=shade.visible=active
    if(!active)return
    const pace=dt&&!cut?Math.min(8,dist/dt):0
    const amount=still||cut?1:1-Math.exp(-dt*13)
    weight+=(Math.min(1,pace/2.5)-weight)*amount
    const run=Math.min(1,Math.max(0,(pace-3.6)/3.3))
    const heading=pace>.05?Math.atan2(dx,dz):PI-yaw
    const turn=heading-rig.rotation.y
    rig.rotation.y+=Math.atan2(sin(turn),cos(turn))*amount
    if(!cut&&!still)gait+=dist*(3.61-1.38*run)
    const a=sin(gait)*weight,b=cos(gait)*weight,lean=weight*(.028+.117*run)
    const floor=groundHeight(x,z)
    shade.position.set(x,floor+.054,z)
    rig.rotation.z=.027*b
    const idle=photo?0:1-weight
    body.rotation.y=.088*a+.045*idle;body.rotation.x=lean
    body.position.y=.004*idle*sin(time*2.1)
    body.position.z=-.833*sin(lean)
    head.rotation.y=.04*a+idle*.086*sin(time*.77);head.rotation.x=-pose.pitch*.28+sin(time*1.4)*.022
    head.position.z=.689*sin(lean)
    let i=1,reach=0
    for(const [arm,thigh] of [[left,leg],[right,other]]){
      const swing=i*a
      const hip=swing*(.492+.224*run)-.095*weight-.063*i*idle
      const knee=.087*weight+Math.max(0,-i*b)**1.65*(.755+.653*run)+Math.max(0,swing)*.221
      thigh.rotation.x=hip
      thigh.rotation.z=-i*idle*(i>0?.098:.055)
      thigh.children[0].rotation.x=knee
      // Vertical reach to the lowest point of each tilted shoe sole.
      const c=cos(hip+knee),s=sin(hip+knee)
      reach=Math.max(reach,.394*cos(hip)+.417*c+.053*s+Math.hypot(.017*c,.129*s))
      arm.position.z=.52*sin(lean)
      arm.rotation.x=-swing*(.429+.325*run)-.048+.108*i*idle
      arm.rotation.z=-i*(.144+.018*weight)
      i=-1
    }
    rig.position.set(x,floor+.016+reach-.828+run*.049*a*a,z)
    photoArm(left,-1,true,photo)
    if(photo){
      head.rotation.z=-.095
      right.rotation.x=-.16
      leg.rotation.z=-.121
    }else head.rotation.z=.028*idle*sin(time*.83)
  }
}

export function population(materials){
  const templates=new Map()
  const shadow=new T.PlaneGeometry(1.06,.89)
  const walkers=[[-7.65,7.7,3,9],[7.2,10.6,4,12],[21,3,1,17],[-29,11,2,15],
    [-10,158,3,15],[12,160,4,11],[5,174,2,3],[-6,177,1,3],[-16,128,5,24],
    [22,110,4,21],[-29,70,1,25],[18,85,3,23],[11,-59,5,22],[-32,-57,2,19],
    [52,-89,1,16],[69,-119,3,22],[121,-80,4,17],[102,46,2,14],[90,8,5,12],
    [-109,-136,3,18],[-141,-180,5,14],[-18,-101,2,9],[-103,48,1,25]]
  function pupil(group,o){
    const key=o.cat?'cat':o.lane?'runner'+o.id:o.id
    if(!templates.has(key))templates.set(key,o.cat?kitten():makePupil(o.id,o.lane))
    const model=templates.get(key).clone()
    model.position.set(o.x,.012,o.z)
    model.rotation.y=o.angle||0
    if(!o.cat){
      model.scale.setScalar([1,.954,1.005,.97,1.045,.938][o.id])
      if(o.id%2)model.scale.x*=.93
    }
    if(o.path||o.lane)model.traverse(movingPart)
    group.add(model)
    const foot=new T.Mesh(shadow,materials.shade)
    foot.rotation.x=-PI/2;foot.position.set(o.x,.045,o.z)
    group.add(foot)
    return {model,foot,spot:o}
  }
  return (group,spots,inside,seats=[])=>{
    const crowd=Object.values(spots).filter(o=>o.id||o.cat).map(o=>pupil(group,o))
    const classmates=seats.map(([x,z,heading=PI,rise=0],i)=>{
      const id=(i*3+Math.floor(i/2))%6,key='seat'+id
      if(!templates.has(key))templates.set(key,makePupil(id,false,true))
      const rig=templates.get(key).clone(),size=.932+i%4*.023
      rig.scale.setScalar(size)
      rig.position.set(x,rise+.549-.828*size,z)
      rig.rotation.y=heading+.038*sin(i*4)
      const [body,head,left,leg,right,other]=rig.children
      body.rotation.x=.108;body.position.z=-.089
      head.position.z=.076
      for(const thigh of [leg,other]){
        thigh.rotation.x=-1.316
        thigh.children[0].rotation.x=1.316
      }
      for(const arm of [left,right]){
        arm.position.z=.057;arm.rotation.x=-.275
        arm.rotation.y=arm===left?.345:-.483
      }
      group.add(rig)
      return head
    })
    if(!inside)for(const [x,z,id,path] of walkers)crowd.push(pupil(group,{x,z,id,path}))
    if(!inside)for(const lane of [2,4])crowd.push(pupil(group,{x:0,z:0,id:lane,lane}))
    return (pose)=>{
      for(const [i,head] of classmates.entries()){
        const t=pose.time*(.44+.017*i)+i*3.56
        head.rotation.x=.185+.16*sin(t)
        head.rotation.y=.097*cos(t*.61)
      }
      for(const {model,foot,spot:o} of crowd){
        const t=pose.time
        let stride=0
        if(o.lane){
          model.visible=foot.visible=!!pose.race
          if(!pose.race)continue
          const {metres,hits,moving}=pose.race
          const stagger=Math.max(0,1-metres/57)*3.35
          const along=metres+(o.lane===2?3.15+stagger:4.9-stagger)+metres*.008-hits*.98
          const p=lane(along,o.lane)
          foot.position.x=model.position.x=p.x
          foot.position.z=model.position.z=p.z
          model.rotation.y=PI-p.yaw
          stride=moving?.93:0
        }else if(o.path){
          const u=(t*.115+o.x)*9/o.path
          foot.position.x=model.position.x=o.x+sin(u)*o.path*.47
          model.rotation.y=cos(u)>0?PI/2:-PI/2
          stride=cos(u)*.57
        }
        const distance=Math.hypot(model.position.x-pose.x,model.position.z-pose.z)
        const floor=inside?0:groundHeight(model.position.x,model.position.z)
        model.position.y=floor+.015
        foot.position.y=floor+.043
        const photo=!!pose.photoPose
        model.visible=foot.visible=!pose.sandbox&&!pose.aerial&&distance<74&&(!photo||!o.path&&distance<5)
        if(!model.visible)continue
        if(o.cat){
          model.children[0].rotation.x=-.35-.42*(1-T.MathUtils.smoothstep(distance,.8,3))
          continue
        }
        const [body,head,left,leg,right,other]=model.children
        const a=sin(o.lane?pose.race.metres*1.57+o.id:t*5.5+o.z)*abs(stride)
        const turn=Math.atan2(pose.x-o.x,pose.z-o.z)
        const idle=!o.path&&!o.lane
        if(idle){
          const look=(distance<4?turn:o.angle||0)-model.rotation.y
          model.rotation.y+=Math.atan2(sin(look),cos(look))*(pose.still?1:.12)
        }
        head.rotation.y=photo?.14:sin(t*.6+o.id)*(idle&&distance<4?.054:.19)
        head.rotation.x=photo?-.054:sin(t*.71+o.x)*.04+(idle&&distance<4?-.046:0)
        head.rotation.z=photo?.118:idle?.052*sin(t*.77+o.id):0
        body.rotation.y=idle?.055*sin(t*.59+o.id):.089*a
        leg.rotation.z=idle?-.067:0
        other.rotation.z=idle?(photo?.149:.049):0
        leg.rotation.x=a*.72-(idle?.126:0);other.rotation.x=-a*.72
        left.rotation.x=-a*.64-(idle?.18:.066)
        right.rotation.x=a*.64+(idle?.15+.06*sin(t*1.7+o.id):-.063)
        if(idle){
          right.rotation.z=.115
          photoArm(right,1,o.id%2===0,photo)
        }
        for(const limb of [leg,other])limb.children[0].rotation.x=abs(stride)*.15+Math.max(limb.rotation.x,0)*(o.lane?1.13:.58)
        model.position.y+=o.lane?.072*abs(a):-abs(a)*.037
        if(o.path&&Math.hypot(pose.x-model.position.x,pose.z-model.position.z)<.46)model.visible=foot.visible=false
      }
    }
  }
}
