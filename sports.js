import * as T from 'three'
import {field,mainCourt,rooms} from './campus.js'
import {drawn,seeded} from './model.js'
import {calligraphy} from './details.js'

const {PI,cos,sin}=Math
function surfacing(base,rough=.86){
  const rand=seeded(base)
  const map=drawn(512,512,(c,w,h)=>{
    c.fillStyle='#eeeeee';c.fillRect(0,0,w,h)
    for(let j=0;j<86000;j++){
      c.fillStyle=rand()<.4?'#ffffff86':'#281d1823'
      c.fillRect(rand()*w,rand()*h,rand()*2+.4,rand()*2+.4)
    }
  })
  map.wrapS=map.wrapT=T.RepeatWrapping
  return new T.MeshStandardMaterial({color:base,map,bumpMap:map,bumpScale:.071,roughness:rough})
}
function oval(b,x,z,r,half,width,count,base,numbered=true){
  const {m,box,put}=b
  const band=(inner,outer,y,mat)=>{
    for(const d of [-1,1]){
      const geom=new T.RingGeometry(inner,outer,120,1,d<0?0:PI,PI)
      if(mat.map){
        const {uv,position:p}=geom.attributes
        for(let i=0;i<uv.count;i++)uv.setXY(i,p.getX(i)/5,-p.getY(i)/5)
      }
      put(geom,mat,x,y,z+d*half,[-PI/2,0,0],false)
      const straight=box(x+d*(inner+outer)/2,y-.012,z,outer-inner,.024,half*2,mat)
      straight.castShadow=false
    }
  }
  base.userData.tile=5
  const outer=r+width*count
  // Evaluate the distance to a lane in metres. Integrate the stripe over a
  // fragment so lanes don't break into dots at the scale of the whole campus.
  base.onBeforeCompile=shader=>{
    shader.uniforms.trackShape={value:new T.Vector4(x,z,r,half)}
    shader.uniforms.trackSpacing={value:width}
    shader.vertexShader='varying vec2 vTrack;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\n vTrack=(modelMatrix * vec4(transformed,1.0)).xz;'
    )
    shader.fragmentShader='varying vec2 vTrack;uniform vec4 trackShape;uniform float trackSpacing;\n'+shader.fragmentShader.replace(
      '#include <map_fragment>',
      `#include <map_fragment>
       vec2 track=abs(vTrack-trackShape.xy);
       float metres=length(vec2(track.x,max(0.,track.y-trackShape.w)))-trackShape.z;
       float laneNo=metres/trackSpacing;
       float dist=abs(fract(laneNo+.5)-.5)*trackSpacing;
       float pixel=max(.001,fwidth(metres));
       float coverage=clamp((.034-dist)/pixel+.5,0.,1.)-clamp((-.034-dist)/pixel+.5,0.,1.);
       coverage=mix(coverage,.068/trackSpacing,smoothstep(.48,1.34,pixel));
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.87,.862,.815),coverage);`
    )
  }
  base.customProgramCacheKey=()=> 'track-lines'
  band(r-.246,outer+.446,.057,base)
  if(!numbered)return
  for(const d of [-1,1]){
    const X=x+d*(outer+r)/2
    for(const offset of [-half+4.395,half-1.39])box(X,.067,z+offset,width*count,.011,.116,m.trim)
    for(let j=0;j<count;j++){
      const abscissa=d*(r+(j+.5)*width)
      for(let i=0;i<3;i++)box(x+abscissa,.066,z+half-5-i*6,.29,.017,.054,i===1?0xeeb238:m.trim)
      b.group(x+abscissa,0,z-half+5.679,d===1?0:PI,()=>{
        const number=b.sign(String(j+1),0,.078,0,width*.69,1.329,'#f9f6ea','','Arial')
        number.rotation.x=-PI/2
      })
    }
  }
}
function football(b){
  const {x,z}=field
  const {m,box,rod,plane}=b
  const rand=seeded(132)
  const turf=drawn(1360,2100,(c,w,h)=>{
    for(let i=0;i<16;i++){
      c.fillStyle=i%2===0?'#80ae3a':'#206343'
      c.fillRect(i*w/16,0,w/16+.6,h)
    }
    for(let i=0;i<309000;i++){
      c.fillStyle=rand()<.5?'#d6eaa52c':'#12362d45'
      c.fillRect(rand()*w,rand()*h,1+rand()*1.7,1+rand()*3)
    }
    c.strokeStyle='#f6faf4';c.fillStyle='#f6f5ea';c.lineWidth=4.8
    c.strokeRect(2,2,w-4,h-4);c.fillRect(0,h/2-2,w,4)
    c.beginPath();c.arc(w/2,h/2,183,0,PI*2);c.stroke()
    c.beginPath();c.arc(w/2,h/2,7.5,0,PI*2);c.fill()
    for(let i=0;i<2;i++){
      for(const d of [-1,1]){
        c.beginPath();c.arc(d<0?0:w,0,20,d<0?0:PI/2,d<0?PI/2:PI);c.stroke()
      }
      c.translate(w/2,0)
      c.strokeRect(-403,0,806,330);c.strokeRect(-183,0,366,110)
      c.beginPath();c.arc(0,220,5.2,0,PI*2);c.fill()
      c.beginPath();c.arc(0,220,183,.643,PI-.643);c.stroke()
      c.translate(w/2,h);c.rotate(PI)
    }
  })
  const grass=new T.MeshStandardMaterial({map:turf,roughness:.91})
  plane(x,.069,z,68,105,grass,[-PI/2,0,0])
  for(const d of [-1,1]){
    const Z=z+52.5*d,B=Z+2.226*d
    for(const side of [-1,1]){
      const X=x+side*3.66
      rod([X,.048,Z],[X,2.492,Z],.063,m.trim)
      for(let j=0;j<3;j++)rod([X,.05+.81*j,Z],[X,.45+.81*j,Z],.065,m.black)
      rod([X,2.492,Z],[X,.06,B],.043,m.trim)
      rod([X,.083,Z],[X,.083,B],.05,m.trim)
    }
    rod([x-3.66,2.492,Z],[x+3.66,2.492,Z],.063,m.trim)
    for(let j=-4;j<=4;j++)rod([x+.81*j-.2,2.492,Z],[x+.81*j+.2,2.492,Z],.065,m.black)
    for(let i=0;i<=49;i++)rod([x-3.65+i*.149,2.48,Z],[x-3.65+i*.149,.069,B],.0073,m.trim,.0073,4)
    for(let i=0;i<19;i++){
      const y=2.44-i*.132,line=Z+(2.49-y)*.914*d
      rod([x-3.65,y,line],[x+3.65,y,line],.0073,m.trim,.0073,4)
    }
    for(const s of [-1,1]){
      const X=x+34*s
      rod([X,0,Z],[X,1.67,Z],.02,m.trim)
      box(X+.165,1.504,Z,.344,.256,.02,0xeacf42)
    }
  }
}

