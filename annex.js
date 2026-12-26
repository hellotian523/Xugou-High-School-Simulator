import * as T from 'three'
import {schoolFitout,schoolFlights,galleryFinish} from './classes.js'
import {furnish} from './residences.js'
import {jinheHeight} from './campus.js'
const {PI}=Math
const glass=new T.MeshStandardMaterial({color:0xcbe6ed,roughness:.18,metalness:.22,transparent:true,opacity:.17,depthWrite:false,side:T.DoubleSide})
export function windowWall(b,x,z,width,h,n,yaw=0,frost=false){
  const {box,group,plane,m}=b
  const w=width/n,low=frost?1.52:.94,high=h-.48
  group(x,0,z,yaw,()=>{
    box(0,low/2,0,width,low,.196,m.plaster)
    box(0,h-.24,0,width,.48,.196,m.plaster)
    box(0,low,.01,width,.053,.307,m.trim)
    box(0,.062,.111,width,.124,.029,m.granite)
    const aperture=w*.734,H=high-low,y=low+H/2
    for(let i=0;i<n;i++){
      const u=w*(i+.5-n/2)
      for(const s of [-1,1])box(u+s*(w+aperture)/4,y,0,(w-aperture)/2,H,.196,m.facade)
      for(const a of [-.5,0,.5])box(u+a*aperture,y,.024,.062,H,.104,0x4a6364)
      box(u,high-.465,.024,aperture,.068,.096,0x4a6364)
      plane(u,y,0,aperture,H,glass)
      box(u,.468,.223,Math.min(1.481,w*.69),.621,.163,m.trim)
      for(let j=-4;j<=4;j++)box(u+j*.129,.46,.313,.027,.588,.019,m.steel)
    }
  })
}
export function floorSlab(b,x0,x1,z0,z1,stairs,h=.224){
  function slab(a,c,u,v){
    if(c>a&&v>u)b.box((a+c)/2,-h/2,(u+v)/2,c-a,h,v-u,b.m.tile)
  }
  if(!stairs)return slab(x0,x1,z0,z1)
  const {start,dir=1,run,count,landing,mid=0}=stairs
  const end=start+dir*(run*count+landing),a=Math.min(start,end),c=Math.max(start,end)
  slab(x0,a,z0,z1);slab(c,x1,z0,z1)
  slab(a,c,z0,mid-1.853);slab(a,c,mid+1.853,z1)
}
export function stairwell(b,room,level,block,height=jinheHeight){
  const {box,m,group,sign}=b
  const {start,dir=1,mid=0,run,count,landing}=room.stairs
  const len=run*count+landing,back=start+dir*len
  const low=room.firstFlight||0
  if(level<room.levels-1)group(start,0,mid,dir===1?0:PI,()=>schoolFlights(b,{...room.stairs,start:0},level+1,height))
  const h=height-.21
  function wall(x,z,w,d){
    box(x,h/2,z,w,h,d,m.plaster)
    box(x,.498,z,w+.012,.996,d+.013,0xc6d7cf)
    box(x,.063,z,w+.024,.126,d+.024,m.granite)
    block(x,z,w+.022,d+.024)
  }
  for(const s of [-1,1])wall((start+back)/2,mid+s*1.943,len+.041,.17)
  wall(back+dir*.083,mid,.166,3.972)
  if(level===low||level===room.levels-1){
    const z=mid+(level===low?-1:1)*dir*.95
    box(start,.488,z,.071,.976,1.797,0xbdd0ca)
    box(start,1.001,z,.109,.058,1.842,m.steel)
  }
  const x=(start+back)/2
  for(const s of [-1,1]){
    const a=s>0?0:PI
    group(x,1.77,mid+s*2.039,a,()=>{
      box(0,0,0,2.832,1.156,.045,0x2e5e63)
      sign(room.name+'　'+(level+1)+'F',0,.198,.033,2.579,.403,'#fff1cb')
      sign(dir*s>0?'←  楼梯':'楼梯  →',0,-.281,.033,1.576,.254)
    })
  }
}
export function classroomSet(b,kind,stop,w,d,n,chalk){
  const {box,part,cylinder,shade,sign,m}=b
  const u=w/2,v=d/2
  if(/办公室|备课室|资料室|准备室|仪器室|标本室|研讨室|答疑室/.test(kind)){
    const type=/研讨|答疑/.test(kind)?'会议室':/标本|资料|仪器/.test(kind)?'资料室':'办公室'
    furnish(b,{kind:type,w:type==='资料室'?w-2.82:w-1.26,d,code:n},stop)
    if(w>8&&type==='办公室')for(const X of [-u+2,u-2]){
      part('Desk',X,0,.84)
      part('Chair',X,0,1.411)
      stop(X,1.126,.82,1.24)
      part('LockerPair',X,0,-v+.578)
      stop(X,-v+.578,.9,.493)
    }
    return
  }
  const science=/实验|技术/.test(kind),it=/计算机|信息/.test(kind)
  box(0,1.811,-v+.139,5.644,1.571,.123,m.steel)
  box(0,1.809,-v+.224,5.527,1.479,.052,0x234944)
  box(0,1.046,-v+.254,5.597,.043,.159,m.trim)
  if(chalk)b.plane(0,1.81,-v+.258,5.47,1.428,chalk)
  else{
    sign(kind,0,2.128,-v+.258,3.441,.476,'#fff3c1','','STKaiti')
    sign(it?'信息与计算':science?'观察　记录　分析':'读书　思考　实践',0,1.582,-v+.258,3.42,.312)
  }
  box(0,.52,-v+1.19,2.184,1.04,.731,m.wood)
  box(0,1.064,-v+1.19,2.31,.053,.83,m.desk)
  stop(0,-v+1.19,2.31,.83)
  const rows=Math.max(2,Math.min(6,Math.floor((d-3.7)/(science?1.93:1.37))))
  for(let row=0;row<rows;row++){
    const z=-v+2.83+row*(d-5.03)/(rows-1)
    for(const k of [-1,0,1]){
      const x=k*(w-4.94)/2
      if(science){
        box(x,.461,z,1.992,.914,.839,m.trim)
        box(x,.928,z,2.052,.074,.923,0x394648)
        box(x,.981,z,.337,.039,.248,m.steel)
        for(const s of [-1,1]){
          cylinder(x+s*.537,.276,z+.783,.048,.552,m.steel)
          cylinder(x+s*.537,.568,z+.783,.204,.064,m.wood)
        }
        if(kind.startsWith('生物'))part('Thermos',x+.468,.967,z)
        else if(it)monitor(x,z,.973)
        else{
          box(x-.626,1.064,z,.211,.191,.172,0x557884)
          cylinder(x+.483,1.153,z,.059,.363,m.steel)
        }
        stop(x,z+.266,2.086,1.476)
      }else{
        for(const s of [-1,1]){
          const a=x+s*.443
          part('Desk',a,0,z)
          part('Chair',a,0,z+.562)
          if(it)monitor(a,z,.795)
          else box(a,.832,z,.282,.076,.203,(row+k+n)%2?m.canvas:m.slip)
        }
        stop(x,z+.265,1.702,1.149)
      }
      shade(x,z,2.661,1.996)
    }
  }
  function monitor(x,z,y){
    box(x,y+.189,z-.095,.06,.338,.074,m.steel)
    box(x,y+.381,z-.095,.543,.344,.047,m.black)
    box(x,y+.381,z-.063,.49,.291,.014,0x365678)
    box(x,y+.022,z+.183,.368,.033,.136,m.black)
  }
}

