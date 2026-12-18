import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {seeded,vec,drawn} from './model.js'

const {sin,cos,PI}=Math
const up=vec(0,1,0)
function branch(list,a,b,r,s,n){
  const geom=new T.CylinderGeometry(s,r,a.distanceTo(b),n,1,true)
  const middle=a.clone().lerp(b,.5)
  geom.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,b.clone().sub(a).normalize()))
  geom.translate(middle.x,middle.y,middle.z)
  const uv=geom.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*r*42,uv.getY(i)*a.distanceTo(b)*8)
  list.push(geom)
}

// Each cultivar is assembled only once. Its branches and cards can then be
// drawn together for a whole stand without creating an object per leaflet.
function treeShape(seed,narrow,far,bush){
  const pos=[],uv=[],norm=[],tints=[],index=[]
  const rnd=seeded(seed),bark=[]
  const push=(point,size,angle,lum)=>{
    const right=vec(cos(angle),.33*rnd()-.165,sin(angle)).normalize()
    const normal=vec(-right.z,(rnd()-.42)*2.733,right.x).normalize()
    const top=vec().crossVectors(normal,right)
    const twist=(rnd()-.5)*3.51
    top.applyAxisAngle(normal,twist);right.applyAxisAngle(normal,twist)
    const j=pos.length/3
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
      const a=point.clone().addScaledVector(right,(u-.5)*size).addScaledVector(top,(v-.5)*size)
      const t=lum*(v*.117+.874+rnd()*.053)
      pos.push(a.x,a.y,a.z);uv.push(u,v)
      norm.push(normal.x,normal.y,normal.z)
      tints.push(t,t*(.956+rnd()*.083),t*.89)
    }
    index.push(j,j+1,j+2,j,j+2,j+3)
  }
  if(bush){
    for(let k=0;k<116;k++){
      const a=rnd()*PI*2,b=rnd()*2.279-.58
      const r=.42+.116*rnd()
      push(vec(cos(a)*r*cos(b),.293+r*.867*sin(b),sin(a)*r*cos(b)),.31+rnd()*.22,a,1.02+.62*rnd())
    }
  }else{
    const bottom=vec(0,0,0),base=vec(rnd()*.036-.018,.297,rnd()*.036-.018)
    const head=base.clone().add(vec(.017,narrow?.606:.511,.014))
    branch(bark,bottom,base,.025,.016,far?5:10)
    branch(bark,base,head,.017,.004,far?5:8)
    const limbs=far?10:14
    for(let k=0;k<limbs;k++){
      const frac=k/(limbs-1),angle=k*2.399+rnd()*.443
      const r=(narrow?.095:.252)*(.82+rnd()*.412)*(1-frac*(narrow?.612:.772))
      const a=base.clone().lerp(head,frac)
      const tip=a.clone().add(vec(cos(angle)*r,.086+rnd()*.165,sin(angle)*r))
      const mid=a.clone().lerp(tip,.51)
      mid.y-=.028+rnd()*.018
      const rad=.0085-.005*frac
      if(!far||k%2===0){
        branch(bark,a,mid,rad,.58*rad,far?4:6)
        branch(bark,mid,tip,.59*rad,.0019,far?4:5)
      }
      for(let l=0;l<(far?2:5);l++){
        const t=angle+rnd()*3.85-1.93
        const start=mid.clone().lerp(tip,rnd())
        const mag=(narrow?.072:.127)*(.469+rnd()*.791)
        const end=start.clone().add(vec(cos(t)*mag,(rnd()-.29)*.183,sin(t)*mag))
        if(!far)branch(bark,start,end,.00317,.00086,4)
        for(let leaf=0;leaf<(far?5:13);leaf++){
          const v=rnd()*6.28,dist=rnd()*(narrow?.068:.115)
          const p=end.clone().add(vec(dist*cos(v),(rnd()-.498)*.184,dist*sin(v)))
          const width=(far?.259:.153)*(narrow?.75:1)*(.756+rnd()*.59)
          push(p,width,v,.53+.672*p.y+.42*rnd())
        }
      }
    }
  }
  const cards=new T.BufferGeometry()
  cards.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  cards.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
  cards.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  cards.setAttribute('color',new T.Float32BufferAttribute(tints,3));cards.setIndex(index)
  let crown=null
  if(!bush){
    // A lobed, shaded canopy stays visible when individual blades are subpixel.
    crown=new T.SphereGeometry(1,far?10:14,far?8:12)
    const {position:p}=crown.attributes,colors=[]
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
      const noise=1+.118*cos(x*12+y*4-z*8)+.128*sin(x*7-z*3+y*17+seed)
      const size=(narrow?.173:.307)*(far?1:.793)*noise*(1-y*.244)
      p.setXYZ(i,x*size,(narrow?.744:.696)+y*(narrow?.348:.296)*noise,z*size)
      const light=.788+.222*y+.11*rnd()
      colors.push(light*.96,light,light*.917)
    }
    crown.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    crown.computeVertexNormals()
  }
  return {leaves:cards,crown,trunk:bark.length?mergeGeometries(bark):null}
}

