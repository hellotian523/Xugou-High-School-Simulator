import * as T from 'three'
import {rooms,gymSteps,gymStairHeight,mainCourt,practiceDoor} from './campus.js'
import {floorSlab,stairwell} from './annex.js'
import {drawn,seeded} from './model.js'
import {basket,netCloth} from './sports.js'

const {PI}=Math
const roofSteel=0x3f535b,red=0x8b3335,frame=0xe3e4dc
const badmintonDoors=[[9,3.944],[27,3.863]]
// Both supports and the arch move together when a bay meets a doorway.
const badmintonFrames=Array.from({length:11},(_,i)=>{
  const x=-26.866+i*6.17
  for(const [door,w] of badmintonDoors)
    if(Math.abs(x-door)<w/2+.24)return door+Math.sign(x-door)*(w/2+.24)
  return x
})
// North faces the track. The south windows clear the adjacent badminton roof.
const highWindows=[{sill:6.06,pane:1.64,gap:.41},{sill:8.817,pane:1.397,gap:.264}]
const glazing=new T.MeshStandardMaterial({color:0xb3dae8,metalness:.21,roughness:.16,transparent:true,opacity:.26,depthWrite:false,side:T.DoubleSide})

// The walls, upper doorways and external stairs stay put when the interior is loaded.
function glassBand(b,x,y,z,width,height,count,angle=0,braces=false){
  const {group,box,plane,rod}=b
  group(x,y,z,angle,()=>{
    plane(0,0,0,width,height,glazing)
    for(const k of [-.5,.5,.258])box(0,k*height,0,width,.064,.121,frame)
    for(let i=0;i<=count;i++){
      const u=width*(i/count-.5)
      box(u,0,0,.065,height,.132,frame)
      if(braces&&i%4===0&&i<count)for(const d of [-1,1])
        rod([u,height*.48*d,0],[u+width*4/count,-height*.48*d,0],.041,frame,.041,6)
    }
  })
}
function outsideStairs(b,env,wall){
  const {box,rod,group,m}=b
  const {start,run,count,rest}=gymSteps
  const [cx,,cz]=rooms.gym.site
  const rise=gymStairHeight(10),span=count*run,end=start+2*span+rest
  const cap=0xbfc3bd
  for(const side of [-1,1]){
    group(38.89,0,0,side<0?PI:0,()=>{
      for(const f of [0,1]){
        const a=start+f*(span+rest),y=f*rise/2
        for(let j=0;j<count;j++){
          const top=y+(j+1)*rise/(2*count)
          box(0,top-.118,a+(j+.5)*run,2.596,.236,run+.008,m.limestone)
          box(0,top-.027,a+(j+.02)*run,2.558,.046,.032,m.granite)
        }
        const angle=Math.atan(rise/2/span),length=Math.hypot(rise/2,span)
        const z=a+span/2
        box(0,y+rise/4-.259,z,2.676,.216,length,m.masonry).rotation.x=-angle
        box(1.335*side,y+rise/4+.322,z,.205,1.081,length+.071,wall).rotation.x=-angle
        for(const s of [-1,1]){
          const x=s*1.313
          rod([x,y+1.04,a],[x,y+1.04+rise/2,a+span],.055,cap)
          if(s*side<0)for(const t of [0,.5,1])
            rod([x,y+rise*t/2,a+span*t],[x,y+rise*t/2+1.03,a+span*t],.033,m.steel)
        }
      }
      box(0,rise/2-.161,start+span+rest/2,2.681,.322,rest,m.masonry)
      box(1.335*side,rise/2+.37,start+span+rest/2,.204,1.34,rest+.06,wall)
      box(0,rise-.161,(end+10.957)/2,2.955,.322,10.957-end,m.masonry)
      box(1.335*side,rise+.349,(end+10.957)/2,.204,1.315,10.957-end,wall)
      box(0,rise+.349,10.896,2.712,1.315,.181,wall)
      for(const x of [-1.313,1.313]){
        rod([x,rise/2+1.04,start+span],[x,rise/2+1.04,start+span+rest],.055,cap)
        if(x*side>0)rod([x,rise+1.04,end],[x,rise+1.04,10.897],.055,cap)
      }
      rod([-1.314,rise+1.04,10.897],[1.314,rise+1.04,10.897],.055,cap)
    })
    env.block(cx+40.225,cz+side*7.021,.237,7.84)
    env.block(cx+38.89,cz+side*10.896,2.783,.201)
  }
}
function vault(b,x,z,width,depth,base,rise,kind){
  const {box,rod,m,put,group,cylinder}=b
  const blue=kind==='badminton',main=kind==='court'
  const iron=blue?0x416469:roofSteel
  const strip=blue&&m.head.clone()
  if(blue){strip.emissive.setHex(0xffdf96);strip.emissiveIntensity=1.28}
  group(x,0,z,main?PI/2:0,()=>{
    const h=u=>base+rise*(1-(u*2/depth)**2)
    const n=24,rows=main?12:blue?badmintonFrames.length-1:Math.round(width/5.6)
    const arch=new T.PlaneGeometry(width,depth,1,n),p=arch.attributes.position
    for(let i=0;i<p.count;i++){
      const v=p.getY(i)
      p.setXYZ(i,p.getX(i),h(v),-v)
    }
    arch.computeVertexNormals()
    const cover=m.metalPanel.clone()
    cover.color.setHex(blue?0xc6b9a3:0xb8cad1);cover.side=T.DoubleSide
    put(arch,cover,0,0,0)
    const end=new T.Shape()
    end.moveTo(-depth/2,base-.078)
    end.lineTo(depth/2,base-.078)
    for(let i=0;i<=n;i++){
      const u=depth*(.5-i/n)
      end.lineTo(u,h(u))
    }
    for(const side of [-1,1]){
      const gable=new T.ExtrudeGeometry(end,{depth:.236,bevelEnabled:false})
      const uv=gable.attributes.uv,tile=m.facade.userData.tile
      for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/tile,uv.getY(i)/tile)
      put(gable,m.facade,side*(width/2-.027)-.118,0,0,[0,PI/2,0])
    }
    if(main){
      // Square-pyramid space frame. The upper chords follow the curved cladding.
      const dx=(width-.72)/rows,dz=depth/n
      for(let j=0;j<=n;j+=2){
        const u=(j-n/2)*dz,v=u+dz
        box(0,h(u)-.127,u,width,.106,.105,iron)
        box(0,h(u)+.047,u,width,.068,.091,m.steel)
        if(j===n)break
        box(0,h(v)-1.29,v,dx*(rows-1),.069,.069,iron)
        for(let k=0;k<=rows;k++){
          const a=(k-rows/2)*dx
          rod([a,h(u)-.127,u],[a,h(u+2*dz)-.127,u+2*dz],.055,iron,.055,6)
          if(k===rows)continue
          const center=[a+dx/2,h(v)-1.29,v]
          for(const s of [a,a+dx])for(const t of [u,u+2*dz])
            rod(center,[s,h(t)-.127,t],.038,iron,.038,6)
          if(j)rod(center,[a+dx/2,h(v-2*dz)-1.29,v-2*dz],.042,iron,.042,6)
        }
      }
    }else for(let j=0;j<=n;j++){
      const u=(j/n-.5)*depth
      if(!blue||j%2===0)box(0,h(u)-.127,u,width,.106,.105,iron)
      if(j%3===0)box(0,h(u)+.047,u,width,.068,.091,m.steel)
      if(j===n)continue
      const v=u+depth/n
      for(let k=0;k<=rows;k++){
        const a=blue?badmintonFrames[k]-x:(k/rows-.5)*(width-.48)
        for(const drop of [.199,.887])rod([a,h(u)-drop,u],[a,h(v)-drop,v],.062,iron,.062,6)
        rod([a,h(u)-(j%2?.887:.199),u],[a,h(v)-(j%2?.199:.887),v],.037,iron,.037,6)
        if(!blue||k===rows)continue
        rod([a+.29,h(u)-.157,u],[a+.29,h(v)-.157,v],.153,strip,.153,6).castShadow=false
        if(j%4===0){
          const c=badmintonFrames[k+1]-x,w=u+depth*4/n
          rod([a,h(u)-.887,u],[c,h(u)-.887,u],.043,iron,.043,6)
          rod([a,h(u)-.887,u],[c,h(w)-.887,w],.029,iron,.029,6)
        }
      }
    }
    const lights=main?7:rows
    for(let i=0;i<lights;i++)for(const d of main?[-5,-3,-1,1,3,5]:[-1,0,1]){
      const u=blue?(badmintonFrames[i]+badmintonFrames[i+1])/2-x:(i+.5-lights/2)*width/lights
      const v=depth*d*(main?1/12:.32),H=h(v)
      cylinder(u,H-.748,v,.023,1.501,m.black,.023,6)
      cylinder(u,H-1.464,v,.276,.188,iron,.089,10)
      cylinder(u,H-1.577,v,.232,.042,blue?strip:m.head,.232,10)
    }
  })
}
// One continuous arch over the lanes, independent of the adjacent badminton roof.
export function poolExterior(b,env){
  const {m,group,box,cylinder,sign}=b
  const [x,y,z]=rooms.pool.site
  const brick=m.sandstone.clone(),tile=m.sandstone.clone()
  brick.color.setHex(0xc1846f)
  tile.color.setHex(0xddd9d1)
  group(x,y,z,0,()=>{
    vault(b,0,0,75.22,39.939,9.34,4.774,'pool')
    for(const d of [-1,1])for(const long of [true,false]){
      const span=long?75.03:39.69,n=long?18:10
      group(long?0:37.391*d,0,long?19.79*d:0,long?(d<0?PI:0):d*PI/2,()=>{
        const front=!long&&d>0
        const parts=front?[[-13.132,13.42],[13.132,13.42]]:[[0,span]]
        for(const [u,w] of parts){
          box(u,.496,0,w,.992,.255,tile)
          box(u,.11,0,w,.22,.298,m.granite)
          glassBand(b,u,2.18,0,w,2.38,Math.round(w/1.074))
          box(u,3.995,0,w,1.25,.273,tile)
        }
        box(0,4.593,0,span,.237,.471,m.limestone)
        box(0,5.017,0,span,.723,.264,tile)
        glassBand(b,0,6.682,0,span,2.643,n*4)
        box(0,8.685,0,span,1.37,.294,tile)
        for(let i=0;i<=n;i++){
          const u=(i/n-.5)*span
          box(u,6.668,0,.298,2.718,.288,tile)
          if(!front||Math.abs(u)>6.55)box(u,2.206,0,.298,2.522,.288,tile)
        }
        if(!front)return
        box(0,3.94,0,12.866,1.27,.33,tile)
        for(const s of [-1,1]){
          box(s*6.404,1.733,0,1.328,3.466,.733,brick)
          box(s*6.404,.316,.019,1.365,.632,.752,0x843e32)
          glassBand(b,s*3.2,2.948,0,5.181,.781,5)
          for(const t of [-1,1]){
            const center=s*3.2+t*1.826
            glassBand(b,center,1.28,0,1.484,2.56,2)
            box(s*3.2+t*1.097,1.287,-.491,.081,2.574,1.045,glazing)
            for(const h of [.118,1.185,2.523])box(s*3.2+t*1.097,h,-.491,.081,.067,1.045,m.steel)
            box(s*3.2+t,1.247,-.936,.041,.669,.056,m.steel)
          }
        }
        box(0,1.714,0,1.273,3.428,.289,tile)
        for(const u of [-6.4,0,6.4]){
          cylinder(u,1.804,2.609,.351,3.608,brick,.351,28)
          cylinder(u,.087,2.609,.39,.174,0xa46854,.39,28)
          cylinder(u,3.491,2.609,.418,.17,tile,.418,28)
          env.block(x+40,z-u,.764,.764)
        }
        // A shallow circular segment forms the blue fascia over the two doors.
        const plan=new T.Shape()
        plan.moveTo(-7.46,.04);plan.lineTo(7.46,.04);plan.lineTo(7.46,1.906)
        plan.quadraticCurveTo(0,6.839,-7.46,1.906);plan.closePath()
        for(const [top,depth,color] of [[3.687,.141,tile],[4.788,1.108,0x215999],[4.851,.069,0x376fa4]]){
          const shape=new T.ExtrudeGeometry(plan,{depth,bevelEnabled:false,curveSegments:32})
          b.put(shape,color,0,top,0,[PI/2,0,0])
        }
        for(let i=-1;i<=1;i++){
          const u=i*2.572,v=4.37-.0443*u*u
          box(u,5.366,v-.159,.059,1.042,.069,0x682f30)
          sign('游泳馆'[i+1],u,5.631,v,1.678,1.845,'#a4121c','','STKaiti').rotation.y=.217*i
        }
      })
    }
  })
  env.block(x,z,75.47,40.23)
}
export function poolGlazing(b){
  const [x,y,z]=rooms.pool.site
  b.group(x,y,z,0,()=>{
    for(const d of [-1,1])for(const h of [2.18,6.682]){
      b.box(0,h,19.644*d,74.94,2.661,.037,b.m.panes[h<3?1:0])
      b.box(37.23*d,h,0,.038,2.662,39.48,b.m.panes[h<3?2:0])
    }
  })
}

