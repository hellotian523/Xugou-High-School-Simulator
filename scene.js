import * as T from 'three'
import {loadMaps,surfaces,workshop,vec,drawn} from './model.js'
import {makeWorld} from './architecture.js'
import {landscape} from './landscape.js'
import {population,walker} from './people.js'
import {cameraReach} from './navigation.js'
import {constructRoom} from './interiors.js'
import {worldPose,localPose,portals} from './campus.js'
import {rooms,spots,studios,groundHeight,floorAt,inRoom,jinheHeight,libraryFloors,eastBays} from './campus.js'
import {optics} from './optics.js'
import {playground} from './burst.js'

const {PI}=Math
// Keep shared wall and furniture materials unchanged outside a transition.
const transitions=new WeakMap()
function reveal(group,amount,clip=null,kind='interior'){
  group.visible=amount>0
  let transition=transitions.get(group)
  if(!amount||amount===1&&!clip){
    if(transition?.active){
      for(const [mesh,original] of transition.meshes)mesh.material=original
      transition.active=false
    }
    return
  }
  if(!transition){
    const meshes=[],fades=new Map()
    group.traverse(mesh=>{
      if(!mesh.isMesh||mesh.material.isShaderMaterial)return
      const original=mesh.material
      if(!fades.has(original)){
        const mat=original.clone()
        if(kind==='glass'){
          mat.transparent=true
          mat.depthWrite=false
        }else if(kind==='interior'&&!clip)mat.alphaHash=!mat.transparent
        mat.clippingPlanes=clip
        mat.clipIntersection=kind==='facade'
        fades.set(original,mat)
      }
      meshes.push([mesh,original])
    })
    transition={meshes,fades}
    transitions.set(group,transition)
  }
  if(!transition.active){
    for(const [mesh,original] of transition.meshes)mesh.material=transition.fades.get(original)
    transition.active=true
  }
  for(const [original,mat] of transition.fades){
    mat.clippingPlanes=clip
    mat.opacity=original.opacity*amount
    mat.alphaTest=original.alphaTest*amount
    if(mat.emissive){
      mat.envMap=original.envMap
      mat.envMapIntensity=original.envMapIntensity
      mat.emissive.copy(original.emissive)
      mat.emissiveIntensity=original.emissiveIntensity
    }
  }
}

// Portal planes pass through the eye and the four sides of the actual opening.
// This keeps interior partitions behind the facade, including on oblique approaches.
function passage({x,z,face,w,h,north=false,crossing=false},outdoors){
  const front=vec(face,0,face?0:north?-1:1),right=vec(face?0:1,0,face?1:0)
  const center=vec(x,h/2,z),up=vec(0,1,0)
  const jambs=[right,right.clone().negate(),up,up.clone().negate()].map((axis,i)=>
    center.clone().addScaledVector(axis,i<2?w:h/2))
  const planes=jambs.map(()=>new T.Plane())
  const outside=planes.map(()=>new T.Plane())
  // The through passage has no dark door pane to hide a distance switch.
  // Reveal it from the threshold back, using matching cuts on both models.
  const back=crossing&&new T.Plane()
  if(back){planes.push(back);outside.push(new T.Plane())}
  const facePlane=new T.Plane().setFromNormalAndCoplanarPoint(front,center.clone().addScaledVector(front,-.18))
  outside.push(facePlane)
  // A distant opening looks into a shaded lobby, never straight through the empty building.
  const shade=new T.Mesh(new T.PlaneGeometry(2*w+.045,h+.04),
    new T.MeshBasicMaterial({color:0x293644,transparent:true,depthWrite:false}))
  shade.position.copy(center).addScaledVector(front,-.021)
  shade.rotation.y=face*PI/2
  shade.renderOrder=1
  if(!crossing)outdoors.add(shade)
  const v=vec()
  function through(eye,entered,reach){
    if(back){
      back.setFromNormalAndCoplanarPoint(front,center)
      back.constant+=reach
      outside[4].copy(back).negate()
    }
    const d=v.subVectors(eye,center).dot(front)
    if(entered||d<=.00001){
      for(let i=0;i<4;i++){
        outside[i].copy(facePlane)
        planes[i].copy(facePlane).negate()
      }
      return entered||d>=0
    }
    for(let i=0;i<4;i++){
      const edge=jambs[i],axis=i<2?up:right
      const plane=planes[i]
      plane.normal.subVectors(eye,edge).cross(axis).normalize()
      plane.setFromNormalAndCoplanarPoint(plane.normal,edge)
      if(plane.distanceToPoint(center)<0)plane.negate()
      outside[i].copy(plane).negate()
    }
    return true
  }
  return {through,planes,outside,shade}
}

