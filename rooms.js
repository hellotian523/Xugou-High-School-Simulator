import * as T from 'three'
import {drawn,seeded} from './model.js'
import {entranceHall} from './entry.js'
import {officeInterior} from './office.js'
import {jinheInterior} from './jinhe-interior.js'
import {labInterior} from './labs.js'
import {lessons} from './classes.js'
import {clinicInterior} from './clinic.js'
import {astronomy} from './astronomy.js'
import {libraryRooms} from './library.js'

const pi=Math.PI,frame=0xced2cf,edge=0x878c88,white=0xf1f2f0
export function livingInterior(b,block,key,seated,solids){
  const {box,group,shade,sign,rod,cylinder,ball,plane,put,m}=b
  const rand=seeded(428),hall=key==='hall',books=key==='books'
  const h=hall?4.05:books?3.61:key==='office'?3.36:key==='dorm'?3.04:3.45
  const lamp=new T.MeshStandardMaterial({color:0xf5f8ff,emissive:0xfffaf0,emissiveIntensity:1.37})
  const glass=new T.MeshStandardMaterial({color:0xdaf3fb,roughness:.14,metalness:.28,transparent:true,opacity:.132,depthWrite:false,side:T.DoubleSide})
  function windows(x,z,yaw,width,n,bottom=.93,top=h-.41,mullions=frame,frost=false){
    group(x,0,z,yaw,()=>{
      const spans=Array.isArray(n)?n:null
      const count=spans?spans.length:n,interval=width/count,high=top-bottom,y=bottom+high/2
      const lower=frost ? .407 : 0
      const matte=frost&&new T.MeshStandardMaterial({color:0xafc6c6,roughness:.89,transparent:true,opacity:.855,side:T.DoubleSide,depthWrite:false})
      const clear=frost?glass.clone():glass
      if(frost){clear.roughness=.48;clear.metalness=.04}
      box(0,bottom/2,0,width,bottom,.19,m.plaster)
      box(0,h/2+top/2,0,width,h-top,.19,m.plaster)
      box(0,.074,.101,width,.148,.027,edge)
      box(0,bottom,.046,width,.058,.337,frost?m.granite:m.trim)
      const middle=key==='east'||key==='school'
      // Shared end piers terminate at the room boundary in the middle block.
      const edgeX=width/2+(middle?0:interval*.08)
      let previous=-edgeX
      for(let i=0;i<count;i++){
        const [cx,open]=spans?spans[i]:[(i+.5)*interval-width/2,interval*.84]
        const left=cx-open/2
        box((previous+left)/2,y,0,left-previous,high,.19,m.plaster)
        previous=cx+open/2
        plane(cx,y+lower/2,-.029,open,high-lower,clear)
        if(frost){
          plane(cx,bottom+lower/2,-.029,open,lower,matte)
          box(cx,bottom+lower,.011,open,.047,.08,mullions)
        }
        for(const u of [-.5,-1/6,1/6,.5])box(cx+u*open,y,0,.052,high,.077,mullions)
        for(const f of [0,.71,1])box(cx,bottom+f*high,.011,open,.06,.08,mullions)
        box(cx+(frost?open/6:0),y-.145,.059,.047,.103,.043,edge)
        shade(cx,.13,spans?open:interval*(middle&&(i===0||i===count-1)?1:1.35),.7)
      }
      box((previous+edgeX)/2,y,0,edgeX-previous,high,.19,m.plaster)
    })
  }
  function room(w,d,nx,nz){
    const map=drawn(512,512,c=>{
      c.fillStyle='#85847f';c.fillRect(0,0,512,512)
      for(let i=0;i<4;i++)for(let j=0;j<4;j++){
        c.fillStyle=rand()>.7?'#e7e6e3':'#eeeeeb'
        c.fillRect(i*128+1,j*128+1,126,126)
        c.fillStyle='#fafaf8';c.fillRect(i*128+1,j*128+1,126,1)
      }
    })
    map.wrapS=map.wrapT=T.RepeatWrapping
    const panels=new T.MeshStandardMaterial({map,roughness:.73})
    panels.userData.tile=2.4
    box(0,h+.089,0,w+.2,.18,d+.2,panels)
    for(let i=-nx;i<=nx;i++)for(let j=-nz;j<=nz;j++){
      const x=i*3.6+.3,z=j*3.6+.3
      box(x,h-.009,z,.606,.023,.61,frame)
      box(x,h-.025,z,.549,.013,.546,0x5f6669)
      for(const t of [-.18,0,.18])box(x,h-.034,z+t,.54,.017,.077,lamp)
      for(let l=-3;l<=3;l++)box(x+l*.073,h-.047,z,.012,.029,.542,frame)
    }
  }
  function book(x,y,z,w=.164,color=0x436587){
    box(x,y+.014,z,w,.026,w*1.39,color)
    box(x+.003,y+.014,z+.002,w-.003,.019,w*1.38,0xeee9d9)
  }
  function desk(x,z,w,d=.71){
    box(x,.763,z,w,.058,d,m.desk,.012)
    box(x,.634,z,w-.093,.192,d-.09,frame)
    for(const a of [-1,1])for(const c of [-1,1]){
      box(x+a*(w/2-.08),.344,z+c*(d/2-.071),.046,.688,.046,0x7f8786)
      box(x+a*(w/2-.08),.027,z+c*(d/2-.071),.05,.054,.05,m.black)
    }
    shade(x,z,w*1.5,d*2.25)
  }
  function chair(x,z,yaw,back=true){
    group(x,0,z,yaw,()=>{
      for(const a of [-1,1])for(const d of [-1,1]){
        const height=back&&d===1?.801:.448
        cylinder(.174*a,height/2,.167*d,.014,height,edge)
      }
      box(0,.442,0,.426,.041,.405,m.desk,.017)
      if(back)box(0,.788,.169,.412,.167,.035,m.desk,.014)
      shade(0,0,.916,.838)
    })
  }
  if(key==='jinhe')return jinheInterior(b,{desk,chair,book,lamp,glass},seated)
  if(key==='labs')return labInterior(b,block,{windows,desk,book,lamp,glass})
  if(key==='east'||key==='school'||key==='senior')return lessons(b,block,key,{windows,desk,book,lamp,glass},seated,solids)
  if(key==='clinic')return clinicInterior(b,block,{windows,desk,book,lamp,glass})
  if(key!=='dorm')entranceHall(b,key,lamp,block)
  const westLobby=books?solids.splice(0):null
  if(key==='office')return officeInterior(b,block,{windows,desk,chair,book,lamp,glass})
  if(hall)dining()
  else if(books)stacks()
  else apartment()
  const [width,depth,center]=hall?[30,38,0]:books?[30.2,15.06,0]:[13.89,8.91,1.15]
  const floor=m.tile.clone()
  floor.color.set(hall?0xb4a896:books?0xc4b6a6:0xd5d1c5)
  floor.roughness=hall?.333:.364
  // Bake broad contact shadows into the floor, including the feet of the shelves.
  floor.aoMap=drawn(Math.round(width*35),Math.round(depth*35),(c,w,h)=>{
    c.fillStyle='#f8f8f8';c.fillRect(0,0,w,h)
    c.fillStyle='#353535'
    for(const [x0,z0,x1,z1] of solids){
      const dx=x1-x0,dz=z1-z0
      c.globalAlpha=hall&&dx>2?.274:books&&dz>1?.29:.415
      c.shadowColor='#131313';c.shadowBlur=9
      c.fillRect(w/2+x0*35,h/2+(z0-center)*35,dx*35,dz*35)
    }
    c.globalAlpha=.9;c.shadowBlur=26
    c.strokeStyle='#373737';c.lineWidth=7;c.strokeRect(0,0,w,h)
  })
  floor.aoMap.channel=1;floor.aoMap.colorSpace=T.NoColorSpace
  const slab=box(0,-.08,center,width,.16,depth,floor)
  slab.geometry.setAttribute('uv1',new T.BoxGeometry().attributes.uv)
  if(books){
    const floors=[westLobby,...astronomy(b,solids,lamp,glass)]
    libraryRooms(b,floors,{windows,desk,chair,book,lamp})
    return floors
  }

  function server(z,variant){
    const coat=0xf4f5f1,skin=0xddaa86,apron=variant?0x316669:0x3b6583
    group(-14.307,-.017*variant,z,pi/2,()=>{
      const ell=(x,y,z,a,b,c,m)=>ball(x,y,z,1,m,18).scale.set(a,b,c)
      ell(0,1.173,0,.216,.352,.156,coat)
      cylinder(0,1.447,0,.072,.14,skin)
      box(0,1.183,.145,.282,.434,.05,apron,.024)
      box(0,1.149,.174,.173,.081,.008,0x8eaeaa)
      sign('徐中餐厅',0,1.149,.182,.156,.056,'#172a3c')
      ell(0,1.582,.016,.106,.139,.119,skin)
      ell(0,1.628,-.005,.111,.116,.126,0x272222)
      for(const d of [-1,1]){
        ell(.106*d,1.565,.023,.015,.032,.021,skin)
        ell(.041*d,1.589,.127,.022,.009,.006,0xf2eee7)
        ell(.041*d,1.588,.132,.009,.009,.004,0x211e1a)
        rod([.02*d,1.611,.133],[.065*d,1.615,.112],.005,0x32241e,.003)
        rod([.074*d,1.557,.102],[.116*d,1.587,.019],.003,coat)
        rod([.074*d,1.502,.103],[.116*d,1.548,.019],.003,coat)
        rod([.11*d,1.397,.144],[.101*d,1.476,-.012],.018,apron)
        const hand=[d===1?.302:-.259,d===1?1.309:1.175,d===1?.517:.466]
        const elbow=[d*.256,1.117,.23]
        rod([d*.176,1.365,0],elbow,.095,coat,.073,14)
        ell(elbow[0],elbow[1],elbow[2],.076,.076,.076,coat)
        rod(elbow,hand,.073,coat,.047,14)
        ell(...hand,.051,.054,.071,0xe0dece)
      }
      ell(0,1.535,.113,.098,.064,.042,0xa4cdd6)
      for(let k=-1;k<=1;k++)rod([-.069,1.531+k*.018,.142],[.069,1.531+k*.018,.142],.002,0x79acae)
      cylinder(0,1.704,.001,.124,.144,coat,.142,24)
      ell(0,1.779,0,.144,.04,.144,coat)
      cylinder(0,1.652,0,.134,.021,apron,.134,24)
      rod([.274,1.381,.459],[.396,1.109,.857],.011,m.steel)
      ell(.398,1.117,.86,.067,.021,.085,m.steel)
      cylinder(-.265,1.182,.557,.094,.048,m.trim,.142)
      cylinder(-.265,1.211,.557,.111,.014,0xf6edd7)
    })
  }

  function dining(){
    room(30,38,3,4)
    windows(0,-19,0,30,8)
    windows(15,-2.23,-pi/2,33.54,9)
    block(15,-2.23,.192,33.54)
    block(0,-19,30,.192)
    block(-15,0,.23,33.63)
    for(const d of [-1,1]){
      block(d*9.375,19,11.25,.19)
      block(d*3.708,21.166,.174,4.388)
    }
    for(const d of [-1,1])windows(d*9.375,19,pi,11.25,3)
    box(-15,2,0,.23,4.1,33.63,m.facade)
    box(-14.707,.45,0,.352,.901,33.49,edge)
    box(-14.704,.937,0,.372,.078,33.53,m.steel)
    box(-14.463,2.306,0,.894,.445,33.595,m.steel)
    box(-14.111,2.051,0,.113,.064,33.451,lamp)
    box(-13.38,.494,0,.852,.988,33.46,m.facade)
    box(-13.49,1.006,0,1.376,.067,33.51,m.steel)
    box(-13.04,3.335,0,.233,1.444,33.59,m.plaster)
    block(-13.9,0,2.25,33.56)
    for(const y of [1.055,1.843,2.65])box(-13.114,y,0,.066,.044,33.5,m.steel)
    for(const j of [-5,-3,0,2,5])server(j*2.56,j%2!==0)
    const dishes=new T.MeshBasicMaterial({map:drawn(1024,166,(c,w,h)=>{
      const random=seeded(821)
      c.fillStyle='#285753';c.fillRect(0,0,w,h)
      c.fillStyle='#fff4d8';c.fillRect(6,6,w-12,h-12)
      for(let j=0;j<6;j++){
        const x=(j+.5)*w/6
        for(const [r,color] of [[68,'#a68868'],[65,'#ffffff'],[54,'#bd8731']]){
          c.fillStyle=color;c.beginPath();c.arc(x,83,r,0,2*pi);c.fill()
        }
        for(let k=0;k<81;k++){
          const r=46*Math.sqrt(random()),a=random()*2*pi
          c.fillStyle=['#d14922','#758632','#e1a54b','#efd58a','#784227'][(j+Math.floor(random()*3))%5]
          c.beginPath();c.ellipse(x+Math.sin(a)*r,83+Math.cos(a)*r,6,11,random()*pi,0,2*pi);c.fill()
        }
      }
    })})
    for(let j=-6;j<=6;j++){
      const z=j*2.56
      plane(-12.912,3.367,z,2.54,.413,dishes,[0,pi/2,0])
      for(const t of [-1.28,-.81,.81])box(-13.10,1.844,z+t,.055,1.619,.052,frame)
      plane(-13.108,2.246,z,2.55,.793,glass,[0,pi/2,0])
      for(const t of [-1.03,1.03])plane(-13.102,1.45,z+t,.47,.762,glass,[0,pi/2,0])
      for(const a of [-.98,0,.98]){
        cylinder(-14.697,1.094,z+a,.139,.242,m.steel,.146)
        cylinder(-14.697,1.224,z+a,.162,.023,m.trim,.123)
        cylinder(-14.697,1.248,z+a,.049,.032,m.black)
      }
      for(const t of [-1.18,-.617,0,.617,1.18])box(-13.985,2.287,z+t,.075,.113,.326,m.black)
      sign(['清徐莜面','家常小炒','刀削面'][(j+8)%3],-13.047,1.999,z,.741,.161,'#faf9ed','#943c2d').rotation.y=pi/2
      if(j===3){
        box(-13.046,2.064,z,.087,1.086,1.477,m.trim)
        for(const [i,text] of ['今 日 菜 单','过油肉　　西红柿炒蛋','刀削面　　小米粥','馒头　　　花卷'].entries())
          sign(text,-12.996,2.44-i*.236,z,1.396,.205,i?'#252d2f':'#ffffff',i?'#f3f0db':'#8d2e23').rotation.y=pi/2
      }else{
        sign(String(j+7).padStart(2,'0'),-12.919,2.91,z,.36,.269,'#ffffff','#365e77').rotation.y=pi/2
      }
      for(let k=-1;k<=1;k++){
        const z0=z+k*.456
        box(-13.384,1.058,z0,.46,.066,.39,m.steel,.029)
        box(-13.395,1.095,z0,.397,.013,.329,[0x936030,0x72894d,0xcd9137][k+1],.006)
        for(let f=0;f<45;f++){
          const col=f%6===0?0xb54222:[0xb77538,0x50742e,0xf5ce66][k+1]
          const piece=ball(-13.548+rand()*.296,1.099+rand()*.033,z0+rand()*.258-.129,.03,col,6)
          piece.scale.set(1.432,.56,.811)
          piece.rotation.y=rand()*pi
        }
      }
      for(let k=0;k<6;k++)cylinder(-13.03,1.067+k*.018,z+.996,.101,.026,m.trim,.116)
      for(let k=0;k<4;k++)b.part('LunchTin',-13.426,1.043+k*.044,z-.883,pi/2)
      box(-12.927,1.123,z-.827,.15,.182,.25,m.black,.018)
      box(-12.846,1.148,z-.827,.016,.074,.172,0x48887a)
      sign('请刷卡',-12.834,1.15,z-.827,.124,.044,'#affdd4','#114740','Microsoft YaHei',true).rotation.y=pi/2
      for(let i=-1;i<=1;i++)box(-12.837,1.082,z-.827+i*.044,.011,.016,.027,i===1?0xeca237:0xd4d8dc)
    }
    const tvMap=drawn(384,288,(c,w,h)=>{
      const g=c.createLinearGradient(0,0,0,h)
      g.addColorStop(0,'#0c3879');g.addColorStop(.6,'#62b4d9');g.addColorStop(1,'#8ea2a0')
      c.fillStyle=g;c.fillRect(0,0,w,h)
      for(let i=0;i<3;i++){
        c.fillStyle=['#437591','#255676','#275562'][i]
        c.beginPath();c.moveTo(0,h)
        for(let x=0;x<=w;x+=4)c.lineTo(x,126+i*42+Math.sin(x*.019+i)*37+rand()*13)
        c.lineTo(w,h);c.fill()
      }
      c.fillStyle='#fff';c.font='bold 20px Microsoft YaHei';c.fillText('校园电视台',19,36)
      c.fillStyle='#204a7a';c.fillRect(0,229,w,41)
      c.fillStyle='#f6fbff';c.font='bold 24px Microsoft YaHei';c.fillText('徐中风光   ·   晋水之畔',53,257)
    })
    const screen=new T.MeshBasicMaterial({map:tvMap,color:0xd4deef})
    const standby=new T.MeshStandardMaterial({color:0x151d27,metalness:.46,roughness:.23})
    for(const x of [-7.92,0,7.92])for(const z of [-10.53,-3.51,3.51,10.53]){
      box(x,h/2,z,.57,h,.57,m.plaster)
      box(x,.706,z,.593,1.412,.593,m.facade)
      box(x,.072,z,.618,.144,.618,edge)
      block(x,z,.616,.616);shade(x,z,1.84,1.84)
      if(x>0)continue
      for(const yaw of [0,pi])group(x,0,z,yaw+(x===0?.127:-.174),()=>{
        for(const a of [-.305,.305]){
          rod([a,2.65,.204],[a,2.65,.911],.021,m.black)
          rod([a,2.672,.602],[a,3.21,.25],.016,m.black)
        }
        box(0,2.637,.599,.793,.047,.665,m.black)
        box(0,2.977,.587,.616,.483,.519,m.black,.062)
        box(0,2.975,.816,.79,.637,.307,0x14181a,.045)
        box(0,3.003,.968,.696,.536,.042,0x303738,.019)
        plane(0,3,.994,.635,.483,x===0&&z<0?standby:screen)
        ball(.286,2.714,.974,.012,0xa44827,7)
        rod([-.202,3.124,.411],[-.146,3.519,.282],.012,m.black)
        rod([-.146,3.519,.282],[-.146,4.047,.276],.012,m.black)
      })
    }
    // Pressed steel section from the centre of the dish to the rolled outer rim.
    const dip=new T.BufferGeometry(),positions=[],indices=[],uv=[]
    for(const [w,y] of [[.001,.003],[.097,.003],[.108,.007],[.132,.033],[.143,.039],[.155,.039],[.159,.035]]){
      for(let k=0;k<32;k++){
        const a=k*pi/16,dx=Math.cos(a),dz=Math.sin(a)
        const x=w*Math.sign(dx)*Math.abs(dx)**.38,z=w*.755*Math.sign(dz)*Math.abs(dz)**.38
        const i=positions.length/3,j=k===31?i-31:i+1
        positions.push(x,y,z);uv.push(.5+x*3,.5+z*3)
        if(i>=32)indices.push(i-32,j-32,i,i,j-32,j)
      }
    }
    dip.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    dip.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    dip.setIndex(indices);dip.computeVertexNormals()
    const stainless=new T.MeshStandardMaterial({color:0xd4dadd,roughness:.24,metalness:.73,side:T.DoubleSide})
    const occupied=new Set(['-6,5','2.34,4','2.34,-3','6,1','-2.34,-5','11.75,-2'])
    for(let j=-6;j<=6;j++)if(j)for(const x of [-6,-2.34,2.34,6,11.75]){
      const z=j*2.34
      block(x,z,3.074,1.68);shade(x,z,4.96,2.54)
      box(x,.755,z,3.064,.041,.749,m.trim)
      box(x,.729,z,3.061,.016,.747,frame)
      box(x,.629,z,2.732,.064,.066,m.black)
      const meal=occupied.has(x+','+j)
      for(const side of [-1,1]){
        for(const u of [-1.105,-.367,.367,1.105]){
          const sx=x+u,sz=z+side*.677
          box(sx,.287,z+side*.363,.045,.049,.699,m.black)
          cylinder(sx,.364,sz,.027,.151,m.black,.027,8)
          cylinder(sx,.419,sz,.15,.03,0xb22e0d,.174,20)
          cylinder(sx,.45,sz,.174,.039,0xf24b0f,.168,24)
          if(meal&&u===side*.367)seated.push([sx,sz,side===1?pi:0])
        }
        for(const t of [-1.105,1.105]){
          box(x+t,.358,z+side*.212,.05,.716,.046,m.black)
          box(x+t,.021,z+side*.212,.059,.041,.06,edge)
        }
        if(meal||rand()<.72){
          const tx=x+(meal?.367:1.105)*side,tz=z+.184*side
          const yaw=Math.sin(j+x+side)*.124
          if(meal)put(dip.clone(),stainless,tx,.777,tz,[0,yaw,0])
          else b.part('LunchTin',tx,.777,tz,pi/2+yaw)
          shade(tx,tz,.479,.343,.776)
          if(meal){
            box(tx,.795,tz,.191,.026,.134,0xf1e5be,.011)
            for(let n=0;n<5;n++)ball(tx+.043*Math.sin(n*5),.812,tz+.036*Math.cos(n*5),.024,n%2?0x658742:0xa25224,7)
            cylinder(tx+.271,.813,tz,.056,.075,white,.091)
            cylinder(tx+.271,.851,tz,.079,.003,0xe8c982)
            for(const k of [0,.02])rod([tx-.203,.791,tz-.116+k],[tx-.218,.791,tz+.102+k],.004,m.wood)
          }
        }
      }
    }
    cylinder(-5.38,.855,2.34,.059,.16,0x5c2a14,.056)
    cylinder(-5.38,.943,2.34,.063,.034,m.red)
    cylinder(-5.38,.969,2.34,.024,.019,m.red)
    cylinder(-5.224,.798,2.34,.056,.044,m.trim,.083)
    cylinder(-5.224,.822,2.34,.069,.004,0x492011)
  }

  function stacks(){
    room(30.2,15.06,3,1)
    windows(0,7.53,pi,30.2,8,.78)
    windows(.326,-7.53,0,23.302,6)
    box(12.979,3.02,-7.53,3.112,1.18,.19,m.plaster)
    for(const x of [12.28,14.67])box(x,1.217,-7.53,.852,2.434,.19,m.plaster)
    sign('东区　文献阅览室',13.36,2.796,-7.423,1.584,.288,'#fff','#244763')
    box(-12.355,h/2,-7.53,2.06,h,.19,m.plaster)
    box(-14.205,3.025,-7.53,1.64,1.16,.19,m.plaster)
    sign('天文天象馆　↑',-14.205,2.769,-7.421,1.54,.302,'#faf9ed','#244763')
    box(-15.122,1.801,-.755,.204,3.602,13.55,m.plaster)
    box(-15.012,.082,-.755,.029,.164,13.55,edge)
    sign('借阅处　 →',-14.998,2.117,4.832,1.477,.324,'#fffcf4','#24545a').rotation.y=pi/2
    windows(15.1,0,-pi/2,15.06,4,.76)
    const editions=[
      ['通史','344355'],['文集','e7e1ce'],['汉语词典','ad4733'],['地理','bfd4bb'],
      ['中华诗词','573740'],['散文选刊','eeeeea'],['科学画报','365079'],['辞海','344248'],
      ['文学选读','dadfdc'],['绘画','dfac48'],['小说集','eae8df'],['自然','cedbe3']
    ]
    const copies=editions.map(()=>[])
    const dummy=new T.Object3D()
    const names=['校史资料','中国文学','历史地理','自然科学','古典诗词','工具书']
    for(let row=0;row<6;row++)for(const half of [0,1]){
      const right=-1.96-half*6.39,z=3.46-row*1.72
      const w=5.05,x=right-w/2
      block(x,z,w,.553)
      box(x,.086,z,w,.172,.521,0x9da39d)
      box(x,1.17,z,w,2.066,.032,0x45453d)
      shade(x,z,w*1.44,2.03)
      for(let k=0;k<=5;k++){
        const xx=right-k*w/5
        box(xx,1.113,z,.046,2.226,.548,0xe6e8e5)
        for(const d of [-1,1])box(xx,1.12,z+d*.272,.061,2.22,.028,frame)
        if(!k)continue
        const left=xx+.027
        for(let j=0;j<6;j++)for(const d of [-1,1]){
          const series=rand()<.44?[1,5,8,10][(row+j+k)%4]:Math.floor(rand()*editions.length)
          let p=left
          const setHeight=.208+rand()*.089,uniform=rand()<.74
          while(p<left+.922){
            const width=.021+rand()*.027
            const ht=uniform?setHeight:.178+.121*rand()
            const color=uniform&&rand()<.953?series:Math.floor(rand()*editions.length)
            const tilt=p>left+.64&&rand()<.164?-.222:0
            dummy.position.set(p+width*.5-tilt*ht/2,.174+j*.338+ht*.5,z+d*(.144+rand()*.018))
            dummy.scale.set(width-.001,ht,.169+rand()*.048)
            dummy.rotation.z=tilt
            dummy.updateMatrix()
            copies[color].push(dummy.matrix.clone())
            p+=width-tilt*ht
          }
        }
      }
      for(let j=0;j<=6;j++){
        const y=.157+j*.338
        box(x,y,z,w,.032,.542,0xbec4be)
        for(const d of [-1,1])box(x,y-.004,z+.269*d,w,.04,.011,0xd2d5d0)
      }
      box(right+.019,1.11,z,.051,2.219,.556,m.trim)
      cylinder(right+.051,2.119,z-.145,.078,.012,0xc43133,.078,24).rotation.z=pi/2
      sign(String(2*row+half+1).padStart(2,'0'),right+.059,2.119,z-.145,.116,.079,'#fff').rotation.y=pi/2
      sign(names[row],right+.05,1.842,z,.377,.091,'#303432','#eee9dc').rotation.y=pi/2
      box(x+1.21,2.275,z+.152,.684,.143,.023,m.cream)
      sign(names[row],x+1.21,2.279,z+.167,.627,.117,'#883424','#ece0cb')
      if(!half&&(row===0||row===4)){
        box(right+.055,1.509,z,.033,.457,.343,m.desk,.012)
        sign(row?'诗词选':'徐中校史',right+.073,1.56,z,.301,.114,'#8c3026','#f4e8ce','STKaiti').rotation.y=pi/2
      }
    }
    // One instanced draw per spine design keeps the shelves three-dimensional at arm's length.
    editions.forEach(([title,bg],i)=>{
      const map=drawn(64,448,(c,w,h)=>{
        c.fillStyle='#'+bg;c.fillRect(0,0,w,h)
        const light=[1,3,5,8,9,10,11].includes(i)
        c.fillStyle=light?'#343433':'#f5edd4'
        c.fillRect(2,30,w-4,3);c.fillRect(2,275,w-4,3)
        if(light){
          c.fillStyle=['#922536','#508779','#314492'][i%3]
          c.fillRect(0,37,w,22);c.fillRect(0,289,w,7)
        }
        c.textAlign='center';c.font='bold 37px SimSun'
        Array.from(title).forEach((t,j)=>c.fillText(t,32,91+46*j))
        c.font='bold 20px serif';c.fillText('· '+(i+1)+' ·',32,257)
        c.fillStyle='#f2f1e4';c.fillRect(0,312,w,65)
        c.fillStyle='#333331';c.font='15px monospace';c.fillText('I'+(32+i),32,336)
        c.fillText('0'+(25+i),32,361)
        const g=c.createLinearGradient(0,0,w,0)
        g.addColorStop(0,'#0c091055');g.addColorStop(.16,'#ffffff26');g.addColorStop(.74,'#ffffff00');g.addColorStop(1,'#15100d77')
        c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#19181847';c.fillRect(0,h-7,w,7)
      })
      const batch=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({map,roughness:.68}),copies[i].length)
      copies[i].forEach((matrix,n)=>batch.setMatrixAt(n,matrix))
      batch.receiveShadow=true
      b.root.add(batch)
    })
    box(0,.476,-5.98,3.29,.953,.782,frame)
    box(0,.967,-5.98,3.426,.074,.89,m.desk,.02)
    box(0,.471,-5.573,3.208,.789,.043,m.wood)
    block(0,-5.98,3.43,.908)
    sign('借 阅 处',0,.581,-5.548,1.23,.262,'#fff6e2')
    box(.97,1.166,-5.964,.104,.336,.112,m.black)
    box(.97,1.376,-5.899,.529,.354,.056,m.black,.022)
    for(let i=0;i<4;i++)book(-1.14,1.005+.027*i,-5.88,.226,i%2?0x834637:0x648379)
    book(-.141,1.005,-5.929,.27)
    box(-.141,1.034,-5.929,.252,.002,.352,m.trim)
    for(let i=0;i<15;i++)box(-.141,1.036,-6.067+i*.021,.217,.001,.001,edge)
    rod([-.249,1.044,-6.013],[-.207,1.044,-5.848],.006,m.black)
    b.part('Swivel',.668,0,-6.843,pi)
    block(.668,-6.843,.617,.616)
    shade(.668,-6.843,1.186,1.111)
    for(const x of [1.381,-.794]){
      box(x,1.021,-5.769,.246,.032,.153,0x314c53,.013)
      box(x,1.072,-5.769,.179,.082,.121,0x596565,.013)
      box(x,1.115,-5.769,.134,.013,.089,0x18313a)
      box(x,1.13,-5.769,.109,.012,.008,m.red)
    }
    cylinder(.29,1.077,-5.918,.048,.144,m.red)
    for(let j=-2;j<=2;j++)rod([.29+j*.014,1.079,-5.918],[.29+j*.025,1.229+j*.007,-5.918+j*.012],.0052,m.black)
    group(2.37,0,-5.771,.097,()=>{
      for(const d of [-1,1]){
        rod([d*.433,1.005,-.231],[d*.433,1.005,.231],.021,m.steel)
        for(const s of [-1,1]){
          cylinder(d*.433,.551,s*.231,.019,.908,m.steel)
          cylinder(d*.433,.062,s*.231,.061,.043,m.black,.061,14).rotation.z=pi/2
        }
      }
      for(const y of [.178,.551,.899]){
        box(0,y,0,.883,.035,.462,0x67888a)
        box(0,y+.049,-.211,.899,.105,.026,0x67888a)
        for(let j=0;j<8;j++)book(j%2?.198:-.199,y+.018+Math.floor(j/2)*.028,.02,.226,[0x82553d,0xe3cc92,0x607675][j%3])
      }
      shade(0,0,1.833,1.156)
    })
    block(2.37,-5.771,1.028,.628)
    const monitors=['电子检索','视听阅览'].map((title,i)=>{
      const map=drawn(576,324,(c,w,h)=>{
        c.fillStyle=i?'#17324c':'#e5eee9';c.fillRect(0,0,w,h)
        c.fillStyle=i?'#152f42':'#25636a';c.fillRect(0,0,w,61)
        c.fillStyle='#faf7e7';c.font='bold 25px Microsoft YaHei'
        c.fillText('徐沟中学图书馆　/　'+title,21,39)
        if(i){
          c.fillStyle='#fcce70'
          for(let k=0;k<82;k++){
            const amp=6+Math.abs(Math.sin(k*.53)*Math.cos(k*.17))*109
            c.fillRect(42+6*k,168-amp/2,4,amp)
          }
          c.fillStyle='#fff';c.fillText('▶　放学铃　　音乐欣赏',115,279)
        }else{
          c.fillStyle='#fff';c.fillRect(45,102,486,64)
          c.fillStyle='#316067';c.fillText('馆藏查询',68,144)
          c.fillRect(451,102,80,64);c.fillStyle='#fff';c.fillText('查找',464,143)
          c.fillStyle='#6c7876';c.fillText('01　校史资料　　　　09　古典诗词',48,237)
        }
      })
      return new T.MeshBasicMaterial({map})
    })
    function terminal(x,z,audio){
      box(x,.813,z-.164,.26,.031,.173,edge,.012)
      box(x,.971,z-.176,.069,.305,.036,m.black)
      box(x,1.16,z-.133,.579,.353,.051,m.black,.012)
      plane(x,1.164,z-.105,.541,.305,monitors[Number(audio)])
      box(x,.815,z+.251,.418,.034,.142,m.black,.007)
      for(let r=0;r<4;r++)for(let k=0;k<14;k++)
        box(x-.19+k*.029,.837,z+.204+r*.032,.025,.011,.027,0x505455)
      box(x+.291,.798,z+.258,.149,.009,.19,0x254151)
      ball(x+.3,.821,z+.254,.041,m.black,12).scale.set(.879,.668,1.32)
      rod([x+.306,.814,z+.214],[x+.221,.812,z-.089],.003,m.black)
      rod([x+.221,.812,z-.089],[x,.844,z-.175],.003,m.black)
      box(x-.44,.985,z-.177,.154,.378,.351,0x42494b,.008)
      box(x-.44,1.077,z+.003,.132,.029,.02,m.black)
      ball(x-.4,1.014,z+.014,.008,0x7aeb9b,7)
      if(audio){
        put(new T.TorusGeometry(.092,.012,6,24,pi),m.black,x-.411,1.139,z+.071)
        for(const d of [-1,1]){
          rod([x-.411+d*.082,1.147,z+.071],[x-.411+d*.081,1.058,z+.071],.009,m.steel)
          ball(x-.411+d*.078,1.057,z+.071,.056,m.black,14).scale.set(.441,1,1)
        }
        rod([x-.336,1.024,z+.071],[x-.379,.802,z+.148],.003,m.black)
      }
    }
    for(const x of [5.17,9.03,12.89])for(const z of [-4.84,-1.55,1.74,5.03]){
      desk(x,z,2.575,1.077)
      block(x,z,2.593,2.01)
      for(const d of [-1,1])for(const side of [-1,1]){
        const cx=x+d*.631,cz=z+side*.735
        if(z===-4.84){
          if(side===1){
            terminal(cx,z,x>6)
            b.part('Swivel',cx,0,cz)
            shade(cx,cz,1.239,1.116)
          }
          continue
        }
        chair(cx,cz,side>0?0:pi)
        if(rand()<.546){
          book(cx,.796,z+side*.25,.185,rand()<.5?0x954e37:0x40678a)
          if(rand()<.432)book(cx+.014,.824,z+side*.25,.177,0xc89d63)
        }
        if(z<0&&side===1&&rand()<.68)seated.push([cx,cz])
      }
    }
  }

  function apartment(){
    const paint=0xc6d9d4,iron=0x4b686f
    box(0,h+.066,1.15,13.95,.132,8.91,m.plaster)
    for(const x of [-6.896,-2.3,2.3,6.896]){
      const z=0,d=6.5
      box(x,1.513,z,.15,3.026,d,m.plaster)
      box(x,.597,z,.162,1.194,d,paint)
      box(x,.053,z,.181,.106,d,edge)
      box(x,1.213,z,.167,.036,d,0x849e9f)
      block(x,z,.18,d)
    }
    function fixture(x,z){
      box(x,h-.042,z,1.307,.074,.28,m.trim)
      for(const a of [-1,1])rod([x-.596,h-.097,z+a*.074],[x+.596,h-.097,z+a*.074],.024,lamp)
    }
    function cupboard(x,z,yaw,w,high,id){
      group(x,0,z,yaw,()=>{
        box(0,high*.5,0,w,high,.486,0x9dadae)
        box(0,high*.5,.244,w-.023,high-.036,.031,0xdbe0dc)
        for(const y of [.168,.215,.262,high-.14,high-.184,high-.228])box(0,y,.265,w*.57,.013,.009,0x80908e)
        box(-w*.323,high*.531,.28,.044,.14,.048,iron,.007)
        sign(String(id),0,high-.322,.261,.138,.067,'#fff','#335361')
      })
    }
    const check=drawn(256,256,c=>{
      c.fillStyle='#f7fcff';c.fillRect(0,0,256,256)
      for(let j=0;j<4;j++){
        const u=j*64
        c.fillStyle='#44678451'
        c.fillRect(u,0,18,256);c.fillRect(0,u,256,18)
        c.fillStyle='#13406174'
        c.fillRect(u+24,0,2,256);c.fillRect(0,u+24,256,2)
      }
    })
    check.wrapS=check.wrapT=T.RepeatWrapping
    const linen=[0xacc7e0,0xa8c5b8,0x90aed1,0xc7d5e2].map(color=>{
      const fabric=m.slip.clone()
      fabric.color.set(color);fabric.map=check;fabric.userData.tile=.308
      return fabric
    })
    function towel(x,z,color){
      const cloth=new T.PlaneGeometry(.314,.843,16,16),p=cloth.attributes.position
      for(let j=0;j<p.count;j++){
        const u=p.getX(j),v=p.getY(j),fold=.012*Math.sin(u*57+v*1.141)
        p.setXYZ(j,u,-Math.abs(v)+.024+fold*.361,.047*Math.tanh(v*39)+fold)
      }
      cloth.computeVertexNormals()
      put(cloth,color,x,.831,z)
    }
    const terry=[0xe7b577,0x789aa7,0xbcc7ae].map(color=>{
      const fabric=m.slip.clone();fabric.color.set(color);fabric.side=T.DoubleSide
      return fabric
    })
    function bunk(cx,side,z,first,roomNo){
      const x=cx+side*1.653,inner=x-side*.503
      shade(x,z,1.883,3.02)
      block(x,z,1.113,2.11)
      for(const d of [-1,1])for(const k of [-1,1]){
        const xx=x+d*.493,zz=z+k*1.016
        cylinder(xx,1.068,zz,.025,2.136,iron)
        ball(xx,2.136,zz,.027,iron,9)
        cylinder(xx,.034,zz,.034,.068,m.black)
      }
      for(let i=0;i<2;i++){
        const y=.424+i*1.259,n=first+i
        const cloth=linen[n%4]
        box(x,y-.035,z,1.027,.094,2.051,iron,.013)
        box(x,y+.042,z,.978,.089,1.991,0xeceadf,.033)
        box(x,y+.105,z,.975,.054,1.988,cloth,.025)
        for(const k of [-1,1]){
          const zz=z+k*1.02
          for(const f of [.206,.399])rod([x-.492,y+f,zz],[x+.492,y+f,zz],.018,iron)
          for(let j=-1;j<=1;j++)cylinder(x+j*.216,y+.216,zz,.011,.377,iron)
        }
        box(x,y+.192,z-.763,.612,.129,.371,m.slip,.062)
        for(const k of [-1,1])box(x+k*.24,y+.21,z-.763,.016,.101,.371,0xb5cbd7,.008)
        const green=n%3?0x71867b:0x5b7592
        if(n%3===2||n===1)b.part('Quilt',x,y+.134,z+.659,pi)
        else for(let j=0;j<3;j++){
          box(x,y+.181+j*.098,z+.642,.806-j*.012,.101,.529-j*.004,green,.047)
          box(x,y+.179+j*.098,z+.642,.811-j*.012,.014,.491,0x526962,.006)
        }
        const id=roomNo+'-'+n
        const label=sign(id,inner-side*.024,y-.033,z-.62,.294,.073,'#fff','#354d57')
        label.rotation.y=-side*pi/2
      }
      for(const zz of [z+.303,z+.636])cylinder(inner-side*.027,.963,zz,.017,1.449,iron)
      for(let j=1;j<=5;j++)rod([inner-side*.031,.201+j*.258,z+.301],[inner-side*.031,.201+j*.258,z+.636],.014,iron)
      for(const zz of [z-.889,z-.383,z+.183])cylinder(inner,1.903,zz,.015,.406,iron)
      for(const y of [1.956,2.104])rod([inner,y,z-.889],[inner,y,z+.183],.018,iron)
      for(const a of [-1,1]){
        const zz=z-.473+.096*a
        box(inner+side*.197,.055,zz,.279,.109,.114,m.trim,.047)
        box(inner+side*.197,.02,zz,.292,.035,.119,0x3b4555,.016)
        box(inner+side*.156,.109,zz,.109,.013,.082,iron,.005)
      }
      cylinder(x,.157,z+.579,.17,.187,first>3?0x80b7bf:0xc0d2b1,.241)
      cylinder(x,.253,z+.579,.212,.005,0x829ca4)
      put(new T.TorusGeometry(.233,.013,6,26),m.trim,x,.252,z+.579,[pi/2,0,0])
      const bag=x+side*.145
      box(bag,.157,z-.234,.587,.255,.818,first%3?m.canvas:iron,.069)
      box(bag,.164,z-.234,.595,.023,.826,m.black,.01)
      for(const d of [-1,1]){
        box(bag+d*.24,.127,z-.645,.064,.078,.061,m.black,.02)
        box(bag,.284,z-.234+.266*d,.527,.016,.045,iron)
      }
      if(first<5)towel(x-side*.189,z+1.023,terry[(first+1+Math.round(cx/4.6))%3])
    }
    function curtain(cx,d){
      const mesh=new T.PlaneGeometry(1,1,40,12),p=mesh.attributes.position
      for(let i=0;i<p.count;i++){
        const t=p.getX(i)+.5,u=.5-p.getY(i)
        const bend=Math.sin(t*pi*13+u*.62)
        const fold=.65-.191*Math.sin(u*2.52)+u*.11
        p.setXYZ(i,cx+d*(1.47-t*fold),2.827-u*2.159+u*bend*.025,-2.93+bend*.054+u*u*.044)
      }
      mesh.computeVertexNormals()
      put(mesh,textile,0,0,0)
      for(let j=0;j<7;j++)put(new T.TorusGeometry(.032,.006,5,10),m.steel,cx+d*(1.45-j*.1),2.842,-2.935,[0,pi/2,0])
    }
    const textile=new T.MeshStandardMaterial({color:0x4b858b,side:T.DoubleSide,roughness:1})
    for(const [i,cx] of [-4.6,0,4.6].entries()){
      const roomNo='1-'+(301+i)
      fixture(cx,-1.153);fixture(cx,1.406);fixture(cx,4.393)
      windows(cx,-3.245,0,3.26,1,.941,2.598)
      rod([cx-1.58,2.842,-2.935],[cx+1.58,2.842,-2.935],.019,m.steel)
      box(cx,.431,-3.009,1.655,.604,.112,frame)
      for(let n=0;n<19;n++)box(cx-.765+n*.085,.432,-2.944,.065,.613,.073,m.trim,.012)
      for(const d of [-1,1]){
        curtain(cx,d)
        box(cx+d*1.968,h/2,-3.245,.674,h,.19,m.plaster)
        const x=cx+d*1.458
        box(x,h/2,3.231,1.687,h,.174,m.plaster)
        box(x,.568,3.231,1.689,1.136,.204,paint)
        box(x,.066,3.231,1.691,.132,.221,edge)
        block(x,3.231,1.693,.221)
        box(cx+d*.608,1.151,3.23,.079,2.302,.226,iron)
      }
      box(cx,2.802,3.231,1.26,.476,.174,m.plaster)
      box(cx,2.601,3.231,1.265,.087,.231,iron)
      box(cx,2.244,3.231,1.246,.101,.226,iron)
      box(cx,2.418,3.231,1.219,.271,.034,m.window)
      box(cx,2.409,3.231,.037,.314,.201,iron)
      sign(roomNo,cx+.901,1.846,3.328,.463,.189,'#ffffff','#346271')
      box(cx+1.245,1.097,3.399,1.155,2.192,.074,0x628481)
      box(cx+1.244,1.664,3.442,.856,.737,.034,frame)
      box(cx+1.244,1.666,3.463,.778,.671,.019,m.window)
      ball(cx+1.707,1.017,3.482,.049,m.steel)
      block(cx+1.24,3.408,1.16,.117)
      box(cx-1.229,1.618,3.326,.619,.762,.038,m.trim)
      sign(['四 人 间','八 人 间','六 人 间'][i],cx-1.229,1.92,3.347,.578,.136,'#fff','#387375')
      for(let j=0;j<7;j++)box(cx-1.229,1.777-j*.071,3.349,.51-j%2*.061,.018,.006,edge)
      bunk(cx,-1,1.535,1,roomNo)
      bunk(cx,1,1.535,3,roomNo)
      if(i>0)bunk(cx,-1,-.645,5,roomNo)
      if(i===1){
        bunk(cx,1,-.645,7,roomNo)
        box(1.225,1.227,-.518,.031,.312,.245,m.desk,.009)
        box(1.201,1.225,-.514,.028,.276,.211,0xf7ecd8,.009)
        sign('留言簿',1.184,1.254,-.514,.174,.054,'#4b3430','#f8ecd7','STKaiti').rotation.y=-pi/2
      }
      if(i===2){
        for(let j=0;j<6;j++){
          const side=j>=3,xx=side?cx+1.849:cx+(j-1)*1.38,zz=side?-1.803+(j-3)*.824:-2.67
          const w=side?.809:1.316
          group(xx,0,zz,side?-pi/2:0,()=>{
            desk(0,0,w,.627)
            chair(side?w*.136:0,.394,0,false)
            cupboard(-w/2+.211,0,0,.363,.518,j+1)
            box(0,.829,-.151,w,.059,.243,0x799292)
            for(const d of [-1,1])box((w/2-.022)*d,.992,-.151,.028,.365,.246,0x74868a)
            for(let k=0;k<8;k++){
              const height=.147+rand()*.122
              box(-w/2+.063+k*.043,.854+height/2,-.154,.039,height,.18,[0x718677,0xeeeeee,0x95745d,0x728a9f][k%4])
            }
            book(.102,.795,.142,.155)
          })
          block(xx-(side?.215:0),zz+(side?0:.215),side?1.07:w,side?w:1.07)
        }
      }else{
        for(const d of [-1,1])for(const j of [-1,1]){
          const xx=cx+d*(i?1.723:1.897),zz=i?-2.434+j*.281:-.522+j*.396
          cupboard(xx,zz,-d*pi/2,i?.543:.763,i?1.754:1.949,(d+1)+(j+1)/2+1)
          block(xx,zz,.591,i?.552:.792)
        }
        desk(cx,-2.557,2.154,.886)
        block(cx,-2.557,2.186,.888)
        for(const d of [-1,1]){
          chair(cx+d*.697,-1.981,0,false)
          block(cx+d*.697,-1.981,.417,.417)
          for(let j=0;j<3;j++)book(cx+d*.593,.796+j*.028,-2.684,.205,j%2?0x8d4e36:0x506a86)
        }
        group(cx,.796,-2.475,-.103,()=>{
          shade(0,0,.789,.575,.001)
          box(0,.011,0,.419,.018,.289,0x633c28,.008)
          for(const d of [-1,1]){
            const x=d*.103
            box(x,.03,0,.201,.024,.277,0xf6edd6,.006)
            for(let n=0;n<13;n++)box(x,.043,.119-n*.017,.18,.001,.001,0xb4c2bb)
          }
          for(let j=-6;j<=6;j++)put(new T.TorusGeometry(.009,.0014,4,10),m.steel,0,.041,.021*j)
          sign('九月 · 住校日记',-.105,.045,-.108,.171,.025,'#364946','','STKaiti').rotation.x=-pi/2
          for(const [j,text] of ['宿舍  '+roomNo+'-1','记得带校园卡','明天去看看图书馆'].entries())
            sign(text,-.105,.045,-.059+j*.034,.151,.017,'#29405c','','STKaiti').rotation.x=-pi/2
          rod([.05,.051,.112],[.16,.051,-.036],.006,m.black)
          rod([.05,.051,.112],[.041,.051,.124],.005,m.steel,.001)
          rod([.137,.052,-.006],[.16,.052,-.036],.007,m.gold)
        })
        for(const d of [-1,1]){
          shade(cx+d*.59,-2.685,.406,.453,.793)
          sign(d>0?'数 学':'语 文',cx+d*.593,.88,-2.715,.147,.046,'#ffe1ab','','STKaiti').rotation.x=-pi/2
        }
        const cupX=cx+.379
        cylinder(cupX,.866,-2.829,.05,.147,0x69929b,.061)
        cylinder(cupX,.941,-2.829,.055,.003,0x233336)
        for(let n=-2;n<=2;n++)rod([cupX+n*.014,.91,-2.829],[cupX+n*.031,1.057+.012*n,-2.812+.015*Math.sin(n*4)],.006,n%2?m.black:0xb55c3e)
        b.part('Thermos',cx-.875,.794,-2.771,-.414)
        shade(cx-.875,-2.771,.334,.275,.794)
        cylinder(cx+.926,.816,-2.671,.094,.044,frame)
        rod([cx+.926,.829,-2.671],[cx+.87,1.123,-2.734],.016,iron)
        rod([cx+.87,1.123,-2.734],[cx+.696,1.353,-2.562],.011,iron)
        cylinder(cx+.696,1.347,-2.562,.109,.088,iron,.051)
        cylinder(cx+.696,1.301,-2.562,.088,.013,lamp)
        shade(cx+.916,-2.671,.342,.311,.794)
      }
    }
  }
}
