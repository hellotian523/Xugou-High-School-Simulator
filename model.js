import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import campusAsset from './modeling/campus.glb'
import artsAsset from './modeling/arts.glb'
import fixturesAsset from './modeling/fixtures.glb'
import astronomyAsset from './modeling/astronomy.glb'
import livingAsset from './modeling/living.glb'
import skyDay from './assets/kloofendal_48d_partly_cloudy_puresky_hdri.hdr'
import skySunset from './assets/qwantani_dusk_2_puresky_hdri.hdr'
import stone from './assets/square_concrete_pavers_Diffuse.jpg'
import stoneN from './assets/square_concrete_pavers_nor_gl.jpg'
import stoneA from './assets/square_concrete_pavers_arm.jpg'
import brick from './assets/red_brick_03_Diffuse.jpg'
import brickN from './assets/red_brick_03_nor_gl.jpg'
import plaster from './assets/plastered_wall_02_Diffuse.jpg'
import lawn from './assets/aerial_grass_rock_Diffuse.jpg'
import bark from './assets/bark_brown_02_Diffuse.jpg'
import oak from './assets/wood_table_001_Diffuse.jpg'
import ash from './assets/ash.png'
import aspen from './assets/aspen.png'

const {PI}=Math
export const vec=(...args)=>new T.Vector3(...args)
export function seeded(initial) {
  let value=initial
  return ()=>((value=Math.imul(1664525,value)+1013904223>>>0)/4294967296)
}
function sky(raw) {
  const img=new HDRLoader().parse(raw.buffer)
  const texture=new T.DataTexture(img.data,img.width,img.height,T.RGBAFormat,img.type)
  texture.mapping=T.EquirectangularReflectionMapping
  texture.colorSpace=T.LinearSRGBColorSpace
  texture.flipY=true
  texture.minFilter=texture.magFilter=T.LinearFilter
  texture.needsUpdate=true
  return texture
}
export function drawn(width,height,paint) {
  const el=document.createElement('canvas')
  el.width=width;el.height=height
  paint(el.getContext('2d'),width,height)
  const tex=new T.CanvasTexture(el)
  tex.anisotropy=4;tex.colorSpace=T.SRGBColorSpace
  return tex
}
export async function loadMaps(){
  const tex={day:sky(skyDay),sunset:sky(skySunset)}
  const loader=new T.TextureLoader()
  await Promise.all(Object.entries({stone,stoneN,stoneA,brick,brickN,plaster,lawn,bark,oak,ash,aspen}).map(async([name,path])=>{
    const map=await loader.loadAsync(path)
    if(!name.endsWith('N')&&!name.endsWith('A'))map.colorSpace=T.SRGBColorSpace
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.anisotropy=8
    tex[name]=map
  }))
  tex.shade=drawn(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64)
    g.addColorStop(0,'#161320e0');g.addColorStop(.42,'#17142698');g.addColorStop(.78,'#17142623');g.addColorStop(1,'#17142600')
    c.fillStyle=g;c.fillRect(0,0,128,128)
  })
  return tex
}
export function surfaces(t){
  const material=(color,options={})=>new T.MeshStandardMaterial({color,roughness:.8,...options})
  const painted=(color,map,width,options={})=>{
    const m=material(color,{map,...options})
    m.userData.tile=width
    return m
  }
  const random=seeded(836)
  const maple=drawn(1024,512,(c,w,h)=>{
    c.fillStyle='#ddb67f';c.fillRect(0,0,w,h)
    for(let j=0;j<7000;j++){
      const x=random()*w,y=random()*h
      c.strokeStyle=random()<.48?'#ffe4bd34':'#75371016'
      c.lineWidth=.4+random()*1.8
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+40,y+random()*3,x+random()*280,y+.5);c.stroke()
    }
  })
  maple.wrapS=maple.wrapT=T.RepeatWrapping
  const terrazzo=drawn(512,512,(c,w,h)=>{
    c.fillStyle='#c4c3b9';c.fillRect(0,0,w,h)
    for(let i=0;i<38000;i++){
      c.fillStyle=random()>.5?'#7d76682a':'#fffbe837'
      c.fillRect(random()*w,random()*h,random()*3,random()*3)
    }
    c.strokeStyle='#81796f';c.lineWidth=1.8
    for(let i=0;i<4;i++)for(let j=0;j<4;j++)c.strokeRect(i*128,j*128,128,128)
  })
  terrazzo.wrapS=terrazzo.wrapT=T.RepeatWrapping
  function panel(color,nx,ny,width,joint,roughness=.62){
    const map=drawn(512,512,(c,w,h)=>{
      c.fillStyle=joint;c.fillRect(0,0,w,h)
      for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
        const tone=232+random()*20
        c.fillStyle='rgb('+tone+','+tone+','+tone+')'
        c.fillRect(i*w/nx+1,j*h/ny+1,w/nx-2,h/ny-2)
        c.fillStyle='#ffffff55';c.fillRect(i*w/nx+1,j*h/ny+1,w/nx-2,1)
      }
      for(let i=0;i<13000;i++){
        c.fillStyle=random()>.4?'#ffffff17':'#5c534816'
        c.fillRect(random()*w,random()*h,random()*2,random()*2)
      }
    })
    map.wrapS=map.wrapT=T.RepeatWrapping
    return painted(color,map,width,{roughness,bumpMap:map,bumpScale:.012})
  }
  const facade=panel(0xf6f7f2,8,8,2.42,'#a6a39c')
  const terracotta=panel(0xb65542,9,23,2.1,'#bcaca2')
  const sandstone=panel(0xeee6d6,3,4,3.2,'#ada79e')
  const metalPanel=panel(0x84989a,3,4,3.9,'#777c7d',.36)
  const wallGlass=material(0x29475c,{metalness:.47,roughness:.13,envMap:t.day})
  const paving=drawn(1024,1024,(c,w,h)=>{
    c.filter='grayscale(82%)'
    c.drawImage(t.stone.image,0,0,w,h)
    c.filter='none'
    c.fillStyle='#cac8bf52';c.fillRect(0,0,w,h)
  })
  paving.wrapS=paving.wrapT=T.RepeatWrapping
  paving.anisotropy=8
  const roadSurface=drawn(1024,1024,(c,w,h)=>{
    c.fillStyle='#a4a3a1';c.fillRect(0,0,w,h)
    for(let k=0;k<110;k++){
      const x=random()*w,y=random()*h,r=random()*163
      const grd=c.createRadialGradient(x,y,0,x,y,r)
      grd.addColorStop(0,k%2?'#43342b30':'#e9decb30');grd.addColorStop(1,'#aba7a000')
      c.fillStyle=grd;c.fillRect(x-r,y-r,2*r,2*r)
    }
    for(let i=0;i<224000;i++){
      c.fillStyle=random()<.5?'#180f0a48':'#f9f6f245'
      c.fillRect(random()*w,random()*h,random()*2+.4,random()*2+.4)
    }
    for(let i=0;i<9;i++){
      let x=random()*w,y=random()*h
      c.beginPath();c.moveTo(x,y)
      for(let j=0;j<46;j++){x+=random()*11-4;y+=random()*9-3;c.lineTo(x,y)}
      c.strokeStyle='#2f2c2938';c.lineWidth=.95;c.stroke()
    }
  })
  roadSurface.wrapS=roadSurface.wrapT=T.RepeatWrapping
  const asphalt=painted(0xb4b8bf,roadSurface,9.43,{bumpMap:roadSurface,bumpScale:.032})
  const panes=[.07,.22,.41,.13].map((fold,i)=>{
    const map=drawn(384,256,(c,w,h)=>{
      const shade=c.createLinearGradient(0,0,0,h)
      shade.addColorStop(0,'#435163');shade.addColorStop(.26,'#78838c')
      shade.addColorStop(.8,'#afb9bc');shade.addColorStop(1,'#536475')
      c.fillStyle=shade;c.fillRect(0,0,w,h)
      c.fillStyle='#323c4938';c.fillRect(0,54,w,7)
      c.fillRect(0,192,w,5);c.fillRect(64+i*29,46,7,h)
      c.fillStyle='#fffcec';c.fillRect(68,74,93,5);c.fillRect(223,74,93,5)
      for(let j=0;j<w;j++){
        if(j>w*fold&&j<w*(.95-fold*.54))continue
        const v=167+28*Math.sin(j*.32)+12*Math.sin(j*.89)
        c.fillStyle='rgb('+v+','+(v+8)+','+(v+10)+')';c.fillRect(j,9,1,237)
      }
      const recess=c.createLinearGradient(0,0,0,h)
      recess.addColorStop(0,'#071b2eda');recess.addColorStop(.19,'#071b2e00')
      recess.addColorStop(.74,'#bedbef14');recess.addColorStop(1,'#0b23334d')
      c.fillStyle=recess;c.fillRect(0,0,w,h)
      c.fillStyle='#11253572'
      for(const x of [7,134,264])c.fillRect(x,0,8,h)
      c.fillRect(0,76,w,7)
    })
    const pane=material([0x4b5c69,0x536c79,0x839aa1,0x596976][i],
      {map,emissiveMap:map,roughness:.14,metalness:.32,envMap:t.day})
    pane.userData.brightness=[0,1.46,0,.89][i]
    return pane
  })
  const grain=drawn(512,512,(c,w,h)=>{
    c.fillStyle='#eeeae3';c.fillRect(0,0,w,h)
    for(let i=0;i<44000;i++){
      c.fillStyle=random()<.46?'#634d3524':'#fffefd88'
      c.fillRect(random()*w,random()*h,1+random()*1.8,1+random()*1.1)
    }
  })
  grain.wrapS=grain.wrapT=T.RepeatWrapping
  const strata=drawn(768,768,(c,w,h)=>{
    const surface=c.createImageData(w,h)
    const noise=Float32Array.from({length:256*256},()=>random()-.5)
    function field(x,y,n,m){
      const u=x*n,v=y*m,i=Math.floor(u),j=Math.floor(v)
      const a=i%n,b=(i+1)%n,r=(j+m)%m*256,s=(j+1+m)%m*256
      return (1-v+j)*((1-u+i)*noise[r+a]+(u-i)*noise[r+b])+
             (v-j)*((1-u+i)*noise[s+a]+(u-i)*noise[s+b])
    }
    const pixel=surface.data
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const u=x/w,v=y/h,i=4*(x+y*w)
      const cloud=field(u,v,7,4),chip=field(u,v,106,84)
      const t=v+.129*cloud+.047*field(u,v,28,10)+.009*chip+.002*random()
      const vein=field(u,t,11,136),crust=field(u,t,40,216)
      const l=198+24*cloud+51*vein+44*crust+33*chip+29*(random()-.5)-
        Math.max(0,vein-.18)*147
      pixel[i]=l+8;pixel[i+1]=l+6;pixel[i+2]=l+3;pixel[i+3]=255
    }
    c.putImageData(surface,0,0)
  })
  strata.wrapS=strata.wrapT=T.RepeatWrapping
  const weave=drawn(128,128,(c,w,h)=>{
    c.fillStyle='#d7d8e0';c.fillRect(0,0,w,h)
    for(let i=0;i<w;i+=2)for(let j=0;j<h;j+=2){
      c.fillStyle=random()>.5?'#abb5be':'#ffffff'
      c.fillRect(i,j+(i/2)%2,1,2)
    }
  })
  weave.wrapS=weave.wrapT=T.RepeatWrapping
  return {
    panes,facade,terracotta,sandstone,metalPanel,wallGlass,asphalt,clockHands:[],
    limestone:painted(0xf4eee7,grain,1.76,{bumpMap:grain,bumpScale:.012,roughness:.53}),
    strata:material(0xf4f5f7,{map:strata,bumpMap:strata,bumpScale:.044,roughness:.87}),
    patina:material(0x47463f,{metalness:.61,roughness:.48,roughnessMap:grain}),
    slats:material(0xffe2b5,{map:t.oak,roughness:.48}),
    canvas:material(0x465f82,{map:weave,bumpMap:weave,bumpScale:.001,roughness:.88}),
    denim:material(0x59799c,{map:weave,bumpMap:weave,bumpScale:.001,roughness:.82}),
    plush:material(0xc73334,{map:weave,bumpMap:weave,bumpScale:.0016,roughness:.9}),
    slip:material(0xfffefd,{map:weave,roughness:.86}),
    velvet:material(0x5a1727,{map:weave,bumpMap:weave,bumpScale:.0016,roughness:.96}),
    valance:material(0x921a28,{map:weave,roughness:.94}),
    maple:material(0xffae61,{map:t.oak,roughness:.34}),
    head:material(0xfbfaff,{emissive:0xfff4e2,emissiveIntensity:2.6}),
    clayPot:painted(0xbb6548,t.plaster,1,{bumpMap:t.plaster,bumpScale:.014,roughness:.78}),
    soil:painted(0x694f36,t.bark,.56),
    desk:material(0xffffff,{map:maple,roughness:.48}),
    tile:painted(0xffffff,terrazzo,2.47,{roughness:.45}),
    plaster:painted(0xf8f5ee,t.plaster,3),
    cream:painted(0xfff5e1,t.plaster,3),
    stone:painted(0xe1e4e3,paving,21,{normalMap:t.stoneN,normalScale:new T.Vector2(.2,.2),roughnessMap:t.stoneA,roughness:.88,aoMap:t.stoneA,aoMapIntensity:.32}),
    brick:painted(0xe4a79c,t.brick,3.1,{normalMap:t.brickN}),
    masonry:painted(0x918984,t.plaster,2.5),
    wood:painted(0xd69d6e,t.oak,1.9),
    trim:material(0xf5f6f4,{roughness:.47}),
    granite:painted(0x686765,t.plaster,1.3,{roughness:.4}),
    steel:material(0x9aa4ae,{metalness:.72,roughness:.29}),
    black:material(0x26292d,{roughness:.48,metalness:.34}),
    bronze:material(0x332523,{roughness:.32,metalness:.68}),
    gold:material(0xdbab58,{roughness:.33,metalness:.72}),
    lawn:painted(0x9cad69,t.lawn,8),
    bark:painted(0xb2a590,t.bark,1.4,{bumpMap:t.bark,bumpScale:.035}),
    glass:material(0x607e92,{roughness:.10,metalness:.57,envMap:t.day,envMapIntensity:1.22}),
    window:material(0x678493,{roughness:.14,metalness:.46,envMap:t.day,envMapIntensity:1.03}),
    red:material(0xb8180e,{roughness:.47,metalness:.22}),
    led:material(0x171315,{roughness:.5}),
    shade:new T.MeshBasicMaterial({map:t.shade,transparent:true,depthWrite:false,opacity:.62}),
    light:material(0xffefd5,{emissive:0xffc881,emissiveIntensity:0}),
    leaf:t.ash,twig:t.aspen
  }
}

