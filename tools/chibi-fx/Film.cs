// A frame is addressed by absolute presentation time. No inter-frame history,
// so separate encodes and scrubbing use the same weather and particle paths.
using System;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Runtime.CompilerServices;
using System.Threading.Tasks;

static partial class Film {
    const int W=1280, H=720, Fps=24, Length=W*H*3;
    const float Tau=6.28318530718f;
    const MethodImplOptions Inline=(MethodImplOptions)256;
    static readonly byte[] rgb=new byte[Length];
    static readonly ParallelOptions pool=new ParallelOptions {
        MaxDegreeOfParallelism=Math.Min(16,Environment.ProcessorCount)
    };
    static int shot;
    static bool burning,hero;
    static float t, wind, gust, flare, light;
    [MethodImpl(Inline)] static float Sat(float v) {return v>1?1:v<0?0:v;}
    [MethodImpl(Inline)] static float S(float v) {v=Sat(v);return v*v*(3-2*v);}
    [MethodImpl(Inline)] static float Lerp(float a,float b,float u) {return a+u*(b-a);}
    [MethodImpl(Inline)] static byte Byte(float v) {return v>=254.5f?(byte)255:v<=0?(byte)0:(byte)(v+.5f);}
    [MethodImpl(Inline)] static float Sin(float a) {return (float)Math.Sin(a);}
    [MethodImpl(Inline)] static float Cos(float a) {return (float)Math.Cos(a);}
    [MethodImpl(Inline)] static float Frac(float v) {return v-(float)Math.Floor(v);}

    // The background is read once at its original pixel centres. Only the
    // participating medium, water surface, lights and particles are animated.
    static void Render(double seconds) {
        shot=Math.Min(9,(int)(seconds/18));
        t=(float)(seconds-18*shot);
        wind=18*t+6*Sin(t*.97f);
        gust=1+.21f*Sin(.76f*t)+.11f*Sin(2.13f*t);
        flare=.82f+.11f*Sin(4*t)+.064f*Sin(8.91f*t)+.05f*Sin(17.77f*t);
        light=1+.018f*Sin(.92f*t+shot)+.015f*Sin(.62f*t-2);
        burning=shot==5 && t>=8.4f;
        hero=burning&&t<14;
        if(burning) light+=.155f*(flare-.82f);
        if(shot==3) light+=.07f*(flare-.82f);
        SetShot();
        if(shot==3 && t<10) FindLamp();
        if(burning) LocateFire();
        Atmosphere();
        Parallel.For(0,H/8,pool,tile=>Shade(tile*8));
        Particles();
    }
    static bool Read(Stream stream) {
        int n=0;
        while(n<Length) {
            int k=stream.Read(rgb,n,Length-n);
            if(k==0) {
                if(n==0)return false;
                throw new EndOfStreamException("Incomplete RGB24 frame, "+n+" bytes");
            }
            n+=k;
        }
        return true;
    }
    public static int Main(string[] args) {
        try {
            CultureInfo ci=CultureInfo.InvariantCulture;
            double start;
            if((args.Length!=1 && args.Length!=3) || !double.TryParse(args[0],NumberStyles.Float,ci,out start) ||
               !(start>=0 && start<180) || (args.Length==3 && args[1]!="--bench")) {
                Console.Error.WriteLine("Usage: yushi-chibi-fx.exe startSeconds [--bench count]");
                return 2;
            }
            int bench=args.Length==3?int.Parse(args[2],ci):0;
            if(bench<0 || (args.Length==3 && bench==0))return 2;
            InitNoise();
            InitParticles();
            Stream input=Console.OpenStandardInput(),output=Console.OpenStandardOutput();
            int i=0;
            Stopwatch clock=Stopwatch.StartNew();
            while(bench>0?i<bench:Read(input)) {
                if(bench>0)for(int p=0;p<Length;p+=3) {
                    rgb[p]=230;rgb[p+1]=123;rgb[p+2]=57;
                }
                Render(start+(double)i/Fps);
                if(bench==0) output.Write(rgb,0,Length);
                i++;
            }
            if(bench==0)output.Flush();
            Console.Error.WriteLine("{0} frames ({1:0.0} fps)",i,i/clock.Elapsed.TotalSeconds);
            return 0;
        } catch(Exception e) {
            Console.Error.WriteLine(e.ToString());
            return 1;
        }
    }
}
