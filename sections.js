import * as T from 'three'
import {groundHeight,spots} from './campus.js'

// Both an open doorway and the sandbox cuts need to keep the original UVs and normals.
function triangles(g){
  const pos=Array.from(g.attributes.position.array)
  const norm=g.attributes.normal?Array.from(g.attributes.normal.array):null
  const uv=g.attributes.uv?Array.from(g.attributes.uv.array):null
  function cut(poly,at,axis=0){
    const x=i=>pos[3*i+axis]
    const left=[],right=[]
    let a=poly.at(-1)
    for(const b of poly){
      if((x(a)<at&&x(b)>at)||(x(a)>at&&x(b)<at)){
        const t=(at-x(a))/(x(b)-x(a)),id=pos.length/3
        for(const arr of [pos,norm,uv]){
          if(!arr)continue
          const size=arr===uv?2:3
          for(let j=0;j<size;j++)arr.push(arr[a*size+j]*(1-t)+arr[b*size+j]*t)
        }
        left.push(id);right.push(id)
      }
      if(x(b)<=at)left.push(b)
      if(x(b)>=at)right.push(b)
      a=b
    }
    return [left,right]
  }
  function emit(bin,poly){
    for(let j=2;j<poly.length;j++)bin.push(poly[0],poly[j-1],poly[j])
  }
  function attributes(){
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    if(norm)g.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
    if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  }
  return {pos,cut,emit,attributes}
}

// Cut only the entrance bay, leaving the canopy, upper floors and both door jambs intact.
export function openEntrance(group,{x,z,face,half,key}){
  const w=half+.31,h=key==='books'?2.64:key==='hall'?2.55:2.47
  const min=face?[x-.4,-.02,z-w]:[x-w,-.02,z-2.6]
  const max=face?[x+2.6,h,z+w]:[x+w,h,z+.4]
  const hole=new T.Box3(new T.Vector3(...min),new T.Vector3(...max))
  group.updateMatrixWorld(true)
  group.traverse(mesh=>{
    if(!mesh.isMesh||mesh.isInstancedMesh)return
    const g=mesh.geometry
    if(!g.boundingBox)g.computeBoundingBox()
    if(!hole.intersectsBox(g.boundingBox.clone().applyMatrix4(mesh.matrixWorld)))return
    const world=g.clone().applyMatrix4(mesh.matrixWorld)
    const {pos,cut,emit,attributes}=triangles(world),keep=[]
    const ids=g.index?.array,count=ids?.length??g.attributes.position.count
    for(let i=0;i<count;i+=3){
      const a=ids?ids[i]:i,b=ids?ids[i+1]:i+1,c=ids?ids[i+2]:i+2
      let outside=false
      for(let j=0;j<3;j++){
        const p=pos[3*a+j],q=pos[3*b+j],r=pos[3*c+j]
        if(Math.max(p,q,r)<min[j]||Math.min(p,q,r)>max[j]){outside=true;break}
      }
      if(outside){keep.push(a,b,c);continue}
      let poly=[a,b,c]
      for(let j=0;j<3&&poly.length;j++){
        const [lo,rest]=cut(poly,min[j],j)
        emit(keep,lo)
        if(!rest.length){poly=rest;break}
        const [middle,hi]=cut(rest,max[j],j)
        emit(keep,hi)
        poly=middle
      }
    }
    attributes()
    world.setIndex(keep)
    world.clearGroups()
    world.applyMatrix4(mesh.matrixWorld.clone().invert())
    mesh.geometry=world
    g.dispose()
  })
  return {x,z,face,w,h}
}

// Sandbox sections are created lazily and leave the school-day meshes intact.
function sliceMesh(mesh,matrix,site){
  const g=mesh.geometry.clone().applyMatrix4(matrix)
  const bins=site.parts.map(()=>[])
  const {pos,cut,emit,attributes}=triangles(g)
  const x=i=>pos[3*i]
  const ids=g.index?.array,count=ids?.length??g.attributes.position.count
  for(let i=0;i<count;i+=3){
    const a=ids?ids[i]:i,b=ids?ids[i+1]:i+1,c=ids?ids[i+2]:i+2
    let k=site.index(Math.min(x(a),x(b),x(c)))
    const end=site.index(Math.max(x(a),x(b),x(c)))
    if(k===end){bins[k].push(a,b,c);continue}
    let tail=[a,b,c]
    for(;k<end;k++){
      const [left,right]=cut(tail,site.parts[k].hi)
      emit(bins[k],left)
      tail=right
    }
    emit(bins[k],tail)
  }
  attributes()
  bins.forEach((bin,i)=>{
    if(!bin.length)return
    const geom=new T.BufferGeometry()
    for(const [name,att] of Object.entries(g.attributes))geom.setAttribute(name,att)
    geom.setIndex(bin)
    const piece=new T.Mesh(geom,mesh.material)
    piece.castShadow=mesh.castShadow
    piece.receiveShadow=mesh.receiveShadow
    site.parts[i].group.add(piece)
  })
  g.dispose()
}

