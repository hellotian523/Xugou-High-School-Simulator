import * as T from 'three'
import {drawn,seeded} from './model.js'
import {sections} from './sections.js'
import {rooms} from './campus.js'

const tau=Math.PI*2
export const palettes=[
  ['晚霞',0xffac42,0xff5722,0xfff5bf],
  ['极光',0x4affeb,0x078ab8,0xe0fff6],
  ['星云',0xd4a0ff,0xa251ef,0xffdae7]
]

export function playground(outdoors,env,camera,renderer,compact){
  const world=sections(env),{root,parts,broken}=world
  outdoors.add(root)
  const ray=new T.Raycaster(),stamp=new T.Object3D(),color=new T.Color()
  const owned=new Set()
  function mesh(geometry,material,count){
    owned.add(geometry);owned.add(material)
    const obj=count?new T.InstancedMesh(geometry,material,count):new T.Mesh(geometry,material)
    if(count){
      obj.count=0;obj.frustumCulled=false
      owned.add(obj)
    }
    root.add(obj)
    return obj
  }
  function put(batch,x,y,z,w,h,d,tint,rx=0,ry=0,rz=0){
    stamp.position.set(x,y,z);stamp.rotation.set(rx,ry,rz)
    stamp.scale.set(w,h,d);stamp.updateMatrix()
    batch.setMatrixAt(batch.count,stamp.matrix)
    batch.setColorAt(batch.count++,color.setHex(tint))
  }
  function flush(batch){
    batch.instanceMatrix.needsUpdate=true
    if(batch.instanceColor)batch.instanceColor.needsUpdate=true
  }
  const cube=new T.BoxGeometry()
  const ceramic=new T.MeshStandardMaterial({roughness:.84})
  const ruins=mesh(cube,ceramic,parts.length*48)
  ruins.receiveShadow=true
  const [cx,,cz]=rooms.pool.site
  const pool=mesh(cube,new T.MeshStandardMaterial({color:0x4a9dba,roughness:.31}))
  pool.position.set(cx-6,-.03,cz);pool.scale.set(52.3,.07,22.3)
  const stone=[0xc39371,0xcdbba5,0x8f837a,0x756459,0x5c6465,0xada39a]
  function debris(){
    ruins.count=0
    for(const p of parts){
      const {x,z,hi,lo,h,depth,site,i}=p
      if(!broken.has(p.id)){
        for(const side of [-1,1]){
          if(!broken.has(site.parts[i+side]?.id))continue
          const edge=(side<0?lo:hi)-side*.075,top=Math.min(24,h)*.94
          if(site.key==='entrance')continue
          put(ruins,edge,top/2,z,.15,top,depth*.92,0x5c514c)
          for(let y=.24;y<top;y+=3.68){
            put(ruins,edge,y,z,.34,.26,depth*.96,0xaca298)
            for(const d of [-.34,0,.34])put(ruins,edge,y+1.69,z+depth*d,.2,3.2,.28,0x776d62)
          }
        }
        continue
      }
      const rand=seeded(128+(i+1)*53+Math.round(z*19)),w=hi-lo
      put(ruins,x,.038,z,w*.975,.08,depth*.97,0x645e59)
      for(let j=0;j<34;j++){
        const size=.21+rand()**2*1.39
        put(ruins,x+(rand()-.5)*(w-1),.06+size*.07,z+(rand()-.5)*depth,
          size*(1+rand()),size*.36,size*.71,stone[j%stone.length],rand()*.43,rand()*tau,rand()*.35)
      }
    }
    flush(ruins)
    renderer.shadowMap.needsUpdate=true
  }
  const max=compact?3:6,n=compact?28:54
  const bits=mesh(cube,ceramic,max*n)
  const sparks=mesh(cube,new T.MeshBasicMaterial({toneMapped:false}),max*n)
  const fire=mesh(new T.IcosahedronGeometry(1,1),new T.MeshLambertMaterial({
    flatShading:true,emissive:0x281c12,toneMapped:false}),max*14)
  const puffs=mesh(new T.DodecahedronGeometry(1),new T.MeshLambertMaterial({flatShading:true}),max*14)
  const flash=drawn(96,96,c=>{
    const g=c.createRadialGradient(48,48,1,48,48,48)
    g.addColorStop(0,'#fff');g.addColorStop(.3,'#fff9');g.addColorStop(1,'#fff0')
    c.fillStyle=g;c.fillRect(0,0,96,96)
  })
  owned.add(flash)
  const waves=Array.from({length:max},()=>{
    const ring=mesh(new T.RingGeometry(.952,1,64),new T.MeshBasicMaterial({
      transparent:true,side:T.DoubleSide,depthWrite:false,toneMapped:false}))
    ring.rotation.x=-Math.PI/2
    const light=new T.SpriteMaterial({map:flash,blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false})
    owned.add(light)
    const glow=new T.Sprite(light)
    root.add(glow)
    ring.visible=glow.visible=false
    return {ring,glow}
  })
  const particles=Array.from({length:n},(_,j)=>{
    const r=seeded(683+j*21921),a=tau*j/n
    return {u:Math.cos(a),v:Math.sin(a),speed:4+r()*17,lift:r()*15+4,size:.18+r()**2*1.19}
  })
  const active=[]
  function finish({p}){
    p.group.visible=false;p.group.scale.y=1
    renderer.shadowMap.needsUpdate=true
  }
  function destroy(p,clock,palette,still){
    if(!world.hit(p))return false
    debris()
    if(!still){
      if(active.length===max)finish(active.shift())
      active.push({p,start:clock,theme:palettes[palette]})
    }
    return true
  }
  function tick(clock){
    if(!active.length&&!bits.count&&!puffs.count&&!sparks.count&&!fire.count)return
    bits.count=sparks.count=puffs.count=fire.count=0
    waves.forEach(({glow,ring})=>glow.visible=ring.visible=false)
    for(let i=active.length-1;i>=0;i--){
      const item=active[i],{p,start,theme:[,hot,accent,light]}=item
      const t=Math.max(0,(clock-start)/1000),{x,z,h,depth}=p
      if(t>=1.85){finish(item);active.splice(i,1);continue}
      const r=Math.min(1,t/.67)
      p.group.visible=r<1
      p.group.scale.y=Math.max(.001,1-r*r)
      const {ring,glow}=waves[i]
      const y=h*.74,scale=Math.min(1,.38+Math.hypot(camera.position.x-x,camera.position.z-z)/65)
      if(t<.74){
        ring.visible=glow.visible=true
        ring.material.color.setHex(hot);ring.material.opacity=.92*(1-t/.74)
        ring.position.set(x,.64,z);ring.scale.setScalar(2+34*Math.sqrt(t))
        glow.position.set(x,h+3+t*7,z)
        glow.material.color.setHex(t<.14?light:hot);glow.material.opacity=Math.max(0,1-t*1.48)
        glow.scale.setScalar(23+48*t)
      }
      for(let j=0;j<n;j++){
        const {u,v,speed,lift,size}=particles[j]
        const bx=x+u*speed*t,bz=z+v*(speed*t+depth*.22)
        const by=h*(.28+.18*(j%5))+lift*t-22*t*t
        if(by>0)put(bits,bx,by,bz,size,size*.54,size*.76,stone[j%6],u+t*7,v+t*5,t*lift)
        if(t<.81)put(sparks,x+u*(4+speed*t*2),y*(.59+(j%4)*.21)+t*lift*1.7,z+v*(4+speed*t*2),
          (1-t/.81)*4,.24,.24,j%2?hot:light,0,-Math.atan2(v,u),.44)
        if(j%4===0){
          const delay=(j%7)*.027,age=t-delay
          if(age<0)continue
          const high=j%8===0
          const rise=high?h*.96:h*.39
          if(age<.58){
            const r=scale*Math.sin(Math.PI*age/.58)**.64*(3.5+size*2.67)
            put(fire,x+u*(2+speed*age),rise+lift*age*.54,z+v*(depth*.26+speed*age),
              r,r*1.14,r,age<.13?light:age<.3&&j%3?hot:accent,u,v,age*4)
          }
          const puff=scale*Math.sin(Math.PI*age/(1.85-delay))*(2.7+size*2.6)
          const hue=age<.5?0x805343:high?0x786f69:0xaba099
          put(puffs,x+u*(2+speed*age*.55),rise*.64+age*(lift*.51+1),z+v*(depth*.32+speed*age*.36),
            puff,puff*.93,puff,hue,u+t,v,t*.6)
        }
      }
    }
    flush(bits);flush(sparks);flush(fire);flush(puffs)
  }
  function reset(ids){
    for(const item of active)finish(item)
    active.length=0
    bits.count=sparks.count=puffs.count=fire.count=0
    waves.forEach(({glow,ring})=>glow.visible=ring.visible=false)
    world.reset(ids);debris()
  }
  function pick(x,y){
    ray.setFromCamera(new T.Vector2(2*x/innerWidth-1,1-2*y/innerHeight),camera)
    return world.pick(ray)
  }
  function dispose(){
    world.dispose()
    for(const asset of owned)asset.dispose()
    renderer.shadowMap.needsUpdate=true
  }
  return {parts,sites:world.sites,broken,available:world.available,viewpoint:world.viewpoint,reset,pick,destroy,tick,dispose}
}
