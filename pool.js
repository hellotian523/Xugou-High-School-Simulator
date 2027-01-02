import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {drawn} from './model.js'

const {PI}=Math

function deckMaterial(){
  const map=drawn(512,512,(c,w,h)=>{
    c.fillStyle='#cfdbda';c.fillRect(0,0,w,h)
    for(let i=0;i<8;i++){
      const u=w*i/8
      c.fillStyle='#2b658661';c.fillRect(u,0,2,h);c.fillRect(0,u,w,2)
      c.fillStyle='#efffff91';c.fillRect(u+2,0,1,h);c.fillRect(0,u+2,w,1)
    }
  })
  map.wrapS=map.wrapT=T.RepeatWrapping
  const mat=new T.MeshStandardMaterial({map,roughness:.321,bumpMap:map,bumpScale:.004})
  mat.userData.tile=2.72
  return mat
}

function surface(compact){
  const shader={
    name:'Pool water placeholder',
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

export function swimmingPool(b,block,compact){
  const {box,m}=b,deck=deckMaterial(),basin=new T.MeshStandardMaterial({color:0x357f99,roughness:.72})
  block(-6,0,50.39,21.394)
  // This shape only fills the existing shell. Pool dimensions and fittings remain unverified.
  box(-6,-1.73,0,50,.12,21,basin)
  for(const d of [-1,1]){
    box(-6,-.865,10.588*d,50.17,1.73,.176,basin)
    box(-6,-.082,d*15.112,50,.164,9.224,deck)
    const x=-6+d*25.114
    box(x,-.865,0,.228,1.73,21.184,basin)
    box(d<0?-34.192:23,-.082,0,d<0?6.384:8,.164,39.448,deck)
  }
  b.bake()
  const water=surface(compact)
  b.root.add(water)
  return {animate:time=>{water.material.uniforms.time.value=time}}
}
