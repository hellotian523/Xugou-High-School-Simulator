import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {studios,songs} from './campus.js'
import {drawn,seeded,workshop} from './model.js'
import {planter,bench} from './details.js'
import {theatre} from './auditorium.js'

const {PI}=Math
const walnut=0x763822,oak=0xbb7f51,paper=0xfff9ed

function foyer(b,block){
  const {box,m,sign,group,rod}=b
  box(-17.275,-.081,0,7.35,.162,29.1,m.tile)
  box(-17.242,5.762,0,7.331,.168,28.91,m.plaster)
  box(-17.27,2.826,-14.339,7.47,5.667,.184,m.cream)
  box(-20.043,.006,0,1.558,.012,4.057,0x812426)
  for(const d of [-1,1]){
    for(const x of [-20.018,-14.921])box(x,.009,8.37*d,.117,.017,11.958,m.granite)
    for(const z of [3.78,6.99,10.2,13.41])box(-17.47,5.622,d*z,2.152,.11,.293,m.head)
    for(const x of [-19.43,-16.9,-14.674])box(x,5.616,d*1.91,.63,.124,.453,m.head)
    box(-16.38,1.193,d*2.302,4.06,2.392,.156,m.limestone)
    box(-16.38,.493,d*2.302,4.06,.981,.173,walnut)
    box(-16.38,1.012,d*2.302,4.09,.064,.213,oak)
    group(-18.467,0,d*3.237,-PI/2,()=>{
      box(0,1.79,0,1.769,1.422,.128,walnut)
      box(0,1.79,.079,1.634,1.293,.033,paper)
      box(0,1.792,.102,1.438,1.135,.018,0xb0c6c5)
      b.cylinder(.339,2.023,.12,.171,.02,0xfde2b0,.171,24).rotation.x=PI/2
      for(let j=0;j<27;j++){
        const h=.367+.122*Math.sin(j*.274+d)+.099*Math.cos(j*.489)
        box((j-13)*.053,1.229+h/2,.133,.054,h,.014,0x657d82)
        const v=.185+.096*Math.sin(.255*j)
        box((j-13)*.053,1.229+v/2,.148,.054,v,.015,0x395355)
      }
      box(0,.542,0,1.771,1.074,.132,m.wood)
      box(0,1.296,-.102,1.772,2.592,.128,m.plaster)
      box(0,1.776,d*.89,.089,3.552,.228,walnut)
    })
    block(-18.42,d*3.247,.354,1.811)
    block(-16.354,d*2.302,4.157,.177)
    for(const y of [.489,.987]){
      rod([-18.711,y,d*1.961],[-18.401,y,d*1.961],.035,m.steel)
      rod([-18.401,y,d*1.961],[-15.195,1.6+y,d*1.961],.035,m.steel)
      rod([-15.195,1.6+y,d*1.961],[-14.2,1.6+y,d*1.961],.035,m.steel)
    }
    for(let i=0;i<=5;i++){
      const x=-18.4+.64*i
      rod([x,.32*i,d*1.961],[x,.32*i+.987,d*1.961],.023,m.steel)
      block(x,d*1.961,.08,.074)
    }
    block(-16.392,d*1.96,4.476,.061)
    group(-13.848,0,d*8.362,-PI/2,()=>{
      box(0,3.609,0,12.04,4.212,.211,m.cream)
      box(0,.812,0,12.04,1.63,.206,m.wood)
      box(0,1.639,.116,12.041,.099,.087,walnut)
      for(let k=-1;k<=1;k++){
        const text=['舞蹈','音乐','美术'][k+1]
        box(k*3.278,3.054,.173,1.368,2.23,.116,walnut)
        box(k*3.278,3.056,.239,1.222,2.092,.047,paper)
        sign(text[0],k*3.278,3.46,.27,.7,.701,'#952326','','STKaiti')
        sign(text[1],k*3.278,2.659,.27,.7,.701,'#372823','','STKaiti')
      }
    })
    bench(b,-14.864,d*8.289,-PI/2)
    block(-14.864,d*8.289,.681,2.083)
    for(const z of [3.147,12.569]){
      planter(b,-14.824,d*z,false,.01,1.471)
      block(-14.824,d*z,.76,.76)
    }
  }
  for(let i=0;i<10;i++){
    const x=-18.24+.32*i,h=(i+1)*.16
    box(x,(h-.036)/2,0,.32,h-.036,4.474,m.granite)
    box(x,h-.018,0,.343,.036,4.452,m.limestone)
    for(const v of [.092,.13])box(x-v,h+.002,0,.021,.005,4.291,m.granite)
  }
  box(-14.407,.8,0,1.588,1.6,4.51,m.tile)
  box(-13.848,5.045,0,.211,1.304,4.69,m.cream)
  box(-13.994,4.361,0,.184,.132,4.718,walnut)
  for(const t of [-1,1])box(-14.027,2.979,t*2.243,.198,2.794,.142,walnut)
  group(-13.986,4.774,0,-PI/2,()=>{
    box(0,0,0,4.938,.851,.178,walnut)
    sign('影　剧　院',0,0,.103,3.667,.717,'#ffe0aa','','STKaiti',true)
  })
  group(-17.81,0,4.93,PI,()=>{
    box(0,.066,0,2.34,.132,.674,m.granite,.03)
    box(0,1.31,0,2.116,2.394,.167,walnut,.055)
    box(0,1.488,.091,1.945,1.876,.061,paper)
    sign('艺 术 馆',0,2.182,.131,1.509,.36,'#942625','','STKaiti')
    box(0,1.958,.124,1.59,.016,.009,m.gold)
    for(const [i,title] of ['←　影剧院','舞蹈练功房　↑','琴房　·　乐队演奏室　↑','画室　↑'].entries())
      sign(title,0,1.763-i*.294,.133,1.664,.221,'#4e3020')
  })
  block(-17.81,4.93,2.373,.634)
  group(-20.8,0,0,PI/2,()=>{
    sign('西门　·　下沉广场',0,3.198,.084,2.876,.375,'#fff6da','#265343','Microsoft YaHei',true)
  })
}

