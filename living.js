import {bench,entry,lamp,glazing} from './details.js'
import {spots} from './campus.js'

const {PI}=Math
function apartment(b,env,id,x,z,width){
  const {m,group,box,sign}=b
  const h=16.64,bays=Math.round(width/3.636),step=(width-1.07)/bays
  const red=0xb74131,eave=0xdd592d
  group(x,0,z,0,()=>{
    box(0,h*.5,0,width,h,12.07,m.facade)
    box(0,1.617,0,width+.112,3.234,12.184,m.terracotta)
    box(0,.193,0,width+.184,.386,12.269,0x8e3c2e)
    for(const y of [3.254,13.159])box(0,y,0,width+.329,.174,12.381,red)
    for(const side of [-1,1])group(0,0,side*6.036,side>0?0:PI,()=>{
      for(let i=0;i<bays;i++){
        const u=(i+.5-bays/2)*step
        for(let j=0;j<5;j++){
          const y=1.888+3.238*j
          if(side>0&&j===0&&Math.abs(u)<2.91)continue
          const pane=(i*5+id*3+j*7)%4
          box(u,y,.075,2.074,2.014,.136,0x637274)
          box(u,y,.154,1.937,1.887,.051,m.panes[pane])
          box(u,y,.193,.059,1.884,.038,0x769394)
          box(u,y+.448,.201,1.976,.053,.043,0x739291)
          box(u,y-1.061,.171,2.272,.139,.489,m.masonry)
          box(u,y-1.006,.196,2.301,.044,.459,m.trim)
          if((i*29+j*11+id)%5<2)
            box(u+((i+j)%2?.439:-.439),y-.193,.187,.704,1.288,.016,pane===0?0x347a77:0x499293)
        }
      }
      for(let i=0;i<=bays;i++)box((i-bays/2)*step,14.83,.061,.26,3.227,.156,red)
      for(const d of [-1,1]){
        box(d*(width/2-.364),8.238,.087,.153,16.451,.165,0xedebe2)
        box(d*(width/2-.267),1.561,.14,.112,3.105,.173,red)
      }
    })
    for(const d of [-1,1])group(d*width/2,0,0,d*PI*.5,()=>{
      for(let j=1;j<5;j++)glazing(b,0,1.863+j*3.24,.043,.916,1.39,j)
      box(-3.103,1.89,.061,3.03,1.651,.083,m.facade)
      sign(id+' 号公寓',-3.103,1.877,.11,2.567,.801,'#973426')
    })
    entry(b,0,6.301,4.282,id+' 号楼')
    box(0,h-.242,0,width+.648,.528,12.687,eave)
    box(0,h+.061,0,width+.977,.188,13.073,0xb85233)
    box(0,h+.159,0,width-.427,.076,11.626,m.masonry)
    for(const d of [-1,1])box(0,h+.306,d*5.887,width+.531,.404,.196,0xc1613c)
    box(0,h+1.434,1.518,4.131,2.619,4.926,m.facade)
    box(0,h+2.803,1.511,4.715,.266,5.427,eave)
    box(0,h+2.951,1.511,4.319,.085,5.138,m.masonry)
    box(.751,h+1.179,4.019,.899,1.938,.101,0x4c4140)
    glazing(b,-.807,h+1.504,4.002,1.203,1.162,0)
    for(const d of [-1,1])for(const row of [-1,1]){
      const w=width*.5-4.836,x=d*(w/2+3.282),z=row*2.496
      box(x,h+.591,z,w,.119,3.604,0x374959).rotation.x=.159
      for(let i=0;i<=Math.round(w/1.81);i++){
        const X=x+w*(i/Math.round(w/1.81)-.5)
        box(X,h+.667,z,.047,.041,3.617,m.steel).rotation.x=.159
      }
      for(const i of [-1,0,1])box(x,h+.665-i*.278,z+i*1.755,w,.043,.064,m.steel)
    }
  })
  env.block(x,z,width+.497,12.965)
  for(const d of [-1,1])env.block(x+d*2.621,z+7.841,.48,.48)
}

