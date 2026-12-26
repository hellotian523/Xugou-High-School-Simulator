import * as T from 'three'
import {drawn} from './model.js'
import {rooms,field} from './campus.js'
import {planter} from './details.js'

const pi=Math.PI,claret=0x7e3026,oak=0x603a29,brass=0xb68a43

function campusModel(b,block,glass){
  const {box,group,cylinder,plane,ball,m,sign}=b
  const x=2.159,z=3.97
  block(x,z,1.823,2.19)
  group(x,0,z,pi,()=>{
    box(0,.357,0,1.591,.714,1.942,0x414344)
    box(0,.686,0,1.735,.069,2.108,oak)
    box(0,.776,0,1.823,.117,2.19,0xad8153,.016)
    box(0,.834,0,1.733,.015,2.113,0x83a465)
    sign('徐沟中学　校园沙盘',0,.514,.797,.918,.108,'#ffedc7')
    for(const d of [-1,1]){
      plane(0,1.007,d*1.054,1.736,.343,glass)
      plane(.867*d,1.007,0,2.11,.343,glass,[0,pi/2,0])
      box(0,1.177,d*1.054,1.739,.008,.009,0xb5d2d0)
      box(.867*d,1.177,0,.009,.008,2.11,0xb5d2d0)
    }
    plane(0,1.178,0,1.738,2.112,glass,[-pi/2,0,0])
    // Campus coordinates at 1:250, north at the far end of the case.
    group(-.051,.842,.123,0,g=>{
      g.scale.setScalar(.004)
      const path=0xe2dcca,brick=0xb96a4a,roof=0x5887a6
      function building(x,z,w,d,h,top=roof){
        box(x,h/2,z,w,h,d,brick)
        for(let i=2;i<h-1;i+=4)box(x,i,z,w+.25,1.59,d+.21,0x7d949c)
        box(x,h,z,w+1.4,1.23,d+1.4,m.trim)
        box(x,h+.66,z,w-1.3,.41,d-1.3,top)
      }
      for(const [x,z,w,d] of [[0,99,16,201],[76,66,9,246],[89,-165,9,212],[-2,-63,346,9],[-2,191,336,8],[-1,86,319,9]])
        box(x,.23,z,w,.5,d,path)
      cylinder(0,.62,0,44,1.26,path,44,48)
      cylinder(0,1.218,0,39,.43,0xb9bbb2,39,48)
      const {x,z,half,r}=field
      for(const [y,w,color] of [[.69,r+10,0xbc624a],[1.04,r,0x4a965c]]){
        box(x,y,z,w*2,.336,half*2,color)
        for(const d of [-1,1])cylinder(x,y,z+half*d,w,.301,color,w,32)
      }
      box(x,1.27,z,64,.11,1.8,m.trim)
      for(const d of [-1,1]){
        building(x+d*52,z,9,79,6)
        building(d*31,141,47,15,16)
        building(d*54,149,5,6,19,brick)
        for(const row of [55,101])building(d*37,row,61,13,16)
        for(let i=0;i<7;i++)ball(d*18,4,158+i*4.52,2.94,0x3b7947,8).scale.y=1.5
      }
      building(0,141,15,15,22)
      for(let j=-3;j<=3;j++)box(j*2,9,149,1,18,1,m.trim)
      building(-132,84,51,44,17,claret)
      building(113,38,39,47,16)
      building(104,-24,43,47,21)
      building(-123,-13,63,53,15)
      building(126,-116,55,39,15)
      for(let i=0;i<4;i++)building(42,-99-36*i,66,16,22)
      for(const d of [-1,1])box(d*8,3.3,201,2,6.6,3,m.trim)
      box(0,7,201,27,2.4,4,m.trim)
    })
  })
}

