import * as T from 'three'
import {drawn,seeded} from './model.js'
import {rooms,libraryFloors} from './campus.js'
import {schoolFlights} from './classes.js'

const {PI,sin,cos}=Math,book=rooms.books
const {stars,scope}=book.spots
const blue=0x244763,edge=0x55616a

// An equidistant disc keeps the projector image continuous at the zenith.
function projection(b){
  const random=seeded(1862)
  const map=drawn(2048,2048,c=>{
    c.translate(1024,1024)
    const sky=c.createRadialGradient(0,0,0,0,0,1024)
    sky.addColorStop(0,'#060b22');sky.addColorStop(.72,'#10264e')
    sky.addColorStop(.94,'#214968');sky.addColorStop(1,'#71545f')
    c.fillStyle=sky;c.fillRect(-1024,-1024,2048,2048)
    function glow(x,y,r,color){
      const gradient=c.createRadialGradient(x,y,0,x,y,r)
      gradient.addColorStop(0,color);gradient.addColorStop(1,'rgba(38,80,155,0)')
      c.fillStyle=gradient;c.fillRect(x-r,y-r,r*2,r*2)
    }
    c.globalCompositeOperation='lighter'
    for(let i=0;i<1200;i++){
      const x=random()*2180-1090,y=x*.83+sin(x*.006)*76+(random()+random()-1)*363
      glow(x,y,random()*96+15,i%3?'#628ac709':'#be769a0d')
    }
    for(let i=0;i<14700;i++){
      const x=random()*2048-1024,y=i%3?random()*2048-1024:x*.83+(random()-random())*313
      const r=random()**5*1.8+.48
      if(r>2.123)glow(x,y,10,'#8dc2ff85')
      c.fillStyle=['#ffe1bd95','#abcaf179','#e1eeff8a','#cddeffbb'][i%4]
      c.fillRect(x-r/2,y-r/2,r,r)
    }
    c.globalCompositeOperation='source-over'
    function chart(points,back){
      c.lineWidth=1.85;c.strokeStyle='#b6d8fcc2'
      c.beginPath()
      for(const [x,y] of [...points,points[back]])c.lineTo(x,y)
      c.stroke()
      c.font='500 21px "Microsoft YaHei",sans-serif';c.textAlign='center'
      for(const [x,y,name,dy] of points){
        glow(x,y,29,'#81c5ff')
        c.fillStyle='#fff7df'
        c.beginPath();c.arc(x,y,5.2,0,PI*2);c.fill()
        c.fillText(name,x,y+dy)
      }
    }
    chart([[-221,559,'摇光',-18],[-141,521,'开阳',-18],[-63,541,'玉衡',-18],
      [5,587,'天权',-18],[25,672,'天玑',35],[169,689,'天璇',35],[210,592,'天枢',-18]],3)
    c.rotate(PI)
    chart([[-168,509,'天津四',-19],[129,547,'织女星',-19],[-12,799,'牛郎星',35]],0)
  })
  const dome=new T.SphereGeometry(3.945,96,48,0,2*PI,0,PI/2)
  const {position,uv}=dome.attributes
  for(let i=0;i<uv.count;i++){
    const x=position.getX(i),z=position.getZ(i),r=Math.hypot(x,z)
    const k=Math.atan2(r,position.getY(i))/(PI*(r||1))
    uv.setXY(i,.5-x*k,.5-z*k)
  }
  b.put(dome,new T.MeshBasicMaterial({map,side:T.BackSide,toneMapped:false}),0,2.438,0,null,false)
}