function southWing(b,block){
  const {box,m,sign,group,rod}=b
  box(0,-.089,20.473,41.775,.178,11.849,m.tile)
  box(0,4.658,20.443,41.746,.125,11.836,m.plaster)
  box(2.411,2.337,14.55,36.921,4.674,.165,m.cream)
  box(2.411,.73,14.653,36.917,1.46,.071,m.wood)
  box(2.411,1.465,14.718,36.932,.063,.088,walnut)
  block(2.411,14.571,36.953,.301)
  for(let i=0;i<=13;i++){
    const x=-19.447+i*2.97
    box(x,4.538,16.012,.308,.103,1.604,m.head)
  }
  function panel(lo,hi){
    const w=hi-lo,x=(lo+hi)/2
    box(x,2.313,17.45,w,4.626,.137,m.plaster)
    box(x,.563,17.45,w,1.126,.184,m.limestone)
    box(x,1.134,17.45,w,.063,.206,oak)
    box(x,.062,17.45,w,.124,.207,m.granite)
    block(x,17.45,w,.193)
  }
  for(const [i,[a,c,label]] of studios.entries()){
    const center=(a+c)*.5,w=c-a
    panel(a,center-1.029);panel(center+1.029,c)
    box(center,3.684,17.45,2.059,1.978,.136,m.cream)
    for(const d of [-1,1]){
      box(center+d*1.021,1.319,17.45,.11,2.711,.266,walnut)
      const x=center+d*1.118
      box(x,1.267,18.001,.098,2.521,1.04,walnut)
      box(x-d*.056,1.68,18.053,.015,.814,.667,m.glass)
      box(x-d*.056,.595,18.053,.018,.716,.698,oak)
      rod([x-d*.126,.86,18.398],[x-d*.126,1.197,18.398],.021,m.steel)
      block(x,17.964,.13,1.048)
    }
    box(center,2.621,17.45,2.215,.201,.303,walnut)
    group(center,3.069,17.339,PI,()=>{
      box(0,0,0,2.066,.501,.079,m.wood)
      sign(label,0,0,.047,1.878,.394,'#fff6dc','#833326','STKaiti')
    })
    if(i){
      box(a,2.309,21.946,.184,4.618,8.881,m.plaster)
      box(a,.069,21.904,.212,.138,8.743,walnut)
      block(a,21.947,.184,8.836)
    }
    for(let k=-1;k<=1;k++)for(const z of [19.738,22.253,24.747]){
      box(center+k*w*.309,4.525,z,1.586,.147,.342,0xebebe7)
      box(center+k*w*.309,4.427,z,1.476,.054,.283,m.head)
    }
    for(const d of [-1,1]){
      const u=center+d*(w/2-.52)
      for(let j=-4;j<=4;j++){
        box(u+.094*j,2.464,25.962+.05*(j%2),.101,3.43,.119,0x6b897d)
      }
      rod([u-.416,1.939,25.859],[u+.398,1.939,25.859],.045,m.gold)
      block(u,25.909,.914,.183)
    }
    rod([a+.195,4.223,25.982],[c-.195,4.223,25.982],.028,m.steel)
  }
}