export function northInterior(b,room,solids){
  const {box,group,m,part}=b
  const floors=[solids,[],[],[]]
  for(let l=0;l<4;l++)group(0,l*jinheHeight,0,0,()=>{
    const block=(x,z,w,d)=>floors[l].push([x-w/2,z-d/2,x+w/2,z+d/2])
    stairwell(b,room,l,block)
    if(!l)return
    floorSlab(b,-29.744,29.744,-6.714,6.714,room.stairs,.27)
    floorSlab(b,-3.81,3.81,6.714,7.879,null,.27)
    if(l===3){
      box(0,3.58,0,59.55,.26,13.522,m.plaster)
      box(0,3.58,7.306,7.62,.26,1.127,m.plaster)
    }
    windowWall(b,0,-6.642,59.23,3.45,15)
    windowWall(b,0,7.787,7.62,3.45,3,PI)
    group(0,0,-5.178,0,()=>galleryFinish(b,59.11,2.689,m.light))
    const {partition,doors}=schoolFitout(b,block,glass)
    for(const d of [-1,1]){
      partition(d*29.668,0,.18,13.38)
      partition(d*16.71,1.43,.16,10.29)
      partition(d*3.81,2.01,.16,11.55)
    }
    for(const [i,[cx]] of room.bays.entries()){
      const kind=room.upper[l][i],code=(l+1)*100+1+i
      doors(cx,12.9,code+' '+kind,true)
      windowWall(b,cx,6.642,12.9,3.45,3,PI)
      for(const dx of [-4.3,0,4.3]){
        for(const z of [-1.4,1.416,4.46])part('LouvreLight',cx+dx,3.116,z)
        for(const s of [-1,1])part('WindowDrape',cx+dx+s*1.571,.733,6.313)
      }
      group(cx,0,1.421,PI/2,()=>classroomSet(b,kind,(x,z,w,d)=>block(cx+z,1.421-x,d,w),10.347,12.9,code))
    }
  })
  return floors
}