export function sections(env){
  const parts=[],sites=[],owned=new Set(),byId=new Map()
  // Existing saves use these indexes, including the centre section office-4.
  const savedCounts={clinic:5,office:9,arts:3}
  const beam=new T.Raycaster(),down=new T.Vector3(0,-1,0)
  for(const [key,{groups,blocks,name}] of Object.entries(env.buildings)){
    if(key==='stand')continue
    const start=Math.min(...blocks.map(r=>r[0])),end=Math.max(...blocks.map(r=>r[2]))
    const count=savedCounts[key]??Math.max(3,Math.round((end-start)/13))
    const width=(end-start)/count
    const site={key,groups,parts:[],meshes:[],index:x=>T.MathUtils.clamp(Math.floor((x-start)/width),0,count-1)}
    for(const group of groups){
      group.updateWorldMatrix(true,true)
      group.traverse(o=>{if(o.isMesh&&o.name!=='Sash')site.meshes.push(o)})
    }
    for(const r of blocks)owned.add(r)
    for(let i=0;i<count;i++){
      const lo=start+i*width,hi=lo+width
      const walls=blocks.filter(r=>r[0]<hi&&r[2]>lo)
        .map(([a,b,c,d])=>[Math.max(lo,a),b,Math.min(c,hi),d])
      const area=r=>(r[2]-r[0])*(r[3]-r[1])
      const best=walls.sort((a,b)=>area(b)-area(a))[0]
      const z=best?(best[1]+best[3])/2:spots[key].z
      let x=(lo+hi)/2
      beam.set(new T.Vector3(x,80,z),down)
      let roof=beam.intersectObjects(site.meshes,false)[0]
      // A recessed guardroom can leave the centre of its slice in open air.
      if(best&&(!roof||roof.point.y<=.15)){
        x=(best[0]+best[2])/2
        beam.ray.origin.x=x
        roof=beam.intersectObjects(site.meshes,false)[0]
      }
      const h=roof?.point.y||10
      const part={id:key+'-'+i,name:name??spots[key].name.split(' · ')[0],site,i,x,z,h,lo,hi,walls,
        depth:best?best[3]-best[1]:2,group:new T.Group()}
      site.parts.push(part);parts.push(part);byId.set(part.id,part)
    }
    sites.push(site)
  }
  const fixed=env.solids.filter(r=>!owned.has(r))
  const root=new T.Group()
  const broken=new Set()
  let walls=env.solids
  function rebuild(){
    walls=fixed.concat(parts.flatMap(p=>broken.has(p.id)?[]:p.walls))
  }
  function available(x,z){
    return groundHeight(x,z)!==null&&!walls.some(([a,b,c,d])=>x>a-.3&&x<c+.3&&z>b-.3&&z<d+.3)
  }
  function split(site){
    if(site.split)return
    for(const mesh of site.meshes){
      if(mesh.isInstancedMesh){
        const m=new T.Matrix4()
        for(let i=0;i<mesh.count;i++){
          mesh.getMatrixAt(i,m)
          sliceMesh(mesh,m.premultiply(mesh.matrixWorld),site)
        }
      }else sliceMesh(mesh,mesh.matrixWorld,site)
    }
    for(const part of site.parts)root.add(part.group)
    site.split=true
  }
  function sync(){
    for(const site of sites){
      const damaged=site.parts.some(p=>broken.has(p.id))
      if(damaged)split(site)
      for(const obj of site.groups)obj.visible=!damaged
      for(const p of site.parts)p.group.visible=damaged&&!broken.has(p.id)
    }
    rebuild()
  }
  function reset(ids=[]){
    broken.clear()
    // Preserve legacy progress by assigning the three former annex slots to their successors.
    const legacy={northWing3:'store',southWing0:'hospital',southWing1:'staff'}
    for(const id of ids){
      const [key,n]=id.split('-')
      const current=Object.hasOwn(legacy,key)?legacy[key]+'-'+n:id
      if(byId.has(current))broken.add(current)
    }
    for(const p of parts)p.group.scale.y=1
    sync()
  }
  function hit(part){
    if(!part||broken.has(part.id))return false
    broken.add(part.id);sync()
    return true
  }
  const lookup=new Map()
  for(const site of sites)for(const mesh of site.meshes)lookup.set(mesh,site)
  const meshes=[...lookup.keys()]
  function pick(ray){
    for(const {object,point} of ray.intersectObjects(meshes,false)){
      const site=lookup.get(object),part=site.parts[site.index(point.x)]
      if(point.y>.15&&!broken.has(part.id))return part
    }
  }
  function viewpoint(p){
    // A line to mid-height can pass straight through a gate or an arcade.
    for(const gap of [14,6,3])for(const side of [1,-1])for(const dx of [0,-3,3]){
      const x=p.x+dx,z=p.z+(p.depth/2+gap)*side
      if(!available(x,z))continue
      const eye=new T.Vector3(x,groundHeight(x,z)+1.68,z)
      for(const height of [.48,.95,.22]){
        const dir=new T.Vector3(p.x,p.h*height,p.z).sub(eye).normalize()
        beam.set(eye,dir)
        if(pick(beam)===p)return {x,z,yaw:Math.atan2(dir.x,-dir.z),pitch:Math.asin(dir.y)}
      }
    }
  }
  function dispose(){
    for(const site of sites)for(const obj of site.groups)obj.visible=true
    for(const p of parts)p.group.traverse(o=>o.geometry?.dispose())
    root.removeFromParent()
  }
  return {root,parts,sites,byId,broken,available,reset,hit,pick,viewpoint,dispose}
}