function danceRoom(b,block){
  const {box,rod,sign,m}=b
  const wood=m.desk.clone()
  wood.userData.tile=2.8
  for(let i=0;i<47;i++){
    const x=-20.709+(i+.5)*.232
    box(x,.008,21.911,.23,.016,8.731,wood)
    for(let j=0;j<3;j++)box(x,.017,17.752+(i*1.7%2.4)+j*2.81,.231,.002,.005,oak)
  }
  box(-9.844,1.745,21.967,.101,3.092,7.876,m.granite)
  for(let j=-3;j<=3;j++)box(-9.934,1.745,21.967+1.297*j,.036,3.029,.015,m.steel)
  for(const y of [.224,3.232])box(-9.933,y,21.967,.062,.052,7.836,m.steel)
  for(const [x,dir] of [[-10.265,1],[-20.294,-1]]){
    for(const y of [.807,1.079])rod([x,y,18.296],[x,y,25.691],.032,oak,.032,18)
    for(let i=0;i<6;i++){
      const z=18.482+i*1.381
      rod([x,.017,z],[x,1.048,z],.021,m.steel)
      rod([x,.44,z],[x+dir*.294,.44,z],.019,m.steel)
      b.cylinder(x,.047,z,.083,.072,m.steel)
    }
    block(x,22,.087,7.464)
  }
  b.group(-20.611,2.453,21.997,PI/2,()=>sign('形 随 心 动　　舞 由 心 生',0,0,0,5.459,.457,'#9d4332','','STKaiti'))
  for(let i=0;i<6;i++){
    const x=-13.813+i*.235
    b.cylinder(x,.394,18.041,.097,.785,i%2?0xb391a9:0x759a9e)
    b.cylinder(x,.782,18.041,.044,.014,0x504354)
  }
  block(-13.218,18.041,1.48,.272)
}

