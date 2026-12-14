/* Real-time finishing for the theatre. The photograph, its depth and a
 * quarter-resolution highlight layer all belong to the same film frame. */
(() => {
  'use strict';
  const T=THREE;
  const vertexShader=`
    varying vec2 tex;
    void main(){tex=uv;gl_Position=vec4(position.xy,0.,1.);}
  `;
  const highlights=`
    varying vec2 tex;
    uniform vec2 stepUV;
    uniform sampler2D image;
    vec3 bright(vec2 d){
      vec3 c=texture2D(image,tex+stepUV*d).rgb;
      return c*smoothstep(.48,.92,max(c.r,max(c.g,c.b)));
    }
    void main(){
      vec3 sum=bright(vec2(0.));
      for(int i=1;i<=3;i++){
        vec2 d=vec2(float(i)*3.7,0.);
        sum+=bright(d)+bright(-d)+bright(d.yx)+bright(-d.yx);
      }
      gl_FragColor=vec4(sum/13.,1.);
    }
  `;
  const finish=`
    varying vec2 tex;
    uniform sampler2D image,depthMap,light;
    uniform vec2 planes,stepUV;
    uniform float span;
    float rangeAt(vec2 uv){
      float d=texture2D(depthMap,uv).r;
      return planes.x*planes.y/mix(planes.y,planes.x,d);
    }
    // Opposite samples cancel the slope of a flat surface. Ignore silhouettes
    // and large gaps so that distant hills don't cast halos around actors.
    float side(vec2 uv,float z,float scale){
      float delta=(z-rangeAt(uv))/z;
      return clamp(delta/scale,-1.,1.)*(1.-smoothstep(.035,.092,abs(delta)));
    }
    float pairAt(vec2 axis,float z){
      vec2 d=stepUV*axis;
      float scale=max(.001,span*length(axis));
      return max(0.,side(tex+d,z,scale)+side(tex-d,z,scale)-.11);
    }
    void main(){
      vec3 src=texture2D(image,tex).rgb;
      float z=rangeAt(tex);
      float ao=0.;
      if(z<105.){
        ao=pairAt(vec2(2.,1.),z)+pairAt(vec2(-1.,3.),z)
          +pairAt(vec2(5.,-3.),z)+pairAt(vec2(3.,7.),z)
          +pairAt(vec2(11.,2.),z)+pairAt(vec2(-5.,12.),z);
      }
      src*=1.-min(.38,.092*ao)*(1.-smoothstep(65.,105.,z));
      vec2 d=stepUV*vec2(5.,5.);
      vec3 glow=texture2D(light,tex).rgb*.36;
      glow+=.16*(texture2D(light,tex+d).rgb+texture2D(light,tex-d).rgb+
        texture2D(light,tex+vec2(d.x,-d.y)).rgb+texture2D(light,tex+vec2(-d.x,d.y)).rgb);
      vec3 c=src+.135*glow*(1.-src);
      c*=.965+.103*smoothstep(.035,.7,c);
      c+=vec3(.0006,.0012,.002)*(1.-smoothstep(.0,.21,c));
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }
  `;
  window.createFilmFinish=renderer=>{
    if (!renderer.capabilities.isWebGL2 || renderer.capabilities.maxSamples<4)return null;
    const target=new T.WebGLRenderTarget(1,1,{
      samples:4,colorSpace:T.SRGBColorSpace,depthTexture:new T.DepthTexture(1,1)
    });
    const light=new T.WebGLRenderTarget(1,1,{depthBuffer:false});
    const plane=new T.PlaneGeometry(2,2),camera=new T.OrthographicCamera(-1,1,1,-1,0,1);
    const size=new T.Vector2(),stepUV=new T.Vector2(),planes=new T.Vector2();
    const uniforms={image:{value:target.texture},depthMap:{value:target.depthTexture},
      light:{value:light.texture},stepUV:{value:stepUV},planes:{value:planes},span:{value:0}};
    function pass(fragmentShader){
      const quad=new T.Mesh(plane,new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,depthTest:false,depthWrite:false}));
      quad.frustumCulled=false;
      return quad;
    }
    const extract=pass(highlights),resolve=pass(finish);
    let ready=false;
    function dispose(){
      target.dispose();light.dispose();plane.dispose();
      extract.material.dispose();resolve.material.dispose();
      ready=false;
    }
    return {dispose,render(scene,eye){
      renderer.getDrawingBufferSize(size);
      if(target.width!==size.x || target.height!==size.y){
        target.setSize(size.x,size.y);
        light.setSize(Math.ceil(size.x/4),Math.ceil(size.y/4));
        stepUV.set(1/size.x,1/size.y);
        ready=false;
      }
      planes.set(eye.near,eye.far);
      uniforms.span.value=1.9*Math.tan(eye.fov*Math.PI/360)/size.y;
      renderer.setRenderTarget(target);
      if(!ready){
        const gl=renderer.getContext();
        if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){
          renderer.setRenderTarget(null);
          dispose();
          return false;
        }
        ready=true;
      }
      renderer.render(scene,eye);
      renderer.setRenderTarget(light);
      renderer.render(extract,camera);
      renderer.setRenderTarget(null);
      renderer.render(resolve,camera);
      return true;
    }};
  };
})();