function mural(b){
  const map=drawn(2048,384,(c,w,h)=>{
    c.fillStyle='#f6f1e7';c.fillRect(0,0,w,h)
    for(const [i,color] of ['#69add2','#2878b4','#8cc9cf'].entries()){
      c.fillStyle=color;c.beginPath();c.moveTo(770,95+68*i)
      c.bezierCurveTo(1040,265+48*i,1190,14+76*i,1490,140+67*i)
      c.quadraticCurveTo(1780,283+i*46,w,172+35*i)
      c.bezierCurveTo(1620,387,1390,57+i*66,1111,234+i*42)
      c.quadraticCurveTo(963,313+31*i,770,95+68*i);c.fill()
    }
    c.lineCap='round';c.lineJoin='round'
    for(const [x,y,s,color] of [[102,267,.67,'#5b94b9'],[209,252,.88,'#699e66'],[1739,213,1.48,'#bf4354'],[1916,241,.9,'#e79e42']]){
      c.save();c.translate(x,y);c.scale(s,s);c.fillStyle=c.strokeStyle=color
      c.beginPath();c.arc(31,-100,13,0,2*PI);c.fill()
      for(const [width,path] of [[27,[[19,-73],[-13,-19]]],[14,[[-54,-42],[-17,-76],[38,-42],[71,-76]]],[19,[[-94,-15],[-50,9],[-12,-21],[42,-10],[24,45]]]]){
        c.lineWidth=width;c.beginPath()
        for(const [u,v] of path)c.lineTo(u,v)
        c.stroke()
      }
      c.restore()
    }
    c.fillStyle='#155390';c.font='italic bold 87px "Microsoft YaHei", sans-serif'
    c.fillText('生命不息',317,158);c.fillText('运动不止',395,259)
    c.font='bold 26px "Microsoft YaHei", sans-serif'
    c.textAlign='center';c.textBaseline='middle'
    for(const [i,tone] of ['#ba4769','#dc7734','#358557','#2865aa'].entries()){
      const x=1050+130*i,y=[148,115,111,138][i]
      c.fillStyle=tone;c.beginPath();c.arc(x,y,53,0,2*PI);c.fill()
      c.fillStyle='#fff';c.fillText(['健康','激情','自律','自强'][i],x,y)
    }
  })
  b.plane(0,4.29,-3.296,17.12,3.21,new T.MeshStandardMaterial({map}))
}