function crossWall(b,block,a,c,z,h,door,name,reverse=false){
  const {box,m,sign}=b
  for(const [u,v] of [[a,door-.823],[door+.823,c]]){
    const x=(u+v)/2
    box(x,h/2,z,v-u,h,.16,m.plaster)
    box(x,.554,z,v-u,1.108,.179,0xbdd6cb)
    box(x,.087,z,v-u,.174,.199,m.granite)
    block(x,z,v-u,.199)
  }
  box(door,(h+2.327)/2,z,1.646,h-2.327,.17,m.plaster)
  for(const d of [-1,1])box(door+d*.793,1.164,z,.076,2.332,.214,0x48686b)
  box(door,2.337,z,1.726,.086,.214,0x48686b)
  sign(name,door,2.659,z+(reverse?-.121:.121),1.412,.351,'#ffffff','#306365').rotation.y=reverse?PI:0
}

export function serviceInterior(b,room,solids){
  const {box,group,sign,m,part,cylinder,shade}=b,{height,levels,stairs}=room
  const floors=Array.from({length:levels},(_,i)=>i?[]:solids)
  for(let l=0;l<levels;l++)group(0,height*l,0,0,()=>{
    const block=(x,z,w,d)=>floors[l].push([x-w/2,z-d/2,x+w/2,z+d/2])
    const h=height-.225
    stairwell(b,room,l,block,height)
    if(room.key==='clinic'){
      if(!l)return
      floorSlab(b,-8.6,17.832,-6.01,6.01,stairs)
      box(4.616,h+.071,0,26.454,.142,12.02,m.plaster)
      for(const s of [-1,1]){
        windowWall(b,4.61,s*5.971,26.31,h,8,s>0?PI:0)
        box(s<0?-8.569:17.827,h/2,0,.18,h,12.028,m.plaster)
        for(const [u,v,x,title] of [[-8.57,-1.18,-3.18,s<0?'护理用品室':'值班室'],[9.117,17.83,10.171,s<0?'健康教育室':'休息室']]){
          crossWall(b,block,u,v,1.264*s,h,x,title,s>0)
          const side=x<0?v:u
          box(side,h/2,s*3.63,.18,h,4.747,m.plaster)
          block(side,s*3.63,.18,4.747)
          for(const dx of [-2,2])box((u+v)/2+dx,h-.098,s*3.643,1.31,.127,.333,m.light)
        }
        const X=s>0?15.849:13.175
        box(X,.368,3.848,1.169,.709,2.313,m.trim)
        box(X,.791,3.848,1.155,.171,2.3,m.slip,.055)
        box(X,.923,3.204,.782,.134,.414,m.trim,.041)
        box(X,.892,4.375,1.164,.09,1.164,0x83b8b2)
        block(X,3.848,1.17,2.333)
      }
      for(const x of [-7.414,-6.417,-5.42]){
        part('LockerPair',x,0,-4.98)
        block(x,-4.98,.89,.5)
      }
      part('Desk',-5.686,0,3.644);part('Chair',-5.686,0,4.296)
      block(-5.686,3.929,1.025,1.406)
      for(const x of [12.73,14.14,15.55]){
        part('Chair',x,0,-2.74);block(x,-2.74,.533,.583)
      }
      box(14.133,1.854,-5.749,4.06,1.69,.146,0x426265)
      sign('健康教育',14.133,2.016,-5.663,2.139,.481)
      return
    }
    if(l)floorSlab(b,-22.47,24.47,-23.19,23.268,stairs)
    else{
      floorSlab(b,-22.47,-15,-23.19,23.268)
      floorSlab(b,15,24.47,-23.19,23.268)
      floorSlab(b,-15,15,-23.19,-19)
      for(const s of [-1,1])floorSlab(b,s>0?3.752:-15,s>0?15:-3.752,19,23.268)
    }
    if(l===levels-1)box(1,h+.065,0,46.97,.13,46.54,m.plaster)
    windowWall(b,1,-23.134,46.9,h,11)
    for(const s of [-1,1]){
      windowWall(b,1+s*23.434,0,46.45,h,11,-s*PI/2)
      if(!l)windowWall(b,s<0?-13.095:14.095,23.177,s<0?18.704:20.706,h,5,PI)
    }
    if(l)windowWall(b,1,23.177,46.9,h,11,PI)
    for(const x of [-20.719,-18.62])for(let j=-4;j<=4;j++){
      const z=j*3.723
      box(x,.452,z,1.29,.904,2.829,m.trim)
      box(x,.942,z,1.36,.091,2.894,m.steel)
      if(x< -20){
        for(const s of [-1,1]){
          cylinder(x,1.063,z+s*.657,.354,.213,m.steel,.407)
          cylinder(x,1.196,z+s*.657,.413,.046,m.granite)
          cylinder(x,1.238,z+s*.657,.081,.055,m.black)
        }
        box(x,2.784,z,1.543,.32,2.859,m.steel)
        box(x,3.317,z,.859,1.087,.712,m.metalPanel)
      }else box(x,1.035,z,.917,.094,.532,m.wood)
      block(x,z,1.391,2.913)
    }
    for(const z of [14.244,16.282,18.31,20.342]){
      part('WashStation',23.912,0,z,-PI/2)
      block(23.912,z,.695,1.758)
    }
    for(const z of [-17.28,-10.44,-3.6,3.24,10.08,16.92])for(const x of [-18.42,19.6]){
      if(x>0&&z>5&&z<12)continue
      box(x,h-.139,z,1.618,.163,.391,m.light)
    }
    if(!l)return
    for(const s of [-1,1])for(let j=0;j<3;j++){
      const x=-8.719+j*8.73,z=s*9.482
      box(x,h/2,z,.58,h,.58,m.trim)
      box(x,.687,z,.612,1.374,.612,0xcda07a)
      block(x,z,.622,.622)
    }
    crossWall(b,block,-15,-3,-15.224,h,-9.768,'备餐间')
    for(const x of [-15,-3]){
      box(x,h/2,-19.211,.17,h,8.045,m.plaster)
      block(x,-19.211,.17,8.045)
    }
    for(const x of [-13.428,-6.601]){
      box(x,.463,-19.632,1.172,.926,4.793,m.trim)
      box(x,.954,-19.632,1.198,.072,4.827,m.steel)
      block(x,-19.632,1.211,4.822)
    }
    box(-14.01,.512,0,1.872,1.024,25.813,m.facade)
    box(-14.01,1.053,0,1.941,.068,25.88,m.steel)
    box(-14.01,3.001,0,1.943,1.867,25.872,m.plaster)
    block(-14.01,0,1.944,25.881)
    for(let i=-4;i<=4;i++){
      const z=i*2.769
      box(-13.115,1.551,z-1.383,.106,1.046,.091,m.steel)
      sign('0'+(i+5)+'  '+['面食','米饭','小炒'][(i+4+l)%3],-13.021,2.429,z,1.998,.406,'#fffbe5','#8e4033').rotation.y=PI/2
    }
    for(const x of [-6.27,-2.062,2.175,6.384,11.524,16.32])for(let j=-5;j<=5;j++){
      const z=j*2.786
      if(!j||x>15&&j>0||x<0&&j===-5)continue
      box(x,.756,z,2.811,.071,.78,m.trim)
      for(const a of [-1,1]){
        box(x+a*.971,.369,z,.097,.741,.585,m.steel)
        for(const k of [-1,0,1]){
          cylinder(x+k*.872,.231,z+a*.636,.044,.426,m.black,.041,8)
          cylinder(x+k*.872,.476,z+a*.636,.179,.061,0xe44e17,.184,12)
        }
      }
      if((j+Math.floor(x))%3===0)part('LunchTin',x,.797,z)
      shade(x,z,4.74,2.39)
      block(x,z,2.811,1.673)
    }
    for(let i=0;i<6;i++)for(let j=0;j<8;j++)box(-11+i*4.75,h-.124,-15.4+j*4.445,1.448,.133,.354,m.light)
  })
  return floors
}
