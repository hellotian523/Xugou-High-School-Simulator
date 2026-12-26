import * as T from 'three'
import {labRooms} from './campus.js'
import {windowBay} from './classroom.js'
import {drawn} from './model.js'
import {flagMap} from './plaza.js'
import {schoolFitout,galleryFinish} from './classes.js'

const {PI}=Math, paint=0x478d80,trim=0x40575b,green=0x214a40

export function microscope({box,rod,cylinder,m},x,z){
  box(x,.835,z,.219,.072,.278,m.cream,.016)
  rod([x,.876,z-.09],[x,1.223,z-.128],.041,m.steel)
  rod([x,1.199,z-.121],[x,1.287,z+.044],.048,m.cream)
  rod([x,1.279,z+.015],[x,1.381,z+.101],.033,m.black)
  cylinder(x,1.214,z+.048,.032,.108,m.steel,.041,10)
  box(x,1.046,z+.034,.181,.027,.152,m.black)
  box(x,1.066,z+.035,.081,.011,.042,0xc9e0d4)
  cylinder(x,1.007,z-.097,.043,.143,m.black,.043,10).rotation.z=PI/2
  cylinder(x,.884,z+.039,.036,.028,m.head)
}

function drawings(leaf){
  const map=drawn(1024,512,(c,w,h)=>{
    c.fillStyle=leaf?'#214a40':'#f7f0d2';c.fillRect(0,0,w,h)
    c.fillStyle=c.strokeStyle=leaf?'#f4f4d5':'#254659'
    c.font='32px Microsoft YaHei, sans-serif';c.lineWidth=3
    if(leaf){
      c.fillText('叶脉观察',139,117)
      for(let i=0;i<3;i++)c.fillText(['主脉','侧脉','叶缘'][i],191,228+i*66)
      c.save();c.translate(682,261);c.rotate(.56)
      c.beginPath();c.moveTo(0,-214)
      c.bezierCurveTo(192,-91,131,63,0,181)
      c.bezierCurveTo(-131,63,-192,-91,0,-214)
      c.moveTo(0,-203);c.lineTo(0,240);c.stroke()
      c.lineWidth=1.6
      for(const d of [-1,1])for(let i=-6;i<=6;i++){
        const y=i*23,r=108*Math.sqrt(1-((y-20)/190)**2)
        c.beginPath();c.moveTo(0,y);c.quadraticCurveTo(d*r*.9,y-38,d*r,y-94);c.stroke()
      }
      c.restore()
    }else{
      c.fillText('组合体的三视图',86,75)
      c.beginPath();c.moveTo(159,263)
      for(const point of [[159,118],[257,118],[257,205],[408,205],[408,263]])c.lineTo(...point)
      c.closePath();c.stroke()
      c.strokeRect(578,118,140,145);c.strokeRect(159,318,249,140)
      c.fillRect(578,204,140,3);c.fillRect(256,318,3,140)
      c.strokeStyle='#ac624d';c.setLineDash([9,6]);c.lineWidth=1.8
      for(const x of [159,257,408])c.fillRect(x,271,1,39)
      for(const y of [118,205,263]){c.beginPath();c.moveTo(414,y);c.lineTo(566,y);c.stroke()}
    }
  })
  return new T.MeshStandardMaterial({map,emissiveMap:map,emissive:leaf?0x111515:0x797667})
}

