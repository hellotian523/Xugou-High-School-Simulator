import * as T from 'three'
import {artsRise} from './campus.js'
import {drawn} from './model.js'

const {PI}=Math
const ivory=0xede6d7,oak=0x904731,walnut=0x663323
const houseWidth=28.93

function orchestra(b,block){
  const {box,m,part,plane}=b
  // Rows descend towards the apron. Flat landings meet the doors at both ends.
  const length=Math.hypot(20.2,1.6),slope=-Math.atan2(1.6,20.2)
  box(-12.6,1.51,0,2.1,.18,houseWidth,m.tile)
  box(-1.45,.71,0,length,.1794,houseWidth,m.tile).rotation.z=slope
  box(10.274,-.09,0,3.249,.18,houseWidth,m.tile)
  const numbers=drawn(2048,128,(c,w,h)=>{
    c.font='bold 35px Arial';c.textAlign='center';c.textBaseline='middle'
    c.fillStyle=c.strokeStyle='#242f51';c.lineWidth=2.8
    for(let n=0;n<38;n++){
      const x=(n%19+.5)*w/19,y=(Math.floor(n/19)+.5)*h/2
      c.beginPath();c.arc(x,y,27,0,2*PI);c.stroke()
      c.fillText(n+1,x,y+1)
    }
  })
  const marks=new T.MeshStandardMaterial({map:numbers,alphaTest:.36,roughness:.83})
  const shade=new T.MeshBasicMaterial({map:drawn(256,64,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    for(const [stop,alpha] of [[0,0],[.31,.41],[.5,.61],[.69,.41],[1,0]])g.addColorStop(stop,'rgba(37,24,35,'+alpha+')')
    c.fillStyle=g;c.fillRect(0,0,w,h)
    c.globalCompositeOperation='destination-in'
    const fade=c.createLinearGradient(0,0,w,0)
    for(const [stop,color] of [[0,'transparent'],[.074,'black'],[.926,'black'],[1,'transparent']])fade.addColorStop(stop,color)
    c.fillStyle=fade;c.fillRect(0,0,w,h)
  }),transparent:true,depthWrite:false})
  const pitch=.562,step=.96
  for(let r=0;r<20;r++){
    const x=7.95-r*step-(r>=10?1.08:0),y=artsRise(x,0)
    // Central block uses odd numbers on one side of the axis, even on the other.
    for(const [middle,count] of [[-9.238,11],[0,16],[9.238,11]]){
      const width=pitch*count
      for(let i=0;i<=count;i++){
        const z=middle+i*pitch-width/2
        part('HouseArm',x,y,z,-PI/2)
        if(i===count)break
        const v=z+pitch/2
        part('HouseSeat',x,y,v,-PI/2)
        const n=middle?16+2*(middle<0?count-1-i:i)+(v>0?0:1):2*Math.floor(Math.abs(i-7.5))+(v>0?0:1)
        for(const d of [-1,1]){
          const face=[0,d*PI/2,d>0?.18:.079,'ZYX']
          const uv=plane(x-(d>0?.129:.288),y+.898,v,.128,.076,marks,face).geometry.attributes.uv
          for(let k=0;k<uv.count;k++)uv.setXY(k,(n%19+uv.getX(k))/19,(1-Math.floor(n/19)+uv.getY(k))/2)
        }
      }
      plane(x,y+.012,middle,width+.87,1.073,shade,[-PI/2,PI/2,slope,'ZYX'])
      block(x,middle,.556,width+.063)
    }
  }
}

