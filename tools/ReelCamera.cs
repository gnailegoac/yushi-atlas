// Perspective projection of the colour samples onto a depth mesh.
// The source is a view from a reference pinhole camera, looking down +Z.
// At each exposure a second camera travels along a track through the set.
// Rasterize the visible surface into RGB24 for the volume and lighting passes.
using System;
using System.IO;
using System.Threading.Tasks;
using System.Globalization;

class Track {
  const int W=1280,H=720,N=192,M=108;
  const double focal=1010;
  struct Point {public double x,y,z;}
  struct Pixel {public float x,y,u,v;}
  static Point[] set=new Point[N*M];
  static Pixel[] projected=new Pixel[N*M];
  static byte[] source=new byte[3*W*H], frame=new byte[3*W*H];
  static void Reconstruct(byte[] d){
    for(int j=0;j<M;j++)for(int i=0;i<N;i++){
      double avg=0,w=0;
      for(int y=Math.Max(0,j-2);y<=Math.Min(j+2,M-1);y++)
      for(int x=Math.Max(0,i-2);x<=Math.Min(i+2,N-1);x++){
        double k=(3-Math.Abs(x-i))*(3-Math.Abs(y-j));
        avg+=k*d[y*N+x];w+=k;
      }
      double z=18/(1+2.3*avg/(w*255));
      double u=i*(W-1.0)/(N-1),v=j*(H-1.0)/(M-1);
      set[j*N+i]=new Point{x=(u-W*.5)*z/focal,y=(v-H*.5)*z/focal,z=z};
    }
  }
  static void Photograph(double t,double phase,int shot){
    double s=phase-.5, hand=shot==5?.9:shot==6?.55:.23;
    double dir=(shot%2==0?1:-1);
    double a=s*dir*.27+hand*.012*Math.Sin(4.5*t);
    double b=s*.073+hand*.016*Math.Sin(3.95*t);
    double c=s*.39;
    double yaw=-a/12+dir*.021*s,pitch=b/12-.008*s;
    double sy=Math.Sin(yaw),cy=Math.Cos(yaw),sp=Math.Sin(pitch),cp=Math.Cos(pitch);
    double f=focal*1.072;
    for(int i=0;i<N*M;i++){
      Point p=set[i];
      double x=p.x-a,y=p.y-b,z=p.z-c;
      double rx=x*cy-z*sy,rz=z*cy+x*sy,ry=y*cp+rz*sp;
      double scale=f/(rz*cp-y*sp);
      projected[i]=new Pixel{x=(float)(W*.5+rx*scale),y=(float)(H*.5+ry*scale),u=(i%N)*(W-1f)/(N-1),v=(i/N)*(H-1f)/(M-1)};
    }
    Parallel.For(0,24,block=>{
      int begin=block*30,end=begin+30;
      for(int y=0;y<M-1;y++){
        int k=y*N;
        if(projected[k].y>end+55 || projected[k+N].y<begin-55)continue;
        for(int i=k;i<k+N-1;i++){
          Pixel a0=projected[i],a1=projected[i+1],a2=projected[i+N],a3=projected[i+N+1];
          if(Math.Min(a0.y,a1.y)>=end||Math.Max(a2.y,a3.y)<begin)continue;
          Triangle(a0,a1,a2,begin,end);Triangle(a2,a1,a3,begin,end);
        }
      }
    });
  }
  static void Triangle(Pixel p, Pixel q, Pixel r,int min,int max){
    Pixel tmp;
    if(p.y>q.y){tmp=q;q=p;p=tmp;}
    if(q.y>r.y){tmp=q;q=r;r=tmp;}
    if(p.y>q.y){tmp=q;q=p;p=tmp;}
    int a=Math.Max(min,(int)Math.Ceiling(p.y)),b=Math.Min(max,(int)Math.Ceiling(r.y));
    for(int y=a;y<b;y++){
      Pixel l=y<q.y?p:q,h=y<q.y?q:r;
      float f=(y-p.y)/(r.y-p.y),g=(y-l.y)/(h.y-l.y);
      float x0=p.x+(r.x-p.x)*f,x1=l.x+(h.x-l.x)*g;
      float u0=p.u+(r.u-p.u)*f,u1=l.u+(h.u-l.u)*g;
      float v0=p.v+(r.v-p.v)*f,v1=l.v+(h.v-l.v)*g;
      int i=Math.Max(0,(int)Math.Ceiling(Math.Min(x0,x1))),stop=Math.Min(W,(int)Math.Ceiling(Math.Max(x0,x1)));
      if(i>=stop)continue;
      float du=(u1-u0)/(x1-x0),dv=(v1-v0)/(x1-x0),u=u0+(i-x0)*du,v=v0+(i-x0)*dv;
      int j=3*(W*y+i);
      for(;i<stop;i++,u+=du,v+=dv){
        int xx=(int)u,yy=(int)v;
        if((uint)xx>=W-1||(uint)yy>=H-1){j+=3;continue;}
        int k=3*(yy*W+xx),fu=(int)((u-xx)*256),fv=(int)((v-yy)*256),nu=256-fu,nv=256-fv;
        for(int rgb=0;rgb<3;rgb++,k++,j++){
          frame[j]=(byte)((nv*(source[k]*nu+source[k+3]*fu)+fv*(source[k+3*W]*nu+source[k+3*W+3]*fu)+32768)>>16);
        }
      }
    }
  }
  static void Main(string[] args){
    var stream=Console.OpenStandardOutput();
    foreach(string row in File.ReadAllLines(args[0])){
      var fields=row.Split(' ');int start=int.Parse(fields[0]),end=int.Parse(fields[1]);
      source=File.ReadAllBytes(fields[2]+".rgb");Reconstruct(File.ReadAllBytes(fields[2]+".bin"));
      for(int i=start;i<end;i++){
        Photograph(i/24.0,(i-start+.5)/(end-start),start/432);
        stream.Write(frame,0,frame.Length);
      }
    }
  }
}