function bleachers(b,env,finish){
  const {box,rod,group,m,sign}=b
  const west=field.x-51.877,east=field.x+51.8
  const palette=[0x99cee4,0xf1c36e,0xf197a6].map(color=>{
    const paint=finish.clone()
    paint.color.setHex(color)
    return paint
  })
  const yellow=palette[1]
  function cheek(x,z,width,length,back,front,material){
    const wall=box(x,0,z,width,back,length,material).geometry
    const p=wall.attributes.position
    for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)>0?(p.getZ(i)<0?back:front):0)
    wall.computeVertexNormals()
  }
  function tier(x,width,rows,index){
    const color=palette[index%3],front=rows*.329
    for(let k=0;k<rows;k++){
      const y=(k+1)*.316,z=front-(k+.5)*.658
      box(x,y/2,z,width,y,.658,color)
      box(x,y-.021,z+.328,width,.042,.021,color)
    }
    box(x,rows*.158+.376,-front-.117,width,rows*.316+.752,.226,yellow)
    box(x,rows*.316+.782,-front-.118,width,.061,.259,yellow)
  }
  group(west,0,field.z,PI/2,()=>{
    const wall=0xffde8b
    for(const d of [-1,1]){
      for(let j=0;j<6;j++)tier(d*(13.6+j*6.8),6.8,11,j)
      for(let k=0;k<15;k++){
        const h=(k+1)*.172,z=3.51-k*.296
        box(d*9.55,h/2,z,1.3,h,.296,wall)
        if(k%3===0)box(d*10.12,h+.455,z,.041,.911,.041,m.steel)
      }
      for(const y of [.57,.92])rod([d*10.12,y+.129,3.588],[d*10.12,y+2.609,-.68],.034,m.steel)
      box(d*9.55,1.29,-2.213,1.3,2.58,2.864,wall)
      const x=d*5.27
      for(const [a,c] of [[0,.927],[2.81,4.401],[6.139,6.626],[8.514,8.9]])
        box(d*(a+c)/2,1.219,3.576,c-a,2.438,.175,wall)
      box(x,2.336,3.589,1.756,.2,.195,wall)
      for(const t of [-1,1])box(x+t*.833,1.182,3.651,.087,2.144,.174,0x587080)
      box(x,2.246,3.656,1.731,.086,.172,0x587080)
      box(x+d*.807,1.182,2.921,.06,2.108,1.389,0x87b4cf)
      box(x+d*.728,1.091,2.423,.146,.295,.061,m.steel)
      sign(d>0?'器材室':'准备室',x-d*1.57,1.841,3.676,1.052,.354,'#fff','#276284')
      for(const u of [1.87,7.57]){
        box(d*u,.785,3.577,1.891,1.57,.167,wall)
        box(d*u,2.387,3.577,1.891,.112,.167,wall)
        for(const t of [-1,1]){
          box(d*u+t*.9,1.951,3.667,.102,.781,.105,m.trim)
          box(d*u,1.951+t*.367,3.667,1.856,.073,.105,m.trim)
        }
        b.plane(d*u,1.951,3.663,1.714,.687,new T.MeshStandardMaterial({color:0xadd6e3,transparent:true,opacity:.19,depthWrite:false,side:T.DoubleSide}))
        for(let i=-5;i<=5;i++)box(d*u+i*.148,1.95,3.788,.022,.711,.028,m.steel)
        for(const s of [-1,1]){
          const X=d*u+.05*s
          for(const a of [-1,1])rod([X,1.918+.109*s,3.81],[X+.131*a,1.918,3.81],.011,m.trim)
          for(const a of [-1,1])rod([X,1.918-.109*s,3.81],[X+.131*a,1.918,3.81],.011,m.trim)
        }
      }
    }
    box(0,.061,0,17.8,.138,7.3,m.tile)
    for(const u of [-8.822,0,8.822])box(u,1.26,0,.156,2.451,7.29,m.plaster)
    box(0,1.242,-3.568,17.8,2.476,.169,m.plaster)
    box(0,2.383,0,17.8,.117,7.281,m.plaster)
    box(0,2.461,0,17.868,.25,7.599,0xbf4940)
    box(0,2.58,0,17.891,.069,7.612,wall)
    box(0,4.322,-3.468,17.732,3.562,.31,m.plaster)
    mural(b)
    for(let k=0;k<3;k++){
      const y=2.618+k*.151,z=.92-k*1.293
      if(k)box(0,2.612+k*.076,z,17.29,k*.152,1.286,wall)
      for(let i=-9;i<=9;i++){
        const x=i*.796
        box(x,y+.232,z,.1,.464,.114,m.steel)
        box(x,y+.452,z,.569,.093,.483,0x265b7a)
        box(x,y+.68,z-.233,.569,.392,.091,0x265b7a).rotation.x=-.113
      }
    }
    box(0,3.012,3.193,4.71,.799,.914,m.plush,.023)
    for(const d of [-1,1])for(const z of [-3.3,1.863]){
      box(d*8.71,4.279,z,.299,3.426,.372,wall)
      rod([d*8.71,5.013,z],[d*7.685,5.973,z],.075,m.black)
    }
    box(0,6.119,0,23.214,.238,8.194,0x337eae)
    box(0,5.949,0,23.208,.109,8.19,0x74787e)
    for(let i=-4;i<=4;i++)box(i*2.605,5.846,0,.164,.318,8.204,m.black)
    for(let i=-4;i<=4;i++)box(0,5.856,i*.892,23.163,.108,.116,m.black)
    box(0,5.974,4.127,23.213,.759,.105,0xb41e29)
    for(let i=-3;i<=3;i++){
      rod([i*2.95,5.84,1.9],[i*2.95,5.54,1.9],.027,m.black)
      b.cylinder(i*2.95,5.5,1.9,.18,.115,m.light,.087,12)
    }
    for(let i=-31;i<=31;i++)box(i*.366,6.257,0,.045,.049,8.196,0x448ab7)
    for(let i=-1;i<=1;i++)calligraphy(b,'體育場'[i+1],i*6.97,7.431,2.966,2.053,2.324,true)
  })
  // Side stairs meet the rear aisle. The two rooms beneath the stand have separate collision lists.
  env.block(west-3.47,field.z,.39,20.47)
  env.block(west+3.536,field.z,.358,17.8)
  env.block(west-.378,field.z,3.272,15.037)
  env.block(west+3.193,field.z,.929,4.731)
  for(const d of [-1,1]){
    env.block(west,field.z+30.6*d,7.71,40.8)
    env.block(west+.907,field.z+8.901*d,5.623,.15)
  }
  group(east,0,field.z,-PI/2,()=>{
    for(const d of [-1,1]){
      for(let i=0;i<6;i++){
        const left=5.3+i*13+(i===0?.16:0),right=i===5?79.34:18.3+i*13
        const width=right-left,center=d*(left+right)/2
        tier(center,width,7,i)
        for(let j=-4;j<=4;j++)for(const h of [.51,2.23])
          b.cylinder(center+j*width/9,h,-2.537,.036,.047,m.granite,.036,8).rotation.x=PI/2
      }
      // The two yellow rakes enclose the painted tiers, with a stair just inside either end.
      for(const [end,stair] of [[5.38,7.55],[79.42,77.25]]){
        cheek(d*end,-.117,.16,4.84,2.958,.552,yellow)
        box(d*end,1.755,-.117,.186,.081,5.421,yellow).rotation.x=Math.atan(.497)
        env.block(east-2.464,field.z+stair*d,.347,1.43)
        for(let k=0;k<7;k++){
          const z=2.303-.658*k
          box(d*stair,.316*k+.082,z+.156,1.43,.164,.34,m.limestone)
          box(d*stair,.316*k+.16,z+.31,1.43,.025,.053,m.trim)
        }
      }
      env.block(east+.112,field.z+42.4*d,4.846,74.2)
    }
    // Flag plinth with stairs to the track and each side, leaving two through paths.
    box(0,.341,0,4.32,.682,2.448,m.sandstone)
    box(0,.701,0,4.399,.065,2.534,m.limestone)
    for(const d of [-1,1]){
      for(let i=0;i<6;i++)for(const y of [.179,.513])
        box((i-2.5)*.72,y,d*1.225,.711,.321,.021,m.limestone)
      for(let i=-1;i<=1;i++)for(const y of [.179,.513])
        box(2.16*d,y,i*.816,.021,.321,.807,m.limestone)
      box(d*1.651,.739,0,.494,.014,.398,m.granite)
    }
    for(const side of [-1,0,1])group(side*2.16,0,side?0:1.224,side*PI/2,()=>{
      for(let k=1;k<=4;k++)box(0,.073*k,1.26-.28*k,1.487,.146*k,.28,m.limestone)
      for(const d of [-1,1])cheek(.788*d,.56,.118,1.12,.762,.168,m.limestone)
    })
    b.cylinder(0,.769,0,.192,.075,m.steel)
    b.cylinder(0,7.763,0,.085,14,m.steel,.044)
    b.ball(0,14.83,0,.092,m.gold)
    rod([.106,1.424,0],[.063,14.7,0],.009,m.trim)
  })
  env.block(east,field.z,2.54,4.4)
  // Both flagpoles share one animated cloth and its wind direction.
  const flag=env.plazaFlag.clone()
  flag.scale.setScalar(.72)
  flag.position.set(east-1.67,13.46,field.z)
  b.root.add(flag)
  env.block(east-1.79,field.z,1.14,1.71)
  for(const d of [-1,1])env.block(east,field.z+d*2.72,1.71,1.14)
}

