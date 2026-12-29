import * as T from 'three'
import {drawn,seeded} from './model.js'

const {PI}=Math

// Shared details used on multiple shells. Coordinates here are local to each facade.
export function plinth(b,x,z,w,h,d,material){
  for(const s of [-1,1]){
    b.box(x,h/2,z+s*(d/2-.085),w,h,.17,material)
    b.box(x+s*(w/2-.085),h/2,z,.17,h,d-.34,material)
  }
}

export function glazing(b,x,y,z,w,h,index=0,large=false){
  const {m,box}=b
  const frame=large?.078:.055
  box(x,y,z,w,h,.08,m.panes[index%4])
  for(const d of [-1,1]){
    box(x+d*(w-frame)/2,y,z+.067,frame,h,.146,m.trim)
    box(x,y+d*(h-frame)/2,z+.053,w,frame,.094,m.trim)
    box(x+d*w*.166,y,z+.055,frame*.78,h,.065,m.steel)
  }
  box(x,y+h*.213,z+.065,w,.052,.077,m.trim)
  box(x,y-h*.5-.04,z+.092,w+.135,.098,.321,m.facade)
  box(x,y-h*.5-.098,z+.182,w+.097,.024,.086,m.granite)
  box(x,y+h*.5+.027,z+.078,w+.104,.079,.225,m.trim)
}

export function entry(b,x,z,w,title=''){
  const {m,group,box,sign,rod}=b
  group(x,0,z,0,()=>{
    box(0,1.26,-.1,w+.07,2.52,.2,m.glass)
    box(0,2.98,-.1,w+.07,.92,.2,m.window)
    for(let i=0;i<=6;i++)box((i-3)*w/6,1.72,.04,.071,3.44,.095,m.steel)
    for(const y of [.14,2.52,3.41])box(0,y,.06,w,.105,.11,m.steel)
    for(let i=0;i<3;i++)for(const d of [-1,1]){
      const X=(i-1)*w/3+d*.118
      const pane=(i-1)*w/3+d*w/12
      box(pane,1.112,.008,w/6-.078,.075,.009,m.red)
      box(pane,1.176,.008,w/6-.078,.017,.009,m.trim)
      sign('推',X,1.64,.012,.101,.114,'#fff','#963833')
      box(pane,2.391,.043,.261,.056,.069,m.steel)
      rod([pane,2.402,.084],[pane+d*.132,2.496,.11],.012,m.steel)
      rod([X,.84,.154],[X,1.53,.154],.023,m.steel)
      for(const y of [.9,1.46])rod([X,y,.159],[X,y,.068],.018,m.steel)
    }
    if(title){
      box(0,3.94,.85,w+2,1.08,2.5,m.facade)
      box(0,4.5,.87,w+2.24,.105,2.64,m.steel)
      box(0,3.452,2.114,w+2.02,.065,.069,m.granite)
      box(0,3.371,.919,w+1.82,.065,2.168,m.trim)
      for(let i=-1;i<=1;i++){
        box(i*w*.319,3.327,1.078,.68,.034,.261,m.steel)
        box(i*w*.319,3.303,1.078,.6,.02,.19,m.light)
      }
      for(const d of [-1,1]){
        box(d*(w/2+.125),1.685,.033,.194,3.37,.263,m.granite)
        box(d*(w/2+.125),1.942,.18,.073,2.471,.041,m.trim)
      }
      sign(title,0,3.93,2.112,w,.99,'#a41a16','','STKaiti')
      for(const d of [-1,1])cylinderPost(b,d*(w/2+.48),1.54,3.43)
    }
  })
}
function cylinderPost({cylinder,m},x,z,h){
  cylinder(x,h/2,z,.208,h,m.facade)
  cylinder(x,.26,z,.236,.52,m.granite)
  cylinder(x,.552,z,.251,.068,m.trim,.226)
  cylinder(x,3.244,z,.222,.144,m.facade,.29)
  cylinder(x,3.321,z,.309,.049,m.steel)
}

export function calligraphy(b,letter,x,y,z,w,h,frame=false){
  const {box,rod,m}=b
  if(frame){
    for(const d of [-1,1]){
      box(x+d*w*.39,y-h*.2,z-.18,.042,h*1.21,.047,m.steel)
      box(x,y+d*h*.4,z-.18,w*.8,.045,.048,m.steel)
      rod([x+d*w*.39,y+h*.32,z-.19],[x+d*w*.38,y-h*.8,z-1.03],.026,m.steel)
    }
  }
  const glyph=b.part('Glyph'+letter.codePointAt(0),x,y,z-(frame?.164:.118))
  glyph.scale.set(w*.84,h*.816,frame?1.4:1)
}

// Keep curtains on a repeating glass strip, aligned with the aluminium casements.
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
        // Shallow reveals and panel reflections line up with the instanced sash kit.
        const reveal=c.createLinearGradient(0,0,256,0)
        reveal.addColorStop(0,'#0818239e');reveal.addColorStop(.11,'#08182300')
        reveal.addColorStop(.89,'#08182300');reveal.addColorStop(1,'#0818236e')
        c.fillStyle=reveal;c.fillRect(0,0,256,h)
        c.fillStyle=i%2?'#bae8ff27':'#c5e2f21e'
        c.beginPath();c.moveTo(112,0);c.lineTo(244,0);c.lineTo(95,h);c.lineTo(0,h);c.lineTo(0,247);c.fill()
        c.fillStyle='#0a21315c'
        for(const x of [7,90,175])c.fillRect(x,0,5,h)
        c.fillRect(0,76,256,9)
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
    const pitch=width/count
    for(let i=0;i<count;i++)
      b.part('Sash',x+(i+.5-count/2)*pitch,y,z).scale.set(pitch/3.4,height/2.1,1)
    return plane
  }
}

export function bench(b,x,z,yaw=0,y=0){
  b.part('Bench',x,y,z,yaw)
  b.group(x,y,z,yaw,()=>b.shade(0,0,3.1,1.54,.028))
}

export function planter(b,x,z,bloom=false,y=.018,size=1){
  const angle=7.153*x+3.143*z
  b.group(x,y,z,angle,()=>{
    b.part('Pot',0,0,0)
    b.part('Foliage',0,.362,0).scale.y=1.08+.16*Math.sin(angle)
    if(bloom)b.part('Flowers',0,.362,0,angle*.76).scale.y=.99+.12*Math.cos(angle)
    b.shade(0,0,1.18,1.18,.004)
  }).scale.setScalar(size)
}

export function lamp(b,env,x,z,formal=false){
  b.part(formal?'GlobeCluster':'TwinLamp',x,0,z)
  b.shade(x,z,1.32,1.32,.024)
  const base=formal?.6:.454
  env.block(x,z,base,base)
  env.lamps.push([x,formal?8.814:5.604,z])
}
