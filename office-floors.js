import * as T from 'three'
import {rooms,officeFront,officeBays} from './campus.js'
import {floorSlab,stairwell,windowWall} from './annex.js'
import {furnish} from './residences.js'

const {PI}=Math
export function officeFloors(b,solids){
  const {box,sign,m,group}=b,room=rooms.office
  const h=room.height-.224
  const floors=Array.from({length:5},()=>[])
  for(const r of solids)floors[r[2]<4.28?0:1].push(r)
  for(const [level,list] of floors.entries())group(0,room.height*(level-1),0,0,()=>{
    const block=(x,z,w,d)=>list.push([x-w/2,z-d/2,x+w/2,z+d/2])
    function wall(x,z,w,d){
      box(x,h/2,z,w,h,d,m.plaster)
      box(x,.531,z,w+.012,1.062,d+.012,0xdfd6b9)
      box(x,.062,z,w+.03,.124,d+.03,m.granite)
      block(x,z,w,d)
    }
    function light(x,z){
      box(x,h-.127,z,1.212,.123,.285,m.steel)
      box(x,h-.196,z,1.167,.019,.248,m.light)
    }
    // The ground-level passage between the two blocks remains outdoors.
    floorSlab(b,-30.16,-11.1,-7.28,7.28,level?room.stairs:null)
    stairwell(b,room,level,block,room.height)
    if(level){
      floorSlab(b,-11.1,0,-7.28,7.28)
      for(const s of [-1,1])windowWall(b,-5.55,s*7.28,11.1,h,5,s<0?0:PI)
      for(const z of [-4.24,0,4.24]){
        light(-5.55,z)
        for(const s of [-1,1]){
          const x=-5.55+s*4.72
          box(x,h/2,z,.46,h,.46,m.facade)
          block(x,z,.46,.46)
        }
      }
      for(const x of [-9.3,-4.4])for(const z of [-5.94,5.94]){
        b.part('NurseryPot',x,0,z)
        block(x,z,.616,.616)
      }
      group(-5.55,2.46,-5.95,0,()=>{
        box(0,0,0,4.38,.562,.117,0x23535b)
        sign('← 西区楼梯　　　东区 →',0,0,.069,3.849,.313)
      })
    }else wall(-11.23,0,.18,14.56)
    for(const s of [-1,1]){
      windowWall(b,-20.63,s*7.28,19.06,h,6,s<0?0:PI)
      if(level!==1){
        const a=level?0:4.28
        windowWall(b,(a+19.06)/2,s*7.28,19.06-a,h,level?6:5,s<0?0:PI)
      }
    }
    if(level===0){
      floorSlab(b,4.28,19.06,-7.28,7.28)
      for(const s of [-1,1])wall(8.05,s*1.51,7.54,.18)
      wall(12.19,0,.18,3.07)
      wall(4.28,-4.41,.18,5.82)
      wall(4.28,5.55,.18,3.54)
      wall(4.28,1.715,.18,.43)
      wall(11.84,-5.495,.18,3.57)
      wall(11.84,5.571,.18,3.418)
      box(11.84,3.057,2.81,.18,1.195,2.102,m.plaster)
      for(const x of [6,10,14,17])light(x,-2.61)
      for(const x of [6.1,9.71])light(x,4.89)
    }else if(level===1){
      floorSlab(b,0,4.28,4.956,7.28)
      wall(2.14,4.98,4.28,.13)
      wall(.09,-1.19,.16,12.22)
      for(const s of [-1,1])wall(8.05,s*1.51,7.54,.18)
      block(19.02,0,.154,3.055)
    }else floorSlab(b,0,19.06,-7.28,7.28)
    wall(-21.32,4.37,.18,5.82)
    wall(-20.69,-4.37,.18,5.82)
    if(level)wall(-11.1,4.37,.18,5.82)
    if(level>=2)for(const s of [-1,1]){
      wall(9.53,s*4.37,.18,5.82)
      wall(0,s*4.37,.18,5.82)
    }
    if(level===4){
      for(const x of [-30.16,19.06])wall(x,0,.18,14.56)
      box(-5.55,h+.072,0,49.57,.144,14.773,m.facade)
    }else for(const signX of [-1,1]){
      const base=signX*24.61-5.55,edge=officeFront(24.61)-12.3
      wall(base,(-7.28+edge)/2,.182,7.28+edge)
      wall(base,8.15,.182,1.74)
      if(level!==1||signX<0)wall(base,4.36,.182,5.84)
      for(let j=0;j<officeBays.length-1;j++){
        const a=officeBays[j],c=officeBays[j+1],za=officeFront(a),zc=officeFront(c)
        const x=signX*(a+c)/2-5.55,z=(za+zc)/2,dx=c-a,dz=zc-za
        const angle=-signX*Math.atan2(dz,dx)
        const shear=new T.Matrix4().makeShear(0,signX*dz/dx,0,0,0,0)
        function slab(y){
          const slab=box(x,y,z-6.15,dx+.01,.224,12.3,m.tile)
          slab.geometry.applyMatrix4(shear)
        }
        slab(-.112)
        if(level===3)slab(h+.112)
        for(const s of [-1,1]){
          const back=s<0
          windowWall(b,x,back?z-12.3:z,Math.hypot(dx,dz)+.016,h,2,angle+(back?0:PI))
          group(x,h-.086,back?z-12.3:z,angle,()=>box(0,0,0,Math.hypot(dx,dz)+.03,.172,.394,m.facade))
        }
        const end=j===4,depth=end?12.3:7.29+dz
        wall(signX*c-5.55,zc-depth/2,.182,depth)
        light(x,z-9.81)
      }
    }
    for(const x of [-27,-22,-17,-12.83,13.53,17.1])if(level!==1||x<0)light(x,0)
    for(const unit of room.units)if(unit.level===level){
      const {x,z,w,d,code,kind,label,entry:[,v,,dz]}=unit
      const len=(w-1.747)/2
      for(const s of [-1,1])wall(x+s*(len/2+.8735),v,len,.178)
      group(x,0,v,dz<0?0:PI,()=>{
        for(const s of [-1,1])box(s*.835,1.239,0,.076,2.478,.23,m.wood)
        box(0,2.442,0,1.768,.079,.232,m.wood)
        box(0,(h+2.48)/2,0,1.755,h-2.48,.183,m.plaster)
        box(0,2.843,.11,1.811,.412,.062,0x6f4233)
        sign(label,0,2.843,.149,1.649,.249,'#fff6cc')
      })
      const usable=d-(Math.abs(x+5.55)>24.61?1.92:.52)
      if(code===104){
        b.part('Desk',x-2.071,0,z)
        b.part('Swivel',x-2.071,0,z+.666)
        block(x-2.071,z+.296,.963,1.326)
        b.part('LockerPair',x+2.747,0,z-.959)
        block(x+2.747,z-.959,.896,.524)
      }else group(x,0,z,dz<0?0:PI,()=>{
        furnish(b,{kind:kind==='备课室'?'办公室':kind,w:w-.32,d:usable,code},(a,c,r,t)=>block(x-dz*a,z-dz*c,r,t))
      })
      for(const s of [-1,1])light(x+s*w*.221,z)
    }
  })
  return floors
}