function stage(b,block){
  const {box,group,part,sign,m,rod,shade}=b
  const boards=drawn(1024,1024,(c,w,h)=>{
    c.drawImage(m.desk.map.image,0,0,w,h)
    for(let j=0;j<16;j++){
      const y=j*64
      c.fillStyle='rgba(122,53,20,'+(.19+.024*(j*7%5))+')'
      c.fillRect(0,y,w,64)
      c.fillStyle='#60321183'
      c.fillRect(0,y,w,2);c.fillRect(j*383%w,y,1.7,64)
      c.fillStyle='#ffe2a447';c.fillRect(0,y+2,w,1.5)
    }
  })
  boards.wrapS=boards.wrapT=T.RepeatWrapping
  const floor=new T.MeshStandardMaterial({map:boards,roughness:.37,bumpMap:boards,bumpScale:.004})
  floor.userData.tile=3.968
  // Local +Z points at the audience. X is the long dimension of the stage.
  group(11.9,0,0,-PI/2,()=>{
    box(0,.383,-4.389,28.903,.766,8.778,oak)
    box(0,.832,-4.349,28.924,.136,8.824,floor)
    box(0,.762,.039,16.78,.069,.125,walnut)
    box(0,.043,.013,16.709,.086,.066,m.granite)
    for(let i=-15;i<=15;i++)box(i*.545,.409,.001,.01,.625,.009,oak)
    for(let i=-3;i<=3;i++){
      const u=2.12*i
      box(u,.366,.019,1.084,.437,.045,walnut)
      box(u,.366,.051,.975,.349,.035,m.black)
      for(let j=0;j<15;j++)box(u+(j-7)*.061,.366,.084,.03,.331,.059,m.steel)
    }
    // Overlap the pools from the lighting bar without adding per-pixel lights.
    const pool=drawn(128,128,c=>{
      const g=c.createRadialGradient(64,64,0,64,64,64)
      g.addColorStop(0,'#fff6e8');g.addColorStop(.47,'#fff0e3a1');g.addColorStop(1,'#fff0e300')
      c.fillStyle=g;c.fillRect(0,0,128,128)
    })
    const wash=new T.MeshBasicMaterial({map:pool,transparent:true,blending:T.AdditiveBlending,opacity:.23,depthWrite:false})
    for(let i=-2;i<=2;i++)b.plane(3.04*i,.903,-1.664,6.74,3.387,wash,[-PI/2,0,0])
    for(const d of [-1,1]){
      for(let j=0;j<6;j++){
        const h=.15*(j+1),v=1.65-.3*j
        box(d*9.673,h/2,v,2.556,h,.302,m.wood)
        box(d*9.673,h-.015,v,2.556,.032,.32,floor)
        box(d*9.673,h+.004,v+.119,2.362,.005,.024,m.granite)
      }
      for(const v of [.172,.911,1.65])rod([10.99*d,.89-v*.5,v],[10.99*d,1.82-v*.5,v],.024,m.steel)
      rod([10.99*d,1.907,-.17],[10.99*d,.906,1.839],.031,m.steel)
      // Leave a passage behind the monitors, then turn between the first two legs.
      box(d*11.212,7.345,-1.383,6.535,7.391,.352,m.wood)
      box(d*12.564,4.952,-3.903,3.594,8.233,.142,0x19161a)
      box(d*8.551,2.254,-1.383,1.208,2.816,.352,m.wood)
      box(d*12.599,2.254,-1.383,3.763,2.816,.352,m.wood)
      for(let i=0;i<10;i++)box(d*(8.417+.591*i),7.215,-1.154,.018,7.155,.136,oak)
      box(d*7.997,5.81,-1.203,.248,9.96,.466,walnut)
      box(d*8.227,5.814,-1.167,.227,9.936,.526,oak)
      for(const v of [-3.42,-4.85,-6.2]){
        part('Leg',d*7.744,.912,v,d*.083)
        box(d*9.73,4.858,v-.148,4.247,7.9,.124,0x121717)
      }
      part('Wedge',d*7.468,.902,-.526,d*.543)
      shade(d*7.468,-.526,1.61,1.081,.908)
      box(d*8.681,1.731,-.67,.744,1.652,.663,m.black,.04)
      box(d*8.681,1.731,-.324,.691,1.54,.048,0x17191a,.02)
      box(d*8.681,2.339,-.289,.101,.143,.033,m.gold)
      block(12.57,d*8.681,.711,.78)
      block(12.426,d*7.468,.745,.87)
      block(13.23,d*8.555,.506,1.201)
      block(13.23,d*12.61,.506,3.76)
      block(17.107,d*9.372,3.998,4.957)
    }
    box(0,10.014,-1.364,16.29,2.045,.309,m.wood)
    box(0,9.219,-1.018,16.66,.135,.913,walnut)
    box(0,9.397,-1.147,16.964,.152,.565,oak)
    box(0,9.53,-4.66,15.96,1.29,6.6,0x19161a)
    box(0,4.851,-6.84,18.2,8.463,.088,0x351520)
    for(let j=0;j<8;j++){
      const u=(j-3.5)*2.072
      part('Drape',u,.893,-6.535)
      part('Valance',u,7.431,-1.489)
      part('Valance',u,7.448,-4.821)
    }
    box(0,8.609,-1.244,15.75,.959,.046,0xbd1a18)
    sign('徐沟中学　金河中学　学生社团展演',0,8.599,-1.208,14.16,.828,'#fff4cf')
    for(const v of [-1.973,-4.935]){
      rod([-7.762,7.748,v],[7.762,7.748,v],.051,m.black)
      for(let j=-7;j<=7;j++){
        part('StageLamp',j*.905,7.45,v,-j*.054)
        if(j%2===0)box(j*.905,7.315,v+.135,.492,.062,.176,m.head)
      }
    }
    part('StageMic',0,.902,-1.23,PI)
    part('Upright',-4.4,.902,-3.91,.47)
    part('PianoBench',-4.025,.902,-3.172,.47)
    shade(-4.4,-3.91,2.971,1.651,.909)
    shade(-4.025,-3.172,1.61,1.21,.911)
    block(15.81,-4.4,1.241,1.731)
    block(15.072,-4.025,.701,.941)
    shade(0,-1.23,.79,.79,.908)
    block(13.13,0,.283,.283)
  })
}

