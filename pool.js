import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {drawn} from './model.js'

const {PI}=Math,blue=0x16619e,navy=0x15385a,orange=0xf15b2a

function tiles(tone,n,width){
  const map=drawn(512,512,(c,w,h)=>{
    c.fillStyle=tone;c.fillRect(0,0,w,h)
    for(let i=0;i<n;i++){
      const u=w*i/n
      c.fillStyle='#2b658661';c.fillRect(u,0,2,h);c.fillRect(0,u,w,2)
      c.fillStyle='#efffff91';c.fillRect(u+2,0,1,h);c.fillRect(0,u+2,w,1)
    }
  })
  map.wrapS=map.wrapT=T.RepeatWrapping
  const mat=new T.MeshStandardMaterial({map,roughness:.321,bumpMap:map,bumpScale:.004})
  mat.userData.tile=width
  return mat
}

function surface(compact){
  // Sample the actual roof and flag reflections. Ripples vary in metres, independently of the camera.
  const shader={
    name:'Pool water',
    uniforms:{...Reflector.ReflectorShader.uniforms,time:{value:0}},
    vertexShader:`
      uniform mat4 textureMatrix;
      varying vec4 reflection;
      varying vec3 world;
      void main(){
        reflection=textureMatrix*vec4(position,1.);
        world=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
    fragmentShader:`
      uniform sampler2D tDiffuse;
      uniform float time;
      varying vec4 reflection;
      varying vec3 world;
      void main(){
        vec2 p=world.xz;
        vec3 view=normalize(cameraPosition-world);
        vec2 ripple=vec2(sin(dot(p,vec2(6.1,5.4))+time),cos(dot(p,vec2(3.4,-5.7))-time*.9));
        ripple+=.55*vec2(cos(p.y*19.+p.x*4.6-time*1.6),sin(p.x*13.+p.y*12.+time*1.36));
        ripple+=.31*sin(p.xy*33.+p.yx*14.+ripple+time*1.55);
        vec3 n=normalize(vec3(ripple.x*.048,1.,ripple.y*.05));
        float f=pow(1.-max(0.,dot(n,view)),3.);
        vec2 uv=reflection.xy/reflection.w+ripple*vec2(.005,.012);
        vec3 roof=texture2D(tDiffuse,uv).rgb;
        vec3 water=mix(vec3(.012,.337,.46),roof*vec3(.71,.97,1.03),.21+.55*f);
        float glint=pow(max(0.,dot(n,normalize(view+vec3(.2,.89,.4)))),78.);
        water+=vec3(.22,.39,.4)*glint;
        gl_FragColor=vec4(water,.39+.45*f);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }
  const water=new Reflector(new T.PlaneGeometry(50,21),{
    shader,textureWidth:compact?448:1024,textureHeight:compact?256:576,clipBias:.0008,multisample:0
  })
  if(compact)water.getRenderTarget().texture.type=T.UnsignedByteType
  water.material.transparent=true
  water.material.depthWrite=false
  water.renderOrder=1
  water.position.set(-6,-.091,0)
  water.rotation.x=-PI/2
  return water
}

function laneRopes(b){
  const {m,put,rod}=b
  const white=0xf9faf1
  for(let j=-4;j<=4;j++){
    const z=j*2.5
    rod([-31,-.097,z],[19,-.097,z],.018,m.steel,.018,6)
    for(let i=0;i<10;i++){
      const shade=!i||i===9?0xde3831:i%2?white:Math.abs(j)<2?0xffc126:0x197bc5
      const points=[]
      for(let k=0;k<25;k++){
        const u=k*.2-2.5
        points.push(new T.Vector2(.033,u),new T.Vector2(.064,u+.027),
          new T.Vector2(.064,u+.172),new T.Vector2(.033,u+.192))
      }
      put(new T.LatheGeometry(points,8),shade,-28.5+i*5,-.09,z,[0,0,-PI/2])
    }
  }
}

function fittings(b,block){
  const {m,put,rod,group,box,cylinder,shade,sign}=b
  for(const x of [-26,14]){
    rod([x,2.433,-11.09],[x,2.433,11.09],.008,m.steel)
    for(const z of [-11.09,11.09]){
      cylinder(x,1.243,z,.037,2.486,m.steel)
      cylinder(x,.072,z,.114,.144,blue)
      block(x,z,.18,.18)
    }
    for(let j=-23;j<=23;j++){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute([0,0,-.21,0,0,.21,.041,-.387,.031],3))
      g.computeVertexNormals()
      const flag=b.mat(j%2?0xf6f0e3:0x3179b6)
      flag.side=T.DoubleSide
      // Provide the same attributes as every other static mesh.
      g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,.5,1],2))
      put(g,flag,x,2.423,j*.451)
    }
  }
  for(const x of [-21,9])for(const d of [-1,1]){
    const z=10.5*d
    for(const a of [-1,1]){
      const u=x+a*.323
      rod([u,-1.398,z-d*.232],[u,.567,z-d*.232],.022,m.steel)
      put(new T.TorusGeometry(.443,.024,8,22,PI),m.steel,u,.562,z+d*.21,[0,PI/2,0])
      rod([u,.567,z+d*.653],[u,.013,z+d*.653],.024,m.steel)
      cylinder(u,.051,z+d*.653,.072,.092,m.steel)
    }
    for(let i=0;i<4;i++)box(x,-.31-.29*i,z-.239*d,.672,.042,.123,m.steel)
    block(x,z+d*.363,.827,.821)
  }
  for(let j=0;j<8;j++){
    const z=8.75-j*2.5
    box(19.392,.054,z,.758,.108,.828,m.steel)
    box(19.408,.347,z,.516,.546,.553,blue,.037)
    box(19.411,.639,z,.776,.089,.656,m.trim,.018)
    box(19.411,.692,z,.761,.025,.642,blue)
    box(19.649,.754,z,.187,.053,.596,navy).rotation.z=.403
    for(const d of [-1,1])sign(String(j+1),19.408,.363,z+d*.281,.301,.38,'#fff').rotation.y=d>0?0:PI
    sign(String(j+1),19.672,.363,z,.299,.361,'#fff').rotation.y=PI/2
    shade(19.457,z,1.861,1.497)
    block(19.4,z,.829,.83)
  }
  for(const x of [-6,6]){
    group(x,0,-12.34,0,()=>{
      for(const s of [-1,1]){
        for(const d of [-1,1])rod([d*.522,0,s*.57],[d*.334,1.53,s*.284],.029,m.steel)
        rod([s*.353,1.481,-.291],[s*.353,1.994,-.33],.029,m.steel)
        rod([s*.353,1.82,-.318],[s*.353,1.82,.326],.022,m.steel)
        rod([s*.353,1.828,.317],[s*.353,1.495,.291],.022,m.steel)
      }
      for(let j=0;j<5;j++)box(0,.25+j*.275,.527-.052*j,.861,.041,.135,m.steel)
      box(0,1.523,0,.731,.069,.688,orange,.031)
      box(0,1.834,-.309,.689,.474,.061,orange,.026)
      put(new T.TorusGeometry(.37,.083,10,36),orange,.526,.832,0,[0,PI/2,0])
      for(let i=0;i<4;i++)put(new T.TorusGeometry(.37,.085,10,8,.431),m.trim,.526,.832,0,[0,PI/2,i*PI/2-.216])
      shade(0,0,2.161,2.02)
    })
    block(x,-12.34,1.208,1.286)
  }
}