export function flatBlock(b,env,x,z,w,d,n,base,roof){
  const {m,group,box}=b
  const h=3.822*n
  group(x,0,z,0,()=>{
    box(0,h/2,0,w,h,d,base)
    box(0,h+.109,0,w+.732,.295,d+.719,m.facade)
    box(0,h+.331,0,w-.282,.185,d-.369,roof||m.masonry)
    box(0,.27,0,w+.316,.54,d+.289,m.granite)
    for(let side=0;side<4;side++){
      const W=side%2?d:w,D=side%2?w:d
      const bays=Math.max(2,Math.floor(W/3.397))
      group(0,0,0,side*PI/2,()=>{
        for(let f=0;f<n;f++){
          const y=2.113+f*3.822
          env.ribbon(b,0,y,D/2+.038,W-1.84,2.234,bays,f)
          box(0,y-1.181,D/2+.044,W-1.43,.139,.344,m.trim)
          box(0,y+1.604,D/2+.131,W+.516,.207,.457,m.facade)
        }
        for(let i=1;i<bays;i++)box((W-1.84)*(i/bays-.5),h/2,D/2+.062,.655,h,.164,base)
      })
    }
  })
  env.block(x,z,w+.627,d+.639)
}

export function frontApartment(b,env){
  apartment(b,env,1,49,-105,69.43)
}
export function housing(b,env,district){
  const {m,box}=b
  const dorm=(id,x,z,w)=>district(kit=>apartment(kit,env,id,x,z,w),'house'+id,id+' 号公寓')
  const rows=[-105,-139,-173,-207,-241]
  for(const [i,z] of rows.entries()){
    if(i>0&&i<4)dorm([1,2,3,5][i],49,z,69.43)
    if(i===4){
      dorm(7,32.786,z,36.83)
      dorm(8,68.016,z,30.92)
    }
    if(i>=2)dorm([4,6,9][i-2],122,z,50.386)
    for(const [x,w] of i<2?[[49,69]]:[[49,69],[122,51]]){
      for(const d of [-1,1]){
        const X=x+d*w*.294
        box(X,.093,z+11.275,w*.36,.187,3.722,m.masonry)
        box(X,.198,z+11.275,w*.36-.422,.048,3.39,m.lawn)
        for(let j=-1;j<=1;j++)env.tree(X+j*6.4,z+11.275,7.25+(i+j)%4)
        for(let j=-2;j<=2;j++)env.hedges.push([X+j*2.503,z+12.471,1.241])
      }
      lamp(b,env,x-5.594,z+12.018)
    }
  }
  const {x,z}=spots.rest
  bench(b,x,z)
  env.block(x,z,2.061,.611)
  for(const [i,Z] of [-112,-176,-210,-244].entries())
    district(kit=>flatBlock(kit,env,170,Z,24.445,i===0?63.5:22.71,2,m.cream),'northWing'+i,'北区附楼 '+(i+1))
}

export function clinic(b,env){
  const {m,box}=b
  flatBlock(b,env,49,-75.221,67.893,12.141,2,m.facade)
  entry(b,65,-68.883,4.154,'医 务 室')
  for(const d of [-1,1])env.block(65+d*2.557,-67.344,.473,.473)
  for(let i=0;i<4;i++)box(22.14+i*8.69,1.715,-69.074,6.765,3.43,.351,m.metalPanel)
}

