// Byte ranges in one same-origin bank, decoded in batches to cap working memory.
const radioFiles=window.tidePort.lightData?/*SMALLBANK*/:/*SOUNDFILES*/;
const stems={},loops={},onAir=new Set(),radioLog=[],cuesLog=[];
const calls=/*RADIOCUTS*/;
const loopNames=new Set(['waterfall','grove','hull','hullB','engine','wings','wingsB','beads']);
const fxVoices=new Set();
// Start each loop after crossfading over its true end.
function spliceLoop(ctx,b){
 const rate=b.sampleRate,n=Math.floor(rate*min(.46,b.duration*.048)),len=b.length-n;
 let a=ctx.createBuffer(b.numberOfChannels,len,rate);
 for(let c=0;c<b.numberOfChannels;c++){
   let src=b.getChannelData(c),dst=a.getChannelData(c);dst.set(src.subarray(n));
   for(let j=0;j<n;j++){
    const angle=Math.PI*.5*(j+.5)/n;dst[len-n+j]=dst[len-n+j]*cos(angle)+src[j]*sin(angle)
   }
 }
 return a
}

// Set comparable levels from a 180 ms window. Do not normalize different
// syllables individually, the shift from whisper to emergency is intentional.
function calibrate(b,key){
 const n=b.length,windowSize=Math.floor(.18*b.sampleRate),samples=[];
 let peak=0;
 for(let c=0;c<b.numberOfChannels;c++)samples.push(b.getChannelData(c));
 let top=0;
 for(let j=0;j<n;j+=windowSize){
    let x=0;
    for(let a of samples){
      for(let k=j;k<min(n,j+windowSize);k++){let y=a[k];x+=y*y;peak=max(peak,abs(y))}
    }
    top=max(top,sqrt(x/(windowSize*samples.length)))
 }
 const loop=loopNames.has(key),voice=key==='radio';
 let f=min(.914/max(peak,.001),(voice?.216:loop?.132:.178)/max(top,.0001));
 if(peak<.002||top<.001)throw Error('Inaudible sound '+key);
 for(let a of samples)for(let k=0;k<n;k++)a[k]*=f
}
// A small native-media mix for browsers with HTML audio but no Web Audio.
// Reuse the same recorded takes and cue sheet. No second download or
// continuous polling. Keep at most three short overlapping shot tails.
const portable=(()=>{
 const voices=new Map();
 let playing=false,index=0,radioEnd=0,warned=false;
 const bed=()=>railRun?'rattle':'engine';
 function warn(){
   if(!warned){warned=true;window.logbook.soundMissing()}
 }
 function prepare(){
   for(const [name,src] of Object.entries(/*MEDIAFILES*/)){
     const type=src.endsWith(".wav")?'audio/wav':'audio/mpeg',player=new Audio();
     if(!player.canPlayType(type))continue;
     player.preload="auto";
     player.src=src;
     voices.set(name,{player,level:0});
   }
   if(!voices.has('shot')&&!voices.has('radio'))warn()
 }
 function gain(voice){
   const el=voice.player;
   el.muted=comfort.loudness===0;
   el.volume=Math.min(.94,voice.level*comfort.loudness/100)
 }
 function play(name,level,loop=false,start=0){
   const voice=voices.get(name);
   if(!playing||!voice||!masterOn)return;
   const el=voice.player;
   try{
     voice.level=level;gain(voice);el.loop=loop;el.currentTime=start;
     el.play()?.catch(e=>{if(playing&&e.name!=='AbortError')warn()})
   }catch{warn()}
 }
 function stop(){
   if(!voices.size)return;
   playing=false;clearTimeout(radioEnd);
   for(const v of voices.values())v.player.pause()
 }
 function start(yes){
   if(!voices.size)return;
   stop();
   if(!yes||!masterOn||readyShot)return;
   playing=true;play(bed(),railRun?.108:.192,true);
   if(!railRun)play('grove',.183,true)
 }
 function settings(){
   if(!voices.size)return;
   if(!masterOn||state!=='go'){stop();return}
   if(!playing)start(true);
   else for(const v of voices.values())gain(v)
 }
 function effect(key){
   if(!playing)return;
   if(key==='pulse')play(['shot','shotB','shotC'][index++%3],.48);
   else if(key==='go'&&railRun)play('train',.36);
   else if(key==='point')play('insect',.26);
   else if(key==='slam')play('slam',.60);
   else if(key==='sweep'||key==='clear')play('bell',.41);
   else if(key==='horn')play('hiss',.27);
   else if(key==='chirp')play('birdB',.123);
   else if(key==='buzz')play('wings',.16);
 }
 function voice(id){
   if(!playing)return;
   const [a,b]=calls[id];
   clearTimeout(radioEnd);play('radio',.84,false,a);
   radioEnd=setTimeout(()=>voices.get('radio')?.player.pause(),(b-a)*1000)
 }
 function finish(ok){
   if(!voices.size||!masterOn)return;
   stop();playing=true;effect(ok?'clear':'slam')
 }
 return {prepare,stop,start,effect,voice,settings,finish}
})();
let soundReady=false;
if(window.AudioContext&&window.OfflineAudioContext){
 assets.push((async()=>{
   const bytes=Math.max(...Object.values(radioFiles).map(([start,length])=>start+length));
   const data=await window.logbook.sound(bytes);
   const decoder=new OfflineAudioContext(1,1,44100);
   const queue=Object.entries(radioFiles);
   async function decode(){
     while(queue.length){
       const [n,[start,len]]=queue.shift();
       const raw=stems[n]=await decoder.decodeAudioData(data.slice(start,start+len));
       calibrate(raw,n);
       if(loopNames.has(n))loops[n]=spliceLoop(decoder,raw)
     }
   }
   await Promise.all(Array.from({length:compactGPU?2:4},decode));
   for(let key of loopNames)if(!loops[key])throw Error('Missing loop '+key);
   if(calls.length!==9||calls.some(([a,b])=>!(a>=0&&b>a&&b<=stems.radio.duration+.01)))throw Error('Missing transmission');
   buildReports(decoder);soundReady=true
 })().catch(e=>{console.warn('Soundtrack unavailable',e);window.logbook.soundMissing()}))
}else if(window.Audio)portable.prepare();
else window.logbook.soundMissing();