function roundHouse(b,env){
  const {m,box,group,put,plane}=b
  const [x,h,z]=rooms.roundHouse.site
  const paint=m.facade.clone(),glass=new T.MeshStandardMaterial({
    color:0x638aab,metalness:.26,roughness:.2,transparent:true,opacity:.46,depthWrite:false,side:T.DoubleSide
  })
  paint.color.setHex(0xe7cf8a)
  const surround=new T.Shape()
  surround.absarc(0,0,.515,0,2*PI,false)
  const aperture=new T.Path()
  aperture.moveTo(-.32,-.239);aperture.lineTo(-.32,.239)
  aperture.lineTo(.32,.239);aperture.lineTo(.32,-.239);aperture.closePath()
  surround.holes.push(aperture)
  group(x,0,z,0,()=>{
    box(0,h/2,0,14.12,h,6.4,m.tile)
    box(0,2.965,0,14.24,.173,6.54,m.limestone)
    box(-6.949,1.504,0,.222,2.794,6.18,paint)
    for(const side of [-1,1]){
      const windows=side<0?[-5.12,-2.56,0,2.56,5.12]:[2.56]
      const v=side*3.09,wall=side<0?paint:m.facade
      box(0,.705,v,14.12,1.41,.22,wall)
      box(0,2.39,v,14.12,1,.22,wall)
      let a=-7.06
      for(const u of windows){
        const edge=u-.32
        box((a+edge)/2,1.65,v,edge-a,.48,.22,wall)
        a=u+.32
        put(new T.ExtrudeGeometry(surround,{bevelEnabled:false,depth:.306,curveSegments:10}),0x223349,u,1.65,v-.153)
        put(new T.RingGeometry(.482,.585,20),0x52627a,u,1.65,v+side*.159,[0,side<0?PI:0,0])
        for(const dx of [-.16,.16])plane(u+dx,1.65,v,.286,.446,glass)
        for(const dx of [-.32,0,.32])box(u+dx,1.65,v,.034,.51,.329,m.steel)
        for(const dy of [-.24,.24])box(u,1.65+dy,v,.669,.034,.329,m.steel)
      }
      box((a+7.06)/2,1.65,v,7.06-a,.48,.22,wall)
      box(6.949,1.499,side*2.075,.222,2.808,2.03,paint)
      box(6.947,1.281,side*1.07,.286,2.352,.087,0x394c55)
    }
    box(6.949,2.679,0,.222,.465,2.12,paint)
    box(6.947,2.421,0,.286,.095,2.185,0x394c55)
    for(const [y,color] of [[2.608,0xdaaa48],[2.797,0xa5232a]])box(0,y,3.208,14.12,.192,.048,color)
    box(0,.248,3.774,13.79,.49,.716,0x415c27)
  })
  env.block(x,z,14.12,6.4)
  env.block(x,z+3.774,13.79,.716)
}