export function canteen(b,env){
  const {m,box,sign,group}=b
  const x=123,z=-115.31
  group(x,0,z,0,()=>{
    box(0,6.238,0,47,12.476,46.4,m.facade)
    box(0,1.797,0,47.2,3.594,46.6,m.terracotta)
    for(let side=0;side<4;side++)group(0,0,0,side*PI/2,()=>{
      const d=side%2?23.5:23.2,w=side%2?46.4:47
      const front=side===0||side===3
      box(0,3.67,d,w+.44,.174,.438,m.trim)
      box(0,8.06,d,w+.31,.119,.334,m.masonry)
      box(0,.223,d,w+.487,.446,.493,m.granite)
      for(let j=0;j<3;j++)for(let i=-4;i<=4;i++){
        const y=2.036+j*4.044,xx=i*5.09
        if(front&&j===0&&Math.abs(i)<=1)continue
        if(front&&j===1&&Math.abs(i)===1){
          for(const k of [-1,0,1])glazing(b,xx+k*1.237,y,d+.101,.904,2.232,0)
        }else glazing(b,xx,y,d+.136,j===2?2.67:3.121,j===2?2.029:2.342,(i+4+j)%4)
      }
      for(const offset of [-1,1]){
        const xx=(w/2-.648)*offset
        box(xx,6.13,d+.098,.191,12.26,.199,m.trim)
        box(xx,1.33,d+.14,.207,2.661,.229,0xc9c3b5)
      }
      if(front){
        box(0,1.753,d+.134,16.79,3.503,.137,0x4a3b39)
        for(const k of [-1,0,1])entry(b,k*5.507,d+.226,4.903)
        for(const k of [-1,1])for(const pos of [2.736,8.236]){
          const u=pos*k
          box(u,1.741,d+2.369,.502,3.49,.486,m.terracotta)
          box(u,.25,d+2.369,.598,.5,.578,m.granite)
          if(side===0)env.block(x+u,z+d+2.369,.601,.591)
          else env.block(x-d-2.369,z+u,.591,.601)
        }
        box(0,3.758,d+1.528,17.598,.718,3.261,m.terracotta)
        box(0,4.152,d+1.549,17.809,.091,3.389,0x8a483f)
        sign('学 生 餐 厅',0,3.742,d+3.167,5.51,.601,'#ffe7b0','','STKaiti')
        for(let j=-2;j<=2;j++)box(j*3.618,3.392,d+1.774,1.057,.069,.213,m.light)
      }
    })
    const slope=.091
    for(const d of [-1,1]){
      for(let j=0;j<23;j++){
        const height=(23-j)*.093
        box(d*(j+.5),12.393+height/2,0,1.012,height,46.36,m.facade)
      }
      box(d*12.031,13.407,0,24.176,.228,47.674,0x2467a2).rotation.z=-d*slope
      for(let k=-29;k<=29;k++)box(d*12.031,13.531,k*.81,24.176,.058,.071,0x5781ac).rotation.z=-d*slope
      box(d*23.923,12.289,0,.298,.245,47.486,0x6a3032)
      for(const k of [-1,1])box(d*12.042,13.397,k*23.856,24.25,.332,.162,m.trim).rotation.z=-d*slope
    }
    box(0,14.599,0,.284,.179,47.88,0x2c6ba1)
  })
  env.block(x,z,47.644,47.02)
  box(x,.011,-85.949,45.7,.044,11.94,m.tile)
  box(96.122,.012,z,6.538,.047,44.071,m.tile)
  for(const d of [-1,1]){
    for(const [px,pz,w,depth] of [[x+d*13.139,-86.201,5.879,2.801],[95.147,z+d*11.456,2.959,5.128]]){
      box(px,.241,pz,w,.482,depth,m.terracotta)
      box(px,.473,pz,w+.112,.108,depth+.113,0xaa5b41)
      box(px,.524,pz,w-.202,.064,depth-.204,m.lawn)
      env.block(px,pz,w+.114,depth+.118)
      for(let j=-1;j<=1;j++){
        const sx=px+(w>depth?j*1.58:0),sz=pz+(depth>w?j*1.382:0)
        b.cylinder(sx,.912,sz,.081,.864,m.bark)
        b.ball(sx,1.44,sz,j?.761:.918,j?0x4a6927:0x647b38,14).scale.y=.91
        b.shade(sx,sz,2.761,2.731,.566)
      }
    }
  }
}
