// Original procedural sound set. No recordings, API keys or network needed.
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const manifest=JSON.parse(fs.readFileSync('game/manifest.json','utf8'));
const names=Object.keys(manifest.offsets);
const tau=2*Math.PI, sin=Math.sin, exp=Math.exp;
function render(key,id,rate){
  const loop=/^(waterfall|grove|hull|engine|wings|beads|train|rattle)/.test(key);
  const dur=key==='radio'?24:loop?5:/bell|bridge|ebb|tail|wash/.test(key)?3:1.55;
  const n=Math.ceil(rate*dur),wav=Buffer.alloc(44+n*2);
  wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);
  wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);
  wav.writeUInt32LE(rate,24);wav.writeUInt32LE(rate*2,28);wav.writeUInt16LE(2,32);
  wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(n*2,40);
  let seed=2617+id,low=0,mid=0;
  const pitch=1+(id%7)*.052;
  for(let i=0;i<n;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const t=i/rate,x=t*pitch,z=2*seed/4294967296-1;
    low+=(z-low)*(1-exp(-930/rate));mid+=(z-mid)*(1-exp(-7200/rate));
    let a;
    if(key==='radio'){
      const u=t%1.4;
      a=.025*mid+(u<.25?.16*sin(tau*(u<.12?830:622)*u)*sin(Math.PI*u/.25):0);
    }else if(/engine|train|rattle/.test(key)){
      a=.29*sin(tau*53*x+.25*sin(tau*3*t))+.21*sin(tau*107*x)+low*.62+mid*.23*Math.pow(.5+.5*sin(65*x),6);
    }else if(/wings|insect|stridor|tarsus/.test(key)){
      a=(.33*sin(tau*118*x+2*sin(48*x))+.28*mid)*(.61+.38*sin(91*x));
    }else if(loop||/splash|hiss|wash|ebb|slide/.test(key)){
      a=(low*1.6+mid*.24)*(.69+.23*sin(5*x)+.07*sin(12*x));
    }else if(/bird/.test(key)){
      a=.4*sin(tau*(1620*x+85*sin(8*x)))*Math.pow(Math.max(0,sin(18*x)),3);
    }else if(/bell|metal|brass|hook/.test(key)){
      a=.33*sin(tau*630*x)+.21*sin(tau*1278*x)+.1*sin(tau*2112*x)+z*exp(-90*x)*.44;
    }else{
      const attack=/shot|snap|slam|whip/.test(key);
      a=(attack?1:.39)*z*exp(-45*x)+.68*sin(tau*(62*x+3.5*(1-exp(-52*x))))*exp(-17*x)+low*1.4*exp(-8*x);
    }
    const env=key==='radio'||loop?1:exp(-x*(key==='bell'?1.7:3.6));
    wav.writeInt16LE(Math.round(Math.tanh(a*env)*Math.min(1,i/7,(n-i)/80)*27500),44+2*i);
  }
  return wav;
}
for(const small of [false,true]){
  const parts=[],index={};let length=0;
  names.forEach((k,i)=>{const p=render(k,i,small?12000:22050);index[k]=[length,p.length];length+=p.length;parts.push(p)});
  fs.writeFileSync(small?'public/lite/sound.pack':'public/sound.pack',Buffer.concat(parts));
  if(small)fs.writeFileSync('game/bank-light.json',JSON.stringify({length,index})+'\n');
  else fs.writeFileSync('game/manifest.json',JSON.stringify({...manifest,offsets:index},null,2)+'\n');
}
