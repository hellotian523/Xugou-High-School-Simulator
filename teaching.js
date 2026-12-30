import * as T from 'three'
import {entry,bench,lamp,calligraphy,glazing,plinth} from './details.js'
import {drawn,seeded} from './model.js'
import {arcadeDoors,arcadeSteps,eastBays,eastClasses,jinheHeight,northSteps,rooms,spots,middlePassage,middleShell} from './campus.js'
import {bambooGallery,galleryFinish,middleTiles,schoolFitout} from './classes.js'

const {PI,cos,sin}=Math
const motto=['为学生一生奠基','为民族未来负责']

function arcade(b,env,d){
  const {m,box,group,rod}=b
  const axis=d*66.448
  const {start,run,rise,east,west}=arcadeSteps,count=d>0?east:west
  const deck=rise*count,flight=run*count,landing=start+flight
  const paving=d>0?m.tile.clone():m.tile
  if(d>0)paving.color.setHex(0x88939b)
  const glass=m.wallGlass.clone()
  glass.transparent=true;glass.opacity=.645;glass.depthWrite=false
  const notice=d>0&&new T.MeshStandardMaterial({map:drawn(512,400,c=>{
    c.fillStyle='#f4eee3';c.fillRect(0,0,512,400)
    c.fillStyle='#17483f';c.fillRect(0,0,204,400)
    c.strokeStyle='#9fbca2';c.lineWidth=2
    for(let i=0;i<12;i++){
      c.beginPath();c.moveTo(19+i*10,356);c.lineTo(48+i*10,56+i*12)
      c.lineTo(146+i*3,182+i*5);c.stroke()
    }
    c.fillStyle='#143f35';c.font='bold 40px KaiTi, serif'
    c.fillText('博学教思',268,86)
    for(let i=0;i<9;i++)c.fillRect(239,142+i*20,234-i%4*13,3)
    c.fillStyle='#0d302b';c.fillRect(0,342,512,58)
  })})
  // Two of the long bays are shuttered passages. Slots stop at the circular openings.
  function shutter(){
    const holes=[[-.77,5.51,.432],[.42,7.47,.762],[-.54,11.638,.649],[.515,13.587,.487]]
    for(const [u,y,r] of holes){
      b.put(new T.TorusGeometry(r,.049,6,36),m.trim,u,y,1.862)
      b.put(new T.TorusGeometry(r,.04,6,36),m.steel,u,y,1.628)
    }
    for(let i=0;i<72;i++){
      const y=3.672+i*.153
      const hole=holes.find(([,v,r])=>Math.abs(v-y)<r)
      const slat=(x,w)=>box(x,y,1.742,w,.134,.184,m.steel).rotation.x=.199
      if(!hole)slat(0,3.861)
      else{
        const [u,v,r]=hole,q=Math.sqrt(r*r-(y-v)**2)
        for(const s of [-1,1]){
          const width=1.93-u*s-q
          slat(s*(1.93-width/2),width)
        }
      }
    }
    b.cylinder(0,10.045,1.903,.441,.063,0xca3d26,.441,36).rotation.x=PI/2
    for(const s of [-1,1]){
      box(s*1.987,7.379,1.72,.154,14.724,.439,m.limestone)
      box(s*1.902,1.71,1.636,.596,3.42,.317,m.facade)
      box(s*1.601,1.603,1.543,.095,3.206,.365,m.steel)
      box(s*1.785,1.686,-1.625,.495,3.372,.434,m.facade)
      box(s*1.743,1.637,-1.829,.078,3.271,.106,m.steel)
      if(notice){
        box(s*2.94,1.472,1.446,1.46,.581,.075,0xbb8357)
        box(s*2.94,1.197,1.433,1.57,.058,.094,0x90634e)
        box(s*2.94,2.313,1.435,1.556,1.21,.09,m.black)
        b.plane(s*2.94,2.313,1.386,1.52,1.168,notice,[0,PI,0])
      }
    }
    box(0,3.175,1.325,3.561,.432,.375,0x797b7c)
    for(let i=0;i<7;i++)box(0,3.006+i*.062,1.538,3.272,.039,.095,m.steel)
    box(0,3.232,-1.631,3.832,.379,.434,m.facade)
    for(const s of [-1,1])group(s*start,0,0,-s*PI/2,()=>{
      for(let k=0;k<count;k++){
        const deep=flight-run*k
        box(0,(k+.5)*rise,-flight+deep/2,3.104,rise,deep,paving)
        box(0,(k+1)*rise,-run*k-.047,3.071,.012,.042,m.granite)
      }
      for(const t of [-1,1]){
        rod([t*1.336,.804,.066],[t*1.336,deck+.804,-flight-.084],.037,0x405453)
        for(const [u,h] of [[0,.835],[-flight,deck+.768]])
          rod([t*1.336,h,u],[t*1.583,h,u],.024,0x405453)
      }
    })
  }
  for(let j=0;j<20;j++){
    const span=j===19?2.46:4.4,at=55.55+4.4*j+span/2
    const door=arcadeDoors.some(z=>Math.abs(z-at)<.001)
    group(axis,0,at,d*PI/2,()=>{
      if(door)shutter()
      if(d>0){
        box(d*span/2,3.318,-.269,.263,.168,2.567,m.facade)
        for(const v of [1.037,1.11])rod([-span/2,3.24,v],[span/2,3.24,v],.024,0x8c8f89,.024,8)
        b.cylinder(0,3.364,0,.189,.08,0x405453,.189,16)
        b.cylinder(0,3.309,0,.164,.035,m.light,.164,16)
      }
      for(let level=0;level<4;level++){
        const y=level*jinheHeight
        box(0,y+3.561,0,span,.318,3.791,!level&&d>0?m.plaster:m.facade)
        if(!level&&door)continue
        const grille=!level&&d>0
        const sill=level?y+.915:deck+.78
        box(0,(y+sill)/2,-1.648,span,sill-y,.21,m.facade)
        box(0,sill,-1.648,span,.085,.276,grille?0x905e54:m.limestone)
        if(grille){
          box(0,(sill+3.402)/2,-1.648,.081,3.402-sill,.084,m.trim)
          for(const h of [2.21,2.79])box(0,h,-1.648,span,.069,.084,m.trim)
        }else{
          box(0,sill+.249,-1.648,span,.082,.088,0x426859)
          box(0,sill+.118,-1.648,.061,.257,.063,m.steel)
        }
        if(door)continue
        if(!level){
          box(0,1.71,1.636,span,3.42,.26,m.terracotta)
          box(0,.417,1.668,span,.798,.384,m.limestone)
          box(0,.884,1.704,span,.065,.464,m.trim)
          box(0,1.716,1.494,span,3.431,.036,m.facade)
        }else{
          box(0,y+.496,1.619,span,.997,.343,m.facade)
          for(let k=1;k<=3;k++)box(0,y+k*.244,1.795,span,.024,.016,m.granite)
          if(j<18){
            box(0,y+2.193,1.701,span,2.461,.061,glass)
            for(const k of [-1,0,1])box(k*span*.252,y+2.193,1.731,.061,2.451,.09,m.steel)
            box(0,y+2.958,1.735,span,.056,.104,m.steel)
          }
        }
        if(level||d<0&&j<19)box(0,y+3.361,0,.451,.078,.451,m.light)
      }
      box(d*span/2,7.402,1.788,.452,14.804,.518,j<19?m.terracotta:m.facade)
      box(d*span/2,7.431,-1.649,.357,14.862,.425,m.facade)
      box(0,.014,0,span,.029,3.637,paving)
    })
    if(door){
      for(const s of [-1,1]){
        env.block(axis+d*1.58,at+1.88*s,.446,.706)
        env.block(axis-d*1.668,at+1.832*s,.46,.622)
      }
    }else{
      env.block(axis+d*1.749,at,.542,span)
      env.block(axis-d*1.657,at,.412,span)
    }
  }
  for(const [a,end] of [[55.55,arcadeDoors[0]-landing],[arcadeDoors[0]+landing,arcadeDoors[1]-landing],[arcadeDoors[1]+landing,141.61]]){
    box(axis,deck/2,(a+end)/2,3.184,deck,end-a,paving)
  }
  box(axis,14.92,98.58,4.098,.183,86.54,0x2f81b8)
  box(axis,14.725,98.58,4.133,.211,86.589,m.facade)
  group(axis,0,52.541,d*PI/2,()=>{
    box(0,7.752,0,6.026,15.504,4.094,m.facade)
    box(0,15.548,0,6.299,.168,4.372,m.trim)
    for(let f=0;f<4;f++)glazing(b,0,2.039+3.72*f,2.061,3.594,2.172,f)
    for(const s of [-1,1])box(s*2.601,7.658,2.073,.466,15.316,.321,m.terracotta)
  })
  env.block(axis,52.541,4.204,6.026)
  for(let f=1;f<=4;f++){
    box(d*58.42,f*3.72-.13,134.131,12.831,.273,3.644,m.facade)
    if(f===4)break
    for(const s of [-1,1]){
      box(d*58.42,f*3.72+.433,134.131+s*1.674,12.821,.88,.276,m.facade)
      box(d*58.42,f*3.72+1.109,134.131+s*1.674,12.821,.081,.081,0x426859)
    }
  }
  for(const t of [56.83,60.804])for(const s of [-1,1]){
    box(d*t,7.429,134.131+s*1.674,.411,14.858,.436,m.facade)
    env.block(d*t,134.131+s*1.674,.411,.436)
  }
}

