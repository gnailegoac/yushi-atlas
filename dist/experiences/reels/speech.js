// The same audio clock directs dialogue, reaction shots and phonation.
const clips=new Map();
const clamp=x=>Math.max(0,Math.min(1,x));
export function performanceAt(id,t){
  if(!clips.has(id)){
    const f=globalThis.window?.atlasEpisodes?.find(e=>e.id===id);
    if(f)clips.set(id,f);
  }
  const episode=clips.get(id);
  const chapter=Math.min(Math.floor(t/18),(episode?.chapters.length??99)-1);
  const at=t-chapter*18,section=episode?.chapters[chapter];
  if(!section?.roles)return {chapter,line:0,role:'',progress:0,focus:0,voice:0};
  const {cues,roles,ends}=section;
  let line=0;
  while(line<roles.length-1&&at>=cues[line+1])line++;
  const role=roles[line],start=cues[line],end=ends?.[line]??cues[line+1];
  const progress=clamp((at-start)/Math.max(.001,end-start));
  const focus=clamp((at-start+.12)*5)*clamp((end-at+.28)*3);
  const track=section.mouth?.[line],frame=Math.max(0,(at-start)*24),i=Math.floor(frame);
  const read=j=>Number(track?.[j]??0);
  const amplitude=track?((1-frame+i)*read(i)+(frame-i)*read(i+1))/9:
    .68+.24*Math.sin(23.7*t)+.12*Math.sin(37.4*t);
  const moving=clamp((at-start)*22)*clamp((end-at)*19);
  const voice=role==='n'?0:moving*clamp(amplitude*(.85+.15*Math.sin(t*28.2)));
  return {chapter,line,role,progress,focus,voice};
}