export function gymExterior(b,env){
  const {m,group,box,sign,cylinder}=b
  const [x,,z]=rooms.gym.site
  const pier=m.facade.clone(),redWall=m.facade.clone(),tile=m.facade.clone()
  pier.color.setHex(0xc58367);redWall.color.setHex(0xbf4938);tile.color.setHex(0xf6e8d2)
  group(x,0,z,0,()=>{
    // Front side wing, two storeys with a recessed flight on each side of the entrance.
    group(37.39,.13,0,PI/2,()=>{
      for(const l of [0,1]){
        const y=l*4.2
        const openings=l?[-10,10]:[0]
        let a=-10.96
        for(const end of [...openings,null]){
          const half=l?.91:1.87
          const c=end===null?25.72:end-half
          if(c>a){
            const w=c-a,u=(c+a)/2
            box(u,y+.449,0,w,.898,.234,l?tile:m.granite)
            box(u,y+3.973,0,w,.454,.226,tile)
            glassBand(b,u,y+2.32,0,w,2.85,Math.ceil(w/1.19))
            for(let i=0;i<=Math.floor(w/5.1);i++)box(a+i*5.1,y+2.31,0,.171,2.886,.211,tile)
          }
          if(end===null)break
          for(const d of [-1,1]){
            box(end+half*d,y+1.921,0,.125,3.842,.243,m.steel)
            if(!l){
              box(end+1.49*d,y+1.323,0,.76,2.646,.157,glazing)
              box(end+1.151*d,y+1.23,.11,.044,.781,.062,m.steel)
            }
          }
          glassBand(b,end,y+3.177,0,half*2,1.063,l?2:4)
          box(end,y+3.969,0,half*2,.537,.259,tile)
          a=end+half
        }
      }
      for(const u of [-10.03,-3.71,3.71,10.03,16.35,22.67]){
        box(u,4.64,4.58,.997,9.28,.975,pier)
        for(const d of [-1,1])box(u+d*.276,4.62,5.097,.084,9.24,.086,m.trim)
        box(u,.109,4.58,1.134,.218,1.094,m.granite)
        env.block(x+41.97,z-u,1.138,1.096)
      }
      box(7.373,9.123,2.412,36.996,1.181,5.503,tile)
      box(7.373,8.518,2.408,37.11,.115,5.64,frame)
      box(7.373,9.766,2.376,37.16,.139,5.649,m.limestone)
      sign('体  育  中  心',0,9.146,5.191,7.32,1.083,'#a5251a','','STKaiti')
      for(const u of [-6.8,0,6.8,13.58,20.51])box(u,8.421,2.261,1.72,.072,.32,m.light)
      box(0,3.72,.789,6.312,.461,1.893,tile)
      for(const d of [-1,1]){
        box(2.91*d,2.757,1.117,.238,.32,.48,m.granite)
        box(2.91*d,2.789,1.365,.186,.185,.051,m.light)
      }
    })
    outsideStairs(b,env,redWall)
    box(25.69,8.673,-7.378,23.697,.286,36.683,m.limestone)
    for(const d of [-1,1]){
      const v=d>0?10.881:-25.623
      if(d<0){
        box(25.7,.56,v,23.46,1.12,.236,tile)
        box(25.7,5.488,v,23.46,6.352,.236,tile)
        let a=13.97
        for(let i=0;i<4;i++){
          const u=15.57+1.53*i,edge=u-.647
          box((a+edge)/2,1.716,v,edge-a,1.192,.236,tile)
          glassBand(b,u,1.716,v,1.294,1.192,2,PI)
          a=u+.647
        }
        box((a+37.43)/2,1.716,v,37.43-a,1.192,.236,tile)
      }else{
        // The south wall of the lobby also faces the indoor badminton entrance.
        const [door,w]=badmintonDoors[1]
        const left=door-w/2-.03,right=door+w/2+.03
        for(const [a,c] of [[13.97,left],[right,37.43]])
          box((a+c)/2,4.332,10.95,c-a,8.664,.156,tile)
        box(door,6.077,10.95,right-left,5.174,.156,tile)
      }
      for(const l of [1,2])box(25.7,4.2*l,v,23.49,.136,.258,m.limestone)
    }
    // Long west annex, with the red exit at the track end.
    box(-33.134,8.628,-5.12,12.58,.27,41.57,m.metalPanel)
    box(-33.134,4.32,15.38,12.35,8.64,.226,tile)
    box(-39.268,2.597,-5.12,.261,5.194,41,tile)
    box(-39.268,7.732,-5.12,.261,1.751,41,tile)
    glassBand(b,-39.268,6.031,-5.12,41,1.707,32,-PI/2,true)
    const door=practiceDoor.x
    for(const [a,c] of [[-39.38,door-1.41],[door+1.41,-27]])
      box((a+c)/2,2.001,-25.62,c-a,4.002,.259,tile)
    box(-33.19,4.421,-25.62,12.38,.856,.261,tile)
    box(-33.19,7.563,-25.62,12.38,1.978,.261,tile)
    glassBand(b,-33.19,5.712,-25.62,12.38,1.739,16,PI)
    group(door,0,practiceDoor.z,PI,()=>{
      const trim=0x343842
      box(0,3.527,0,4.124,.736,.284,0x901e23)
      for(const d of [-1,1]){
        box(1.735*d,1.58,0,.654,3.16,.282,0x901e23)
        box(1.4*d,1.625,0,.099,3.084,.35,trim)
        group(1.367*d,1.641,0,d*.106,()=>{
          box(0,0,-.652,.044,2.929,1.304,glazing)
          for(const h of [-1.469,.805,1.469])box(0,h,-.652,.078,.075,1.34,trim)
          box(0,0,-1.293,.081,3,.076,trim)
          box(0,-.29,-1.128,.149,.608,.043,trim)
        })
      }
      box(0,3.117,0,2.83,.105,.354,trim)
      box(0,.065,-.012,3.713,.13,.886,m.granite)
      for(let i=0;i<7;i++){
        const h=.13*(7-i)/7
        box(0,h/2,.565+i*.27,3.72+.123*i,h,.27,m.granite)
      }
    })
    // Distinct high sections. The main court is trussed, the badminton hall barrel-vaulted.
    vault(b,-6.5,mainCourt.z,mainCourt.depth+.46,41.59,12.216,2.579,'court')
    vault(b,4.02,17.82,62.45,14.123,8.977,1.573,'badminton')
    for(const d of [-1,1]){
      const v=mainCourt.z+d*mainCourt.depth/2
      const {sill,pane,gap}=highWindows[d<0?0:1]
      const top=sill+2*pane+gap,mid=(sill+top)/2
      if(d<0){
        box(-6.5,sill/2,v,41.07,sill,.258,tile)
        box(-6.5,.217,v-.024,41.07,.434,.282,m.granite)
        for(const u of [-21.35,-11.45,-1.55,8.35]){
          cylinder(u,5.34,v-.311,.136,10.68,0x634137,.136,10)
          for(const h of [.46,3.89,7.32,10.49])box(u,h,v-.221,.294,.068,.24,0x564340)
        }
      }
      box(-6.5,sill-.165,v,41.07,.33,.276,tile)
      box(-6.5,mid,v,41.07,gap,.276,tile)
      box(-6.5,(12.269+top)/2,v,41.1,12.269-top,.285,tile)
      for(const s of [-1,1])box(-6.5+s*20.02,mid,v,1.03,top-sill,.28,tile)
      for(let i=0;i<12;i++){
        const u=-6.5+(i-5.5)*3.3
        if(i)box(u-1.65,mid,v,.586,top-sill,.28,tile)
        for(const y of [sill+pane/2,top-pane/2]){
          b.plane(u,y,v,2.72,pane,glazing)
          for(const j of [-1,0,1])box(u+j*.68,y,v,.041,pane,.099,roofSteel)
          if(d>0)for(const s of [-1,1])
            b.rod([u-1.347,y-.67*s,v],[u+1.347,y+.67*s,v],.029,roofSteel,.029,6)
        }
      }
      const end=d<0?-27:14
      box(end,10.44,mainCourt.z,.281,3.643,mainCourt.depth+.08,tile)
    }
    const south=24.716,smoke=glazing.clone(),lining=tile.clone()
    smoke.color.setHex(0x879b9c);smoke.opacity=.69
    lining.color.setHex(0xccc2b6)
    for(const [h,H] of [[2.52,5.04],[6.602,.354],[8.586,.825]])box(4,h,south,62.12,H,.235,lining)
    box(4,6.602,south-.197,62.06,.103,.195,roofSteel)
    for(const [i,a] of badmintonFrames.entries()){
      box(a,6.607,south,.414,3.34,.236,lining)
      if(!i)continue
      const start=badmintonFrames[i-1],middle=(a+start)/2,w=(a-start)/2-.412
      box(middle,6.607,south,.414,3.34,.236,lining)
      box(middle,2.64,south-.133,.224,4.81,.09,roofSteel)
      for(const u of [(start+middle)/2,(a+middle)/2])for(const y of [5.733,7.476]){
        b.plane(u,y,south,w,1.399,smoke)
        for(const d of [-1,1]){
          box(u+d*w/2,y,south-.056,.042,1.408,.095,roofSteel)
          box(u,y+d*.695,south-.056,w,.046,.095,roofSteel)
          b.rod([u-w/2,y+d*.69,south+.021],[u+w/2,y-d*.69,south+.021],.017,roofSteel,.017,6)
        }
        for(const j of [-1,0,1])box(u+w*j/4,y,south-.045,.029,1.395,.082,0x888e81)
      }
    }
    box(-27,3.68,17.82,.284,7.36,13.865,lining)
    box(-27,8.622,17.82,.284,.776,13.865,lining)
    box(-27,7.797,13.172,.284,.874,4.57,lining)
    b.plane(-27,7.797,20.104,9.294,.874,smoke,[0,PI/2,0])
    for(let i=0;i<=12;i++)box(-27,7.797,15.457+i*.774,.168,.874,.051,roofSteel)
    for(const d of [-1,1]){
      const a=d>0?17.84+2.224:10.95,c=d>0?24.794:17.84-2.224
      box(35.02,2.56,(a+c)/2,.231,5.12,c-a,lining)
    }
    box(35.02,4.246,17.84,.231,1.748,4.448,lining)
    b.plane(35.02,5.51,17.84,11.36,.78,glazing,[0,PI/2,0])
    box(35.02,7.455,17.84,.239,3.11,13.82,lining)
    for(const [y,h] of [[4.467,1.306],[7.429,3.058]])box(34.881,y,17.84,.044,h,13.65,m.plaster)
    for(let i=0;i<=15;i++)box(34.825,4.94,12.16+i*11.36/15,.07,2.176,.039,roofSteel)
    for(const d of [-1,1]){
      box(35.02,5.51,17.84+d*6.296,.239,.78,1.232,lining)
      box(34.881,5.51,17.84+d*6.2525,.044,.78,1.145,m.plaster)
      box(35.05,1.686,17.84+d*2.183,.16,3.372,.102,roofSteel)
      box(35.08,1.391,17.84+d*1.841,.12,2.487,.651,glazing)
      box(35.05,1.391,17.84+d*1.514,.121,2.487,.037,roofSteel)
    }
    b.plane(35.02,2.988,17.84,4.393,.688,glazing,[0,PI/2,0])
    for(const h of [2.65,3.34])box(35.02,h,17.84,.158,.089,4.393,roofSteel)
    box(35.03,.041,17.84,1.757,.082,4.494,m.limestone)
    box(36.32,.073,0,3.642,.144,4.875,m.tile)
  })
  env.block(x-33.134,z-5.12,12.268,41)
  env.block(x+5.291,z-7.356,65.142,36.672)
  env.block(x+4.06,z+17.825,62.4,13.944)
}
export function gymGlazing(b){
  const {m,box}=b
  const [x,y,z]=rooms.gym.site
  b.group(x,y,z,0,()=>{
    for(let i=0;i<2;i++){
      box(37.24,2.265+i*4.2,-7.36,.066,2.903,36.469,m.panes[i])
      const {sill,pane,gap}=highWindows[i]
      box(-6.5,sill+pane+gap/2-y,i?10.687:-25.36,40.89,2*pane+gap,.066,m.panes[i+1])
    }
    box(17.865,1.716-y,-25.37,6.06,1.192,.084,m.panes[1])
    box(34.826,1.618,17.84,.067,3.236,4.4,m.panes[1])
    box(37.21,1.417,0,.032,2.84,4.259,m.wallGlass)
    box(-39.027,5.9,-5.12,.084,1.73,40.93,m.panes[1])
    box(-33.19,5.58,-25.37,12.18,1.75,.084,m.panes[1])
    box(4.01,6.482,24.479,61.931,3.188,.088,m.panes[2])
  })
}