function auditoriumWalls(b,block){
  const {box,m,group,plane,sign}=b
  const tubes=m.head.clone()
  function banner(message,x,z,y,h,w=.84){
    const map=drawn(128,1536,(c,W,H)=>{
      const sheen=c.createLinearGradient(0,0,W,0)
      for(const [u,color] of [[0,'#9e080b'],[.13,'#cf1916'],[.61,'#c31312'],[1,'#ad1211']])sheen.addColorStop(u,color)
      c.fillStyle=sheen;c.fillRect(0,0,W,H)
      const step=(H-127)/message.length
      c.font='bold '+Math.min(96,Math.floor(step*.92))+'px "KaiTi","Microsoft YaHei",sans-serif'
      c.fillStyle='#fff2db';c.textAlign='center';c.textBaseline='middle'
      ;[...message].forEach((letter,i)=>c.fillText(letter,W/2,63.5+step*(i+.5)))
    })
    plane(x,y,z,w,h,new T.MeshStandardMaterial({map,roughness:.94,emissive:0x260302}))
    for(const d of [-1,1])box(x,y+d*h*.5,z,w+.125,.034,.04,m.steel)
  }
  function doors(x,y,z){
    box(x,y+1.3,z,2.55,2.653,.174,walnut)
    for(const d of [-1,1]){
      box(x+d*.557,y+1.208,z+.098,1.105,2.456,.06,oak)
      box(x+d*.096,y+1.044,z+.143,.091,.387,.025,m.gold)
      box(x+d*.123,y+1.057,z+.184,.198,.041,.088,m.steel)
    }
    sign('安全出口　↑',x,y+2.819,z+.118,.782,.206,'#edf9da','#0e7548','Microsoft YaHei',true)
  }
  for(const d of [-1,1]){
    group(0,0,d*14.405,d<0?0:PI,()=>{
      const messages=['为学生一生奠基','为民族未来负责','厚德笃志博学敏思','校友是学校亮丽的名片','师生情同学情情深似海']
      for(let k=0;k<13;k++){
        const u=-12.62+2.06*k,y=artsRise(u,0)
        box(-d*u,5.414,0,2.054,10.89,.128,ivory)
        for(let j=0;j<6;j++)box(-d*u,1.16+1.604*j,.067,2.045,.011,.017,m.limestone)
        if(k%2===0){
          box(-d*u,5.35,.138,.384,10.678,.153,m.plaster)
          box(-d*u,4.278,.316,.293,.532,.219,m.black,.023)
        }
        if(k<12){
          box(-d*u,y+1.099,.089,2.065,2.26,.061,m.wood)
          box(-d*u,y+2.232,.159,2.076,.094,.109,walnut)
          for(let i=-3;i<=3;i++)box(-d*u+.297*i,y+1.181,.127,.014,2.058,.021,oak)
        }
      }
      for(const x of [-9.51,-1.324,6.913])doors(-d*x,artsRise(x,0),.18)
      for(const [i,x] of [-11.24,-6.63,-3.33,1.747,4.536].entries()){
        const h=9.41-artsRise(x,0)
        banner(messages[i],-d*x,.418,10.233-h/2,h,.901)
      }
    })
    block(-.2,d*14.279,26.59,.49)
  }
  // Rear window wall and the portal at the top of the foyer steps.
  group(-13.6,0,0,PI/2,()=>{
    for(const d of [-1,1]){
      box(d*8.222,2.213,0,12.48,4.512,.255,m.wood)
      box(d*8.222,.795,.113,12.48,1.61,.078,oak)
      box(d*8.225,1.988,.133,12.48,.791,.093,m.plaster)
      box(d*8.236,2.39,.188,12.409,.071,.067,walnut)
      for(let j=0;j<15;j++)box((2.45+j*.79)*d,3.425,.139,.042,2.021,.008,walnut)
      box(d*1.954,3.01,.055,.142,2.886,.443,walnut)
      box(d*2.12,3.038,-.532,.112,2.802,1.246,oak)
      block(-13.6,d*8.243,.421,12.626)
      block(-14.15,d*2.126,1.155,.166)
    }
    sign('安全出口　↓',0,4.816,.228,1.203,.286,'#e6fce7','#12744c','Microsoft YaHei',true)
    box(0,4.592,0,28.966,.414,.424,walnut)
    box(0,7.786,0,28.926,6.286,.105,0x26333b)
    for(let i=-14;i<=14;i++)box(i*1.025,7.701,0,.053,6.138,.196,m.trim)
    for(let j=0;j<4;j++)box(0,4.812+j*1.925,.05,28.83,.05,.107,m.trim)
    const texts=['忆往昔书声朗朗春华秋实','母校恩校友情终生无悔','师生情同学情情深似海',
      '看今朝欢聚一堂群贤毕至','校友是学校亮丽的名片','厚德笃志博学敏思']
    texts.forEach((text,i)=>{
      const u=(i-2.5)*4.46+Math.sign(i-2.5)*.485
      box(u,7.181,.153,1.289,7.245,.183,m.wood)
      banner(text,u,.286,7.004,7.104,1.021)
    })
  })
  box(-.145,11.081,0,27.072,.187,29.004,m.plaster)
  for(let i=0;i<12;i++){
    const x=-12.901+2.161*i
    box(x,10.786,0,.203,.402,28.938,m.trim)
    box(x,10.566,0,.219,.067,28.934,m.steel)
    for(let k=-5;k<=5;k++){
      box(x,10.482,k*2.463,.451,.107,1.306,0xbec2c5)
      for(let j=-1;j<=1;j++)box(x+j*.123,10.417,k*2.463,.072,.043,1.251,tubes)
    }
    for(const z of [-12.7,-8.236,-3.735,3.735,8.236,12.7]){
      box(x+.977,10.867,z,1.027,.302,.587,m.trim)
      for(let l=-3;l<=3;l++)box(x+.977,10.706,z+l*.061,.846,.024,.025,0x81888a)
    }
  }
  return tubes
}

export function theatre(b,block){
  orchestra(b,block)
  stage(b,block)
  return auditoriumWalls(b,block)
}