function cycleShed(b,env){
  const {box,rod,shade,group,m}=b
  const steel=0x395b57,at=arcadeDoors[1],cx=61.334
  box(cx,2.697,at,5.797,.099,17.508,0x829895)
  for(const d of [-1,1]){
    const x=cx+d*2.594
    box(x,2.576,at,.114,.172,17.481,steel)
    for(const u of [-8.36,-4.66,-1.91,1.91,4.66,8.36]){
      box(x,1.315,at+u,.127,2.63,.127,steel)
      rod([x,2.028,at+u],[x-d*.621,2.564,at+u],.064,steel)
      env.block(x,at+u,.151,.151)
    }
    for(const u of [-6.86,-3.391,2.81,3.981,6.129,7.53]){
      const x=cx+1.524*d,z=at+u
      group(x,0,z,d>0?PI+.12:.16,()=>{
        const enamel=u>5?0x18778a:u<0?0x373e46:0xa03937
        for(const s of [-1,1]){
          b.put(new T.TorusGeometry(.316,.034,6,28),m.black,.574*s,.35,0)
          b.put(new T.TorusGeometry(.287,.012,5,24),m.steel,.574*s,.35,0)
          for(let j=0;j<6;j++){
            const r=PI*j/6
            rod([.574*s-.29*cos(r),.35-.29*sin(r),0],[.574*s+.29*cos(r),.35+.29*sin(r),0],.004,m.steel,.004,3)
          }
          rod([.574*s,.35,0],[s<0?-.21:.403,.821,0],.024,enamel)
          rod([-.096,.326,0],[s<0?-.206:.403,.759,0],.029,enamel)
          box(.39,1.021,.212*s,.124,.054,.159,m.black)
        }
        rod([-.57,.35,0],[-.088,.326,0],.022,m.steel)
        rod([-.201,.733,0],[.406,.733,0],.028,enamel)
        rod([.409,.801,0],[.389,1.021,0],.023,m.steel)
        rod([.39,1.021,-.224],[.39,1.021,.224],.018,m.steel)
        box(-.21,.855,0,.267,.068,.162,m.black)
        if(u<0)box(.611,.932,0,.246,.247,.377,steel)
      })
      shade(x,z,2.08,.72,.022)
      env.block(x,z,1.898,.625)
    }
  }
  for(let j=-5;j<=5;j++)box(cx,2.574,at+j*1.672,5.721,.124,.081,steel)
}

