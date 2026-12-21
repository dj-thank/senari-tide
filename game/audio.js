// 瀬鳴島。At the gun the action is slightly to the right. The impact
// travels back from the resolved point, including scattering from the steel bridge.
let lastDischarge=-1,lastRound=-1,roundX=0,longBurst=0,ropeAt=3.7,mistPulse=-4,wingPeak=0;
function alternate(k,n=0){
  const variants={metal:['metal','metalB'],insect:['insect','insectB'],shell:['shell','shellB'],splash:['splash','splashB','splashC'],brass:['brass','brassB'],slide:['slide','slideB']};
  const a=variants[k],pick=a?a[n%a.length]:k;
  return stems[pick]?pick:k
}
let steelSpan=-1,fireCount=0,beatAt=-10,signalSide=0,clackAt=-1,landingAt=-1,passCount=0;
const materials={
 water:['splash',.399,1.047,.64],metal:['metal',.274,1.03,.996],rock:['rock',.388,.943,.728],
 timber:['timber',.407,.97,.623],insect:['insect',.479,1.04,.512],
 shell:['shell',.506,.863,.702],signal:['metal',.49,.849,1.04]};
function contactSound(kind,p,dist,flight){
 if(!ac||!masterOn||!materials[kind])return;
 const {pan}=soundPos(p),[key,vol,tone,length]=materials[kind];
 const age=flight+dist/343,air=1/(1+.041*dist);
 if(kind==='signal')signalSide=pan;
 const level=vol*(.29+.84*air)*(.911+audioDie()*.187);
 trigger(alternate(key,fireCount),level,pan,tone*(.867+audioDie()*.242),age,2800+air*12800,length,.82)
}
function footSound(p,height,loud){
 if(!ac||!loud||!masterOn||t-landingAt<.129)return;
 const {pan,dist}=soundPos(p);
 landingAt=t;
 trigger(height>1?'wash':'splash',min(.46,.257*height)/(1+.041*dist),pan,.627+audioDie()*.206,dist/343,7500,height>.96?1.231:.49,.42);
}
function cue(k,p=0){
 if(!ac){
   if(state==='go')portable.effect(k);
   if(k==='go'){spoken.clear();if(!railRun)message(0,true)}
   if(k==='sweep'&&!aftertide.showing&&!finishAt&&counter===1&&d<85)message(2);
   if(k==='horn'&&!rapidsRun&&!railRun)message(6,true);
   return
 }
 if(k==='go'){
   lastMix=-1;burstTail=null;reportSerial=-1;actionLog.length=0;gunMotion.gain.cancelScheduledValues(ac.currentTime);gunMotion.gain.value=1;steelSpan=-1;beatAt=landingAt=clackAt=lastDischarge=-5;fireCount=passCount=0;lastRound=-1;longBurst=0;ropeAt=3.7;mistPulse=-4;
   for(let o of hoverers){o.lock=null;o.prev=0;o.level.cancelScheduledValues(ac.currentTime);o.level.setTargetAtTime(0,ac.currentTime,.013)}
   cutSources(fxVoices,ac.currentTime);
   spoken.clear();radioLog.length=cuesLog.length=0;if(!railRun)message(0,true)
   else {cutSources(onAir,ac.currentTime);voiceUntil=quietUntil=-2;trigger('train',.628,.12,.998,.03,12700,2.84,.71)}
 }
 if(k==='sweep'){
    if(!aftertide.showing&&!finishAt&&counter===1&&d<85)message(2)
 }
 if(k==='slam'&&state==='lost'&&!railRun)message(8,true);
 if(k==='horn'&&!rapidsRun&&!railRun)message(6,true);
 if(!masterOn)return;
 if(k==='pulse'){
   discharge(p)
 }else if(k==='slam'){
   trigger('slam',.85,p,.89+.129*audioDie(),0,11900,1.324,.84);
   if(state==='lost')trigger('wash',.596,.17,.898,.15,8000,2.28,1.03)
 }else if(k==='sweep'){
   if(!finishAt){
    trigger('bell',.405,signalSide,1+.026*(counter-1),.074,11600,2.55,1.13);
    trigger('ebb',.639,signalSide*.45,1.03,.173,10800,4.58,.847);
    trigger('wash',.175,-signalSide*.817,1.137,.76,8670,1.384,.58)
   }else{
    trigger('wash',.694,0,.763,.131,12340,2.666,.817);
    trigger('rattle',.302,.328,.71,.157,5810,.76,.86)
   }
 }else if(k==='go')trigger('slide',.18,.19,.919,.191,8170,.552,.51);
 else if(k==='clear')trigger('bell',.44,-.273,.836,0,7630,3.34,1.23);
 else if(k==='horn'){
   trigger('hiss',.976,-.247,.79,.343,8840,4.31,1.33);
   trigger('wash',.659,.089,.81,.189,9730,2.398,.98)
 }else if(k==='chirp'){
   trigger(['bird','birdB','birdC'][Math.floor(audioDie()*3)],.133+.055*audioDie(),p*.76,.846+.29*audioDie(),0,9900,2.633,1.27,.031*audioDie());
 }else if(k==='buzz'){
   passCount++
 }
}

