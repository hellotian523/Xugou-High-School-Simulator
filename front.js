import * as T from 'three'
import {drawn} from './model.js'
import {glazing,calligraphy,lamp,entry,planter} from './details.js'

const {PI,sin,cos}=Math

function badge(){
  const map=drawn(512,512,(c,w,h)=>{
    c.translate(w/2,h/2)
    c.fillStyle='#205192';c.strokeStyle='#c7d5ed'
    c.beginPath();c.arc(0,0,244,0,PI*2);c.fill()
    for(const [r,weight] of [[242,11],[221,5],[155,6]]){
      c.beginPath();c.lineWidth=weight;c.arc(0,0,r,0,PI*2);c.stroke()
    }
    c.fillStyle='#dee7f6';c.textAlign='center';c.textBaseline='middle'
    c.font='bold 50px STXingkai,KaiTi'
    for(let i=0;i<4;i++){
      c.save();c.rotate((i-1.5)*.529);c.fillText('徐沟中学'[i],0,-189);c.restore()
    }
    c.font='bold 33px Georgia'
    const letters='XUGOU MIDDLE SCHOOL'
    for(let i=0;i<letters.length;i++){
      c.save();c.rotate((9-i)*.149);c.fillText(letters[i],0,188);c.restore()
    }
    c.lineWidth=18
    for(const d of [-1,1]){
      c.beginPath();c.moveTo(0,73);c.quadraticCurveTo(48*d,34,112*d,30)
      c.lineTo(d*96,-67);c.quadraticCurveTo(d*52,-38,0,23);c.closePath();c.stroke()
    }
    c.beginPath();c.arc(0,-71,32,0,PI*2);c.fill()
    c.font='bold 38px Georgia';c.fillText('1946',0,111)
  })
  return new T.MeshStandardMaterial({map,roughness:.36,alphaTest:.45})
}

