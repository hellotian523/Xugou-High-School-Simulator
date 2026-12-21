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
function treeShape(kind,far){
  const seed=2938+kind*1119,narrow=kind===2,bush=kind===4
  const pos=[],uv=[],norm=[],tints=[],index=[]
  // Keep leaf sampling independent so both detail levels grow on the same branches.
  const skeleton=seeded(seed+731),rnd=seeded(seed),bark=[]
  const push=(point,size,angle,lum)=>{
    const right=vec(cos(angle),.33*rnd()-.165,sin(angle)).normalize()
    const normal=vec(-right.z,(rnd()-.42)*2.733,right.x).normalize()
    const top=vec().crossVectors(normal,right)
    const twist=(rnd()-.5)*3.51
    top.applyAxisAngle(normal,twist);right.applyAxisAngle(normal,twist)
    const j=pos.length/3
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
      const a=point.clone().addScaledVector(right,(u-.5)*size).addScaledVector(top,(v-.5)*size)
      const t=lum*(v*.22+.805+rnd()*.066)
      pos.push(a.x,a.y,a.z);uv.push(u,v)
      norm.push(normal.x,normal.y,normal.z)
      tints.push(t*(.93+point.y*.24),t*(.956+rnd()*.083),t*.89)
    }
    index.push(j,j+1,j+2,j,j+2,j+3)
  }
  if(bush){
    for(let k=0;k<116;k++){
      const a=rnd()*PI*2,b=rnd()*2.279-.58
      const r=.42+.105*rnd()+.045*sin(a*5)
      push(vec(cos(a)*r*cos(b),.293+r*.867*sin(b),sin(a)*r*cos(b)),.31+rnd()*.22,a,1.22+.53*sin(b)+.41*rnd())
    }
  }else{
    const bottom=vec(0,0,0),base=vec(skeleton()*.032-.016,narrow?.235:.292,skeleton()*.032-.016)
    const head=base.clone().add(vec(.017,narrow?.654:kind===1?.47:.53,.014))
    if(far)branch(bark,bottom,base,.024,.015,5)
    else{
      const collar=base.clone().multiplyScalar(.136)
      branch(bark,bottom,collar,.031,.021,12)
      branch(bark,collar,base,.021,.015,12)
      for(let i=0;i<5;i++){
        const a=seed+i*1.257,r=.044+.009*cos(i*7.9)
        branch(bark,collar,vec(r*cos(a),-.006,r*sin(a)),.016,.006,6)
      }
    }
    branch(bark,base,head,.016,.003,far?5:9)
    const limbs=14,spread=[.246,.292,.105,.227][kind]
    for(let k=0;k<limbs;k++){
      const frac=k/(limbs-1),angle=k*2.399+skeleton()*.443
      const r=spread*(.82+skeleton()*.36)*(1-frac*(narrow?.59:.78))
      const a=base.clone().lerp(head,frac)
      const rise=(narrow?.157:.107)+skeleton()*.115*(1-frac)
      const tip=a.clone().add(vec(cos(angle)*r,rise,sin(angle)*r))
      const mid=a.clone().lerp(tip,.49)
      mid.y-=.015+skeleton()*.026
      mid.x+=.019*sin(angle);mid.z-=.019*cos(angle)
      const rad=.0095-.006*frac
      if(far){
        if(k<8)branch(bark,a,tip,rad,.0018,4)
      }else{
        branch(bark,a,mid,rad,.64*rad,7)
        branch(bark,mid,tip,.65*rad,.0019,5)
      }
      for(let l=0;l<4;l++){
        const t=angle+(l%2?1:-1)*(.53+skeleton()*1.42)
        const start=mid.clone().lerp(tip,l<2?.91:.25)
        const mag=(narrow?.069:.138)*(.56+skeleton()*.61)*(1-frac*.47)
        const end=start.clone().add(vec(cos(t)*mag,(skeleton()-.26)*.143,sin(t)*mag))
        if(far&&l>=2)continue
        if(!far)branch(bark,start,end,.00357,.00086,4)
        for(let leaf=0;leaf<(far?4:14);leaf++){
          const v=rnd()*6.28,dist=Math.sqrt(rnd())*(narrow?.077:.125)
          const p=end.clone().lerp(start,rnd()*.63).add(vec(dist*cos(v),(rnd()-.498)*.19,dist*sin(v)))
          const width=(far?.246:.145)*(narrow?.78:1)*(.756+rnd()*.59)
          push(p,width,v,.66+.72*p.y+.45*rnd())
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
    crown=new T.SphereGeometry(1,far?10:14,far?7:11)
    const {position:p}=crown.attributes,colors=[]
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
      const noise=1+.13*cos(x*12+y*4-z*8)+.148*sin(x*7-z*3+y*17+seed)
      const size=(narrow?.118:kind===1?.247:.218)*(far?1:.86)*noise*(1-y*.31)
      p.setXYZ(i,x*size,narrow?.723+y*.305*noise:.68+y*(kind===1?.205:.235)*noise,z*size)
      const light=.88+.27*y+.14*rnd()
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
    vertexColors:true,emissive:0x30421b,emissiveIntensity:.6
  })
  const leaf=material(m.leaf,0xe3edbc),yellow=material(m.twig,0xffdb93)
  yellow.emissive.setHex(0x613509)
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
  const core=new T.MeshLambertMaterial({map:crown,color:0xd0ddae,vertexColors:true,emissive:0x17230c})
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
    return make(treeShape(kind,far),items.length,kind===3?yellow:far?distant:leaf)
  }
  const kinds=[[],[],[],[],[]]
  for(const [x,z,h,narrow] of env.trees){
    const kind=narrow?2:rnd()<.068?3:rnd()<.5?0:1
    const tint=rnd()
    color.setRGB((kind===1?.91:.72)+.37*tint,.82+.23*rnd(),(kind===2?.87:.62)+.23*rnd())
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
