import * as T from 'three'
import {flatBlock} from './living.js'
import {entry,bench,lamp} from './details.js'
import {seeded} from './model.js'

const {PI,sin,cos}=Math
function dome(b,x,y,z,r){
  const {m,group,put,cylinder,rod}=b
  group(x,y,z,0,()=>{
    cylinder(0,.827,0,r*.881,1.654,m.facade,r*.881,48)
    cylinder(0,1.604,0,r*1.012,.255,m.steel,r*1.012,64)
    const silver=new T.MeshStandardMaterial({color:0xc8d3dd,metalness:.48,roughness:.374})
    put(new T.SphereGeometry(r,56,28,0,2*PI,0,PI*.567),silver,0,1.655+r*.2045,0)
    for(let i=0;i<8;i++){
      const a=i*PI*.5/8
      const hoop=new T.TorusGeometry((r+.005)*cos(a),.013,4,72)
      put(hoop,m.steel,0,1.655+r*(.2045+sin(a)),0,[PI/2,0,0])
    }
    for(let i=0;i<32;i++){
      const a=i*PI/16
      for(let j=0;j<10;j++){
        const point=k=>[(r+.013)*cos(a)*cos(k),(r+.013)*sin(k)+1.655+r*.2045,(r+.013)*sin(a)*cos(k)]
        rod(point((j-1)*PI/18),point(j*PI/18),.013,m.steel,.013,4)
      }
    }
  })
}

export function library(b,env){
  const {m,box,group,cylinder}=b
  const x=104,z=25.043
  group(x,0,z,0,()=>{
    box(-1.557,6.38,-.092,38.497,12.76,19.371,m.facade)
    box(-1.557,12.831,-.092,38.841,.278,19.782,m.trim)
    box(-1.557,13.046,-.092,38.113,.176,19.118,m.masonry)
    for(let i=0;i<4;i++)group(0,0,0,i*PI/2,()=>{
      const w=i%2?17.656:37.611,D=[9.635,17.75,9.821,20.861][i],cx=[-1.659,0,1.567,0][i]
      const n=i%2?3:6
      for(let j=0;j<3;j++){
        const y=2.21+j*4.108
        env.ribbon(b,cx,y,D,w,2.435,n*2,0)
        box(cx,y-1.281,D,w+.23,.133,.289,m.trim)
        box(cx,y+1.737,D,w+1.15,.168,.267,0x508196)
        for(let l=1;l<n;l++)box(cx+(l/n-.5)*w,y,D+.054,1.112,2.63,.216,m.facade)
      }
    })
    box(-14.72,6.769,9.114,12.248,13.538,2.368,m.facade)
    for(let j=0;j<3;j++){
      env.ribbon(b,-14.719,2.21+j*4.108,10.338,10.894,2.456,4,1)
      box(-16.778,2.21+j*4.108,10.443,.968,2.641,.219,m.facade)
    }
    box(-14.72,13.658,7.054,12.668,.246,7.218,m.trim)
    group(15.746,0,7.499,0,()=>{
      cylinder(0,6.437,0,4.87,12.874,m.facade,4.87,64)
      for(let i=0;i<=3;i++)cylinder(0,i*4.186+.115,0,4.926,.169,0x5a879d,4.926,64)
      for(let i=-1;i<4;i++)group(0,0,0,i*PI/5,()=>{
        for(let j=0;j<3;j++){
          const y=2.22+j*4.119
          box(0,y,4.844,1.279,2.422,.158,m.glass)
          box(0,y,4.947,.063,2.424,.08,m.trim)
          for(const d of [-1,1])box(0,y+d*.468,4.95,1.279,.072,.086,m.trim)
        }
      })
      cylinder(0,12.941,0,5.021,.266,m.trim,5.021,64)
    })
    box(0,2.008,10.443,8.538,4.016,1.873,m.facade)
    entry(b,0,11.406,6.051,'图 书 馆')
    box(-14.561,13.861,1.961,11.291,1.702,11.182,m.facade)
    dome(b,-14.561,14.705,1.961,4.541)
    dome(b,-6.467,13.161,-5.017,2.168)
  })
  env.block(102.456,z,38.83,19.811)
  env.block(89.214,34.886,12.526,1.118)
  env.block(x,35.519,8.54,1.82)
  env.block(119.716,32.55,8.226,9.54)
  for(const d of [-1,1])env.block(x+3.512*d,37.989,.423,.423)
}

export function arts(b,env){
  const {box,sign,m,cylinder}=b
  flatBlock(b,env,104,-34.38,41.97,29.332,3,m.facade,0x3576b7)
  box(104,6.439,-19.256,24.368,12.878,2.926,m.wallGlass)
  for(let i=-6;i<=6;i++)box(104+1.75*i,6.44,-17.768,.074,12.88,.134,m.steel)
  for(const d of [-1,1])for(let j=0;j<3;j++)cylinder(104+d*(9.397+j*1.988),6.176,-15.952,.39,12.352,m.facade)
  box(104,12.72,-17.131,29.191,1.015,7.524,m.facade)
  box(104,13.325,-17.131,29.87,.219,7.978,m.steel)
  box(104,9.202,-17.644,11.967,2.537,.399,m.terracotta)
  sign('艺 术 馆',104,9.222,-17.423,8.131,2.32,'#fff5e4','','STXingkai')
  entry(b,104,-17.554,7.553)
  env.block(104,-18.813,24.398,2.981)
  for(const d of [-1,1])env.block(104+d*11.385,-15.95,4.769,.786)
  for(let i=0;i<23;i++)box(84+i*1.818,11.917,-34.38,.086,.079,28.658,0x4889c7)
  for(const d of [-1,1]){
    box(104+11.349*d,.099,2.287,15.447,.199,17.416,m.masonry)
    box(104+11.349*d,.21,2.287,15.074,.037,17.114,m.lawn)
    for(let j=0;j<3;j++){
      env.tree(104+13.643*d,j*5.3-3,6.9+j*2)
      env.hedges.push([104+8.952*d,j*4.643-1.87,1.822])
    }
    bench(b,104+3.157*d,4,-d*PI/2)
    env.block(104+3.157*d,4,.73,2.09)
  }
  const rand=seeded(3210)
  for(const [z,d] of [[59,15.96],[85,16.41],[113,17.52],[140,17.886]])
    flatBlock(b,env,176,z,22.457,d,3,m.cream)
  for(let i=0;i<3;i++)flatBlock(b,env,112+i*27,140,20.469,12.423,3,m.facade)
  for(let x=141;x<204;x+=19.328)for(let z=-52;z<48;z+=16){
    if(x===141&&z>=-12&&z<=14)continue
    env.tree(x+rand()*4,z+rand()*6,8.5+rand()*5.1,true)
  }
  for(const z of [-15,49,116])lamp(b,env,76.84,z)
}