function tower(b,x,z,hands,env){
  const {m,box,rod,ball,group,sign}=b
  const side=Math.sign(x)
  group(x,0,z,0,()=>{
    box(0,9.09,-5.91,4.54,18.18,12.76,m.terracotta)
    box(0,18.284,-5.91,4.88,.211,13.1,0x8d4539)
    box(0,18.417,-5.91,4.96,.085,13.22,m.granite)
    // Only the south face carries a clock. The side walls have different inscriptions.
    group(2.27*side,0,-5.91,side*PI/2,()=>{
      const words=side<0?['勿以善小而不为','勿以恶小而为之']:['立学以读书为本','立身以立学为先']
      const gold=side<0?'#f9d66d':'#302520'
      box(0,3.587,.042,12.76,.132,.139,m.facade)
      box(0,.297,.042,12.76,.594,.116,m.granite)
      for(let f=0;f<4;f++){
        const u=side*5.22,v=1.981+f*3.72
        box(u,v,.064,1.19,2.005,.128,m.wallGlass)
        for(let j=-3;j<=3;j++)box(u+j*.181,v,.165,.031,2.016,.036,m.trim)
        for(const s of [-1,1])box(u,v+s*1.024,.126,1.356,.066,.242,m.limestone)
      }
      for(const [j,line] of words.entries()){
        const u=(j-.5)*4.896-side*.808
        for(const [i,c] of [...line].entries()){
          const v=4.579+(6-i)*(side>0&&!j?1.72:1.469)
          sign(c,u+.057,v-.058,.045,1.37,1.483,'#672d24','','STKaiti')
          sign(c,u,v,.068,1.37,1.483,gold,'','STKaiti')
        }
      }
      const ink=new T.MeshStandardMaterial({color:0x2056a2})
      const crest=new T.Shape()
      crest.moveTo(1.33,1.73)
      crest.bezierCurveTo(-2.24,.22,-2.28,-2.23,-.22,-1.19)
      crest.bezierCurveTo(-1.59,-1.47,-.44,.11,1.286,.832)
      crest.lineTo(1.33,1.73)
      const flare=new T.Shape()
      flare.moveTo(1.12,.571)
      for(const [u,v] of [[.564,-.415],[-.365,-.405],[1.048,-.699],[.191,-1.687],[-.293,-1.629],[.436,-.956],[-.656,-.795],[-.36,-.235]])
        flare.lineTo(u,v)
      b.put(new T.ExtrudeGeometry([crest,flare],{depth:.051,bevelEnabled:false}),ink,1.64,15.96,.012)
      if(side<0)box(.803,11.77,.056,.928,.367,.114,m.black)
    })
    box(0,6.997,.497,1.879,13.982,.15,m.facade)
    for(let i=0;i<5;i++){
      const y=1.836+2.766*i
      box(0,y,.606,1.756,.889,.117,m.wallGlass)
      for(const d of [-1,0,1])box(.85*d,y,.677,.051,.915,.088,m.steel)
      box(0,y-.484,.684,1.849,.077,.186,m.trim)
    }
    for(const d of [-1,1])box(d*1.574,6.96,.607,1.325,13.92,.342,m.terracotta)
    box(0,.28,.642,4.539,.56,.32,m.granite)
    group(0,16,-1.76,0,()=>{
        box(0,0,2.33,3.69,3.7,.205,m.granite)
        box(0,0,2.461,3.41,3.44,.09,m.trim)
        for(let j=0;j<60;j++){
          const a=j*PI/30
          box(1.433*sin(a),1.433*cos(a),2.53,j%5?.022:.091,j%5?.091:.279,.022,m.black).rotation.z=-a
        }
        for(const [face,length,r] of [[2.642,.87,.097],[2.692,1.31,.058]]){
          hands.push(group(0,0,face,0,()=>{
            rod([0,-.18,0],[0,length,0],r,m.black,r*.53).userData.mobile=true
          }))
        }
        ball(0,0,2.74,.11,m.black)
    })
    // Continue the glazed wing up to the tower, with a recessed upper window band.
    const mid=-side*6.841
    box(mid,7.748,-6.22,9.154,15.496,12.084,m.facade)
    for(const s of [-1,1])group(mid,0,-6.22+s*6.037,s>0?0:PI,()=>{
      for(let j=-1;j<=1;j++){
        for(let f=0;f<3;f++)glazing(b,j*3.023,2.22+3.85*f,.06,2.79,3.019,j+f+1)
        box(j*3.023+1.41,5.952,.312,.406,11.83,.755,m.terracotta)
      }
      box(0,13.82,.033,9.147,2.74,.172,m.wallGlass)
      for(const d of [-1,1])box(d*2.126,13.82,.155,.091,2.808,.161,m.steel)
      for(const y of [11.97,15.363])box(0,y,.143,9.28,.427,.565,m.facade)
    })
    box(mid,15.667,-6.25,9.248,.231,12.872,m.granite)
    box(mid,.13,1.312,9.265,.26,1.383,m.lawn)
    for(let j=-3;j<=3;j++)env.hedges.push([x+mid+1.296*j,z+1.313,1.126])
  })
  env.block(x,z-5.74,4.84,13.096)
  env.block(x-side*6.841,z-5.141,9.256,14.288)
}