export function swimmingPool(b,block,compact){
  const {box,shade,sign,m}=b
  const deck=tiles('#cfdbda',8,2.72),bottom=tiles('#83d2e7',14,2.45)
  block(-6,0,50.39,21.394)
  box(-6,-1.73,0,50,.12,21,bottom)
  for(const d of [-1,1]){
    box(-6,-.865,10.588*d,50.17,1.73,.176,bottom)
    box(-6,-.082,d*15.112,50,.164,9.224,deck)
    const x=-6+d*25.114
    box(x,-.865,0,.228,1.73,21.184,bottom)
    box(d<0?-34.192:23,-.082,0,d<0?6.384:8,.164,39.448,deck)
    box(-6,.012,d*10.689,50.283,.037,.36,m.trim)
    box(x,.01,0,.229,.041,21.111,m.trim)
    for(let i=0;i<3;i++){
      box(-6,.009,d*(10.914+i*.054),50.163,.023,.021,0x8b9fa6)
      box(x+d*(.193+i*.051),.008,0,.021,.021,21.195,0x8b9fa6)
    }
    box(-6,.011,d*11.312,50.091,.014,.182,blue)
  }
  for(let j=0;j<8;j++){
    const z=-8.75+j*2.5
    box(-6,-1.663,z,46,.016,.241,navy)
    for(const d of [-1,1]){
      box(-6+23*d,-1.663,z,.243,.016,1.428,navy)
      box(-6+24.99*d,-.83,z,.024,1.65,.24,navy)
      box(-6+24.99*d,-.436,z,.024,.249,1.053,navy)
    }
  }
  laneRopes(b)
  fittings(b,block)
  for(const d of [-1,1]){
    const z=10.962*d
    for(let i=0;i<16;i++){
      const u=z+(i-7.5)*.534
      box(26.662,1.01,u,.536,2.02,.521,m.trim)
      for(let j=0;j<2;j++){
        const y=.543+.961*j
        box(26.386,y,u,.026,.928,.487,i%2?0x70b3c4:0x5798b4)
        box(26.341,y,u+.157,.079,.174,.039,m.steel)
        for(let k=0;k<3;k++)box(26.366,y+.275+.047*k,u,.018,.018,.27,navy)
      }
    }
    block(26.612,z,.711,8.581)
    shade(26.284,z,2.146,11.25)
    sign('更 衣 柜',27.064,2.476,z,2.422,.415,'#155a73').rotation.y=-PI/2
  }
  b.bake()
  const water=surface(compact)
  b.root.add(water)
  return {animate:time=>{water.material.uniforms.time.value=time}}
}