function block(b,env,x,z,width,labs,middle){
  const {m,box,group,sign,cylinder}=b
  const facade=m.facade
  const d=Math.sign(x)
  const bamboo=middle&&d>0
  const offset=middle?spots[d<0?'school':'east'].x-x:0
  group(x,0,z,0,()=>{
    box(0,7.46,bamboo?-1.53:1.53,width,14.92,10.2,facade)
    box(0,14.943,0,width+.83,.334,14.37,m.facade)
    box(0,15.127,0,width-.23,.063,13.21,m.masonry)
    for(const edge of [-1,1]){
      // The north parapet sits behind the two rooftop motto boards.
      const edgeZ=!middle&&edge<0?-6.46:edge*6.764
      box(0,15.31,edgeZ,width+.18,.41,.227,facade)
      box(0,15.542,edgeZ,width+.38,.071,.328,m.trim)
      box(edge*(width*.5-.021),15.31,0,.212,.41,13.305,facade)
      box(edge*(width*.5-.021),15.542,0,.304,.071,13.266,m.trim)
    }
    plinth(b,0,bamboo?-1.53:1.53,width+.14,.65,10.35,m.granite)
    const bays=middle?middleShell.bays:15,bay=width/bays
    for(const side of [-1,1]){
      group(0,0,side*6.683,side===1?0:PI,()=>{
        if(middle&&side===d){
          for(let f=0;f<4;f++){
            const y=f*jinheHeight
            if(bamboo){
              group(0,y+rooms.east.site[1],-6.683,0,()=>{
                box(0,-.135,5.2,width,.27,3.08,m.facade)
                bambooGallery(b,f,m.light)
                group(0,0,0,PI,()=>{
                  const {doors}=schoolFitout(b,()=>{},null)
                  for(const [j,[cx,w]] of eastBays.entries())doors(x-cx,w,eastClasses[f][j]+' 班',false,true)
                })
              })
              continue
            }
            box(0,y+3.565,-1.62,width,.31,3.4,m.facade)
            box(0,y+.487,.005,width,.962,.207,m.facade)
            box(0,y+1.021,.005,width,.077,.274,m.tile)
            box(0,y+1.274,0,width,.085,.092,0x426859)
            box(0,y+3.172,-2.588,width,.128,.336,0xdbd8d0)
            for(let i=0;i<bays;i++){
              const u=bay*(i-(bays-1)/2)
              box(u,y+1.169,-.016,.049,.239,.061,m.steel)
              cylinder(u,y+3.347,-1.447,.193,.126,m.light,.198,10)
            }
            for(const cx of f>1?[-25.34,-15]:[-51.68,-41.34,-31,-15]){
              const u=x-cx
              env.ribbon(b,u,y+2.098,-2.928,10.34-2*1.476-1.7,1.823,2,f)
              for(const s of [-1,1]){
                const door=u+s*(10.34/2-1.476)
                box(door,y+1.593,-2.91,1.479,2.928,.166,0x40565b)
                box(door,y+1.341,-2.809,1.319,2.346,.077,m.trim)
                box(door,y+2.792,-2.791,1.289,.373,.051,m.window)
                box(door+s*.498,y+1.218,-2.728,.211,.042,.086,m.steel)
              }
            }
          }
          if(!bamboo)for(let i=0;i<=bays;i++){
            const X=(i-bays/2)*bay
            box(X,7.404,0,.456,14.81,.465,m.facade)
            box(X,7.406,-3.067,.367,14.812,.113,m.facade)
          }
          return
        }
        if(side<0&&!bamboo)box(0,7.45,-1.582,width,14.9,3.05,m.facade)
        if(!middle)box(0,1.838,-.047,width,3.659,.079,m.terracotta)
        for(let f=0;f<4;f++){
          const y=2.076+3.72*f
          env.ribbon(b,0,y,0,width-.77,2.101,bays,f+(labs?1:0))
          box(0,y-1.106,.011,width-.308,.162,.47,m.facade)
          box(0,y+1.594,.06,width+.414,.178,.768,m.facade)
          box(0,y+1.462,.24,width+.198,.089,.293,m.granite)
          box(0,y+1.115,.045,width-.467,.093,.366,m.trim)
        }
        for(let i=0;i<=bays;i++){
          const X=(i-bays/2)*bay
          box(X,7.449,.044,i%3?.984:1.36,14.916,i%3?.199:.347,facade)
          if(!middle)box(X,1.863,.189,1.199,3.71,.076,m.terracotta)
          if(!middle&&side<0&&i<bays)
            for(let j=-6;j<=6;j++)box(X+bay/2+j*.222,2.083,.192,.023,2.123,.025,0x3d454a)
        }
        for(const l of [-1,1])for(let f=0;f<4;f++){
          if(!middle&&side<0)continue
          b.part('Condenser',bay*5.5*l,f*3.72+1.157,.371)
        }
      })
      group(side*(width*.5+.044),0,0,side*PI/2,()=>{
        for(let f=0;f<4;f++){
          env.ribbon(b,0,2.04+3.72*f,0,6.63,2.069,2,f)
          for(const X of [-3.34,0,3.34])box(X,2.05+3.72*f,.01,.474,2.19,.134,m.facade)
        }
      })
    }
    if(!middle){
      group(39.28*d-x,0,-6.49,PI,()=>{
        b.part('LetterRack',0,15.584,.055).scale.set(3.085,.093,1)
        const phrase=motto[d>0?0:1]
        for(const [i,ch] of [...phrase].entries()){
          const u=(i-3)*5.726
          calligraphy(b,ch,u,17.13,.331,2.83,ch==='一'?.439:3.064)
          for(const side of [-1,1]){
            box(u+side*1.315,17.063,.098,.044,2.886,.042,m.steel)
            box(u,17.101+side*1.231,.116,2.649,.041,.082,m.steel)
            b.rod([u+side*1.315,18.018,.1],[u+side*1.315,15.137,-1.39],.029,m.steel)
          }
          box(u,17.109,.155,2.676,.061,.052,m.steel)
        }
        for(const u of [28.6*d,24.67*d,-22.72*d]){
          cylinder(u,7.736,.6,.129,14.933,m.facade)
          for(let i=0;i<5;i++)cylinder(u,2.586+2.836*i,.6,.143,.095,m.granite)
        }
      })
      for(let i=0;i<4;i++){
        const X=d*(13.6+4.33*i)
        group(X-x,0,-8.144,PI,()=>{
          for(const s of [-1,1])box(s*1.279,1.118,0,.081,2.236,.094,m.steel)
          box(0,1.566,0,3.139,1.734,.136,m.facade)
          box(0,2.482,0,3.41,.119,.53,m.trim)
          for(let k=-1;k<=1;k++){
            box(k,1.495,.074,.938,1.273,.042,m.cream)
            box(k,2.049,.112,.895,.136,.031,i%2?0x375567:0x982e27)
            for(let j=0;j<7;j++)box(k,1.835-.129*j,.101,.762,.024,.009,0x928c83)
          }
        })
        env.block(X,z-8.144,3.14,.222)
      }
    }
    const title=middle?(d<0?'中楼  ·  西':'竹苑  ·  东'):labs?'实 验 楼':'高三教学区'
    box(offset,7.564,7.03,7.69,15.127,1.64,m.facade)
    for(const side of [-1,1]){
      box(offset+side*3.541,9.741,7.926,.38,10.396,.236,m.trim)
      box(offset+side*3.296,9.741,7.869,.073,10.396,.087,m.granite)
    }
    for(const f of [1,2,3]){
      const y=f*3.72+2.18
      env.ribbon(b,offset,y,7.868,5.89,2.066,3,1)
      box(offset,y-1.091,7.918,6.139,.124,.421,m.trim)
      box(offset,y+1.082,7.899,6.139,.107,.36,m.facade)
      for(let i=-1;i<=1;i++)box(offset+i*1.91,y,7.936,.059,2.086,.082,m.steel)
    }
    entry(b,offset,7.91,5.08,title)
    for(const a of [-1,1]){
      box(offset+a*3.275,1.694,7.963,1.353,3.394,.21,m.window)
      box(offset+a*3.714,1.702,8.048,.284,3.407,.387,m.facade)
      box(offset+a*3.258,2.505,8.09,1.276,.07,.097,m.steel)
    }
    box(offset,15.77,4.03,7.78,1.42,7.68,m.facade)
    box(offset,16.56,4.03,8.12,.22,7.96,m.trim)
    box(offset,16.382,7.883,7.858,.101,.139,m.granite)
    if(middle&&d<0){
      box(offset+4.12,1.95,7.04,.887,.451,.096,0x245374)
      sign('中楼西翼',offset+4.12,1.95,7.098,.809,.29,'#f1f5f9')
    }
    for(const X of [-width*.37,width*.37]){
      box(X,15.92,0,4.91,1.517,3.44,m.facade)
      box(X,16.716,0,5.07,.102,3.592,m.trim)
      for(let j=0;j<3;j++){
        const u=X-1.3+j*1.3
        cylinder(u,16.972,0,.318,.674,m.steel,.364,10)
        cylinder(u,17.304,0,.374,.144,m.granite,.374,10)
        cylinder(u,17.434,0,.498,.144,m.steel,.06,10)
      }
    }
    for(const side of [-1,1]){
      const X=side*(width/2-1.066)
      cylinder(X,7.516,6.96,.07,14.96,m.steel,.07,9)
    }
  })
  env.block(x,z,width+.91,14.213)
  env.block(middle?d*23:x,z+7.39,7.73,1.14)
  for(const side of [-1,1])env.block((middle?d*23:x)+side*3.02,z+9.45,.43,.43)
}

