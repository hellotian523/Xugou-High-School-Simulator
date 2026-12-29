import * as T from 'three'
import {rooms,spots,studios} from './campus.js'
import {glazing} from './details.js'

const {PI}=Math
const [cx,base,cz]=rooms.arts.site
const half=cx-spots.arts.x

// Keep the envelope in both views. Only the inexpensive glazing behind the
// openings is swapped out when the entrance and studios come within sight.
export function artsDistant({box,m}){
  box(spots.arts.x+.31,base+1.461,cz,.09,2.91,8.67,m.wallGlass)
  box(cx,base+2.331,cz+26.16,41.4,3.45,.071,m.glass)
}

export function artsBuilding(b,env){
  const {box,group,part,m,rod}=b
  const rain=0x587994,iron=0x425162
  const clear=new T.MeshStandardMaterial({color:0x9db3bf,metalness:.22,roughness:.16,
    transparent:true,opacity:.29,depthWrite:false,side:T.DoubleSide})
  const white=0xe5ebeb
  group(cx,base,cz,0,()=>{
    // The flight tower is higher than the auditorium. The glazed wing is one storey.
    box(0,-base/2,5.89,42,base-.008,41.15,m.granite)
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
      box(0,1.623,0,3.481,3.254,.165,m.steel)
      for(let j=-1.5;j<=1.5;j++){
        box(j*.829,1.316,.106,.781,2.508,.091,m.wallGlass)
        box(j*.829,2.883,.106,.781,.529,.091,m.wallGlass)
      }
      for(const s of [-1,1])box(s*.112,1.191,.186,.029,.742,.088,m.trim)
      for(let j=0;j<6;j++)box(0,-.074-j*.144,.238+j*.272,4.062,.152,.282,m.masonry)
      env.block(cx+21.84,cz,1.695,4.066)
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
      const steel=0x548394,glazed=0x284254,trim=0xe2ddd1
      for(const d of [-1,1]){
        const x=d*12.156
        box(x,5.761,1.022,4.996,13.245,2.073,m.facade)
        for(const y of [3.669,6.788,10.831,12.072])box(x,y,1.082,5.069,.143,2.177,steel)
        box(x,12.514,1.067,5.141,.279,2.279,m.limestone)
        env.block(spots.arts.x-1.019,cz+x,2.105,4.997)
        if(d<0){
          box(x,5.244,2.143,2.331,11.478,.137,m.wallGlass)
          for(let j=-6;j<=6;j++)box(x+.179*j,3.813,2.263,.037,8.593,.066,m.trim)
          for(let j=0;j<6;j++)box(x,1.18+j*1.694,2.253,2.386,.073,.144,m.steel)
          for(const s of [-1,1])box(x+s*1.166,5.246,2.228,.091,11.54,.176,m.trim)
        }else{
          for(let i=-2;i<=2;i++)for(let k=-1;k<=1;k++)box(x+i*.586,8.607+k*.616,2.075,.206,.209,.084,iron)
          glazing(b,x+.798,1.27,2.081,1.822,1.336,2)
          for(let i=0;i<4;i++){
            box(15.69+i*1.421,1.91,.064,1.348,3.756,.132,steel)
            glazing(b,15.69+i*1.421,1.908,.155,1.094,3.347,i)
          }
        }
        box(d*6.978,3.492,.014,5.514,6.984,.184,m.wallGlass)
        for(let j=0;j<4;j++)box(d*(4.387+j*1.329),3.496,.114,.044,6.99,.08,iron)
        for(let j=0;j<5;j++)box(d*6.99,.471+j*1.394,.122,5.519,.052,.071,iron)
        box(d*9.936,-.17,1.651,.893,1.396,3.221,0x304745)
        for(let j=0;j<5;j++)env.hedges.push([spots.arts.x-.36-.59*j,cz+d*9.936,.882])
        env.block(spots.arts.x-1.651,cz+d*9.936,3.221,.893)
      }
      box(0,11.966,.774,19.446,1.869,1.987,m.facade)
      box(0,12.951,0,29.812,.14,.938,m.limestone)
      for(let u=-15;u<=15;u++){
        box(u*.956,12.725,1.807,.153,.228,4.316,m.limestone)
      }
      box(0,12.703,3.904,29.493,.319,.241,0x853831)
      box(0,6.958,.87,19.679,.481,2.34,m.granite)
      for(let j=-5;j<5;j++){
        const u=(j+.5)*1.932
        box(u,8.953,1.708,1.919,3.614,.098,m.panes[(j+6)%4])
        for(const k of [-1,0,1])box(u+.927*k,8.951,1.788,.072,3.61,.069,m.trim)
        box(u,9.656,1.799,1.899,.078,.081,m.trim)
      }
      for(let i=-5;i<=5;i++)box(i*1.932,8.95,1.829,.147,3.841,.296,steel)
      box(0,10.899,1.012,19.622,.27,2.031,steel)
      for(const [i,letter] of [...'艺术馆'].entries())part('Glyph'+letter.codePointAt(0),(i-1)*2.634,11.782,1.877).scale.set(1.19,1.19,1)
      box(0,5.524,1.527,11.861,.398,3.156,m.limestone)
      box(0,4.742,-.026,8.712,3.781,.174,m.wallGlass)
      for(let i=-2;i<=2;i++)box(i*1.714,4.742,.091,.044,3.791,.088,iron)
      for(const y of [3.279,4.657,6.049])box(0,y,.091,8.779,.046,.091,iron)
      box(0,2.841,0,8.684,.092,.312,trim)
      box(0,3.126,0,8.783,.498,.219,trim)
      box(0,2.613,.016,8.615,.372,.054,clear)
      for(const i of [-3,-1,1,3])box(i*1.369,2.626,.068,.07,.435,.132,trim)
      // Centre pair held open. Sidelights and door frames retain clear glass.
      for(const d of [-1,1]){
        for(let j=1;j<=2;j++){
          const u=d*(j*1.48+.57)
          box(u,1.217,-.019,1.46,2.425,.02,clear)
          box(d*(u*d+.74),1.221,.019,.079,2.448,.104,trim)
          box(u,.896,.041,1.474,.081,.086,trim)
          pull(u+(j===1?.59:-.59)*d)
        }
        box(d*1.31,1.235,.01,.078,2.469,.089,trim)
        group(d*1.31,0,0,-d*PI/2,()=>{
          box(.621*d,1.237,0,1.235,2.415,.014,clear)
          for(const y of [.114,2.416])box(.616*d,y,0,1.263,.141,.077,m.steel)
          box(1.229*d,1.236,0,.088,2.406,.077,m.steel)
          pull(1.103*d)
        })
        env.block(spots.arts.x-.62,cz+d*1.31,1.26,.1)
      }
      function pull(u){
        for(const d of [-1,1]){
          rod([u,.704,d*.103],[u,1.516,d*.103],.017,m.steel)
          for(const y of [.801,1.427])rod([u,y,0],[u,y,d*.109],.013,m.steel)
        }
      }
      box(0,-base/2,.586,19.293,base,1.172,glazed)
      for(let j=0;j<7;j++){
        const height=(7-j)*.124
        box(0,-base+height/2,1.31+j*.288,19.062,height,.288,0x304745)
        box(0,-base+height,1.42+j*.288,18.962,.015,.026,m.limestone)
      }
      for(let i=-3;i<=3;i++)box(i*1.452,5.31,1.718,.356,.044,.187,m.light)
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
