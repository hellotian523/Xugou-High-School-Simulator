import * as T from 'three'
import {drawn,seeded} from './model.js'

const {PI}=Math

// Shared details used on multiple shells. Coordinates here are local to each facade.
export function glazing(b,x,y,z,w,h,index=0,large=false){
  const {m,box}=b
  const frame=large?.078:.055
  box(x,y,z,w,h,.08,m.panes[index%4])
  for(const d of [-1,1]){
    box(x+d*(w-frame)/2,y,z+.048,frame,h,.085,m.trim)
    box(x,y+d*(h-frame)/2,z+.053,w,frame,.094,m.trim)
    box(x+d*w*.166,y,z+.055,frame*.78,h,.065,m.steel)
  }
  box(x,y+h*.213,z+.065,w,.052,.077,m.trim)
  box(x,y-h*.5-.04,z+.068,w+.135,.098,.26,m.facade)
}

export function entry(b,x,z,w,title=''){
  const {m,group,box,sign,rod}=b
  group(x,0,z,0,()=>{
    box(0,1.8,-.1,w+.2,3.6,.2,m.wallGlass)
    for(let i=0;i<=6;i++)box((i-3)*w/6,1.72,.04,.071,3.44,.095,m.steel)
    for(const y of [.14,2.52,3.41])box(0,y,.06,w,.105,.11,m.steel)
    for(let i=0;i<3;i++)for(const d of [-1,1]){
      const X=(i-1)*w/3+d*.118
      rod([X,.84,.154],[X,1.53,.154],.023,m.steel)
      for(const y of [.9,1.46])rod([X,y,.159],[X,y,.068],.018,m.steel)
    }
    if(title){
      box(0,3.94,.85,w+2,1.08,2.5,m.facade)
      box(0,4.5,.87,w+2.24,.105,2.64,m.steel)
      sign(title,0,3.93,2.112,w,.99,'#a41a16','','STKaiti')
      for(const d of [-1,1])cylinderPost(b,d*(w/2+.48),1.54,3.43)
    }
  })
}
function cylinderPost({cylinder,m},x,z,h){
  cylinder(x,h/2,z,.208,h,m.facade)
  cylinder(x,.26,z,.236,.52,m.granite)
}

export function calligraphy(b,letter,x,y,z,w,h,frame=false){
  const {sign,box,rod,m}=b
  if(frame){
    for(const d of [-1,1]){
      box(x+d*w*.39,y-h*.2,z-.18,.042,h*1.21,.047,m.steel)
      box(x,y+d*h*.4,z-.18,w*.8,.045,.048,m.steel)
      rod([x+d*w*.39,y+h*.32,z-.19],[x+d*w*.38,y-h*.8,z-1.03],.026,m.steel)
    }
  }
  sign(letter,x-.017,y-.025,z-.037,w,h,'#8c1313','','STXingkai')
  const face=sign(letter,x,y,z,w,h,'#bb1621','','STXingkai')
  face.castShadow=true
}