function planetarium(b,solid){
  const {box,group,m,part,cylinder,shade,sign}=b
  const amber=new T.MeshBasicMaterial({color:0xffc584})
  const floor=m.canvas.clone();floor.color.setHex(0x42495e)
  const panel=m.canvas.clone()
  panel.color.setHex(0x485671)
  for(const surface of [floor,panel]){
    surface.map=surface.bumpMap=m.canvas.map.clone()
    surface.map.repeat.set(...(surface===floor?[33,33]:[2,10]))
  }
  const labels=new T.MeshStandardMaterial({roughness:.54,map:drawn(1600,48,c=>{
    c.fillStyle='#243344';c.fillRect(0,0,1600,48)
    c.font='bold 32px Arial';c.textAlign='center';c.textBaseline='middle'
    c.lineWidth=3;c.fillStyle=c.strokeStyle='#fbe9b7'
    for(let i=0;i<20;i++){
      c.strokeRect(80*i+2,2,76,44)
      c.fillText(String(i+1).padStart(2,'0'),80*i+40,26)
    }
  })})
  panel.emissive.setHex(0xffd3a1)
  panel.emissiveMap=drawn(32,384,c=>{
    const fade=c.createLinearGradient(0,0,0,384)
    fade.addColorStop(0,'#af956d');fade.addColorStop(.067,'#5e4937')
    fade.addColorStop(.24,'#221c18');fade.addColorStop(.52,'#070607')
    c.fillStyle=fade;c.fillRect(0,0,32,384)
  })
  cylinder(0,-.098,0,4.014,.196,floor,4.014,72)
  projection(b)
  for(let i=0;i<56;i++)group(0,0,0,PI*2*(i+.5)/56,()=>{
    box(0,2.417,3.974,.453,.108,.132,edge)
    if(i===26||i===27||i===28||i===29)return
    box(0,1.18,4.022,.457,2.375,.098,0x1b2130)
    box(0,1.19,3.963,.431,2.29,.056,panel)
    box(0,.398,3.921,.444,.796,.067,m.slats)
    box(0,.812,3.894,.444,.034,.036,m.gold)
    box(0,2.326,3.912,.449,.068,.096,m.black)
    box(0,2.335,3.857,.444,.015,.013,amber)
    if(i%4===1){
      box(0,.205,3.867,.195,.118,.046,m.black)
      box(0,.201,3.838,.149,.029,.012,amber)
    }
  })
  box(0,2.318,-3.912,1.78,.291,.112,edge)
  sign('安 全 出 口',0,2.305,-3.85,.871,.179,'#e8ffef','#006944','Microsoft YaHei',true)
  let number=0
  for(const d of [-1,1]){
    box(d*.857,1.09,-3.886,.079,2.18,.15,m.steel)
    for(let j=0;j<12;j++)box(d*1.202,.007,(j-5.5)*.515,.026,.012,.203,amber)
    for(const z of [-2.018,-.731,.556,1.843]){
      const n=Math.abs(z)>1?2:3
      for(let i=0;i<n;i++){
        const x=d*(1.714+.644*i),offset=z+.084*i
        group(x,0,offset,PI+.128*d,()=>{
          part('DomeSeat',0,0,0)
          const uv=b.plane(0,.914,.424,.123,.074,labels,[.374,0,0]).geometry.attributes.uv
          for(let k=0;k<uv.count;k++)uv.setX(k,(number+uv.getX(k))/20)
          number++
        })
        shade(x,offset,1.09,1.31)
      }
      const a=stars.x+d*1.384,c=stars.x+d*(2.046+.644*(n-1))
      solid.push([Math.min(a,c),stars.z+z-.51,Math.max(a,c),stars.z+z+.455])
    }
  }
  cylinder(0,.038,0,.475,.076,m.granite,.465,48)
  cylinder(0,.042,0,.477,.011,amber,.477,48)
  const projector=part('StarProjector',0,.076,0)
  for(const lens of projector.children)if(lens.material.name==='optic'){
    lens.material=lens.material.clone()
    lens.material.emissive.setHex(0x84c8ff)
    lens.material.emissiveIntensity=2
  }
  shade(0,0,2.2,2.2)
  solid.push([stars.x-.48,stars.z-.48,stars.x+.48,stars.z+.48])
}

