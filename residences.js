import * as T from 'three'
import {drawn,workshop} from './model.js'
import {schoolFlights} from './classes.js'
import {livingInterior} from './rooms.js'
const {PI}=Math
const green=0x426563,red=0xb34132,rust=0xcf5736
const glazing=new T.MeshStandardMaterial({color:0xafd4e0,metalness:.23,roughness:.24,transparent:true,opacity:.19,depthWrite:false,side:T.DoubleSide})
// Shared cutout keeps the white grille see-through on both sides of every bay.
function grille(){
  const map=drawn(512,384,c=>{
    c.strokeStyle='#fff6e4';c.lineWidth=7
    c.beginPath()
    for(let i=0;i<=10;i++){const x=4+i*50.4;c.moveTo(x,0);c.lineTo(x,384)}
    for(const y of [5,23,379]){c.moveTo(0,y);c.lineTo(512,y)}
    for(const x of [180,332]){
      c.moveTo(x-147,201);c.lineTo(x,132);c.lineTo(x+147,201);c.lineTo(x,270);c.closePath()
    }
    c.stroke()
  })
  return new T.MeshStandardMaterial({map,side:T.DoubleSide,alphaTest:.26,alphaToCoverage:true})
}

// Both the distant facade and occupied interior use the same bay centres.
export function residence(b,env,room){
  const {site:[cx,base,cz],key,plan,levels,height,name}=room
  const cells=room.facadeCells??room.cells
  const {left,right,back,front,offset,id}=plan
  const {m,box,group,sign,plane}=b
  const w=right-left,d=front-back,h=levels*height,z=(front+back)/2
  const glasshouse=key==='eastWing3',industrial=key.startsWith('northWing')
  const garage=key==='eastWing2',storage=key==='eastWing1',shed=garage||storage
  const trim=id?red:industrial||shed?0x627575:glasshouse?green:0x965547
  const tint=id?m.sandstone:glasshouse?0x558276:shed?m.masonry:m.limestone
  const skirt=id?m.metalPanel.clone():null
  if(id){skirt.color.set(0x555861);m.dormGrid??=grille()}
  function bay(u,W,level,door=false){
    const wall=id&&!level?skirt:tint
    const pane=(level+Math.round(Math.abs(u)))%4
    const bottom=door?0:glasshouse?.36:shed?2.14:industrial?1.08:.84,top=door?2.65:height-.39
    const opening=door?2.34:Math.min(W-.45,id?2.06:glasshouse||industrial||shed?4.08:2.26)
    const frame=id||industrial||shed||glasshouse?m.trim:green
    const end=(W-opening)/2
    if(shed&&!door){
      const H=garage?3.34:bottom
      for(const s of [-1,1]){
        const x=u+s*opening/4
        box(x,H/2,.13,opening/2-.034,H,.12,0x515957)
        for(let i=.38;i<H;i+=.38)box(x,i,.197,opening/2-.044,.015,.023,0x333c3a)
        box(u+s*.113,1.232,.24,.049,.251,.076,m.steel)
      }
      if(garage){box(u,height/2,0,W,height,.182,wall);return}
    }
    box(u,(top+height)/2,0,W,height-top,.182,wall)
    if(bottom)box(u,bottom/2,0,W,bottom,.182,wall)
    for(const s of [-1,1]){
      box(u+s*(opening+end)/2,(top+bottom)/2,0,end,top-bottom,.182,wall)
      box(u+s*opening/2,(top+bottom)/2,.048,.067,top-bottom,.124,door?m.steel:frame)
    }
    if(door){
      box(u,top+.015,.046,opening,.083,.238,m.steel)
      for(const s of [-1,1]){
        const a=u+s*1.139
        if(id){
          plane(a,1.302,-.554,1.1,2.523,glazing,[0,PI/2,0])
          for(const y of [.097,1.129,2.395,2.568])box(a,y,-.554,.078,.084,1.115,m.steel)
          for(const z of [-1.097,0])box(a,1.293,z,.065,2.59,.064,m.steel)
          box(a-s*.095,1.231,-.957,.045,1.703,.045,m.steel)
          continue
        }
        box(a,1.182,-.557,.055,2.34,1.075,green)
        box(a-s*.008,1.43,-.56,.06,1.406,.934,m.window)
        box(a-s*.059,1.122,-.947,.056,.412,.043,m.steel)
      }
      return
    }
    plane(u,(top+bottom)/2,.021,opening,top-bottom,glazing)
    box(u,(top+bottom)/2,.071,.047,top-bottom,.067,frame)
    box(u,top-.503,.082,opening,.051,.062,frame)
    if(industrial||shed)for(const s of [-1,1])box(u+s*opening/4,(top+bottom)/2,.071,.05,top-bottom,.067,frame)
    if(id){
      plane(u,bottom+.762,.231,opening+.037,1.51,m.dormGrid).castShadow=true
      box(u,bottom+1.509,.167,opening+.03,.033,.166,m.trim)
      if(!level)box(u,.246,.103,W,.492,.048,m.granite)
    }
    box(u,bottom-.049,.086,opening+.197,.109,.388,m.masonry)
    box(u,bottom+.01,.091,opening+.237,.031,.386,m.trim)
    if(id&&pane<2)box(u+(pane?.791:-.791),1.816,-.113,.343,1.841,.037,pane?0x406f6c:0x4c8882)
  }
  group(cx,base,cz,0,()=>{
    for(const side of [-1,1]){
      const a=side>0?right:left
      box(a,h/2,z,.193,h,d,tint)
      if(id)box(a+side*.021,height/2,z,.196,height,d,skirt)
      if(glasshouse){
        const n=Math.ceil(d/2.42)
        for(let i=0;i<=n;i++)box(a+side*.115,h/2,back+i*d/n,.077,h,.074,m.trim)
        for(const y of [.51,2.781,h])box(a+side*.116,y,z,.079,.079,d,m.trim)
      }
      group(a+side*.109,0,z,side*PI/2,()=>{
        if(id){
          sign(id+' 号公寓',-2.74,1.91,.023,2.59,.823,'#a03427','#fff8e8')
          for(let j=1;j<levels;j++){
            const y=j*height+1.8
            box(0,y,.019,.956,1.463,.056,m.window)
            box(0,y+.252,.058,.965,.062,.052,m.trim)
          }
        }
      })
      group(0,0,side>0?front:back,side>0?0:PI,()=>{
        for(let i=0;i<levels;i++)group(0,i*height,0,0,()=>{
          if(side===1)bay(offset,4.16,i,i===0)
          else if(room.stairs)for(let k=0;k<2;k++)bay(-(left+1.82+k*3.64),3.64,i)
          for(const c of cells){
            if(c.level!==i||c.side!==-side||c.special)continue
            const n=id?1:Math.max(1,Math.round(c.w/3.764))
            for(let k=0;k<n;k++)bay(side*c.x+c.w*((k+.5)/n-.5),c.w/n,i)
            if(id&&i===levels-1)box(side*c.x+c.w/2,height/2,.102,.209,height,.114,trim)
          }
          if(i===1||i===levels-1)box(side*offset,.036,.084,w+.226,.155,.226,trim)
        })
        if(id)box(side*offset,h+.158,0,w+.44,.344,.205,rust)
      })
    }
    box(offset,h+.049,z,w+.731,.206,d+.824,trim)
    box(offset,h+.181,z,w-.153,.067,d-.204,id?m.limestone:m.masonry)
    if(id)for(const s of [-1,1])box(offset+s*w/2,h+.158,z,.21,.344,d+.19,rust)
    const water=key==='northWing0',porch=id||water||key==='store'||key==='staff'
    if(id){
      box(offset,3.016,front+.769,3.864,.607,1.574,0x952b26)
      b.cylinder(offset,2.677,front+.814,.142,.082,m.light)
      b.put(new T.TorusGeometry(.211,.014,6,36),m.trim,offset,3.016,front+1.566)
      sign(String(id),offset,3.016,front+1.58,.356,.411,'#fff4da')
    }else if(porch){
      box(offset,2.936,front+.953,5.761,.444,2.478,trim)
      box(offset,3.18,front+.971,5.842,.07,2.571,m.trim)
      sign(water?'水　房':name,offset,2.946,front+2.207,3.337,.394,'#fff3d1')
    }else{
      box(offset,2.816,front+.465,3.016,.137,1.122,trim)
      sign(name,offset,3.128,front+.112,1.793,.308,'#384a4a')
    }
    if(key==='store')for(const c of cells)if(c.code===107||c.code===108){
      const color=c.code===107?'#296357':'#295681'
      sign(c.kind,c.x,3.405,front+.154,3.62,.527,'#ffffff',color)
    }
    for(const s of [-1,1]){
      if(!porch)continue
      const x=offset+s*(id?1.766:2.61)
      if(id){
        box(x,1.358,front+.769,.332,2.716,1.574,0x952b26)
        env.block(cx+x,cz+front+.769,.334,1.574)
      }else{
        box(x,1.394,front+1.78,.419,2.788,.419,water?trim:m.facade)
        box(x,.237,front+1.78,.473,.474,.473,m.granite)
        env.block(cx+x,cz+front+1.78,.51,.51)
      }
    }
    if(id){
      // Website views 90 and 162. The western enclosure and panel runs scale with the roof.
      const west=offset-.303*w,cap=Math.max(4.12,w*.113)
      box(west,h+1.037,z,cap,1.68,4.62,tint)
      box(west,h+1.948,z,cap+.38,.18,5.01,trim)
      box(west,h+2.033,z,cap-.11,.057,4.52,m.limestone)
      const span=w*.491,count=Math.round(span/1.57),centre=offset+w*.076
      for(const row of [-1,1]){
        const Z=z+row*1.72
        box(centre,h+.684,Z,span,.08,2.78,0x315b82).rotation.x=.171
        for(let i=0;i<=count;i++){
          const x=centre+span*(i/count-.5)
          box(x,h+.729,Z,.039,.026,2.798,m.trim).rotation.x=.171
          if(i%3===0||i===count)for(const s of [-1,1]){
            const height=.432-s*.189
            box(x,h+.209+height/2,Z+s*1.1,.057,height,.058,m.steel)
          }
        }
        for(const s of [-1,1])box(centre,h+.72-s*.236,Z+s*1.37,span,.034,.035,m.trim)
      }
    }
    if(glasshouse){
      const pitch=glasshouse?.255:.13
      for(const s of [-1,1]){
        box(offset+s*w/4,h+.141+w*Math.tan(pitch)/4,z,w/2/Math.cos(pitch)+.345,.14,d+.884,glasshouse?0x9ebfbc:0x547694).rotation.z=-s*pitch
        for(let k=0;k<=Math.ceil(d/1.37);k++)
          box(offset+s*w/4,h+.225+w*Math.tan(pitch)/4,z+d*(k/Math.ceil(d/1.37)-.5),w/2/Math.cos(pitch)+.366,.038,.065,m.steel).rotation.z=-s*pitch
      }
      for(const s of [-1,1])for(let i=0;i<12;i++){
        const H=Math.tan(pitch)*w/2
        box(offset,h+.138+(i+.5)*H/12,z+s*d/2,w*(1-(i+.5)/12),H/12+.002,.13,tint)
      }
    }
    if(key==='northWing2'){
      for(const s of [-1,1]){
        const x=offset+s*6.21
        b.cylinder(x,h+3.294,back+4,.52,6.18,m.steel,.45)
        for(let i=0;i<3;i++)b.cylinder(x,h+6.061-i*.502,back+4,.51,.215,i===1?m.trim:trim)
      }
    }
  })
  env.block(cx+offset,cz+z,w+.362,d+.371)
}

