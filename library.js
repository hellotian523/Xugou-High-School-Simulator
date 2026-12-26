import {rooms,libraryFloors} from './campus.js'

const blue=0x315866,paint=0xc7d9d4,pi=Math.PI

// The open stacks occupy the second storey. Other subdivisions are estimates.
export function libraryRooms(b,floors,{windows,desk,chair,book,lamp}){
  const {box,group,rod,sign,m}=b
  const room=rooms.books
  for(let level=0;level<4;level++)group(0,libraryFloors[level],0,0,()=>{
    const h=Math.min(3.61,libraryFloors[level+1]-libraryFloors[level]-.23)
    const units=room.units.filter(c=>c.level===level)
    function block(x,z,w,d){
      floors[level].push([x-w/2,z-d/2,x+w/2,z+d/2])
    }
    function wall(x,z,w,d){
      if(w<=0||d<=0)return
      box(x,h/2,z,w,h,d,m.plaster)
      box(x,.559,z,w+.008,1.118,d+.008,paint)
      box(x,1.122,z,w+.016,.041,d+.016,blue)
      box(x,.063,z,w+.027,.126,d+.027,m.granite)
      block(x,z,w,d)
    }
    function slab(x,z,w,d,top=h){
      box(x,-.091,z,w,.182,d,m.tile)
      if(top)box(x,top+.073,z,w,.146,d,m.plaster)
    }
    function lampAt(x,z){
      box(x,h-.067,z,1.493,.114,.419,m.metalPanel)
      box(x,h-.128,z,1.384,.027,.324,lamp)
    }
    function door(a,c,z,x,label,side){
      wall((a+x-.81)/2,z,x-.81-a,.156)
      wall((c+x+.81)/2,z,c-x-.81,.156)
      box(x,(h+2.43)/2,z,1.62,h-2.43,.156,m.plaster)
      for(const d of [-1,1])box(x+d*.786,1.214,z,.062,2.428,.191,blue)
      box(x,2.419,z,1.635,.071,.197,blue)
      sign(label,x,2.686,z-.106*side,1.674,.306,'#fff','#264a57').rotation.y=side>0?pi:0
    }
    function stacks(x,z,width){
      block(x,z,width,.496)
      for(const d of [-1,1])box(x+d*(width-.053)/2,1.037,z,.054,2.074,.502,m.metalPanel)
      const colors=[0x476b83,0xebcf93,0x9a4140,0x557969,0xe6e3d7,0x354767]
      for(let j=0;j<=5;j++){
        const y=.138+j*.371
        box(x,y,z,width,.044,.497,m.metalPanel)
        if(j===5)continue
        const n=Math.floor((width-.16)/.107)
        for(let i=0;i<n;i++){
          const H=.211+.024*((3*i+j)%5)
          box(x+(i-(n-1)/2)*.107,y+.023+H/2,z,.098,H,.344,colors[(i+j+level)%6])
        }
      }
    }
    function reading(x,z,width,side=1){
      desk(x,z,width,.879)
      block(x,z,width,.904)
      for(const s of [-1,1]){
        chair(x+s*width*.249,z+.824*side,side<0?pi:0)
        block(x+s*width*.249,z+.824*side,.452,.468)
        book(x+s*width*.253,.799,z,.194,s<0?blue:0xad5336)
      }
    }
    if(level===0||level===2){
      slab(0,0,30.2,15.06)
      windows(0,7.53,pi,30.2,8,.78)
      windows(-.24,-7.53,0,25.2,6,.897)
      windows(15.1,0,-pi/2,15.06,4,.76)
      wall(-15.1,3.01,.167,9.04)
      wall(-15.1,-6.01,.167,3.04)
      if(level)wall(-15.1,-3,.167,2.98)
      for(const c of units){
        if(c.code%100>7)continue
        const {x,z,w,d,kind,entry:[,v,,s]}=c
        door(x-w/2,x+w/2,v,x,c.label,s)
        if(s<0||x> -11.3)wall(x-w/2,z,.147,d)
        if(s>0){
          lampAt(x,z-1.92);lampAt(x,z+2.216)
          for(const a of [-1,1])for(const t of [-1,1])reading(x+a*1.815,z+t*1.764,2.345)
          if(kind==='视听教室'){
            box(x-3.631,1.758,z,.076,1.82,4.281,blue)
            box(x-3.574,1.76,z,.045,1.684,4.069,m.black)
          }else stacks(x,z+3.934,4.23)
        }else{
          lampAt(x,z)
          reading(x-2.352,z-.231,2.141)
          stacks(x+2.211,z-.961,2.516)
        }
      }
      wall(12.36,-6.01,.143,3.04)
      for(let i=-3;i<=3;i++)lampAt(i*4.194,-3)
      for(const d of [-1,1])box(0,.005,-3+d*1.224,30.2,.009,.057,blue)
      sign(level?'北楼梯　↑　　东区　→':'北厅　↑　　东区　→',-14,2.638,-4.486,1.92,.344,'#fff','#264a57')
      box(-14,3.214,-4.54,2.069,.827,.089,m.plaster)
    }
    if(!level){
      slab(-14.206,-11.372,2.667,7.684)
      wall(-12.932,-11.372,.14,7.684)
      wall(-14.206,-15.213,2.667,.133)
      for(const d of [-1,1])wall(-15.54,-13.222+d*1.455,.145,1.29)
      wall(-15.54,-9.364,.145,3.67)
      lampAt(-14.206,-9.11)
    }
    // West rooms open off the stair landings, clear of the dome and telescope.
    const west=units.find(c=>c.code%100===8)
    slab(west.x,west.z,west.w,west.d)
    if(level<3)windows(west.x,west.z-west.d/2,0,west.w,2)
    else wall(west.x,west.z-west.d/2,west.w,.158)
    wall(west.x,west.z+west.d/2,west.w,.156)
    wall(-19.96,west.z,.153,west.d)
    for(const d of [-1,1]){
      wall(-15.54,west.z+3.035*d,.161,2.03)
      lampAt(west.x,west.z+d*2.191)
    }
    stacks(west.x,west.z-2.917,3.087)
    reading(west.x,west.z+2.589,2.398,-1)
    if(!level)sign(west.label,-15.426,2.67,west.z,1.542,.299,'#fff','#264a57').rotation.y=pi/2
    const east=units.find(c=>c.code%100===9)
    if(level<2)slab(10.49,-12.445,9.2,9.83)
    else{
      slab(10.49,-8.57,9.2,2.08)
      slab(11.84,-13.485,6.5,7.75)
      slab(7.24,-16.385,2.7,1.95)
      if(level===2)slab(7.24,-12.51,2.7,5.8,0)
      else box(7.24,h+.073,-12.51,2.7,.146,5.8,m.plaster)
    }
    if(level<3)windows(10.49,-17.36,0,9.2,3,.91)
    else{
      wall(10.49,-17.36,9.2,.183)
      wall(10.49,-7.53,9.2,.179)
    }
    wall(5.89,-12.445,.163,9.83)
    wall(15.09,-12.445,.163,9.83)
    if(level!==3)door(8.59,15.09,-8.98,13.36,east.label,-1)
    // On 4F the stair opens directly into the north end of the reading room.
    if(level===3){
      wall(8.59,-12.195,.159,6.43)
      wall(7.24,-9.61,2.7,.139)
      box(8.59,2.744,-16.385,.16,.561,1.95,m.plaster)
      sign(east.label,8.497,2.684,-16.28,1.428,.297,'#fff','#264a57').rotation.y=-pi/2
    }else if(level===2)wall(8.59,-13.17,.159,8.38)
    else{
      wall(8.59,-13.17,.159,8.38)
      stacks(7.24,-15.44,2.038)
      lampAt(7.24,-12.542)
    }
    if(level===2){
      const {at,start,count}=room.eastLink
      const rise=libraryFloors[3]-libraryFloors[2],length=start-at
      for(let i=0;i<count;i++){
        const z=start-length*(i+.5)/count,y=rise*(i+.5)/count
        box(7.24,y-.136,z,2.706,.272,length/count+.002,m.granite)
        box(7.24,y+.005,z+.096,2.581,.011,.023,m.trim)
      }
      for(const d of [-1,1]){
        const x=7.24+d*1.121
        rod([x,1.02,start],[x,1.02+rise,at],.046,m.wood)
        for(let j=0;j<=8;j++)rod([x,rise*j/8,start-length*j/8],[x,1.02+rise*j/8,start-length*j/8],.023,m.steel)
      }
      box(7.24,3.158,-8.901,2.67,.899,.14,m.plaster)
      sign('4F  教师阅览室',7.24,2.985,-8.818,1.744,.321,'#fff','#264a57')
    }
    lampAt(11.841,-11.39);lampAt(11.841,-15.603)
    for(const z of [-11.465,-14.54])reading(10.72,z,2.986)
    if(level<3)stacks(11.79,-16.89,4.342)
  })
}