function northLobby(b,env){
  const {box,group,cylinder,m}=b
  const skirt=m.facade.clone()
  skirt.color.setHex(0xddd5b7)
  const lintel=0x515658
  const panel=(x,z,w,d)=>{
    box(x,1.732,z,w,3.464,d,m.facade)
    box(x,.586,z,w+.029,1.172,d+.028,skirt)
    box(x,1.188,z,w+.053,.052,d+.054,lintel)
    box(x,.097,z,w+.048,.194,d+.048,m.granite)
    env.block(x,z,w+.035,d+.035)
  }
  group(0,0,53.16,PI,()=>{
    const frame=0x333c45
    const glass=new T.MeshStandardMaterial({color:0x9fb8c4,opacity:.26,roughness:.24,transparent:true,depthWrite:false})
    box(0,3.421,.453,4.596,.426,.192,m.terracotta)
    box(0,2.989,.481,4.421,.463,.027,glass)
    box(0,2.716,.514,4.582,.107,.132,frame)
    box(0,3.242,.514,4.585,.089,.132,frame)
    for(const s of [-1,1]){
      box(s*1.711,1.519,.471,1.032,2.299,.027,glass)
      for(const u of [1.134,2.23])box(s*u,1.812,.515,.083,2.884,.123,frame)
      box(s*1.681,.424,.515,1.116,.116,.099,frame)
      box(s*1.168,1.537,-.039,.044,2.248,.981,glass)
      box(s*1.168,1.537,-.509,.062,2.257,.072,frame)
      box(s*1.107,1.331,-.379,.053,.563,.045,m.steel)
      env.block(s*1.705,53.118,1.213,1.266)
      box(s*5.078,1.976,-.019,5.613,3.952,.936,m.terracotta)
      glazing(b,s*5.516,2.019,.466,1.966,2.201,2)
      box(s*4.368,1.944,.669,.46,3.888,.786,m.terracotta)
      for(let k=1;k<5;k++)box(s*4.368,.593+k*.684,.676,.482,.038,.805,0x873426)
      box(s*7.332,5.986,.211,.424,4.283,.599,m.terracotta)
      env.block(s*5.078,53.18,5.613,.936)
      env.block(s*4.368,52.491,.47,.812)
      cylinder(2.709*s,3.812,1.029,.174,.064,m.light)
      const u=s*3.206
      box(u,.891,.889,1.23,1.301,.687,m.masonry)
      box(u,1.571,.889,1.302,.087,.763,m.limestone)
      for(const t of [-1,1]){
        box(u+t*.294,.897,1.243,.542,.974,.035,t<0?0x275679:0x313436)
        box(u+t*.294,1.265,1.278,.369,.162,.052,m.black)
        box(u+t*.294,1.051,1.276,.196,.05,.026,m.trim)
      }
      env.block(u,52.271,1.23,.739)
    }
    box(0,3.95,.896,9.49,.154,1.684,m.terracotta)
    box(0,4.111,.596,15.946,.318,1.146,m.terracotta)
    box(0,8.096,.402,15.117,.408,.529,m.terracotta)
    box(0,8.116,.868,11.92,7.592,.548,m.black)
    box(0,8.116,1.151,11.54,7.216,.066,0x253244)
    box(0,13.563,.466,10.312,3.177,.201,m.facade)
    for(let j=-1;j<=1;j++)glazing(b,j*3.316,13.48,.584,2.48,1.928,j+1)
  })
  panel(.536,59.921,4.426,.457)
  box(.536,1.982,59.639,2.57,1.345,.143,m.granite)
  for(const s of [-1,1]){
    box(.536+s*.613,1.989,59.539,1.157,1.212,.086,0x1e2c35)
    box(.536,1.986+s*.661,59.548,2.741,.075,.318,m.masonry)
    panel(s*2.213,54.595,.191,3.163)
    panel(s*4.486,61.157,.172,10.244)
    cylinder(s*.872,3.292,54.763,.168,.064,m.light)
    group(s*3.319,.019,61.327,s*PI/2,()=>galleryFinish(b,10.737,2.275,m.light))
  }
  for(let i=-3;i<=3;i++){
    cylinder(.536+i*.694,.521,59.302,.031,1.042,m.steel)
    cylinder(.536+i*.694,.076,59.302,.089,.104,m.steel)
  }
  for(const y of [.392,1.041])box(.536,y,59.302,4.254,.064,.059,m.steel)
  env.block(.536,59.301,4.293,.132)
  for(const v of [56.207,59.261,62.417,65.451])box(0,3.3,v,8.984,.261,.186,m.masonry)
  group(0,.019,57.624,0,()=>galleryFinish(b,4.52,3.247,m.light))
}

