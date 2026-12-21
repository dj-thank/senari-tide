const fx=$('fx'),ctx=fx.getContext('2d'),aim={x:.51,y:.476};
let undertow=false,triggerIdle=true;
let state='intro',d=0,t=0,clock=0,score=0,hp=8,record=0,counter=0,combo=0,lastHit=-10,elapsedHit=-10,fireAt=0,held=false,shake=0,flare=0,hurt=0,ringHit=0,bossAge=0,pierced=0,ricochet=0,nextBird=.67,ebb=-10,level=0,bossTime=-1,alertShown=-1,finishAt=0,warning=0,call='',
  panHold=0,frames=0,acc=0,layoutSeed=seed,debug=false;
const fxTape=[],stopIcons=[...document.querySelectorAll('.stop')],previewBugs=bugs.slice(-2);
const pad=(a,n=6)=>String(a).padStart(n,'0');
const levelSnap=(a)=>smooth((a-.03)/1.06)*(1-smooth((a-3.58)/1.33));
const highKey=()=>['tide17-normal-8','tide17-guide-8','tide17-storm-8','tide17-night-10','tide17-jaw-11','tide17-express-12','tide17-whole-15'][journey.slot];
const shipLogs=[0,0,0,0,0,0,0];
function readHigh(){
 try{shipLogs[journey.slot]=max(shipLogs[journey.slot],Number(visitorRecords.getItem(highKey()))||0)}catch(e){}
 record=shipLogs[journey.slot]
}
readHigh();
// Keep the first signal flare and the first explosive round off the
// canvas gradient compilation path. Rasterise these lights on a small
// software surface once per aspect ratio. One shared image keeps the
// backing store below 2 MiB even on a 4K display.
const edgeLight=(()=>{
 const tile=320,sheet=document.createElement('canvas');
 sheet.width=tile*3;sheet.height=tile*2;
 const g=sheet.getContext('2d',{willReadFrequently:true}),fields={};
 let aspect=-1;
 function paint(i,name,r0,r1,stops){
    const x=i%3*tile,y=Math.floor(i/3)*tile,half=tile/2;
    const radius=(half-2)/r1;
    const brush=g.createRadialGradient(x+half,y+half,radius*r0,x+half,y+half,radius);
    for(const [u,colour] of stops)brush.addColorStop(u,colour);
    g.fillStyle=brush;g.fillRect(x,y,tile,tile);
    fields[name]={x:x+2,y:y+2,r1}
 }
 function fit(w,h){
    if(!w||!h||abs(w/h-aspect)<.0001)return;
    aspect=w/h;g.clearRect(0,0,sheet.width,sheet.height);
    paint(0,'signal',h*.06/(max(w,h)*.738),1,[[0,'#ffe22900'],[1,'#ff7539']]);
    paint(1,'shell',0,1,[[0,'#ffeac9'],[.17,'#ff9d36'],[.53,'#d8461178'],[1,'#dd320800']]);
    paint(2,'guard',h*.17/max(.62*w,.612*h),1.23,[[0,'#94f3df00'],[1,'#8fffe2']]);
    const inner=.162*h/max(.691*h,.573*w);
    paint(3,'hit',inner,1.8,[[0,'transparent'],[1,'#9d1a09']]);
    paint(4,'tide',inner,1.3,[[0,'transparent'],[1,'#4df9d9']]);
    paint(5,'horn',.416/1.16,1.22,[[0,'#154c4c00'],[.63,'rgba(0,31,33,.174)'],[1,'rgba(58,185,163,.53)']])
 }
 function draw(name,x,y,radius,opacity){
    if(opacity<=0||!fields[name])return;
    const a=fields[name],r=radius*a.r1,before=ctx.globalAlpha;
    ctx.globalAlpha=before*min(1,opacity);
    ctx.drawImage(sheet,a.x,a.y,tile-4,tile-4,x-r,y-r,r*2,r*2);
    ctx.globalAlpha=before
 }
 // The compositor also compiles a separate path for additive sprites
 // and round-ended sparks. Render a patch behind the opaque loading card,
 // giving the browser a frame to commit it before the deck is shown.
 function prime(){
    ctx.save();
    draw('signal',12,12,12,.18);
    ctx.globalCompositeOperation='lighter';
    draw('shell',12,12,10,.57);
    ctx.strokeStyle='#ffa251';ctx.lineWidth=1.686;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(12,12);ctx.lineTo(21.24,10.72);ctx.stroke();
    ctx.restore()
 }
 return {fit,draw,prime}
})();
function canvasResize(){
 edgeLight.fit(viewportW,viewportH);
 const f=min(1.5,window.devicePixelRatio||1,2304/max(viewportW,viewportH),sqrt(2950000/(viewportW*viewportH)));
 const a=max(1,Math.round(viewportW*f)),b=max(1,Math.round(viewportH*f));
 if(fx.width!==a||fx.height!==b){fx.width=a;fx.height=b}
 fx.style.width=viewportW+'px';fx.style.height=viewportH+'px';ctx.setTransform(a/viewportW,0,0,b/viewportH,0,0)
}
let resizeTimer=0,graphicsDown=false;
function requestLayout(){
 nextDraw=previousDraw=0;
 clearTimeout(resizeTimer);
 resizeTimer=setTimeout(()=>{
   if(graphicsDown)return;resize();canvasResize();
   if(window.loaded&&state!=='go'&&state!=='intro')paint(t,true)
 },122)
}
window.onresize=requestLayout;canvasResize();
function point(v){
 let p=v.clone().project(cam);return {x:(p.x+1)*viewportW/2,y:(1-p.y)*viewportH/2,ok:p.z<1&&p.z>0}
}
function projectedRadius(v,r){
 let z=-v.clone().applyMatrix4(cam.matrixWorldInverse).z;return cam.zoom*.5*viewportH*r/(max(z,.18)*Math.tan(cam.fov*Math.PI/360))
}
const textLabel=(txt,s=2.75)=>{call=txt;warning=t+s;$('notice').textContent=txt;$('notice').hidden=!txt};
function intro(time){
 if(aftertide.showing)return aftertide.preview(time);
 d=0;const port=harbour.observe(time);
 if(port==='rail'){expressLine.preview(time);return}
 drawView(time,d,0,0,-1.177);carriage.update(time);
 for(let b of bugs)if(b.live&&b.perch){advanceInsect(b,0);if(b.mesh.visible)lockIn(b)}
 for(let i=0;i<2;i++){
   const b=previewBugs[i],o=b.mesh;
   if(port==='fang'){o.visible=false;continue}
   b.s=i?-1:1;b.seed=1.63+i*1.24;
   o.position.copy(here(i?9.68:4.681,(i?-1.34:1.961)+.48*sin(.73*time+i),i?3.31+.26*cos(1.64*time):2.729+.22*cos(2*time)));
   o.visible=true;o.scale.setScalar(i?.89:1.013);
   o.rotation.set(.216+.119*sin(i+time),i?.68:-1.08+.232*sin(time*.69),.165+.192*sin(time*1.8+i));
   fly(o,time+1,b.seed);hunt.pose(o,time,b.seed,.083+.027*sin(7*time+i))
 }
}
function hud(){
 const label=(tag,txt)=>{const el=$(tag);if(el.textContent!==txt)el.textContent=txt};
 label('score',pad(journey.points));cox.display();
 const life=$('lives');
 if(life.dataset.count!==String(hp)||life.dataset.coach!==String(railRun)){
   life.dataset.coach=String(railRun);
   life.dataset.count=hp;life.toggleAttribute('data-low',hp<=2);
   label('hullLevel',(railRun?'列車':'艇')+'の耐久　'+hp+' / 8');
   life.innerHTML=Array.from({length:8},(_,j)=>'<i class="'+(hp>j?'':'lost')+'"></i>').join('');
 }
 label('signalCount',(railRun?'信号弾　':'復旧信号　')+counter+' / 4');
 label('site',railRun?pursuit.stop():journey.chapter===1?(d<65?'黒鉄の瀬':d<134?'水没林':d<212?'放電水域':d<278?'川表の鉄橋':bossTime>=0?'雨代　夜の決戦':'雨代の淵'):mooring.active?'小浦　出航桟橋':d<65?'小浦駅跡':d<134?'支柱根の森':d<212?'霧の切通し':d<278?'旧鉄橋':bossTime>=0?'終点　雨代駅':'雨代の淵');
 $('timeline').style.width=min(100,d/308*100)+'%';
 label('chain',combo>=2?combo+' 連'+(combo>=4?'  ×'+(1+Math.floor(combo/4)):''):'');whistle.display();stores.display();blackwater.display();splitClock.move();
 $('notice').hidden=t>warning||!call||(bugs.some(b=>b.live&&b.plated&&b.remaining<.208));
 $('notice').classList.toggle('ambush',bossTime<0&&bugs.some(b=>b.live&&b.size>.125*viewportH));
 if(railRun){pursuit.hud();return}
 $('boss').hidden=mooring.active||finishAt>0||(rapidsRun?(!blackwater.busy&&bossTime<0):bossTime<0);
 label('bigName',rapidsRun?'黒 鉄':'潮招き');
 $('plates').style.width=100*(rapidsRun?blackwater.ratio:marks.reduce((a,x)=>a+x.hp,0)/36)+'%'
}
let lockedUntil=0;
function muteSceneForFilm(){
 portable.stop();
 if(ac?.state==='running'&&state!=='go')ac.suspend()
}
const isLocked=()=>journey.waiting||graphicsDown||chartRoom.busy||performance.now()<lockedUntil||window.logbook.blocked();
function clearWreck(){
 $('cover').classList.remove('wrecked');$('wreck').hidden=true;D.body.classList.remove('foundered');
 lockedUntil=0;
 for(const node of [$('collision'),$('lives')])for(const a of node.getAnimations())a.cancel()
}
function controls(running){
 if($('crewOpen'))$('crewOpen').hidden=running||state!=='intro';
 nextDraw=previousDraw=0;
 $('motor').hidden=running||state!=='intro';
 if($('motorTip'))$('motorTip').hidden=true;
 portable.start(running);
 if(running){clearWreck();window.logbook.mode('go',courseSlot())}
 D.body.classList.toggle('running',running);$('cover').hidden=running;$('hud').hidden=!running;$('pause').hidden=!running;
 if(!running){ctx.clearRect(0,0,viewportW,viewportH);releaseFire()}
}
// At the old station the feeder cuts in just after the first rush.
 // Never draw a red lamp before it can be shot. Other signals keep
 // their longer range, so holding one for a later swarm is a choice.