function nameplates(cells){
  const n=8,cols=256,rows=Math.ceil(cells.length/n)
  const map=drawn(cols*n,rows*64,c=>{
    c.fillStyle='#266466';c.fillRect(0,0,cols*n,rows*64)
    c.textAlign='center';c.textBaseline='middle';c.font='bold 34px "Microsoft YaHei", sans-serif'
    cells.forEach(({code,kind},i)=>{
      c.fillStyle='#fbf8e7';c.fillText(code+' '+kind,(i%n+.5)*cols,Math.floor(i/n)*64+32,cols-12)
    })
  })
  const mat=new T.MeshBasicMaterial({map})
  return (b,i)=>{
    const g=b.plane(.186,2.412,.127,1.17,.29,mat).geometry
    const uv=g.attributes.uv
    for(let k=0;k<uv.count;k++)uv.setXY(k,(i%n+uv.getX(k))/n,(rows-1-Math.floor(i/n)+uv.getY(k))/rows)
  }
}

export function residenceInterior(root,m,room){
  const {height,stairs,levels,plan,cells,key}=room
  const {left,right,back,front,north,south,hall,offset,id}=plan
  if(room.interiorUnknown){
    const floors=[],layers=[]
    for(let level=0;level<levels;level++){
      const b=workshop(new T.Group(),m)
      b.box(offset,-.089,(front+back)/2,right-left,.177,front-back,m.tile)
      if(level===levels-1)b.box(offset,height-.087,(front+back)/2,right-left,.166,front-back,m.plaster)
      b.bake()
      b.root.position.y=level*height
      root.add(b.root)
      floors.push([]);layers.push(b.root)
    }
    return {root,solids:floors[0],floors,layers,seated:[]}
  }
  const floors=[],layers=[],label=nameplates(cells)
  const paint=id?0xc7dbd3:0xddded1
  for(let level=0;level<levels;level++){
    const b=workshop(new T.Group(),m),{box,group,sign}=b
    const solids=[]
    const block=(x,z,w,d)=>solids.push([x-w/2,z-d/2,x+w/2,z+d/2])
    const y=level*height,h=height-.17
    function slab(a,c,u,v){
      if(a<c&&u<v)box((a+c)/2,-.089,(u+v)/2,c-a,.177,v-u,m.tile)
    }
    function partition(x,z,w,d){
      box(x,h/2,z,w,h,d,m.plaster)
      box(x,.558,z,w+.009,1.116,d+.008,paint)
      box(x,.055,z,w+.021,.11,d+.019,m.granite)
      box(x,1.136,z,w+.012,.04,d+.012,green)
      block(x,z,w+.02,d+.019)
    }
    if(!level||!stairs)slab(left,right,back,front)
    else{
      slab(stairs.start,right,back,front)
      slab(left,stairs.start,back,stairs.mid-1.852)
      slab(left,stairs.start,stairs.mid+1.852,front)
    }
    if(level===levels-1)box(offset,h+.083,(front+back)/2,right-left,.166,front-back,m.plaster)
    if(stairs){
      const {start,mid,run,count,landing}=stairs
      const end=start-count*run-landing
      if(level+1<levels)group(start,0,mid,PI,()=>schoolFlights(b,{...stairs,start:0},level+1,height))
      partition(left+7.28,(back+north)/2,.164,north-back)
      partition((left+start)/2,north,start-left,.161)
      partition((left*2+7.28)/2,mid-1.927,7.28,.151)
      box(end-.081,h/2,mid,.16,h,3.71,m.plaster)
      if(level===0||level===levels-1){
        const z=mid+(level?-.963:.963)
        box(start,.513,z,.072,1.026,1.743,paint)
        box(start,1.051,z,.098,.046,1.741,green)
      }
      sign((level+1)+'F',left+6.015,1.784,mid-1.813,1.026,.684,'#fff','#316660')
      sign('← 楼梯',left+6.09,2.612,north+.105,1.355,.297,'#fff','#207054')
    }
    if(key==='dorm'&&level===2)livingInterior(b,block,'dorm',[],solids)
    for(const [i,c] of cells.entries()){
      if(c.level!==level||c.special)continue
      const {x,z,w,d,side}=c
      const wall=z+side*d/2
      if(x-w/2>left+.002&&!(side>0&&stairs&&Math.abs(x-w/2-left-7.28)<.01))partition(x-w/2,z,.153,d)
      if(side<0&&Math.abs(x+w/2-offset+2.08)<.02)partition(x+w/2,z,.162,d)
      for(const s of [-1,1])partition(x+s*(w+1.312)/4,wall,(w-1.312)/2,.151)
      group(x,0,wall,side>0?0:PI,()=>{
        for(const s of [-1,1])box(s*.648,1.126,0,.072,2.252,.198,green)
        box(0,(h+2.24)/2,0,1.34,h-2.24,.149,m.plaster)
        box(0,2.235,0,1.337,.078,.197,green)
        box(.648,1.078,-.586,.072,2.156,1.111,0x668380)
        box(.601,1.559,-.612,.035,.581,.712,m.window)
        box(.568,1.035,-.958,.101,.045,.161,m.steel)
        label(b,i)
      })
      block(x+side*.648,wall-side*.586,.087,1.114)
      for(const z0 of d>9?[-d*.26,0,d*.26]:[0]){
        box(x,h-.059,z+z0,1.27,.107,.303,m.trim)
        box(x,h-.119,z+z0,1.16,.035,.223,m.light)
      }
      group(x,0,z,side===1?0:PI,()=>furnish(b,c,(u,v,W,D)=>block(x+side*u,z+side*v,W,D)))
    }
    const n=Math.ceil((right-left)/4.3)
    for(let i=0;i<n;i++){
      const x=left+(i+.5)*(right-left)/n
      box(x,h-.075,hall,1.161,.096,.35,m.trim)
      box(x,h-.124,hall,.97,.034,.285,m.light)
    }
    for(const s of [-1,1])box(offset,.004,hall+s*.881,right-left,.012,.047,green)
    box(offset,h-.289,hall,.055,.349,1.354,green)
    for(const s of [-1,1])sign('←  '+(level+1)+'F   '+room.name,offset+s*.035,h-.29,hall,1.276,.299,'#ffffff','#27615b').rotation.y=s*PI/2
    if(!level){
      box(offset,.008,front-.746,2.276,.014,1.212,0x70433a)
      box(offset,h-.316,front-1.241,1.432,.436,.089,green)
      sign('安全出口',offset,h-.316,front-1.293,1.331,.359,'#ffffff','#1e755a').rotation.y=PI
    }
    b.bake()
    b.root.position.y=y
    root.add(b.root)
    floors.push(solids);layers.push(b.root)
  }
  return {root,solids:floors[0],floors,layers,seated:[]}
}

