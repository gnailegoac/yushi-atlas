using System;

static partial class Film {
    struct Particle {
        public float x,y,z,d,seed,q;
        public Particle(Random rng) {
            x=(float)rng.NextDouble(); y=(float)rng.NextDouble();
            z=(float)rng.NextDouble(); d=(float)rng.NextDouble();
            seed=(float)rng.NextDouble(); q=(float)rng.NextDouble();
        }
    }
    static readonly Particle[] particles=new Particle[3200];
    static void InitParticles() {
        Random rng=new Random(88331);
        for(int i=0;i<particles.Length;i++) particles[i]=new Particle(rng);
    }

    // Project an optically soft line segment. Falloff across the segment
    // includes the shutter footprint. Negative values yield a silhouette.
    static unsafe void Stroke(float x,float y,float dx,float dy,float radius,
                              float power,float r,float g,float b) {
        int x0=Math.Max(0,(int)(x+Math.Min(0,dx)-radius));
        int x1=Math.Min(W-1,(int)(x+Math.Max(0,dx)+radius+1));
        int y0=Math.Max(0,(int)(y+Math.Min(0,dy)-radius));
        int y1=Math.Min(H-1,(int)(y+Math.Max(0,dy)+radius+1));
        if(x0>x1 || y0>y1 || power<.003f)return;
        float norm=1/(dx*dx+dy*dy+.0001f),scale=1/(radius*radius);
        fixed(byte* frame=rgb) {
            for(int j=y0;j<=y1;j++) {
                byte* p=frame+(j*W+x0)*3;
                float v=j-y;
                for(int i=x0;i<=x1;i++,p+=3) {
                    float u=i-x,s=Sat((u*dx+v*dy)*norm);
                    float a=u-s*dx,c=v-s*dy,w=1-(a*a+c*c)*scale;
                    if(w<0)continue;
                    float e=w*w*power*(1-.61f*s);
                    if(r<0) {
                        p[0]=Byte(p[0]*(1-e));p[1]=Byte(p[1]*(1-e));p[2]=Byte(p[2]*(1-e));
                    } else {
                        p[0]=Byte(p[0]+r*e);p[1]=Byte(p[1]+g*e);p[2]=Byte(p[2]+b*e);
                    }
                }
            }
        }
    }
    static void Sparks() {
        for(int i=0;i<1630;i++) {
            Particle p=particles[i];
            float depth=p.z*p.z*p.z,rate=.21f+.37f*p.q+.25f*depth;
            float life=Frac(t*rate+p.seed);
            float a=p.y*62+life*11;
            float baseX=hero?646+p.x*454:p.x*1460-160;
            float baseY=hero?394-(baseX-646)*.22f-62*p.d:waterLine-9-149*p.d;
            float x=baseX+life*(128+411*depth+163*p.y)+23*Sin(a)+13*Sin(4*t+baseY)*life;
            float rise=89+410*p.y+228*depth;
            float y=baseY-life*rise+73*life*life+18*Cos(.74f*a);
            if(y<-12 || x>W+16 || x<-16)continue;
            int m=Math.Max(0,Math.Min(NX-1,(int)(baseX/4)))+(int)(baseY/4)*NX;
            float power=S(life*10)*S((1-life)*3.4f)*(.55f+.37f*Sin(4*t+1.4f*a));
            power*=.085f+.79f*Sat(hot[m]*4)+.18f*depth;
            float speed=.009f*rate*(1+1.2f*depth);
            float dx=-speed*(128+411*depth+163*p.y+253*Cos(a));
            float dy=speed*(rise-146*life+146*Sin(.74f*a));
            float size=.97f+depth*.83f;
            if(p.z>.978f) {size+=4.1f;power*=.41f;}
            if(p.z>.52f)Stroke(x,y,0,0,4.8f*size,power*.15f,255,85,9);
            Stroke(x,y,dx,dy,size,power,350,157,42);
        }
    }
    static void Rain() {
        for(int i=0;i<3000;i++) {
            Particle p=particles[i];
            // A field of parallel falling drops in perspective. Close drops
            // approach the focal plane, cross quickly and produce long streaks.
            float z=Frac(p.seed-.078f*t),d=1/(.29f+z*2.38f);
            float x=(p.x-.5f)*1380;
            float v=386+157*p.q;
            float y=Frac(p.y+t*v/1980)*1980-990;
            float speed=.022f*d;
            float w=-106*gust;
            float px=640+(x+y*w/v)*d,py=315+y*d;
            float opacity=S(z*8)*S((1-z)*7)*(.17f+.19f*p.d);
            float size=.84f+.41f*d+1.53f*Sat((d-2.1f));
            Stroke(px,py,-w*speed,-v*speed,size,opacity,125,153,170);
            if(i<182) {
                float age=Frac(p.y+2.24f*t),xx=688+p.x*330,yy=473+p.z*247;
                float extent=(2+6*p.z)*age;
                float alpha=.27f*S(age*11)*S(1-age);
                Stroke(xx-extent,yy,extent*2,0,1,alpha,145,173,192);
                Stroke(xx,yy-age*(1-age)*36,-extent*.33f,1.8f,1.25f,alpha,179,202,216);
            }
        }
    }
    static void Birds(float height,float scale,int count,int direction) {
        for(int i=0;i<count;i++) {
            Particle p=particles[i];
            int rank=(i+1)/2,side=i%2==1?1:-1;
            float x=640+direction*((t-8)*94-rank*29+31*p.d+9*Cos(.89f*t+p.seed*5));
            float y=height+rank*side*7+17*p.y+11*Sin(t*.88f+.3f*i);
            float size=scale*(.62f+.49f*p.z)*(1+.24f*Sin(t*.22f));
            float a=Sin(t*7.3f+51*p.seed)*S(1.14f+Sin(t*1.61f+p.x))*.83f-.13f;
            float b=Sin(t*7.3f+51*p.seed-.85f)*.46f+a*.57f;
            if(x<-20||x>W+20)continue;
            float h=size*.6f;
            Stroke(x+size*.43f*direction,y,-size*direction,0,1.31f+.14f*size,.67f,-1,0,0);
            for(int s=-1;s<=1;s+=2) {
                float dx=s*h*Cos(a),dy=-h*Sin(a)+s*.24f*h;
                Stroke(x,y,dx,dy,1.45f,.73f,-1,0,0);
                Stroke(x+dx,y+dy,s*h*.74f*Cos(b)-.34f*h,-h*Sin(b),1.04f,.68f,-1,0,0);
            }
        }
    }
    static void Dust() {
        bool indoors=shot==3;
        for(int i=0;i<(indoors?220:391);i++) {
            Particle p=particles[i];
            float z=p.z*p.z,seconds=t*(1+3*z)*(indoors?.44f:1);
            float x=Frac(p.x+seconds*(indoors?.006f:.022f))*W+8*Cos(seconds+p.seed*8);
            float y=Frac(p.y-seconds*.005f)*H+7*Sin(seconds+19*p.q);
            float fade=S(y/125)*S((H-y)/125)*(.144f+.11f*Sin(t*1.66f+p.d*56));
            float size=1.5f+z*3.6f;
            Stroke(x,y,0,0,size,fade,212,180,105);
        }
    }
    static float lampX,lampY;
    static void FindLamp() {
        float w=1,sx=789,sy=322;
        for(int y=262;y<376;y+=2)for(int x=729;x<852;x+=2) {
            int p=(y*W+x)*3;
            float a=Sat((rgb[p]-223)/26f)*Sat((rgb[p+1]-121)/79f);
            w+=a;sx+=a*x;sy+=a*y;
        }
        lampX=sx/w;lampY=sy/w;
    }
    static void Leaves() {
        for(int i=0;i<15;i++) {
            Particle p=particles[i];
            float f=Frac(p.seed+t*(.104f+.062f*p.d)),a=Tau*(2.8f*f+p.x);
            float x=306*p.y+f*440+68*Sin(a);
            float y=815*f-61+13*Cos(a);
            if(shot==8)x=1280-x;
            float size=4+p.z*7;
            float dx=size*Sin(1.78f*a),dy=.65f*size*Cos(a*1.56f);
            float thickness=.74f+size*.29f*Math.Abs(Cos(2.68f*a));
            Stroke(x,y,dx,dy,thickness,.82f,-1,0,0);
            Stroke(x,y,dx,dy,thickness,.46f+.31f*Cos(a),196,101,28);
        }
    }
    static void Snow() {
        for(int i=0;i<454;i++) {
            Particle p=particles[i];
            float f=Frac(p.seed+t*(.051f+.061f*p.d));
            float x=Frac(p.y+f*.24f)*1400-40+9*Sin(2*t+p.q*25);
            float y=f*814-52;
            float size=.84f+p.d*p.d*1.44f;
            Stroke(x,y,-.74f,-1.45f,size,.15f+.26f*p.z,190,207,212);
        }
    }
    static void Wake() {
        for(int i=0;i<402;i++) {
            Particle p=particles[i];
            float age=Frac(1.6f*t+p.q);
            float x=457+(i%2==0?1:-1)*(98+44*age+15*p.x);
            float y=568+9*p.y-55*age*(1-age)+7*age+p.d*3*Sin(t*3.7f);
            float sparkle=S(age*6)*S((1-age)*4)*(.07f+.16f*p.z);
            Stroke(x,y,-.71f,-1.23f,1.84f,sparkle,127,146,157);
        }
    }
    static void Particles() {
        switch(shot) {
        case 0: Birds(146,6.3f,13,1);break;
        case 1: if(t<9)Leaves(); Dust();break;
        case 3: Dust();break;
        case 2: if(t<9)Birds(184,4.5f,7,-1);else Dust();break;
        case 4: Snow();break;
        case 5: if(burning)Sparks();else Wake();break;
        case 6: Rain();break;
        case 7: Snow(); break;
        case 8: if(t>=9)Leaves();else Dust();break;
        case 9: Birds(73,4.6f,9,-1);break;
        }
    }
}