export function stadium(b,env){
  const {x,z,r,half,width,lanes}=field
  const {m,box,rod,cylinder}=b
  const red=surfacing(0xb5443c)
  const fieldTurf=surfacing(0x458055)
  fieldTurf.userData.tile=4.62
  box(x,-.011,z,96,.06,180,fieldTurf).castShadow=false
  // The stand passages meet the bars at the mesh gates. Leave the grated drain clear.
  box(-68.21,-.011,z,13.58,.06,159,fieldTurf).castShadow=false
  box(-71.85,-.011,-91.55,6.3,.06,9.9,fieldTurf).castShadow=false
  box(-65.06,-.011,-87.7,7.28,.06,17.6,fieldTurf).castShadow=false
  const apron=surfacing(0xb44c45)
  for(const d of [-1,1]){
    const curve=new T.CircleGeometry(r-.183,112,d<0?0:PI,PI)
    const {uv,position}=curve.attributes
    for(let i=0;i<uv.count;i++)uv.setXY(i,position.getX(i)/5,position.getY(i)/5)
    b.put(curve,apron,x,.043,z+d*half,[-PI/2,0,0],false)
  }
  oval(b,x,z,r,half,width,lanes,red)
  football(b)
  bleachers(b,env,fieldTurf)
  roundHouse(b,env)
  for(const dx of [-50.44,54.75])for(const dz of dx<0?[-64.31,64.31]:[-62.9,73.25]){
    const X=x+dx,Z=z+dz
    cylinder(X,10.542,Z,.248,21.084,m.steel,.123,12)
    env.block(X,Z,.501,.507)
    b.group(X,20.641,Z,Math.atan2(-dx,-dz),()=>{
      box(0,0,0,3.814,1.93,.249,m.granite)
      for(let i=0;i<5;i++)for(let j=0;j<3;j++)box((i-2)*.73,(j-1)*.619,.167,.61,.481,.134,m.light).rotation.x=.449
      rod([0,-1.737,0],[1.376,-.821,0],.061,m.steel)
    })
  }
}

