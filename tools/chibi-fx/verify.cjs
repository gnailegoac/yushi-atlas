// Run with node tools/chibi-fx/verify.cjs after build.ps1. The fixture is
// deliberately synthetic, so the checks need no production plates or codecs.
const {spawnSync} = require('node:child_process');
const {join} = require('node:path');
const {tmpdir} = require('node:os');
const assert = require('node:assert/strict');
const exe = process.argv[2] || join(tmpdir(), 'yushi-chibi-fx.exe');
const width = 1280, height = 720, size = width*height*3;
const frame = Buffer.alloc(size, 80);
for(let y=271;y<396;y++) for(let x=737;x<1078;x++){
  const i=(y*width+x)*3;
  frame[i]=247;
  frame[i+1]=122;
  frame[i+2]=38;
}
function run(seconds,count=1){
  const input=Buffer.concat(Array(count).fill(frame));
  const {status,stdout,stderr,error}=spawnSync(exe,[String(seconds)],{input,maxBuffer:input.length+size});
  if(error)throw error;
  assert.equal(status,0,stderr.toString());
  assert.equal(stdout.length,input.length);
  return stdout;
}
// Split across the two fire cuts and at a chapter boundary. Independent
// worker processes must produce exactly the same bytes at those instants.
for(const boundary of [18,90,98+10/24,104,108]){
  const pair=run(boundary-1/24,2);
  assert(pair.subarray(size).equals(run(boundary)),'discontinuity at '+boundary);
}
for(let chapter=0;chapter<10;chapter++){
  const pair=run(18*chapter+3,2);
  assert(!pair.subarray(size).equals(pair.subarray(0,size)),'no motion in '+chapter);
}
const incomplete=spawnSync(exe,['0'],{input:frame.subarray(0,size-1)});
assert.equal(incomplete.status,1);
assert.equal(incomplete.stdout.length,0);
console.log('All ten chapters animate. Split rendering is deterministic. Partial input is rejected.');