export function furnish(b,{kind,w,d,code},block){
  const {box,part,shade,m,cylinder}=b
  const u=w/2,v=d/2,tint=[0x828f9e,0x447370,0x726657,0x586e87][code%4]
  function put(name,x,z,width,depth,yaw=0){
    part(name,x,0,z,yaw)
    block(x,z,width,depth)
    shade(x,z,width+.53,depth+.58)
  }
  function table(x,z,width,depth){
    box(x,.775,z,width,.061,depth,m.desk)
    for(const s of [-1,1])box(x+s*(width/2-.093),.384,z,.078,.772,depth-.083,m.masonry)
    block(x,z,width,depth)
    shade(x,z,width+.62,depth+.71)
  }
  function shelf(x,z,n=4){
    for(const s of [-1,1])box(x+s*.389,1.054,z,.046,2.108,1.987,m.steel)
    for(let i=0;i<n;i++){
      const y=.189+i*.51
      box(x,y,z,.808,.061,2.013,m.steel)
      for(const s of [-1,1]){
        box(x,y+.218,z+s*.509,.683,.361,.812,i%2?0xb99364:m.canvas)
        box(x,y+.229,z+s*.509,.689,.058,.826,m.trim)
      }
    }
    block(x,z,.847,2.041)
  }
  function officeDesk(x,z){
    table(x,z,1.578,.703)
    box(x,.931,z,.073,.251,.08,m.steel)
    box(x,1.147,z,.628,.382,.057,m.black)
    box(x,1.146,z+.031,.568,.316,.009,0x386684)
    box(x,.824,z+.238,.389,.027,.136,m.black)
    put('Chair',x,z+.73,.543,.54)
  }
  if(kind.endsWith('人间')){
    const count={'四人间':2,'六人间':3,'八人间':4}[kind]
    for(const s of [-1,1]){
      const x=s*(u-.634)
      put('SteelBunk',x,v-1.222,.968,2.017,s>0?PI:0)
      if(count===4||s===-1&&count===3)put('SteelBunk',x,v-3.309,.968,2.017,s>0?PI:0)
      if(d>4.5)put('LockerPair',s*(u-.562),-v+.425,.893,.514)
    }
    const long=d>4.6
    const len=long?Math.min(2.32,w-1.93):Math.min(1.46,w-1.07)
    table(0,-v+.458,len,.617)
    box(-.33,.853,-v+.469,.321,.091,.216,tint)
    cylinder(.331,.903,-v+.44,.063,.195,m.trim)
    if(long){
      for(const s of [-1,1])put('Chair',s*.452,-v+1.047,.442,.435)
      if(count===3){
        table(u-.548,-.41,.63,2.374)
        for(const h of [1.42,1.86])box(u-.324,h,-.41,.423,.068,2.341,m.wood)
        for(let i=0;i<14;i++)box(u-.323,1.574,-1.456+i*.083,.206,.257,.067,i%2?tint:m.trim)
      }
    }
    return
  }
  if(kind==='宿舍'){
    put('LockerPair',u-.75,-v+.44,.898,.521)
    table(0,-v+.553,1.76,.722)
    put('Chair',0,-v+1.207,.522,.54)
    for(const s of [-1,1]){
      const x=s*(u-.923)
      box(x,.209,.463,1.38,.418,2.161,m.wood)
      box(x,.502,.463,1.354,.18,2.084,m.slip,.048)
      box(x,.623,.85,1.335,.117,1.25,tint,.041)
      box(x,.65,-.262,.79,.137,.467,m.slip,.056)
      block(x,.463,1.403,2.171)
    }
  }else if(['洗衣间','盥洗间','开水间','卫生间'].includes(kind)){
    if(w>=3.1){
      put('WashStation',0,-v+.486,1.774,.672)
      box(0,1.64,-v+.117,1.77,.97,.05,m.window)
    }else put('WashStation',-u+.53,0,.653,1.774,PI/2)
    if(kind==='卫生间'){
      box(-u+.638,.437,.044,.698,.466,.933,m.trim,.077)
      box(-u+.633,.706,-.311,.719,.82,.239,m.trim)
      block(-u+.638,.044,.71,.966)
      box(-u+.638,1.945,-.368,.113,.205,.116,m.steel)
    }
    if(w>4.7)for(const s of [-1,1])for(let i=0;i<Math.floor((d-1.6)/2.12);i++){
      const x=s*(u-.564),z=1.23-v+i*2.12,a=-s*PI/2
      if(kind==='洗衣间'){
        for(const dz of [-.406,.406])put('LaundryDrum',x,z+dz,.839,.756,a)
      }else if(kind==='开水间'){
        box(x,.783,z,.744,1.566,1.861,m.steel)
        box(x-s*.373,1.221,z,.044,.332,1.74,tint)
        for(const k of [-1,0,1])box(x-s*.481,.982,z+k*.53,.219,.082,.067,m.steel)
        block(x,z,1.03,1.87)
      }else put('WashStation',x,z,.662,1.755,a)
    }
  }else if(['育苗间','温室','花卉间'].includes(kind)){
    for(const s of [-1,1])for(const z of [-1.29,1.29]){
      const x=s*(u-1.31)
      table(x,z,1.447,2.411)
      for(let i=0;i<3;i++)for(const a of [-1,1])part('NurseryPot',x+a*.361,.807,z+(i-1)*.76,i)
    }
  }else if(['锅炉间','设备间'].includes(kind)){
    for(const s of [-1,1])for(let i=0;i<Math.floor(d/4);i++){
      const x=s*(u-1.817),z=2.13-v+i*3.848
      cylinder(x,1.425,z,1.081,2.641,i%2?m.steel:tint)
      for(const y of [.178,1.878,2.67])cylinder(x,y,z,1.126,.117,m.steel)
      cylinder(x,2.881,z,.133,.629,m.steel)
      box(x,1.217,z+1.071,.887,.791,.314,m.trim)
      box(x,1.326,z+1.236,.577,.291,.037,m.led)
      block(x,z,2.227,2.546)
    }
  }else if(kind==='晾衣间'){
    for(const s of [-1,1]){
      for(const k of [-1,1])cylinder(s*1.641,1.073,k*(v-.758),.042,2.146,m.steel)
      box(s*1.641,2.136,0,.092,.093,d-1.51,m.steel)
      for(let i=0;i<Math.floor(d-1.8);i++)box(s*1.641,1.745,-v+1.268+i,.072,.801,.695,i%2?m.slip:m.denim)
      block(s*1.641,0,.123,d-1.457)
    }
  }else if(kind==='校园超市'){
    const packages=[0x397c71,0xd17e35,0x9a483d,0xf3cb6e,0xe9ebdf,0x5482a5]
    for(const x of [-3.85,-1.59,1.59]){
      const z=-.39
      for(const s of [-1,1])box(x,.905,z+s*1.062,.722,1.81,.047,m.trim)
      for(let i=0;i<5;i++){
        const y=.157+i*.354
        box(x,y,z,.752,.047,2.121,m.metalPanel)
        for(const s of [-1,1]){
          box(x+s*.377,y,z,.023,.066,2.12,green)
          for(let j=0;j<10;j++){
            const h=.191+.035*((j+i)%3),a=x+s*.186,v=z+(j-4.5)*.205
            box(a,y+.024+h/2,v,.308,h,.174,packages[(i+Math.floor(j/3))%6])
            box(a+s*.154,y+.127,v,.008,.061,.129,m.trim)
          }
        }
      }
      block(x,z,.795,2.17)
      shade(x,z,1.14,2.53)
    }
    table(3.45,.569,1.635,.84)
    box(3.45,.401,.973,1.607,.761,.059,green)
    box(3.54,.97,.62,.086,.36,.092,m.steel)
    box(3.54,1.179,.609,.493,.346,.061,m.black)
    box(3.049,.882,.73,.242,.145,.325,m.steel)
    b.sign('收银处',3.45,2.4,.55,1.322,.372,'#fff','#296357')
    for(const s of [-1,1])box(3.45+s*.507,3.086,.55,.022,1.035,.022,m.steel)
  }else if(kind==='银行服务点'){
    for(const x of [-1.7,0,1.7]){
      const z=-v+.631
      box(x,1.149,z,1.397,2.298,.772,m.metalPanel)
      box(x,1.331,z+.371,1.137,1.013,.087,0x2a5375)
      box(x,1.446,z+.423,.716,.461,.034,m.black)
      box(x,1.446,z+.445,.623,.374,.022,0x99cfd4)
      box(x,1.107,z+.516,.92,.096,.31,m.steel)
      box(x,.966,z+.421,.413,.061,.057,m.black)
      b.sign('自助服务',x,2.063,z+.397,1.257,.309,'#fff','#295681')
      block(x,z+.149,1.41,1.091)
      box(x,.006,z+1.915,1.55,.01,.071,0xcdad56)
    }
    put('Bench',-u+.673,0,.791,2.305,PI/2)
    officeDesk(u-1.318,-.869)
  }else if(['办公室','值班室','收发室','整理间'].includes(kind)){
    officeDesk(-.856,-v+1.68)
    put('LockerPair',u-.971,-v+.547,.887,.525)
    if(d>8)for(let i=0;i<Math.floor((d-3)/2.4);i++)shelf(-u+.667,3.61-v+i*2.316)
    if(w>5)put('Bench',u-1.029,.632,.793,2.305,-PI/2)
  }else if(kind==='会议室'){
    table(0,0,1.85,d-3.314)
    for(const s of [-1,1])for(const z of [-1.043,0,1.043])put('Chair',s*1.414,z,.534,.569,-s*PI/2)
    box(0,1.792,-v+.156,2.385,1.357,.059,m.trim)
  }else if(kind==='车库'){
    for(const s of [-1,1]){
      const x=s*1.775
      for(const k of [-1,1])box(x+k*1.362,.016,0,.092,.023,d-1.202,m.trim)
      box(x,.093,-v+.829,1.918,.186,.216,m.granite)
      block(x,-v+.829,1.925,.221)
    }
  }else{
    for(const s of [-1,1])for(let i=0;i<Math.floor((d-.65)/2.34);i++)shelf(s*(u-.832),1.448-v+i*2.322)
    if(kind==='维修间'||kind==='工具间'){
      table(0,-v+1.064,2.592,.871)
      box(0,1.372,-v+1.018,2.37,1.074,.078,tint)
      for(let i=-4;i<=4;i++)box(i*.239,1.378,-v+1.095,.058,.446,.056,m.steel)
    }
  }
}