function cloister(b,env,z){
  const {box,group,m,sign}=b
  group(0,0,z,0,()=>{
    box(0,9.287,0,10.4,11.146,13.453,m.facade)
    for(const d of [-1,1]){
      box(d*4.848,1.88,0,.622,3.76,13.19,m.facade)
      group(0,0,d*6.84,d>0?0:PI,()=>{
        box(0,9.369,0,8.407,11.163,.63,m.wallGlass)
        for(let i=-3;i<=3;i++)box(i*1.179,9.409,.376,.059,11.123,.112,m.steel)
        for(let i=0;i<7;i++)box(0,3.935+i*1.767,.389,8.545,.07,.13,m.steel)
        box(0,3.705,.623,10.689,.453,1.438,m.facade)
        if(z===60&&d<0){
          box(0,17.084,-.173,35.297,3.501,.279,m.red)
          box(0,15.429,-.015,35.307,.156,.085,m.gold)
          sign('社会主义核心价值观',0,17.968,.037,11.21,1.083,'#f7cf63','','Microsoft YaHei',true)
          sign('富强　民主　文明　和谐　自由　平等　公正　法治　爱国　敬业　诚信　友善',0,16.623,.037,34.533,1.447,'#fee195','','Microsoft YaHei',true)
          for(let k=-9;k<=9;k++){
            box(k*1.881,19.154,-.133,.061,.74,.06,m.steel)
            box(k*1.881,19.517,-.041,.426,.21,.305,m.granite).rotation.x=.36
          }
        }else sign(z>80?'中　楼':'北　楼',0,4.727,.443,4.386,1.012,'#f7dfbe','','STKaiti')
      })
      env.block(d*4.848,z,.632,13.2)
    }
    for(let i=-2;i<=2;i++)box(0,3.559,i*2.44,2.54,.11,.314,m.light)
    box(0,15.162,0,10.953,.532,14.145,m.facade)
    box(0,15.471,0,11.195,.117,14.463,m.steel)
    box(0,0,0,9.165,.054,13.799,m.tile)
  })
  if(z===60){
    northLobby(b,env)
    const {start,end,run,rise,count,half}=northSteps
    for(let i=0;i<count;i++){
      const inset=(i+.5)*run
      box(0,(i+.5)*rise,(start+end)/2,2*(half-inset),rise,end-start-2*inset,m.masonry)
      box(0,(i+1)*rise,start+inset+.025,2*(half-inset),.01,.052,m.granite)
    }
  }
}