function mainWing(b,d,env){
  const {m,box,group,rod}=b
  const degrees=PI/180
  const segments=[[22.8,19.02,9],[41.2,14.23,15.4]]
  let front=147.4
  // Two tangent planes on each side wrap around the school motto court.
  for(let j=0;j<2;j++){
    const [start,w,deg]=segments[j]
    const a=deg*degrees
    const cx=d*(start+w*.5*cos(a)),cz=front+w*.5*sin(a)
    group(cx,0,cz,-d*a,()=>{
      box(0,7.85,-6.13,w+.15,15.7,12.22,m.terracotta)
      box(0,13.825,-5.96,w+.32,3.75,12.53,m.facade)
      box(0,.306,-.08,w,.61,.53,m.granite)
      for(const [y,h,depth] of [[3.86,.27,.89],[11.84,.27,1.04],[15.84,.39,1.13],[16.13,.104,1.32]])
        box(0,y,0,w+.37,h,depth,m.facade)
      box(0,15.94,-6.05,w+.42,.31,12.96,m.facade)
      box(0,16.13,-6.14,w-.12,.09,11.94,0x417ca5)
      const n=j?5:6,step=w/n
      for(let i=0;i<n;i++){
        const x=(i+.5-n/2)*step
        box(x,6.139,.168,step-.207,10.97,.32,m.metalPanel)
        for(let k=0;k<4;k++){
          const y=[2.073,5.633,9.85,13.84][k]
          if(k===3&&j&&x*d>1){
            box(x,y,.38,step+.038,3.134,.115,m.wallGlass)
            for(const a of [-.5,0,.5])box(x+step*a,y,.507,.085,3.16,.181,m.trim)
          }else glazing(b,x,y,.38,step-(k===3?.96:.587),k===3?2.23:2.457,(i*5+k+j+2*d+4)%4)
        }
        box(x-step/2,6.121,.486,.487,11.455,.541,m.terracotta)
        box(x-step/2,13.914,.382,.301,3.383,.426,m.facade)
        box(x,7.7,.355,step-.504,.111,.141,m.steel)
      }
      for(const y of [3.79,7.68,11.57,15.59])box(0,y,-12.3,w+.26,.19,.63,m.facade)
      group(0,0,-12.27,PI,()=>{
        for(let f=0;f<4;f++)env.ribbon(b,0,2.08+f*3.9,.041,w-.54,2.33,n,f)
      })
      for(let i=0;i<2;i++){
        const x=(i-.5)*w*.47
        const text=d>0?'博学敏思':'厚德笃志'
        calligraphy(b,text[d>0?2*j+i:2-2*j+i],x,17.465,.045,2.105,2.245,true)
      }
    })
    for(let i=0;i<Math.ceil(w/2);i++){
      const t=(i+.5)*w/Math.ceil(w/2)
      env.block(d*(start+t*cos(a)),front+t*sin(a)-6.21,2.05,13.92)
      if(j)env.block(d*(start+t*cos(a)+2.71),front+t*sin(a)-8.5,2.1,9)
    }
    front+=w*sin(a)
  }
  // Articulated corners at the outside of the arcade.
  group(d*23.8,0,147.7,0,()=>{
    box(0,8,-.23,3.8,16,2.46,m.terracotta)
    box(0,13.97,-.07,4.15,4.03,2.43,m.facade)
    box(0,16.09,-.12,4.38,.23,2.86,m.trim)
    glazing(b,0,13.77,1.18,1.964,2.26,1)
    for(const y of [2,5.72,9.78])glazing(b,0,y,1.064,1.98,2.09,0)
  })
  for(let i=0;i<2;i++){
    const x=d*(19.75+5.6*i)
    for(const y of [16.5,18.48])rod([x,y,146],[x,y-.1,142],.044,m.steel)
  }
}

// Layered limestone. A rounded superellipse gives the face enough flat area
// for the inscription while the strata carry through to the sides.
export function monument(b,env){
  const {m,group,ball,shade}=b
  const z=184.48
  group(0,0,z,0,()=>{
    shade(0,0,9.1,4.55,.025)
    b.part('Monument',0,.196,0).scale.y=.85
    for(const [i,char] of [...'厚德笃志博学敏思'].entries()){
      const x=(i-3.5)*.438+(i<4?-.117:.117)
      b.part('Glyph'+char.codePointAt(0),x,1.182,.856).scale.set(.348,.353,.42)
    }
  })
  env.block(0,z,5.71,2.26)
  const plinth=178.85
  b.part('Ribbon',0,.558,plinth).scale.set(1.11,1.12,1)
  shade(0,plinth,10,9,.029)
  env.block(0,plinth,6.815,5.58)
  for(const d of [-1,1]){
    planter(b,d*3.445,z,true,.018,1.3)
    for(let i=0;i<8;i++){
      const x=d*(4.051+1.969*i)
      ball(x,.264,z+1.264,.243,m.limestone,24)
      b.cylinder(x,.04,z+1.264,.13,.061,m.granite)
      shade(x,z+1.264,.976,.79,.021)
      env.block(x,z+1.264,.382,.382)
    }
    for(let i=0;i<6;i++)planter(b,(7.62+i*2.66)*d,149.4)
    lamp(b,env,d*14.86,185.29,true)
  }
}