function relayReach(s){return s===signals[0]?22.51:33}
function activateSignal(s,used){
 s.used=used;
 s.live=used||state==='intro'||s.d-d<=relayReach(s);
 s.lens.material.color.setHex(used||!s.live?0x37201b:0xff5532);s.idle.material.color.setHex(used?0x64ffb3:0x162624);
 s.glow.material.color.setHex(used?0x4bffcd:0xff3314);
 stopIcons[signals.indexOf(s)].classList.toggle('ok',used)
}
function changeTide(){
 if(!window.loaded||state==='go'||state==='paused')return;
 selectRoute(undertow?0:2)
}
function start(atDock=false,castOff=false){
 if(!window.loaded)return;
 if(state==='paused'){pause();return}
 if(!castOff)mooring.hide();
 if(!castOff)releaseFire();
 radioCaptions.reset();
 handset.stop(castOff);soundOn();
 harbour.reset();readHigh();resetBook();splitClock.reset();runTape.length=0;
 if(!crew.active&&!atDock&&journey.chapter<1)window.logbook.begin(journey.slot);
 D.querySelector('#where small').textContent=journey.active&&!atDock?'全線 '+(journey.chapter+1)+' / 4　'+journey.leg:'瀬鳴島　／　'+(atDock?'操船教習':rapidsRun?'巨鰐の瀬':nightRun?'夜行列車':guided?'案内つき':undertow?'荒潮':'旧軽便線');
 for(const [i,o] of stopIcons.entries()){
   o.dataset.river??=o.style.left;
   o.style.left=railRun?((express.flares[i]+160)/express.final*100).toFixed(2)+'%':o.dataset.river;
 }
 const sendingOff=state==='intro';
 state='go';frames=acc=0;triggerIdle=true;d=t=score=counter=combo=pierced=ricochet=shake=flare=hurt=ringHit=fireAt=level=finishAt=0;held=false;hp=8;
 hullStrike.reset();hullHistory.t=-1;hullMotion.value.set(0,0,0,0);foam.visible=false;
 nextBird=1.07;lastHit=elapsedHit=ebb=-11;bossTime=alertShown=-1;seed=layoutSeed;
 fxTape.length=0;clearImpacts();carriage.reset();crossingNotes.length=0;cox.reset();controls(true);signals.forEach(s=>activateSignal(s,false));for(let b of bugs){b.live=b.mesh.visible=false}
 for(let a of flyOff)a.mesh.visible=false;
 for(let a of vanes)a.mesh.visible=false;
 if(sendingOff){for(let b of previewBugs)retireFly(b,1)}disperse();
 tideFight.reset();titan.visible=false;hitSite=null;watchLights.start();clearPlant();runoff.clear();
 if(railRun){
   D.querySelector('#where small').textContent=journey.active?'全線 3 / 4　落日特急':throughLine.first?'落日特急　／　通し切符':'落日特急　／　最後尾';
   for(const b of bugs)b.live=b.mesh.visible=false;
   cue('go');expressLine.begin();hud()
 }else if(atDock){
   mooring.begin();textLabel('',0);mooring.tick(0)
 }else{
   textLabel(rapidsRun?'水面を見ろ　／　巨鰐が潜んでいる':nightRun?'夜行　／　赤信号を4基撃ち、終点に列車を通せ':undertow?'荒潮　／　黄縁の殻は舵で振り落とせ':guided?'赤い口を撃とう　／　信号で修復':comfort.lockFire?'一度押すと連射　／　もう一度で停止':'長押しで連射　／　赤い口を撃て',2.471);
   cue('go');drawView(0,0,0,0,-1.177);blackwater.begin();carriage.update(0);hud()
 }
 last=performance.now()
}
function pause(){
 if(aftertide.showing)return aftertide.pause();
 if(crew.active)return crew.rest();
 handset.stop();
 if(state==='go'){
   state='paused';
   summaryMenu(railRun?'停　車':'停　船',courseName()+'　／　'+$('site').textContent+'<br>'+(railRun?'光る翅を壊せ。赤い信号弾で回復、汽笛でスロー。':mooring.active?'出航前の練習は、自分のペースで進められます。':rapidsRun?'喉を連射、矢印で回避。流木3本で炸裂弾を補給。':'赤信号で回復。橙のブイで炸裂弾、緑で装甲。'),railRun?'運転を再開':'航行を再開','');
   if(ac)ac.suspend()
 }else if(state==='paused'){
    state='go';controls(true);last=performance.now();if(ac&&!readyShot)ac.resume();
    hud();paintHUD()
 }
}
// Submit only the scored events. Aim and keyboard input stay in the game.
const runTape=[];
function addMark(kind,value,actor){
 if(runTape.length<1501)runTape.push([Math.round(t*1000),kind,value,actor,kind===1?combo:0])
}
function flatCredit(value,actor){score+=value;addMark(0,value,actor)}
function done(ok){
 state=ok?'won':'lost';held=false;handset.stop();if(!ok)handset.buzz('lost');cue(ok?'clear':'slam');
 if(ac)engine.gain.setTargetAtTime(.005,ac.currentTime,.4);
 const previous=record;
 const leg={course:courseSlot(),points:score,won:ok,hp,duration:Math.round(t*1000),events:runTape.slice()};
 const result=journey.active?journey.combine(leg):leg;
 const interim=journey.active&&ok&&!result.won;
 shipLogs[journey.slot]=record=max(result.points,record);try{visitorRecords.setItem(highKey(),String(record))}catch(e){}
 if(ok)splitClock.finish();
 throughLine.arrive(ok);punchBook.arrive(ok,journey.active?0:previous);
 if(interim)journey.transfer();else endChart(ok);
 portable.finish(ok);
 window.logbook.finish(result,interim)
}
let hitSite=null;
function damage(severity=1,index=-1,force=false,p=null){
 if(state!=='go'||mooring.active||(!force&&t-elapsedHit<.679)||finishAt>0)return;
 if(t<coverUntil){recordEvent('guard',index,severity,hp);return}
 if(stores.guardHit(p?.x<viewportW*.5?-1:1,severity,index))return;
 lossCause=debrief(index,severity);
 hitSite=p?{x:p.x/viewportW,y:p.y/viewportH}:null;
 elapsedHit=t;hp=max(0,hp-severity);combo=0;hurt=1;shake=severity>1?1.08:.902;
 const side=(!railRun&&bugs.find(b=>b.index===index)?.s)||(hitSite?.x<.5?-1:1);
 if(!railRun)hullStrike.nick(side,severity);
 impactHUD(side,severity,lossCause[0]);
 addMark(2,severity,index);strikeHull(side,severity,hp===0);
 recordEvent('damage',index,severity,hp);handset.buzz('hurt',side,severity);
 if(hp<=0)done(false);else cue('slam',side*.47)
}
function strikeHull(side,cost,fatal){
 // One attack and one health deduction. A short rebound travels across the ribs.
 const hard=cost>=2||fatal;
 if(ac){
   trigger('thud',hard?.77:.54,side*.53,.76+.046*audioDie(),.008,4380,.395,.64);
   trigger('hookClack',hard?.57:.346,side*.35,.827+.083*audioDie(),.097,9120,.239,.39,.066);
   trigger(railRun?'metal':'timber',hard?.72:.414,-side*.316,(railRun?.821:.65)+.089*audioDie(),.201,7330,.484,.616,.02);
   if(hard)trigger('metalB',.349,-side*.49,.657,.297,6920,.55,.69);
   if(fatal){trigger('rattle',.427,-side*.64,.673,.329,5590,1.51,.75);trigger('hullB',.49,.12,.77,.44,2290,1.587,.51)}
 }
 const panel=$('collision'),life=$('lives');
 panel.style.setProperty('--bank',side>0?'right':'left');
 for(const el of [panel,life])for(const a of el.getAnimations())a.cancel();
 if(window.tidePort.motion.matches)return;
 panel.animate([{opacity:0},{opacity:hard?.87:.55,offset:.08},{opacity:.16,offset:.22},{opacity:.48,offset:.33},{opacity:.11,offset:.45},{opacity:hard?.37:.2,offset:.55},{opacity:0}],{duration:512,easing:'linear'});
 life.animate([{transform:'skewX(-18deg)'},{transform:'translateX('+9*side+'px) skewX(-18deg)',filter:'brightness(1.7)'},{transform:'translateX('+-4*side+'px) skewX(-18deg)'},{transform:'skewX(-18deg)'}],{duration:269});
}
function points(baseScore,q,message,actor){
 combo=t-lastHit<1.85?min(15,combo+1):1;lastHit=t;whistle.streak();
 let v=baseScore*(1+Math.floor(combo/4));score+=v;addMark(1,baseScore,actor);cue('point',q.x/viewportW-.5);
 fxTape.push({kind:2,x:q.x,y:q.y-28,life:.68,born:t,str:message||'+'+v})
}
function targets(){
 if(railRun)return pursuit.targets();
 if(mooring.active){const m=mooring.mark();return m?[m]:[]}
 let out=[];const jelly=medusa.target();if(jelly)out.push(jelly);
 blackwater.targets(out);stores.targets(out);
 for(let b of bugs)if(b.live){let a=huntMark(b);if(a)out.push(a)}
 for(let s of signals)if(!s.used&&s.live&&s.d-d>2.08)out.push({p:s.p,r:max(25,.052*viewportH,projectedRadius(s.p,.835)),s});
 if(titan.visible&&bossAge>1.24)for(let m of marks)if(m.hp>0&&m.open&&m.p.y>level+.033)out.push({p:m.p,r:max(viewportH*.052,projectedRadius(m.p,m.s===1?.59:m.s===0?.576:.423)),m});
 return out.map(x=>({...point(x.p),...x})).filter(x=>x.ok)
}
function pulse(){
 if(aftertide.showing)return aftertide.shoot();
 if(crew.active)return crew.shoot();
 if(state!=='go'||finishAt)return;
 takeWatch();
 const x=aim.x*viewportW,y=aim.y*viewportH;
 const {hit,best,obstacle}=resolveRound(x,y,targets());
 // Keep fractional timing between frames while held. A new burst starts
 // a fresh mechanical cycle; it cannot inherit a missed firing deadline.
 const fresh=triggerIdle||t-lastShot>.153;
 fireAt=whistle.interval(fresh?t:fireAt);
 triggerIdle=false;flare=1;onRound(hit,obstacle);handset.buzz('shot');cue('pulse',aim.x*1.6-.8);
 if(!hit)return;
 ringHit=.147;ricochet=0;
 if(railRun){watchBook.hits++;pursuit.shoot(hit,best,fresh);feedback(hit,best);return}
 if(hit.school){mooring.hit(hit);return}
 if(hit.pick){watchBook.hits++;stores.stock(hit);feedback(hit,best);return}
 const charged=stores.charge(hit);
 if(hit.block)watchBook.blocked++;else watchBook.hits++;
 const {b,s,m}=hit;
 if(hit.jaw||hit.log)blackwater.strike(hit,charged);
 else if(hit.spore)medusa.hit(hit);
 else if(hit.frayed)frayWing(b,hit);
 else if(b){
   hitAnimal(b,hit,best,charged)
 }else if(s){
   const repaired=hp<8;if(repaired)watchBook.repairs++;counter++;activateSignal(s,true);hp=min(8,hp+1);ebb=t;cue('sweep');points(650,hit,'信号復旧',-1-signals.indexOf(s));witness.breakLight(hit.p,false);
   let cleared=sweepNear();
   textLabel(counter===4?'全線復旧　／　主を倒して最終列車を通せ':(cleared?'群れを払った　'+cleared+'体':'干潮　水底の線路が見える')+(repaired?'　／　艇体 ＋1':''),counter===4?2.47:1.71);recordEvent('signal',counter,cleared,hp)
 }else if(m)tideFight.hurtPlate(hit,charged);
 feedback(hit,best)
}
function tick(dt){
 if(aftertide.showing)return aftertide.tick(dt);
 if(crew.active)return crew.step(dt);
 onKeyBoard(dt);
 if(!readyShot)radioCaptions.update(dt);
 if(readyShot){if(held||handset.trigger)pulse();return}
 dt*=pilotSlow()*whistle.move(dt);
 t+=dt;pierced=max(0,pierced-dt);ricochet=max(0,ricochet-dt);shake=max(0,shake-2.07*dt);hurt=max(0,hurt-dt*1.6);ringHit=max(0,ringHit-dt);flare=max(0,flare-13*dt);
 if(mooring.active){mooring.tick(dt);return}
 if(t-lastHit>1.84)combo=0;
 if(railRun){expressLine.step(dt);return}
 d=min(308,d+dt*(6.1+.79*sin(t*.94)+.34*cos(1.66*t)));
 if(finishAt>0){
   const u=sat((t-finishAt-1.061)/(homeSpan-1.061));
   d=308+30*u*u*(2.425-1.425*u)+(lastTrain.ride()?5.7*smooth((t-finishAt-5.36)/3.99):0)
 }
 level=-.515*levelSnap(t-ebb)*(rapidsRun?blackwater.backwash(t):1);
 railPhase.value=1.-smooth((t-ebb-.84)/1.62)+smooth((t-ebb-3.55)/1.31)*(1.-smooth((t-ebb-4.4)/.77));
 if(d>302&&bossTime<0){bossTime=t;cue('horn');titan.visible=!rapidsRun}
 if(d>289&&d<303)handset.swell('giant',sat((d-289)/14));
 else if(!finishAt&&outfalls.some(f=>abs(f.d-d)<4.5))handset.swell('spray',.55+.35*sin(t*14));
 bossAge=bossTime>=0?t-bossTime:0;
 mooring.release();cox.move(dt);hullStrike.move();drawView(t,d,level,shake,-1.177*(1.-smooth(t/.86)));
 if(t>nextBird&&bossTime<0){cue('chirp',sin(t));nextBird=t+between(3.6,8.25)}
 staging(dt);
 if(state==='go')medusa.animate();
 if(state!=='go')return;
 for(let i=0;i<signals.length;i++){
   const s=signals[i];if(s.used)continue;
   if(!s.live&&s.d-d<=relayReach(s)){
      activateSignal(s,false);
      recordEvent('relay',i+1,s.d-d,hp);
      if(ac)trigger('metal',.144,soundPos(s.p).pan,1.224,0,8500,.234,.476,.069)
   }
   if(s.live&&alertShown<i&&s.d>d){
      alertShown=i;textLabel(i===0?'赤信号を撃て　／　群れを払って艇を修復':'赤信号　／　群れを払って艇を修復',i===0?2.316:1.62)
   }
 }
 if(!rapidsRun&&t>=10.91&&t-dt<10.91&&t>warning)textLabel('左右の翅を撃って落とせ',2.1);
 stores.move();
 if(rapidsRun)blackwater.animate(dt);else if(titan.visible)tideFight.animate(dt);
 if(state!=='go')return;
 if(!held&&!handset.trigger)triggerIdle=true;
 else if(t+.00001>=fireAt&&state==='go'&&!finishAt)pulse();
 advanceFlyOff();driftVanes();exposeFlies();drawImpacts(t);
 animalWake(t,level);
 // Read contact positions and pulse intensity after this tick's movement.
 if(v4.deck)scanWaters(t,d);carriage.update(t);
 driveAudio(t,d);hud()
}
function paintHUD(){
 if(aftertide.showing)return aftertide.hud();
 if(crew.active)return crew.overlay();
 let w=viewportW,h=viewportH,x=w*aim.x,y=h*aim.y;
 ctx.clearRect(0,0,w,h);
 ctx.save();
 if(hurt>0||t-ebb<.518){
  let px=.5+((.5-(hitSite?.x??.5))*.45),py=.5+(.5-(hitSite?.y??.5))*.34;
  const strength=hurt>0?hurt*.693*smooth((t-elapsedHit)/.089):.56*(1-(t-ebb)*1.9);
  edgeLight.draw(hurt?'hit':'tide',(hurt?px:.5)*w,(hurt?py:.5)*h,max(.691*h,.573*w),strength*(comfort.gentler?.38:1))
 }
 if(mooring.active){
   mooring.reticle(h);steerSight(w,h);gunSight(x,y,h);speaker.label(w,h);ctx.restore();return
 }
 whistle.paint(w,h);stores.sparks(w,h);
 const active=targets(),urgent=railRun?null:priority(active),seen=[];
 if(railRun)pursuit.mark(active,w,h);
 // Occlusion in the camera plane. An animal can remain in front of the
 // sight for several frames after it drops out of the list of hit boxes.
 const closeHeads=[];
 const headMask=(mesh)=>{
   const centre=V(0,.014,.219).applyMatrix4(mesh.userData.neck.matrixWorld);
   const p=point(centre);if(!p.ok)return;
   const z=-centre.clone().applyMatrix4(cam.matrixWorldInverse).z;
   const r=projectedRadius(centre,mesh.scale.x*.323);
   const cover=smooth((r/h-.048)/.048);
   if(cover>0)closeHeads.push({mesh,x:p.x,y:p.y,r,z,cover})
 };
 if(active.length){
   for(let b of bugs)if(b.live&&b.size>h*.069)headMask(b.mesh);
   for(let b of flyOff)if(b.mesh.visible&&t-b.when<.66)headMask(b.mesh)
 }
 for(let a of active){
   if(railRun)break;
   if(a.b&&a.b.remaining>1.45&&a!==urgent&&!a.b.plated)continue;
   ctx.globalAlpha=1;
   if(closeHeads.length){
     const z=-a.p.clone().applyMatrix4(cam.matrixWorldInverse).z;
     for(let e of closeHeads){
       if(a.b?.mesh===e.mesh||z<e.z+.34)continue;
       let clearance=Math.hypot(a.x-e.x,a.y-e.y-(a.s?9:0))-(e.r+a.r*1.08);
       ctx.globalAlpha*=1.-e.cover*(1.-smooth((clearance+.21*e.r)/(e.r*.52)));
     }
     if(ctx.globalAlpha<.013)continue
   }
   if(ctx.globalAlpha>.33)seen.push(a);
   if(a.b){
     if(a!==urgent)drawWarning(a,h)
   }else paintMark(a,h,urgent)
 }
 ctx.globalAlpha=1;ctx.shadowBlur=0;
 if(!railRun)drawScope(urgent&&seen.includes(urgent)?urgent:null,w,h);
 for(let j=fxTape.length-1;j>=0;j--){
   let a=fxTape[j],u=(t-a.born)/a.life;
   if(u>1){fxTape.splice(j,1);continue}ctx.globalAlpha=1-u;
   {ctx.font='bold '+Math.round(min(23,max(14,h*.0217)))+'px Consolas,Meiryo';ctx.shadowBlur=4;ctx.shadowColor='#071e17';ctx.fillStyle='#ffedb1';ctx.textAlign='center';ctx.fillText(a.str,a.x,a.y-u*38);ctx.shadowBlur=0}
 }
 ctx.globalAlpha=1;
 if(!readyShot)steerSight(w,h);
 drawResponse(w,h);if(!finishAt)gunSight(x,y,h);speaker.label(w,h);ctx.restore()
}
// A latched shot follows exactly the same pulse cadence and hit tests as
// a held trigger. Transitions and cancelled gestures always release it.
let lockedShot=false,restoreVolume=comfort.loudness||100;
function latchShot(active){
 lockedShot=active;
 $('sustained').hidden=!active;
}
function pullTrigger(){
 if(comfort.lockFire){latchShot(!lockedShot);held=lockedShot}
 else held=true;
 if(held&&fireAt<=t)pulse();
 if(!held)triggerIdle=!handset.trigger
}
window.addEventListener('senari-input',()=>{
 if(!window.loaded)return;
 handset.showHelp();mooring.refresh()
});
window.addEventListener('senari-comfort',()=>{
 masterOn=comfort.loudness>0;portable.settings();
 if(masterOn)restoreVolume=comfort.loudness;
 if(ac&&outBus)outBus.gain.setTargetAtTime(.941*comfort.loudness/100,ac.currentTime,.018);
 if(lockedShot&&!comfort.lockFire)releaseFire();
 radioCaptions.update(0);mooring.refresh();
 if(state==='intro'||state==='paused')handset.showHelp();
});
function locationOf(e){
 if(typeof e.clientX!=='number')return;
 const y=e.clientY;
 // A light taper near the deck and sky keeps the very edge targetable.
 const offset=e.pointerType==='touch'&&comfort.raiseAim?
   min(54,.107*viewportH,max(0,y*.47),max(0,(viewportH-y)*.88)):0;
 aim.x=sat(e.clientX/viewportW);aim.y=sat((y-offset)/viewportH)
}
let finger=null,stopTap=null;
// A second mouse button in the same chord generates pointermove. Browsers
// may suppress the compatibility mousedown when the initial touch is
// captured. Read the changed button once, including a left press made
// after the helm button or a wheel click during a burst. Moving across
// the centre never reverses a turn. The bit mask ignores release events.
function pressOnDeck(e){
  if(state!=='go'||finishAt)return;
  if(e.button===1){e.preventDefault();if(aftertide.showing)aftertide.slow();else whistle.release();return}
  if(e.button===2){
     e.preventDefault();cox.press(e.clientX<viewportW*.5?-1:1,'mouse');return
  }
  if(e.button!==0||finger!==null)return;
  if(e.pointerType==='mouse'&&proLink.acceptsMouse?.(e)===false){e.preventDefault();return}
  finger=e.pointerId;e.preventDefault();$stage.setPointerCapture(e.pointerId);
  locationOf(e);
  // On a touchscreen there is no hovering to take aim. A second tap
  // stops fire, but a drag can reacquire a target without losing a shot.
  stopTap=e.pointerType==='touch'&&comfort.lockFire&&lockedShot?[e.clientX,e.clientY]:null;
  if(!stopTap)pullTrigger()
}
$stage.onpointerdown=pressOnDeck;
$stage.onpointermove=e=>{
 if(e.pointerType==='mouse'&&proLink.acceptsMouse?.(e)===false){
    if(finger===e.pointerId&&!(e.buttons&1))releasePointer(e);
    if(e.button===1||e.button===2)pressOnDeck(e);
    return
 }
 if(finger===null||finger===e.pointerId)locationOf(e);
 if(stopTap&&finger===e.pointerId&&Math.hypot(e.clientX-stopTap[0],e.clientY-stopTap[1])>=9)stopTap=null;
 if(e.pointerType!=='mouse')return;
 if((e.button===0&&(e.buttons&1))||(e.button===1&&(e.buttons&4))||
    (e.button===2&&(e.buttons&2)))pressOnDeck(e);
 if(finger===e.pointerId&&!(e.buttons&1))releasePointer(e)
};
function releasePointer(e){
 if(e.pointerId!==finger)return;
 finger=null;if(e.type!=='pointerup'||stopTap)latchShot(false);
 stopTap=null;
 held=spaceHeld||lockedShot;triggerIdle=!held&&!handset.trigger
}
window.onpointerup=window.onpointercancel=$stage.onlostpointercapture=releasePointer;
$stage.oncontextmenu=e=>e.preventDefault();
window.onblur=()=>{if(state==='go'&&!debug)pause();releaseFire()};
D.addEventListener('visibilitychange',()=>{if(D.hidden&&!debug&&state==='go')pause()});
$('pause').onclick=e=>{e.currentTarget.blur();pause()};
// Keep shadow material variants stable. One deferred buffer resize handles
// rapid taps, window zoom, orientation changes and full-screen changes.
const qualityLabel=()=>{$('quality').textContent='画質　'+['自動','軽量','高'][performanceMode]};
function quality(k){
 if(graphicsDown||!Number.isInteger(k)||k<0||k>2)return;
 performanceMode=k;ql=[1,.64,1][k];acc=frames=headroom=lateFrames=0;slowMobile=false;qualityLabel();requestLayout()
}
qualityLabel();
ren.domElement.addEventListener('webglcontextlost',e=>{
 e.preventDefault();graphicsDown=true;clearTimeout(resizeTimer);aftertide.invalidate();
 if(state==='go')pause();
 // Detach Three's disposal listeners while the original context is still lost.
 // Otherwise its next resize tries to free attachments from another GL context.
 for(const surface of [filmPlane,reflection,arborealCube,sun.shadow.map,expressLine.detachShadow()])surface?.dispose();
 sun.shadow.map=null;capturedForest=false;
 window.logbook.videoReset(true)
});
ren.domElement.addEventListener('webglcontextrestored',()=>{
 try{
   graphicsDown=false;performanceMode=1;ql=.64;frames=acc=0;qualityLabel();
   capturedForest=false;resize();canvasResize();paint(state==='intro'?clock:t,true);
   window.logbook.videoReset(false)
 }catch{graphicsDown=true;window.logbook.videoReset(true)}
});
$('quality').onclick=e=>{e.currentTarget.blur();quality((performanceMode+1)%3)};
window.onkeydown=e=>{
 if(aftertide.showing&&aftertide.key(e))return;
 if(journey.waiting&&!window.logbook.blocked()&&!e.repeat){
    if(e.code==='KeyP'||e.code==='Escape'){e.preventDefault();journey.toggle()}
    else if(e.target.tagName!=='BUTTON'&&(e.code==='Enter'||e.code==='Space')){e.preventDefault();journey.advance()}
    return
 }
 if(e.target.matches?.('a,form *'))return;
 if(!window.loaded||isLocked()||e.isComposing||e.ctrlKey||e.altKey||e.metaKey||e.target.matches?.("input,textarea,video,select"))return;
 if(cox.key(e))return;
 if(state!=='go'&&['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code)){
   e.preventDefault();
   if(!e.repeat)walkMenu(['ArrowLeft','KeyA'].includes(e.code)?-1:1);
   return
 }
 if(e.repeat)return;
 if(e.code==='KeyF'){fullscreen();return}
 if(e.code==='KeyP'||e.code==='Escape'){pause();return}
 if(e.code==='KeyM'){window.tidePort.setVolume(masterOn?0:restoreVolume);if(state==='go')textLabel(masterOn?'音声オン':'消音中',1.042);return}
 if(e.target.tagName==='BUTTON'&&(e.code==='Enter'||e.code==='Space'))return;
 if(e.code==='KeyH')changeTide();
 if(e.code==='Enter'&&state!=='go'){e.preventDefault();board();return}
 if(e.code==='Enter'&&mooring.active){mooring.sail();return}
 if(state!=='go')return;
 if(e.code==='KeyQ'){e.preventDefault();whistle.release();return}
 if(e.code==='Space'){e.preventDefault();spaceHeld=!comfort.lockFire;pullTrigger()}
 if(['KeyI','KeyJ','KeyK','KeyL','ShiftLeft','ShiftRight'].includes(e.code))hands.add(e.code)
};
window.onkeyup=e=>{hands.delete(e.code);if(e.code==='Space'){spaceHeld=false;held=lockedShot||(!comfort.lockFire&&finger!==null);triggerIdle=!held&&!handset.trigger}};
// Keep simulation/input on rAF. Carry deadlines across 90/120 Hz displays.
let lastHUD=0,last=0,nextDraw=0,previousDraw=0,lastActivity=performance.now(),lastRate=0;
let slowMobile=false,headroom=0,lateFrames=0;
function awake(){lastActivity=performance.now();if(state==='intro')nextDraw=0}
for(const name of ['pointerdown','keydown','pointermove'])window.addEventListener(name,awake,{passive:true});
D.addEventListener('visibilitychange',()=>{nextDraw=previousDraw=0;last=performance.now();awake()});
function drawDue(now,rate){
 const interval=1000/rate;
 if(rate!==lastRate||!nextDraw){
   nextDraw=now;lastRate=rate;previousDraw=acc=frames=lateFrames=0
 }else if(now-nextDraw>200){
   // Rebase the deadline without throwing away the speed measurement.
   // Otherwise a device below 4 fps can never adapt, even after minutes.
   nextDraw=now
 }
 if(now+.45<nextDraw){
   // Browsers delivering frames a little faster than 30 Hz must not
   // periodically miss a whole 32 ms frame for a 1–2 ms difference.
   if(rate!==30||now-previousDraw<29)return false;
   nextDraw=now
 }
 nextDraw+=interval*(1+Math.floor((now+.45-nextDraw)/interval));
 return true
}
function frame(now){
 let wall=max(0,(now-last)*.001);
 // Give the title its own cadence. No reason to run the valley at the
 // monitor's maximum refresh rate while the player reads the timetable.
 if(state==='intro'&&wall<.03125){if(!debug)requestAnimationFrame(frame);return}
 let dt=min(.075,wall);last=now;
 if(graphicsDown||chartRoom.busy||window.logbook.blocked()||D.hidden){
   if(!graphicsDown&&!chartRoom.busy&&!D.hidden&&window.loaded&&handset.choosing())handset.poll(dt);if(!debug)requestAnimationFrame(frame);return}
 if(journey.waiting){
   handset.poll(dt);journey.update(wall)
 }else if(window.loaded&&!isLocked())handset.poll(dt);
 if(state==='go'||state==='intro'){
  if(state==='intro')clock+=dt;else if(aftertide.showing||!speaker.observe(now))tick(dt);
  const title=state==='intro';
  const tablet=mobileBudget()&&min(viewportW,viewportH)>=600;
  // Keep input, gyro and the simulation on rAF. A hot mobile renderer
  // draws at 30 rather than alternating between missed 60 Hz deadlines.
  const lowPower=tablet||mobileBudget()&&leanScenery&&(navigator.hardwareConcurrency||8)<=4;
  if(slowMobile&&!title&&!readyShot&&!lowPower){
    // Count actual rAF callbacks, including the ones we did not draw.
    // Only try 60 Hz again after sustained spare capacity.
    headroom=wall<.022?headroom+wall:max(0,headroom-.075);
    if(headroom>=2.5){slowMobile=false;headroom=0}
  }
  const paced=lowPower||mobileBudget()&&slowMobile;
  const rate=title?(now-lastActivity>6500?8:mobileBudget()?20:30):readyShot?15:performanceMode===1||paced?30:performanceMode===2&&!compactGPU?120:60;
  const draw=debug||drawDue(now,rate);
  if(draw){
    if(title)intro(clock);
    paint(title?clock:t)
  }
  if(state==='go'&&(draw||rate===30&&now-lastHUD>=15.9)){paintHUD();lastHUD=now}
  const sample=previousDraw?(now-previousDraw)*.001:0;
  if(draw)previousDraw=now;
  if(draw&&sample>0&&performanceMode===0&&frameCounter>10&&now>lockedUntil&&rate>=30){
    // One delayed task should not reduce the quality for the rest of a
    // level. React quickly to sustained pressure, and climb back slowly.
    const busy=state==='go';
    // A single interruption, including a tab switch, must not lower
    // quality. On sustained stalls, do not wait for a full 21-frame window.
    lateFrames=busy&&mobileBudget()&&sample>.061?lateFrames+1:0;
    if(lateFrames>=4&&ql>.65){
       slowMobile=true;headroom=lateFrames=acc=frames=0;
       ql=sample>.095?.64:max(.64,ql-.18);resize()
    }
    acc+=min(sample,.109);frames++;
    const drop=busy?(rate===30?.046:.032):.054;
    if(frames>=(busy&&mobileBudget()&&ql<.98?144:76)||frames>=21&&acc/frames>drop){
       const ms=acc/frames;
       if(busy&&mobileBudget()&&rate===60&&ms>drop){
          slowMobile=true;headroom=0;
          if(ms>.046&&ql>.65){ql=max(.64,ql-.18);resize()}
       }else if(ms>drop&&ql>.65){ql=max(.64,ql-.18);resize()}
       else if(busy&&ms<(rate===30?.035:.0183)&&ql<.98){ql=min(1,ql+.09);resize()}
       frames=acc=0
    }
  }
 }
 if(!debug)requestAnimationFrame(frame)
}
$('cinema').addEventListener('play',muteSceneForFilm,true);
const stowLabels=prepareLabels();
const chartRoom=(()=>{
 const direct=new URLSearchParams(location.search).get('trip')==='rail';
 const sign=$('crossingLoad');
 let river=false,rail=false,connecting=false,toRail=false;
 const turn=()=>new Promise(resolve=>setTimeout(resolve,0));
 async function progress(f){
   const percent=Math.min(99,Math.floor(100*f));
   if(connecting){
      sign.style.setProperty('--progress',percent+'%');
      $('crossingLine').textContent=toRail?
        (f<.31?'線路を点検中':f<.88?'客車を準備中':'まもなく発車'):
        (f<.66?'水路を確認中':f<.91?'舟を準備中':'まもなく出航')
   }else window.logbook.progress(percent);
   await turn();await window.tidePort.clearScreen()
 }
 async function prepareRiver(){
   await initWorld(progress);
   await progress(.749);
   // Only the river draws the clipped water and the cube reflection.
   // Do not upload the first texture while shaders link. On some drivers
   // that blocks the UI thread until the whole shader queue drains.
   let done=0;
   const waitForAsset=job=>job.then(()=>{
      if(++done%4===0&&!connecting)window.logbook.progress(Math.floor(75+12*done/assets.length))
   });
   await Promise.all([Promise.all(assets.map(waitForAsset)).then(clusterAtlas),warmPrograms()]);
   await progress(.926);river=true;
   if(connecting){
      harbour.reset();drawView(clock,0,0,0,-1.177);
      carriage.update(clock)
   }else intro(clock);
   await prepareEncounters(progress);await progress(.982)
 }
 async function prepareRail(step=progress){
   // A hover must never block the river menu. Warm the shaders only after
   // the express is chosen. Don't start the ticket clock until the first
   // input is safe, even on the two-leg passage from the river.
   if(connecting){
      harbour.reset();
      await step(.105);
      expressLine.preview(clock)
   }else intro(clock);
   await step(.421);
   await Promise.all([expressLine.prepare(),Promise.all(assets)]);
   await step(.818);expressLine.preheat(clock);await step(.96);
   rail=true
 }
 async function connect(kind,dock,full){
   if(connecting)return;
   connecting=true;toRail=kind===5;
   soundOn();handset.stop();releaseFire();
   sign.hidden=false;sign.style.setProperty('--progress','2%');$('cover').inert=true;
   $('boardingPlace').textContent=['小浦駅','操船教習','荒潮','夜行','巨鰐の瀬','落日特急'][kind];
   try{
      sign.classList.toggle('towardSunset',toRail);
      await progress(.024);if(toRail)await prepareRail();else await prepareRiver();
      // Returning to another tab during shader warmup must not discard the trip.
      if(full&&D.hidden)await new Promise(resolve=>{
        const back=()=>{if(!D.hidden){D.removeEventListener('visibilitychange',back);resolve()}};
        D.addEventListener('visibilitychange',back);back()
      });
      sign.hidden=true;$('cover').inert=false;connecting=false;
      if(state!=='go'&&state!=='paused'&&!graphicsDown&&!D.hidden&&!isLocked()){
         selectRoute(kind,dock,full)
      }else{
         landing()
      }
   }catch(e){
      connecting=false;sign.hidden=true;$('cover').inert=false;
      $('cover').hidden=false;window.loaded=false;window.loadTrouble(e)
   }
 }
 async function boot(){
   clock=aspect>.75&&direct?1.129:1.716;layoutSeed=611351203;
   edgeLight.prime();
   await progress(.055);prepareSpeaker();
   if(direct){
      // The express has its own world. Avoid generating the entire submerged
      // valley and compiling all its water variants just to draw the rails.
      await prepareRail();
   }else await prepareRiver();
   paint(clock,true);ctx.clearRect(0,0,viewportW,viewportH)
 }
 async function rescue(label){
   if(connecting||graphicsDown||D.hidden)return false;
   connecting=toRail=true;
   soundOn();handset.stop();releaseFire();
   sign.hidden=false;sign.classList.add('towardSunset');sign.style.setProperty('--progress','2%');
   $('cover').inert=$('toolbar').inert=true;$('boardingPlace').textContent=label;
   try{
     await progress(.06);
     if(!rail)await prepareRail(aftertide.prepared?progress:f=>progress(f*.68));
     if(!aftertide.prepared)await aftertide.prepare(progress);
     await progress(.99);
     if(D.hidden)await new Promise(resolve=>{
       const back=()=>{if(!D.hidden){D.removeEventListener('visibilitychange',back);resolve()}};
       D.addEventListener('visibilitychange',back);back()
     });
     return !graphicsDown&&!window.logbook.blocked()
   }catch(error){
     window.loaded=false;window.loadTrouble(error);return false
   }finally{
     connecting=false;sign.hidden=true;$('cover').inert=$('toolbar').inert=false
   }
 }
 async function pair(){
   if(river&&rail)return;
   connecting=true;
   try{
     if(!river){toRail=false;await prepareRiver()}
     if(!rail){toRail=true;await prepareRail()}
   }finally{connecting=false;harbour.reset()}
 }
 return {boot,connect,pair,rescue,get ready(){return river},get railReady(){return rail},get busy(){return connecting}}
})();
chartRoom.boot().then(()=>{
 stowLabels();$('ready').hidden=true;$('cover').hidden=false;$('toolbar').hidden=false;
 $('go').textContent='全線をスタート';$('lesson').disabled=$('launch').disabled=$('storm').disabled=$('night').disabled=$('fang').disabled=$('rail').disabled=false;
 last=performance.now();window.loaded=true;window.logbook.ready();harbour.offer();handset.showHelp();if($('crewOpen'))$('crewOpen').hidden=false;aftertide.boot();if(!aftertide.showing)crew.boot();
 joyLink.start();
 window.removeEventListener('error',loadTrouble);
 if(!debug)requestAnimationFrame(frame)
}).catch(loadTrouble);