function garden(b,env,x,z,name){
  const {m,box,sign,rod,ball,group}=b
  const rand=seeded(name.charCodeAt(0))
  const art={'梅园':'Plum','兰园':'Orchid','竹苑':'Bamboo','菊园':'Chrysanthemum'}
  box(x,.019,z,6.04,.041,10,m.stone)
  b.part(art[name],x,.039,z)
  env.block(x,z,2.72,2.12)
  for(const side of [-1,1]){
    const X=x+side*16
    box(x+side*4.5,.136,z,3,.276,10,m.masonry)
    box(x+side*4.5,.287,z,2.6,.061,9.55,m.lawn)
    env.block(x+side*4.5,z,3,10)
    for(let i=-2;i<=2;i++)env.hedges.push([x+side*4.5,z+2*i,1.54+rand()*.348])
    box(X,.136,z,12,.276,10,m.masonry)
    box(X,.287,z,11.6,.061,9.55,m.lawn)
    for(let i=0;i<6;i++)env.hedges.push([X-5+i*2,z+4,1.21+rand()*.292])
    if(name==='竹苑'){
      for(let i=0;i<17;i++){
        const dx=X+rand()*8-4,dz=z+rand()*4-2
        const h=4+rand()*3.6,l=rand()-.5
        rod([dx,.3,dz],[dx+l,h,dz],.057,0x56753a,.028,7)
        for(let k=0;k<5;k++){
          const y=h*(.38+k*.146),theta=k*2.57+rand()*PI
          const end=[dx+l+.81*cos(theta),y+.38,dz+.81*sin(theta)]
          rod([dx+l*y/h,y,dz],end,.018,0x547739,.009,4)
          for(let f=-1;f<=1;f++){
            const leaf=ball(end[0]+f*.09,end[1]+f*.064,end[2],.086,0x54792a,5)
            leaf.scale.set(.72,4.265,.52);leaf.rotation.set(theta*.4,.311,f*.77)
          }
        }
      }
    }else{
      env.tree(X+1.73,z-.01,6.94+rand()*3)
      env.tree(X-3.46,z-2.19,5+rand()*2.1)
    }
    // Raised beds have continuous paths both in front and behind.
    env.block(X,z,11.9,9.91)
  }
  group(x+4.5,0,z+5.569,0,()=>{
    box(0,.531,0,2.43,1.056,.529,m.masonry,.186)
    sign(name,0,.604,.277,1.72,.706,'#8b1714','','STXingkai')
  })
  env.block(x+4.5,z+5.59,2.37,.561)
  bench(b,x-12.5,z+5.95)
  env.block(x-12.5,z+5.95,2.09,.543)
}

