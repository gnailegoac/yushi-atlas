// Analytic cloth strips. The crest moves down the strip, while its root
// remains fixed to a collar or to the end of the bolt, even on a seek.
const {sin,cos,PI}=Math;
export const clamp=x=>Math.max(0,Math.min(1,x));
export function ease(x){const u=clamp(x);return u*u*(3-2*u)}
export function fade(a,b,t){return ease((t-a)/(b-a))}
export function line(c,path,color,width){
  c.beginPath();
  for(const [x,y] of path)c.lineTo(x,y);
  if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
  else{c.closePath();c.fillStyle=color;c.fill()}
}
export function oval(c,x,y,w,h,color,angle=0){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,angle,0,2*PI);c.fill();
}
export function silk(c,t,x,y,len,width,dy=0,blue=false){
  const edge=[],hem=[],light=[],braid=[],back=[],high=[],weave=[];
  const n=42;
  for(let i=0;i<=n;i++){
    const p=i/n,k=10.6*p-6.8*t,w=width*(.63+.31*cos(k*.68)+.16*sin(4.1*t-p*7));
    const sway=p*(sin(k)*.073+sin(k*1.62-1.7)*.019+sin(p*3.4-t*2.4)*.064);
    const X=x-len*p*(1+.017*sin(k*.7)),Y=y+dy*p+len*sway;
    const pt=h=>[X+w*h*sin(k*.58)*.52,Y+w*(h-.5)];
    edge.push(pt(0));back.push(pt(.06));hem.push(pt(1));braid.push(pt(.84));
    light.push(pt(.94));high.push(pt(.3+.12*sin(k)));weave.push(pt(.53));
  }
  const g=c.createLinearGradient(x,y,x-len,y+dy);
  for(let i=0;i<=32;i++){
    const v=sin(i/32*10.6-6.8*t+.63);
    g.addColorStop(i/32,blue?'hsl(178,72%,'+(32+v*13)+'%)':'hsl('+(5+v*5)+',85%,'+(45+16*v)+'%)');
  }
  line(c,[...edge,...hem.slice().reverse()],g);
  line(c,[...edge,...back.reverse()],'#ffe4a9a9');
  line(c,[...high,...weave.reverse()],'#fff2c021');
  line(c,hem,blue?'#214443':'#662733',width*.035);
  line(c,light,'#ffc672',width*.045);
  line(c,braid,'#ffde91',width*.023);
  for(let i=2;i<n;i+=4){
    const a=light[i],b=braid[i];
    line(c,[a,braid[i+1],b,light[i-1]],'#ffebae');
  }
}