function fenceTexture(){
  const map=drawn(128,128,(c,w,h)=>{
    c.lineWidth=2;c.strokeStyle='#26674e'
    for(let j=-4;j<=8;j++){
      c.beginPath();c.moveTo(j*32,0);c.lineTo(j*32+128,128)
      c.moveTo(j*32,0);c.lineTo(j*32-128,128);c.stroke()
    }
  })
  map.wrapS=map.wrapT=T.RepeatWrapping
  return new T.MeshStandardMaterial({map,side:T.DoubleSide,alphaTest:.35,roughness:.77})
}
export function netCloth(){
  const net=drawn(1024,128,(c,w,h)=>{
    c.strokeStyle='#202432';c.lineWidth=.58
    c.beginPath()
    for(let i=.5;i<w;i+=4){c.moveTo(i,0);c.lineTo(i,h)}
    for(let i=.5;i<h;i+=4){c.moveTo(0,i);c.lineTo(w,i)}
    c.stroke()
  })
  // Binary alpha testing makes distant threads merge into a solid panel.
  return new T.MeshStandardMaterial({map:net,transparent:true,opacity:.72,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
}

export function basket(b,x,z,yaw,board,color=0x2b6459,support='base'){
  const {m,box,rod,put}=b
  const indoor=support==='indoor',fixed=support==='post'
  b.group(x,-.054,z,yaw,()=>{
    if(fixed){
      box(0,.145,-.66,.47,.144,.49,0x304746)
      box(0,1.38,-.66,.217,2.38,.217,0x205f50)
      box(0,3.31,-.66,.198,1.49,.199,color)
      for(const s of [-1,1]){
        const a=[s*.069,4.003,-.66],c=[s*.069,3.037,-.66]
        const front=[s*.784,3.23,1.106],top=[s*.784,3.983,1.106]
        rod(a,top,.041,color)
        rod(c,front,.041,color)
        rod(a,front,.032,color)
        rod(c,top,.032,color)
        rod(front,top,.031,color)
      }
      rod([0,3.191,-.66],[0,3.56,1.117],.045,color)
    }else{
      box(0,.35,-1.44,.99,.636,2.11,color)
      box(0,1.938,-.961,.221,2.899,.212,color)
      rod([0,3.174,-.963],[0,3.621,1.128],indoor?.059:.104,indoor?m.steel:color)
      rod([0,2.438,-.963],[0,3.554,.441],.05,indoor?m.steel:color)
      box(0,1.204,-.897,.541,1.485,.457,color,.049)
    }
    if(indoor){
      const boot=box(0,1.08,-1.33,.97,1.02,2.01,color).geometry
      const p=boot.attributes.position
      for(let i=0;i<p.count;i++)if(p.getY(i)>0)p.setXYZ(i,p.getX(i)*.57,p.getY(i),p.getZ(i)*.24+.416)
      boot.computeVertexNormals()
      for(const side of [-1,1]){
        rod([side*.136,3.331,-.972],[side*.688,3.91,1.12],.036,m.steel)
        rod([side*.136,3.231,-.972],[side*.69,3.219,1.12],.036,m.steel)
        rod([side*.688,3.91,1.12],[0,3.219,1.12],.026,m.steel)
      }
    }
    box(0,3.536,1.161,1.801,1.046,.043,board)
    for(const d of [-1,1]){
      box(d*.882,3.536,1.167,.039,1.053,.084,fixed?color:m.trim)
      box(0,3.536+d*.501,1.167,1.779,.042,.084,fixed?color:m.trim)
    }
    box(0,3.088,1.284,.151,.045,.214,0xd05b31)
    for(const d of [-1,1]){
      box(d*.281,3.287,1.224,.044,.444,.025,m.trim)
      box(0,3.287+d*.2,1.224,.606,.044,.025,m.trim)
    }
    put(new T.TorusGeometry(.23,.017,6,32),0xd05b31,0,3.104,mainCourt.overhang,[PI/2,0,0])
    for(let j=0;j<12;j++)for(const d of [-1,1]){
      const a=j*PI/6,r=a+d*.57
      rod([.23*cos(a),3.111,mainCourt.overhang+.23*sin(a)],[.149*cos(r),2.77,mainCourt.overhang+.149*sin(r)],.0052,m.trim,.0052,4)
    }
  })
}

export function courts(b,env){
  const {box,cylinder,put,m,plane}=b
  const stripe=(x,z,w,d)=>box(x,.066,z,w,.012,d,m.trim).castShadow=false
  const green=surfacing(0x46837b),rubber=surfacing(0xb55e48)
  green.userData.tile=rubber.userData.tile=5.206
  const jinhePaint=rubber.clone()
  jinhePaint.color.setHex(0xa25750)
  const net=fenceTexture()
  const metal=0x195746
  function wirePanel(x,y,z,w,h){
    const {uv}=plane(x,y,z,w,h,net).geometry.attributes
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w*1.8,uv.getY(i)*h*1.8)
  }
  function fence(x,z,length,yaw=0,height=2.56){
    const steps=Math.max(1,Math.round(length/3))
    b.group(x,0,z,yaw,()=>{
      for(let i=0;i<=steps;i++)cylinder((i/steps-.5)*length,height/2,0,.052,height,metal,.052,8)
      for(const h of [.14,height-.06])box(0,h,0,length,.05,.047,metal)
      wirePanel(0,height/2+.04,0,length,height-.2)
    })
    env.block(x,z,yaw?.108:length,yaw?length:.108)
  }
  function gate(x,z,w,angle,color=metal){
    const h=angle?2.06:2.52
    b.group(x,0,z,angle,()=>{
      for(const d of [-1,1]){
        const hinge=d*w/2,len=w*.49
        cylinder(hinge,h*.51,0,.092,h*1.02,metal,.092,10)
        box(hinge,.058,0,.314,.116,.31,m.granite)
        const tilt=angle?1.536:.958
        b.group(hinge,0,0,-d*tilt,()=>{
          const u=-d*len
          for(const t of [0,u])box(t,h/2,0,.072,h-.12,.081,color)
          for(const y of [.096,h-.09])box(u/2,y,0,len,.076,.076,color)
          wirePanel(u/2,h/2,0,len-.061,h-.21)
          for(const y of [.39,h-.43])cylinder(0,y,0,.105,.15,m.steel,.105,8)
          for(const y of [.82,1.15])box(u,y,.067,.077,.042,.166,m.steel)
          box(u,.985,.146,.051,.366,.053,m.steel)
          for(let i=0;i<=9;i++){
            const a=u*i/9,v=Math.cos(tilt)*a+hinge,t=Math.sin(tilt)*a*d
            env.block(x+v*Math.cos(angle)+t*Math.sin(angle),z+t*Math.cos(angle)-v*Math.sin(angle),.17,.17)
          }
        })
      }
    })
  }
  function basketball(cx,cz,across=false,postColor){
    b.group(cx,0,cz,across?PI/2:0,()=>{
      if(!across)box(0,.018,0,17.988,.062,33.972,green).castShadow=false
      for(const d of [-1,1]){
        stripe(d*7.5,0,.078,28)
        stripe(0,d*14,15,.076)
        box(0,.049,d*11.1,4.909,.015,5.797,across?jinhePaint:rubber)
        stripe(0,d*8.2,4.899,.075)
        for(const e of [-1,1])stripe(e*2.45,d*11.1,.075,5.8)
        basket(b,0,d*14,d>0?PI:0,courtGlass,postColor,across?'post':'base')
        if(across)env.block(cx+d*14.66,cz,.49,.47)
        else env.block(cx,cz+d*15.39,1.1,2.192)
        put(new T.RingGeometry(6.696,6.781,64,1,d>0?0:PI,PI),m.trim,0,.063,d*12.375,[-PI/2,0,0],false)
        put(new T.RingGeometry(1.77,1.847,48),m.trim,0,.065,d*8.2,[-PI/2,0,0],false)
      }
      stripe(0,0,15,.079)
      if(across)put(new T.CircleGeometry(1.79,48),jinhePaint,0,.053,0,[-PI/2,0,0],false)
      put(new T.RingGeometry(1.77,1.847,48),m.trim,0,.065,0,[-PI/2,0,0],false)
    })
  }
  const courtGlass=new T.MeshStandardMaterial({color:0xb1d9dd,transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide})
  for(const z of [-91,-125,-159])for(const x of [-52,-34,-16])basketball(x,z)
  for(const z of [129,147,165])basketball(-152.88,z,true)
  for(const z of [114.7,132.7])basketball(-106.04,z,true,0x2c558b)
  // Jinhe view 117 shows one rectangle with a net, not enough markings to identify the sport.
  const postX=-106.04,postZ=149.66
  for(const d of [-1,1]){
    stripe(postX,postZ+d*4.51,18.07,.069)
    stripe(postX+9*d,postZ,.069,9.08)
    cylinder(postX,1.18,postZ+5.03*d,.052,2.32,0x244e47,.047,10)
    box(postX,.105,postZ+5.03*d,.206,.16,.194,metal)
  }
  stripe(postX,postZ,.058,9.08)
  plane(postX,1.81,postZ,10.067,.972,netCloth(),[0,PI/2,0])
  box(postX,2.293,postZ,.048,.059,10.09,m.trim)
  box(postX,1.329,postZ,.02,.021,10.07,metal)
  env.block(postX,postZ,.21,10.28)
  // Registration diagram: tennis and horizontal bars between the track and the eastern courts.
  const cx=-52,cz=-224
  box(cx,.018,cz,18.021,.062,43.928,green)
  box(cx,.046,cz,10.97,.016,23.77,0x477993)
  for(const d of [-1,1]){
    for(const gap of [4.115,5.485])stripe(cx+d*gap,cz,.063,23.77)
    stripe(cx,cz+d*11.885,10.98,.063)
    stripe(cx,cz+d*6.4,8.23,.063)
    cylinder(cx+d*6.402,.554,cz,.057,1.108,0x285855,.057,12)
    box(cx+d*3.201,1.02,cz,6.41,.062,.05,m.trim).rotation.z=d*.026
  }
  stripe(cx,cz,.061,12.8)
  const mesh=plane(cx,.536,cz,12.801,.977,net)
  const pos=mesh.geometry.attributes.position,uv=mesh.geometry.attributes.uv
  for(let i=0;i<uv.count;i++){
    uv.setXY(i,uv.getX(i)*24,uv.getY(i)*1.84)
    if(pos.getY(i)>0)pos.setY(i,.533)
  }
  env.block(cx,cz,12.912,.122)
  box(-52,.018,-189,17.981,.062,24.89,green).castShadow=false
  for(const z of [-193,-184])for(const s of [-1,1])stripe(-52,z+3.06*s,13.4,.07)
  for(const z of [-193,-184])for(const s of [-1,1])stripe(-52+6.7*s,z,.074,6.12)
  for(let i=0;i<10;i++){
    const z=-100-i*5.5,h=2.31-i%3*.112
    for(const x of [-67.18,-64.82,-62.46]){
      cylinder(x,h/2,z,.061,h,metal,.061,10)
      cylinder(x,.064,z,.109,.128,metal,.109,10)
      cylinder(x,h-.121,z,.082,.166,metal,.082,10)
      b.ball(x,h,z,.066,m.trim,8)
    }
    b.rod([-67.18,h-.111,z],[-62.46,h-.111,z],.032,m.steel)
    env.block(-64.82,z,4.87,.143)
  }
  box(-61.52,.026,-126,.214,.049,99.36,m.granite)
  for(let i=0;i<420;i++)box(-61.52,.054,-76.46-i*.236,.209,.008,.039,m.black)
  for(const [row,Z] of [-189,-213,-235].entries()){
    const n=row===0?3:4,span=36/n
    for(let i=0;i<n;i++){
      const x=-43+(i+.5)*span,width=row===0?9:6.1,length=row===0?18:13.4,h=row===0?2.35:1.53
      box(x,.017,Z,span-.055,.064,21.947,green)
      for(const d of [-1,1]){
        stripe(x+d*width*.5,Z,.067,length)
        stripe(x,Z+d*length/2,width,.061)
        stripe(x,Z+d*(row===0?3:1.98),width,.061)
        cylinder(x+d*(width/2+.35),h/2,Z,.052,h,0x215949,.052,8)
      }
      box(x,h,Z,width+.7,.066,.03,m.trim)
      const {uv}=plane(x,h-.349,Z,width+.7,.698,net).geometry.attributes
      for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*width*2,uv.getY(i)*1.37)
      env.block(x,Z,width+.701,.07)
    }
  }
  for(const z of [-115,-205])fence(-6.889,z,78.1,PI/2)
  fence(-61.39,-212,68,PI/2)
  for(const z of [-74,-176.55,-200,-246])for(const x of [-48.433,-19.52])fence(x,z,25.13,0,z===-74?2.55:1.64)
  fence(-42.67,-221.8,39.35,PI/2,1.64)
  // The track and court have separate gates. The leaves are fixed open with their own angled collision.
  fence(-62.4,-78.9,2.6)
  fence(-61.39,-76.45,4.9,PI/2)
  gate(-66,-78.9,4.6,0)
  fence(-68.7,-87.7,17.6,PI/2)
  for(const d of [-1,1]){
    const z=field.z+d*4.17
    gate(-68.7,z,2.42,-PI/2,0x863e26)
    b.group(-68.7,0,z,-PI/2,()=>{
      for(const u of [-1.21,1.21])cylinder(u,2.275,0,.04,.47,metal,.04,8)
      for(const y of [2.09,2.492])box(0,y,0,2.42,.06,.061,m.steel)
      wirePanel(0,2.291,0,2.35,.35)
    })
  }
  fence(-68.7,field.z,5.92,PI/2,2.48)
  for(const [a,bx] of [[-177.24,-82.12],[-73.88,-68.7]])fence((a+bx)/2,-86.6,bx-a,0,2.31)
  gate(-78,-86.6,8.24,0)
  for(const x of [-82.46,-73.54,-68.69]){
    const z=x===-68.69?-78.9:-86.6
    box(x,1.366,z,.62,2.732,.62,m.masonry)
    box(x,.308,z,.722,.616,.718,m.granite)
    box(x,2.732,z,.816,.166,.81,m.granite)
    env.block(x,z,.727,.725)
  }
}