export function officeSide(b,env){
  for(const d of [-1,1])officeBlock(b,env,d)
  b.box(0,12.37,138.44,11.78,16.54,14.84,b.m.facade)
}
function officeBlock(b,env,d){
  const {m,box,group,shade}=b
  const Z=146
  mainWing(b,d,env)
  if(d>0)group(5.386,0,138.67,-PI/2,()=>{
    entry(b,0,0,2.8)
    box(0,3.136,.103,2.89,.947,.189,0x82261e)
    b.sign('办公楼',0,3.196,.203,1.827,.683,'#ffe6aa','','STKaiti')
    box(0,.03,.548,2.666,.021,1.02,0x793b30)
    for(const side of [-1,1])box(side*.667,1.195,.126,1.258,.086,.019,0xa9382b)
  })
  group(0,0,Z,0,()=>{
    // Tall square tiled arcade with a deep reveal between each pair of columns.
      const X=d*15.38
      box(X,9.547,-7.57,19.23,19.094,14.38,m.facade)
      box(X,7.122,-.155,18.95,14.244,.55,m.terracotta)
      box(X,.21,.094,19.2,.42,.99,m.granite)
      for(let i=0;i<5;i++){
        const x=d*(7.84+i*3.205)
        for(let f=0;f<4;f++){
          const y=1.833+f*3.217
          box(x,y,.152,2.866,3.132,.27,m.metalPanel)
          glazing(b,x,y,.31,2.512,1.9,(i+3*f+3+d)%4)
        }
      }
      for(let i=0;i<6;i++)glazing(b,d*(7.734+3.123*i),16.14,-.29,2.11,2.288,(i+1)%3)
      box(X,18.86,-.114,19.33,.42,.85,m.facade)
      box(X,18.628,.052,19.279,.075,.399,m.granite)
      box(X,19.25,-7.424,19.86,.34,15.39,m.facade)
      box(X,19.52,-7.446,20.17,.184,15.67,m.trim)
      box(X,19.63,-7.446,19.36,.066,14.78,m.granite)
      group(X,0,-14.82,PI,()=>{
        for(let f=0;f<5;f++){
          env.ribbon(b,0,2.26+f*3.763,0,18.22,2.309,6,f)
          box(0,3.747+f*3.763,0,19.2,.149,.74,m.facade)
        }
      })
      env.block(X,Z-7.3,19.27,15.42)
  })
}
export function office(b,env){
  const {m,box,group,sign,plane,rod,cylinder}=b
  const hands=m.clockHands,Z=146
  group(0,0,Z,0,()=>{
    for(const d of [-1,1]){
      for(const y of [1.19,3.33,4.918,8.18,12.22,13.626])
        box(d*14.078,y,1.013,16.24,y===13.626?.722:.487,.926,m.facade)
      for(let j=0;j<=5;j++){
        const x=d*(6.238+j*3.16)
        box(x,6.856,1.364,.897,13.712,1.037,m.facade)
        box(x,.242,1.51,.862,.484,1.076,m.granite)
        box(x,.529,1.51,.894,.091,1.103,m.trim)
        box(x,13.563,1.344,.947,.198,1.12,m.trim)
        b.shade(x,1.75,2.47,2)
        env.block(x,Z+1.45,.891,1.14)
      }
      for(let j=0;j<2;j++){
        const text=d>0?'中学':'徐沟'
        calligraphy(b,text[j],d*(d>0?13.5+5.82*j:19.32-5.82*j),20.955,.027,2.481,2.655,true)
      }
    }
    // Central curtain wall, a walk-through ground floor and the tile penthouse.
    // Keep the variation within each bay on one texture, behind the metal mullions.
    const panes=drawn(1000,700,c=>{
      const sky=c.createLinearGradient(0,0,0,700)
      sky.addColorStop(0,'#39434e');sky.addColorStop(.48,'#64707b')
      sky.addColorStop(.79,'#566372');sky.addColorStop(1,'#303a44')
      c.fillStyle=sky;c.fillRect(0,0,1000,700)
      for(let i=0;i<10;i++)for(let j=0;j<7;j++){
        const x=i*100,y=j*100
        c.fillStyle=(i+j*3)%4===0?'#ced8dc10':'#091f341a'
        c.fillRect(x,y,100,100)
        c.fillStyle='#1226385e';c.fillRect(x,y,100,9)
        c.fillStyle='#dae4d93c';c.fillRect(x+21,y+18,57,2)
        if((i+j)%3===1){
          c.fillStyle='#b9ced015'
          for(let k=0;k<5;k++)c.fillRect(x+4+6*k,y+19,3,81)
        }
      }
    })
    const glass=new T.MeshStandardMaterial({map:panes,color:0xc5cbd2,metalness:.39,roughness:.25,emissiveMap:panes,transparent:true,opacity:.54,depthWrite:false})
    glass.userData.brightness=.24
    m.panes.push(glass)
    box(0,10.428,.104,11.67,12.047,.557,glass)
    for(let i=-5;i<=5;i++)box(i*1.158,10.382,.446,.046,12,.097,0x18232d)
    for(let i=0;i<=7;i++){
      const y=4.45+i*1.702
      box(0,y,.437,11.84,.065,.104,0x172029)
      if(i%2)box(0,y+.047,.493,11.84,.022,.069,0x414a52)
    }
    for(let i=-4;i<=4;i+=4)for(const y of [8.005,11.42,14.82]){
      const light=box(i*1.156,y,.483,1.06,.367,.086,m.glass)
      light.rotation.x=-.21
    }
    box(0,5.432,.538,11.84,.93,.302,m.led)
    sign('厚 德 笃 志　　 博 学 敏 思',0,5.442,.694,10.61,.693,'#f54538','','Microsoft YaHei',true)
    box(0,4.517,1.58,13.03,.584,4.37,m.facade)
    box(0,4.874,1.558,13.37,.142,4.69,m.trim)
    box(0,4.717,3.773,13.087,.085,.066,m.granite)
    for(let i=-4;i<=4;i++){
      box(i*1.26,4.195,2.07,.064,.102,3.285,m.steel)
      if(i%2)box(i*1.26+.63,4.193,2.72,.79,.067,.236,m.light)
    }
    for(const d of [-1,1]){
      if(d<0)box(d*5.69,1.946,-7.392,.28,3.892,14.774,m.granite)
      else for(const side of [-1,1])box(5.69,1.946,-7.33+side*4.44,.28,3.892,5.94,m.granite)
      box(d*3.667,2.097,.045,3.717,4.18,.167,m.window)
      for(const a of [1.84,2.99,4.134,5.473])box(d*a,2.097,.177,.084,4.18,.148,m.steel)
      box(d*3.66,2.934,.174,3.758,.099,.155,m.steel)
      box(d*4.265,2.091,.313,.658,4.182,.662,m.facade)
      box(d*4.265,.135,.313,.734,.27,.709,m.granite)
      cylinder(d*4.817,.342,1.189,.276,.632,0x254065)
      for(const y of [.074,.636])cylinder(d*4.817,y,1.189,.303,.074,m.black)
      env.block(d*4.817,Z+1.189,.59,.59)
      for(let i=0;i<5;i++){
        if(d===1&&i===2)continue
        box(d*5.513,2.072,-1.69-i*2.82,.087,3.431,2.73,m.facade)
        box(d*5.428,1.956,-1.69-i*2.82,.086,1.52,1.96,m.wood)
        box(d*5.388,1.958,-1.69-i*2.82,.087,1.345,1.77,m.cream)
        group(d*5.319,1.99,-1.69-i*2.82,-d*PI/2,()=>sign('厚德笃志博学敏思徐中'[i+d*2+3],0,0,0,.923,.97,'#3f2d21','','STXingkai'))
      }
      env.block(d*3.658,Z+.065,3.723,.28)
      env.block(d*4.265,Z+.313,.734,.709)
      env.block(d*5.54,Z-7.28,.45,14.36)
    }
    for(const x of [2.787,4.901])rod([x,3.73,1.21],[x,4.234,1.21],.018,m.steel)
    box(3.844,3.49,1.21,2.814,.547,.11,0x7a2821)
    sign('办公楼入口　↗',3.844,3.49,1.271,2.568,.41,'#fff2c9')
    box(0,3.571,.021,3.67,1.19,.174,m.window)
    box(0,2.942,.126,3.711,.127,.222,m.steel)
    for(const d of [-1,0,1])box(d*1.223,3.57,.162,.061,1.19,.106,m.steel)
    box(0,2.952,.291,.422,.157,.114,m.black)
    box(0,3.867,-7.48,11.462,.184,14.975,m.facade)
    for(const z of [-2,-5,-8,-11,-14]){
      box(0,3.741,z,2.41,.072,.445,m.light)
      for(const x of [-3.6,3.6])box(x,3.753,z,1.19,.048,.293,m.light)
    }
    box(0,.01,-6.41,11.04,.02,17,m.tile)
    box(0,20.936,-4.018,15.55,3.919,10.07,m.metalPanel)
    box(0,19.641,1.059,5.208,6.444,.183,m.facade)
    for(const d of [-1,1]){
      box(6.824*d,19.646,1.051,2.067,6.413,.161,m.wallGlass)
      for(let i=0;i<5;i++){
        const x=d*(2.746+i*1.397)
        box(x,19.651,1.212,.188,6.449,1.053,m.facade)
        box(x,19.651,1.746,.213,6.449,.075,m.trim)
      }
    }
    box(0,22.998,-3.917,18.123,.269,11.881,m.facade)
    box(0,23.169,-3.917,18.461,.097,12.11,m.steel)
    box(0,23.284,-3.917,18.75,.161,12.482,m.trim)
    for(let i=-4;i<=4;i++)box(i*2,22.852,1.068,.086,.129,1.934,m.steel)
    cylinder(0,19.527,1.218,1.286,.243,m.steel,1.286,64).rotation.x=PI/2
    plane(0,19.527,1.354,2.633,2.633,badge())
    // Fine silhouette of the rooftop mast, visible just to the right of the crest.
    for(let i=0;i<3;i++){
      const a=i*PI*2/3
      rod([16+cos(a)*1.29,19.6,-5.4+sin(a)*1.29],[16+cos(a)*.31,28.53,-5.4+sin(a)*.31],.037,m.steel)
      for(let j=0;j<5;j++){
        const point=(level,t)=>[16+cos(t)*(1.29-level*.192),19.63+level*1.771,-5.4+sin(t)*(1.29-level*.192)]
        rod(point(j,a),point(j+1,a+PI*2/3),.019,m.steel)
        rod(point(j,a),point(j,a+PI*2/3),.021,m.steel)
      }
      rod([16+cos(a)*.46,26.1,-5.4+sin(a)*.46],[16+cos(a)*.46,29+i*.46,-5.4+sin(a)*.46],.032,m.steel)
    }
  })
  for(const d of [-1,1]){
    tower(b,d*65.92,153.93,hands,env)
    lamp(b,env,d*14.48,162.2,true)
  }
  return value=>{
    const [hours,minutes]=value.split(':').map(Number)
    for(let i=0;i<hands.length;i++)hands[i].rotation.z=-(i%2?minutes/60:(hours+minutes/60)/12)*2*PI
  }
}