export function officeInterior(b,block,{windows,desk,book,lamp,glass}){
  const {m,box,group,sign,rod,plane,ball,cylinder,shade,put}=b
  const low=.13-rooms.office.site[1]
  const print=new T.MeshStandardMaterial({map:drawn(1536,600,(c,w,h)=>{
    const sky=c.createLinearGradient(0,0,0,h)
    sky.addColorStop(0,'#7898ab');sky.addColorStop(.73,'#f7e7cd');sky.addColorStop(1,'#c99264')
    c.fillStyle=sky;c.fillRect(0,0,w,h)
    c.fillStyle='#b29578';c.fillRect(0,478,w,122)
    c.fillStyle='#ddcbb4';c.beginPath();c.moveTo(656,476);c.lineTo(888,476);c.lineTo(1090,h);c.lineTo(458,h);c.fill()
    c.translate(w/2,0)
    for(const d of [-1,1]){
      c.save();c.scale(d,1)
      c.fillStyle='#f2ede1';c.fillRect(68,212,554,267)
      c.fillStyle='#983a2d';c.fillRect(68,280,554,198)
      for(let i=0;i<13;i++)for(let j=0;j<4;j++){
        c.fillStyle='#d9d5c7';c.fillRect(79+i*41,220+64*j,34,47)
        c.fillStyle='#374854';c.fillRect(82+i*41,224+64*j,28,37)
        c.fillStyle='#c5b9a4';c.fillRect(96+i*41,225+64*j,2,37)
      }
      for(let j=0;j<4;j++){
        c.fillStyle='#f6f1df';c.fillRect(68,266+64*j,258,11)
      }
      for(let j=0;j<=6;j++)c.fillRect(69+j*42,266,11,212)
      c.fillStyle='#a64431';c.fillRect(590,164,76,314)
      c.fillStyle='#f8f3df';c.fillRect(599,175,58,58)
      c.fillStyle='#374854';c.fillRect(606,243,45,218)
      c.fillStyle='#424240';c.fillRect(627,183,3,23);c.fillRect(628,202,17,3)
      for(let j=0;j<5;j++){
        c.fillStyle='#5c5940';c.fillRect(424+51*j,407,5,78)
        c.fillStyle=j%2?'#77632e':'#50603d';c.beginPath();c.arc(426+51*j,401,31+j,0,2*pi);c.fill()
      }
      c.restore()
    }
    c.fillStyle='#f9f4e9';c.fillRect(-87,126,174,331)
    c.fillStyle='#354952';c.fillRect(-71,188,142,289)
    c.fillStyle='#88a1ab'
    for(let i=-4;i<=4;i++)c.fillRect(16*i,192,2,221)
    c.fillStyle='#eeeadd';c.fillRect(-95,408,190,13)
    c.fillStyle='#293c42';c.fillRect(-41,421,82,58)
    c.fillStyle='#992f1e';c.font='bold 52px STKaiti,KaiTi';c.textAlign='center'
    c.fillText('徐 沟',-198,196);c.fillText('中 学',198,196)
  })})
  function panel(text,x,y,z,w,h){
    box(x,y,z,w,h,.048,oak)
    sign(text,x,y,z+.026,w-.025,h-.026,'#ffefbe','#842d24','STKaiti')
  }
  function trophy(x,y,z,s){
    group(x,y,z,0,g=>{
      g.scale.setScalar(s)
      box(0,.069,0,.31,.138,.227,oak,.014)
      box(0,.071,.115,.197,.072,.007,brass)
      cylinder(0,.17,0,.119,.065,m.gold,.062)
      cylinder(0,.252,0,.037,.153,m.gold,.025)
      const rim=[[.025,.306],[.07,.33],[.113,.361],[.136,.47],[.156,.558],[.155,.572],[.144,.569],[.12,.433],[.054,.35]]
      put(new T.LatheGeometry(rim.map(p=>new T.Vector2(...p)),28),m.gold,0,0,0)
      for(const d of [-1,1])put(new T.TorusGeometry(.087,.012,7,21),m.gold,d*.146,.466,0).scale.y=1.09
      put(new T.TorusGeometry(.156,.009,7,30),m.gold,0,.569,0,[pi/2,0,0])
    })
  }
  group(0,low,0,0,()=>{
    campusModel(b,block,glass)
    box(4.28,3.528,0,.22,.367,3.068,m.plaster)
    for(const d of [-1,1]){
      group(2.133,0,d*7.124,d>0?pi:0,()=>{
        box(0,1.966,0,3.802,2.64,.143,oak)
        for(let j=-12;j<=12;j++)box(j*.149,1.98,.096,.103,2.583,.074,claret)
        panel(d>0?'厚 德 笃 志':'博 学 敏 思',0,2.785,.159,2.748,.499)
        plane(0,1.783,.153,3.201,1.25,print)
        box(0,.862,.231,3.437,.082,.552,m.wood)
      })
      block(2.133,d*6.948,3.832,.556)
      for(const side of [-1,1])box(2.14+side*1.583,3.602,d*4.637,.354,.074,.354,lamp)
      box(2.14,.004,d*6.204,3.947,.007,.077,oak)
      group(.338,0,d*4.299,pi/2,()=>{
        box(0,1.934,0,3.31,1.668,.071,m.wood)
        plane(0,1.938,.041,3.147,1.229,print)
        sign('徐沟中学　·　校园速写',0,1.219,.045,2.027,.149,'#ffeabc')
      })
    }
    box(.507,.212,-3.93,.518,.424,3.745,m.facade)
    box(.507,.443,-3.93,.566,.054,3.814,0x687879,.016)
    block(.507,-3.93,.566,3.814)
    group(4.04,0,-4.342,-pi/2,()=>{
      box(0,1.68,0,4.918,2.43,.152,oak)
      box(0,1.686,.084,4.821,2.334,.028,0xede2ca)
      panel('金 河 书 院　·　徐 沟 中 学',0,2.548,.109,4.712,.465)
      for(const [i,[year,title]] of [['1862','金河书院'],['1946','徐中创办'],['2002','迁建新校']].entries()){
        const x=(i-1)*1.498
        sign(year,x,1.988,.109,1.1,.431,'#912a21','','Georgia')
        sign(title,x,1.223,.112,1.135,.294,'#593e32','','STKaiti')
        box(x,1.614,.113,1.5,.022,.012,brass)
        ball(x,1.614,.145,.062,m.gold)
      }
    })
    block(4.068,-4.342,.278,4.918)
    group(4.04,0,5.316,-pi/2,()=>{
      box(0,1.744,0,2.81,2.321,.139,claret)
      panel('办公楼　楼 层 索 引',0,2.541,.085,2.431,.345)
      for(const [i,text] of ['3–5F　西梯上楼','2F　荣誉廊　教师办公室','1F　校史展廊　东区'].entries()){
        sign(text,0,2.055-i*.469,.081,2.386,.229,'#fff5e3')
        box(0,1.846-i*.469,.089,2.488,.012,.019,m.gold)
      }
    })
    block(4.049,5.316,.281,2.81)
  })
  // Keep the stairwell open. The two windowed rooms meet the gallery at its landing.
  for(const d of [-1,1]){
    const z=d*4.419
    box(11.67,-.099,z,14.78,.198,5.838,m.tile)
    box(11.67,3.46,z,14.78,.2,5.838,m.plaster)
    windows(11.67,d*7.316,d>0?pi:0,14.78,5,.959,2.81)
    for(let j=0;j<5;j++){
      const x=5.758+j*2.956
      box(x,.48,d*7.099,1.648,.623,.126,0xb9bfc1)
      for(let k=-8;k<=8;k++)box(x+k*.092,.48,d*7.016,.064,.617,.076,m.trim)
      box(x,2.935,d*7.12,2.574,.085,.119,m.steel)
      for(let k=-11;k<=11;k++){
        const a=x+k*.106
        box(a,2.639-.017*j,d*7.135,.112,.54+.034*j,.017,0xc7cdbf).rotation.y=.357*d
      }
    }
    for(const x of [4.28,19.06]){
      const west=x<5&&d>0,east=x>18&&d<0
      const center=west?3.23:east?-5.389:z,len=west?3.464:east?3.86:5.833
      box(x,1.68,center,.184,3.36,len,m.plaster)
      box(x,.088,center,.225,.176,len,oak)
      block(x,center,.184,len)
      if(west||east)box(x,2.947,west?6.14:-2.49,.184,.826,west?2.36:1.944,m.plaster)
    }
    for(const [x,w] of [[8.141,7.722],[16.556,5.008]]){
      box(x,1.68,d*1.522,w,3.36,.177,m.plaster)
      box(x,.473,d*1.522,w,.946,.209,m.facade)
      box(x,.957,d*1.522,w,.045,.242,0x476566)
      block(x,d*1.522,w,.2)
    }
    for(const x of [11.997,14.046])box(x,1.233,d*1.534,.102,2.467,.269,oak)
    box(13.02,2.901,d*1.534,2.056,.918,.193,m.plaster)
    box(13.02,2.447,d*1.534,2.156,.132,.268,oak)
    group(13.02,0,d*1.37,d>0?pi:0,()=>{
      panel(d>0?'教师办公室':'教 研 室',0,2.904,0,1.748,.381)
      for(const s of [-1,1]){
        box(s*.963,1.219,-.118,.082,2.42,.102,0x4a595f)
        box(s*.523,2.224,-.119,.801,.331,.042,glass)
      }
      box(0,2.037,-.117,1.95,.06,.107,0x4a595f)
    })
    for(const x of [6.3,9.86,13.43,17])for(const v of [-1.269,1.269]){
      box(x,3.317,z+v,1.249,.081,.448,m.steel)
      box(x,3.274,z+v,1.183,.016,.378,lamp)
      for(const t of [-1,0,1])box(x,3.259,z+v+t*.104,1.177,.019,.017,m.trim)
    }
  }
  box(15.44,-.093,0,7.24,.186,3,m.tile)
  box(15.44,3.459,0,7.24,.198,3,m.plaster)
  box(19.02,1.68,0,.154,3.36,3.055,oak)
  for(const x of [12.603,15.807,17.847])box(x,3.302,0,.453,.107,1.378,lamp)
  for(const d of [-1,1])box(15.416,.006,d*1.288,7.172,.008,.066,oak)
  group(18.874,0,0,-pi/2,()=>{
    box(0,1.493,0,2.96,2.986,.144,oak)
    box(0,1.529,.082,2.708,2.211,.018,0x582423)
    for(const x of [-1.392,1.392])box(x,1.356,.287,.115,2.73,.584,m.wood)
    panel('徐 中 荣 誉',0,2.819,.461,2.896,.401)
    for(const [i,y] of [.381,1.115,1.884,2.619].entries()){
      box(0,y,.326,2.821,.062,.554,m.wood)
      if(i===3)continue
      for(let j=-1;j<=1;j++){
        if(i===1&&j!==0){
          box(.852*j,y+.333,.26,.447,.591,.052,m.gold)
          box(.852*j,y+.333,.293,.418,.563,.012,m.cream)
          sign('奖 状',.852*j,y+.51,.303,.287,.093,'#b62712','','STKaiti')
          for(let k=0;k<5;k++)box(.852*j,y+.386-.037*k,.303,k===4?.189:.306,.009,.005,oak)
          cylinder(.852*j+.101,y+.161,.308,.059,.012,m.red).rotation.x=pi/2
        }else trophy(.852*j,y+.032,.304,1.135-.18*Math.abs(j)-i*.052)
      }
      box(0,y+.686,.498,2.585,.024,.047,lamp)
    }
    for(const x of [-1.317,-.438,.438,1.317])box(x,1.51,.565,.032,2.216,.047,m.gold)
    plane(0,1.52,.566,2.698,2.132,glass)
  })
  block(18.642,0,.735,2.997)
  // The south office has paired workstations with a clear aisle from the gallery.
  for(const x of [6.681,9.734,16.35])for(const z of [3.614,x<11?5.041:5.535]){
    desk(x,z,1.644,1.237)
    box(x,.99,z,.033,.39,1.198,0x708b91)
    for(const end of [-1,1])box(x,.989,z+end*.595,.047,.417,.03,m.steel)
    block(x,z,1.643,1.248)
    for(const d of [-1,1]){
      const u=x+d*1.179
      b.part('Swivel',u,0,z,d*pi/2+.085*Math.sin(u+z))
      shade(u,z,1.263,1.218)
      block(u,z,.572,.591)
      group(x+d*.221,0,z,d*pi/2,()=>{
        box(0,.814,0,.346,.038,.221,m.black)
        box(0,.955,0,.062,.29,.05,m.steel)
        box(0,1.171,0,.594,.352,.049,0x212728,.012)
        if(d===1&&z<4||d<0&&x===6.681){
          box(0,1.171,.026,.55,.312,.005,0x537182)
          box(.041,1.171,.031,.319,.278,.004,0xeeeae2)
          for(let j=0;j<10;j++)box(.037,1.257-j*.018,.035,j%3?.239:.163,.006,.004,0x656f73)
        }else if(z<4)plane(0,1.171,.028,.55,.303,print)
        box(0,.819,.298,.441,.035,.148,m.black)
        for(let j=0;j<5;j++)box(0,.837,.245+j*.027,.406,.006,.006,0x687176)
        ball(.301,.826,.319,.042,m.black,12).scale.set(.83,.56,1.27)
        for(let k=0;k<(z<4?3:d>0?1:5);k++)book(.396,.793+k*.03,.087,.184,[0x194658,0x715140,0x694532][k%3])
        cylinder(-.395,.868,.121,.054,.144,m.trim)
        cylinder(-.395,.941,.121,.049,.005,0x75492e)
        put(new T.TorusGeometry(.041,.009,7,14),m.trim,-.341,.871,.121)
        box(.423,.833,-.084,.286,.066,.119,0x254151)
        for(let j=0;j<5;j++){
          const height=.206+.021*((j+1)%3)
          box(.319+j*.053,.822+height/2,-.076,.048,height,.118,j%2?0xa8573e:0x49707b)
          box(.319+j*.053,.957,-.013,.031,.114,.008,m.cream)
        }
        cylinder(-.481,.858,-.081,.057,.134,oak)
        for(let j=-2;j<=2;j++)rod([-.481+j*.018,.891,-.079],[-.477+j*.029,1.024+.012*j,-.09+.017*j],.0055,j%2?m.red:m.black)
        if(x===9.734&&z===3.614&&d===1){
          box(-.47,.803,.422,.27,.017,.222,m.trim)
          box(-.47,.816,.422,.011,.009,.219,m.wood)
          rod([-.52,.821,.343],[-.369,.821,.41],.009,m.black)
        }
      })
    }
  }
  for(const x of [18.602]){
    const d=x>10?-1:1
    group(x,0,4.492,d*pi/2,()=>{
      box(0,1.144,0,4.739,2.288,.45,oak)
      for(let j=-2;j<=2;j++){
        const u=j*.909
        box(u,.479,.243,.879,.889,.034,m.wood)
        box(u,.741,.288,.153,.026,.058,m.steel)
        for(let k=0;k<3;k++){
          box(u,.977+.431*k,.275,.892,.037,.218,m.wood)
          for(let n=-4;n<=4;n++){
            const h=.265+((n+4+j+3*k+22)%5)*.025
            const X=u+n*.089,Y=1+.431*k+h/2
            box(X,Y,.263,.075,h,.172,[0xa39b6f,0x457575,0x915649,0x4b6385][(k+n+j+8)%4])
            box(X,Y+.027,.352,.057,.127,.006,m.trim)
          }
        }
      }
    })
    block(x,4.492,.787,4.75)
  }
  group(8.118,0,1.672,0,()=>panel('教学相长　　知行合一',0,2.453,0,3.774,.461))
  group(4.66,0,-4.382,pi/2,()=>{
    box(0,1.68,-.225,5.455,3.36,.203,oak)
    for(let j=-21;j<=21;j++)box(.126*j,1.68,-.095,.099,3.36,.091,m.wood)
    box(0,1.92,0,3.941,2.287,.079,m.black)
    box(0,3.091,.015,4.159,.103,.178,m.trim)
    plane(0,1.974,.054,3.812,1.489,print)
    sign('校 园 建 筑　·　构 图 练 习',0,.989,.047,3.81,.351,'#293a3e','#fcf6e7')
    box(0,.394,.179,4.565,.788,.563,m.wood)
  })
  block(4.686,-4.382,.926,5.479)
  for(const x of [9.552,15.866]){
    const w=x<11?4.366:3.308
    box(x,.789,-4.403,w,.084,1.748,m.wood,.037)
    box(x,.841,-4.403,w-.236,.02,.295,oak,.01)
    for(const k of [-1,1]){
      box(x+k*.263*w,.856,-4.403,.303,.015,.135,0x303638)
      for(const p of [-1,1])box(x+k*.263*w+.071*p,.866,-4.403,.071,.009,.052,m.steel)
    }
    for(const d of [-1,1]){
      box(x+.341*d*w,.374,-4.403,.098,.742,1.338,oak)
      const n=x<11?4:3
      for(let j=0;j<n;j++){
        const X=x+(j+.5-n/2)*1.043,z=-4.403+d*1.272
        b.part('Swivel',X,0,z,d>0?0:pi)
        shade(X,z,1.324,1.245)
        block(X,z,.57,.59)
        book(X-.14,.835,-4.403+d*.562,.181,0x35444e)
        cylinder(X+.179,.951,-4.403+d*.547,.041,.234,0x557c95)
        cylinder(X+.179,1.074,-4.403+d*.547,.041,.033,m.steel)
        box(X,.86,-4.403+d*.233,.124,.051,.207,m.black,.016)
        rod([X,.887,-4.403+d*.232],[X,1.019,-4.403+d*.308],.009,m.black)
        rod([X,1.019,-4.403+d*.308],[X,1.083,-4.403+d*.49],.013,m.black)
      }
    }
    shade(x,-4.403,w+1.635,3.224)
    block(x,-4.403,w,1.745)
  }
  cylinder(10.79,3.144,-4.383,.032,.434,m.steel)
  box(10.79,2.914,-4.383,.343,.136,.479,m.trim,.021)
  cylinder(10.61,2.915,-4.342,.057,.081,m.black).rotation.z=pi/2
  cylinder(10.563,2.915,-4.342,.043,.012,lamp).rotation.z=pi/2
  group(18.92,0,-5.126,-pi/2,()=>panel('笃 行 致 远',0,2.317,0,2.798,.563))
  for(const d of [-1,1]){
    const x=d>0?14.77:18.323,z=6.459*d
    planter(b,x,z,false,0,1.23)
    block(x,z,.643,.643)
  }
  group(16.384,0,1.683,0,()=>{
    box(0,1.842,0,3.289,1.34,.089,m.steel)
    box(0,1.842,.048,3.215,1.269,.028,m.trim)
    sign('高一年级　教研安排',0,2.286,.077,1.983,.199,'#2a5464')
    for(let i=0;i<5;i++){
      const u=(i-2)*.593
      sign('周'+'一二三四五'[i],u,2.016,.077,.482,.146,'#75412c')
      sign(['集体备课','听课','教研会','公开课','讲评'][i],u,1.67,.078,.512,.137,'#2a5464')
      box(u-.296,1.741,.069,.009,.763,.009,0x738787)
    }
    for(const y of [1.354,1.876,2.12])box(0,y,.069,2.965,.011,.009,0x738787)
    box(0,1.173,.096,3.288,.037,.124,m.steel)
  })
}
