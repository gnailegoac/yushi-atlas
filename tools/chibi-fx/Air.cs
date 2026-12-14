using System;
using System.Runtime.CompilerServices;
using System.Threading.Tasks;

static partial class Film {
    // Periodic 3-D density lattice. Successive scales move in different wind
    // layers. Sampling the third axis changes the eddy shapes as they travel.
    static readonly float[] lattice=new float[64*64*64];
    static void InitNoise() {
        Random rnd=new Random(27945);
        for(int i=0;i<lattice.Length;i++)lattice[i]=(float)rnd.NextDouble();
    }
    [MethodImpl(Inline)]
    static unsafe float N(float x,float y,float z) {
        x+=1024;y+=1024;z+=1024;
        int i=(int)x,j=(int)y,k=(int)z;
        x-=i;y-=j;z-=k;
        x=x*x*(3-2*x);y=y*y*(3-2*y);z=z*z*(3-2*z);
        int a=i&63,b=(i+1)&63,c=(j&63)<<6,d=((j+1)&63)<<6;
        fixed(float* tex=lattice) {
            float* u=tex+((k&63)<<12),v=tex+(((k+1)&63)<<12);
            return Lerp(
                Lerp(Lerp(u[c+a],u[c+b],x),Lerp(u[d+a],u[d+b],x),y),
                Lerp(Lerp(v[c+a],v[c+b],x),Lerp(v[d+a],v[d+b],x),y),z);
        }
    }
    const int NX=W/4,NY=H/4,Pitch=NX+1;
    static readonly float[] mask=new float[NX*NY],hot=new float[NX*NY];
    static readonly float[] extinction=new float[Pitch*(NY+1)],radiance=new float[Pitch*(NY+1)];
    static readonly float[] flames=new float[Pitch*(NY+1)];
    static readonly float[] tongues=new float[(W/2+1)*(H/2+1)];
    static float waterLine=430;
    static int left,right;
    static float haze,hr,hg,hb,water;
    // Delimit the river from the framing of the supplied plate. Haze colour
    // is the scattered ambient light; distances here are in picture pixels.
    static void SetShot() {
        left=0;right=W;water=1;
        switch(shot) {
        case 0: Look(438,.21f,186,191,198);water=.82f;break;
        case 1: Look(H,t<9?.33f:.14f,207,166,116);break;
        case 2: Look(t<9?454:H,.20f,207,219,228);break;
        case 3: Look(H,.105f,221,165,90);break;
        case 4:
            if(t<9)Look(541,.26f,145,169,184);
            else {Look(380,.13f,192,203,210);water=.43f;right=523;}
            break;
        case 5:
            if(burning) Look(hero?478:452,.37f,39,44,52);
            else Look(526,.18f,109,116,143);
            break;
        case 6: Look(H,.175f,150,167,182);break;
        case 7: Look(509,.23f,178,179,165);break;
        case 8: Look(H,t<9?.33f:.14f,214,185,145);break;
        default: Look(263,.14f,232,206,166);water=.51f;break;
        }
        for(int x=0;x<W;x++){
            float lo=waterLine,hi=H+100;
            if(shot==0) {
                lo=471+.129f*x;
                hi=x<185?465+Math.Max(0,x-134)*2:
                   x<448?636-.08f*x:603+.49f*(x-448);
            }
            if(shot==2 && t<9)lo=Math.Max(458,570-x*.115f);
            if(shot==4 && t>=9) {
                lo=x<327?416:382;
                hi=587-x*.26f;
            }
            if(shot==5 && !burning)lo=x<584?566:526;
            if(shot==9) {
                lo=x<443?551-.254f*x:x<670?414-.155f*(x-443):
                    x<943?350-.165f*(x-670):x<1105?291:291+.61f*(x-1105);
                if(x>1129)hi=732-.38f*(x-1129);
            }
            surfaceTop[x]=lo;surfaceBottom[x]=hi;
        }
    }
    static readonly float[] surfaceTop=new float[W],surfaceBottom=new float[W];
    static void Look(int y,float depth,int r,int g,int b) {
        waterLine=y;haze=depth;hr=r;hg=g;hb=b;
    }
    // Integrate emission from warm bright zones. The input image is never
    // resampled for display. This small light field only seeds the new volume.
    static unsafe void LocateFire() {
        fixed(byte* src=rgb) {
            for(int y=0;y<NY;y++)for(int x=0;x<NX;x++) {
                byte* a=src+(y*W+x)*12;
                float l=0;
                for(int j=0;j<4;j++) {
                    byte* p=a+j*3*W;
                    for(int i=0;i<4;i++,p+=3) {
                        float r=p[0],g=p[1],b=p[2];
                        l+=Sat((r-146)*.012f)*Sat((r-b-40)*.016f)*Sat((g-47)*.012f);
                    }
                }
                mask[y*NX+x]=l*(1f/16)*Sat((waterLine+14-y*4)*.045f);
            }
        }
        // Separable, upwind spread of the light source, leaving dark spars clear.
        for(int y=0;y<NY;y++) {
            int p=NX*y;
            float s=0;
            for(int x=0;x<NX;x++) {s=Lerp(s,mask[p+x],.31f);hot[p+x]=s;}
            s=0;
            for(int x=NX-1;x>=0;x--) {
                s=Lerp(s,mask[p+x],.39f);
                hot[p+x]=(s+hot[p+x])*.5f;
            }
        }
        for(int x=0;x<NX;x++) {
            float s=0;
            for(int y=NY-1;y>=0;y--) {
                int p=y*NX+x;
                s=Lerp(s,hot[p],.14f);
                hot[p]=.66f*s+.34f*hot[p];
            }
        }
    }
    static void Atmosphere() {
        Parallel.For(0,NY+1,pool,j=>{
            float y=j*4;
            float band=Sat(1-Math.Abs(y-(waterLine-50))/309);
            if(shot==1)band=Sat(1-Math.Abs(y-412)/288);
            if(shot==3)band=Sat(1-y/624);
            if(shot==6)band=.44f+.56f*Sat(1-Math.Abs(y-370)/340);
            if(shot==8 && t<9)band=Sat(1-Math.Abs(y-501)/134);
            float drift=burning?48*t:wind*(shot==1?2.8f:shot==6?2.5f:1.25f);
            for(int i=0;i<=NX;i++) {
                float x=i*4;
                int p=j*Pitch+i;
                float u=x*.008f,v=y*.015f;
                float swirl=N(u-.008f*drift,v,.32f*t)-.5f;
                float soot=0,fire=0,illum=0;
                if(burning) {
                    int bx=i==NX?NX-1:i,by=j==NY?NY-1:j;
                    int m=by*NX+bx;
                    float source=hot[m];
                    if(hero)source*=Sat((x-632)/42)*Sat((455-y)/49);
                    if(source>.002f) {
                        float a=x*.045f-3.3f*t+1.62f*swirl;
                        float b=y*.027f+6.24f*t;
                        float curl=N(a,b,t*1.48f);
                        float filament=N(a*2.45f+2.91f*curl,b*1.94f+curl,t*3.91f);
                        float plasma=.48f*curl+.34f*filament+.18f*N(6.1f*a+2*filament,4.6f*b,9*t);
                        fire=source*(.36f+.72f*flare)*(plasma-.46f)*5.9f;
                        illum=.16f*source*(plasma+.63f);
                    }
                    float dx=5+swirl*12;
                    // March through five strata of smoke. Broad eddies move
                    // downwind while small billows rise faster from the deck.
                    float trans=1;
                    for(int k=0;k<5;k++) {
                        int sy=by+9+18*k;
                        float sx=bx-dx*(k+1);
                        if(sy>=NY || sx<0 || sx>=NX-1)continue;
                        int idx=sy*NX+(int)sx;
                        float seed=Lerp(hot[idx],hot[idx+1],sx-(int)sx);
                        if(seed<.009f)continue;
                        float a=(x-drift)*.012f+k*10+swirl,b=(y+46*t)*.014f;
                        float d=N(a,b,.61f*t);
                        d=.54f*d+.29f*N(a*2.3f+d,b*2.2f,.91f*t)+.17f*N(a*5,b*5+d,1.6f*t);
                        float density=Sat((d-.26f)*2.5f)*Sat(seed*2)*.39f;
                        illum+=density*trans*(k==0?.78f:.17f)*flare;
                        trans*=1-density;
                    }
                    soot=1-trans;
                    if(hero) {
                        // The rising smoke column fans out in the upper wind.
                        // Extinction is strongest in the front of each billow,
                        // with orange scattering on its lower surface.
                        float plume=Sat((x-635-y*.33f)*.004f)*Sat((379-y)*.008f);
                        if(plume>0) {
                            float a=(x-drift)*.007f+swirl,b=(y+49*t)*.009f;
                            float cloud=N(a,b,.32f*t);
                            float detail=N(a*2.8f+cloud,b*2.5f+swirl,.52f*t);
                            float ash=.54f*cloud+.30f*detail+.16f*N(a*6,b*7+detail,.92f*t);
                            float dense=S((ash-.23f)*1.7f);
                            soot+=(1-soot)*dense*plume*.72f;
                            illum+=(1-dense)*plume*(.12f+.42f*Sat(y*.004f))*flare;
                        }
                    }
                    band=.2f;
                }
                if(shot==0 || shot==7 || shot==9 || (shot==8 && t<9)) {
                    // Clouds briefly open between the sun and its reflection.
                    float sx=shot==8?96:shot==9?849:259;
                    float slope=shot==8?.41f:shot==9?-.077f:shot==0?.17f:.74f;
                    float ray=(x-sx-y*slope+drift*.51f)*.019f;
                    float shaft=N(ray,5.2f,.2f*t)*.67f+N(ray*2.1f,7,.4f*t)*.33f;
                    illum=Sat(1-Math.Abs(x-sx-y*slope)/402)*Sat(1-Math.Abs(y-278)/428)
                        *(.05f+.39f*shaft*shaft);
                }
                if(shot==5 && !burning) {
                    float veil=N((x+42*t)*.005f,y*.06f,.09f*t);
                    float rim=Sat(1-Math.Abs(y-215)/150)*Sat(1-Math.Abs(x-767)/376);
                    illum=rim*.51f*(.59f*veil+.43f*N((x+42*t)*.011f,y*.051f,.08f*t));
                }
                if((shot==1&&t>=9)||(shot==2&&t>=9)||(shot==3&&t>=10)) {
                    float sx=shot==1?351:shot==2?696:994;
                    float sy=shot==1?245:shot==2?331:147;
                    float dx=x-sx,dy=y-sy;
                    float wide=shot==2?435:328;
                    float beam=Sat(1-Math.Abs(dx)/wide)*Sat(1-Math.Abs(dy)/wide);
                    float shaft=N((dx+dy*.39f)*.017f+.55f*t,y*.0017f,.44f*t);
                    illum=beam*(.055f+(shot==2?.58f:.3f)*shaft*shaft);
                }
                if(shot==3 && t<10) {
                    // The glowing lamp and incense vapour move independently
                    // of the slow settling dust in the room.
                    float dx=x-lampX,dy=y-lampY;
                    float halo=838/(dx*dx+dy*dy+1165);
                    illum=halo*(.26f+.43f*flare+.29f*Sin(11.8f*t));
                    float rise=lampY+43-y;
                    if(rise>0) {
                        float r=rise*.013f;
                        float puff=N(x*.009f,y*.018f+1.26f*t,.48f*t);
                        float centre=lampX+254+rise*.045f*Sin(2*r+.66f*t)+
                            .24f*rise*(puff-.5f);
                        float dist=Math.Abs(x-centre)/(6+rise*.18f);
                        if(dist<2) {
                            float ink=N(x*.049f,y*.026f+1.8f*t+puff,.77f*t);
                            float alpha=S((1.52f-dist)*.72f)*S(rise/52)*S((440-rise)/190);
                            illum+=.51f*alpha*ink;
                        }
                    }
                }
                float a0=(x-drift)*.0043f+swirl*.68f;
                float b0=y*.0091f+swirl*.61f;
                float fog=.48f*N(a0,b0,t*.146f)+.29f*N(a0*2.43f,b0*1.72f,t*.24f)+
                          .16f*N(a0*4.77f,b0*3.9f,.5f*t)+.07f*N(a0*11,b0*7.4f,.6f*t);
                float tau=band*haze*S((fog-.26f)*2.33f);
                extinction[p]=tau+(1-tau)*soot;
                radiance[p]=illum;
                flames[p]=fire;
            }
        });
        if(hero) Plumes();
    }
    // Trace short, slanted paths down through the emissive volume to the
    // light field. The source is recomputed for the current shot, so tongues
    // still track small changes of perspective on the deck.
    static void Plumes() {
        Parallel.For(62,217,pool,j=>{
            float y=j*2;
            for(int i=320;i<593;i++) {
                float x=i*2;
                float a=x*.035f-3.55f*t,b=y*.024f+5.6f*t;
                float curl=N(a,b,1.6f*t);
                float eddy=N(2.21f*a+curl*2.2f,1.84f*b,3.1f*t)-.5f;
                float windX=.54f+.29f*Sin(x*.01f)+.53f*eddy+curl*.29f;
                float path=0;
                for(int k=0;k<4;k++) {
                    float rise=4.4f+4.95f*k;
                    float sx=x*.25f-rise*windX;
                    int idx=(j/2+(int)rise)*NX+(int)sx;
                    float temp=Lerp(hot[idx],hot[idx+1],sx-(int)sx);
                    path+=temp*(1-.21f*k);
                }
                float density=.52f*curl+.28f*(.5f+eddy)+.20f*N(a*6+eddy,b*5,6*t);
                float gain=S((density-.36f+.125f*path)*2.56f);
                float edge=S((x-645)/64)*S((1190-x)/50)*S((414-y)/81)*S((y-130)/92);
                tongues[j*(W/2+1)+i]=gain*Sat(path*1.7f)*edge*flare;
            }
        });
    }
    [MethodImpl(Inline)] static float Bilinear(float[] a,int p,float u,float v) {
        return Lerp(Lerp(a[p],a[p+1],u),Lerp(a[p+Pitch],a[p+Pitch+1],u),v);
    }
    static unsafe void Shade(int y0) {
        bool night=burning;
        fixed(byte* pixels=rgb) {
            for(int y=y0;y<y0+8;y++) {
                float v=(y&3)*.25f;
                int iy=(y>>2)*Pitch;
                byte* dst=pixels+3*W*y;
                float near=Sat((y-waterLine)/(shot==9?486:254)),span=1/(.34f+near);
                float wy=68*near/(.53f+near);
                float waveTime=t*(1.34f+near*.41f),windage=t*.99f;
                for(int x=0;x<W;x++,dst+=3) {
                    int p=iy+(x>>2);
                    float u=(x&3)*.25f;
                    float fog=Bilinear(extinction,p,u,v),gain=(1-fog)*light;
                    float r=dst[0],g=dst[1],b=dst[2];
                    float rr=r*gain+hr*fog,gg=g*gain+hg*fog,bb=b*gain+hb*fog;
                    if(night) {
                        float heat=Bilinear(flames,p,u,v);
                        float glow=Bilinear(radiance,p,u,v);
                        float tone=Sat(heat)*(.085f+.89f*Sat((r-36)/112));
                        float dim=1-.41f*Sat(-heat);
                        rr=rr*dim+glow*105+tone*(264-rr);
                        gg=gg*dim+glow*38+tone*(258-gg)*.84f;
                        bb=bb*dim+glow*4+tone*(200-bb)*.54f;
                        if(hero && x>646 && x<1170 && y>130 && y<414) {
                            const int pitch=W/2+1;
                            int k=(y>>1)*pitch+(x>>1);
                            float tx=(x&1)*.5f,ty=(y&1)*.5f;
                            float fire=Lerp(Lerp(tongues[k],tongues[k+1],tx),
                                Lerp(tongues[k+pitch],tongues[k+pitch+1],tx),ty);
                            float blend=fire*(.25f+.72f*Sat((r-50)/86));
                            rr+=blend*(315-rr);
                            gg+=blend*(71+160*fire-gg*.77f);
                            bb+=blend*(11+93*fire-bb*.67f);
                        }
                    }
                    if(shot==0 || shot==7 || shot==9 || shot==3 || ((shot==1||shot==2)&&t>=9) || (shot==8 && t<9)){
                        float lightBeam=Bilinear(radiance,p,u,v);
                        rr+=(255-rr)*lightBeam*.73f;
                        gg+=(218-gg)*lightBeam*.52f;
                        bb+=(184-bb)*lightBeam*.37f;
                    }
                    if(shot==1 && t>=9 && y>518 && y<671 && x>281 && x<547) {
                        float pool=Sat(1-Math.Abs(x-369)/97)*Sat(1-Math.Abs(y-593)/68);
                        float spec=N(x*.018f,y*.23f-t*1.51f,t*.7f);
                        float bounce=pool*(spec-.48f)*Sat((r-86)*.016f);
                        rr+=75*bounce;gg+=62*bounce;bb+=36*bounce;
                    }
                    if(shot==8 && t>=9 && x<700 && y<618 && r-g>19) {
                        float cloth=Sat((r-g-19)/29)*Sat((620-y)*.016f);
                        float fold=cloth*(N(x*.034f+.77f*t,y*.013f-1.24f*t,.54f*t)-.5f);
                        rr+=27*fold;gg+=12*fold;bb+=7*fold;
                    }
                    if(shot==4 && t>=9 && y>330 && x>542 && b>135 && r>90) {
                        float drop=Sat((b-135)*.018f)*Sat((r-90)*.016f);
                        float spec=S((N(x*.071f,y*.062f,t*.86f)-.55f)*3.5f);
                        rr+=drop*spec*67;gg+=drop*spec*62;bb+=drop*spec*54;
                    }
                    if(shot==5 && !burning) {
                        float veil=Bilinear(radiance,p,u,v);
                        rr+=veil*55;gg+=veil*13;bb+=veil*3;
                    }
                    if(near>0 && x>left && x<right && y>surfaceTop[x] && y<surfaceBottom[x]) {
                        // Perspective highlights sampled on a receding water
                        // plane with independent long swell and capillary waves.
                        float wx=(x-640)*.026f*span;
                        float a=N(wx-windage,wy+waveTime,.77f*t);
                        float c=N(2.45f*wx+windage,2.9f*wy-waveTime*2+a,1.08f*t);
                        float slope=.59f*(a-.5f)+.41f*(c-.5f);
                        float shine=Sat((slope-.225f)*6.9f);
                        float strength=Sat((y-surfaceTop[x])*.028f)*Sat((surfaceBottom[x]-y)*.028f)*water;
                        if(shot==9 && x>765 && x<931 && y>470 && y<620) {
                            strength*=1-Sat((82-Math.Abs(x-845))*.051f)*Sat((74-Math.Abs(y-550))*.056f);
                        }
                        float glint=(shine*shine*76+slope*11)*strength;
                        float shineGold=Sat((r-b+18)*.013f);
                        if(shot==9) {
                            float beam=Sat(1-Math.Abs(x-842)/164);
                            glint*=.45f+2.1f*beam;
                        }
                        if(shot==5 && !night) {
                            float band=Sat(1-Math.Abs(x-762)/(48+near*142));
                            float spec=S((c-.42f)*3.1f)*S((a-.26f)*2)*band*strength;
                            rr+=(248-rr)*spec*.92f;gg+=(114-gg)*spec*.69f;
                            bb+=(58-bb)*spec*.6f;glint*=.42f;
                        }
                        if(night) {
                            float spark=shineGold*strength;
                            float shimmer=slope*130*spark;
                            rr+=shimmer;
                            gg+=shimmer*.84f;bb+=shimmer*.42f;
                            glint*=.16f+.87f*shineGold;
                            float track=hero?S((x-614)*.003f):.47f;
                            float pools=S((a-.53f)*2.1f)*S((c-.49f)*2.6f);
                            float spec=pools*track*strength*(73+75*flare);
                            rr+=spec;gg+=spec*.44f;bb+=spec*.115f;
                        }
                        float variance=slope*.31f*strength;
                        rr+=glint+r*variance;gg+=glint*.94f+g*variance;bb+=glint*.79f+b*variance;
                    }
                    dst[0]=Byte(rr);dst[1]=Byte(gg);dst[2]=Byte(bb);
                }
            }
        }
    }
}