export function westClassrooms(b,env){
  block(b,env,-middleShell.axis,100,middleShell.width,false,true)
  return b.root
}

export function northLabs(b,env){
  block(b,env,34.774,60,59.59,true,false)
}
export function eastClassrooms(b,env){
  block(b,env,middleShell.axis,100,middleShell.width,false,true)
}
export function seniorClassrooms(b,env){
  block(b,env,-34.774,60,59.59,false,false)
}

export function middleCrossing(b,env){
  cloister(b,env,100)
  // Keep the original overhead connection. Match the ground-floor returns to
  // the interior openings, leaving the existing campus walk through the centre.
  const {x,width,end}=middlePassage
  for(const side of [-1,1]){
    const z=100+side*(end-.1)
    for(const [a,c] of [[-4.55,x-width/2],[x+width/2,4.55]]){
      b.box((a+c)/2,1.79,z,c-a,3.58,.171,b.m.facade)
      env.block((a+c)/2,z,c-a,.171)
    }
    b.box(x,3.144,z,width,.872,.171,b.m.plaster)
  }
}

// Keep the through-floor visible on both sides of the moving portal clip.
export function middleFloor(b){
  const {x,width,end,ramp}=middlePassage,w=width/2,top=w-.3
  b.group(0,.13,100,0,()=>middleTiles(b))
  for(const side of [-1,1]){
    // The two lateral triangles follow the edge slopes in groundHeight.
    const z=side*ramp,g=new T.BufferGeometry()
    const points=[[-w,0,0],[-top,.13,0],[top,.13,0],[w,0,0],[-w,0,z],[w,0,z]]
    const indices=[0,4,1,1,4,2,2,4,5,2,5,3]
    const vertices=(side<0?indices.reverse():indices).map(i=>points[i])
    const tile=b.m.tile.userData.tile||1
    g.setAttribute('position',new T.Float32BufferAttribute(vertices.flat(),3))
    g.setAttribute('uv',new T.Float32BufferAttribute(vertices.flatMap(([u,,v])=>[u/tile,-v/tile]),2))
    g.computeVertexNormals()
    b.put(g,b.m.tile,x,0,100+side*end)
  }
}