export function labInterior(b,block,{windows,desk,book,lamp,glass}){
  const {box,plane,cylinder,group,sign,rod,part,shade,m}=b
  const flag=new T.MeshStandardMaterial({map:flagMap()}),sketch=drawings(false),leaf=drawings(true)
  const floor=m.tile.clone();floor.color.setHex(0xcbced0);floor.roughness=.31
  box(0,-.076,0,59.53,.152,13.36,floor)
  box(0,-.076,7.23,7.62,.152,1.12,floor)
  box(0,3.547,.48,59.55,.194,14.72,m.plaster)
  windows(0,-6.642,0,59.23,15,1.04,2.987)
  const {partition,entrance,doors}=schoolFitout(b,block,glass,paint)
  for(const d of [-1,1]){
    partition(d*29.668,0,.18,13.38)
    partition(d*16.71,1.43,.16,10.29)
    partition(d*3.81,2.01,.16,11.55)
  }
  group(0,0,-5.178,0,()=>galleryFinish(b,59.11,2.689,lamp))
  for(const z of [-1.7,1.47,4.64]){
    box(0,3.394,z,1.24,.122,.281,m.trim)
    box(0,3.326,z,1.18,.034,.214,lamp)
  }
  box(0,1.827,-6.334,5.359,2.146,.124,m.wood)
  box(0,1.827,-6.259,5.278,2.067,.036,0x215457)
  for(const s of [-1,1]){
    box(1.75*s,.411,-6.353,.04,.822,.04,m.black)
    box(1.75*s,.041,-6.301,.34,.082,.46,m.black)
  }
  sign('徐 沟 中 学     实 验 楼',0,2.441,-6.232,3.793,.346,'#ffedb8','','STKaiti')
  box(0,2.175,-6.229,4.51,.012,.012,m.gold)
  sign('←  仪器陈列室　通用技术教室',0,1.843,-6.231,4.354,.281)
  sign('化学实验室　生物实验室  →',0,1.313,-6.231,4.354,.281)
  block(0,-6.311,5.36,.45)
  entrance(0)
  for(const d of [-1,1]){
    for(let i=0;i<3;i++){
      const z=4.913-i*2.427
      group(d*3.621,1.866,z,-d*PI/2,()=>{
        box(0,0,0,1.226,1.421,.054,m.wood)
        box(0,0,.034,1.159,1.353,.02,m.cream)
        sign(['观察','思考','求证'][i],0,.432,.049,.689,.243,'#165357','','STKaiti')
        for(let j=0;j<6;j++)box(0,.102-j*.096,.052,.844,.019,.006,trim)
      })
    }
  }

  for(const [i,[cx,title]] of labRooms.entries()){
    // Two doors to each room, north corridor, south-facing windows.
    doors(cx,12.9,title)
    group(cx,0,1.4,-PI/2,()=>{
      const stop=(x,z,w,d)=>block(cx-z,1.4+x,d,w)
      box(5.178,.482,0,.185,.964,12.89,m.plaster)
      box(5.178,3.198,0,.185,.544,12.89,m.plaster)
      box(5.04,.94,0,.34,.074,12.89,m.trim)
      box(5.081,.456,0,.025,.894,12.89,paint)
      rod([4.85,3.142,-6.304],[4.85,3.142,6.304],.024,m.steel)
      for(const z of [-4.291,0,4.291]){
        for(const d of [-1,1])box(5.178,1.926,z+d*1.724,.185,2.007,.844,m.plaster)
        plane(5.116,1.931,z,2.54,1.938,glass,[0,-PI/2,0])
        group(.58,0,z,PI,()=>windowBay(b,0,i===1?0x9c3535:i===3?0x678276:undefined))
        for(const x of [-3.04,0,3.04])part('LouvreLight',x,3.097,z)
      }
      for(const x of [-2.23,2.23])for(const z of [-2.23,2.23])part('Fan',x,2.985,z)
      if(!i)return instruments(stop)
      const tech=i===1,chem=i===2
      box(0,1.816,-6.292,5.576,1.574,.138,m.steel)
      box(0,1.802,-6.213,5.481,1.459,.036,green)
      box(0,1.069,-6.133,5.548,.044,.223,m.steel)
      plane(0,2.983,-6.147,.822,.548,flag)
      for(const d of [-1,1]){
        box(d*1.587,2.98,-6.251,2.248,.442,.103,m.steel)
        sign(d===1?'求 实 创 新':'团 结 勤 奋',d*1.587,2.98,-6.182,2.176,.389,'#a12721','#f4efdd','STKaiti')
      }
      if(tech){
        box(0,1.817,-6.172,5.481,1.484,.028,0xfcf3d6)
        plane(0,1.818,-6.151,3.103,1.443,sketch)
        box(0,2.613,-6.123,5.61,.081,.082,m.black)
        box(0,1.078,-6.114,5.52,.04,.051,m.black)
        rod([0,3.447,-2.47],[0,2.984,-2.47],.036,m.steel)
        box(0,2.911,-2.47,.429,.17,.36,m.cream,.027)
        cylinder(.077,2.901,-2.661,.052,.06,m.black).rotation.x=PI/2
      }else if(i===3){
        plane(0,1.865,-6.172,3.261,1.414,leaf)
      }
      if(tech||chem){
        box(3.689,1.284,-6.312,1.286,2.566,.116,trim)
        box(3.689,1.132,-6.232,1.146,2.259,.055,0x597779)
        box(3.689,1.671,-6.193,.91,.932,.019,0x819b9d)
        box(3.689,2.39,-6.222,1.164,.182,.082,0x91a5a7)
        box(3.271,1.046,-6.149,.14,.031,.084,m.steel)
      }
      if(chem){
        part('WetBench',0,0,-4.4,PI)
        sign('实 验 记 录',-.52,2.279,-6.183,1.57,.23,'#f5dfa7')
        for(const [k,label] of ['序号','现象','记录'].entries()){
          sign(label,-1.431+k*1.389,1.941,-6.185,.596,.174)
          box(-2.118+k*1.389,1.703,-6.182,.011,.72,.009,m.cream)
        }
        for(let j=0;j<4;j++)box(-.035,1.354+j*.24,-6.184,4.163,.011,.008,m.trim)
      }
      else{
        desk(0,-4.4,2.75,.788)
        part('Bookends',-1.053,.793,-4.457)
        part('PenCup',.852,.793,-4.476)
        box(0,.341,-4.066,2.641,.682,.059,0xced7d5)
        if(tech){
          box(0,1.061,-4.4,.457,.334,.062,m.black)
          box(0,.875,-4.4,.054,.18,.048,m.black)
          plane(0,1.062,-4.358,.429,.293,sketch)
        }else microscope(b,0,-4.4)
      }
      stop(0,-4.4,chem?3.2:2.75,.817)
      shade(0,-4.4,4.94,1.754)
      for(let row=0;row<5;row++){
        const v=-1.724+row*1.413
        for(const d of [-1,1]){
          const x=d*(tech?2.414:2.217)
          if(chem)part('WetBench',x,0,v)
          else if(tech)for(const s of [-1,1]){
            const u=x+s*.911
            part('ITBench',u,0,v)
            if((row+s*d)%3===0)plane(u+.509,1.057,v-.01,.403,.314,sketch)
            if(row%2===0){
              box(u-.231,.761,v+.026,.297,.003,.211,m.cream)
              part('PenCup',u-.696,.76,v-.183)
            }
          }else{
            desk(x,v,3.193,.81)
            for(let j=-1;j<=1;j++){
              microscope(b,x+j*1.036,v)
              box(x+j*1.036+.275,.814,v+.092,.174,.041,.129,trim)
            }
          }
          const count=tech||chem?4:3
          for(let j=0;j<count;j++)part('LabStool',x+(j-(count-1)/2)*(chem?.814:tech?.911:1.02),0,v+.595)
          if(!tech)sign((row*2+(d<0?1:2))+' 组',x,.591,v+.418,.277,.101,'#f6faf6','#235d60')
          stop(x,v+.193,tech?3.635:3.221,1.212)
          shade(x,v+.17,5.142,2.08)
        }
      }
      for(const z of [-1.96,0,1.96]){
        group(-5.023,1.952,z,PI/2,()=>{
          box(0,0,0,.904,1.181,.057,m.steel)
          box(0,0,.04,.851,1.128,.034,m.cream)
          sign(['仔细观察','认真记录','整理台面'][1+Math.sign(z)],0,.374,.062,.686,.166,'#28675c')
          for(let j=0;j<8;j++)box(0,.136-j*.068,.065,.643,.01,.008,trim)
        })
      }
    })
  }

  function instruments(stop){
    sign('物 理 仪 器',0,2.946,-6.291,2.79,.396,'#154b4e','','STKaiti')
    for(let j=-2;j<=2;j++){
      const x=j*1.807
      box(x,1.204,-6.079,1.773,2.408,.49,m.wood)
      sign(['力学','热学','电学','光学','声学'][j+2],x,.332,-5.822,.738,.18,'#fff5ce','#39545d')
      box(x,1.453,-5.825,1.646,1.78,.03,0xeee6d4)
      for(let n=0;n<4;n++){
        const y=.565+n*.439
        box(x,y,-5.678,1.646,.041,.362,m.desk)
        for(let a=-1;a<=1;a++){
          const u=x+a*.455
          cylinder(u,y+.044,-5.68,.136,.047,m.black,.124,12)
          rod([u,y+.055,-5.68],[u,y+.282,-5.68],.017,m.steel)
          if((n+j+a)%2)b.put(new T.TorusGeometry(.108,.012,6,22),m.gold,u,y+.238,-5.68)
          else box(u,y+.22,-5.68,.184,.167,.102,trim)
        }
      }
      for(const s of [-1,0,1])box(x+s*.831,1.452,-5.476,.051,1.793,.062,m.wood)
      plane(x,1.452,-5.472,1.646,1.793,glass)
    }
    stop(0,-5.899,9.109,.944)
    for(const [i,z] of [-4.4,-1.7,1.32,4.38].entries()){
      for(const x of i?[2.24,-2.24]:[0]){
        desk(x,z,3.13,.934)
        box(x,.384,z,2.864,.736,.843,trim)
        box(x,.845,z+.114,2.656,.095,.126,m.black)
        for(let k=-12;k<=12;k++)box(x+k*.1,.895,z+.162,.007,.009,k%5?.046:.096,m.trim)
        for(const a of [-1,0,1]){
          const u=x+a*(.871+.067*i)
          box(u,.92,z+.11,.24,.059,.252,m.steel)
          rod([u,.95,z+.114],[u,1.296,z+.114],.016,m.steel)
          b.put(new T.TorusGeometry(.19,.018,9,27),m.black,u,1.317,z+.114,[0,1.141,0])
          const lens=b.ball(u,1.317,z+.114,.18,glass)
          lens.scale.set(1,1,.24);lens.rotation.y=1.141
        }
        book(x-.773,.792,z-.24)
        for(const d of [-1,1])for(const s of [-1,1])box(x+d*1.519,1.235,z+s*.42,.024,.868,.024,m.steel)
        box(x,1.682,z,3.091,.018,.91,glass)
        for(const d of [-1,1])plane(x,1.236,z+d*.419,3.008,.869,glass)
        stop(x,z,3.13,.954)
      }
    }
  }
}