function musicRooms(b,block){
  const {box,group,rod,plane,part,sign,shade,m}=b
  const random=seeded(942)
  const sheet=new T.MeshStandardMaterial({map:drawn(512,342,(c,w,h)=>{
    c.fillStyle='#fff8e7';c.fillRect(0,0,w,h)
    c.fillStyle='#c3b597';c.fillRect(255,0,3,h);c.fillStyle='#282532'
    for(const x of [13,270]){
      c.font='bold 18px KaiTi, serif';c.textAlign='center'
      c.fillText(x===13?'放 学 铃':'合 奏',x+112,26)
      for(let r=0;r<6;r++){
        const y=47+48*r
        for(let j=0;j<5;j++)c.fillRect(x,y+j*5,227,1)
        for(let j=0;j<4;j++)c.fillRect(x+j*75,y,1,20)
        for(let j=0;j<12;j++){
          const u=x+11+j*18.65,v=y+2.5*Math.floor(random()*9)
          c.beginPath();c.ellipse(u,v,3.81,2.994,-.398,0,PI*2);c.fill()
          c.fillRect(u+2.64,v-16,1.19,16)
        }
      }
    }
  })})
  function book(x,y,z,w,tilt){
    box(x,y,z,w,w*.674,.012,paper).rotation.x=tilt
    plane(x,y,z+.009,w*.992,w*.658,sheet,[tilt,0,0])
  }
  function upright(x,z,yaw){
    group(x,0,z,yaw,()=>{
      part('Upright',0,0,0)
      part('PianoBench',0,0,.829)
      book(0,1.05,.193,.552,-.153)
      sign('X U G O U',0,.797,.154,.178,.029,'#f1cf82')
      shade(0,0,2.963,1.696)
      shade(0,.829,1.49,1.094)
    })
    const side=yaw===PI/2
    block(x,z,side?.737:1.579,side?1.579:.737)
    block(x+Math.sin(yaw)*.829,z+Math.cos(yaw)*.829,side?.366:.809,side?.809:.366)
  }
  upright(-4.92,25.418,PI)
  upright(-9.074,21.474,PI/2)
  for(let i=0;i<9;i++){
    const z=18.473+i*.796
    box(-2.378,2.164,z,.151,2.142,.717,i%2?0xb9a787:0xabb2ad,.031)
    for(let j=0;j<9;j++)box(-2.467,2.164,z-.313+j*.077,.022,2.103,.026,m.slats)
  }
  // A legible blackboard in the ensemble room. C, D, E, G and A on a treble staff.
  group(9.655,2.102,21.902,-PI/2,()=>{
    box(0,0,0,5.489,1.762,.086,m.steel)
    box(0,0,.05,5.348,1.643,.033,0x24483f)
    box(0,-.852,.096,5.493,.05,.212,m.steel)
    sign('放 学 铃　·　合 奏',0,.515,.074,2.174,.427,'#fbedb5','','STKaiti')
    for(let i=0;i<5;i++)box(0,.148-i*.103,.078,4.94,.009,.012,paper)
    for(const [i,bar] of songs.entries()){
      const left=-2.47+i*1.646
      box(left,-.058,.078,.016,.421,.012,paper)
      for(const [j,key] of bar.entries()){
        const x=left+1.646*(j+.5)/bar.length,y=-.367+[0,1,2,4,5][key]*.0515
        if(!key)box(x,y,.081,.223,.008,.013,paper)
        b.ball(x,y,.096,.067,paper,14).scale.set(1,.688,.14)
        box(x+.06,y+.146,.091,.012,.294,.011,paper)
      }
    }
    for(const x of [2.401,2.47])box(x,-.058,.078,.016,.421,.012,paper)
    box(-1.73,-.79,.117,.197,.079,.117,0x925328)
  })
  function stand(x,z,yaw){
    group(x,0,z,yaw,()=>{
      part('ScoreStand',0,0,0)
      book(0,1.099,.054,.46,-.305)
      shade(0,0,1.015,.826)
    })
    block(x,z,.527,.405)
  }
  stand(4.06,19.75,PI)
  for(let row=0;row<2;row++){
    const r=row?4.36:2.54
    for(let i=0;i<(row?7:5);i++){
      const a=(i-(row?3:2))*(row?.335:.471)
      const x=4.06+r*Math.sin(a),z=20.349+r*Math.cos(a)
      stand(x,z,a)
      const u=x+.69*Math.sin(a),v=z+.69*Math.cos(a)
      part('Chair',u,0,v,a);shade(u,v,1.374,1.347)
      block(u,v,.505,.553)
      if((i+row)%2===0){
        const dx=x+.392*Math.cos(a)+.259*Math.sin(a),dz=z-.392*Math.sin(a)+.259*Math.cos(a)
        part('Cello',dx,0,dz,a+PI)
        shade(dx,dz,.881,.683)
        block(dx,dz,.353,.231)
        rod([dx-.238,.021,dz],[dx,.534,dz],.011,m.black)
        rod([dx+.238,.021,dz],[dx,.534,dz],.011,m.black)
      }
    }
  }
  // Bass drum with hoops, tension lugs, tom-toms and spun cymbals.
  group(8.281,0,21.184,-2.15,()=>{
    const shell=0x8f3724
    function drum(x,h,z,r,d,turn){
      for(const [v,w,color,size] of [[0,d,shell,1],[-d/2,.024,m.steel,1.033],[d/2,.024,m.steel,1.033],
        [d/2+.016,.008,paper,.963],[-d/2-.016,.008,m.black,.963]]){
        const ax=turn?0:v,az=turn?v:0
        const mesh=b.cylinder(x,h+ax,z+az,r*size,w,color,r*size,28)
        if(turn)mesh.rotation.x=PI/2
      }
      for(let i=0;i<8;i++){
        const u=r*1.011*Math.sin(i*PI/4),v=r*1.011*Math.cos(i*PI/4)
        if(turn)rod([x+u,h+v,z-d*.49],[x+u,h+v,z+d*.49],.009,m.steel)
        else rod([x+u,h-d*.49,z+v],[x+u,h+d*.49,z+v],.009,m.steel)
      }
    }
    drum(0,.332,0,.319,.378,true)
    for(const d of [-1,1]){
      drum(d*.199,.827,.044,.169,.221,false)
      rod([0,.532,0],[d*.199,.831,0],.014,m.steel)
      const h=1.286+.137*d
      rod([d*.658,0,-.131],[d*.658,h+.037,-.131],.011,m.steel)
      b.cylinder(d*.658,h,-.131,.275,.031,m.gold,.067,36)
      for(const i of [0,2.094,4.189])rod([d*.658,.306,-.131],[d*.658+Math.sin(i)*.254,0,-.131+Math.cos(i)*.254],.011,m.steel)
    }
    shade(0,0,2.707,1.59)
  })
  block(8.281,21.184,1.465,1.562)
  for(const z of [19.13,20.57,22.01,23.45,24.89]){
    box(-2.033,2.163,z,.081,2.378,1.341,0xaf9578)
    for(let j=0;j<16;j++)box(-1.986,2.163,z-.609+.081*j,.037,2.384,.044,m.wood)
  }
}

