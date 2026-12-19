import * as T from 'three'
import {drawn} from './model.js'

const {PI}=Math,sea=0x4c9191,mint=0xbbdbd7,edge=0x778786
export function clinicInterior(b,block,{windows,desk,book,lamp,glass}){
  const {box,part,plane,sign,group,cylinder,rod,shade,m}=b
  const floor=m.tile.clone();floor.color.setHex(0xe1eeec);floor.roughness=.33
  box(4.63,-.08,0,26.46,.16,12.04,floor)
  box(4.63,3.532,0,26.46,.164,12.04,m.plaster)
  windows(4.63,-5.984,0,26.36,8,1.11,2.957)
  windows(-4.9,5.967,PI,7.28,2,1.11,2.957)
  windows(9.535,5.967,PI,16.53,5,1.11,2.957)
  for(const x of [-6.318,-3.326,0,3.31,6.722,10.372,13.52,16.423]){
    for(const z of [-3.507,.12,3.571]){
      box(x,3.417,z,1.213,.093,.352,m.trim)
      box(x,3.361,z,1.129,.031,.291,lamp)
      for(let j=-4;j<=4;j++)box(x+.125*j,3.344,z,.014,.026,.287,m.trim)
    }
  }
  for(const d of [-1,1]){
    box(d*1.238,1.729,5.948,.101,3.458,.134,m.steel)
    box(d*1.168,1.211,5.302,.051,2.422,1.194,glass)
    for(const y of [.061,1.053,2.391])box(d*1.173,y,5.302,.074,.066,1.232,m.steel)
    box(d*1.173,1.233,4.726,.071,2.439,.066,m.steel)
    block(d*1.174,5.304,.061,1.193)
  }
  box(0,2.96,5.945,2.466,.981,.137,m.plaster)
  sign('安全出口',0,2.841,5.872,1.117,.261,'#ffffff','#18764c','Microsoft YaHei',true).rotation.y=PI
  for(const x of [-8.548,17.81])wall(x,-5.982,5.982)
  doorway(-2.19,3.244,1,'校医办公室')
  doorway(8.72,2.41,-1,'观察室')

  // Reception and the bank of connected waiting chairs.
  box(.423,.498,-2.863,3.741,.996,.876,mint)
  box(.423,1.021,-2.863,3.806,.071,.962,m.limestone,.024)
  box(.423,.514,-2.398,3.71,.434,.065,sea)
  sign('值 班 登 记',.423,.515,-2.359,1.621,.319,'#f5f9ef')
  paper(.244,1.059,-2.817)
  part('Thermos',1.759,1.057,-3.011)
  part('Swivel',-.497,0,-3.884,PI)
  box(.42,1.931,-5.686,4.015,1.213,.071,sea)
  sign('徐 沟 中 学　医 务 室',.42,1.936,-5.637,3.506,.517,'#fffef4')
  for(const d of [-1,1])rod([.42+d*1.67,2.477,-5.69],[.42+d*1.67,3.45,-5.69],.026,m.steel)
  shade(.421,-2.863,5.71,2.077)
  block(.423,-2.863,3.806,.968)
  block(-.497,-3.874,.631,.628)
  for(const z of [-3.876,4.79]){
    const d=z<0?1:-1
    group(5.82,0,z,d>0?0:PI,()=>{
      box(0,.337,0,4.168,.098,.128,edge)
      for(const a of [-1,1]){
        box(a*1.699,.194,0,.106,.388,.095,edge)
        box(a*1.699,.037,0,.136,.072,.697,m.steel)
      }
      for(let i=-3;i<=3;i++){
        const u=i*.586
        box(u,.435,0,.551,.086,.493,sea,.03)
        box(u,.714,-.253,.546,.523,.059,sea,.029).rotation.x=-.131
        for(const a of [-1,1])rod([u+a*.221,.337,0],[u+a*.221,.852,-.302],.018,m.steel)
        if(i%2){
          rod([u-.282,.354,.133],[u-.282,.657,.153],.023,m.steel)
          rod([u-.282,.656,.151],[u-.282,.657,-.223],.023,m.steel)
        }
        shade(u,0,1.062,1.242)
      }
    })
    block(5.82,z,4.154,.618)
  }
  sign('候 诊 区',8.599,2.211,-2.91,1.672,.42,'#ffffff','#36797a').rotation.y=-PI/2
  chart(8.59,.04,-PI/2)
  // Doctor's desk, glass-front storage and an eye chart.
  desk(-5.287,-.497,2.314,.87)
  part('Swivel',-5.684,0,-1.453,PI)
  part('Chair',-5.292,0,.424)
  box(-5.982,1.088,-.529,.582,.378,.064,m.black)
  box(-5.983,.942,-.492,.054,.294,.048,m.steel)
  box(-5.982,.807,-.536,.254,.025,.163,m.black)
  box(-5.964,.809,-.813,.436,.03,.127,edge)
  paper(-5.325,.792,-.437)
  book(-4.645,.792,-.562,.217)
  part('Thermos',-4.386,.792,-.724)
  block(-5.287,-.497,2.314,.871)
  block(-5.684,-1.453,.671,.663)
  block(-5.292,.424,.46,.47)
  chart(-8.429,2.973,PI/2)
  for(let i=0;i<3;i++)cabinet(-8.171,-4.576+i*1.237,PI/2)
  block(-8.171,-3.339,.713,3.711)

  const cloth=m.slip.clone();cloth.color.setHex(0x9ed5d4)
  for(const x of [10.45,13.528,16.39]){
    const z=-3.842
    shade(x,z,2.077,3.872)
    box(x,.522,z,1.043,.106,2.193,m.steel)
    box(x,.662,z,1.034,.201,2.136,m.slip,.065)
    box(x,.811,z-.719,.784,.168,.437,m.slip,.081)
    box(x,.772,z+.357,1.051,.108,1.472,cloth,.051)
    box(x,.824,z-.318,1.019,.059,.245,m.slip,.021)
    for(const d of [-1,1]){
      const end=z+1.109*d,top=d<0?1.18:.964
      for(const s of [-1,1]){
        const u=x+s*.528
        rod([u,.073,end],[u,top,end],.026,m.steel)
        cylinder(u,.082,end,.073,.05,edge).rotation.z=PI/2
      }
      for(const y of [top,top-.157])rod([x-.528,y,end],[x+.528,y,end],.025,m.steel)
    }
    block(x,z,1.121,2.362)
    const side=x-.954
    box(side,.398,z-.674,.558,.796,.586,mint,.024)
    box(side,.812,z-.674,.589,.048,.618,m.limestone)
    for(const y of [.663,.366])box(side,y,z-.366,.235,.027,.045,m.steel)
    block(side,z-.674,.59,.618)
    // Gathered curtains run on ceiling tracks between beds.
    const rail=x-1.411
    rod([rail,2.768,-5.788],[rail,2.768,-1.523],.029,m.steel)
    for(const u of [-5.463,-1.723])rod([rail,2.768,u],[rail,3.45,u],.012,m.steel)
    for(let j=0;j<19;j++){
      const u=-5.587+j*.109
      rod([rail,2.754,u],[rail,2.592,u],.011,m.steel)
      box(rail,1.454,u,.019,2.396,.162,cloth).rotation.y=(j%2?1:-1)*.794
    }
    block(rail,-4.59,.128,2.12)
  }
  for(let i=0;i<2;i++)cabinet(17.475,2.65+1.247*i,-PI/2)
  block(17.475,3.271,.669,2.48)
  function wall(x,a,c){
    box(x,1.725,(a+c)/2,.173,3.45,c-a,m.plaster)
    box(x,.582,(a+c)/2,.191,1.164,c-a,mint)
    box(x,1.161,(a+c)/2,.214,.032,c-a,sea)
    box(x,.065,(a+c)/2,.216,.13,c-a,edge)
    block(x,(a+c)/2,.214,c-a)
  }
  function doorway(x,z,d,label){
    wall(x,-5.981,z-1.042);wall(x,z+1.042,5.981)
    box(x,2.957,z,.177,.986,2.084,m.plaster)
    box(x,2.469,z,.211,.083,2.181,sea)
    for(const a of [-1,1])box(x,1.236,z+a,.215,2.47,.082,sea)
    sign(label,x+.143*d,2.815,z,1.928,.351,'#ffffff','#36797a').rotation.y=d*PI/2
  }
  function paper(x,y,z){
    box(x,y+.009,z,.322,.016,.239,m.trim)
    for(let j=-3;j<=3;j++)box(x,y+.019,z+.027*j,.255,.002,.0018,edge)
    rod([x+.179,y+.017,z-.069],[x+.229,y+.017,z+.078],.007,m.denim)
  }
  function cabinet(x,z,yaw){
    group(x,0,z,yaw,()=>{
      box(0,.406,0,1.194,.812,.612,mint)
      box(0,1.421,-.278,1.19,1.236,.056,m.trim)
      for(const d of [-1,1]){
        box(.576*d,1.421,0,.047,1.236,.612,m.trim)
        box(d*.269,1.419,.272,.558,1.177,.033,glass)
        box(.034*d,1.426,.302,.027,1.164,.051,edge)
        box(d*.094,1.412,.357,.021,.172,.029,m.steel)
      }
      for(let j=0;j<=3;j++){
        const y=.814+j*.405
        box(0,y,0,1.167,.041,.603,m.trim)
        if(j===3)break
        for(let i=-2;i<=2;i++){
          const u=i*.207
          box(u,y+.161,0,.172,.272,.178,m.cream)
          box(u,y+.149,.093,.172,.067,.013,(i+j)%2?sea:m.denim)
        }
      }
      shade(0,0,1.697,1.123)
    })
  }
  function chart(x,z,yaw){
    const map=drawn(384,768,c=>{
      c.fillStyle='#fcfcf5';c.fillRect(0,0,384,768)
      c.strokeStyle='#192629'
      for(let j=0;j<10;j++){
        const n=Math.min(8,j+1),s=54/(1+j*.56)
        for(let i=0;i<n;i++){
          c.save();c.translate(192+(i-(n-1)/2)*325/n,98+j*67)
          c.rotate(PI/2*((j*3+i*i+i+j*i)%4))
          c.lineWidth=s*.19;c.beginPath()
          for(const y of [-.5,0,.5]){c.moveTo(-s/2,y*s);c.lineTo(s/2,y*s)}
          c.moveTo(-s/2,-s/2);c.lineTo(-s/2,s/2);c.stroke();c.restore()
        }
      }
    })
    group(x,1.718,z,yaw,()=>{
      box(0,0,0,.75,1.433,.049,edge)
      plane(0,0,.031,.689,1.378,new T.MeshBasicMaterial({map}))
    })
  }
}
