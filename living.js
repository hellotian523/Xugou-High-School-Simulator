import * as T from 'three'
import {bench,entry,lamp,glazing,plinth} from './details.js'
import {spots,porches} from './campus.js'
import {apartments} from './wings.js'

const {PI}=Math

export function flatBlock(b,env,x,z,w,d,n,base,roof){
  const {m,group,box}=b
  const h=3.822*n
  group(x,0,z,0,()=>{
    box(0,h/2,0,w,h,d,base)
    box(0,h+.109,0,w+.732,.295,d+.719,m.facade)
    box(0,h+.331,0,w-.282,.185,d-.369,roof||m.masonry)
    plinth(b,0,0,w+.316,.54,d+.289,m.granite)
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

export function housing(b,env){
  const {m,box}=b
  for(const {x,z,depth,half,east} of porches)b.group(x,0,z,east?PI/2:0,()=>{
    for(let i=0;i<3;i++){
      const len=depth-.14-.28*i,h=.13*(i+1)/3
      box(0,h/2-.005,len/2-.06,2*(half-.14-.28*i),h+.01,len+.12,m.tile)
      box(0,h-.014,len,2*(half-.14-.28*i),.028,.026,m.granite)
    }
  })
  for(const [i,x,z,w] of apartments){
    for(const d of [-1,1]){
      const X=x+d*w*.294,width=w*.36
      box(X,.093,z+11.275,width,.187,3.722,m.masonry)
      box(X,.198,z+11.275,width-.422,.048,3.39,m.lawn)
      const n=Math.floor(width/7)
      for(let j=0;j<n;j++)env.tree(X+((j+.5)/n-.5)*width,z+11.275,7.25+(i+j)%4)
      for(let j=-2;j<=2;j++)env.hedges.push([X+j*Math.min(2.503,(width-2.5)/4),z+12.471,1.241])
    }
    lamp(b,env,x-5.594,z+12.018)
  }
  const {x,z}=spots.rest
  bench(b,x,z)
  env.block(x,z,2.061,.611)
}

export function clinic(b,env){
  const {m,box}=b
  flatBlock(b,env,69.56,-75.221,26.774,12.141,2,m.facade)
  entry(b,65,-68.883,4.154,'医 务 室')
  for(const d of [-1,1])env.block(65+d*2.557,-67.344,.473,.473)
}

// The bronze frames and the red canopy remain in place across the doorway.
export function canteenPorch(b,env){
  const {m,box,sign,group}=b
  const {x,z}=spots.hall,gold=0xd3a145,red=0x9c3026
  const glass=new T.MeshStandardMaterial({color:0xbfd5de,metalness:.33,roughness:.17,transparent:true,opacity:.17,depthWrite:false,side:T.DoubleSide})
  group(x,0,z,0,()=>{
    box(0,3.431,1.12,23.495,.652,2.694,red)
    box(0,3.069,1.094,23.34,.074,2.582,0x64352e)
    box(0,3.002,.9,9.487,.103,1.994,m.trim)
    box(0,2.767,1.613,9.384,.391,.261,gold)
    for(const s of [-1,1]){
      const u=s*4.543
      box(u,1.362,1.521,.253,2.526,.493,gold)
      box(s*4.543,1.421,.581,.298,2.842,1.446,0x64322b)
      env.block(x+u,z+.808,.321,1.915)
      for(const pos of [1.336,2.927])box(s*pos,1.354,1.618,.106,2.454,.145,gold)
      box(s*2.899,.177,1.618,3.129,.099,.133,gold)
      box(s*2.899,2.515,1.618,3.129,.104,.133,gold)
      env.block(x+s*2.899,z+1.618,3.235,.153)
      b.plane(s*2.899,1.35,1.619,3.129,2.354,glass)
      b.plane(s*1.333,1.353,.773,1.679,2.424,glass,[0,PI/2,0])
      for(const y of [.177,2.515])box(s*1.333,y,.773,.077,.094,1.679,gold)
      box(s*1.284,1.341,1.372,.071,.651,.047,m.steel)
      box(s*1.452,4.197,2.298,.074,.92,.067,0x572523)
      sign(s<0?'餐':'厅',s*1.452,4.318,2.358,1.203,1.218,'#ad1017','','STKaiti')
      for(let i=1;i<=3;i++)box(s*i*2.794,3.012,1.956,1.292,.073,.162,m.light)
    }
  })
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
        if(front&&j===0&&Math.abs(i)<=(side===0?0:1))continue
        if(side===0&&j===1&&Math.abs(i)<=1){
          box(xx,y-.399,d+.159,4.976,3.032,.14,m.wallGlass)
          for(let k=-3;k<=3;k++)box(xx+k*.787,y-.399,d+.243,.06,3.046,.071,0x432f30)
          for(const a of [-1.063,-.876,.729])box(xx,y+a,d+.246,5.047,.061,.069,0x432f30)
          continue
        }
        if(front&&j===1&&Math.abs(i)===1){
          for(const k of [-1,0,1])glazing(b,xx+k*1.237,y,d+.101,.904,2.232,0)
        }else glazing(b,xx,y,d+.136,j===2?2.67:3.121,j===2?2.029:2.342,(i+4+j)%4)
      }
      for(const offset of [-1,1]){
        const xx=(w/2-.648)*offset
        box(xx,6.13,d+.098,.191,12.26,.199,m.trim)
        box(xx,1.33,d+.14,.207,2.661,.229,0xc9c3b5)
      }
      if(side===0){
        box(0,1.592,d+.176,9.296,2.809,.108,m.wallGlass)
        for(let i=-3;i<=3;i++)box(i*1.368,1.592,d+.259,.071,2.799,.073,0x432f30)
      }else if(front){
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