// Periodic window modules for blocks across the campus. Mullions, curtains and
// recesses are baked into the albedo. Sills and columns project from the wall.
export function facadeKit(m){
  const rng=seeded(981),cache=new Map()
  function ribbon(style){
    const texture=drawn(1536,320,(c,w,h)=>{
      const tint=style===1?'#ecece6':style===2?'#bcc9cc':'#e1e2dc'
      for(let i=0;i<6;i++){
        c.save();c.translate(i*256,0)
        const g=c.createLinearGradient(0,0,0,h)
        g.addColorStop(0,'#152331');g.addColorStop(.43,'#384951');g.addColorStop(.71,'#526473')
        g.addColorStop(1,'#8495a0')
        c.fillStyle=g;c.fillRect(0,0,256,h)
        c.fillStyle=i%3===0?'#dce0db28':'#14273345';c.fillRect(0,0,256,h)
        c.fillStyle='#10202a';c.fillRect(0,105,256,12)
        c.fillStyle='#ffe7c764';c.fillRect(38,114,56,5);c.fillRect(141,114,58,5)
        for(let j=0;j<3;j++){
          const fold=rng()*.77
          if(fold<.2)continue
          for(let k=0;k<82*(fold+.08);k++){
            const x=j*85+(j%2?k:83-k)
            const v=134+Math.sin(k*.52)*13+Math.sin(k*1.9)*5+24*fold
            c.fillStyle='rgb('+v+','+(v+7)+','+(v+10)+')'
            c.fillRect(x,71,1.1,240)
          }
        }
        c.lineWidth=6;c.strokeStyle=tint;c.strokeRect(3,3,250,h-6)
        c.fillStyle=tint
        for(const x of [84,169])c.fillRect(x,0,5,h)
        c.fillRect(0,70,256,6)
        if(style===1)c.fillRect(0,233,256,5)
        if(style===2){c.fillStyle='#536065';c.fillRect(0,267,256,5);c.fillRect(0,313,256,6)}
        const shadow=c.createLinearGradient(0,0,0,62)
        shadow.addColorStop(0,'#19191190');shadow.addColorStop(1,'#18131100')
        c.fillStyle=shadow;c.fillRect(0,0,256,62)
        c.restore()
      }
    })
    texture.wrapS=T.RepeatWrapping
    const material=new T.MeshStandardMaterial({map:texture,color:0xbfcbd2,metalness:.23,roughness:.24,emissiveMap:texture})
    material.userData.brightness=style===2?.88:.39
    m.panes.push(material)
    return material
  }
  return (b,x,y,z,width,height,count,variant=0)=>{
    const key=variant%3
    if(!cache.has(key))cache.set(key,ribbon(key))
    const plane=b.plane(x,y,z,width,height,cache.get(key))
    const uv=plane.geometry.attributes.uv
    const offset=Math.floor(rng()*6)/6
    for(let i=0;i<uv.count;i++)uv.setX(i,offset+uv.getX(i)*count/6)
    return plane
  }
}

export function bench(b,x,z,yaw=0,y=0){
  const {box,m,group,shade}=b
  group(x,y,z,yaw,()=>{
    for(let i=0;i<5;i++)box(0,.466,.11*i-.22,2.02,.062,.095,m.wood,.012)
    for(let i=0;i<3;i++)box(0,.642+.128*i,-.24-i*.02,2.02,.105,.047,m.wood,.011)
    for(const d of [-1,1]){
      box(d*.795,.22,.01,.075,.44,.47,m.black)
      box(d*.795,.66,-.237,.049,.59,.045,m.black).rotation.x=-.14
    }
    shade(0,0,3.1,1.54,.028)
  })
}

export function lamp(b,env,x,z,formal=false){
  const {m,cylinder,rod,ball}=b
  const h=formal?8.33:5.12
  const finish=formal?m.gold:m.steel
  cylinder(x,h/2,z,formal?.139:.092,h,formal?m.trim:m.steel,formal?.1:.058,12)
  cylinder(x,.43,z,formal?.265:.16,.86,m.granite,formal?.21:.124,12)
  cylinder(x,h-.4,z,.152,.44,finish,.155,12)
  const n=formal?6:2
  for(let i=0;i<n;i++){
    const a=i*2*PI/n,dx=Math.cos(a)*(formal?.91:.77),dz=Math.sin(a)*(formal?.91:.77)
    const X=x+dx,Z=z+dz
    rod([x,h-.45,z],[x+dx*.73,h+.24,z+dz*.73],.044,finish)
    rod([x+dx*.73,h+.24,z+dz*.73],[X,h+.27,Z],.04,finish)
    cylinder(X,h+.23,Z,.12,.14,finish,.154,12)
    ball(X,h+.485,Z,formal?.25:.187,m.light,12).scale.y=formal?1.4:.87
  }
  if(formal)ball(x,h+.25,z,.26,m.light)
  env.lamps.push([x,h+.48,z])
}
