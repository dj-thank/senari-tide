// The three lamps on the practice buoy use the same lens, gun, shell,
// water impacts and helm as the route. Stay on the mooring until the
// player can actually shoot and turn. Waiting never uses health or credits.
const mooring=(()=>{
 const root=group(),B=new Bucket(),brass=0xba9160,ochre=0xd99136,dark=0x242d2a;
 root.visible=false;
 const shackle=(x,y,z,r,n)=>ring(B,galv,V(x,y,z),r,.014,0x877c67,16,n);
 const at=(x,y,z)=>V(x,y,z);
 // Riveted pontoon. Damp line, two wear bands, cross stays and a chain.
 for(const [lo,hi,start,end,c] of [[-.31,.091,.69,.692,0x272e28],[.091,.237,.692,.716,0x976126],[.237,.31,.716,.647,ochre],[.31,.38,.647,.503,dark]]){
    B.tube(rust,at(0,lo,0),at(0,hi,0),start,end,c,40,.81,true);
    ring(B,galv,at(0,hi,0),end,.014,brass,40,Y)
 }
 for(let n=0;n<12;n++){
    const a=n*TAU/12,x=cos(a),z=sin(a);
    B.tube(opaque,V(x*.698,.112,z*.698),V(x*.713,.218,z*.713),.017,.02,0x6e4328,6);
    B.tube(galv,V(x*.562,.32,z*.562),V(x*.562,.37,z*.562),.022,.022,brass,6,1,true);
    if(n%3)continue;
    const u=V(x*.466,.38,z*.466),v=V(x*.158,1.48,z*.158),w=V(-z*.147,1.46,x*.147);
    B.tube(flaked,u,v,.036,.03,ochre,9,1);
    B.tube(galv,u,w,.017,.018,0x897961,6,1);
    B.tube(rust,add(u,0,-.03,0),add(u,0,.079,0),.071,.065,brass,9,1,true)
 }
 for(let n=0;n<9;n++)shackle(-.52-.043*n,.357-.053*n,.213+.027*n,.048,n%2?X:Z);
 for(let a of [.59,1.09,1.37])ring(B,rust,V(0,a,0),.475-.28*(a-.38),.021,0x80582c,23,Y);
 B.tube(rust,V(0,.347,0),V(0,1.582,0),.109,.118,dark,19,1);
 B.box(flaked,V(0,.933,.335),.617,.315,.058,0x6a624b);
 B.quad(nameBoards,V(-.299,.789,.367),V(.299,.789,.367),V(.299,1.071,.367),V(-.299,1.071,.367),0xffefcc,.326,.485,.0035,.507);
 for(let a of [-1,1])B.tube(galv,V(.271*a,.901,.36),V(.271*a,.901,.39),.015,.017,0x4e4936,6,1,true);
 // Cast-iron fresnel lamp, wire guards and three small continuity lights.
 const y=1.977;
 for(let [a,b,start,end,mat,c] of [[-.347,-.134,.382,.477,flaked,0x3e4b43],[-.138,.118,.486,.487,rust,ochre],[.118,.267,.488,.43,flaked,dark],[.264,.314,.432,.369,galv,0x67624a]]){
    B.tube(mat,V(0,y,a),V(0,y,b),start,end,c,40,1,true);
    ring(B,galv,V(0,y,b),end,.014,0x968663,42,Z);
 }
 for(let n=0;n<16;n++){
    let a=TAU*n/16;
    B.tube(galv,V(.407*cos(a),y+.407*sin(a),.26),V(.407*cos(a),y+.407*sin(a),.313),.015,.017,brass,6,1,true)
 }
 for(let n=0;n<20;n++){
    let a=.16+(Math.PI-.32)*n/20,u=a+(Math.PI-.32)/20;
    let v=(w,k)=>V(.487*cos(w),y+.487*sin(w),k?.389+.121*sin(w):.04);
    B.quad(rust,v(a,0),v(a,1),v(u,1),v(u,0),0x997b4b,1,.084);
    B.tube(galv,v(a,1),v(u,1),.01,.01,0x715b3a,6)
 }
 ring(B,galv,V(0,y,.32),.34,.024,0x685739,40,Z);
 B.tube(opaque,V(0,y,.313),V(0,y,.32),.338,.338,0x121813,40,1,true);
 const bulbs=[];
 for(let j=-1;j<=1;j++){
   ring(B,galv,V(.139*j,1.421,.207),.051,.01,0x9b8556,16,Z);
   const bit=signalGlass(V(.139*j,1.421,.206),0x243b32,root);bit.scale.setScalar(.212);bulbs.push(bit)
 }
 B.build(root,true);
 const lens=signalGlass(V(0,y,.337),0xff391b,root);lens.scale.setScalar(1.51);
 const glow=shine(root,V(0,y,.477),0xff2811,1.87,.47);
 let active=false,hits=0,cleared=-1,hitTime=-1,phase=0,up=-1,drift=0,origin=0;
 const hotspot=V();
 let intruder=null,arrival=-10,clearWing=-10,whistle=false,sighted=false;
 function wake(){
    // The buoy's bell disturbs an insect on the starboard bank. Use a
    // real hunter, mouth transform, flinch, tumble and water impact.
    // Time at the jetty cannot consume a regular wave.
    sign(1);arrival=t;clearWing=-10;sighted=whistle=false;
    enlist({index:70,kind:'hunter',side:1,origin:'wake',perch:false,start:t+.314,at:t+4});
    intruder=bugs.find(b=>b.live&&b.index===70);
    const b=intruder;
    b.home=here(10.22,.926,-1.68);b.mesh.position.copy(b.home);
    b.scale=1.051;b.mesh.scale.setScalar(b.scale);
    b.exposed=false;b.dormant=false;b.gather=0;
    surfaceBlow(b,b.home,.55)
 }
 function hover(dt){
   const b=intruder;if(!b?.live)return;
   const age=t-arrival,k=b.mesh;
   const lift=smooth(age/.682),rush=smooth((age-.411)/1.618);
   if(!whistle&&age>.19){
     whistle=true;surfaceBlow(b,b.home,1.063);rustle(b,'lift')
   }
   const beat=age-2.016;
   const distance=3.454+.484*sin(beat*2.274)+.367*cos(beat*.981);
   // A fixed station relative to the pier, not to the aim. Restrict the
   // transverse excursion for narrow screens so the mouth never leaves.
   const reach=lerp(.412,1.029,smooth((aspect-.42)/.817));
   const root=V(.496*reach+.64*reach*sin(beat*1.904)+.136*reach*cos(4.03*beat),
      .217+.156*cos(3.221*beat)+.09*sin(5.021*beat),-distance);
   root.applyQuaternion(cam.quaternion).add(cam.position);
   k.position.copy(b.home);
   k.position.y=lerp(-1.724,2.931,lift);
   k.position.lerp(root,rush);
   k.position.y+=.349*sin(3.14159*rush);
   k.rotation.set(-.349*(1.-lift)+.048*sin(4.03*age),
      Math.atan2(cam.position.x-k.position.x,cam.position.z-k.position.z)+.057*cos(2.468*age),
      .185*sin(3.521*age)+.132*cos(2.465*age));
   b.loose=age>.4;b.age=rush;b.remaining=1.08;b.soaked=age<.298;b.weak=.076+.912*smooth((age-.549)/.638)*(.956+.044*cos(8.61*age));
   fly(k,t,b.seed);hunt.pose(k,t,b.seed,b.weak,0,0,0);
   b.mark.copy(k.position);b.size=projectedRadius(b.mark,.58*b.scale);lockIn(b);
   if(!sighted&&age>.811){sighted=true;rustle(b,'lock')}
   if(ac)flyBy(ac.currentTime,max(dt,.002))
 }
 function clearTarget(){
   if(intruder){intruder.live=intruder.mesh.visible=false;intruder=null}
   if(ac)for(const a of hoverers){a.lock=null;a.level.setTargetAtTime(0,ac.currentTime,.035)}
 }
 function berth(){
   // Keep the red lens inside a portrait camera too. The quay and the
   // leaning pilot shift the screen centre away from the centre of the river.
   return lerp(.62,-2.173,smooth((aspect-.51)/1.08))
 }
 function align(clockTime,push){
    if(active)origin=berth();
    const age=clockTime-hitTime,h=hitTime<0?0:sin(19*age)*Math.exp(-age*6.76);
    root.position.set(origin-.28*push,level+.043*sin(2.27*clockTime+1.03),-6.35+.036*sin(1.46*clockTime)-.041*h);
    root.rotation.set(.045*cos(clockTime*1.77)+.106*h,.26+.037*sin(clockTime*1.19),.049*sin(clockTime*1.213+.22)+.063*h);
    root.updateWorldMatrix(true,true);
    hotspot.set(0,0,.068).applyMatrix4(lens.matrixWorld);
    glow.material.opacity=(hits===3?.35:.486+.11*cos(5.5*clockTime))+.19*h;
 }
 function sign(step){
    phase=step;
    const pad=handset.aiming,touch=matchMedia('(pointer:coarse)').matches;
    $('lessonNumber').textContent=['操船教習　／　01　射撃','操船教習　／　02　迎撃','操船教習　／　03　回避','測量艇 17 号'][step];
    $('lessonVerb').textContent=['赤い灯りに 3 発当てよう','動く虫の赤い口を狙おう','右へ一度、舵を切ろう','出航！'][step];
    const shoot=joyLink.ready?'ジャイロで狙い '+joyLink.name('fire')+' で連射　／　'+joyLink.name('center')+' で中央':proLink.ready?(proLink.gyro?'傾けて狙い ZR で連射　／　Y で中央':'右スティックで狙い ZR で連射'):pad?'右スティックで狙い RT・R2 で連射':
      window.tidePort.keyboardTips?(comfort.lockFire?'I J K L で狙い、Space で連射・停止':'I J K L で狙い、Space を長押し'):
      touch?comfort.raiseAim?(comfort.lockFire?'灯りの少し下をタップして連射':'灯りの少し下を長押し'):
        (comfort.lockFire?'灯りをタップして連射':'赤い灯りに指を置いたまま連射'):
      comfort.lockFire?'左クリックか Space で連射・停止':'マウスで狙い、左ボタンを長押し';
    const steer=joyLink.ready?'スティックを右へ　／　'+joyLink.name('right')+' でも可':pad?'左スティックを右へ倒して戻す':touch?'下の「右」を 1 回タップ':'D か → を 1 回押す　／　下の「右」でも可';
    $('lessonHow').textContent=[shoot,touch&&comfort.lockFire?'指を滑らせて口を狙おう　／　タップで停止':touch?'口を指で追いかける　／　練習中は安全':'撃ったまま口を追う　／　練習中は安全',steer,'赤信号を撃つと艇の耐久が 1 回復'][step]
 }
 function begin(){
    intruder=null;root.visible=active=true;hits=0;up=hitTime=cleared=-1;drift=0;
    origin=berth();
    lens.material.color.setHex(0xff3619);glow.material.color.setHex(0xff2811);
    for(let b of bulbs)b.material.color.setHex(0x243b32);
    $('lessonLine').hidden=$('skip').hidden=false;$('hud').classList.add('moored');
    sign(0);align(0,0);aim.x=.5;aim.y=.526;
    if(ac){
      cutSources(fxVoices,ac.currentTime);cutSources(onAir,ac.currentTime);
      engine.gain.setTargetAtTime(.678,ac.currentTime,.012);
      for(const a of hoverers){a.level.cancelScheduledValues(ac.currentTime);a.level.setTargetAtTime(0,ac.currentTime,.012)}
      followTape(amb.engine,ac.currentTime,.172,0,.773,1520,.073);
      followTape(amb.grove,ac.currentTime,.216,-.2,1,11840,.271);
      followTape(amb.waterfall,ac.currentTime,.014,.07,1,3710,.29)
    }
 }
 function hide(leave=false){
    if(leave){drift=t;hitTime=-1}
    if(active)clearTarget();root.visible=leave;active=false;
    $('lessonLine').hidden=$('skip').hidden=true;$('hud').classList.remove('moored')
 }
 function sail(){
    if(!active||state!=='go')return;
    // Keep the actual trigger state through the hand-off, even after a toggle tap ended.
    const keep=finger,fire=spaceHeld;
    hide(true);start(false,true);
    finger=keep;spaceHeld=fire;held=lockedShot||(!comfort.lockFire&&(fire||finger!==null))
 }
 function release(){
    if(!root.visible||active)return;
    if(d>8.81){root.visible=false;return}
    align(drift+t,smooth(d/4.84))
 }
 function mark(){
    if(!active)return null;
    if(phase===1&&intruder?.live&&intruder.exposed&&intruder.weak>.53){
       const p=intruder.hot;
       return {school:true,s:null,b:intruder,p,r:max(23,viewportH*.046,projectedRadius(p,.21)),focus:true,block:false,...point(p)}
    }
    if(hits>=3)return null;
    const size=max(24,viewportH*.059,projectedRadius(hotspot,.357));
    return {s:null,school:true,p:hotspot,r:size,...point(hotspot)}
 }
 function ringBell(hit){
   if(!hit)return;
   if(hit.b&&hit.b===intruder&&intruder.live){
      const b=intruder;b.life=0;
      retireFly(b,0);witness.breakLight(hit.p,true);feedback(hit,0);pierced=.226;
      clearWing=t;clearTarget();
      $('lessonVerb').textContent='撃退！';
      $('lessonHow').textContent='赤い口が開いたら狙いどき';
      if(ac)trigger('insectB',.497,.195,.774,.031,9560,.414,.385);
      return
   }
   if(hits>=3)return;
   hitTime=t;
   bulbs[hits++].material.color.setHex(0x5dffbe);
   if(ac)trigger('metalB',.27,-.231,.84+.102*hits,.014,10320,.33,.23);
   if(hits===3){
     cleared=t;lens.material.color.setHex(0x51ffbc);glow.material.color.setHex(0x34ffaf);
     if(ac)trigger('bell',.462,-.27,1.087,.049,10170,2.2,.71)
   }
 }
 function tickDock(dt){
   if(hits===3&&!phase&&t-cleared>.441)wake();
   if(phase===1&&!intruder&&clearWing>0&&t-clearWing>.776){
     sign(2);cox.ready(1,t+1e4,'drill',-12,1e4)
   }
   cox.move(dt);
   if(phase===2&&cox.x>.6&&cox.test?.attempts.some(a=>a.side===1)){
     cox.result(-12);sign(3);up=t;$('skip').hidden=true;handset.buzz('helm')
   }
   if(phase===3&&t-up>1.286){sail();return}
   drawView(t,0,0,0,-1.177);
   // Route time is still at zero. A player can stay at the pier for
   // several minutes without advancing a single attack or warning.
   for(let b of bugs)if(b.live&&b.perch){
     b.mesh.visible=!hiddenRoost(b,0);
     if(!b.mesh.visible)continue;
     b.mesh.position.copy(b.home);b.mesh.rotation.set(.047,-.99*b.s,.03*sin(t*2.14));
     fly(b.mesh,b.start+.04*sin(t*2.73),b.seed);hunt.pose(b.mesh,t,b.seed,.027,1)
   }
   align(t,0);if(phase===1&&intruder)hover(dt);
   if(!(held||handset.trigger))triggerIdle=true;
   else if(t+.00001>=fireAt)pulse();
   advanceFlyOff();drawImpacts(t);scanWaters(t,0);carriage.update(t);
   if(ac&&lastRound!==-1&&t-beatAt>.112&&(!held||t-beatAt>.216))stopReport();
   hud()
 }
 function reticle(h){
   if(!active)return;
   const p=mark();if(!p?.ok)return;
   if(p.b){halo(p.x,p.y,p.r*1.113,'#ff8432',1.);return}
   if(hits===3)return;
   halo(p.x,p.y,max(p.r*1.15,29),'#59f5d6',1.,'signal');
   const gap=min(19,max(14,.018*h));
   for(let i=-1;i<=1;i++){
     const x=p.x+i*gap,y0=p.y-p.r*1.287-gap;
     ctx.beginPath();ctx.arc(x,y0,gap*.29,0,TAU);
     ctx.strokeStyle='#071c1c';ctx.lineWidth=3.9;ctx.stroke();
     ctx.fillStyle=hits>i+1?'#53ffca':'#162828';ctx.fill();
     ctx.lineWidth=1.49;ctx.strokeStyle=hits>i+1?'#53ffca':'#fffbe0';ctx.stroke()
   }
 }
 return {begin,hide,release,sail,refresh(){if(active&&phase===0)sign(0)},tick:tickDock,mark,hit:ringBell,reticle,get active(){return active},get phase(){return phase},get count(){return hits}}
})();