export async function createCampus(canvas,progress,quality=true){
  const textures=loadMaps()
  await progress('准备图形设备',.12)
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false})
  const scene=new T.Scene()
  const camera=new T.PerspectiveCamera(54,1,.075,1260)
  const gl=renderer.getContext()
  const debug=gl.getExtension('WEBGL_debug_renderer_info')
  const software=/swiftshader|llvmpipe|software/i.test(debug&&gl.getParameter(debug.UNMASKED_RENDERER_WEBGL))
  const compact=software||matchMedia('(pointer:coarse)').matches
  const finish=optics(renderer,camera,compact)
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate=false
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.outputColorSpace=T.SRGBColorSpace
  const sun=new T.DirectionalLight(0xffedcf,2.15)
  sun.castShadow=true
  sun.shadow.mapSize.setScalar(compact?1536:4096)
  Object.assign(sun.shadow.camera,{left:-49,right:49,top:49,bottom:-49,near:.1,far:235})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias=.029
  sun.shadow.bias=-.00018
  scene.add(sun,sun.target)
  const hemi=new T.HemisphereLight(0xb6d9ff,0xffdbc6,1.05)
  scene.add(hemi)
  scene.fog=new T.FogExp2(0xd5deeb,.00305)
  await progress('载入天空与材质',.32)
  const tex=await textures
  const materials=surfaces(tex)
  const outdoors=new T.Group()
  scene.add(outdoors)
  const land=new T.Group()
  outdoors.add(land)
  const b=workshop(land,materials)
  await progress('搭建教学楼与广场',.44)
  const env=await makeWorld(outdoors,materials,progress,compact)
  renderer.localClippingEnabled=true
  const passages={}
  for(const [key,opening] of Object.entries(env.openings))passages[key]=passage(opening,outdoors)
  const middle=new Map()
  for(const door of portals)if(door.crossing)
    middle.set(door,passage({...door,w:door.half+.31,h:2.708},outdoors))
  const setClock=env.setClock
  await progress('布置校园景观',.69)
  const foliage=landscape(b,env,compact)
  b.bake()
  const populate=population(materials)
  const crowd=populate(outdoors,spots,false)
  const avatar=walker(outdoors,materials)
  let reach=1,lastTime=0
  const objects={}
  for(const item of ['water','leaf','note']){
    const {x,z}=spots[item],obj=new T.Group()
    const kit=workshop(obj,materials)
    if(item==='water'){
      kit.cylinder(x,.17,z,.087,.34,0x2577bf)
      kit.cylinder(x,.375,z,.061,.07,materials.steel)
    }else{
      kit.box(x,.059,z,.16,.005,.23,item==='leaf'?0xc79d35:0xf8f4df)
      kit.box(x,.063,z,.14,.005,.167,item==='leaf'?0x7b6222:0x766456)
    }
    obj.position.y=groundHeight(x,z)
    outdoors.add(obj)
    objects[item]=obj
  }
  const interiors={}
  const visited=new Map()
  const shared=new Set(Object.values(materials))
  for(const parts of materials.parts.values())for(const [geometry,material] of parts){
    shared.add(geometry);shared.add(material)
  }
  function release(key){
    const {root}=interiors[key],local=new Set()
    reveal(root,0)
    transitions.get(root)?.fades.forEach(mat=>mat.dispose())
    root.removeFromParent()
    root.traverse(o=>{
      if(!o.isMesh)return
      if(o.isInstancedMesh)o.dispose()
      if(!shared.has(o.geometry))local.add(o.geometry)
      if(!shared.has(o.material)){
        local.add(o.material)
        for(const map of [o.material.map,o.material.aoMap])if(map?.isCanvasTexture&&!shared.has(map))local.add(map)
      }
    })
    for(const resource of local)resource.dispose()
    delete interiors[key]
    visited.delete(key)
  }
  function roomFor(key){
    if(key==='school')key='east'
    if(rooms[key].plan&&!visited.has(key)){
      if(visited.size>=(compact?2:4)){
        const old=[...visited.keys()].find(k=>!interiors[k].root.visible)
        if(old)release(old)
      }
      visited.set(key,true)
    }
    if(!interiors[key]){
      const inside=constructRoom(scene,key,materials,compact)
      if(key==='jinhe')inside.desks=inside.floors.map((_,i)=>inside.root.getObjectByName('Homeroom'+i))
      if(key==='east'){
        inside.desks=inside.root.getObjectByName('EastDesks')
        inside.upperDesks=inside.desks.getObjectByName('UpperDesks')
        inside.westDesks=inside.desks.getObjectByName('WestDesks')
      }
      inside.root.visible=false
      const students=new T.Group()
      inside.root.add(students)
      inside.crowd=populate(students,rooms[key].spots,true,inside.seated)
      inside.root.position.set(...rooms[key].site)
      interiors[key]=inside
    }
    return interiors[key]
  }
  let room=null,level=0,playing=false,photo=false
  const proximity=new Map()
  const range=key=>key==='jinhe'||key==='arts'?32:rooms[key].plan||rooms[key].parentKey?14:21
  const lights=new T.Group()
  outdoors.add(lights)
  const glow=drawn(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64)
    g.addColorStop(0,'#fff2d0');g.addColorStop(.14,'#ffca73a0')
    g.addColorStop(.36,'#ffaf4f4a');g.addColorStop(1,'#ffa85800')
    c.fillStyle=g;c.fillRect(0,0,128,128)
  })
  const additive={map:glow,blending:T.AdditiveBlending,depthWrite:false,transparent:true,toneMapped:false}
  const halo=new T.SpriteMaterial({...additive,opacity:.77})
  const splash=new T.MeshBasicMaterial({...additive,opacity:.36})
  const lampPlane=new T.PlaneGeometry(16,16)
  for(const [x,y,z] of [...env.lamps,[-3.67,5.12,201.865],[3.67,5.12,201.865],
    [-8.47,4.95,201.865],[8.47,4.95,201.865],[49,3.42,-95.9],[80.04,3.64,25.1],[123,4.11,-88.37]]){
    const sprite=new T.Sprite(halo)
    sprite.position.set(x,y,z);sprite.scale.set(6,5,1)
    const pool=new T.Mesh(lampPlane,splash)
    pool.rotation.x=-PI/2;pool.position.set(x,.062+groundHeight(x,z),z)
    lights.add(sprite,pool)
  }
  const flood=new T.SpriteMaterial({...additive,color:0xaad6ff,opacity:.7})
  const fieldTint=new T.MeshBasicMaterial({...additive,color:0xa1c7ff,opacity:.18})
  const ellipse=new T.PlaneGeometry(109,118)
  for(const x of [-173.44,-72.56])for(const z of [-240.31,-111.69]){
    const sprite=new T.Sprite(flood)
    sprite.position.set(x,20.65,z);sprite.scale.set(19,16,1)
    const pool=new T.Mesh(ellipse,fieldTint)
    pool.rotation.x=-PI/2;pool.position.set(x+(x< -123?21:-21),.115,z+(z< -176?25:-25))
    lights.add(sprite,pool)
  }
  // Constant light count avoids a full shader recompile at the bell for night study.
  const accent=[]
  for(const [x,y,z,strength,reach] of [[0,4.5,151,108,24],[0,7.1,207,83,23],[0,4.1,187.8,32,13]]){
    const light=new T.PointLight(0xffd395,0,reach)
    light.position.set(x,y,z);outdoors.add(light)
    accent.push([light,strength,light.position.clone(),reach])
  }
  const ray=new T.Raycaster()
  let phase=-1,anchorX=Infinity,anchorZ=Infinity,flying=false,daySun,daySky,dayHemi,exposure
  const outsideTint=new T.Color(),insideTint=new T.Color(0xe4edff)
  const direction=vec()
  function weather(next){
    phase=next
    const evening=phase===2,night=phase>=3
    const sky=phase<2?tex.day:tex.sunset
    scene.background=sky;scene.environment=sky
    scene.backgroundRotation.y=scene.environmentRotation.y=evening?-.9:2.4
    scene.environmentIntensity=daySky=[.47,.52,.33,.18,.11][phase]
    scene.backgroundIntensity=[.69,.82,.19,.068,.011][phase]
    lights.visible=night
    for(const [i,[light,power,pos,reach]] of accent.entries()){
      if(rooms[room]?.teachingSteps){
        light.position.set([-16.11,3.68,eastBays[3][0]][i],.13+jinheHeight*level+2.47,i===1?102.1:98.58)
        light.color.setHex(0xfff5e9)
        light.distance=14.7
        light.intensity=night?34:19
      }else if(room==='jinhe'){
        const [x,y,z]=rooms.jinhe.site
        light.position.set(x+[0,9.61,-9.61][i],y+level*jinheHeight+2.95,z+(i?15.8:8))
        light.color.setHex(0xfff1da)
        light.distance=i?10.3:18
        light.intensity=(i?15:31)*(night?1.47:1)
      }else if(room==='books'&&level>=3){
        const [x,y,z]=rooms.books.site
        const [dx,dz,tint,power]=(level===3?
          [[-14,1.47,0xa1caff,14],[-15.73,-.61,0xffbf82,9],[-14,-10.02,0xfff4de,17]]:
          [[-17.18,-12.15,0xffedcb,8],[-19.8,-14.93,0xc1dcff,10],[-12.55,-13.2,0xfff1dd,16]])[i]
        light.position.set(x+dx,y+libraryFloors[level]+2.75,z+dz)
        light.color.setHex(tint);light.distance=8.1;light.intensity=power
      }else if(room==='books'){
        const [x,y,z]=rooms.books.site
        light.position.set(x+(i-1)*10.83,y+libraryFloors[level]+2.82,z+(i===2?-5.33:0))
        light.color.setHex(0xfff4df);light.distance=14;light.intensity=night?16:10
      }else if(room==='office'){
        const [x,y,z]=rooms.office.site
        light.position.set(x+[2.16,-14.5,11][i],y+(level-1)*rooms.office.height+2.72,z+[0,-2.76,3.58][i])
        light.color.setHex(0xffefd9)
        light.distance=12
        light.intensity=night?25:19
      }else if(room==='clinic'){
        const [x,y,z]=rooms.clinic.site
        light.position.set(x+[-4.94,3.12,12.97][i],y+level*rooms.clinic.height+2.57,z)
        light.color.setHex(0xf6fafd)
        light.distance=10.6
        light.intensity=night?17:11.2
      }else if(room==='labs'||room==='senior'){
        const [x,y,z]=rooms[room].site
        light.position.set(x+(i-1)*19.927,y+level*jinheHeight+2.532,z+(i===1?-2.71:1.51))
        light.color.setHex(0xfff7ed)
        light.distance=14.7
        light.intensity=night?17:11.5
      }else if(room==='gym'||room==='pool'){
        const [x,y,z]=rooms[room].site
        const fitness=room==='gym'&&!i
        if(room==='gym')light.position.set(x+[31,-17,9][i],y+(fitness?3.06:8.76),z+[-19.4,-9,4][i])
        else light.position.set(x+(i-1)*21.84,y+8.76,z)
        light.color.setHex(fitness?0xffbf76:room==='gym'?0xfff4e5:0xe3f7ff)
        light.distance=fitness?11.2:33
        light.intensity=(fitness?21:132)*(night?1.45:1)
      }else if(room==='arts'){
        const [x,y,z]=rooms.arts.site
        light.position.set(x+[13.85,-3.4,-17.74][i],y+[5.54,8.41,4.36][i],z)
        light.color.setHex([0xffeee1,0xfff6e7,0xfff0d6][i])
        light.distance=[14.7,20,12][i]
        light.intensity=[night?121:93,night?17:58,22][i]
      }else if(rooms[room]?.plan){
        const {site:[x,y,z],height,plan:{offset,hall,right,left}}=rooms[room]
        light.position.set(x+offset+(i-1)*(right-left)*.305,y+level*height+2.55,z+hall-1.76)
        light.color.setHex(0xfff1db)
        light.distance=13
        light.intensity=night?22:9
      }else if(room){
        const [x,y,z]=rooms[room].site
        const hall=room==='hall'
        light.position.set(x+(hall?-4:(i-1)*9),y+(hall?3.14+level*rooms.hall.height:2.83),z+(hall?(i-1)*11:0))
        light.color.setHex(0xfff8ed)
        light.distance=15.5
        light.intensity=(hall?12.9:10.2)*(night?1.36:1)
      }else{
        light.position.copy(pos);light.color.setHex(0xffd395);light.distance=reach
        light.intensity=night?power:evening?power*.22:0
      }
      light.userData.power=light.intensity
    }
    for(const material of [materials.window,materials.glass,materials.wallGlass]){
      material.envMap=sky
      material.envMapIntensity=[1.03,1.28,.4,.12,.035][phase]
    }
    for(const pane of materials.panes){
      pane.envMap=sky
      pane.envMapIntensity=materials.glass.envMapIntensity*.74
      pane.emissive.set(night?0xffcf88:0)
      pane.emissiveIntensity=pane.userData.brightness
    }
    materials.wallGlass.envMapIntensity*=.34
    sun.intensity=daySun=[3.38,3.15,2.19,.48,.22][phase]
    sun.color.set([0xffe7c4,0xfff1d7,0xff995e,0xa4bfff,0x91adff][phase])
    hemi.color.set(night?0x9db9ef:0xc9deff)
    hemi.groundColor.set(night?0xbc978a:0xf2d2bf)
    outsideTint.copy(hemi.color)
    hemi.intensity=dayHemi=[.83,.91,.79,.48,.27][phase]
    direction.copy([vec(59,44,52),vec(-31,74,33),vec(-58,19,25),vec(-35,52,36),vec(-35,52,36)][phase]).normalize().multiplyScalar(115)
    renderer.toneMappingExposure=exposure=[.93,.92,1.01,1.02,1.03][phase]
    scene.fog.color.set([0xd7dee7,0xc5d3e5,0xeab396,0x657194,0x273148][phase])
    materials.light.emissiveIntensity=night?4:.09
    materials.window.emissive.set(night?0xffc77f:0)
    materials.window.emissiveIntensity=night?.98:0
  }
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight
    camera.aspect=w/h
    camera.fov=flying?49:camera.aspect<1?Math.min(88,54/camera.aspect**.58):54
    camera.near=flying?1.27:.141
    camera.far=flying?3850:1260
    camera.updateProjectionMatrix()
    const cap=software?1024:compact?1500:2560
    renderer.setPixelRatio(Math.min(devicePixelRatio,cap/Math.max(w,h)))
    renderer.setSize(w,h,false)
    renderer.shadowMap.needsUpdate=true
  }
  function showBall(gym,shot){
    if(shot&&!gym.ball){
      const map=drawn(512,256,c=>{
        c.fillStyle='#e97823';c.fillRect(0,0,512,256)
        c.strokeStyle='#391e1e';c.lineWidth=6
        for(let i=0;i<=4;i++)c.strokeRect(i*128,-8,128,272)
        for(const d of [-1,0,1]){
          c.beginPath()
          for(let i=0;i<=512;i++)c.lineTo(i,128+d*(55+Math.cos(i*Math.PI/128)*24))
          c.stroke()
        }
      })
      gym.ball=new T.Mesh(new T.SphereGeometry(.119,30,22),new T.MeshStandardMaterial({map,roughness:.77}))
      gym.root.add(gym.ball)
    }
    if(!gym.ball)return
    gym.ball.visible=!!shot
    if(shot){
      gym.ball.position.set(shot.x,shot.y,shot.z)
      gym.ball.rotation.set(shot.spin,0,.24)
    }
  }
  function render(pose){
    const {x,z,yaw,pitch,time,aerial}=pose
    // Stationary pupils cast cached shadows, including their temporary raised hands.
    if(photo!==!!pose.photoPose){
      photo=!!pose.photoPose
      renderer.shadowMap.needsUpdate=true
    }
    const school=!!rooms[pose.room]?.teachingSteps
    const {x:wx,z:wz,yaw:heading}=worldPose(pose)
    if(phase!==pose.phase||room!==pose.room||level!==(pose.level||0)||flying!==!!aerial||playing!==!!pose.sandbox){
      if(phase!==pose.phase||flying!==!!aerial||playing!==!!pose.sandbox)anchorX=Infinity
      if(level!==(pose.level||0))renderer.shadowMap.needsUpdate=true
      playing=!!pose.sandbox
      if(flying!==!!aerial){flying=!!aerial;resize()}
      room=pose.room
      level=pose.level||0
      weather(pose.phase)
      const radius=flying?370:76
      Object.assign(sun.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,far:flying?1180:276})
      sun.shadow.camera.updateProjectionMatrix()
      sun.shadow.normalBias=flying?.174:.029
      sun.shadow.bias=flying?-.00027:-.00018
      if(flying)direction.setLength(570)
    }
    // Keep every exterior in place on approach, even between two nearby entrances.
    let dist=Infinity,depth=Infinity,crossing=null,crossingDepth=0
    proximity.clear()
    if(!aerial&&!playing)for(const o of portals){
      const d=Math.hypot(wx-o.x,wz-o.z)
      if((o.key===room||school&&rooms[o.key].teachingSteps)&&(o.level||0)===level){
        const across=Math.abs(o.face?wz-o.z:wx-o.x)
        depth=Math.min(depth,Math.hypot(o.face?wx-o.x:wz-o.z,Math.max(0,across-o.half)))
      }
      if(o.crossing){
        const across=Math.max(0,Math.abs(wx-o.x)-o.half)
        dist=Math.min(dist,Math.hypot(across,wz-o.z))
        // Keep the preview narrow laterally so it never takes over a wing entry.
        const approach=Math.hypot(2*(wx-o.x),wz-o.z)
        if(!room&&approach<range(o.key)&&(o.north?wz<=o.z:wz>=o.z)){
          crossing=middle.get(o)
          crossingDepth=15*(1-T.MathUtils.smoothstep(approach,11,range(o.key)))
        }
        continue
      }
      if(d<dist)dist=d
      if(d>=range(o.key))continue
      const prev=proximity.get(o.key)
      if(prev===undefined||d<prev)proximity.set(o.key,d)
    }
    const blend=photo?1:T.MathUtils.smoothstep(dist,1.22,6.66)
    const follow=!!pose.third&&!room&&!pose.race&&!aerial&&blend>0
    positionCamera(pose,wx,wz,heading,blend,follow)
    if(crossing&&!crossing.through(camera.position,false,crossingDepth))crossing=null
    reveal(env.middleCrossing,school?0:1,crossing?.outside,'facade')
    const adapt=room?T.MathUtils.smoothstep(depth,0,3.25):0
    if(room)proximity.set(room,0)
    for(const [key,portal] of Object.entries(passages)){
      const entered=key===room||school&&!!rooms[key].teachingSteps
      const show=(entered||proximity.has(key))&&portal.through(camera.position,entered)
      if(!show)proximity.delete(key)
      if(!playing)reveal(env.shells[key],1,crossing&&rooms[key].teachingSteps?crossing.outside:show?portal.outside:null,'facade')
      portal.shade.material.opacity=T.MathUtils.smoothstep(proximity.get(key)??Infinity,11,range(key)-1)
      portal.shade.visible=!playing&&!entered&&portal.shade.material.opacity>0
    }
    // Both doors look into one shared set of floors. Only the exterior clipping planes differ.
    const westEntry=proximity.has('school')
    if(westEntry){
      proximity.set('east',proximity.get('school'))
      proximity.delete('school')
    }
    if(crossing)proximity.set('east',0)
    for(const [key,inside] of Object.entries(interiors)){
      if(!proximity.has(key)&&inside.root.visible){
        reveal(inside.root,0)
        renderer.shadowMap.needsUpdate=true
      }
    }
    for(const [key,d] of proximity){
      const far=range(key)
      const amount=passages[key]?1:1-T.MathUtils.smoothstep(d,far*.59,far)
      if(!amount&&!interiors[key]?.root.visible)continue
      const inside=roomFor(key)
      if(!inside.root.visible)renderer.shadowMap.needsUpdate=true
      const active=key===room||school&&key==='east'
      const portal=key==='east'&&crossing?crossing:passages[key==='east'&&westEntry?'school':key]
      reveal(inside.root,amount,active?null:portal?.planes)
      const floor=active?level:0
      inside.layers?.forEach((layer,i)=>{layer.visible=Math.abs(floor-i)<=1})
      if(key==='east'){
        inside.desks.position.y=floor*jinheHeight
        inside.upperDesks.visible=floor>0
        inside.westDesks.visible=floor>1
      }
      if(key==='jinhe')inside.desks.forEach((set,i)=>{set.visible=room!==key||i===level})
    }
    if(!playing)for(const [key,group] of Object.entries(env.glazing)){
      const end=key==='arts'||key==='jinhe'?26:16
      reveal(group,T.MathUtils.smoothstep(proximity.get(key)??Infinity,end*.52,end),null,'glass')
    }
    scene.fog.density=flying?.00035:.00305+.00095*adapt
    scene.environmentIntensity=daySky*(1-(school?.29:.31)*adapt)
    hemi.intensity=T.MathUtils.lerp(dayHemi,school?dayHemi*1.11:phase<2?1.48:1.52,adapt)
    hemi.color.copy(outsideTint)
    if(!school&&phase>=2)hemi.color.lerp(insideTint,adapt)
    renderer.toneMappingExposure=exposure*(1+(school?.08:.17)*adapt)
    sun.intensity=daySun
    const lightMix=room?adapt:T.MathUtils.smoothstep(dist,1,4)
    for(const [light] of accent)light.intensity=light.userData.power*lightMix
    if(room==='books'&&level===3&&x<0){
      const mix=T.MathUtils.smoothstep(z,-4.31,-2.11)
      hemi.intensity=1.48-.91*mix
      scene.environmentIntensity=daySky*(.69-.47*mix)
      sun.intensity=daySun*(1-mix)
    }
    if(interiors.arts?.root.visible){
      const art=interiors.arts
      const hall=room==='arts'?z<14.51:wz<spots.arts.z+14.51
      if(art.hall.visible!==hall)renderer.shadowMap.needsUpdate=true
      art.hall.visible=hall
      art.mirror.visible=room==='arts'&&z>16.58&&x< -9.7
      art.tubes.emissiveIntensity=phase>=3?.21:1.59
      if(room==='arts'){
        const [cx,base,cz]=rooms.arts.site
        const fill=accent[2][0]
        if(z>16.58){
          const [a,c]=studios.find(([,end])=>x<=end)
          fill.position.set(cx+(a+c)/2,base+3.94,cz+21.867)
        }else fill.position.set(cx-17.74,base+4.36,cz)
        const mix=T.MathUtils.smoothstep(x,-16,-11)*(1-T.MathUtils.smoothstep(z,14,16))
        hemi.intensity=T.MathUtils.lerp(hemi.intensity,phase>=3?.52:1.15,mix)
      }
    }
    if(Math.abs(wx-anchorX)>13||Math.abs(wz-anchorZ)>16){
      anchorX=wx;anchorZ=wz
      if(flying)sun.target.position.set(8,0,-34)
      else sun.target.position.set(wx,4,wz-24)
      sun.position.copy(sun.target.position).add(direction)
      renderer.shadowMap.needsUpdate=true
    }
    lastTime=time
    avatar(pose.photoPose||pose,photo||follow&&reach*blend>.31,photo)
    if(room){
      const inside=interiors[school?'east':room]
      inside.crowd(pose)
      if(room==='gym'){
        const {mirror,finish}=interiors.gym
        showBall(interiors.gym,pose.ball)
        mirror.visible=!level&&x>24.65&&z< -13.35
        if(finish)finish.visible=!level&&x> -27&&x<23&&pose.quality!==false
      }
      inside.animate?.(time)
    }
    foliage(wx,wz,flying)
    env.flutter(time);crowd(room?{...pose,x:wx,z:wz}:pose)
    for(const [key,obj] of Object.entries(objects)){
      obj.visible=!playing&&!pose.items?.includes(key)&&!pose.flags?.includes(key+'-given')
    }
    if(finish&&pose.quality!==false)finish.draw(scene,flying,phase,!flying&&adapt<1&&phase<3?direction:null)
    else renderer.render(scene,camera)
  }
  function positionCamera(pose,wx,wz,heading,blend,follow){
    const {x,z,pitch,yaw,time,aerial}=pose
    // Keep both raised hands and feet inside the album's 8:5 centre crop on portrait screens.
    const zoom=photo?Math.tan(camera.fov*PI/360)*Math.min(1,camera.aspect/1.6)/Math.tan(54*PI/360):1
    if(camera.zoom!==zoom){camera.zoom=zoom;camera.updateProjectionMatrix()}
    if(aerial){
      const {angle,tilt,radius,cx,cz}=aerial
      const span=radius*Math.cos(tilt)
      // Keep a useful depth range across the overhead view and near-ground flybys.
      const frontClip=Math.max(1.27,(radius*Math.sin(tilt)-58)*.58)
      if(camera.near!==frontClip){camera.near=frontClip;camera.updateProjectionMatrix()}
      camera.position.set(cx+span*Math.sin(angle),radius*Math.sin(tilt),cz+span*Math.cos(angle))
      camera.lookAt(cx,0,cz)
    }else if(follow){
      const angle=T.MathUtils.clamp(pitch*.94-.064,-.807,.673)
      const length=(camera.aspect<1?2.47:3.489)*Math.cos(angle)
      const dx=-Math.sin(yaw)*length+.489*Math.cos(yaw)
      const dz=Math.cos(yaw)*length+.489*Math.sin(yaw)
      const limit=cameraReach(env.solids,x,z,dx,dz)
      const dt=Math.max(0,time-lastTime)
      reach=pose.still||reach>limit?limit:T.MathUtils.lerp(reach,limit,1-Math.exp(-dt*9))
      const tx=x+dx*reach*blend,tz=z+dz*reach*blend
      const head=groundHeight(x,z)+1.389+(pose.bob||0)*.21
      const eye=Math.max((groundHeight(tx,tz)??0)+.55,head-Math.sin(angle)*3.489*reach)
      camera.position.set(tx,T.MathUtils.lerp(groundHeight(x,z)+1.68+(pose.bob||0),eye,blend),tz)
      camera.rotation.set(T.MathUtils.lerp(pitch,angle,blend),-yaw,0,'YXZ')
    }else{
      reach=1
      camera.position.set(wx,1.68+floorAt(room,x,z,level)+(pose.bob||0),wz)
      camera.rotation.set(pitch,-heading,0,'YXZ')
    }
  }
  function project(x,y,z){
    const {x:wx,z:wz}=worldPose({room,x,z})
    const point=vec(wx,y+floorAt(room,x,z,level),wz).project(camera)
    // WebGL's near plane is at -1 in normalized device coordinates.
    if(Math.abs(point.z)>1||Math.abs(point.x)>1||Math.abs(point.y)>1)return null
    return {x:(1+point.x)*canvas.clientWidth/2,y:(1-point.y)*canvas.clientHeight/2}
  }
  function ground(x,y){
    ray.setFromCamera(new T.Vector2(2*x/canvas.clientWidth-1,1-2*y/canvas.clientHeight),camera)
    const r=ray.ray
    if(rooms[room]?.teachingSteps||room==='arts'||room==='senior'||rooms[room]?.stairs){
      for(let t=.1;t<39;t+=.057){
        const u=r.origin.x+r.direction.x*t,v=r.origin.z+r.direction.z*t
        const {x,z}=localPose(room,{x:u,z:v})
        if(!inRoom(room,x,z,level))return null
        if(r.origin.y+r.direction.y*t<=floorAt(room,x,z,level))return {x,z}
      }
      return null
    }
    if(r.direction.y>=-.035)return null
    const point=r.at(-r.origin.y/r.direction.y,vec())
    if(room){
      const [x0,h,z0]=rooms[room].site
      r.at((h-r.origin.y)/r.direction.y,point)
      return {x:point.x-x0,z:point.z-z0}
    }else{
      const height=groundHeight(point.x,point.z)
      if(height)r.at((height-r.origin.y)/r.direction.y,point)
    }
    return point
  }
  resize()
  await progress('准备校园光影',.77)
  weather(0)
  if(finish&&quality)await finish.prepare(scene)
  else await renderer.compileAsync(scene,camera)
  await progress('迎接新同学',.93)
  function solids(key,level=0){
    if(!key)return env.solids
    const interior=roomFor(key)
    return interior.floors?.[level]??interior.solids
  }
  return {render,resize,setClock,project,ground,solids,software,enhanced:!!finish,
    playground(){
      for(const group of Object.values(env.shells))reveal(group,1)
      return playground(outdoors,env,camera,renderer,compact)
    }}
}