export function loadModel(asset){
  // The offline bundle packs each GLB. Scene checks can also load the original export.
  const data=asset[0]===31&&asset[1]===139?gunzipSync(asset):asset
  return new GLTFLoader().parseAsync(data.buffer,'')
}

export async function loadParts(m){
  m.parts=new Map()
  m.sashes=[]
  for(const asset of [campusAsset,artsAsset,fixturesAsset,astronomyAsset,livingAsset]){
    const {scene}=await loadModel(asset)
    for(const component of scene.children){
      // The Blender file lays out the kit for inspection. Each mesh has a local mounting origin.
      const surfaces=[]
      component.traverse(o=>{
        if(o.isMesh)surfaces.push([o.geometry,m[o.material.name]??o.material])
      })
      m.parts.set(component.name,surfaces)
    }
  }
}

// Geometry dimensions are in metres. Static details share buffers by material and district.
export function workshop(root,materials){
  const groups=new Map(),colors=new Map(),signs=new Map()
  const instances=new Map()
  let parent=root
  function mat(value){
    if(value.isMaterial)return value
    if(!colors.has(value))colors.set(value,new T.MeshStandardMaterial({color:value,roughness:.76}))
    return colors.get(value)
  }
  function put(geometry,m,x,y,z,rotation,shadow=true){
    const material=mat(m)
    const obj=new T.Mesh(geometry,material)
    obj.position.set(x,y,z)
    if(rotation)obj.rotation.set(...rotation)
    obj.castShadow=shadow&&!material.transparent
    obj.receiveShadow=true
    parent.add(obj)
    return obj
  }
  function group(x,y,z,yaw,build){
    const old=parent
    parent=new T.Group()
    parent.position.set(x,y,z)
    parent.rotation.y=yaw
    old.add(parent)
    build(parent)
    const result=parent;parent=old
    return result
  }
  function part(name,x,y,z,yaw=0){
    return group(x,y,z,yaw,()=>{
      for(const [geometry,material] of materials.parts.get(name)){
        const mesh=put(geometry,material,0,0,0)
        mesh.name=name
        if(!instances.has(geometry))instances.set(geometry,[])
        instances.get(geometry).push(mesh)
      }
    })
  }
  function box(x,y,z,w,h,d,m,bevel=0){
    const geom=bevel?new RoundedBoxGeometry(w,h,d,1,bevel):new T.BoxGeometry(w,h,d)
    const tile=m.userData?.tile
    if(tile){
      const {uv,normal}=geom.attributes
      for(let i=0;i<uv.count;i++){
        const a=Math.abs(normal.getX(i))>.5?d:w
        const b=Math.abs(normal.getY(i))>.5?d:h
        uv.setXY(i,uv.getX(i)*a/tile,uv.getY(i)*b/tile)
      }
    }
    return put(geom,m,x,y,z)
  }
  function cylinder(x,y,z,r,h,m,top=r,sides=20){
    return put(new T.CylinderGeometry(top,r,h,sides),m,x,y,z)
  }
  function ball(x,y,z,r,m,sides=18){
    return put(new T.SphereGeometry(r,sides,Math.floor(sides*.68)),m,x,y,z)
  }
  function rod(start,end,r,m,r2=r,sides=10){
    const a=vec(...start),b=vec(...end)
    const mid=a.clone().lerp(b,.5)
    const mesh=cylinder(mid.x,mid.y,mid.z,r,a.distanceTo(b),m,r2,sides)
    mesh.quaternion.setFromUnitVectors(vec(0,1,0),b.sub(a).normalize())
    return mesh
  }
  function plane(x,y,z,w,h,m,rotation){
    return put(new T.PlaneGeometry(w,h),m,x,y,z,rotation,false)
  }
  function shade(x,z,w,d,y=.015){
    plane(x,y,z,w,d,materials.shade,[-PI/2,0,0])
  }
  function sign(text,x,y,z,w,h,color='#ffefe0',back='',font='Microsoft YaHei',lit=false){
    const key=[text,color,back,font,lit,w/h].join(';')
    if(!signs.has(key)){
      const width=Math.min(2048,Math.max(320,Math.round(w/h*180)))
      const map=drawn(width,Math.round(width*h/w),(c,W,H)=>{
        if(back){c.fillStyle=back;c.fillRect(0,0,W,H)}
        c.textAlign='center';c.textBaseline='middle'
        const size=Math.floor(Math.min(H*.83,W/(text.length*.99)))
        c.font='bold '+size+'px "'+font+'", "KaiTi", "Microsoft YaHei", sans-serif'
        c.fillStyle=color
        if(font==='STKaiti'||font==='STXingkai'){
          c.strokeStyle=color;c.lineWidth=size*.018;c.strokeText(text,W/2,H*.52,W*.98)
        }
        c.fillText(text,W/2,H*.52,W*.98)
      })
      const options={map,alphaTest:.28,side:T.DoubleSide,alphaToCoverage:true}
      signs.set(key,lit?new T.MeshBasicMaterial({...options,toneMapped:false}):new T.MeshStandardMaterial(options))
    }
    return plane(x,y,z,w,h,signs.get(key))
  }
  function bake(){
    root.updateMatrixWorld(true)
    for(const [geometry,list] of instances){
      const first=list[0]
      if(list.length===1){
        // The material merge below mutates its inputs. Keep the source reusable in other districts.
        first.geometry=geometry.clone()
        continue
      }
      const batch=new T.InstancedMesh(geometry,first.material,list.length)
      batch.name=first.name
      batch.castShadow=first.castShadow;batch.receiveShadow=true
      list.forEach((mesh,i)=>{
        batch.setMatrixAt(i,mesh.matrixWorld)
        const mount=mesh.parent
        mesh.removeFromParent()
        if(!mount.children.length)mount.removeFromParent()
      })
      if(first.name==='Sash'){
        batch.computeBoundingSphere()
        materials.sashes.push({batch,frames:list.map(mesh=>mesh.matrixWorld)})
      }
      root.add(batch)
    }
    instances.clear()
    root.traverse(o=>{
      if(!o.isMesh||o.isInstancedMesh||o.userData.mobile)return
      // GLTFLoader and the Node scene checker can allocate the same numeric ID.
      const k=o.material.uuid+'-'+o.castShadow
      if(!groups.has(k))groups.set(k,[])
      groups.get(k).push(o)
    })
    for(const list of groups.values()){
      if(list.length<2)continue
      const {material,castShadow}=list[0]
      const geometries=list.map(obj=>{
        obj.removeFromParent()
        const g=obj.geometry
        g.applyMatrix4(obj.matrixWorld)
        if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
        return g
      })
      const result=new T.Mesh(mergeGeometries(geometries),material)
      result.castShadow=castShadow;result.receiveShadow=true
      root.add(result)
      geometries.forEach(g=>g.dispose())
    }
    groups.clear()
  }
  return {root,m:materials,mat,group,part,box,cylinder,ball,rod,plane,shade,sign,put,bake}
}