function partition(b,stop,axis,pos,start,end,height,doors=[],surface=b.m.plaster,skirt=red){
  const {box,m,sign}=b,along=axis==='x'
  function slab(a,c,y,h,w,material){
    const u=(a+c)/2
    box(along?u:pos,y,along?pos:u,along?c-a:w,h,along?w:c-a,material)
  }
  let a=start
  for(const [u,w,label] of [...doors,[end,0]]){
    const v=u-w/2
    if(v>a){
      slab(a,v,height/2,height,.202,surface)
      slab(a,v,.079,.158,.239,skirt)
      const mid=(a+v)/2
      stop(along?mid:pos,along?pos:mid,along?v-a:.224,along?.224:v-a)
    }
    if(!w)break
    const high=label==null?3.324:2.433
    slab(v,u+w/2,(height+high)/2,height-high,.206,surface)
    if(label!=null){
      const wood=label?0x735548:0x50372e
      slab(v,u+w/2,high,.126,.258,wood)
      for(const s of [-1,1]){
        const c=u+s*w/2
        slab(c-.067,c+.067,high/2,high,.259,wood)
        if(!label)continue
        const name=sign(label,along?u:pos+s*.116,high+.29,along?pos+s*.116:u,1.62,.334,'#ffe8ba','#315050')
        name.rotation.y=along?(s<0?PI:0):s*PI/2
      }
    }
    a=u+w/2
  }
}
function trainingHall(b,stop,glass){
  const {box,rod,m,plane,cylinder,sign}=b
  const cx=-6.5,cz=-19.47,ink=0x243444,rnd=seeded(702)
  const map=drawn(1536,512,c=>{
    c.scale(1536/41,512/12.2)
    c.fillStyle='#98754f';c.fillRect(0,0,41,12.2)
    for(let i=0;i<92;i++)for(let x=-2*rnd();x<41;){
      const l=1.35+rnd()
      c.fillStyle='hsl(35 46% '+(61+rnd()*11)+'%)'
      c.fillRect(x,i*.135,l-.008,.13);x+=l
    }
    c.translate(20.5,6.1);c.strokeStyle='#fff7df';c.lineWidth=.066
    c.strokeRect(-14,-5,28,10)
    for(const x of [-8.23,0,8.23]){
      c.fillStyle='#99494a'
      c.beginPath();c.arc(x,0,1.68,0,2*PI);c.fill();c.stroke()
      if(x)c.strokeRect(x,-1.68,Math.sign(x)*5.77,3.36)
    }
    c.beginPath();c.moveTo(0,-5);c.lineTo(0,5);c.stroke()
  })
  plane(cx,.006,cz,41,12.22,new T.MeshStandardMaterial({map,roughness:.362}),[-PI/2,0,0])
  for(const y of [.48,2.363,3.872]){
    box(cx,y,-25.419,41,y<1?.945:.169,.121,red)
    box(-26.81,y,cz,.089,y<1?.938:.151,12.05,red)
    for(const [a,c] of y<2.5?[[-27,8.42],[10.28,14]]:[[-27,14]])
      box((a+c)/2,y,-13.507,c-a,y<1?.911:.149,.085,red)
  }
  for(const d of [-1,1]){
    const x=cx+d*13.98
    basket(b,x,cz,-d*PI/2,glass,0x274780)
    stop(x+1.47*d,cz,2.223,1.114)
    for(let i=0;i<4;i++){
      const X=cx+d*(9.55+i*1.985),z=-23.971
      for(const a of [-1,1])rod([X+a*.431,.051,z],[X+a*.352,1.074,z],.035,ink)
      box(X,1.041,z,1.167,.09,.127,m.wood)
      stop(X,z,1.137,.27)
    }
  }
  for(let j=0;j<=32;j++){
    // Align the training hall frame with the west jamb, clear of the opening.
    const u=j===28?8.106:-26.85+1.27*j
    box(u,8.241,cz,.144,.244,12.261,ink)
    if(j%4)continue
    box(u,8.061,cz,.304,.366,12.29,ink)
    for(const d of [-1,1]){
      const v=cz+d*5.91
      box(u,4.064,v,.212,8.131,.206,ink)
      stop(u,v,.226,.226)
    }
    for(const v of [cz-3.92,cz,cz+3.92]){
      cylinder(u,7.609,v,.025,.956,ink,.025,6)
      cylinder(u,7.14,v,.223,.178,ink,.08,10)
      cylinder(u,7.032,v,.182,.04,m.head,.182,10)
    }
    if(j<32)box(u+2.54,8.052,cz,.328,.04,11.784,m.light)
  }
  for(const s of [-1,1]){
    box(cx+5.682*s,4.381,-25.011,3.692,.111,.434,m.light)
    sign(s<0?'男  排':'女  排',cx+5.682*s,3.052,-25.379,2.56,.601,'#912f26','','STKaiti')
  }
  for(let j=0;j<3;j++)box(cx,.097+j*.188,-24.111-j*.404,8.44,.199,.461,m.slats)
  stop(cx,-24.553,8.48,1.34)
}
function badminton(b,stop){
  const {m,plane,box,rod,group,cylinder,sign}=b
  const cloth=netCloth()
  // Six nets west of the aisle in steps31. The eastern count and scale are estimated.
  const centers=[-21.32,-16.18,-11.04,-5.9,-.76,4.38,13.55,18.69,23.83,28.97]
  const size=.675,mid=17.32
  const lines=drawn(1024,512,(c,w,h)=>{
    c.scale(w/13.46,h/6.16)
    c.translate(6.73,3.08)
    c.strokeStyle='#edece1'
    c.lineWidth=.043
    c.strokeRect(-6.7,-3.05,13.4,6.1)
    c.beginPath()
    for(const d of [-1,1]){
      for(const u of [5.94,1.98]){c.moveTo(d*u,-3.05);c.lineTo(d*u,3.05)}
      c.moveTo(-6.7,d*2.59);c.lineTo(6.7,d*2.59)
      c.moveTo(d*1.98,0);c.lineTo(d*6.7,0)
    }
    c.stroke()
  })
  const paint=new T.MeshStandardMaterial({map:lines,transparent:true,depthWrite:false,roughness:.56})
  function court(x,z,practice=false){
    const s=practice?1:size,width=6.16*s
    group(x,0,z,practice?0:PI/2,()=>{
      if(practice)box(0,.011,0,13.404,.014,6.104,0x274b4e).castShadow=false
      plane(0,practice?.022:.006,0,13.46*s,6.16*s,paint,[-PI/2,0,0])
      for(const d of [-1,1]){
        const v=d*width/2
        box(0,.107,v,.62,.152,.302,practice?0x233065:0x222c36)
        for(const a of [-1,1])cylinder(a*.217,.066,v,.062,.323,practice?0xbdb499:m.black,.062,8).rotation.x=PI/2
        cylinder(0,.826,v,.031,1.51,practice?0xe6a427:0xc7c2ac,.028,8)
        rod([.225,.165,v],[0,.62,v],.017,m.steel)
        if(!practice)for(const y of [.735,1.555])cylinder(0,y,v,.035,.061,roofSteel,.035,8)
      }
      plane(0,1.189,0,width,.757,cloth,[0,PI/2,0])
      box(0,1.545,0,.028,.039,width+.043,practice?0xead7a7:0xebe5c9)
    })
    stop(x,z,practice?.282:width,practice?width:.14)
    for(const d of [-1,1]){
      const v=d*width/2
      if(practice)stop(x,z+v,.622,.324)
      else stop(x+v,z,.324,.622)
    }
  }
  box(4,-.06,17.806,62,.122,13.72,0x3d5a6a)
  for(const x of centers)court(x,mid)
  for(const z of [-5.08,4.04])court(5.92,z,true)
  const ladder=drawn(128,128,(c,w,h)=>{
    c.strokeStyle='#1e3446'
    c.lineWidth=5
    c.strokeRect(0,2.5,w,h-5)
  })
  ladder.wrapS=T.RepeatWrapping
  ladder.repeat.x=116
  plane(4,.006,12.11,56.84,.466,new T.MeshStandardMaterial({map:ladder,transparent:true,depthWrite:false}),[-PI/2,0,0])
  for(const [z,h] of [[11.237,8.29],[22.192,9.04]]){
    box(4,h-.167,z,61.97,.21,.272,0x497478)
    for(const u of badmintonFrames){
      box(u,h/2,z,.287,h,.297,0x54878a)
      box(u,.323,z,.467,.646,.5,0x506669)
      stop(u,z,.471,.505)
    }
  }
  const [brick,ochre,blue]=[0x924c41,0xaa803b,0x4f7783]
  const seats=[brick,ochre,brick,blue,ochre,blue,brick,ochre,blue,ochre]
  for(let j=0;j<badmintonFrames.length-1;j++){
    const a=badmintonFrames[j],w=badmintonFrames[j+1]-a,x=a+w/2
    for(let k=0;k<3;k++)box(x,.16*(k+1),22.354+k*.643,w,.32*(k+1),.643,seats[j])
    stop(x,22.997,w,1.945)
    for(const d of [-1,1])box(x+w*d*.243,1.24,24.542,.289,.093,.135,0x75b957)
    if(j===2)group(x,2.335,21.99,PI,()=>{
      box(0,0,0,w,.968,.058,0x9a221e)
      sign('徐沟中学　金河中学羽毛球比赛',0,0,.043,w-.394,.556,'#efe1bc')
    })
  }
  for(const d of [-1,1]){
    const x=d<0?-26.624:34.615
    box(x,3.593,17.84,.125,.153,13.32,0x2e5364)
    for(const s of [-1,1]){
      const z=17.84+4.03*s
      box(x,4.526,z,.224,9.052,.227,0x54878a)
      box(x,.206,z,.375,.412,.393,0x506669)
      stop(x,z,.375,.393)
    }
  }
  for(let i=0;i<21;i++){
    const y=.6+i*.32
    rod([-26.63,y,18.022],[-26.63,y,18.638],.022,roofSteel,.022,6)
    for(const z of [18.022,18.638])box(-26.745,y,z,.236,.044,.046,roofSteel)
  }
  stop(-26.745,18.33,.251,.674)
  for(let i=0;i<3;i++)box(-25.38-.546*i,.15*(i+1),20.531,.546,.3*(i+1),2.992,ochre)
  stop(-25.926,20.531,1.638,2.992)
  cylinder(-25.925,.749,19.94,.149,1.48,0xbcaf96,.149,12).rotation.x=PI/2
  for(const z of [19.44,20.44])cylinder(-25.925,.749,z,.155,.046,roofSteel,.155,12).rotation.x=PI/2
  for(const [x,z,h,len] of [[-24.77,16.07,1.01,1.827],[-24.23,18.76,.55,.626]]){
    box(x,h-.085,z,.363,.17,len,0x723321,.049)
    for(const d of [-1,1])for(const s of [-1,1]){
      rod([x+s*.31,.042,z+d*len*.402],[x+s*.126,h-.15,z+d*len*.34],.037,roofSteel,.037,8)
      box(x+s*.31,.042,z+d*len*.402,.092,.08,.081,m.black)
    }
    stop(x,z,.714,len)
  }
  group(-24.25,0,20.97,PI/2,()=>{
    box(0,.066,0,.72,.132,.769,m.black)
    box(0,1.311,0,.076,2.622,.083,m.black)
    for(const s of [-1,1]){
      box(.374*s,2.31,0,.045,.676,.069,m.black)
      box(0,2.31+s*.319,0,.768,.045,.069,m.black)
    }
    rod([-.357,2.017,0],[.239,2.616,0],.033,m.black,.033,6)
    box(0,1.497,.042,.866,.609,.064,roofSteel)
    const display=drawn(384,256,c=>{
      c.fillStyle='#37161c';c.fillRect(0,0,384,256)
      c.lineWidth=6;c.strokeStyle='#682126'
      for(const s of [-1,1])for(let i=0;i<3;i++){
        const u=174+s*(37+52*i)
        for(const v of [51,98])c.strokeRect(u,v,36,43)
      }
    })
    plane(0,1.497,.084,.812,.558,new T.MeshStandardMaterial({map:display}))
  })
  stop(-24.25,20.97,.769,.81)
  for(const d of [-1,1]){
    box(34.839,3.423,17.84+d*1.138,.075,.088,.245,0x66ce6a)
    box(34.65,.043,17.84+d*2.811,.348,.086,.766,0x632d2d)
    for(let i=0;i<3;i++){
      const z=17.84+d*(2.59+.222*i)
      cylinder(34.615,.253,z,.083,.364,0xa92a28,.075,10)
      box(34.615,.457,z,.086,.059,.112,m.black)
    }
    stop(34.65,17.84+d*2.811,.348,.766)
  }
  for(const z of [14.23,14.36]){
    rod([34.62,.05,z],[34.75,.941,z-.17],.014,roofSteel,.014,6)
    box(34.616,.045,z,.241,.089,.121,roofSteel)
  }
  stop(34.62,14.295,.241,.251)
  const edge=badmintonDoors[0][0]-badmintonDoors[0][1]/2
  box(edge-.023,1.66,10.837,.052,3.32,.069,roofSteel)
  box(edge-.43,.67,10.783,.548,1.34,.149,roofSteel)
  for(let i=-3;i<=3;i++)box(edge-.43+i*.064,.67,10.697,.042,1.202,.043,0x958979)
  stop(edge-.43,10.762,.548,.207)
  sign('出口',edge-.43,1.684,10.823,.578,.391,'#263135','#f2eee0').rotation.y=PI
  box(edge-.333,2.36,10.721,.186,.293,.249,m.black)
  box(edge-.333,2.287,10.594,.028,.028,.01,red)
}

