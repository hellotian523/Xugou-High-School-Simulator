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
    parts.push(g.index?g.toNonIndexed():g)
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
  const skin=female?0xeab68e:0xd9a177
  const navy=0x192c4b,blue=0x135da8,white=0xe4e9f3,hair=id===3?0x35241d:0x1f1a19
  const bag=[0x2a394a,0xac4c3d,0x26394a,0x81776a,0x242222,0x47534f][id]
  const body=part(({profile,ell,line,box})=>{
    profile([[.816,0],[.816,.155],[.85,.163],[.87,.18],[.89,.177],[.91,.181],[1.03,.16],[1.16,.19],[1.18,.19]],.687,blue)
    profile([[1.17,.19],[1.26,.204],[1.34,.209],[1.39,.173],[1.426,.09],[1.431,0]],.696,white)
    profile([[1.39,.09],[1.46,.088],[1.46,.074]],.9,navy)
    profile([[.805,.16],[.836,.159]],.72,navy)
    box(.092,1.26,.125,.051,.049,.006,blue,.002)
    const zip=[[.85,.115],[.87,.126],[.91,.127],[1.03,.113],[1.17,.135],[1.26,.145],[1.34,.148],[1.39,.123],[1.424,.066]]
    for(let i=1;i<zip.length;i++)line([0,...zip[i-1]],[0,...zip[i]],.004,.004,navy)
    box(0,1.38,.134,.012,.03,.01,0xa3a9ab,.003)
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
    box(0,1.153,-.172,.325,.456,.196,bag,.068)
    box(0,1.061,-.274,.273,.214,.078,bag,.038)
    box(0,1.132,-.309,.245,.019,.007,0x162330)
    box(.068,1.024,-.315,.061,.033,.009,0xcfb89c)
    if(id===0){
      box(0,1.246,-.272,.094,.06,.012,0xddb47a,.006)
      for(const d of [-1,1]){
        line([.03*d,1.241,-.28],[0,1.226,-.28],.004,.004,navy)
        line([.032*d,1.258,-.28],[.03*d,1.241,-.28],.004,.004,navy)
        line([d*.106,1.136,-.314],[d*.106,1.088,-.319],.005,.007,d===1?0xcb4b36:0x99a1b1)
      }
      line([-.061,1.377,-.206],[.061,1.377,-.206],.014,.014,bag)
      line([-.159,.958,-.201],[-.159,1.16,-.201],.036,.036,0x516d7a,14)
      line([-.159,1.16,-.201],[-.159,1.182,-.201],.034,.034,0x97a7b4)
    }
    for(let u of [-1,1]){
      line([u*.133,1.404,-.179],[u*.138,1.405,.068],.025,.022,bag)
      ell(u*.138,1.405,.068,.022,.022,.022,bag)
      line([u*.138,1.405,.068],[u*.136,1.29,.117],.022,.022,bag)
      ell(u*.136,1.29,.117,.022,.022,.022,bag)
      line([u*.136,1.29,.117],[u*.171,1.049,.023],.022,.017,bag)
      line([u*.171,1.049,.023],[u*.159,.953,-.165],.018,.018,bag)
    }
  })
  const head=part(({ell,line,box,add})=>{
    const skull=face(female)
    // The other coloured parts carry UVs from Three's primitive geometries.
    skull.setAttribute('uv',new T.BufferAttribute(new Float32Array(skull.attributes.position.count*2),2))
    add(skull,0,0,0,skin)
    ell(0,.112,-.014,.093,.087,.108,hair,22)
    ell(0,.056,-.063,.084,.091,.055,hair,18)
    for(let d of [-1,1]){
      ell(d*.081,.036,-.002,.013,.026,.015,skin,12)
      ell(d*.09,.037,0,.004,.015,.009,0xbf805b)
      ell(d*.08,.082,-.008,.014,.048,.05,hair)
      ell(d*.031,.045,.085,.014,.0049,.0039,0xf7e9d9,16)
      ell(d*.03,.045,.089,.0048,.0049,.0027,0x34251f)
      ell(d*.029,.047,.091,.0015,.0015,.0008,0xfff4e0,8)
      line([d*.016,.045,.09],[d*.03,.05,.089],.0008,.0018,hair)
      line([d*.03,.05,.089],[d*.046,.046,.08],.0018,.001,hair)
      line([d*.012,.064,.097],[d*.035,.066,.091],.0017,.0026,hair)
      line([d*.035,.066,.091],[d*.052,.061,.076],.003,.0008,hair)
      ell(d*.006,.016,.104,.0023,.0013,.002,0x915a46,8)
      line([0,-.004,.0975],[d*.017,-.002,.094],.0026,.0008,female?0xa95949:0x934d3b)
      if(glasses){
        const ring=new T.TorusGeometry(.027,.0021,5,16).scale(1,.78,1)
        add(ring,d*.032,.044,.104,navy)
        line([d*.058,.047,.104],[d*.088,.059,.003],.002,.002,navy)
      }
    }
    if(glasses)box(0,.047,.105,.014,.003,.0024,navy)
    ell(0,-.007,.096,.012,.0022,.0017,0xbd7658)
    const random=seeded(512+id)
    if(id===0){
      for(let j=0;j<58;j++){
        const a=(j/57-.5)*2.55,dx=sin(a),dz=-cos(a)
        const tint=j%3?0x241e1b:0x302823
        line([dx*.083,.148,-.017+dz*.096],[dx*.092,.088,-.015+dz*.106],.003,.005,tint,5)
        line([dx*.092,.088,-.015+dz*.106],[dx*.073,.007+random()*.031,-.034+dz*.081],.005,.0009,tint,5)
      }
    }
    for(let j=0;j<56;j++){
      const u=(j/55-.5)*.156
      const y=.144+random()*.015-abs(u)*.29,z=.09-u*u*6.29
      const sweep=female?(u<-.024?-.025:.03):id===4?-.008:.013
      const end=Math.min(.082,Math.max(-.082,u+sweep))
      line([u,y,z],[end,.092+random()*.026-abs(end)*(female?.55:.32),.102-end*end*7.7],
        .014,.0009,j%6?hair:0x322624)
    }
    if(female){
      ell(0,.092,-.121,.056,.069,.052,hair)
      line([0,.101,-.113],[0,-.119,-.144],.046,.021,hair)
      ell(0,.078,-.119,.056,.012,.055,0x7c2625)
      for(let i of [-1,1])line([i*.081,.12,.046],[i*.077,-.025,.038],.017,.003,hair)
    }
  })
  head.position.y=1.518
  const rig=new T.Group()
  rig.add(body,head)
  for(let d of [-1,1]){
    const arm=part(({ell,line})=>{
      ell(0,-.025,0,.066,.083,.067,white)
      line([0,0,0],[0,-.24,0],.066,.049,white)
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
      line([0,-.331,.02],[0,-.528,.099],.053,.037,blue)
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
      line([d*.062,-.37,.073],[d*.062,-.39,.01],.008,.009,blue)
    })
    thigh.position.set(d*.093,.828,0)
    calf.position.set(0,-.394,0)
    rig.add(arm,thigh);thigh.add(calf)
  }
  return rig
}
function kitten(){
  const fur=0xc4712a
  const cat=part(({line,ell})=>{
    ell(0,.166,0,.091,.153,.127,fur)
    ell(0,.344,.064,.109,.097,.097,fur,16)
    ell(0,.297,.121,.071,.043,.042,0xfff0d6)
    ell(0,.318,.164,.015,.009,.007,0x8e5946)
    for(let d of [-1,1]){
      line([d*.065,.372,.059],[d*.09,.477,.06],.046,.003,fur)
      ell(d*.046,.353,.149,.012,.017,.009,0x29301c)
      line([d*.05,.187,.066],[d*.044,.032,.114],.038,.027,fur)
      ell(d*.044,.025,.13,.032,.023,.046,0xffead1)
      ell(d*.068,.078,-.033,.057,.072,.094,fur)
      for(let k=0;k<3;k++)line([d*.043,.295+k*.007,.163],[d*.163,.28+k*.016,.177],.001,.0007,0xece4cc)
    }
    line([0,.09,-.076],[.218,.04,-.247],.032,.021,fur)
  })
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
  const shade=new T.Mesh(new T.PlaneGeometry(1.256,.941),m.shade)
  shade.rotation.x=-PI/2
  rig.traverse(movingPart)
  root.add(rig,shade)
  let gait=0,weight=0,px=NaN,pz=NaN,prior=0
  return (pose,active)=>{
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
    body.rotation.y=.088*a;body.rotation.x=lean
    body.position.z=-.833*sin(lean)
    head.rotation.y=.04*a;head.rotation.x=-pose.pitch*.28+sin(time*1.4)*.022
    head.position.z=.689*sin(lean)
    let i=1,reach=0
    for(const [arm,thigh] of [[left,leg],[right,other]]){
      const swing=i*a
      const hip=swing*(.492+.224*run)-.095*weight
      const knee=.087*weight+Math.max(0,-i*b)**1.65*(.755+.653*run)+Math.max(0,swing)*.221
      thigh.rotation.x=hip
      thigh.children[0].rotation.x=knee
      // Vertical reach to the lowest point of each tilted shoe sole.
      const c=cos(hip+knee),s=sin(hip+knee)
      reach=Math.max(reach,.394*cos(hip)+.417*c+.053*s+Math.hypot(.017*c,.129*s))
      arm.position.z=.52*sin(lean)
      arm.rotation.x=-swing*(.429+.325*run)-.048
      arm.rotation.z=-i*(.144+.018*weight)
      i=-1
    }
    rig.position.set(x,floor+.016+reach-.828+run*.049*a*a,z)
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
        model.visible=foot.visible=!pose.aerial&&distance<74
        if(!model.visible||o.cat)continue
        const [,head,left,leg,right,other]=model.children
        const a=sin(o.lane?pose.race.metres*1.57+o.id:t*5.5+o.z)*abs(stride)
        const turn=Math.atan2(pose.x-o.x,pose.z-o.z)
        const idle=!o.path&&!o.lane
        if(idle){
          const look=(distance<4?turn:o.angle||0)-model.rotation.y
          model.rotation.y+=Math.atan2(sin(look),cos(look))*(pose.still?1:.12)
        }
        head.rotation.y=sin(t*.6+o.id)*.19
        head.rotation.x=sin(t*.71+o.x)*.04+(idle&&distance<4?-.046:0)
        leg.rotation.x=a*.72-(idle?.126:0);other.rotation.x=-a*.72
        left.rotation.x=-a*.64-(idle?.18:.066)
        right.rotation.x=a*.64+(idle?.15+.06*sin(t*1.7+o.id):-.063)
        for(const limb of [leg,other])limb.children[0].rotation.x=abs(stride)*.15+Math.max(limb.rotation.x,0)*(o.lane?1.13:.58)
        model.position.y+=o.lane?.072*abs(a):-abs(a)*.037
        if(o.path&&Math.hypot(pose.x-model.position.x,pose.z-model.position.z)<.46)model.visible=foot.visible=false
      }
    }
  }
}
