import * as T from 'three'
import {rooms,spots,studios} from './campus.js'
import {planter} from './details.js'

const {PI}=Math
const [cx,base,cz]=rooms.arts.site
const half=cx-spots.arts.x

// Keep the envelope in both views. Only the inexpensive glazing behind the
// openings is swapped out when the entrance and studios come within sight.
export function artsDistant({box,m}){
  box(spots.arts.x+.31,2.24,cz,.09,4.25,26.85,m.wallGlass)
  box(cx,2.415,cz+26.16,41.4,3.45,.071,m.glass)
}

export function artsBuilding(b,env){
  const {box,group,part,m,rod,shade}=b
  const rain=0x587994,iron=0x425162
  const clear=new T.MeshStandardMaterial({color:0x9db3bf,metalness:.22,roughness:.16,
    transparent:true,opacity:.29,depthWrite:false,side:T.DoubleSide})
  const white=0xe5ebeb
  group(cx,base,cz,0,()=>{
    // The flight tower is higher than the auditorium. The glazed wing is one storey.
    box(0,-.139,5.89,42,.216,41.15,m.granite)
    box(0,5.96,-14.544,41.96,11.92,.243,m.facade)
    box(0,8.352,14.545,41.96,7.018,.223,m.facade)
    box(20.846,7.953,0,.275,15.91,29.25,m.facade)
    for(const z of [-14.54,14.54]){
      box(16.37,13.837,z,9.19,4.064,.239,m.facade)
      for(const y of [5.58,8.78,9.53])box(0,y,z,42.073,.23,.329,rain)
      box(16.37,12.52,z,9.249,.223,.329,rain)
      for(const x of [-19.29,-13.77,11.86,19.74])box(x,5.503,z,.233,10.984,.379,m.trim)
      for(const x of [-7.3,2.41,9.61]){
        const d=Math.sign(z)
        box(x,5.884,z+d*.437,.55,1.79,.618,m.steel)
        box(x,6.83,z+d*.62,.72,.19,1.08,iron)
        for(let i=0;i<9;i++)box(x,6.224+i*.054,z+d*.759,.483,.023,.131,iron)
      }
    }
    for(const y of [5.58,8.78,9.53,12.52])box(20.999,y,0,.14,.23,29.393,rain)
    box(11.88,13.796,0,.239,4.172,29.25,m.facade)
    for(const [x,w,y,color] of [[-4.55,32.92,11.527,m.granite],[16.41,9.33,15.884,m.limestone]]){
      box(x,y,0,w,.264,29.396,m.facade)
      box(x,y+.159,0,w-.263,.062,29.052,color)
      for(const d of [-1,1]){
        box(x,y+.341,14.492*d,w+.078,.466,.19,m.trim)
        box(x+w*.495*d,y+.332,0,.181,.461,29.08,m.trim)
      }
      for(let i=0;i<12;i++)box(x,y+.197,-13.6+2.47*i,w-.31,.057,.042,iron)
    }
    group(21.044,0,0,PI/2,()=>{
      for(let i=-4;i<=4;i++){
        box(3.094*i,14.339,0,2.72,1.14,.094,iron)
        for(let j=-1;j<=1;j++)box(3.094*i+j*.859,14.339,.047,.775,.971,.051,m.glass)
        box(3.094*i,13.73,.021,2.96,.082,.32,m.trim)
      }
    })
    for(let i=0;i<23;i++)box(20.934,16.312,-14.1+i*1.28,.083,.519,.07,m.steel)
    box(20.934,16.59,0,.081,.057,28.512,m.steel)
    // Approach from the square. In this local frame +Z looks west and +X runs south.
    group(-half,0,0,-PI/2,()=>{
      for(const d of [-1,1]){
        box(13.91*d,5.89,-.084,1.49,11.795,.219,m.facade)
        for(const y of [.526,4.934,5.58,8.78,9.53])box(13.917*d,y,.058,1.51,.148,.125,rain)
        for(let j=0;j<3;j++){
          const u=(9.39+j*1.917)*d
          part('ArtsColumn',u,-base,2.326)
          shade(u,2.326,2.44,2.44,-.103)
          env.block(spots.arts.x-2.326,cz+u,.87,.87)
        }
      }
      box(0,11.962,-.852,29.74,.633,8.31,m.facade)
      box(0,12.302,-.852,29.95,.126,8.553,m.steel)
      box(0,12.428,-.852,29.55,.164,8.171,rain)
      for(let u=-12;u<=12;u+=2){
        box(u,11.619,1.423,.451,.063,.448,iron)
        box(u,11.58,1.423,.378,.026,.373,m.light)
      }
      for(let i=-7;i<=7;i++){
        const u=i*1.75
        box(u,7.696,-.079,1.749,7.943,.126,m.glass)
        for(const y of [4.24,6.54,8.643,10.91])box(u,y,.002,1.748,.045,.087,iron)
      }
      for(let i=-7.5;i<=7.5;i++)box(i*1.75,7.593,.023,.074,8.13,.222,m.steel)
      part('ArtsPlaque',0,8.683,.255)
      ;[...'艺术馆'].forEach((letter,i)=>part('Glyph'+letter.codePointAt(0),(i-1)*2.257,8.683,.389).scale.set(1.393,1.393,1))
      box(0,3.761,.372,11.57,.29,1.36,m.granite)
      box(0,3.875,.401,11.74,.075,1.442,m.trim)
      box(0,3.099,-.021,26.263,1.136,.091,m.glass)
      for(const y of [2.525,3.662])box(0,y,.044,26.35,.089,.139,m.steel)
      for(let i=-10;i<=10;i++)box(i*1.25,3.066,.062,.065,1.102,.122,m.steel)
      // Centre pair held open. Sidelights and door frames retain clear glass.
      for(const d of [-1,1]){
        for(let j=1;j<=9;j++){
          const u=d*(j+.5)*1.31
          box(u,1.252,-.019,1.29,2.494,.02,clear)
          box(d*j*1.31,1.253,.019,.079,2.51,.104,m.steel)
          if(j<3)pull(u+(j===1?.53:-.53)*d)
          else box(u,.209,0,1.309,.418,.113,iron)
        }
        group(d*1.31,0,0,-d*PI/2,()=>{
          box(.621*d,1.237,0,1.235,2.415,.014,clear)
          for(const y of [.114,2.416])box(.616*d,y,0,1.263,.141,.077,m.steel)
          box(1.229*d,1.236,0,.088,2.406,.077,m.steel)
          pull(1.103*d)
        })
        env.block(spots.arts.x-.62,cz+d*1.31,1.26,.1)
        for(const u of [5.04,8.16]){
          planter(b,u*d,.788,true,.004,1.21)
          env.block(spots.arts.x-.788,cz+u*d,.574,.574)
        }
      }
      function pull(u){
        for(const d of [-1,1]){
          rod([u,.704,d*.103],[u,1.516,d*.103],.017,m.steel)
          for(const y of [.801,1.427])rod([u,y,0],[u,y,d*.109],.013,m.steel)
        }
      }
      box(0,-.064,.798,17.14,.128,1.62,m.limestone)
      box(0,-.105,1.76,17.36,.08,.379,m.granite)
      for(let i=-4;i<=4;i++)box(i*.924,3.602,.716,.317,.027,.143,m.light)
    })
    // Garden-facing elevation is continuous, with no portal or entrance trigger.
    for(const d of [-1,1]){
      box(20.84*d,2.46,20.51,.275,4.95,11.93,m.facade)
      for(const y of [.517,4.375])box(20.98*d,y,20.51,.186,.158,12.041,rain)
    }
    box(0,.437,26.344,41.83,.874,.236,m.facade)
    box(0,4.38,26.344,41.83,1.113,.236,m.facade)
    box(0,4.942,20.515,42.218,.214,12.236,m.trim)
    box(0,5.085,20.53,41.93,.129,11.79,m.masonry)
    for(let i=0;i<26;i++)box(-20.312+i*1.625,5.167,20.55,.047,.071,11.66,iron)
    for(const y of [.517,4.375])box(0,y,26.513,42.075,.158,.16,rain)
    for(const [a,c] of studios){
      const count=Math.round((c-a)/3.71),w=(c-a)/count
      for(let j=0;j<count;j++){
        const x=a+w*(j+.5)
        for(const d of [-1,1])box(x+d*(w/2-.169),2.323,26.344,.338,2.994,.235,m.facade)
        box(x,2.354,26.357,w-.64,3.013,.016,clear)
        for(let k=-2;k<=2;k++)box(x+k*(w-.73)/4,2.334,26.343,.066,2.964,.113,white)
        for(const y of [.894,3.051,3.79])box(x,y,26.35,w-.623,.083,.148,white)
        box(x,.867,26.338,w-.45,.092,.531,m.limestone)
      }
    }
  })
  env.block(cx,cz+5.89,41.998,41.15)
}