function honours(b,x,z,yaw,width,count=2){
  const {m,box,sign,plane}=b
  const grid=drawn(512,192,c=>{
    c.fillStyle='#deb969';c.fillRect(0,0,512,192)
    c.fillStyle='#844422'
    const columns=count===3?6:12
    for(let i=0;i<columns;i++)for(let j=0;j<14;j++){
      const u=12+i*494/columns
      for(let k=0;k<6;k++)c.fillRect(u+k*65/columns,8+j*13,55/columns,3)
    }
  })
  const chart=new T.MeshStandardMaterial({map:grid})
  b.group(x,1.907,z,yaw,()=>{
    for(let j=0;j<count;j++){
      const u=width*(j-(count-1)/2)
      box(u,0,0,width-.025,1.564,.068,0x70502e)
      box(u,.624,.037,width-.078,.256,.016,0x952922)
      if(count===2)sign('体育生光荣榜',u,.624,.052,1.32,.205,'#f7de97','','STKaiti')
      else for(let i=-6;i<=6;i++)box(u+i*.103,.624,.05,.068,.071,.011,m.gold)
      plane(u,-.126,.038,width-.078,1.227,chart)
    }
  })
}
function courtDetails(b,block){
  const {box,m,plane,sign,part,shade,rod}=b
  const sports=drawn(640,320,(c,w,h)=>{
    c.fillStyle='#272639';c.fillRect(0,0,w,h)
    for(let i=-2;i<14;i++){
      c.strokeStyle=i%2?'#63333b':'#383657'
      c.lineWidth=16;c.beginPath();c.moveTo(54*i,h);c.lineTo(54*i+152,0);c.stroke()
    }
    c.lineCap='round'
    for(const s of [-1,0,1]){
      c.save();c.translate(319+s*184,144+Math.abs(s)*16)
      c.strokeStyle=c.fillStyle=s?'#c46343':'#ffe1a0'
      c.beginPath();c.arc(0,-57,18,0,PI*2);c.fill()
      c.lineWidth=35
      c.beginPath();c.moveTo(-5,-20);c.lineTo(12,32);c.stroke()
      c.lineWidth=17
      for(const d of [-1,1]){
        c.beginPath();c.moveTo(5,26);c.lineTo(d*44,59);c.lineTo(d*69,99);c.stroke()
        c.beginPath();c.moveTo(-5,-21);c.lineTo(38*d,d<0?-39:3);c.lineTo(d*58,d<0?-92:13);c.stroke()
      }
      c.fillStyle='#e58431';c.beginPath();c.arc(-62,-111,15,0,PI*2);c.fill()
      c.restore()
    }
  })
  const poster=new T.MeshStandardMaterial({map:sports})
  for(const d of [-1,1]){
    const z=d<0?-25.46:10.79
    box(-6.5,5.34,z,40.99,.099,.205,roofSteel)
    box(-6.5,5.18,z,41,.041,.143,m.steel)
    const h=d<0?highWindows[0].sill-rooms.gym.site[1]:8.541
    for(const x of [-24.53,-14.21,1.65,11.55]){
      box(x,h/2,z,.288,h,.266,m.plaster)
      box(x,3.709,z-d*.173,.33,.618,.314,0x272e35)
    }
    for(const x of [-17.31,5.36])plane(x,4.326,z-d*.167,5.214,2.608,poster,[0,d<0?0:PI,0])
    sign(d<0?'实　心　球':'坐　位　体　前　屈',-2.96,2.38,z,d<0?2.28:3.72,.386,'#8b3335').rotation.y=d<0?0:PI
    for(const z of d<0?[-11.975,-2.695]:[-13.095])
      plane(d<0?-26.801:13.839,4.584,z,d<0?4.138:4.906,d<0?2.32:2.453,poster,[0,-d*PI/2,0])
  }
  sign('跳　远',-26.792,2.1,mainCourt.z,1.48,.46,'#8b3335').rotation.y=PI/2
  box(13.76,4.22,-4.52,.33,8.44,.421,m.plaster)
  block(13.76,-4.52,.33,.421)
  for(let i=0;i<=6;i++){
    const z=-25.11+i*5.925
    box(-26.74,6.06,z,.186,12.12,.263,m.plaster)
    if(i>=1&&i<=5)box(-26.74,.668,z,.212,.149,.286,0x55ce81)
    block(-26.74,z,.186,.263)
  }
  box(-26.842,.668,-7.76,.039,.03,24.46,roofSteel)
  for(const h of [5.18,5.34])box(-26.57,h,mainCourt.z,.144,h>5.2?.099:.041,mainCourt.depth-.23,roofSteel)

  // West wall, from the southern end towards the training entrance.
  const x=-26.1
  part('SpinBike',x,.004,-1.285)
  block(x,-1.285,.66,1.12)
  shade(x,-1.285,1.54,1.97)
  for(const [z,h,loaded] of [[-4.865,.9,false],[mainCourt.z,1.02,true],[-11.955,.48,true]]){
    for(const d of [-1,1]){
      const v=z+d*.542
      box(x,.038,v,.698,.076,.076,m.black)
      box(x,(h+.12)/2,v,.048,h+.12,.049,roofSteel)
      if(loaded){
        const end=z+d*.716
        rod([x,h,end-.049],[x,h,end+.049],.146,m.black,.146,14)
        rod([x,h,end-.067],[x,h,end+.067],.063,m.steel)
      }
    }
    rod([x,h,z-.848],[x,h,z+.848],.023,m.steel)
    box(x,.119,z,.054,.059,1.088,roofSteel)
    block(x,z,.706,1.706)
    shade(x,z,1.657,2.35)
  }
  const ladderHeight=highWindows[0].sill-rooms.gym.site[1]-.1
  for(const u of [-25.97,-25.44]){
    box(u,ladderHeight/2,-25.207,.042,ladderHeight,.044,roofSteel)
    for(const y of [.18,2.88,ladderHeight-.25])box(u,y,-25.368,.04,.04,.331,roofSteel)
  }
  for(let y=.304;y<ladderHeight;y+=.304)box(-25.705,y,-25.207,.53,.038,.038,roofSteel)
  block(-25.705,-25.352,.58,.339)
  box(-23.8,1.23,-25.194,1.84,2.46,.156,roofSteel)
  box(-23.8,1.2,-25.108,1.72,2.394,.023,0xb28a58)
  block(-23.8,-25.185,1.84,.18)
}
function activityTables(b,stop,chess){
  const {box,part,cylinder,m,shade}=b
  for(const x of chess?[17.7,21.7,26.65,31.1,35]:[16.5,19.2,21.85])for(const z of [-17.42,-22.96]){
    box(x,.763,z,1.558,.081,1.052,chess?m.maple:m.desk)
    for(const d of [-1,1]){
      box(x+.66*d,.37,z,.066,.735,1.003,m.steel)
      part('Chair',x,0,z+d*.897,d<0?PI:0)
    }
    stop(x,z,1.608,2.312);shade(x,z,2.433,3.311)
    if(chess){
      box(x,.818,z,.822,.026,.82,m.wood)
      for(let i=-6;i<=6;i++)for(const r of [true,false])
        box(x+(r?0:i*.06),.834,z+(r?i*.06:0),r?.725:.003,.004,r?.003:.725,m.black)
      for(const [i,j] of [[-3,-3],[3,3],[2,3],[-2,2],[1,1],[3,2],[3,-3]])
        cylinder(x+i*.06,.848,z+j*.06,.029,.019,(i+j)%2?m.black:m.trim,.025,10)
    }else{
      box(x,.818,z,.48,.035,.33,m.slip)
      box(x,.863,z,.49,.048,.34,m.denim)
      cylinder(x+.523,.967,z,.066,.331,0x668d96)
    }
  }
}
export function gymRooms(b,block,glass,tableTennis){
  const {box,part,m,shade}=b,room=rooms.gym
  const upper=[],stop=(x,z,w,d)=>upper.push([x-w/2,z-d/2,x+w/2,z+d/2])
  const floor=m.tile.clone()
  floor.color.setHex(0x949c9b)
  floor.roughness=.7
  const foyerBlue=m.plaster.clone()
  foyerBlue.color.setHex(0x94a9b6)
  const lamp=m.head.clone()
  lamp.emissive.setHex(0xffda94)
  lamp.emissiveIntensity=1.5
  floorSlab(b,-27,14,-25.639,10.95,null,.126)
  floorSlab(b,14,37.41,-25.639,-13.35,null,.126)
  box(25.705,-.063,-1.2,23.41,.126,24.3,floor)
  floorSlab(b,-39.268,-27,-25.62,15.38,null,.126)
  partition(b,block,'x',-25.55,-27,14,highWindows[0].sill-room.site[1])
  partition(b,block,'z',-27,-25.62,10.95,8.635,[[-20.97,1.86,'']])
  block(-27,17.82,.284,13.865)
  partition(b,block,'x',10.95,-27,14,8.635,[badmintonDoors[0]])
  partition(b,block,'x',10.95,14,34.976,8.635,[badmintonDoors[1]],m.plaster,m.granite)
  partition(b,block,'z',14,-25.663,10.95,8.473,[[0,3.689]])
  // The three boards occupy an unbroken wall. Office access from the passage is inferred.
  partition(b,block,'x',-1.9,14,22,3.981,[],foyerBlue,m.granite)
  partition(b,block,'x',1.9,14,22,3.981,[[20.45,1.828,'体育组办公室']],m.plaster,m.granite)
  partition(b,block,'z',22,-13.35,-1.9,3.981,[[-4.92,1.787,'器材室']],m.plaster,m.granite)
  partition(b,block,'z',22,1.9,10.94,3.981,[],m.plaster,m.granite)
  partition(b,block,'x',-13.35,14,37.419,3.981,[[23.39,1.78,'体育教研室'],[32.89,1.98,'健身房']],m.plaster,m.granite)
  partition(b,block,'z',24.65,-25.62,-13.35,3.981,[],m.plaster,m.granite)
  honours(b,17.989,-1.733,0,3.627)
  honours(b,28.15,-13.172,0,3.165)
  honours(b,22.14,5.51,PI/2,2.16,3)
  box(22.45,3.805,5.51,.72,.342,7.19,m.plaster)
  box(22.17,3.034,5.51,.089,.043,6.56,roofSteel)
  for(const z of [3.35,5.51,7.67])box(22.47,3.614,z,.295,.052,1.46,lamp)
  for(const u of [17.76,21.34,24.92,28.5,32.08,35.66])for(const z of [-22,-16,-10,-5.9,0,6,9]){
    if(u>29&&u<35&&z===-5.9||u>24.65&&z< -13.35)continue
    box(u,3.896,z,1.44,.147,.38,roofSteel)
    box(u,3.818,z,1.38,.04,.336,z>=-13.35?lamp:m.head)
  }
  for(const z of [-10.61,-7.28,-3.95]){
    for(const d of [-1,1])box(14.831,1.105,z+d*1.422,.746,2.21,.084,m.steel)
    for(const y of [.219,.746,1.273,1.8]){
      box(14.831,y,z,.703,.059,2.896,m.steel)
      for(let i=-3;i<=3;i++)b.ball(14.869,y+.178,z+i*.355,.146,i%2?0xc4683b:0xe5d2a1,10)
    }
    block(14.831,z,.811,2.96)
  }
  for(let i=0;i<5;i++){
    part('LockerPair',15.48+1.173*i,0,-12.844)
    block(15.48+1.173*i,-12.844,1.04,.689)
  }
  for(const x of [15.746,18.881])for(const z of [3.598,8.15]){
    box(x,.761,z,1.672,.059,.823,m.desk)
    for(const d of [-1,1])box(x+.678*d,.37,z,.093,.74,.785,m.steel)
    part('Chair',x,0,z+.837)
    box(x,1.151,z-.169,.612,.391,.056,m.black)
    box(x,1.151,z-.133,.57,.341,.024,0x3b7b91)
    box(x,.878,z-.181,.041,.209,.067,m.steel)
    block(x,z+.332,1.713,1.637)
  }
  for(const [x,z] of [[22.91,3.35],[22.91,5.51],[22.91,7.67],[24.29,9.42],[30.9,-2.62]]){
    box(x,.739,z,.684,.049,1.052,m.desk)
    for(const d of [-1,1]){
      box(x,.553,z+d*.475,.588,.035,.039,frame)
      if(z!==7.67)box(x,.786,z+d*.361,.194,.041,.155,red)
      const u=z+d*.8
      box(x,.437,u,.36,.046,.341,0x856c49)
      for(const s of [-1,1]){
        box(x+s*.288,.359,z+d*.475,.039,.718,.039,frame)
        box(x,.046,u+s*.12,.309,.035,.041,0x2c443e)
        for(const k of [-1,1])box(x+k*.132,.213,u+s*.12,.034,.421,.034,0x2c443e)
      }
      block(x,u,.36,.341)
    }
    block(x,z,.684,1.052)
    shade(x,z,1.5,2.5)
  }
  for(let i=0;i<2;i++)box(22.78,.339+.678*i,9.97,.98-i*.2,.678,1.243-i*.25,0xa37a4e)
  block(22.78,9.97,.98,1.243)
  shade(22.78,9.97,1.96,1.96)
  activityTables(b,block,false)
  stairwell(b,room,0,block,room.height)
  b.group(0,room.height,0,0,()=>{
    floorSlab(b,14,37.4,-25.635,10.951,room.stairs)
    stairwell(b,room,1,stop,room.height)
    partition(b,stop,'x',-11.2,14,37.411,4.212,[[25,2.082,'棋类活动室']],m.plaster,m.granite)
    box(21.329,.003,-.186,14.268,.006,21.648,0x558575)
    tableTennis(b,stop)
    activityTables(b,stop,true)
    for(const x of [16.45,20.02,23.59,27.16,30.73,34.3])for(const z of [-22,-16,-9.1,-5,0,5,9]){
      box(x,4.132,z,1.637,.117,.31,m.steel)
      box(x,4.054,z,1.575,.043,.268,m.head)
    }
    for(const z of [-9.859,9.739]){
      part('Bench',20.29,0,z,z<0?0:PI)
      stop(20.29,z,2.18,.723)
    }
  })
  courtDetails(b,block)
  b.group(-13.65,0,-11.62,PI/2,()=>{
    trainingHall(b,(x,z,w,d)=>block(z-13.65,-x-11.62,d,w),glass)
  })
  badminton(b,block)
  return upper
}