function observatory(b,solid){
  const {box,part,cylinder,shade,sign,group,put,m,rod}=b
  const radius=2.714,base=2.646,slit=.411
  cylinder(0,-.096,0,2.79,.192,m.tile,2.79,64)
  // The slit and the tube share the bearing of the tracks on the outside dome.
  group(0,base,0,-.83,()=>{
    const theta=Math.acos(slit/radius)
    const shell=new T.MeshStandardMaterial({color:0xcdd5dc,metalness:.21,roughness:.52,side:T.DoubleSide})
    function skin(angle,arc,v,h){
      const g=new T.SphereGeometry(radius,56,32,angle,arc,v,h)
      put(g,shell,0,0,0,[0,0,-PI/2])
    }
    skin(-PI/2,PI,0,theta)
    skin(-PI/2,PI,PI-theta,theta)
    skin(.063,PI/2-.063,theta,PI-2*theta)
    for(const d of [-1,1]){
      for(const x of [.412,1.24,1.98,2.46]){
        const r=Math.sqrt(radius**2-x*x)-.02
        put(new T.TorusGeometry(r,.044,8,64,PI),edge,d*x,0,0,[0,PI/2,0])
      }
    }
    for(let i=1;i<8;i++){
      const a=i*PI/8
      for(const d of [-1,1]){
        const arc=d>0?theta:PI-theta
        put(new T.TorusGeometry(radius-.022,.026,7,30,i<=4?theta:PI/2),edge,0,0,0,
          [a-PI/2,0,d>0?0:i<=4?arc:PI/2])
      }
    }
    box(0,radius-.075,.191,slit*2,.073,.123,m.steel)
    part('Refractor',-.239,-base+.064,0)
    cylinder(-.239,-base+.032,0,.498,.064,edge,.478,48)
    shade(-.239,0,2.14,2.14,-base+.009)
  })
  const x=scope.x,z=scope.z
  solid.push([x-.975,z-.687,x+.571,z+.758],[x+.32,z-.718,x+.769,z-.309])
  for(let i=0;i<32;i++)group(0,0,0,PI/2+(i+.5)*PI/16,()=>{
    box(0,base-.012,2.761,.556,.189,.229,edge)
    box(0,base-.156,2.716,.548,.056,.155,m.steel)
    if(i<2||i>29)return
    box(0,1.274,2.791,.553,2.552,.143,m.plaster)
    box(0,.477,2.691,.533,.954,.063,m.wood)
    box(0,.96,2.666,.529,.046,.089,edge)
    box(0,.065,2.644,.527,.131,.057,m.granite)
    if(i%4===1){
      box(0,2.36,2.65,.194,.17,.197,m.black)
      rod([-.113,2.354,2.575],[.113,2.354,2.575],.063,m.steel)
      box(0,2.224,2.645,.349,.073,.117,m.head)
    }
  })
  for(const d of [-1,1])box(2.597,1.17,d*.96,.16,2.34,.143,edge)
  box(2.61,2.372,0,.151,.362,2.01,edge)
  sign('北楼梯　↑',2.525,2.367,0,.94,.199,'#ffffff','#294864').rotation.y=-PI/2
  // The controller is recessed into the curved wall on the west side.
  box(-2.515,1.307,0,.209,.687,.79,edge,.022)
  box(-2.401,1.314,0,.034,.61,.728,0xe0e1d7)
  sign('圆顶控制',-2.38,1.509,0,.55,.112,'#263441').rotation.y=PI/2
  for(let i=0;i<3;i++){
    const z=(i-1)*.222
    rod([-2.389,1.316,z],[-2.351,1.316,z],.063,m.black)
    rod([-2.351,1.316,z],[-2.32,1.316,z],.042,i===1?m.red:0x278476)
    sign(['右转','停止','左转'][i],-2.378,1.163,z,.145,.07,'#263441').rotation.y=PI/2
  }
  solid.push([x-2.65,z-.421,x-2.323,z+.421])
}

