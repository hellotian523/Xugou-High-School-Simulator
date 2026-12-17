import * as T from 'three'

// One depth-aware finishing pass. Keep MSAA and reconstruct view positions
// from the resolved depth texture so the entire campus is rendered only once.
export function optics(renderer,camera,compact){
  const gl=renderer.getContext()
  if(compact||!gl.getExtension('EXT_color_buffer_float'))return null
  const supported=gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES)
  if(!supported?.length||supported[0]<2)return null
  const size=new T.Vector2()
  const target=new T.WebGLRenderTarget(1,1,{
    type:T.HalfFloatType,samples:Math.min(4,supported[0]),
    depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),
    depthBuffer:true,stencilBuffer:false
  })
  const quad=new T.Scene()
  const passCamera=new T.OrthographicCamera(-1,1,1,-1,0,1)
  const shader=new T.ShaderMaterial({
    depthTest:false,depthWrite:false,
    uniforms:{
      source:{value:target.texture},depths:{value:target.depthTexture},
      inv:{value:camera.projectionMatrixInverse},world:{value:camera.matrixWorld},
      clip:{value:camera.projectionMatrix},overhead:{value:false},afterHours:{value:false}
    },
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`
      varying vec2 vUv;
      uniform sampler2D source;
      uniform highp sampler2D depths;
      uniform mat4 inv,world,clip;
      uniform bool overhead,afterHours;
      vec3 point(vec2 uv) {
        float z=texture2D(depths,uv).r;
        vec4 p=inv*vec4(2.*uv-1.,2.*z-1.,1.);
        return p.xyz/p.w;
      }
      float noise(vec2 pix) {
        return fract(52.982*fract(dot(pix,vec2(.06711056,.00583715))));
      }
      float ambient(vec3 p,vec3 n,float seed) {
        float radius=clamp(-p.z*.039,.54,overhead?11.:2.37);
        vec2 screen=vec2(clip[0][0],clip[1][1])*.5*min(.057,radius/(-p.z));
        vec2 dir=vec2(cos(seed*6.283),sin(seed*6.283));
        float sum=0.;
        for(int i=0;i<14;i++){
          float scale=(float(i)+.9)/14.;
          vec2 coord=vUv+screen*dir*scale;
          vec3 delta=point(coord)-p;
          float r=length(delta);
          float shadow=max(0.,dot(n,delta)/max(.0001,r)-.074);
          sum+=shadow*(1.-smoothstep(.015,radius,r));
          dir=mat2(-.7374,.67549,-.67549,-.7374)*dir;
        }
        return 1.-min(.51,sum*.162);
      }
      void main(){
        vec3 color=texture2D(source,vUv).rgb;
        float seed=noise(gl_FragCoord.xy);
        vec3 p=point(vUv);
        vec3 n=normalize(cross(dFdx(p),dFdy(p)));
        if(texture2D(depths,vUv).r<.9999999&&dot(n,n)>.2){
          float shade=ambient(p,n,seed);
          color*=vec3(shade,shade*.96+.04,shade*.91+.09);
          if(overhead){
            vec3 q=(world*vec4(p,1.)).xyz;
            vec2 off=abs(q.xz-vec2(15.5,-36.5))-vec2(200.5,237.5);
            float beyond=smoothstep(-1.,65.,max(off.x,off.y));
            float luma=dot(color,vec3(.2126,.7152,.0722));
            vec3 grey=vec3(luma)*vec3(.94,1.02,1.09);
            color=mix(color,grey,beyond*.77);
            color=mix(color,afterHours?vec3(.032,.049,.077):vec3(.74,.82,.91),beyond*.244);
          }
        }
        vec2 radius=vUv-.5;
        color*=1.-.133*smoothstep(.06,.51,dot(radius,radius));
        gl_FragColor=vec4(color,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        gl_FragColor.rgb+=vec3((seed-.5)*.009);
      }`
  })
  quad.add(new T.Mesh(new T.PlaneGeometry(2,2),shader))
  function begin(){
    renderer.getDrawingBufferSize(size)
    if(target.width!==size.x||target.height!==size.y)target.setSize(size.x,size.y)
    renderer.setRenderTarget(target)
  }
  async function prepare(scene){
    begin()
    const warm=renderer.compileAsync(scene,camera)
    renderer.setRenderTarget(null)
    await Promise.all([warm,renderer.compileAsync(quad,passCamera)])
  }
  function draw(scene,flying,phase){
    shader.uniforms.overhead.value=flying
    shader.uniforms.afterHours.value=phase>=3
    begin()
    renderer.render(scene,camera)
    renderer.setRenderTarget(null)
    renderer.render(quad,passCamera)
  }
  return {prepare,draw}
}