function atelier(b,block){
  const {part,group,box,shade,plane,m,rod,cylinder}=b
  const random=seeded(19271)
  function study(pencil){
    const map=drawn(448,576,(c,w,h)=>{
      c.fillStyle=pencil?'#f7f2e6':'#b4bdaf';c.fillRect(0,0,w,h)
      c.fillStyle=pencil?'#eee5d4':'#b88d6f';c.fillRect(0,338,w,238)
      c.fillStyle=pencil?'#78736c50':'#50382e84'
      c.beginPath();c.ellipse(178,405,147,32,.021,0,2*PI);c.fill()
      function shape(x,y,r,colors){
        const g=c.createRadialGradient(x+r*.45,y-r*.42,0,x,y,r*1.039)
        colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
        return g
      }
      const white=['#fffdf4','#e9decb','#a99f8c','#72685d','#a39987']
      c.fillStyle=shape(201,273,149,white)
      c.beginPath();c.moveTo(142,109);c.lineTo(151,164)
      c.bezierCurveTo(151,193,89,217,95,281);c.bezierCurveTo(98,357,136,369,136,396)
      c.quadraticCurveTo(196,411,250,396);c.bezierCurveTo(250,355,297,328,296,278)
      c.bezierCurveTo(295,214,233,192,236,165);c.lineTo(241,109);c.closePath();c.fill()
      c.fillStyle='#71685b';c.beginPath();c.ellipse(192,109,49,10,0,0,PI*2);c.fill()
      for(const [x,y,r] of [[297,381,47],[239,437,38],[118,429,32]]){
        c.fillStyle=shape(x,y,r,pencil?['#f1e8d5','#a59987','#554b47','#756961']:['#ffd795','#c94e25','#782119','#9a3929'])
        c.beginPath();c.ellipse(x,y,r,r*.89,0,0,PI*2);c.fill()
        c.fillStyle='#503926';c.fillRect(x,y-r,4,19)
      }
      c.lineWidth=.79
      for(let i=0;i<8500;i++){
        const x=random()*w,y=random()*h
        c.strokeStyle=random()>.5?'#433c3429':'#fffff42a'
        c.beginPath();c.moveTo(x,y);c.lineTo(x+random()*14,y-random()*23);c.stroke()
      }
    })
    return new T.MeshStandardMaterial({map})
  }
  const studies=[study(false),study(true)]
  function easel(x,z,yaw,type){
    group(x,0,z,yaw,()=>{
      part('FrenchEasel',0,0,0)
      box(0,1.01,.138,.661,.818,.032,m.desk).rotation.x=-.18
      plane(0,1.012,.156,.602,.765,studies[type],[-.18,0,0])
      for(const d of [-1,1])box(.237*d,1.381,.093,.057,.042,.042,m.black)
      shade(0,0,1.602,1.062)
    })
    block(x,z,.762,.826)
  }
  function stool(x,z){
    cylinder(x,.433,z,.211,.058,m.slats)
    for(let i=0;i<3;i++){
      const u=Math.sin(i*2*PI/3),v=Math.cos(i*2*PI/3)
      rod([x+.164*u,.018,z+.164*v],[x+.101*u,.424,z+.101*v],.023,oak)
    }
    shade(x,z,.881,.882)
    block(x,z,.395,.398)
  }
  for(const [i,z] of [20.918,23.48].entries()){
    easel(16.76,z,-PI/2,i)
    if(!i)stool(15.818,z)
    easel(12.439,z,-PI/2,1-i)
    stool(11.46,z)
  }
  group(19.451,0,22.241,-PI/2,()=>{
    box(0,.797,0,2.318,.062,1.246,m.desk)
    for(const d of [-1,1])for(const f of [-1,1])box(1.078*d,.391,.539*f,.07,.781,.07,walnut)
    box(0,.837,0,2.251,.018,1.193,0x9b7058)
    box(0,.497,.586,2.249,.685,.043,0x92654f)
    for(let i=-12;i<=12;i++)box(i*.087,.506,.614,.04,.667,.031,0xac7761)
    const path=[[.123,0],[.133,.036],[.202,.159],[.206,.239],[.179,.302],[.083,.394],[.084,.479],[.108,.499],[.102,.515],[.086,.51],[.059,.473],[.053,.339]]
    const vase=new T.LatheGeometry(path.map(([r,y])=>new T.Vector2(r,y)),36)
    b.put(vase,m.limestone,-.16,.849,0)
    for(const [u,v,r] of [[.107,.098,.084],[.013,.262,.072],[-.308,.227,.063]]){
      b.ball(u,.84+r,v,r,0xa3381b,16).scale.y=.91
      rod([u,.836+1.8*r,v],[u-.017,.85+2.136*r,v],.005,walnut)
      shade(u,v,r*4,r*3,.849)
    }
    box(.544,.958,-.217,.217,.217,.217,m.plaster).rotation.y=.34
    b.ball(.544,1.177,-.217,.11,m.plaster)
    shade(0,0,3.953,2.81)
  })
  block(19.451,22.241,1.316,2.343)
  // Paper drawers and brush pots beside the still life, clear of the centre aisle.
  group(20.298,0,19.31,-PI/2,()=>{
    box(0,.409,0,2.604,.818,.696,walnut)
    box(0,.839,0,2.741,.057,.739,m.desk,.019)
    for(const d of [-1,1])for(let i=0;i<5;i++){
      const y=.132+.146*i
      box(d*.643,y,.361,1.261,.137,.042,oak)
      box(d*.643,y,.399,.288,.026,.063,m.steel)
    }
    for(let i=0;i<4;i++)box(.758,.882+.026*i,.019,.732,.025,.486,paper).rotation.y=.11*i
    for(const x of [-.983,-.657]){
      cylinder(x,.969,0,.092,.202,m.clayPot,.102)
      cylinder(x,1.071,0,.083,.006,walnut)
      for(let i=-3;i<=3;i++){
        const u=x+i*.048,h=1.181+random()*.129,v=random()*.17-.085
        rod([x+.02*i,1.064,v*.36],[u,h,v],.007,i%2?walnut:oak)
        rod([u,h,v],[u+.009*i,h+.036,v],.011,m.steel)
        rod([u+.009*i,h+.036,v],[u+.022*i,h+.087,v],.012,m.black,.003)
      }
    }
    for(const [i,color] of [0xac3133,0xe7b22a,0x2b7854,0x385882,0x534168].entries()){
      cylinder(-.296+i*.123,.928,.108,.049,.121,color)
      cylinder(-.296+i*.123,.998,.108,.051,.023,paper)
    }
    box(0,2.164,-.402,2.842,1.405,.066,walnut)
    box(0,2.164,-.355,2.755,1.309,.037,0xb6946a)
    for(const [j,study] of studies.entries())plane(j*.863-.821,2.164,-.331,.699,.949,study)
    box(.86,2.164,-.322,.704,.957,.016,paper)
    for(let i=0;i<9;i++)box(.86,2.493-.083*i,-.309,.543,.075,.008,
      [0xfcebc7,0xf2b457,0xd7652e,0xb32835,0x702955,0x314d73,0x2c8692,0x508458,0xa8ad60][i])
    for(let j=-1;j<=1;j++)b.ball(j*.84,2.591,-.303,.026,0xb52925)
    shade(0,0,4.132,1.608)
  })
  block(20.298,19.31,.75,2.745)
  for(let i=0;i<5;i++){
    const z=18.88+i*1.473
    group(9.949,1.965,z,PI/2,()=>{
      box(0,0,0,.958,1.229,.061,walnut)
      box(0,0,.038,.912,1.182,.031,paper)
      plane(0,0,.059,.769,.978,studies[i%2])
    })
  }
}

export function artsInterior(b,block,compact){
  foyer(b,block)
  southWing(b,block)
  danceRoom(b,block)
  musicRooms(b,block)
  atelier(b,block)
  b.bake()
  const hall=new T.Group(),kit=workshop(hall,b.m)
  const tubes=theatre(kit,block)
  kit.bake()
  // Reflect only when inside the studio. Both the frame and rail stay visible from the corridor.
  const mirror=new Reflector(new T.PlaneGeometry(7.76,2.992),{
    color:0xb9bfc2,textureWidth:compact?384:960,textureHeight:compact?256:576,
    clipBias:.001,multisample:0
  })
  if(compact)mirror.getRenderTarget().texture.type=T.UnsignedByteType
  mirror.position.set(-9.916,1.735,21.967)
  mirror.rotation.y=-PI/2
  mirror.visible=false
  b.root.add(hall,mirror)
  return {hall,mirror,tubes}
}