export function teaching(b,env){
  const {m,box}=b
  cloister(b,env,60)
  for(const [z,l] of [[79.798,26.342],[119.12,24.82]]){
    // Upper bridges span both gardens. The ground-floor openings on the sides
    // are deliberately kept clear for the walk from lobby to classrooms.
    b.group(0,0,z,0,()=>{
      box(0,.009,0,8.55,.023,l,m.tile)
      for(let j=1;j<=4;j++){
        box(0,j*3.72-.115,0,8.546,.235,l,m.facade)
        if(j<4)for(const d of [-1,1]){
          box(d*4.046,j*3.72+.444,0,.211,.904,l,m.facade)
          box(d*4.046,j*3.72+1.123,0,.091,.091,l,0x426859)
          for(let i=0;i<12;i++)box(d*4.046,j*3.72+1,(i-5.5)*l/12,.04,.25,.04,m.steel)
        }
      }
      for(let i=0;i<6;i++)for(const d of [-1,1]){
        const Z=(i-2.5)*(l/5.75)
        box(d*4.061,7.442,Z,.432,14.886,.479,m.facade)
        env.block(d*4.061,z+Z,.44,.49)
      }
      for(const d of [-1,1]){
        box(d*2.261,15.585,0,4.871,.187,l+.476,m.terracotta).rotation.z=-d*.305
        box(d*4.514,14.858,0,.234,.176,l+.68,m.trim)
      }
      box(0,16.316,0,.259,.237,l+.52,0xa24734)
      for(let j=-2;j<=2;j++)box(0,3.411,j*4.787,1.384,.134,.301,m.light)
    })
    for(const d of [-1,1]){
      const north=z<96
      const name=north?d<0?'梅园':'兰园':d<0?'菊园':'竹苑'
      garden(b,env,d*36,north?79.31:119.55,name)
      lamp(b,env,d*8.5,z)
    }
  }
  for(const d of [-1,1])arcade(b,env,d)
  cycleShed(b,env)
}