export function astronomy(b,solids,lamp,glass){
  const {group,box,sign,m,rod}=b
  const floors=[solids,[],[],[]]
  const {start,mid,run,count,landing}=book.stairs
  const back=start+run*count+landing,west=-15.54,center=(west+start)/2
  const south=mid+1.83,top=libraryFloors[4]+2.92
  function wall(x1,x2,z,y,h){
    if(x2<=x1)return
    box((x1+x2)/2,y+h/2,z,x2-x1,h,.162,m.plaster)
  }
  function portal(x,z,yaw,title){
    group(x,0,z,yaw,()=>{
      for(const d of [-1,1])box(d*.804,1.215,0,.069,2.43,.198,edge)
      box(0,2.43,0,1.674,.07,.198,edge)
      sign(title,0,2.677,.107,1.421,.248,'#fff7da','#25495e')
    })
  }
  box(back+.085,top/2,mid,.17,top,3.999,m.plaster)
  wall(west,back,mid-1.911,0,top)
  box((west+back)/2,top+.08,mid,back-west,.16,3.84,m.plaster)
  box((start+back)/2,-.103,mid,back-start,.206,3.661,m.granite)
  for(const [i,y] of libraryFloors.slice(1).entries())group(0,y,0,0,()=>{
    const h=(libraryFloors[i+2]??top)-y
    box(center,-.098,mid,start-west,.196,3.66,m.tile)
    if(i<3){
      group(0,0,mid,0,()=>schoolFlights(b,book.stairs,i+2,h))
      for(const d of [-1,1])box(west-.082,h/2,mid+d*1.396,.164,h,1.184,m.plaster)
      box(west-.082,(h+2.43)/2,mid,.164,h-2.43,1.614,m.plaster)
      portal(west,mid,PI/2,book.units.find(c=>c.level===i+1&&c.code%100===8).label)
      sign((i+2)+'F',west+.024,1.69,mid+1.328,.794,.54,'#365266').rotation.y=PI/2
    }else{
      for(const d of [-1,1])box(west-.08,h/2,mid+d*1.347,.16,h,1.04,m.plaster)
      box(west-.08,(h+2.418)/2,mid,.16,h-2.418,1.66,m.plaster)
      portal(west,mid,PI/2,'天 文 观 测 室')
      box(-15.74,-.105,mid,.442,.202,1.93,m.tile)
      for(const d of [-1,1])box(-15.747,1.29,mid+.914*d,.448,2.59,.138,m.plaster)
      box(-15.748,2.61,mid,.452,.173,1.918,m.plaster)
    }
    if(i===0||i===3){
      const d=i===0?-1:1
      for(let j=0;j<=10;j++)rod([start,0,mid+d*(.092+j*.166)],[start,1.02,mid+d*(.092+j*.166)],.018,m.steel)
      rod([start,.976,mid-d*.089],[start,1.02,mid+d*.092],.042,m.wood)
      rod([start,1.02,mid+d*.092],[start,1.02,mid+d*1.79],.042,m.wood)
    }
    const ceiling=i===3?h:h-.201
    box(center,1.543,mid-1.789,1.814,.681,.064,blue,.034)
    sign(['天文天象馆　→','球幕厅　→','观测室　→','←　天文观测室'][i],center,1.634,mid-1.75,1.57,.235,'#fff7ea')
    sign(['经北楼梯上楼','请再上一层','请再上一层','下楼去球幕厅'][i],center,1.377,mid-1.75,1.041,.151,'#d7e4ef')
    box(center,ceiling-.044,mid,.472,.077,1.02,lamp)
    if(i===3)wall(west,back,south+.081,0,h)
    else{
      const x=i===2?stars.x:-14.205,end=i===2?-2.446:-7.53
      const title=['开 架 借 阅 室','三 层 研 读 区','天 象 球 幕 厅'][i]
      wall(west,x-.818,south+.081,0,h)
      wall(x+.818,back,south+.081,0,h)
      wall(x-.818,x+.818,south+.081,2.429,h-2.429)
      portal(x,south+.081,PI,title)
      // Stop the upper glazing before the curved screen. Only the threshold crosses its rim.
      const len=end-south-(i===2?.31:0),z=south+len/2
      box(x,-.091,(south+end)/2,2.153,.182,end-south,i===2?m.wood:m.tile)
      box(x,2.954,z,2.173,.168,len,m.plaster)
      for(const d of [-1,1]){
        const u=x+d*.996
        if(i!==2)box(u,1.454,z,.159,2.908,len,m.plaster)
        else{
          box(u,.44,z,.162,.88,len,m.plaster)
          box(u,2.72,z,.166,.377,len,m.plaster)
          box(u-.047*d,.882,z,.232,.051,len,m.granite)
          box(u,1.697,z,.016,1.69,len,glass)
          for(let j=0;j<=8;j++)box(u,1.706,south+j*len/8,.134,1.666,.078,edge)
          for(const y of [.934,2.137,2.527])box(u,y,z,.099,.047,len,edge)
        }
        box(x+d*.903,.073,z,.052,.146,len,m.granite)
      }
      for(let p=south+1;p<end;p+=2.266)box(x,2.832,p,.825,.089,.184,lamp)
      if(i===2){
        sign('北楼梯　↑',x,2.638,south+.173,1.24,.25,'#fff','#244763')
        box(x,2.625,end-.323,2.085,.81,.25,edge)
        box(x,2.328,end-.17,1.915,.196,.377,edge)
        sign('天 象 球 幕 厅',x,2.636,end-.454,1.752,.248,'#fff4ca').rotation.y=PI
      }else portal(x,end,PI,title)
    }
  })
  // The external school shell is hidden inside. Keep the visible roof below the bridge windows.
  box(-2.247,8.499,-.991,35.51,.134,15.932,m.masonry)
  box(-13.778,8.824,.127,12.51,.516,14.747,m.facade)
  box(stars.x,9.208,stars.z,8.12,.278,8.12,m.trim)
  b.put(new T.SphereGeometry(4.24,64,32,0,2*PI,0,PI/2),m.steel,stars.x,libraryFloors[3]+2.36,stars.z)
  for(const d of [-1,1])box(-2.247,8.721,-.991+d*7.906,35.51,.41,.18,m.trim)
  group(stars.x,libraryFloors[3],stars.z,0,()=>planetarium(b,floors[2]))
  group(scope.x,libraryFloors[4],scope.z,0,()=>observatory(b,floors[3]))
  return floors
}
