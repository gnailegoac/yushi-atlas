(() => {
  'use strict';
  const RAD = Math.PI / 180, DEG = 180 / Math.PI;
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const wrap = lon => ((lon + 540) % 360) - 180;
  const font = '"Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif';
  const noop = () => {};
  function geographic(lon, lat) {
    const p = lat * RAD, l = lon * RAD;
    return [Math.cos(p)*Math.cos(l), Math.sin(p), Math.cos(p)*Math.sin(l)];
  }
  function camera(lon, lat) {
    const l = lon*RAD, p = lat*RAD, sl=Math.sin(l), cl=Math.cos(l), sp=Math.sin(p), cp=Math.cos(p);
    return {e:[-sl,0,cl], n:[-sp*cl,cp,-sp*sl], f:[cp*cl,sp,cp*sl]};
  }
  const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const polyGeometry = r => r.geometry || {type:'Polygon',coordinates:[r.ring || []]};
  function rgb(hex,alpha) {
    const c = /^#[a-f\d]{6}$/i.test(hex)?hex:'#dbc49e';
    return 'rgba('+parseInt(c.slice(1,3),16)+','+parseInt(c.slice(3,5),16)+','+parseInt(c.slice(5,7),16)+','+alpha+')';
  }

  const vs = 'attribute vec2 pos;void main(){gl_Position=vec4(pos,0.,1.);}';
  // Write premultiplied colors so the page background shows through the WebGL canvas.
  const fs = [
    'precision highp float;',
    'uniform sampler2D world,detail,reliefMap; uniform vec4 reliefExtent; uniform float hasRelief; uniform vec2 centerPx; uniform vec3 E,N,F;',
    'uniform float radius,hasDetail,detailMercator,zoom,pixelRatio; uniform vec4 detailExtent;',
    'const float PI = 3.14159265359;',
    'vec4 premultiply(vec3 rgb,float alpha){return vec4(rgb*alpha,alpha);}',
    'float merc(float lat){return log(tan(0.7853981634+lat*0.00872664626));}',
    'void main(){',
    ' vec2 p=(gl_FragCoord.xy-centerPx)/radius;',
    ' float d=length(p); float dx=(d-1.)*radius;',
    ' if(dx>=36.*pixelRatio){gl_FragColor=vec4(0.);return;}',
    ' if(d>=1.){float t=dx/pixelRatio;float a=.34*exp(-t/2.6)+.1*exp(-t/9.);gl_FragColor=premultiply(vec3(.31,.69,1.),a);return;}',
    ' float z=sqrt(max(0.,1.-d*d));vec3 normal=vec3(p,z);',
    // asin(y) loses latitude precision as y approaches ±1. At high zoom that
    // produces concentric bands around a pole, even with highp floats.
    ' vec3 geo=E*p.x+N*p.y+F*z;float horizontal=length(geo.xz);',
    ' vec2 ll=vec2(horizontal>1.e-10?atan(geo.z,geo.x):0.,atan(geo.y,max(horizontal,1.e-10)))*(180./PI);',
    ' vec2 uv=vec2(ll.x/360.+.5,.5-ll.y/180.);',
    ' vec3 base=texture2D(world,uv).rgb;',
    ' if(hasDetail>.5){',
    ' vec2 q=(ll-detailExtent.xy)/(detailExtent.zw-detailExtent.xy); q.y=1.-q.y;',
    ' if(detailMercator>.5)q.y=(merc(detailExtent.w)-merc(ll.y))/(merc(detailExtent.w)-merc(detailExtent.y));',
    ' if(all(greaterThan(q,vec2(0.)))&&all(lessThan(q,vec2(1.)))){',
    ' float edge=min(min(q.x,1.-q.x),min(q.y,1.-q.y));float weight=smoothstep(.0,.055,edge)*smoothstep(1.35,2.35,zoom);base=mix(base,texture2D(detail,q).rgb,weight);}}',
    // Longitudes may cross the date line. Measure east from the west edge
    // of this window so that +180 and -180 use adjacent source pixels.
    ' if(hasRelief>.5 && zoom>3.){',
    ' vec2 span=reliefExtent.zw-reliefExtent.xy;',
    ' float east=ll.x-reliefExtent.x;if(east<0.)east+=360.;if(east>=360.)east-=360.;',
    ' vec2 q=vec2(east,reliefExtent.w-ll.y)/span;',
    ' if(q.x<=1. && q.y>=0. && q.y<=1.){',
    ' float edge=span.x>=360.?1.:min(q.x,1.-q.x);',
    ' if(reliefExtent.w<90.)edge=min(edge,q.y);if(reliefExtent.y> -90.)edge=min(edge,1.-q.y);',
    ' float blend=smoothstep(.0,.012,edge)*smoothstep(3.,3.6,zoom);',
    ' base=mix(base,texture2D(reliefMap,q).rgb,blend);}}',
    // Cool the blue bathymetric ramp, leaving snow and dry relief neutral.
    // This is a colour grade, independent of all border and pick calculations.
    ' float wet=smoothstep(.025,.15,base.b-base.r)*smoothstep(-.018,.04,base.b-base.g);',
    ' vec3 sea=base*vec3(.94,1.24,1.70)-vec3(.026,.028,.021);',
    ' vec3 relief=(base-.48)*1.22+.46;',
    ' float light=.38+.71*max(dot(normal,vec3(-.38,.39,.839)),0.);',
    ' light*=1.-.07*smoothstep(1.3,2.9,zoom);',
    ' vec3 color=mix(relief,sea,wet)*light;',
    ' float edge=1.-z;float haze=edge*edge*edge;',
    ' color=mix(color,vec3(.32,.63,.96),haze*.49);',
    ' color+=vec3(.20,.33,.38)*haze*haze*haze;',
    ' gl_FragColor=premultiply(color,clamp(.78-dx,0.,1.));}'
  ].join('\n');
  function glRenderer(el) {
    const gl=el.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:false});
    if(!gl)return null;
    function compile(kind,source) {
      const s=gl.createShader(kind);gl.shaderSource(s,source);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;
    }
    let fragment=fs;
    const useGrad=gl.getExtension('OES_standard_derivatives')&&gl.getExtension('EXT_shader_texture_lod');
    if(useGrad){
      fragment='#extension GL_OES_standard_derivatives : enable\n#extension GL_EXT_shader_texture_lod : enable\n'+fs.replace(
        'vec3 base=texture2D(world,uv).rgb;',
        'vec2 dxuv=dFdx(uv),dyuv=dFdy(uv);dxuv.x-=floor(dxuv.x+.5);dyuv.x-=floor(dyuv.x+.5);vec3 base=texture2DGradEXT(world,uv,.78*dxuv,.78*dyuv).rgb;');
    }else{
      fragment=fs.replace('texture2D(world,uv)','texture2D(world,uv,min(uv.x,1.-uv.x)<.004?-12.:0.)');
    }
    const pg=gl.createProgram();
    gl.attachShader(pg,compile(gl.VERTEX_SHADER,vs));gl.attachShader(pg,compile(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(pg);
    if(!gl.getProgramParameter(pg,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pg));
    gl.useProgram(pg);
    const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
    const a=gl.getAttribLocation(pg,'pos');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
    const u=Object.fromEntries(['world','detail','reliefMap','reliefExtent','hasRelief','centerPx','E','N','F','radius','hasDetail','detailMercator','detailExtent','zoom','pixelRatio'].map(name=>[name,gl.getUniformLocation(pg,name)]));
    const max=gl.getParameter(gl.MAX_TEXTURE_SIZE);
    let dh=false, detailSpec, reliefSpec;
    function makeTexture(unit) {
      gl.activeTexture(gl.TEXTURE0+unit);const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([49,88,98,255]));
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return tex;
    }
    const tex=[makeTexture(0),makeTexture(1),makeTexture(2)];
    gl.uniform1i(u.world,0);gl.uniform1i(u.detail,1);gl.uniform1i(u.reliefMap,2);
    function image(img,index,spec) {
      const width=img.naturalWidth||img.width,height=img.naturalHeight||img.height;
      // A minified global DEM needs prefiltered levels to keep mountain ridges from sparkling during rotation.
      const limit=Math.min(max,4096),pw=Math.min(limit,2**Math.round(Math.log2(width))),ph=Math.min(limit/2,2**Math.round(Math.log2(height)));
      let source=img;
      if(index!==2&&(width!==pw||height!==ph)) {
        source=document.createElement('canvas');source.width=pw;source.height=ph;
        const cx=source.getContext('2d');cx.imageSmoothingQuality='high';cx.drawImage(img,0,0,pw,ph);
      }
      const next=makeTexture(index);
      try{
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
        // The view-dependent crop is already filtered to its target density.
        // NPOT textures in WebGL 1 use linear filtering and clamped edges.
        if(index!==2){
          gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
        }
        if(!index)gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
        if(gl.getError()!==gl.NO_ERROR)throw Error('Globe texture upload failed');
      }catch(error){
        gl.bindTexture(gl.TEXTURE_2D,tex[index]);gl.deleteTexture(next);throw error;
      }
      gl.deleteTexture(tex[index]);tex[index]=next;
      if(index===1){dh=true;detailSpec=spec;}
      if(index===2)reliefSpec=spec;
    }
    let drawnWidth=0,drawnHeight=0;
    function draw(v,c) {
      gl.viewport(0,0,el.width,el.height);gl.uniform2f(u.centerPx,v.cx*el.width/v.width,(v.height-v.cy)*el.height/v.height);gl.uniform1f(u.radius,v.radius*el.width/v.width);
      gl.uniform1f(u.pixelRatio,el.width/v.width);
      gl.uniform3fv(u.E,c.e);gl.uniform3fv(u.N,c.n);gl.uniform3fv(u.F,c.f);
      gl.uniform1f(u.zoom,v.zoom);gl.uniform1f(u.hasDetail,dh?1:0);
      if(dh){gl.uniform4fv(u.detailExtent,detailSpec.bounds);gl.uniform1f(u.detailMercator,detailSpec.projection==='mercator'?1:0);}
      gl.uniform1f(u.hasRelief,reliefSpec?1:0);
      if(reliefSpec)gl.uniform4fv(u.reliefExtent,reliefSpec.bounds);
      gl.drawArrays(gl.TRIANGLES,0,6);
      const resized=el.width!==drawnWidth||el.height!==drawnHeight;
      drawnWidth=el.width;drawnHeight=el.height;
      return resized;
    }
    return {draw,image,maxSize:max};
  }

  function cpuRenderer(el) {
    const ctx=el.getContext('2d'), tiny=document.createElement('canvas'), t=tiny.getContext('2d');
    let sources=[],buffer;
    function image(img,index,spec) {
      const c=document.createElement('canvas'),width=img.naturalWidth||img.width,height=img.naturalHeight||img.height;
      c.width=Math.min(4096,width);c.height=Math.round(c.width*height/width);
      const cx=c.getContext('2d',{willReadFrequently:true});cx.drawImage(img,0,0,c.width,c.height);
      const next={data:cx.getImageData(0,0,c.width,c.height).data,w:c.width,h:c.height,spec};
      if(!index){
        const small=document.createElement('canvas');small.width=Math.min(1600,c.width);small.height=Math.round(c.height*small.width/c.width);
        const sx=small.getContext('2d',{willReadFrequently:true});sx.imageSmoothingQuality='high';sx.drawImage(c,0,0,small.width,small.height);
        next.overview={data:sx.getImageData(0,0,small.width,small.height).data,w:small.width,h:small.height,spec};
      }
      sources[index]=next;
    }
    function draw(v,c,busy) {
      // Limit total work in portrait too. The old width-only cap made a tall
      // phone project over four times as many pixels as the same phone rotated.
      const scale=Math.min(1,(busy?490:1040)/Math.max(el.width,el.height));
      const w=Math.max(1,Math.round(el.width*scale)),h=Math.max(1,Math.round(el.height*scale));
      if(tiny.width!==w||tiny.height!==h){tiny.width=w;tiny.height=h;buffer=t.createImageData(w,h);}
      if(!buffer)buffer=t.createImageData(w,h);
      const cx=v.cx*w/v.width,cy=v.cy*h/v.height;
      const data=buffer.data;data.fill(0);const r=v.radius*w/v.width,src=v.zoom<1.9?sources[0]?.overview:sources[0],detail=sources[1];
      const relief=v.zoom>=3.6?sources[2]:null;
      const [left,bottom,right,ceiling]=relief?.spec.bounds||[];
      const west=detail?.spec.bounds[0],south=detail?.spec.bounds[1],east=detail?.spec.bounds[2],north=detail?.spec.bounds[3];
      const mercator=detail?.spec.projection==='mercator';
      const merc=lat=>Math.log(Math.tan(Math.PI*.25+lat*RAD*.5));
      const top=mercator?merc(north):0,span=mercator?top-merc(south):1;
      for(let y=Math.max(0,Math.floor(cy-r));y<Math.min(h,Math.ceil(cy+r));y++){
        const sy=(cy-y-.5)/r,xr=Math.sqrt(Math.max(0,1-sy*sy))*r;
        for(let x=Math.max(0,Math.floor(cx-xr));x<Math.min(w,Math.ceil(cx+xr));x++){
          const sx=(x+.5-cx)/r,sz=Math.sqrt(Math.max(0,1-sx*sx-sy*sy));
          const gx=c.e[0]*sx+c.n[0]*sy+c.f[0]*sz,gy=c.n[1]*sy+c.f[1]*sz,gz=c.e[2]*sx+c.n[2]*sy+c.f[2]*sz;
          const lon=Math.atan2(gz,gx)*DEG,lat=Math.atan2(gy,Math.sqrt(gx*gx+gz*gz))*DEG;
          const k=4*(y*w+x),light=(.38+.71*Math.max(0,-.38*sx+.39*sy+.839*sz))*(1-.07*clamp((v.zoom-1.3)/1.6,0,1));
          const edge=1-sz,haze=edge*edge*edge,rim=.49*haze,shine=haze*haze*haze;
          let source=src,u=lon/360+.5,vv=.5-lat/180;
          if(detail&&v.zoom>=2&&lon>west&&lon<east&&lat>south&&lat<north){
            source=detail;u=(lon-west)/(east-west);vv=(north-lat)/(north-south);
            if(mercator)vv=(top-merc(lat))/span;
          }
          if(relief&&lat>=bottom&&lat<=ceiling){
            const xlon=(lon-left+720)%360;
            if(xlon<right-left){source=relief;u=xlon/(right-left);vv=(ceiling-lat)/(ceiling-bottom);}
          }
          const offset=4*(clamp(Math.floor(vv*source.h),0,source.h-1)*source.w+clamp(Math.floor(u*source.w),0,source.w-1));
          const red=source.data[offset],green=source.data[offset+1],blue=source.data[offset+2];
          const sea=blue-red>22&&blue>green,exposure=light*(1-rim);
          data[k]=(sea?red*.94-6.63:red*1.22-32)*exposure+82*rim+51*shine;
          data[k+1]=(sea?green*1.24-7.14:green*1.22-32)*exposure+161*rim+84*shine;
          data[k+2]=(sea?blue*1.7-5.36:blue*1.22-32)*exposure+245*rim+97*shine;
          data[k+3]=255;
        }
      }
      t.putImageData(buffer,0,0);ctx.clearRect(0,0,el.width,el.height);ctx.drawImage(tiny,0,0,el.width,el.height);
    }
    return {image,draw};
  }

  function createAtlasGlobe(options) {
    const {canvas,overlay,framing}=options;
    let focusWidth=1,focusHeight=1;
    let {onMove=noop,onPick=noop}=options;
    let onTerrainSettled=options.onTerrainSettled;
    const home=options.home||[50,29,1];
    const minZoom=.76,maxZoom=options.maxZoom||createAtlasGlobe.maxZoom;
    const view={lon:home[0],lat:home[1],zoom:home[2],width:1,height:1,cx:.5,cy:.5,radius:.46,ready:false,detailReady:false};
    const layers={regions:true,places:true,rivers:true,terrain:true};
    const frames=options.frames||[];
    const features=data=>data?.features||data||[];
    let terrain=options.terrainLabels||[],riverData=features(options.rivers),lakeData=features(options.lakes);
    // On WebKit a resized, directly composited WebGL canvas can disappear even
    // while its drawing buffer still contains the globe. Present each changed base
    // frame through a 2D canvas, which also survives orientation changes.
    const iPad=/\biPad\b/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
    const present2D=iPad||(/AppleWebKit/i.test(navigator.userAgent)&&!/(Chrome|Chromium|Edg|OPR)\//i.test(navigator.userAgent));
    const surface=present2D?document.createElement('canvas'):canvas;
    let renderer=glRenderer(surface);
    const hasGL=!!renderer;
    const presentation=renderer&&present2D?canvas.getContext('2d'):null;
    renderer ||= cpuRenderer(canvas);
    const ctx=overlay.getContext('2d');
    let cam=camera(view.lon,view.lat);
    let frame=frames.find(f=>f.year===250)||frames[0]||{regions:[],places:[]}, hits=[],areas=[],channels=[],lakeAreas=[],dpr=1;
    function eventRegionsFor(year) {
      const names=new Set();
      for(const event of window.ATLAS_CIVILIZATION_EVENTS?.atYear(year)||[]){
        for(const name of event.regions)names.add(name);
      }
      return names;
    }
    let eventRegions=eventRegionsFor(frame.year);
    let channelMarkers=[];
    let placeLevels;
    let pending=0,anim=0,queuedMove=false,canceled=false,busy=false,redrawBase=true,projectionVersion=0;
    let loaded=[], selected=null, selectedRegion=null;
    const selectedSeats=new Set();
    const geometryCache=new Map(),traces=new WeakMap();
    let usedGeometries=null;
    let localWater;
    const relief=window.createAtlasRelief?.({
      unproject,maxSize:renderer.maxSize,preferImageDecode:present2D,
      upload(img,spec){
        renderer.image(img,2,spec);
        const previous=loaded[2];
        loaded[2]={img,spec};
        if(previous)previous.img.width=previous.img.height=1;
        queue(false,true);
      },
      updateWater(data){
        localWater=data;
        usedGeometries=new Set();
        queue(false,false);
      }
    });
    if(relief){view.reliefLevel=0;view.waterDetail=false;}
    const majorRiver=/长江|黄河|扬子|Yangtze|Chang Jiang|Huang He|Yellow River/i;
    const secondaryRiver=/渭河|汉江|淮河|珠江|海河|松花江|雅鲁藏布|澜沧江|金沙江|嘉陵江|岷江|辽河|Weihe|Hanshui|Xi Jiang|Hai He|Songhua|Yarlung|Lancang|Min Jiang|Huai|Jialing/i;
    const getView=()=>({...view,layers:{...layers}});
    function proj(p){
      const z=dot(p,cam.f),x=view.cx+view.radius*dot(p,cam.e),y=view.cy-view.radius*dot(p,cam.n);
      return {x,y,z,visible:z>.002&&x>=0&&x<=view.width&&y>=0&&y<=view.height};
    }
    function project(lon,lat){return proj(geographic(lon,lat));}
    function unproject(x,y){
      const sx=(x-view.cx)/view.radius,sy=(view.cy-y)/view.radius,r2=sx*sx+sy*sy;
      if(r2>1)return null;const sz=Math.sqrt(1-r2);
      const g=[0,1,2].map(i=>sx*cam.e[i]+sy*cam.n[i]+sz*cam.f[i]);
      const horizontal=Math.hypot(g[0],g[2]);
      return {lon:horizontal<1e-12?view.lon:Math.atan2(g[2],g[0])*DEG,lat:Math.atan2(g[1],horizontal)*DEG};
    }
    function crossing(a,b){
      const t=a.z/(a.z-b.z);let dx=(a.x+(b.x-a.x)*t)-view.cx,dy=(a.y+(b.y-a.y)*t)-view.cy;
      const k=view.radius/(Math.hypot(dx,dy)||1);dx*=k;dy*=k;
      return {x:view.cx+dx,y:view.cy+dy,z:0,angle:Math.atan2(dy,dx)};
    }
    function rim(path,from,to){
      const difference=Math.atan2(Math.sin(to.angle-from.angle),Math.cos(to.angle-from.angle));
      path.arc(view.cx,view.cy,view.radius,from.angle,from.angle+difference,difference<0);
    }
    // Most visible rings and rivers lie entirely on the near hemisphere.
    // Stream these directly into Path2D without allocating a projected object
    // per vertex. Only rings cut by the horizon need a separate stroked path.
    function frontPath(path,points,closed){
      const {cx,cy,radius}=view,{e,n}=cam;
      const first=points[0];
      let x=cx+radius*dot(first,e),y=cy-radius*dot(first,n);
      path.moveTo(x,y);
      for(let i=1;i<points.length;i++){
        const p=points[i],nx=cx+radius*dot(p,e),ny=cy-radius*dot(p,n);
        // The definitive frame and all stationary picks retain every vertex.
        if(busy&&i+1<points.length&&(nx-x)**2+(ny-y)**2<.64)continue;
        path.lineTo(nx,ny);x=nx;y=ny;
      }
      if(closed)path.closePath();
    }
    function clippedRing(fill,edge,ring,hidden){
      let a=proj(ring[hidden]),first,exitPoint;
      for(let i=1;i<=ring.length;i++){
        const b=proj(ring[(i+hidden)%ring.length]);
        if(a.z<0&&b.z>=0){
          const gate=crossing(a,b);
          if(!first){first=gate;fill.moveTo(gate.x,gate.y);}else if(exitPoint)rim(fill,exitPoint,gate);
          edge.moveTo(gate.x,gate.y);edge.lineTo(b.x,b.y);fill.lineTo(b.x,b.y);
        }else if(a.z>=0&&b.z>=0){edge.lineTo(b.x,b.y);fill.lineTo(b.x,b.y);}
        else if(a.z>=0&&b.z<0){exitPoint=crossing(a,b);edge.lineTo(exitPoint.x,exitPoint.y);fill.lineTo(exitPoint.x,exitPoint.y);}
        a=b;
      }
      if(first&&exitPoint){rim(fill,exitPoint,first);fill.closePath();}
      return !!first;
    }
    function linePath(path,line) {
      let a;
      for(const world of line){
        const b=proj(world);
        if(!a||a.z<0){
          if(b.z>=0){const start=a?crossing(a,b):b;path.moveTo(start.x,start.y);path.lineTo(b.x,b.y);}
        }else if(b.z>=0){path.lineTo(b.x,b.y);}
        else{const end=crossing(a,b);path.lineTo(end.x,end.y);}
        a=b;
      }
    }
    function mapped(coords){
      const result=[];
      for(let i=0;i<coords.length;i++){
        const [lon,lat]=coords[i];
        if(i){
          const [west,south]=coords[i-1],dx=wrap(lon-west),dy=lat-south;
          // At 60× a four-degree chord cuts visibly across a curved parallel.
          // Its sagitta scales with cos(latitude) * dLon², even near a pole.
          if(Math.abs(dx)>.6||Math.abs(dy)>.6){
            const cos=Math.cos((lat+south)*.5*RAD);
            const steps=Math.ceil(Math.max(Math.abs(dx)*Math.sqrt(cos),Math.abs(dy))/.6);
            for(let j=1;j<steps;j++)result.push(geographic(west+dx*j/steps,south+dy*j/steps));
          }
        }
        result.push(geographic(lon,lat));
      }
      return result;
    }
    function bounded(rings){
      const min=[1,1,1],max=[-1,-1,-1];
      for(const ring of rings)for(const p of ring)for(let i=0;i<3;i++){
        min[i]=Math.min(min[i],p[i]);max[i]=Math.max(max[i],p[i]);
      }
      return {rings,center:min.map((v,i)=>(v+max[i])/2),half:min.map((v,i)=>(max[i]-v)/2)};
    }
    function extent(h,axis){
      return h[0]*Math.abs(axis[0])+h[1]*Math.abs(axis[1])+h[2]*Math.abs(axis[2]);
    }
    // Bounds in earth-centred Cartesian coordinates also cover date-line
    // islands. A polygon crossing the horizon may enclose a visible arc.
    function visibility({center,half}){
      const depth=dot(center,cam.f),spread=extent(half,cam.f);
      if(depth+spread<0)return 0;
      if(depth-spread<0)return -1;
      const x=view.cx+dot(center,cam.e)*view.radius,dx=extent(half,cam.e)*view.radius;
      if(x+dx< -4||x-dx>view.width+4)return 0;
      const y=view.cy-dot(center,cam.n)*view.radius,dy=extent(half,cam.n)*view.radius;
      if(y+dy< -4||y-dy>view.height+4)return 0;
      return 1;
    }
    function regionPath(region){
      const key=region.geometry||region;
      usedGeometries?.add(key);
      let cached=geometryCache.get(key);
      if(!cached){
        const g=polyGeometry(region),parts=g.type==='MultiPolygon'?g.coordinates:[g.coordinates];
        const polygons=parts.map(part=>bounded(part.map(mapped)));
        cached={polygons};geometryCache.set(key,cached);
      }
      if(cached.version===projectionVersion&&cached.busy===busy)return cached.projected;
      let front,fill,edge;
      for(const polygon of cached.polygons){
        const side=visibility(polygon);
        if(!side)continue;
        for(const ring of polygon.rings){
          if(!ring.length)continue;
          const hidden=side===1?-1:ring.findIndex(p=>dot(p,cam.f)<0);
          if(hidden===-1)frontPath(front??=new Path2D(),ring,true);
          else if(ring.some(p=>dot(p,cam.f)>=0))clippedRing(fill??=new Path2D(),edge??=new Path2D(),ring,hidden);
        }
      }
      if(fill&&front){fill.addPath(front);edge.addPath(front);}
      cached.version=projectionVersion;cached.busy=busy;
      cached.projected=fill?{fill,edge}:front?{fill:front,edge:front}:null;
      return cached.projected;
    }
    const accents={'曹魏':'#edb078','蜀汉':'#8ccef2','孙吴':'#d59ac5','秦':'#fac286','赵':'#88afec','楚':'#68cdbc','燕':'#e2aac8','韩':'#d6a6ea','魏':'#f09d8c','齐':'#d5d77d'};
    function drawRegionFills(){
      areas=[]; if(!layers.regions)return;
      for(const item of frame.regions||[]){
        const paths=regionPath(item);if(!paths)continue;
        const path=paths.fill;
        ctx.fillStyle=rgb(accents[item.name]||item.color,.21);
        ctx.fill(path,'evenodd');
        if(item===selectedRegion){
          ctx.fillStyle='rgba(8,72,89,.30)';
          ctx.fill(path,'evenodd');
        }
        areas.push({item,path,edge:paths.edge,type:'region',name:item.name});
      }
    }
    function drawBoundaries(){
      if(!areas.length)return;
      const boundaries=new Path2D();
      let selectedPath;
      for(const {item,edge} of areas){
        boundaries.addPath(edge);
        if(item===selectedRegion)selectedPath=edge;
      }
      const width=clamp(.88+view.zoom*.16,1.05,1.75);
      // Stroke shared edges together so adjoining territories have one consistent outline.
      ctx.strokeStyle='rgba(255,233,178,.92)';
      ctx.lineWidth=width+1.32;
      ctx.stroke(boundaries);
      ctx.strokeStyle='#3b413e';
      ctx.lineWidth=width;
      ctx.stroke(boundaries);
      if(selectedPath){
        ctx.strokeStyle='#0d3544';
        ctx.lineWidth=width+2.55;
        ctx.stroke(selectedPath);
        ctx.strokeStyle='#ffd58e';
        ctx.lineWidth=width+.05;
        ctx.stroke(selectedPath);
      }
    }
    function riverName(feat){const p=feat.properties||{};return p.name_zh||p.nameZh||p.name||'';}
    function riverStyle(feat){
      const pr=feat.properties||{},name=riverName(feat),origin=name+' '+(pr.name_en||'');
      const key=majorRiver.test(origin)||pr.major===true||pr.level===1||pr.hierarchy===1;
      const second=secondaryRiver.test(origin)||pr.level===2||pr.hierarchy===2;
      const rank=Number(pr.rank||pr.scalerank||6);
      const minZoom=pr.minZoom??(key?0:second?1.45:rank<=2?1.6:rank<=4?2.85:4.1);
      const width=key?1.08:second?.82:pr.level===4?.42:.66;
      const ink=key?'rgba(28,92,137,.88)':second?'rgba(39,95,139,.77)':'rgba(53,101,138,.65)';
      return {name,width,ink,minZoom};
    }
    function riverPath(feat,style){
      if(style.version===projectionVersion&&style.busy===busy)return style.path;
      if(!style.parts){
        const g=feat.geometry;
        if(!g||!['LineString','MultiLineString'].includes(g.type))return null;
        const lines=g.type==='LineString'?[g.coordinates]:g.coordinates;
        style.parts=lines.filter(line=>line.length>1).map(line=>bounded([mapped(line)]));
      }
      let path=null;
      for(const part of style.parts){
        const side=visibility(part);
        if(!side)continue;
        path??=new Path2D();
        if(side===1)frontPath(path,part.rings[0],false);
        else linePath(path,part.rings[0]);
      }
      style.version=projectionVersion;style.busy=busy;style.path=path;
      return path;
    }
    function drawRivers(){
      channels=[];lakeAreas=[];if(!layers.rivers)return;
      const water=view.waterDetail&&view.zoom>=5.5?localWater:null;
      for(const lake of water?.lakes||lakeData){
        if(view.zoom<Number(lake.properties?.minZoom??1.55))continue;
        const paths=regionPath(lake);if(!paths)continue;
        ctx.fillStyle='rgba(36,101,154,.65)';ctx.fill(paths.fill,'evenodd');
        // Detailed lake polygons are clipped at grid lines. Their shoreline
        // comes from the same water mask as the relief, with no tile-edge stroke.
        if(!water){ctx.strokeStyle='rgba(28,80,127,.65)';ctx.lineWidth=.6;ctx.stroke(paths.edge);}
        if(lake.properties?.name)lakeAreas.push({path:paths.fill,item:lake,type:'lake',name:lake.properties?.name});
      }
      for(const feat of water?.rivers||riverData){
        let style=traces.get(feat);
        if(!style){style=riverStyle(feat);traces.set(feat,style);}
        if(view.zoom<style.minZoom)continue;
        const path=riverPath(feat,style);if(!path)continue;
        ctx.lineWidth=style.width*clamp(.72+view.zoom*.13,.82,1.38);
        ctx.strokeStyle=style.ink;
        ctx.stroke(path);
        if(style.name)channels.push({path,item:feat,type:'river',name:style.name});
      }
    }
    const intersects=(a,b)=>a.x<b.x+b.w+2&&a.x+a.w+2>b.x&&a.y<b.y+b.h+2&&a.y+a.h+2>b.y;
    // Index nearby text and symbols in CSS pixels. Only the selected region
    // needs to compare counts, so that uncommon case checks the pins directly.
    function screenGrid(){
      const cells=new Map();
      function add(box){
        const x1=Math.floor((box.x+box.w)/64),y1=Math.floor((box.y+box.h)/64);
        for(let y=Math.floor(box.y/64);y<=y1;y++)for(let x=Math.floor(box.x/64);x<=x1;x++){
          const key=y*65536+x;
          const cell=cells.get(key);
          if(cell)cell.push(box);else cells.set(key,[box]);
        }
      }
      function overlaps(box,c,overview){
        const x1=Math.floor((box.x+box.w+2)/64),y1=Math.floor((box.y+box.h+2)/64);
        for(let y=Math.floor((box.y-2)/64);y<=y1;y++)for(let x=Math.floor((box.x-2)/64);x<=x1;x++){
          const cell=cells.get(y*65536+x);
          if(!cell)continue;
          for(const b of cell){
            if(b.pin&&(b.pin.item===c.item||(overview&&c.type==='region'&&!b.pin.active)))continue;
            if(intersects(box,b))return true;
          }
        }
        return false;
      }
      return {add,overlaps};
    }
    const obstacles=[...document.querySelectorAll('[data-map-obstacle],.regionPanel')];
    let blocks=null;
    function invalidateObstacles(){blocks=null;queue();}
    function obstacleBoxes(){
      if(blocks)return blocks;
      blocks=[];
      const map=canvas.getBoundingClientRect();
      for(const el of obstacles){
        if(!el.matches('[data-map-obstacle],.regionPanel.openCompact'))continue;
        const r=el.getBoundingClientRect();
        if(!r.width||!r.height||r.right<=map.left||r.bottom<=map.top||r.left>=map.right||r.top>=map.bottom)continue;
        if(getComputedStyle(el).visibility==='hidden')continue;
        blocks.push({x:r.left-map.left-5,y:r.top-map.top-5,w:r.width+10,h:r.height+10});
      }
      return blocks;
    }
    const metrics=new Map();
    function textWidth(label,style){
      const key=style+' '+label;
      let width=metrics.get(key);
      if(width===undefined){
        ctx.font=style;
        width=ctx.measureText(label).width;
        if(metrics.size>=1024)metrics.clear();
        metrics.set(key,width);
      }
      return width;
    }
    const national={'曹魏':[[4,-5],[8,-12],[0,-16]],'蜀汉':[[-5,5],[-10,6],[-12,12]],'孙吴':[[7,5],[11,7],[10,13]]};
    function labelArea(region,navigation){
      const total=region.areaKm2??navigation?.areaOf(region);
      const shape=region.geometry;
      if(!navigation||!total||shape?.type!=='MultiPolygon'||shape.coordinates.length<2)return total;
      const cached=geometryCache.get(shape);
      if(!cached)return total;
      if(cached.anchor!==region.label){
        // A distant dependency should not make a small mainland label rank as
        // a continent. Group nearby islands with the anchor using the existing
        // 3D bounds (chord length .07 ≈ 450 km), including across the date line.
        const anchor=geographic(...region.label);
        const nearby=shape.coordinates.filter((_,i)=>{
          const {center,half}=cached.polygons[i];
          let distance2=0;
          for(let j=0;j<3;j++)distance2+=Math.max(0,Math.abs(anchor[j]-center[j])-half[j])**2;
          return distance2<.07**2;
        });
        const area=nearby.length&&nearby.length<shape.coordinates.length
          ?navigation.areaOf({geometry:{type:'MultiPolygon',coordinates:nearby}}):total;
        cached.anchor=region.label;
        cached.labelArea=area>0&&area<total*.5?area:total;
      }
      return cached.labelArea;
    }
    function onSheet(b,p){
      if(b.x<4||b.y<4||b.x+b.w>view.width-4||b.y+b.h>view.height-4)return false;
      const furthestX=Math.max(Math.abs(b.x-view.cx),Math.abs(b.x+b.w-view.cx)),furthestY=Math.max(Math.abs(b.y-view.cy),Math.abs(b.y+b.h-view.cy));
      return p.z>.12&&Math.hypot(furthestX,furthestY)<view.radius-3;
    }
    let travelLabel;
    function setTravelLabel(location,width){
      travelLabel=location?{location,width}:null;
      queue(false,false);
    }
    function drawLabels(){
      const used=screenGrid(),pins=screenGrid(),symbols=[],candidates=[];
      for(const box of obstacleBoxes())used.add(box);
      if(travelLabel){
        const p=project(...travelLabel.location),w=travelLabel.width+16;
        if(p.visible)used.add({x:p.x-w/2,y:p.y-59,w,h:77});
      }
      hits=[];const z=view.zoom,compact=Math.min(view.width,view.height)<550;
      const navigation=window.WORLD_NAVIGATION;
      const regions=frame.regions||[],mixed=regions.length>8;
      const tiny=new Set();
      const overview=mixed && z<1.7;
      const space=overview?clamp((1.7-z)*34,0,24):0;
      const labelLimit=overview?Math.round(clamp(view.radius**2/7950,compact?8:12,40)):Infinity;
      let namedRegions=0;
      if(layers.regions)for(const r of regions){
        if(!r.label)continue;const p=project(...r.label);if(!p.visible||p.z<.12)continue;
        const active=r===selectedRegion, featured=eventRegions.has(r.name);
        // Orthographic projected area scales with cos(angular distance).
        // Preserve the actual shape and hit target at every scale. A selected
        // or event-related title is always eligible, however small its area.
        const area=labelArea(r,navigation);
        const footprint=Math.sqrt(Math.max(0,area||0)*p.z)*view.radius/6371;
        const minimum=clamp(5+r.name.length*4.5,15,compact?25:32)*Math.min(1,4/z);
        if(!active&&!featured&&area>0&&footprint<minimum){
          tiny.add(r.originalName||r.name);
          continue;
        }
        candidates.push({
          item:r,name:r.name,type:'region',p,active,featured,priority:active?95:featured?85:70,
          importance:footprint,
          size:clamp((compact?12:14)+z*1.55,13,23)-(mixed?.5:0),weight:featured?600:500,
          ink:featured?'#ffd06a':active?'#ffebc6':'#fff9ea',halo:'rgba(14,36,54,.84)'
        });
      }
      if(layers.rivers||layers.terrain)for(const item of terrain){
        const isWater=/河流|水系|河道|湖泊/.test(item.kind||item.type||'');
        if(isWater?!layers.rivers:!layers.terrain)continue;
        const min=Math.max(Number(item.minZoom??(isWater?1.4:2.2)),isWater?1.35:item.name==='青藏高原'?0:1.55);
        if(z+.001<min)continue;
        const p=project(item.lon,item.lat);if(!p.visible||p.z<.12)continue;
        candidates.push({item,name:item.name,type:item.kind==='湖泊'?'lake':isWater?'river':'terrain',p,priority:isWater?50:40,size:clamp((compact?10.5:11.5)+z*.30,11,15),weight:450,
          importance:Number(item.priority||0),ink:isWater?'#154770':'#324443',halo:isWater?'rgba(224,241,248,.88)':'rgba(245,240,215,.88)'});
      }
      if(!overview&&layers.places&&navigation&&frame.places?.length){
        placeLevels??=navigation.placeLabelLevels(frame.places);
      }
      if(layers.places&&navigation)for(const item of frame.places||[]){
        const picked=selected?.item===item, active=picked || selectedSeats.has(item);
        if(!navigation.showsPlace(item,placeLevels,z,view.radius,overview,active))continue;
        const p=project(item.lon,item.lat);if(!p.visible||p.z<.075)continue;
        const isSite=item.kind?.includes('遗址'),capital=navigation.isSeat(item);
        const radius=active?4.1:overview?1.8:capital?3.2:2.5;
        symbols.push({p,item,radius,isSite,active});
        const major=capital||item.major||item.rank===1;
        const smallSeat=capital&&z<4&&(item.capitalPolities?.some(n=>tiny.has(n))||tiny.has(item.capitalOf));
        if(active||!smallSeat&&(z>=1.70||!regions.length||(item.world&&capital&&(!layers.regions||z>=1.26)))){
          candidates.push({item,name:item.name,type:'place',p,capital,active,priority:picked?110:active?90:!regions.length?80:major?67:65,importance:5-(item.rank||3),size:clamp((compact?10.5:11.2)+z*.35,11,15),weight:500,ink:'#fffdfa',halo:'rgba(14,36,54,.83)'});
        }
      }
      for(const mark of symbols){
        const {p,radius:r,isSite,active,item}=mark;ctx.beginPath();
        mark.box={x:p.x-r,y:p.y-r,w:2*r,h:2*r,pin:mark};
        pins.add(mark.box);
        if(isSite){ctx.moveTo(p.x,p.y-r-1);ctx.lineTo(p.x+r+1,p.y);ctx.lineTo(p.x,p.y+r+1);ctx.lineTo(p.x-r-1,p.y);ctx.closePath();}
        else ctx.arc(p.x,p.y,r,0,Math.PI*2);
        ctx.fillStyle=active?'#ffd18b':'#fff1ce';ctx.fill();ctx.strokeStyle='#493e32';ctx.lineWidth=1.05;ctx.stroke();
        if(active){ctx.beginPath();ctx.arc(p.x,p.y,8,0,2*Math.PI);ctx.strokeStyle='#fff1c7';ctx.lineWidth=1;ctx.stroke();}
        hits.push({type:'place',item,name:item.name,x:p.x,y:p.y,box:{x:p.x-7,y:p.y-7,w:14,h:14}});
      }
      if(layers.regions)for(const event of window.ATLAS_CIVILIZATION_EVENTS?.atYear(frame.year)||[]){
        if(!event.politySite||channelMarkers.some(marker=>marker.chronicle===event))continue;
        const p=project(...event.location);
        if(!p.visible||p.z<.12)continue;
        const name=event.politySite.name;
        ctx.beginPath();ctx.arc(p.x,p.y,4,0,Math.PI*2);
        ctx.fillStyle='#ffd06a';ctx.fill();ctx.strokeStyle='#493e32';ctx.lineWidth=1.5;ctx.stroke();
        const box={x:p.x-6,y:p.y-6,w:12,h:12};
        used.add(box);
        hits.push({type:'event',item:event,name,x:p.x,y:p.y,box});
        candidates.push({item:event,name,type:'event',p,priority:85,size:clamp((compact?12:14)+z*1.65,13,24),weight:700,
          ink:'#ffd06a',halo:'rgba(48,42,30,.91)'});
      }
      for(const marker of channelMarkers){
        const p=project(...marker.location);
        if(!p.visible||p.z<.12)continue;
        const ink=marker.featured && marker.person?'#b2f0ff':marker.war?'#e8a58f':marker.event?'#f3d49d':'#9fcfdf';
        const r=marker.selected?6:5;
        ctx.beginPath();
        if(marker.war){
          ctx.moveTo(p.x,p.y-r-1);ctx.lineTo(p.x+r+1,p.y);
          ctx.lineTo(p.x,p.y+r+1);ctx.lineTo(p.x-r-1,p.y);ctx.closePath();
        }else if(marker.event)ctx.rect(p.x-r,p.y-r,r*2,r*2);
        else ctx.arc(p.x,p.y,r,0,Math.PI*2);
        ctx.fillStyle=ink;ctx.fill();
        ctx.lineWidth=marker.chronicle?3.6:1.6;ctx.strokeStyle='#293431';ctx.stroke();
        if(marker.chronicle){ctx.lineWidth=1.7;ctx.strokeStyle='#ffd06a';ctx.stroke();}
        if((marker.war||marker.event)&&marker.person){
          ctx.beginPath();ctx.arc(p.x,p.y,r*.48,0,Math.PI*2);
          ctx.fillStyle='#9fcfdf';ctx.fill();ctx.lineWidth=1;ctx.strokeStyle='#293431';ctx.stroke();
        }
        if(marker.selected||marker.featured){
          ctx.beginPath();ctx.arc(p.x,p.y,r+4,0,Math.PI*2);
          ctx.lineWidth=1.25;ctx.strokeStyle=marker.selected?'#edf2e9':'rgba(255,235,173,.91)';ctx.stroke();
        }
        const box={x:p.x-8,y:p.y-8,w:16,h:16};
        used.add(box);
        hits.push({type:'channel',item:marker,name:marker.label,x:p.x,y:p.y,box});
        const label={type:'channel',item:marker,name:marker.label,p,active:marker.selected,
          size:clamp((compact?11:13)+z*.6,12,18),weight:650,priority:marker.selected?120:marker.featured?117:marker.estimated?89:94,
          ink,halo:'rgba(28,40,40,.95)'};
        candidates.push(label);
        if(layers.regions&&marker.chronicle?.politySite){
          candidates.push({...label,name:marker.chronicle.politySite.name,active:false,
            priority:label.priority-1,ink:'#ffd06a'});
        }
      }
      candidates.sort((a,b)=>b.priority-a.priority||(b.importance||0)-(a.importance||0));
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
      for(const c of candidates){
        const {p,name}=c;if(!p.visible||p.z<.105)continue;
        const size=Math.round(c.size*2)/2;
        if(c.type==='region' && !c.active && !c.featured && namedRegions>=labelLimit)continue;
        let label=name;
        if(c.type==='region'&&z>1.1&&name.length<=3)label=Array.from(name).join('\u200a');
        const style=c.weight+' '+size+'px '+font;
        const tw=textWidth(label,style),th=size+2;
        const localOffsets=c.type==='region'&&z<1.7?(national[name]||[]):[];
        const shifts=c.type==='channel'?[[tw/2+16,0],[-tw/2-16,0],[0,-th/2-14],[0,th/2+14],
          [tw/2+12,-th],[-tw/2-12,-th],[tw/2+12,th],[-tw/2-12,th]]:
          c.type==='event'?[[tw/2+11,0],[-tw/2-11,0],[0,-th/2-10],[0,th/2+10]]:
          c.type==='place'?[[tw/2+6,0],[-tw/2-6,0],[tw/2+5,-10],[0,-13],[0,13]]:
          c.type==='region'?[...localOffsets,[0,0],[0,-size*.64],[0,size*.70],[-size*.65,0],[size*.65,0]]:[[0,0],[0,-8],[0,8]];
        if(compact&&c.type==='place'&&(c.capital||c.item.major)){
          for(const dy of [size*.2,-size*.2,size*.8,-size*.8])shifts.push([-tw/2-6,dy],[tw/2+6,dy]);
          for(const dy of [-size,size])shifts.push([size*.85,dy],[-size*.85,dy]);
        }
        if(compact&&c.active&&c.type==='region'){
          for(const dy of [size*.85,-size*.85])shifts.push([-size*1.35,dy],[size*1.35,dy]);
        }
        if(c.type==='region'&&(!overview||c.active||c.featured)){
          shifts.push([0,-size*1.4],[0,size*1.4],[-tw/2-7,0],[tw/2+7,0]);
        }
        let placement, fewestPins=Infinity;
        for(const [dx,dy] of shifts){
          const x=p.x+dx,y=p.y+dy;
          const padX=c.active?5:3,padY=c.active?2:1;
          const box={x:x-tw/2-padX,y:y-th/2-padY,w:tw+padX*2,h:th+padY*2};
          if(!onSheet(box,p)||used.overlaps(box,c,overview))continue;
          let count=0;
          if(pins.overlaps(box,c,overview)){
            if(c.type!=='region'||!(c.active||c.featured||(compact&&z<4)))continue;
            for(const m of symbols)if((!overview||m.active)&&intersects(box,m.box)){
              if(m.active&&!c.active){count=Infinity;break;}
              count+=m.active?4:1;
            }
          }
          // A highlighted territory, or a title on a small screen, may need
          // to share space with an unselected pin. Never overlap other text.
          if(count<fewestPins){
            placement={x,y,box};fewestPins=count;
          }
          if(count===0)break;
        }
        if(!placement)continue;
        const {x,y,box}=placement;
        ctx.font=style;
        if(c.active){
          ctx.fillStyle='#103448';
          ctx.beginPath();
          if(ctx.roundRect)ctx.roundRect(box.x,box.y,box.w,box.h,3);
          else ctx.rect(box.x,box.y,box.w,box.h);
          ctx.fill();
        }else{
          ctx.lineWidth=c.type==='region'?2.8:2.3;ctx.strokeStyle=c.halo;
          if(c.type==='region'&&!busy){
            ctx.shadowColor='rgba(7,24,42,.50)';ctx.shadowBlur=3*dpr;ctx.shadowOffsetY=dpr;
          }
          ctx.strokeText(label,x,y);
          ctx.shadowColor='transparent';ctx.shadowBlur=0;ctx.shadowOffsetY=0;
        }
        ctx.fillStyle=c.ink;ctx.fillText(label,x,y);
        if(c.type==='region')namedRegions++;
        const gap=Math.max(space,c.type==='region'?6:3);
        used.add({x:box.x-gap,y:box.y-gap*.56,w:box.w+gap*2,h:box.h+gap*1.12});
        hits.push({type:c.type,item:c.item,name,x:p.x,y:p.y,box});
      }
    }

    // Watch the cadence of a sustained gesture, not the time taken by the
    // initial texture upload. On a slow device only the terrain framebuffer
    // scales down. The text, political layers and pick coordinates never do.
    let motionRatio=1,lastMotion=0,slowFrames=0;
    function prepareSurface(time){
      if(!hasGL)return;
      if(!busy){
        motionRatio=1;lastMotion=slowFrames=0;
      }else if(Number.isFinite(time)){
        const dt=time-lastMotion;
        slowFrames=lastMotion&&dt>23&&dt<125?slowFrames+1:0;
        if(slowFrames===3){
          const floor=Math.min(1,Math.max(.54/dpr,Math.sqrt(210000/(view.width*view.height))/dpr));
          motionRatio=Math.max(floor,motionRatio*Math.min(.75,Math.sqrt(14/dt)));
          slowFrames=0;
        }
        lastMotion=time;
      }
      const width=Math.max(1,Math.round(view.width*dpr*motionRatio));
      const height=Math.max(1,Math.round(view.height*dpr*motionRatio));
      if(surface.width!==width||surface.height!==height){surface.width=width;surface.height=height;}
    }
    function display(time){
      pending=0;if(canceled)return;
      cam=camera(view.lon,view.lat);
      if(redrawBase&&view.ready){
        redrawBase=false;
        prepareSurface(time);
        const resizedDrawingBuffer=renderer.draw(view,cam,busy);
        if(presentation){
          presentation.globalCompositeOperation='copy';
          presentation.drawImage(surface,0,0,canvas.width,canvas.height);
        }else if(resizedDrawingBuffer){
          // WebKit can attach a directly displayed WebGL surface just after drawing.
          queue(false,true);
        }
      }
      ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,view.width,view.height);
      ctx.lineCap=ctx.lineJoin='round';
      if(view.ready&&upgradesEnabled)relief?.update(view,projectionVersion,dpr,busy,layers.rivers);
      drawRegionFills();
      drawRivers();
      if(usedGeometries){
        for(const key of geometryCache.keys())if(!usedGeometries.has(key))geometryCache.delete(key);
        usedGeometries=null;
      }
      drawBoundaries();
      drawLabels();
      canvas.dataset.ready=String(view.ready);overlay.dataset.ready=String(view.ready);
      canvas.dataset.textureQuality=view.textureQuality;
      updateTextureStatus();
      if(queuedMove){queuedMove=false;onMove(getView());}
      if(view.ready&&upgradesEnabled&&!busy){
        startTexture('world');
        scheduleDetail();
        if(onTerrainSettled && (requests.world==='done'||requests.world==='failed') &&
          (requests.detail==='done'||requests.detail==='failed'||!detailInView())){
          onTerrainSettled();
          onTerrainSettled=null;
        }
      }
    }
    function queue(move=false,base=false){
      redrawBase ||= base;queuedMove ||=move;
      if(!pending&&!canceled)pending=requestAnimationFrame(display);
    }
    // Use the free space around the whole globe while keeping regional presets
    // at the same geographic scale. Wheel and pinch use this same projection.
    function radiusAt(zoom){
      const extra=framing ? .04*Math.min(zoom,Math.max(0,2-zoom)) : 0;
      return Math.min(focusWidth,focusHeight)*(.45*zoom+extra);
    }
    function apply(lon,lat,zoom){
      projectionVersion++;
      // A caller can read getView() before the first frame of a camera jump.
      if(relief)view.reliefLevel=0;
      view.lon=wrap(lon);view.lat=clamp(lat,-90,90);view.zoom=clamp(zoom,minZoom,maxZoom);
      view.radius=radiusAt(view.zoom);cam=camera(view.lon,view.lat);queue(true,true);
    }
    function resize(){
      blocks=null;
      const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);
      dpr=Math.min(2,Math.max(1,devicePixelRatio||1),4500/Math.max(w,h));
      const rw=Math.round(w*dpr),rh=Math.round(h*dpr);
      if(canvas.width!==rw||canvas.height!==rh){canvas.width=rw;canvas.height=rh;}
      if(presentation&&(surface.width!==rw||surface.height!==rh)){surface.width=rw;surface.height=rh;}
      if(overlay.width!==rw||overlay.height!==rh){overlay.width=rw;overlay.height=rh;}
      // Keep the camera clear of floating controls, but draw to every edge.
      const box=framing?.getBoundingClientRect(),origin=box&&canvas.getBoundingClientRect();
      focusWidth=box?.width||w;focusHeight=box?.height||h;
      const cx=box?box.left-origin.left+focusWidth*.5:w*.5;
      const cy=box?box.top-origin.top+focusHeight*.5:h*.5;
      Object.assign(view,{width:w,height:h,cx,cy});apply(view.lon,view.lat,view.zoom);
    }
    let zoomGoal;
    function stop(){
      clearTimeout(wheelStop);
      if(anim){cancelAnimationFrame(anim);anim=0;}
      busy=false;zoomGoal=undefined;
    }
    function focus(lon,lat,z=view.zoom,animate=true){
      if(![lon,lat,z].every(Number.isFinite))return;
      stop();const z1=clamp(z,minZoom,maxZoom),lat1=clamp(lat,-90,90);
      if(!animate||window.matchMedia('(prefers-reduced-motion:reduce)').matches){apply(lon,lat1,z1);return;}
      const from=getView(),dl=wrap(lon-from.lon),t0=performance.now();
      const dur=clamp(440+Math.abs(dl)*2+Math.abs(z1-from.zoom)*18,470,860);
      busy=true;
      function advance(t){
        const raw=clamp((t-t0)/dur,0,1),k=raw*raw*(3-2*raw);
        if(raw>=1){anim=0;busy=false;zoomGoal=undefined;apply(lon,lat1,z1);return;}
        apply(from.lon+dl*k,from.lat+(lat1-from.lat)*k,from.zoom*Math.exp(Math.log(z1/from.zoom)*k));
        anim=requestAnimationFrame(advance);
      }
      anim=requestAnimationFrame(advance);
    }
    function zoomBy(factor,animate=true){
      if(!(factor>0&&Number.isFinite(factor)))return;
      // Rapid keyboard and button presses can arrive before the first RAF.
      // Accumulate those steps, but let a reversal take effect immediately.
      const continuing=zoomGoal!==undefined && (zoomGoal-view.zoom)*(factor-1)>0;
      const next=clamp((continuing?zoomGoal:view.zoom)*factor,minZoom,maxZoom);
      if(continuing&&animate&&next===zoomGoal)return;
      focus(view.lon,view.lat,next,animate);
      if(anim)zoomGoal=next;
    }
    function setSelectedRegion(region,seats){
      const next=layers.regions && frame.regions?.includes(region)?region:null;
      if(selectedRegion===next && !seats)return;
      selectedSeats.clear();
      if(next && seats)for(const point of seats)selectedSeats.add(point);
      selectedRegion=next;queue(false,false);
    }
    function setFrame(next){
      if(!next)return;
      if(next.year!==frame.year)channelMarkers=[];
      frame=next;
      eventRegions=eventRegionsFor(frame.year);
      // Touch lazy geometry only when its layer is actually drawn.
      usedGeometries=new Set();
      placeLevels=undefined;
      selected=null;selectedRegion=null;selectedSeats.clear();queue(false,false);
    }
    function updatePhysical({rivers,lakes,terrainLabels}){
      if(rivers!==undefined)riverData=features(rivers);
      if(lakes!==undefined){
        lakeData=features(lakes);
        usedGeometries=new Set();
      }
      if(terrainLabels!==undefined)terrain=terrainLabels||[];
      queue(false,false);
    }
    function setCallbacks(callbacks){
      if(callbacks.onPick)onPick=callbacks.onPick;
      if(callbacks.onMove){onMove=callbacks.onMove;queue(true,false);}
    }
    function setLayers(next){
      for(const key of Object.keys(layers))if(key in next)layers[key]=!!next[key];
      if(relief&&!layers.rivers)view.waterDetail=false;
      if(!layers.regions){selectedRegion=null;selectedSeats.clear();}
      queue(true,false);
    }
    function setChannelMarkers(markers){
      // Draw the selected node last so its point wins a crowded pick.
      channelMarkers=markers.slice().sort((a,b)=>Number(!!a.selected)-Number(!!b.selected));
      queue(false,false);
    }
    function reset(){selected=null;focus(...home);}
    function at(evt){
      const r=canvas.getBoundingClientRect();return {x:(evt.clientX-r.left)*view.width/r.width,y:(evt.clientY-r.top)*view.height/r.height};
    }
    function pick(x,y){
      if(pending){cancelAnimationFrame(pending);display();}
      const ll=unproject(x,y);if(!ll)return null;
      const active={place:layers.places,region:layers.regions,event:layers.regions,channel:true,river:layers.rivers,lake:layers.rivers,terrain:layers.terrain};
      const hit=[...hits].reverse().find(h=>active[h.type]&&x>=h.box.x&&x<=h.box.x+h.box.w&&y>=h.box.y&&y<=h.box.y+h.box.h);
      if(hit?.type==='region')return {type:'region',item:hit.item,name:hit.name,x,y,...ll};
      if(hit?.type==='event'||hit?.type==='channel'){
        const [lon,lat]=hit.item.location;
        return {type:hit.type,item:hit.item,name:hit.item.label||hit.name,x,y,lon,lat};
      }
      ctx.save();ctx.setTransform(1,0,0,1,0,0);
      // A place or a river can be picked ahead of the underlying territory.
      // Keep the location's own polity available when deciding whether to
      // dismiss the open territory card. Place labels may sit off their marker.
      const px=hit?.x??x,py=hit?.y??y;
      let region;
      if(layers.regions)for(let i=areas.length-1;i>=0;i--){
        if(ctx.isPointInPath(areas[i].path,px,py,'evenodd')){region=areas[i].item;break;}
      }
      let found=hit;
      ctx.lineWidth=Math.max(4,Math.min(8,view.zoom+3));
      if(!found&&layers.rivers)for(const f of channels){if(ctx.isPointInStroke(f.path,x,y)){found=f;break;}}
      if(!found&&layers.rivers)for(const f of lakeAreas){if(ctx.isPointInPath(f.path,x,y,'evenodd')){found=f;break;}}
      ctx.restore();
      if(found){
        const {item,type,name}=found;
        return {item,type,name,region,x,y,...ll,...(Number.isFinite(item.lon)&&Number.isFinite(item.lat)?{lon:item.lon,lat:item.lat}:{})};
      }
      return region?{type:'region',item:region,name:region.name,x,y,...ll}:{type:'surface',x,y,...ll};
    }
    const eventKey=new AbortController(),on=(el,name,fn,opts={})=>el.addEventListener(name,fn,{...opts,signal:eventKey.signal});
    const pointers=new Map();let dragged=false,wheelStop=0;
    function center(){const [a,b]=pointers.values();return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2}:a;}
    function span(){const [a,b]=pointers.values();return b?Math.hypot(a.x-b.x,a.y-b.y):0;}
    // A degree of longitude becomes much shorter near a pole. Bound the
    // rotation there by the scale of the visible cap, not a fixed latitude.
    function longitudeScale(){return Math.max(Math.min(.22,1/view.zoom),Math.cos(view.lat*RAD));}
    function drag(dx,dy,zoom=view.zoom){
      apply(view.lon-dx*DEG/view.radius/longitudeScale(),view.lat+dy*DEG/view.radius,zoom);
    }
    function zoomAt(x,y,factor,fromX=x,fromY=y){
      const zoom=clamp(view.zoom*factor,minZoom,maxZoom);
      if(zoom===view.zoom&&x===fromX&&y===fromY)return;
      const before=unproject(fromX,fromY);
      const radius=radiusAt(zoom);
      const sx=(x-view.cx)/radius,sy=(view.cy-y)/radius,r2=sx*sx+sy*sy;
      if(!before||r2>=1){drag(x-fromX,y-fromY,zoom);return;}
      // Solve the inverse orthographic projection for the camera latitude.
      // Pick the nearest branch around a pole to keep the same geographic
      // point under an off-centre cursor even when the globe crosses ±180°.
      const sz=Math.sqrt(1-r2),tilt=Math.atan2(sy,sz);
      const sine=Math.sin(before.lat*RAD)/Math.hypot(sy,sz);
      // A parallel smaller than the new horizontal offset cannot reach
      // the requested point without camera roll. Avoid a 90° pole flip.
      if(Math.abs(sine)>1+1e-12){drag(x-fromX,y-fromY,zoom);return;}
      const a=Math.asin(clamp(sine,-1,1));
      const first=a-tilt,other=(a>=0?Math.PI:-Math.PI)-a-tilt;
      const current=view.lat*RAD;
      const lat=clamp(Math.abs(other-current)<Math.abs(first-current)?other:first,-Math.PI/2,Math.PI/2);
      const offset=Math.atan2(sx,Math.cos(lat)*sz-Math.sin(lat)*sy);
      apply(before.lon-offset*DEG,lat*DEG,zoom);
    }
    canvas.style.touchAction='none';canvas.style.cursor='grab';overlay.style.pointerEvents='none';
    if(!canvas.hasAttribute('tabindex'))canvas.tabIndex=0;
    on(canvas,'pointerdown',e=>{
      if(e.button!==0)return;stop();const p=at(e);
      if(!pointers.size)dragged=false;else dragged=true;
      pointers.set(e.pointerId,{...p,ox:p.x,oy:p.y});canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing';busy=true;
    });
    on(canvas,'pointermove',e=>{
      const last=pointers.get(e.pointerId);if(!last)return;
      const p=at(e);
      const prev=center(),length=span();pointers.set(e.pointerId,{...last,...p});
      if(Math.hypot(last.ox-p.x,last.oy-p.y)>4)dragged=true;
      if(!dragged)return;
      if(pointers.size===2){
        const n=center(),distance=span();
        zoomAt(n.x,n.y,length>1&&distance>1?distance/length:1,prev.x,prev.y);
      }
      else if(pointers.size===1)drag(p.x-last.x,p.y-last.y);
    });
    on(canvas,'pointerup',e=>{
      if(!pointers.has(e.pointerId))return;const p=at(e);pointers.delete(e.pointerId);
      if(!dragged&&!pointers.size){
        const hit=pick(p.x,p.y);
        selected=hit;
        if(hit?.type==='region')setSelectedRegion(hit.item);
        else if(hit?.region!==selectedRegion)setSelectedRegion(null);
        onPick(hit);
      }
      if(!pointers.size){busy=false;canvas.style.cursor='grab';}queue(false,true);
    });
    function cancelPointer(e){
      if(!pointers.delete(e.pointerId))return;
      dragged=true;
      if(!pointers.size){busy=false;canvas.style.cursor='grab';queue(false,true);}
    }
    on(canvas,'pointercancel',cancelPointer);
    on(canvas,'lostpointercapture',cancelPointer);
    on(canvas,'wheel',e=>{
      e.preventDefault();stop();busy=true;const p=at(e);
      const unit=e.deltaMode===1?18:e.deltaMode===2?view.height:1;
      zoomAt(p.x,p.y,Math.exp(-clamp(e.deltaY*unit,-240,240)*.0021));
      wheelStop=setTimeout(()=>{if(!pointers.size&&!anim){busy=false;queue(false,true);}},130);
    },{passive:false});
    on(canvas,'dblclick',e=>{const p=at(e),ll=unproject(p.x,p.y);if(ll)focus(ll.lon,ll.lat,view.zoom<1.8?3.3:view.zoom*1.65);});
    on(canvas,'keydown',e=>{
      const step=9/view.zoom;
      switch(e.key){
        case 'ArrowLeft':focus(view.lon-step/longitudeScale(),view.lat,view.zoom,false);break;
        case 'ArrowRight':focus(view.lon+step/longitudeScale(),view.lat,view.zoom,false);break;
        case 'ArrowUp':focus(view.lon,view.lat+step,view.zoom,false);break;
        case 'ArrowDown':focus(view.lon,view.lat-step,view.zoom,false);break;
        case '+':case '=':zoomBy(1.4);break;
        case '-':zoomBy(1/1.4);break;
        case 'Home':reset();break;
        default:return;
      }
      e.preventDefault();
    });
    const ro=new ResizeObserver(resize);ro.observe(canvas);
    if(framing)ro.observe(framing);
    const elementResize=new ResizeObserver(invalidateObstacles);
    const elementChange=new MutationObserver(invalidateObstacles);
    for(const el of obstacles){
      elementResize.observe(el);
      elementChange.observe(el,{attributes:true,attributeFilter:['class','hidden','style','open']});
    }
    on(window,'resize',invalidateObstacles);
    const detail=options.detailTexture;
    const bounds=options.detailBounds||detail?.bounds||[75,15,135,55];
    const detailSpec={bounds,projection:detail?.projection||'equirectangular'};
    function detailInView(){
      if(!detail||view.zoom<1.7)return false;
      // Sample the primary map area. On wide monitors the peripheral strip
      // beyond the focused region should not initiate a regional download.
      const width=Math.min(focusWidth,focusHeight*1.6);
      let samplesInside=0;
      for(let row=0;row<5;row++)for(let col=0;col<7;col++){
        const p=unproject(view.cx+width*((col+.5)/7-.5),view.cy+focusHeight*((row+.5)/5-.5));
        if(p&&p.lon>bounds[0]&&p.lon<bounds[2]&&p.lat>bounds[1]&&p.lat<bounds[3]){
          if(++samplesInside>=2)return true;
        }
      }
      return false;
    }
    let detailTimer=0;
    function scheduleDetail(){
      if(requests.detail!=='idle'||requests.world==='loading')return;
      clearTimeout(detailTimer);
      if(!busy&&detailInView())detailTimer=setTimeout(()=>{
        if(!busy&&detailInView())startTexture('detail');
      },200);
    }
    const sources={preview:options.previewTexture,world:options.texture,detail:detail?.src||detail};
    const requests={preview:'idle',world:'idle',detail:'idle'};
    let upgradesEnabled=!options.deferTextureUpgrades;
    function startTextureUpgrades(){
      if(canceled||upgradesEnabled)return;
      upgradesEnabled=true;
      queue(false,false);
    }
    const cleanups=new Map();
    view.textureQuality='none';view.textureError='';
    function updateTextureStatus(){
      const failed=key=>!sources[key]||requests[key]==='failed';
      let error='';
      if(!view.ready){
        if(failed('preview')&&failed('world'))error='base';
        else if(requests.preview==='slow'||requests.world==='slow')error='slow';
      }else if(sources.world&&requests.world==='failed')error='upgrade';
      else if(requests.detail==='failed'&&detailInView())error='detail';
      view.textureError=error;
      if(error)canvas.dataset.error='texture';else delete canvas.dataset.error;
    }
    function startTexture(key){
      const src=sources[key];
      if(!src||requests[key]!=='idle'||canceled)return;
      requests[key]='loading';
      const ownImage=typeof src==='string', img=ownImage?new Image():src;
      const avif=ownImage && options.avifTextures?.[key];
      let preferred;
      let active=true;
      const timer=setTimeout(()=>{
        requests[key]='slow';
        if(key==='preview'&&!view.ready)startTexture('world');
        queue(true,false);
      },15000);
      function cleanup(){
        active=false;clearTimeout(timer);cleanups.delete(key);
        img.removeEventListener?.('load',accept);img.removeEventListener?.('error',failed);
      }
      function failed(){
        if(!active||canceled)return;
        if(preferred && img.currentSrc===new URL(avif,document.baseURI).href){
          preferred.remove();preferred=null;
          return; // The picture element now chooses its original WebP source.
        }
        cleanup();requests[key]='failed';
        if(key==='preview')startTexture('world');
        queue(true,false);
      }
      function accept(){
        if(!active||canceled)return;
        if(key!=='preview'||view.textureQuality!=='full'){
          const index=key==='detail'?1:0, spec=index?detailSpec:{};
          if(!(img.naturalWidth||img.width)||!(img.naturalHeight||img.height)){failed();return;}
          try{renderer.image(img,index,spec);}catch{failed();return;}
          loaded[index]={img,spec};
          if(index)view.detailReady=true;
          else {view.ready=true;view.textureQuality=key==='world'?'full':'preview';}
        }
        cleanup();requests[key]='done';queue(true,true);
      }
      cleanups.set(key,()=>{
        cleanup();
        if(ownImage){img.removeAttribute('src');preferred?.remove();}
      });
      if(ownImage||img.complete===false){
        img.addEventListener('load',accept);img.addEventListener('error',failed);
        if(ownImage){
          img.fetchPriority=key==='preview'?'high':'low';
          if(avif){
            const picture=document.createElement('picture');
            preferred=document.createElement('source');
            preferred.type='image/avif';preferred.srcset=avif;
            picture.append(preferred,img);
          }
          img.src=src;
        }
      }else accept();
    }
    function retryTextures(){
      relief?.retry();
      for(const key of ['preview','world','detail']){
        if(!['failed','slow'].includes(requests[key]))continue;
        if(key==='preview'&&view.ready||key==='detail'&&!detailInView())continue;
        cleanups.get(key)?.();requests[key]='idle';startTexture(key);
      }
      queue(true,false);
    }
    resize();
    startTexture(sources.preview?'preview':'world');
    // A stalled preview must not prevent the full map from recovering the first paint.
    const worldTimer=upgradesEnabled?setTimeout(()=>startTexture('world'),1600):0;
    if(relief){
      on(window,'online',retryTextures);
      // Cancel the old document's tile fetches before navigating. Reuse its
      // texture cache if the browser restores the page from history.
      const suspend=()=>relief.suspend();
      const resume=()=>{if(!document.hidden){relief.resume();queue(true,false);}};
      on(window,'pagehide',suspend);
      on(window,'pageshow',resume);
      on(document,'visibilitychange',()=>document.hidden?suspend():resume());
      if(document.hidden)suspend();
    }
    on(surface,'webglcontextlost',e=>{e.preventDefault();});
    on(surface,'webglcontextrestored',()=>{
      renderer=glRenderer(surface);loaded.forEach(({img,spec},i)=>renderer.image(img,i,spec));queue(true,true);
    });
    return {
      setTravelLabel,setFrame,setLayers,setSelectedRegion,setChannelMarkers,setCallbacks,updatePhysical,startTextureUpgrades,
      focus,zoomBy,reset,resize,project,unproject,getView,pick,retryTextures,
      select(item,type='place'){
        selected=item?{item,type}:null;
        if(type==='region')setSelectedRegion(item);
        queue(false,false);
      },
      destroy(){
        canceled=true;stop();cancelAnimationFrame(pending);clearTimeout(wheelStop);clearTimeout(worldTimer);clearTimeout(detailTimer);
        relief?.destroy();
        for(const cancel of cleanups.values())cancel();
        ro.disconnect();elementResize.disconnect();elementChange.disconnect();eventKey.abort();
      }
    };
  }
  createAtlasGlobe.maxZoom=60;
  window.createAtlasGlobe=createAtlasGlobe;
})();