export function west(b,env){
  const {box}=b
  const green=surfacing(0x598070)
  green.userData.tile=5.206
  box(-134.88,-.011,147,90.79,.061,96,green)
  const apron=surfacing(0xb8b4a5)
  apron.userData.tile=1.72
  box(-108.8,.021,165.1,38.1,.026,16.75,apron).castShadow=false
  const road=b.m.asphalt.clone()
  road.color.setHex(0x65676d)
  box(-133.64,-.021,97.41,88.31,.082,3.18,road).castShadow=false
  // The eastern straight of the oval lines up with the school's flag and front door.
  const track=surfacing(0xaa514c)
  track.userData.tile=5
  oval(b,-152.88,147,20.88-3*1.155,21.8,1.155,6,track.clone(),false)
  box(-132,.025,112.1,7.62,.048,26.2,track).castShadow=false
  for(let j=-3;j<=3;j++)box(-132+j*1.155,.063,113.84,.063,.009,22.72,b.m.trim).castShadow=false
  for(const v of [102.48,127.61,151.9])box(-132,.072,v,6.97,.008,.081,b.m.trim).castShadow=false
  for(let j=-5;j<=5;j++)box(-132+j*5.962,.027,97.41,1.75,.009,.077,b.m.trim).castShadow=false
}
