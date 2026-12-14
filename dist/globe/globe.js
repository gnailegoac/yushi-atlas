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
    'uniform sampler2D world,detail; uniform vec2 resolution; uniform vec3 E,N,F;',
    'uniform float radius,hasDetail,detailMercator,zoom; uniform vec4 detailExtent;',
    'const float PI = 3.14159265359;',
    'vec4 premultiply(vec3 rgb,float alpha){return vec4(rgb*alpha,alpha);}',
    'float merc(float lat){return log(tan(0.7853981634+lat*0.00872664626));}',
    'void main(){',
    ' vec2 p=(gl_FragCoord.xy-resolution*.5)/radius;',
    ' float d=length(p); float dx=(d-1.)*radius;',
    ' if(dx>=24.){gl_FragColor=vec4(0.);return;}', // The halo falls below half an 8-bit alpha step here.
    ' if(d>=1.){float a=.24*exp(-dx/4.5);gl_FragColor=premultiply(vec3(.34,.59,.68),a);return;}',
    ' float z=sqrt(max(0.,1.-d*d));vec3 normal=vec3(p,z);',
    ' vec3 geo=normalize(E*p.x+N*p.y+F*z);vec2 uv=vec2(atan(geo.z,geo.x)/(2.*PI)+.5,.5-asin(clamp(geo.y,-1.,1.))/PI);',
    ' vec3 base=texture2D(world,uv).rgb;',
    ' if(hasDetail>.5){vec2 ll=vec2((uv.x-.5)*360.,(.5-uv.y)*180.);',
    ' vec2 q=(ll-detailExtent.xy)/(detailExtent.zw-detailExtent.xy); q.y=1.-q.y;',
    ' if(detailMercator>.5)q.y=(merc(detailExtent.w)-merc(ll.y))/(merc(detailExtent.w)-merc(detailExtent.y));',
    ' if(all(greaterThan(q,vec2(0.)))&&all(lessThan(q,vec2(1.)))){',
    ' float edge=min(min(q.x,1.-q.x),min(q.y,1.-q.y));float weight=smoothstep(.0,.055,edge)*smoothstep(1.35,2.35,zoom);base=mix(base,texture2D(detail,q).rgb,weight);}}',
    ' float light=.76+.26*max(dot(normal,vec3(-.25,.32,.913)),0.);',
    ' vec3 color=base*light; float edge=pow(1.-z,3.4);color=mix(color,vec3(.47,.66,.70),edge*.40);',
    ' color+=vec3(.08,.14,.15)*pow(1.-z,10.);',
    ' gl_FragColor=premultiply(color,clamp(.5-dx,0.,1.));}'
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
        'vec2 dxuv=dFdx(uv),dyuv=dFdy(uv);dxuv.x-=floor(dxuv.x+.5);dyuv.x-=floor(dyuv.x+.5);vec3 base=texture2DGradEXT(world,uv,dxuv,dyuv).rgb;');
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
    const u=Object.fromEntries(['world','detail','resolution','E','N','F','radius','hasDetail','detailMercator','detailExtent','zoom'].map(name=>[name,gl.getUniformLocation(pg,name)]));
    const max=gl.getParameter(gl.MAX_TEXTURE_SIZE);
    let dh=false, detailSpec;
    function makeTexture(unit) {
      gl.activeTexture(gl.TEXTURE0+unit);const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([49,88,98,255]));
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return tex;
    }
    const tex=[makeTexture(0),makeTexture(1)];gl.uniform1i(u.world,0);gl.uniform1i(u.detail,1);
    function image(img,index,spec) {
      const width=img.naturalWidth||img.width,height=img.naturalHeight||img.height;
      // A minified global DEM needs prefiltered levels to keep mountain ridges from sparkling during rotation.
      const limit=Math.min(max,4096),pw=Math.min(limit,2**Math.round(Math.log2(width))),ph=Math.min(limit/2,2**Math.round(Math.log2(height)));
      let source=img;
      if(width!==pw||height!==ph) {
        source=document.createElement('canvas');source.width=pw;source.height=ph;
        const cx=source.getContext('2d');cx.imageSmoothingQuality='high';cx.drawImage(img,0,0,pw,ph);
      }
      const next=makeTexture(index);
      try{
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
        gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
        if(!index)gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
        if(gl.getError()!==gl.NO_ERROR)throw Error('Globe texture upload failed');
      }catch(error){
        gl.bindTexture(gl.TEXTURE_2D,tex[index]);gl.deleteTexture(next);throw error;
      }
      gl.deleteTexture(tex[index]);tex[index]=next;
      if(index){dh=true;detailSpec=spec;}
    }
    let drawnWidth=0,drawnHeight=0;
    function draw(v,c) {
      gl.viewport(0,0,el.width,el.height);gl.uniform2f(u.resolution,el.width,el.height);gl.uniform1f(u.radius,v.radius*el.width/v.width);
      gl.uniform3fv(u.E,c.e);gl.uniform3fv(u.N,c.n);gl.uniform3fv(u.F,c.f);
      gl.uniform1f(u.zoom,v.zoom);gl.uniform1f(u.hasDetail,dh?1:0);
      if(dh){gl.uniform4fv(u.detailExtent,detailSpec.bounds);gl.uniform1f(u.detailMercator,detailSpec.projection==='mercator'?1:0);}
      gl.drawArrays(gl.TRIANGLES,0,6);
      const resized=el.width!==drawnWidth||el.height!==drawnHeight;
      drawnWidth=el.width;drawnHeight=el.height;
      return resized;
    }
    return {draw,image};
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
      const w=Math.round(Math.min(busy?490:1040,el.width)),h=Math.max(1,Math.round(w*v.height/v.width));
      if(tiny.width!==w||tiny.height!==h){tiny.width=w;tiny.height=h;buffer=t.createImageData(w,h);}
      if(!buffer)buffer=t.createImageData(w,h);
      const data=buffer.data;data.fill(0);const r=v.radius*w/v.width,src=v.zoom<1.9?sources[0]?.overview:sources[0],detail=sources[1];
      const west=detail?.spec.bounds[0],south=detail?.spec.bounds[1],east=detail?.spec.bounds[2],north=detail?.spec.bounds[3];
      for(let y=Math.max(0,Math.floor(h/2-r));y<Math.min(h,Math.ceil(h/2+r));y++){
        const sy=(h*.5-y-.5)/r,xr=Math.sqrt(Math.max(0,1-sy*sy))*r;
        for(let x=Math.max(0,Math.floor(w/2-xr));x<Math.min(w,Math.ceil(w/2+xr));x++){
          const sx=(x+.5-w*.5)/r,sz=Math.sqrt(Math.max(0,1-sx*sx-sy*sy));
          const gx=c.e[0]*sx+c.n[0]*sy+c.f[0]*sz,gy=c.n[1]*sy+c.f[1]*sz,gz=c.e[2]*sx+c.n[2]*sy+c.f[2]*sz;
          const lon=Math.atan2(gz,gx)*DEG,lat=Math.asin(clamp(gy,-1,1))*DEG;
          const k=4*(y*w+x),light=.76+.26*Math.max(0,-.25*sx+.32*sy+.913*sz),rim=.4*(1-sz)**3.4;
          let source=src,u=lon/360+.5,vv=.5-lat/180;
          if(detail&&v.zoom>=2&&lon>west&&lon<east&&lat>south&&lat<north){
            source=detail;u=(lon-west)/(east-west);vv=(north-lat)/(north-south);
            if(detail.spec.projection==='mercator'){
              const m=l=>Math.log(Math.tan(Math.PI*.25+l*RAD*.5));vv=(m(north)-m(lat))/(m(north)-m(south));
            }
          }
          const offset=source?4*(Math.min(source.h-1,Math.floor(vv*source.h))*source.w+clamp(Math.floor(u*source.w),0,source.w-1)):0;
          for(let j=0;j<3;j++)data[k+j]=(source?source.data[offset+j]:60)*light*(1-rim)+[120,169,178][j]*rim;
          data[k+3]=255;
        }
      }
      t.putImageData(buffer,0,0);ctx.clearRect(0,0,el.width,el.height);ctx.drawImage(tiny,0,0,el.width,el.height);
    }
    return {image,draw};
  }

  function createAtlasGlobe(options) {
    const {canvas,overlay}=options;
    let {onMove=noop,onPick=noop}=options;
    let onTerrainSettled=options.onTerrainSettled;
    const home=options.home||[50,29,1];
    const view={lon:home[0],lat:home[1],zoom:home[2],width:1,height:1,cx:.5,cy:.5,radius:.46,ready:false,detailReady:false};
    const layers={regions:true,places:true,rivers:true,terrain:true};
    const frames=options.frames||[];
    const features=data=>data?.features||data||[];
    let terrain=options.terrainLabels||[],riverData=features(options.rivers),lakeData=features(options.lakes);
    // On iPad WebKit a resized, directly composited WebGL canvas can disappear even
    // while its drawing buffer still contains the globe. Present each changed base
    // frame through a 2D canvas, which also survives orientation changes.
    const iPad=/\biPad\b/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
    const surface=iPad?document.createElement('canvas'):canvas;
    let renderer=glRenderer(surface);
    const presentation=renderer&&iPad?canvas.getContext('2d'):null;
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
      return {lon:Math.atan2(g[2],g[0])*DEG,lat:Math.asin(clamp(g[1],-1,1))*DEG};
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
    function ringPath(fill,edge,ring){
      const points=ring.map(proj),hidden=points.findIndex(p=>p.z<0);
      if(!points.length)return false;
      if(hidden<0){
        const path=new Path2D();path.moveTo(points[0].x,points[0].y);
        for(let i=1;i<points.length;i++)path.lineTo(points[i].x,points[i].y);
        path.closePath();fill.addPath(path);edge.addPath(path);return true;
      }
      let a=points[hidden],first,exitPoint;
      for(let i=1;i<=points.length;i++){
        const b=points[(i+hidden)%points.length];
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
          const steps=Math.ceil(Math.max(Math.abs(dx)*Math.cos((lat+south)*.5*RAD),Math.abs(dy))/4);
          for(let j=1;j<steps;j++)result.push(geographic(west+dx*j/steps,south+dy*j/steps));
        }
        result.push(geographic(lon,lat));
      }
      return result;
    }
    function regionPath(region){
      const key=region.geometry||region;
      usedGeometries?.add(key);
      let cached=geometryCache.get(key);
      if(!cached){
        const g=polyGeometry(region),parts=g.type==='MultiPolygon'?g.coordinates:[g.coordinates];
        const polygons=parts.map(part=>{
          const rings=part.map(mapped),min=[1,1,1],max=[-1,-1,-1];
          for(const ring of rings)for(const p of ring)for(let i=0;i<3;i++){
            min[i]=Math.min(min[i],p[i]);max[i]=Math.max(max[i],p[i]);
          }
          return {rings,center:min.map((v,i)=>(v+max[i])/2),half:min.map((v,i)=>(max[i]-v)/2)};
        });
        cached={polygons};geometryCache.set(key,cached);
      }
      if(cached.version===projectionVersion)return cached.projected;
      const fill=new Path2D(),edge=new Path2D();
      let visible=false;
      for(const {rings,center,half} of cached.polygons){
        // Bounds in earth-centred Cartesian coordinates also cover date-line islands.
        const extent=axis=>half[0]*Math.abs(axis[0])+half[1]*Math.abs(axis[1])+half[2]*Math.abs(axis[2]);
        const depth=dot(center,cam.f),spread=extent(cam.f);
        if(depth+spread<0)continue;
        if(depth-spread>=0 && (Math.abs(dot(center,cam.e))-extent(cam.e)>view.width/(2*view.radius) ||
           Math.abs(dot(center,cam.n))-extent(cam.n)>view.height/(2*view.radius)))continue;
        for(const ring of rings)if(ringPath(fill,edge,ring))visible=true;
      }
      cached.version=projectionVersion;
      cached.projected=visible?{fill,edge}:null;
      return cached.projected;
    }
    const accents={'曹魏':'#edb078','蜀汉':'#8ccef2','孙吴':'#d59ac5','秦':'#fac286','赵':'#88afec','楚':'#68cdbc','燕':'#e2aac8','韩':'#d6a6ea','魏':'#f09d8c','齐':'#d5d77d'};
    function drawRegionFills(){
      areas=[]; if(!layers.regions)return;
      for(const item of frame.regions||[]){
        const paths=regionPath(item);if(!paths)continue;
        const path=paths.fill;
        ctx.fillStyle=rgb(accents[item.name]||item.color,.16);
        ctx.fill(path,'evenodd');
        if(item===selectedRegion){
          ctx.fillStyle='rgba(17,72,65,.23)';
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
      const width=clamp(1.21+view.zoom*.16,1.35,1.9);
      // Stroke shared edges together so adjoining territories have one consistent outline.
      ctx.strokeStyle='rgba(255,241,222,.80)';
      ctx.lineWidth=width+1.25;
      ctx.stroke(boundaries);
      ctx.strokeStyle='#672f50';
      ctx.lineWidth=width;
      ctx.stroke(boundaries);
      if(selectedPath){
        ctx.strokeStyle='#173e38';
        ctx.lineWidth=width+2.55;
        ctx.stroke(selectedPath);
        ctx.strokeStyle='#f4d7a0';
        ctx.lineWidth=width+.05;
        ctx.stroke(selectedPath);
      }
    }
    function riverName(feat){const p=feat.properties||{};return p.name_zh||p.nameZh||p.name||'';}
    function drawRivers(){
      channels=[];lakeAreas=[];if(!layers.rivers)return;
      for(const lake of lakeData){
        if(view.zoom<Number(lake.properties?.minZoom??1.55))continue;
        const paths=regionPath(lake);if(!paths)continue;
        ctx.fillStyle='rgba(68,108,124,.58)';ctx.fill(paths.fill,'evenodd');
        ctx.strokeStyle='rgba(64,99,111,.65)';ctx.lineWidth=.6;ctx.stroke(paths.edge);
        lakeAreas.push({path:paths.fill,item:lake,type:'lake',name:lake.properties?.name});
      }
      for(const feat of riverData){
        const pr=feat.properties||{},name=riverName(feat),origin=name+' '+(pr.name_en||'');
        const key=majorRiver.test(origin)||pr.major===true||pr.level===1||pr.hierarchy===1, second=secondaryRiver.test(origin)||pr.level===2||pr.hierarchy===2;
        const rank=Number(pr.rank||pr.scalerank||6);
        const minZoom=pr.minZoom??(key?0:second?1.45:rank<=2?1.6:rank<=4?2.85:4.1);
        if(view.zoom<minZoom)continue;
        let lines=traces.get(feat);
        if(!lines){const g=feat.geometry;if(!g||!['LineString','MultiLineString'].includes(g.type))continue;
          lines=(g.type==='LineString'?[g.coordinates]:g.coordinates).map(mapped);traces.set(feat,lines);}
        const path=new Path2D();
        for(const line of lines)linePath(path,line);
        const width=key?1.05:second?.79:.62;
        ctx.lineWidth=width*clamp(.72+view.zoom*.13,.82,1.38);
        ctx.strokeStyle=key?'rgba(63,104,123,.84)':second?'rgba(70,110,126,.72)':'rgba(76,112,126,.62)';
        ctx.stroke(path);
        channels.push({path,item:feat,type:'river',name});
      }
    }
    const intersects=(a,b)=>a.x<b.x+b.w+2&&a.x+a.w+2>b.x&&a.y<b.y+b.h+2&&a.y+a.h+2>b.y;
    function onSheet(b,p){
      if(b.x<4||b.y<4||b.x+b.w>view.width-4||b.y+b.h>view.height-4)return false;
      const furthestX=Math.max(Math.abs(b.x-view.cx),Math.abs(b.x+b.w-view.cx)),furthestY=Math.max(Math.abs(b.y-view.cy),Math.abs(b.y+b.h-view.cy));
      return p.z>.12&&Math.hypot(furthestX,furthestY)<view.radius-3;
    }
    function drawLabels(){
      const used=[],symbols=[],candidates=[];
      hits=[];const z=view.zoom,compact=view.width<550;
      const navigation=window.WORLD_NAVIGATION;
      const regions=frame.regions||[],mixed=regions.length>8;
      const overview=mixed && z<1.7;
      const space=overview?clamp((1.7-z)*40,0,28):0;
      const labelLimit=overview?Math.round((compact?9:18)*z*z):Infinity;
      let namedRegions=0;
      if(layers.regions)for(const r of regions){
        if(!r.label)continue;const p=project(...r.label);
        const active=r===selectedRegion, featured=eventRegions.has(r.name);
        candidates.push({
          item:r,name:r.name,type:'region',p,active,featured,priority:active?95:featured?85:70,
          importance:Math.log1p(navigation?.areaOf(r)??r.areaKm2??0)*Math.max(.35,p.z),
          size:clamp((compact?12:14)+z*1.65,13,24)-(mixed?1:0),weight:featured?700:640,
          ink:featured?'#ffd06a':active?'#ffebc6':'#fff6d5',halo:'rgba(48,42,30,.91)'
        });
      }
      if(layers.rivers||layers.terrain)for(const item of terrain){
        const isWater=/河流|水系|河道|湖泊/.test(item.kind||item.type||'');
        if(isWater?!layers.rivers:!layers.terrain)continue;
        const min=Math.max(Number(item.minZoom??(isWater?1.4:2.2)),isWater?1.35:item.name==='青藏高原'?0:1.55);
        if(z+.001<min)continue;
        const p=project(item.lon,item.lat);
        candidates.push({item,name:item.name,type:item.kind==='湖泊'?'lake':isWater?'river':'terrain',p,priority:isWater?50:40,size:clamp((compact?10.5:11.5)+z*.30,11,15),weight:550,
          importance:Number(item.priority||0),ink:isWater?'#365868':'#465442',halo:isWater?'rgba(242,238,220,.78)':'rgba(237,241,225,.91)'});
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
        const key={item,name:item.name,type:'place',p,capital,priority:picked?110:active?90:!regions.length?80:major?67:65,importance:5-(item.rank||3),size:clamp((compact?10.5:11.2)+z*.35,11,15),weight:550,ink:'#fffdfa',halo:'rgba(35,43,38,.95)'};
        if(z>=1.70||!regions.length||active||(item.world&&(overview?capital:major)))candidates.push(key);
      }
      for(const mark of symbols){
        const {p,radius:r,isSite,active,item}=mark;ctx.beginPath();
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
        used.push(box);
        hits.push({type:'event',item:event,name,x:p.x,y:p.y,box});
        candidates.push({item:event,name,type:'event',p,priority:85,size:clamp((compact?12:14)+z*1.65,13,24),weight:700,
          ink:'#ffd06a',halo:'rgba(48,42,30,.91)'});
      }
      for(const marker of channelMarkers){
        const p=project(...marker.location);
        if(!p.visible||p.z<.12)continue;
        const ink=marker.war?'#e8a58f':marker.event?'#f3d49d':'#9fcfdf';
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
        if(marker.selected){
          ctx.beginPath();ctx.arc(p.x,p.y,r+4,0,Math.PI*2);
          ctx.lineWidth=1.25;ctx.strokeStyle='#edf2e9';ctx.stroke();
        }
        const box={x:p.x-8,y:p.y-8,w:16,h:16};
        used.push(box);
        hits.push({type:'channel',item:marker,name:marker.label,x:p.x,y:p.y,box});
        const label={type:'channel',item:marker,name:marker.label,p,active:marker.selected,
          size:clamp((compact?11:13)+z*.6,12,18),weight:650,priority:marker.selected?120:94,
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
        const {p,name,size}=c;if(!p.visible||p.z<.105)continue;
        if(c.type==='region' && !c.active && !c.featured && namedRegions>=labelLimit)continue;
        let label=name;
        if(c.type==='region'&&z>1.1&&name.length<=3)label=Array.from(name).join('\u200a');
        ctx.font=c.weight+' '+size+'px '+font;
        const tw=ctx.measureText(label).width, th=size+1;
        const national={'曹魏':[[4,-5],[8,-12],[0,-16]],'蜀汉':[[-5,5],[-10,6],[-12,12]],'孙吴':[[7,5],[11,7],[10,13]]};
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
          const padX=c.active?5:1,padY=c.active?2:0;
          const box={x:x-tw/2-padX,y:y-th/2-padY,w:tw+padX*2,h:th+padY*2};
          if(!onSheet(box,p)||used.some(b=>intersects(box,b)))continue;
          let pins=0;
          for(const m of symbols){
            if(m.item===c.item||(overview&&c.type==='region'&&!m.active))continue;
            if(intersects(box,{x:m.p.x-2,y:m.p.y-2,w:4,h:4})){
              pins+=m.active?4:1;
              if(!c.active||c.type!=='region')break;
            }
          }
          // A selected territory gets the clearest available position even
          // when its seat and label anchor coincide on a small screen.
          if(pins===0 || (c.active&&c.type==='region'&&pins<fewestPins)){
            placement={x,y,box};fewestPins=pins;
          }
          if(pins===0)break;
        }
        if(!placement)continue;
        const {x,y,box}=placement;
        if(c.active){
          ctx.fillStyle='#183c37';
          ctx.beginPath();
          if(ctx.roundRect)ctx.roundRect(box.x,box.y,box.w,box.h,3);
          else ctx.rect(box.x,box.y,box.w,box.h);
          ctx.fill();
        }else{
          ctx.lineWidth=c.type==='region'?2.65:2.25;ctx.strokeStyle=c.halo;ctx.strokeText(label,x,y);
        }
        ctx.fillStyle=c.ink;ctx.fillText(label,x,y);
        if(c.type==='region')namedRegions++;
        used.push({x:box.x-space,y:box.y-space*.56,w:box.w+space*2,h:box.h+space*1.12});
        hits.push({type:c.type,item:c.item,name,x:p.x,y:p.y,box});
      }
    }

    function display(){
      pending=0;if(canceled)return;
      cam=camera(view.lon,view.lat);
      if(redrawBase&&view.ready){
        redrawBase=false;
        const resizedDrawingBuffer=renderer.draw(view,cam,busy);
        if(presentation){
          presentation.globalCompositeOperation='copy';
          presentation.drawImage(surface,0,0);
        }else if(resizedDrawingBuffer){
          // WebKit can attach a directly displayed WebGL surface just after drawing.
          queue(false,true);
        }
      }
      ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,view.width,view.height);
      ctx.lineCap=ctx.lineJoin='round';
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
    function apply(lon,lat,zoom){
      projectionVersion++;
      view.lon=wrap(lon);view.lat=clamp(lat,-89.6,89.6);view.zoom=clamp(zoom,.76,15);
      view.radius=Math.min(view.width,view.height)*.465*view.zoom;cam=camera(view.lon,view.lat);queue(true,true);
    }
    function resize(){
      const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);
      dpr=Math.min(2,Math.max(1,devicePixelRatio||1),4500/Math.max(w,h));
      const rw=Math.round(w*dpr),rh=Math.round(h*dpr);
      if(canvas.width!==rw||canvas.height!==rh){canvas.width=rw;canvas.height=rh;}
      if(presentation&&(surface.width!==rw||surface.height!==rh)){surface.width=rw;surface.height=rh;}
      if(overlay.width!==rw||overlay.height!==rh){overlay.width=rw;overlay.height=rh;}
      Object.assign(view,{width:w,height:h,cx:w*.5,cy:h*.5});apply(view.lon,view.lat,view.zoom);
    }
    function stop(){if(anim){cancelAnimationFrame(anim);anim=0;busy=false;}}
    function focus(lon,lat,z=view.zoom,animate=true){
      if(![lon,lat,z].every(Number.isFinite))return;
      stop();const z1=clamp(z,.76,15),lat1=clamp(lat,-89.6,89.6);
      if(!animate||window.matchMedia('(prefers-reduced-motion:reduce)').matches){apply(lon,lat1,z1);return;}
      const from=getView(),dl=wrap(lon-from.lon),t0=performance.now();
      const dur=clamp(440+Math.abs(dl)*2+Math.abs(z1-from.zoom)*18,470,860);
      busy=true;
      function advance(t){
        const raw=clamp((t-t0)/dur,0,1),k=raw*raw*(3-2*raw);
        if(raw>=1){anim=0;busy=false;apply(lon,lat1,z1);return;}
        apply(from.lon+dl*k,from.lat+(lat1-from.lat)*k,from.zoom*Math.exp(Math.log(z1/from.zoom)*k));
        anim=requestAnimationFrame(advance);
      }
      anim=requestAnimationFrame(advance);
    }
    function zoomBy(factor,animate=true){
      if(!(factor>0))return;focus(view.lon,view.lat,view.zoom*factor,animate);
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
    function drag(dx,dy){apply(view.lon-dx*DEG/view.radius/Math.max(.22,Math.cos(view.lat*RAD)),view.lat+dy*DEG/view.radius,view.zoom);}
    function zoomAt(x,y,factor){
      const before=unproject(x,y);apply(view.lon,view.lat,view.zoom*factor);
      const after=unproject(x,y);
      if(before&&after)apply(view.lon+wrap(before.lon-after.lon),view.lat+before.lat-after.lat,view.zoom);
    }
    canvas.style.touchAction='none';canvas.style.cursor='grab';overlay.style.pointerEvents='none';
    if(!canvas.hasAttribute('tabindex'))canvas.tabIndex=0;
    on(canvas,'pointerdown',e=>{
      if(e.button!==0)return;stop();const p=at(e);
      if(!pointers.size)dragged=false;else dragged=true;
      pointers.set(e.pointerId,{...p,ox:p.x,oy:p.y});canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing';busy=true;
    });
    on(canvas,'pointermove',e=>{
      const p=at(e),last=pointers.get(e.pointerId);if(!last)return;
      const prev=center(),length=span();pointers.set(e.pointerId,{...last,...p});
      if(Math.hypot(last.ox-p.x,last.oy-p.y)>4)dragged=true;
      if(!dragged)return;
      if(pointers.size===2){const n=center();if(length>1)zoomAt(n.x,n.y,span()/length);drag(n.x-prev.x,n.y-prev.y);}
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
    on(canvas,'pointercancel',e=>{pointers.delete(e.pointerId);dragged=true;if(!pointers.size){busy=false;canvas.style.cursor='grab';queue(false,true);}});
    on(canvas,'wheel',e=>{
      e.preventDefault();stop();busy=true;const p=at(e);
      zoomAt(p.x,p.y,Math.exp(-clamp(e.deltaY*(e.deltaMode===1?18:1),-240,240)*.0021));
      clearTimeout(wheelStop);wheelStop=setTimeout(()=>{busy=false;queue(false,true);},130);
    },{passive:false});
    on(canvas,'dblclick',e=>{const p=at(e),ll=unproject(p.x,p.y);if(ll)focus(ll.lon,ll.lat,view.zoom<1.8?3.3:view.zoom*1.65);});
    on(canvas,'keydown',e=>{
      const step=9/view.zoom;
      switch(e.key){
        case 'ArrowLeft':focus(view.lon-step,view.lat,view.zoom,false);break;
        case 'ArrowRight':focus(view.lon+step,view.lat,view.zoom,false);break;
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
    const detail=options.detailTexture;
    const bounds=options.detailBounds||detail?.bounds||[75,15,135,55];
    const detailSpec={bounds,projection:detail?.projection||'equirectangular'};
    function detailInView(){
      if(!detail||view.zoom<1.7)return false;
      // Sample the primary map area. On wide monitors the peripheral strip
      // beyond the focused region should not initiate a regional download.
      const width=Math.min(view.width,view.height*1.6);
      let samplesInside=0;
      for(let row=0;row<5;row++)for(let col=0;col<7;col++){
        const p=unproject(view.cx+width*((col+.5)/7-.5),view.height*(row+.5)/5);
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
    on(surface,'webglcontextlost',e=>{e.preventDefault();});
    on(surface,'webglcontextrestored',()=>{
      renderer=glRenderer(surface);loaded.forEach(({img,spec},i)=>renderer.image(img,i,spec));queue(true,true);
    });
    return {
      setFrame,setLayers,setSelectedRegion,setChannelMarkers,setCallbacks,updatePhysical,startTextureUpgrades,
      focus,zoomBy,reset,resize,project,unproject,getView,pick,retryTextures,
      select(item,type='place'){
        selected=item?{item,type}:null;
        if(type==='region')setSelectedRegion(item);
        queue(false,false);
      },
      destroy(){
        canceled=true;stop();cancelAnimationFrame(pending);clearTimeout(wheelStop);clearTimeout(worldTimer);clearTimeout(detailTimer);
        for(const cancel of cleanups.values())cancel();
        ro.disconnect();eventKey.abort();
      }
    };
  }
  window.createAtlasGlobe=createAtlasGlobe;
})();