export function landscape(b,env,compact){
  const {root,m,shade}=b
  const rnd=seeded(12549),obj=new T.Object3D()
  const color=new T.Color()
  const material=(map,tint)=>new T.MeshLambertMaterial({
    map,side:T.DoubleSide,alphaTest:.425,alphaToCoverage:!compact,color:tint,
    vertexColors:true,emissive:0x131b0e,emissiveIntensity:.53
  })
  const leaf=material(m.leaf,0xd4e4b9),yellow=material(m.twig,0xf5d39d)
  const distant=leaf.clone()
  distant.alphaTest=.232
  const crown=drawn(512,512,c=>{
    c.fillStyle='#4d662c';c.fillRect(0,0,512,512)
    for(let i=0;i<430;i++){
      const size=33+rnd()*146
      c.globalAlpha=.51+rnd()*.471
      c.drawImage(m.leaf.image,rnd()*660-142,rnd()*660-142,size,size)
    }
  })
  const core=new T.MeshLambertMaterial({map:crown,color:0xc6d39c,vertexColors:true})
  const golden=new T.MeshLambertMaterial({color:0xbb8a34,vertexColors:true})
  const batches=[]
  function make(shape,n,foliage){
    const mesh=(geometry,material)=>{
      const item=new T.InstancedMesh(geometry,material,n)
      item.castShadow=true;item.receiveShadow=true
      item.frustumCulled=false
      root.add(item)
      return item
    }
    const leaves=mesh(shape.leaves,foliage)
    const trunk=shape.trunk?mesh(shape.trunk,m.bark):null
    const interior=shape.crown?mesh(shape.crown,foliage===yellow?golden:core):null
    return {leaves,trunk,interior}
  }
  function prepare(items,kind,far=false){
    const bush=kind===4
    const shape=treeShape(2938+kind*1119,kind===2,far,bush)
    const group=make(shape,items.length,kind===3?yellow:far?distant:leaf)
    return group
  }
  const kinds=[[],[],[],[],[]]
  for(const [x,z,h,narrow] of env.trees){
    const kind=narrow?2:rnd()<.068?3:rnd()<.5?0:1
    const tint=rnd()
    color.setRGB(.716+.34*tint,.83+.178*rnd(),.62+.256*rnd())
    obj.position.set(x,0,z);obj.rotation.y=rnd()*2*PI
    obj.scale.set(h*(.877+rnd()*.26),h,h*(.88+rnd()*.274));obj.updateMatrix()
    kinds[kind].push({x,z,matrix:obj.matrix.clone(),tint:color.clone()})
    if(Math.abs(x)<215&&Math.abs(z)<275)shade(x,z,h*.828,h*.661,.036)
  }
  for(const [x,z,size,tone] of env.hedges){
    obj.position.set(x,.268,z);obj.rotation.y=rnd()*PI
    obj.scale.set(size,size*(.661+rnd()*.211),size)
    obj.updateMatrix()
    color.setHex(tone||0xd9e9a0)
    kinds[4].push({x,z,matrix:obj.matrix.clone(),tint:color.clone().multiplyScalar(.851+rnd()*.3)})
    shade(x,z,1.947*size,1.519*size,.054)
  }
  for(const [kind,items] of kinds.entries()){
    if(!items.length)continue
    const full=prepare(items,kind)
    const far=kind===4?null:prepare(items,kind,true)
    batches.push({items,full,far})
  }
  let lastX=Infinity,lastZ=Infinity,air=false
  function update(x,z,aerial=false){
    if(Math.hypot(x-lastX,z-lastZ)<13&&air===aerial)return
    lastX=x;lastZ=z;air=aerial
    const lod=compact?38:76
    // Distant glass already carries the same frame pattern in the facade texture.
    for(const {batch,frames} of m.sashes){
      let count=0
      if(!air)for(const frame of frames){
        const e=frame.elements
        if((e[12]-x)**2+(e[14]-z)**2<lod*lod)batch.setMatrixAt(count++,frame)
      }
      batch.visible=count>0
      batch.count=count
      batch.instanceMatrix.needsUpdate=true
    }
    for(const {items,full,far} of batches){
      let fine=0,distant=0
      for(const tree of items){
        const dx=tree.x-x,dz=tree.z-z
        const coarse=far&&(air||dx*dx+dz*dz>lod*lod)
        const group=coarse?far:full,i=coarse?distant++:fine++
        group.leaves.setMatrixAt(i,tree.matrix)
        group.leaves.setColorAt(i,tree.tint)
        group.trunk?.setMatrixAt(i,tree.matrix)
        group.interior?.setMatrixAt(i,tree.matrix)
        group.interior?.setColorAt(i,tree.tint)
      }
      for(const group of [full,far])if(group){
        for(const mesh of [group.leaves,group.trunk,group.interior])if(mesh){
          mesh.count=group===full?fine:distant
          mesh.instanceMatrix.needsUpdate=true
          if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
        }
      }
    }
  }
  update(0,220)
  return update
}
