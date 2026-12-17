import {bench,entry,lamp} from './details.js'
import {spots} from './campus.js'

const {PI}=Math
function apartment(b,env,id,x,z,width){
  const {m,group,box,sign}=b
  const floors=5,h=floors*3.26+.264,bays=Math.round(width/3.406)
  group(x,0,z,0,()=>{
    box(0,h*.5,0,width,h,12.07,m.facade)
    for(const side of [-1,1])group(0,0,side*6.073,side>0?0:PI,()=>{
      box(0,.597,0,width+.09,1.194,.27,m.terracotta)
      for(let j=0;j<floors;j++){
        const y=1.886+3.26*j
        env.ribbon(b,0,y,.015,width-.99,1.824,bays,2)
        box(0,y-.991,.064,width-.83,.16,.37,m.trim)
        box(0,y+1.002,.051,width+.24,.116,.358,m.facade)
        if(side>0&&j>0){
          box(0,y-.909,.332,width-1.06,.105,.796,m.masonry)
          box(0,y-.045,.627,width-1.11,.051,.061,m.steel)
          for(let i=0;i<bays;i++){
            const X=(i+.5-bays/2)*width/bays
            box(X,y-.463,.599,width/bays-.08,.739,.087,i%4===1?m.metalPanel:m.facade)
          }
        }
      }
      for(let i=0;i<=bays;i++){
        const X=(i/bays-.5)*width
        const wide=i%4===0||i===bays
        box(X,h/2,.077,wide?.904:.65,h,.33,wide?m.terracotta:m.facade)
      }
      box(0,h-.462,.104,width+.38,.664,.499,m.terracotta)
      box(0,h+.021,.101,width+.69,.314,.746,m.facade)
    })
    for(const d of [-1,1])group(d*(width*.5+.097),0,0,d*PI*.5,()=>{
      box(0,h*.5,.102,4.945,h,.472,m.terracotta)
      for(let j=0;j<4;j++)env.ribbon(b,0,1.712+j*3.254,.361,2.03,1.591,1,j)
      box(0,14.376,.373,2.56,2.63,.154,m.facade)
      sign(String(id),0,14.332,.461,2.12,2.41,'#983322')
    })
    box(0,8.51,6.288,5.99,17.01,1.399,m.terracotta)
    box(0,10.377,7,3.729,11.744,.102,m.wallGlass)
    for(let i=0;i<4;i++)box(0,6.219+i*3.201,7.061,3.712,.09,.173,m.steel)
    for(const d of [-1,0,1])box(d*.936,10.377,7.061,.086,11.744,.184,m.steel)
    box(0,17.56,4.18,6.264,1.301,6.126,m.facade)
    box(0,18.281,4.18,6.537,.185,6.37,m.trim)
    entry(b,0,7.116,4.282,id+' 号楼')
    box(0,h+.078,0,width+.86,.188,12.853,m.masonry)
    // Narrow tilted roof panels appear in the overhead view.
    for(const d of [-1,1])for(const row of [-1,1]){
      const w=width*.5-5,x=d*(w/2+3.621),z=row*2.428
      box(x,h+.667,z,w,.157,2.862,0x354959).rotation.x=.292
      for(let i=0;i<=Math.round(w/1.88);i++){
        const X=x+w*(i/Math.round(w/1.88)-.5)
        box(X,h+.748,z,.046,.034,2.889,m.steel).rotation.x=.292
      }
    }
  })
  env.block(x,z,width+1,13.492)
  env.block(x,z+6.989,6.097,.465)
  for(const d of [-1,1])env.block(x+d*2.621,z+8.654,.426,.426)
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

export function housing(b,env){
  const {m,box}=b
  const rows=[-105,-139,-173,-207,-241]
  for(const [i,z] of rows.entries()){
    if(i<4)apartment(b,env,[1,2,3,5][i],49,z,69.43)
    else{
      apartment(b,env,7,32.786,z,36.83)
      apartment(b,env,8,68.016,z,30.92)
    }
    if(i>=2)apartment(b,env,[4,6,9][i-2],122,z,50.386)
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
}

export function canteen(b,env){
  const {m,box,cylinder,sign,group}=b
  const x=123,z=-115.31
  flatBlock(b,env,x,z,45.78,43.853,3,m.facade,0x3e7cbc)
  group(x,0,z,0,()=>{
    box(0,5.989,22.334,18.589,11.981,.826,m.wallGlass)
    for(let i=-5;i<=5;i++)box(1.693*i,6.028,22.829,.081,12.028,.111,m.steel)
    for(let j=1;j<=6;j++)box(0,j*1.928,22.843,18.697,.068,.134,m.steel)
    box(0,4.281,24.384,20.263,.628,4.352,m.terracotta)
    box(0,4.717,24.404,20.424,.287,4.502,m.facade)
    for(const d of [-1,1]){
      for(const X of [9.18,4.939])cylinder(d*X,2.218,25.571,.348,4.436,m.facade)
      for(let i=0;i<3;i++)box(d*(12.72+i*3.94),5.961,22.23,.788,11.913,1.108,m.terracotta)
      entry(b,d*6.971,22.966,3.268)
    }
    entry(b,0,22.969,7.342)
    box(0,6.579,22.932,12.13,2.063,.31,m.facade)
    sign('学 生 餐 厅',0,6.588,23.116,10.233,2.162,'#ad2918','','STXingkai')
    for(let i=0;i<23;i++)box(-22+i*2,11.911,0,.093,.065,43.12,0x478ed0)
  })
  env.block(x,-92.779,19.163,.903)
  for(const d of [-1,1])for(const X of [9.18,4.939])env.block(x+d*X,-89.739,.71,.71)
  flatBlock(b,env,49,-75.221,67.893,12.141,2,m.facade)
  entry(b,65,-68.883,4.154,'医 务 室')
  for(let i=0;i<4;i++)box(22.14+i*8.69,1.715,-69.074,6.765,3.43,.351,m.metalPanel)
  for(const Z of [-112,-176,-210,-244])
    flatBlock(b,env,170,Z,24.445,Z===-112?63.5:22.71,2,m.cream)
}