// Lock to the nearest two bodies, not a screen animation. As the insect
// approaches, acoustic perspective, direct/reverberant ratio and pitch change.
function flyBy(now,dt){
 let pack=bugs.filter(b=>b.live&&!b.dormant&&!b.soaked).map(b=>({b,...soundPos(b.mesh.position)})).filter(a=>a.dist<21);
 let taken=new Set();wingPeak=0;
 for(let i=0;i<hoverers.length;i++){
   let o=hoverers[i];
   let a=pack.filter(a=>!taken.has(a.b)).sort((a,b)=>(a.dist-(a.b===o.lock?1.81:0))-(b.dist-(b.b===o.lock?1.81:0)))[0];
   if(!a){o.lock=null;o.level.setTargetAtTime(0,now,.037);continue}
   const {b,dist,pan}=a;taken.add(b);
   let velocity=o.lock===b?rangeOf((o.prev-dist)/dt,-14,24):0;
   o.prev=dist;o.lock=b;
   let near=1/(1+dist*dist*.057),aiming=smooth((b.age-.63)/.282);
   const surge=smooth((.528-b.remaining)/.466),brace=(1.-surge)*smooth((.921-b.remaining)/.302);
   let rate=(b.type?.824:1.085)+.117*aiming+.022*sin(8*t+b.seed)+velocity/312+.083*surge-.104*brace;
   const gain=(b.clutch?.497+.337*surge:1.-.17*brace+.135*surge)*(1.-i*.313)*(.043+.743*near+.116*aiming)*(.9+.109*sin(14.2*t+b.seed));
   // Damaged wings no longer sound like the undamaged animal. A section
   // missing from one pair breaks the beat as the body rolls out.
   const limp=b.wreck?.688+.263*sin(57*t+b.seed):1;
   followTape(o,now,gain*limp,rangeOf(pan*1.06+surge*b.s*.164,-.98,.98),rate*(b.wreck?.786+.091*cos(29*t+b.seed):1),3033+near*11120,.037);
   wingPeak=max(wingPeak,gain)
 }
}
function driveAudio(time,distance){
 if(state!=='go')return;
 if(signals[0].live&&counter===0&&time<6.83)message(1);
 if(time>=11.57)message(3);
 if(time>=20.24)message(4);
 if(time>=39.15)message(5);
 if(!ac)return;
 const now=ac.currentTime,dt=rangeOf(now-lastMix,.019,.18);
 if(now-lastMix<.024&&time>.08)return;lastMix=now;
 let place=falls.map(f=>soundPos(f)).sort((a,b)=>a.dist-b.dist)[0];
 let near=1/(1+Math.pow(place.dist/9.6,2.75))*(place.behind?.764:1);
 const duck=now<voiceUntil+.078,hush=now<quietUntil+.031;
 const steel=[39,157,271,361].sort((a,b)=>abs(a-distance)-abs(b-distance))[0];
 nearSteel=1-smooth((abs(steel-distance)-.54)/6.3);waterSide=place.pan;
 if(steelSpan!==steel&&steel-distance<8.35&&steel>distance){
   steelSpan=steel;trigger(steel===157?'bridgeB':'bridge',.323,.263,.907+audioDie()*.186,.014,7460,3.38,.93)
 }
 if(time>ropeAt&&bossTime<0){
   ropeAt=time+4.55+audioDie()*4.05;
   trigger('rope',.101+.052*audioDie(),-.449,.873+audioDie()*.191,.083,6613,1.22,.211)
 }
 if(near>.502&&time-mistPulse>2.67){
   mistPulse=time;
   trigger('beads',.219,place.pan*.714,.911+audioDie()*.2,.12,13700,1.97,.223)
 }
 if(lastRound!==-1&&time-beatAt>.112&&(!held||finishAt||time-beatAt>.216)){
   stopReport()
 }
 const strain=smooth((distance-302)/6)*(finishAt?0:1);
 const quiet=finishAt?1.-.722*smooth((t-finishAt-.364)/1.112)*(1.-smooth((t-finishAt-2.86)/1.1)):1;
 const hushTime=whistle.fraction;
 const rpm=.938-.223*hushTime+.049*sin(time*.942)+.021*cos(time*1.649)+.093*abs(level)-.121*strain+.079*Math.tanh(abs(cox.v)*.413);
 smoothedSpeed=rpm;
 const underpass=1-.351*nearSteel;
 for(let i=0;i<fxReturns.length;i++){
   let tap=fxReturns[i];
   tap.v.gain.setTargetAtTime(tap.gain*(1.+nearSteel*(i<3?1.63:.647)),now,.093)
 }
 const firing=t-beatAt<.109&&masterOn;
 gunMotion.gain.setTargetAtTime(firing?.695:1,now,firing?.008:.113);
 engine.gain.setTargetAtTime((hush?.382:duck?.578:.859)*quiet,now,.062);
 fxBus.gain.setTargetAtTime(hush?.441:duck?.593:.911,now,.044);
 followTape(amb.waterfall,now,.017+.319*near,place.pan*.925,1-.025*(place.behind?1:-1),3120+near*10980*underpass,.116);
 followTape(amb.grove,now,(.194-.091*hushTime+.055*sin(time*.439))*underpass*(1-.49*strain),.178*sin(time*.673),1,4150+8190*underpass-3140*hushTime,.289);
 followTape(amb.engine,now,.318-.087*strain-.093*hushTime,-.064,rpm,1630+nearSteel*1141,.115);
 followTape(amb.hull,now,.197+.032*sin(time*2.3)-.071*strain,-.562,.89+rpm*.111,9260,.14);
 followTape(amb.wake,now,.142+.031*cos(time*2.6)-.067*strain,.613,.979+rpm*.16,7030,.143);
 squall.sound(now,time);flyBy(now,dt)
}
