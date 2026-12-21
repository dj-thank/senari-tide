// The camera is the listener. All layers, including the effects and radio
// switch, are decoded recordings. The riverbank response is a set of delayed,
// progressively darker reflections, with a separate overhead steel reflection.
let ac=null,outBus,engine,masterOn=comfort.loudness>0,radioBus,fxBus,amb={},voiceUntil=-1,quietUntil=-1;
let fxReturns=[],lastMix=-1,nearSteel=0,waterSide=1,smoothedSpeed=0;
const spoken=new Set(),audioDie=localRandom(113459),hoverers=[],rangeOf=(x,a,b)=>min(b,max(a,x));
function filterLine(type,freq,q=.69){
 const a=ac.createBiquadFilter();a.type=type;a.frequency.value=freq;a.Q.value=q;return a
}
function soundPos(p){
 const local=p.clone().applyMatrix4(cam.matrixWorldInverse),r=local.length();
 return {dist:r,pan:rangeOf(local.x/max(1,Math.hypot(local.z,local.x)),-1,1),behind:local.z>.3}
}
function tape(name,vol=0,rate=1,offset=0){
 let src=ac.createBufferSource(),pan=ac.createStereoPanner(),v=ac.createGain(),f=filterLine('lowpass',13500);
 src.buffer=loops[name];src.loop=true;src.playbackRate.value=rate;v.gain.value=vol;
 src.connect(f).connect(v).connect(pan).connect(engine);
 src.start(ac.currentTime,offset*src.buffer.duration);
 return {src,pan:pan.pan,level:v.gain,rate:src.playbackRate,tone:f.frequency,lock:null,prev:0}
}
function followTape(o,when,l,az,spd,bright,tau=.084){
 o.level.setTargetAtTime(l,when,tau);
 o.pan.setTargetAtTime(az,when,tau*.84);
 o.rate.setTargetAtTime(spd,when,tau);
 o.tone.setTargetAtTime(bright,when,tau*1.28)
}
function environment(){
 for(let [wait,freq,side,gain] of [[.019,4190,-.42,.081],[.037,3580,.6,.093],[.076,2250,-.7,.073],[.134,1740,.38,.043],[.215,1300,-.12,.027]]){
  let d=ac.createDelay(.32),p=ac.createStereoPanner(),v=ac.createGain();
  d.delayTime.value=wait;p.pan.value=side;v.gain.value=gain;
  d.connect(filterLine('lowpass',freq)).connect(v).connect(p).connect(fxBus);
  fxReturns.push({d,wait,v,gain,freq})
 }
 const send=ac.createGain();for(let r of fxReturns)send.connect(r.d);
 return send
}
let fxSend=null;
// The compressor releases between bursts. Keep a bright onset, but bound
// coincident gun, wing and steel transients before the hardware output.
// Half-level input doubles the shaper's range. Unity gain below the knee.
function outputGuard(context,source){
 const room=context.createGain(),guard=context.createWaveShaper();
 const line=new Float32Array(8193),knee=.78125,kneeWidth=.109375;
 for(let j=0;j<line.length;j++){
   const x=(j-4096)/2048,a=Math.abs(x);
   line[j]=a<=knee?x:Math.sign(x)*(knee+kneeWidth*Math.tanh((a-knee)/kneeWidth))
 }
 room.gain.value=.5;guard.curve=line;guard.oversample='none';
 source.connect(room).connect(guard).connect(context.destination)
}
// An output device can report "running" while its audio clock is still
// at rest. Keep the first boat movement with the first sound, with a
// short, bounded wait. Abandon stale impulses instead of replaying every
// shot when a Bluetooth endpoint wakes or the output is switched.
const speaker=(()=>{
 let device=null,seen=-1,at=-1,first=true,muted=false,preparing=false;
 function observe(now){
   preparing=false;
   if(!ac||!masterOn||state!=='go'||readyShot){
     at=now;muted=false;return false
   }
   const stamp=ac.currentTime;
   if(device!==ac){device=ac;at=now;first=true;seen=-1;muted=false}
   if(stamp>0&&stamp!==seen){
     seen=stamp;at=now;first=muted=false;return false
   }
   const waited=now-at;
   if(first&&waited<1440){preparing=waited>311;return true}
   if(waited>=242&&!muted){
     cutSources(fxVoices,stamp);cutSources(onAir,stamp);
     muted=true;voiceUntil=quietUntil=-1;lastRound=-1
   }
   return false
 }
 function label(w,h){
   if(!masterOn||readyShot)return;
   if(preparing)smallLabel('音声を準備しています',.5*w,.48*h,h,'#ffe3a4',w<520?.857:1);
   else if(muted)smallLabel('音声の復帰待ち',.5*w,.133*h,h,'#ffdf9f',.89)
 }
 return {observe,label,get stalled(){return muted}}
})();
// Open the output device while the loading card is still visible. No
// sources or output connections exist before the user's start gesture.
// A browser that requires a gesture creates it on demand in soundOn().
let pendingSpeaker=null;
function prepareSpeaker(){
 if(!window.AudioContext||ac||pendingSpeaker)return;
 try{
    const endpoint=new AudioContext({latencyHint:'interactive'});
    pendingSpeaker=endpoint;
    if(endpoint.state==='running')endpoint.suspend().catch(()=>{})
 }catch{}
}
function soundOn(){
 if(!window.AudioContext||!soundReady)return;
 if(!ac){
   try{
      ac=pendingSpeaker&&pendingSpeaker.state!=='closed'?pendingSpeaker:
         new AudioContext({latencyHint:'interactive'});
      pendingSpeaker=null
   }
   catch{masterOn=false;return}
   outBus=ac.createGain();outBus.gain.value=0;
   const limiter=ac.createDynamicsCompressor();
   limiter.threshold.value=-11.1;limiter.knee.value=8;limiter.ratio.value=6.5;limiter.attack.value=.0018;limiter.release.value=.155;
   outBus.connect(filterLine('highpass',32,.676)).connect(limiter);
   outputGuard(ac,limiter);
   engine=ac.createGain();gunMixer();engine.gain.value=.64;engine.connect(gunMotion);
   fxBus=ac.createGain();fxBus.connect(outBus);
   fxSend=environment();
   amb.grove=tape('grove',.33);amb.waterfall=tape('waterfall',.07);
   amb.engine=tape('engine',.266);amb.hull=tape('hull',.18);amb.wake=tape('hullB',.1,1.127,.537);
   hoverers.push(tape('wings',0,.934,.23),tape('wingsB',0,1.047,.69));
   radioBus=ac.createGain();radioBus.gain.value=.993;
   let hf=filterLine('highpass',195,.76),lf=filterLine('lowpass',5040,.73),presence=filterLine('peaking',2120,.78);
   presence.gain.value=2.08;
   radioBus.connect(hf).connect(presence).connect(lf).connect(outBus)
 }
 if(state!=='paused'&&!readyShot&&ac.state!=='running')ac.resume();
 outBus.gain.setTargetAtTime(masterOn?.941*comfort.loudness/100:0,ac.currentTime,.012)
}
// Scheduling uses audio time, including the finite propagation delay from
// impacts. No setTimeout handlers can leak across pause, replay or a lost run.
function trigger(name,amp,az=0,rate=1,delta=0,freq=14800,maxLength=12,send=.5,skip=0,radio=false,direct=false){
 const buffer=stems[name]||reports[name];
 if(!ac||!buffer||!masterOn||speaker.stalled||amp<.005)return;
 const n=ac.currentTime+max(0,delta),len=min(maxLength,(buffer.duration-skip)/rate);
 if(len<.015)return;
 const src=ac.createBufferSource(),pan=ac.createStereoPanner(),v=ac.createGain();
 pan.pan.value=rangeOf(az,-1,1);src.buffer=buffer;src.playbackRate.value=rate;
 let release=min(len*.44,direct?.031:.074);
 const f=filterLine('lowpass',min(freq,18000),.714);
 src.connect(f).connect(v).connect(pan).connect(radio?radioBus:direct?receiverBus:fxBus);
 if(send>.001){let gain=ac.createGain();gain.gain.value=send;pan.connect(gain).connect(fxSend)}
 v.gain.setValueAtTime(.00001,n);
 src.envelope=v.gain;
 v.gain.linearRampToValueAtTime(amp,n+(direct?.0003:.0011));
 v.gain.setValueAtTime(amp,n+len-release);
 v.gain.exponentialRampToValueAtTime(.00001,n+len);
 src.start(n,skip);src.stop(n+len+.001);
 const set=radio?onAir:fxVoices;
 set.add(src);src.onended=()=>{src.disconnect();f.disconnect();v.disconnect();pan.disconnect();set.delete(src)};
 if(debug&&cuesLog.length<1950)cuesLog.push([name,+n.toFixed(3),+pan.pan.value.toFixed(2),+amp.toFixed(3),+rate.toFixed(3)]);
 return src
}
function cutSources(set,when){
 for(let s of set)try{s.stop(when)}catch{}
 set.clear()
}
// Keep the captions on the same transport as the radio. With audio disabled,
// use the pre-slow-motion gameplay clock so a silent run has the same cues.
const radioCaptions=(()=>{
 const label=$('transmission'),strip=$('radioLine');
 const phrases=[
  ['17号、聞こえるか？','橋の下を抜けろ！'],['右の赤信号を撃て！'],
  ['潮が引く。','線路をたどれ。'],['待て。','あの枝にいるの、全部、虫だ。'],
  ['この先は霧が濃い。','音を聞け。'],['あの鉄橋を抜ければ、終点だ。'],
  ['でかいぞ！','両腕と胸の光を狙え！'],['よくやった。帰ろう。'],['17号、応答しろ！']
 ];
 const breaks=[1.46,0,1.09,1.07,1.91,0,1.008,0,0];
 let now=0,entries=[],previous="";
 function update(dt){
   now+=dt;
   let line="";
   while(entries.length){
      const a=entries[0];
      const elapsed=a.audio&&ac?.state==="running"&&!speaker.stalled?ac.currentTime-a.audio:now-a.start;
      if(elapsed<0)break;
      if(elapsed>=a.duration){entries.shift();continue}
      if(!ac&&!a.delivered){a.delivered=true;portable.voice(a.id)}
      const parts=phrases[a.id];
      if(comfort.subtitles||!ac||!soundReady)line=parts[parts.length>1&&elapsed>=breaks[a.id]?1:0];
      break
   }
   if(previous===line)return;
   label.textContent=previous=line;strip.hidden=!line
 }
 function reset(){
   entries=[];now=0;previous="";strip.hidden=true;label.textContent=""
 }
 function add(id,interrupt,when){
   if(interrupt)reset();
   const [a,b]=calls[id],end=entries.at(-1);
   const start=when!==undefined?now+(when-ac.currentTime):max(now+.074,end?end.start+end.duration+.192:0);
   entries.push({id,start,audio:when,duration:b-a})
 }
 return {add,update,reset}
})();
function message(index,interrupt=false){
 if(spoken.has(index))return;
 if(!ac||speaker.stalled||!masterOn){radioCaptions.add(index,interrupt);spoken.add(index);return}
 let now=ac.currentTime;
 if(interrupt){cutSources(onAir,now);voiceUntil=quietUntil=-1}
 const [start,end]=calls[index],len=end-start,when=max(now+.074,voiceUntil+.192);
 radioCaptions.add(index,interrupt,when);
 trigger('squelch',.123,.04,1.027,when-now-.071,4890,.117,0,0,true);
 let a=ac.createBufferSource(),v=ac.createGain();a.buffer=stems.radio;
 a.connect(v).connect(radioBus);
 v.gain.setValueAtTime(0,when);v.gain.linearRampToValueAtTime(1,when+.009);
 v.gain.setValueAtTime(1,when+len-.021);v.gain.linearRampToValueAtTime(0,when+len);
 a.start(when,start,len);onAir.add(a);a.onended=()=>onAir.delete(a);
 trigger('squelch',.101,-.04,.917,when-now+len-.017,4270,.158,0,0,true);
 voiceUntil=when+len;quietUntil=index===3?voiceUntil:-1;spoken.add(index);
 radioLog.push([index,+t.toFixed(3),+(when-now).toFixed(3)])
}
