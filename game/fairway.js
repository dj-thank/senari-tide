// One shared campaign for mouse, two-finger touch, keyboard and gamepad.
// A transfer never rolls the clock back: score, cleared signals, spent
// shells, scars and broken claws all stay where the player left them.
let railRun=false,rapidsRun=false,nightRun=false,guided=false,spaceHeld=false,readyShot=false,coverUntil=-1,lossCause=null,revivals=0;
const watchBook={hits:0,stops:0,casts:0,evades:0,crits:0,down:0,damage:0,blocked:0,repairs:0};
const initialCopy={title:$('title').innerHTML,sub:$('sub').dataset.river||$('sub').innerHTML,help:$('control').innerHTML};
const courseName=()=>railRun?'落日特急':rapidsRun?'巨鰐':nightRun?'夜行':undertow?'荒潮':guided?'案内つき':'通常';
const mayResume=()=>state==='lost'&&!undertow&&(guided||!revivals);
const courseSlot=()=>railRun?5:rapidsRun?4:nightRun?3:undertow?2:guided?1:0;
const hands=new Set();
function choices(){return [...$('passage').querySelectorAll('button'),$('standings'),$('entry'),$('resultPost')].filter(n=>!n.hidden&&!n.disabled&&n.getClientRects().length>0)}
function walkMenu(dir){
 if(state==='go'||!window.loaded)return;
 const menu=choices();
 if(!menu.length)return;
 const current=max(0,menu.indexOf(D.activeElement));
 menu[(current+dir+menu.length)%menu.length].focus()
}
function releaseFire(){
   hands.clear();spaceHeld=false;held=false;triggerIdle=true;latchShot(false);
   if(finger!==null&&$stage.hasPointerCapture(finger))$stage.releasePointerCapture(finger);
   finger=null;stopTap=null
}
function resetBook(){
 for(let key in watchBook)watchBook[key]=0;
 lossCause=null;readyShot=false;revivals=0;coverUntil=-1;resetResponse();punchBook.clean();whistle.reset();medusa.reset();lastTrain.reset();blackwater.reset();stores.reset();
}
function logPlay(name,index,v,x){
 if(mooring.active)return;
 whistle.award(name,index,v,x);
 switch(name){
  case 'cast':watchBook.casts++;break;
  case 'evade':watchBook.evades++;break;
  case 'stop':watchBook.stops++;break;
  case 'kill':if(x)watchBook.crits++;
  case 'down':case 'sweep':watchBook.down++;break;
  case 'damage':watchBook.damage+=v;break
 }
}
function debrief(index,severity){
 if(railRun)return pursuit.loss(index);
 const b=bugs.find(b=>b.index===index);
 const turn=cox.test?.index===index?cox.test.side:-Math.sign(b?.s||1);
 const way=turn>0?'右':'左',name=(handset.aiming||matchMedia('(pointer:coarse)').matches)?way:turn>0?'右（D）':'左（A）';
 if(index<=-210&&index>-220)return ['電気クラゲの放電','紫に光る傘を撃つと、近くの灯蛉もまとめて倒せる。'];
 if(rapidsRun&&index>=10000)return ['尾で飛ばされた流木','金色の印がついた流木は一発で砕ける。手前の一本から狙おう。'];
 if(rapidsRun&&index>=80)return ['黒鉄の噛みつき','開いた喉に連射。間に合わないときは'+name+'へ舵を切ろう。'];
 if(index>=100)return ['大鋏の直撃','鋏が上がったら光を連射。危ない時は'+name+'へ。'];
 if(b?.plated)return ['黄縁の殻の食いつき','弾は通らない。爪が掛かったら'+name+'へ切り返そう。'];
 if(b?.ram)return ['大角の突進','矢印が出たら'+name+'へ。口が開けば連射も効く。'];
 if(b?.hook)return ['舷からの噛みつき','手すりに取りつく前に赤い口を狙おう。'];
 return ['灯蛉の噛みつき','開いた赤い口を連射。赤信号で群れを払おう。']
}
function tally(){
 const set=$('manifest');
 const numbers=[['撃退',watchBook.down+watchBook.casts],['回避',watchBook.evades],[railRun?'信号弾':'信号',counter+' / 4'],['命中率',Math.round(100*watchBook.hits/max(strikeN,1))+'%']];
 if(journey.active){
   numbers[0][1]+=journey.sum('downs');numbers[1][1]+=journey.sum('evades');
   numbers[2]=['信号',journey.lamps+' / 12'];
   numbers[3][1]=Math.round(100*(journey.sum('hits')+watchBook.hits)/max(journey.sum('shots')+strikeN,1))+'%'
 }
 set.innerHTML=numbers.map(([k,v])=>'<span>'+k+'<b>'+v+'</b></span>').join('');set.hidden=false
}
function landing(){
 journey.clear();$('cover').scrollTop=0;harbour.reset();clearWreck();window.logbook.mode('intro');
 releaseFire();handset.stop();mooring.hide();cox.reset();hullStrike.reset();
 clearImpacts();tideFight.reset();titan.visible=false;carriage.reset();
 for(let a of [...flyOff,...vanes])a.mesh.visible=false;
 if(ac){
    cutSources(fxVoices,ac.currentTime);cutSources(onAir,ac.currentTime);
    outBus.gain.setTargetAtTime(0,ac.currentTime,.014);if(ac.state==='running')ac.suspend()
 }
 throughLine.begin(-1);resetBook();railRun=rapidsRun=nightRun=undertow=guided=false;state='intro';d=t=level=score=counter=combo=shake=ringHit=hurt=finishAt=pierced=ricochet=flare=fireAt=0;
 hp=8;bossTime=alertShown=-1;aim.x=.51;aim.y=.476;elapsedHit=lastHit=ebb=-11;
 watchLights.start();signals.forEach(s=>activateSignal(s,false));disperse();clearPlant();runoff.clear();
 fxTape.length=0;crossingNotes.length=0;
 $('cover').classList.remove('results');$('manifest').hidden=true;$('home').hidden=true;
 $('railTitle').textContent='特急';$('rail').removeAttribute('aria-label');$('rail').hidden=$('launch').hidden=$('storm').hidden=$('night').hidden=$('fang').hidden=false;
 $('title').innerHTML=initialCopy.title;$('sub').innerHTML=initialCopy.sub;$('go').textContent='全線をスタート';
 $('launch').textContent='通常';$('storm').textContent='荒潮';
 $('lesson').disabled=false;$('control').innerHTML=initialCopy.help;handset.showHelp();controls(false);
 harbour.offer();clock=1.716;intro(clock);paint(clock,true);last=performance.now()
}
function selectRoute(kind,withDock=kind===1,full=false){
 if(!window.loaded||state==='go'||state==='paused'||isLocked())return;
 if(!full)journey.clear();
 if(!(kind===5?chartRoom.railReady:chartRoom.ready)){chartRoom.connect(kind,withDock,full);return}
 throughLine.begin(full?-1:kind);railRun=kind===5;guided=kind===1;undertow=kind===2;nightRun=kind===3||full&&kind===4;rapidsRun=kind===4;
 start(withDock&&guided)
}
window.tidePort.depart=(route,practice)=>{
 if(practice||route==='whole')journey.begin(practice);
 else {
   const kind=['launch','lesson','storm','night','fang','rail'].indexOf(route);
   if(kind>=0)selectRoute(kind)
 }
};
function restart(){if(journey.active)journey.begin(false);else selectRoute(courseSlot(),false)}
function atJunction(){return state==='won'&&railRun&&!aftertide.showing}
function junctionAction(){
 if(!atJunction())return;
 const pending=journey.active&&window.logbook.boarding();
 $('lesson').disabled=pending;
 $('go').textContent=pending?'乗り継ぎを確認中…':'救難列車へ';
 $('launch').hidden=false;$('launch').textContent=journey.active?'全線をもう一度':'特急をもう一度'
}
window.addEventListener('senari-connection',junctionAction);
function board(){
 if(!window.loaded||isLocked())return;
 $('lesson').blur();
 if(state==='go')return;
 if(state==='paused'){pause();return}
 if(mayResume()){
    releaseFire();handset.stop();soundOn();
    hp=guided?8:6;revivals++;coverUntil=-1;readyShot=true;elapsedHit=-20;triggerIdle=true;fireAt=t;
    shake=flare=hurt=ringHit=ricochet=pierced=0;hitSite=null;combo=0;lastHit=-11;
    state='go';resetResponse();radioCaptions.reset();controls(true);
    if(ac){
       cutSources(onAir,ac.currentTime);voiceUntil=quietUntil=-1;
       cutSources(fxVoices,ac.currentTime);if(ac.state==='running')ac.suspend()
    }
    addMark(3,hp,revivals);recordEvent('continue',revivals,hp,score);
    textLabel('',0);
    hud();paintHUD();last=performance.now();return
 }
 if(atJunction()){
    if(!window.logbook.boarding())aftertide.depart(6,journey.active&&window.logbook.transferring());
    return
 }
 if(state==='intro')journey.begin(true);else restart()
}
function takeWatch(){
 if(!readyShot)return;
 readyShot=false;coverUntil=t+2.15;last=performance.now();portable.start(true);
 if(ac){
   if(ac.state!=='running')ac.resume();
   engine.gain.setTargetAtTime(.725,ac.currentTime,.041);
   trigger('bell',.42,-.086,.87,.034,9480,1.55,.47)
 }
 recordEvent('return',revivals,hp,score);textLabel('応急修理　／　まもなく防護解除',1.828)
}
function summaryMenu(title,sub,primary,help){
 controls(false);
 const paused=state==='paused';
 window.logbook.mode(state,courseSlot());
 $('cover').classList.add('results');$('cover').scrollTop=0;$('pickTrip').hidden=true;
 $('home').hidden=false;$('launch').hidden=!mayResume();$('storm').hidden=$('night').hidden=$('fang').hidden=true;
 $('rail').hidden=state!=='won'||railRun||journey.active;
 if(!$('rail').hidden){$('railTitle').textContent='特急へ乗り継ぐ';$('rail').setAttribute('aria-label','特急へ乗り継ぐ')}
 $('stamp').hidden=paused||state!=='won';$('title').textContent=title;$('sub').innerHTML=sub;$('go').textContent=primary;
 $('launch').textContent='最初から';$('control').innerHTML=help;
 if(!mooring.active)tally();else $('manifest').hidden=true;
 if(paused)handset.showHelp();else junctionAction()
}
function endChart(ok){
 const killed=lossCause||debrief(-1,1),help=ok?punchBook.message():killed[1];
 const reason=railRun?(ok?pursuit.summary():'<strong>'+killed[0]+'</strong>で列車の耐久が尽きた。'):ok?(counter===4?blackwater.bonus?'特急 ＋'+blackwater.bonus+' 点　／　最終列車が鉄橋を通過。':'最終列車が雨代の鉄橋を渡った。':'信号をあと'+(4-counter)+'基復旧すれば、最終列車が走る。'):'<strong>'+killed[0]+'</strong>で艇の耐久が尽きた。';
 const can=mayResume();
 if(!ok){
   $('cover').classList.add('wrecked');$('wreck').hidden=false;$('wreck').lastElementChild.textContent=(railRun?'列車':'艇')+'の耐久　0 / 8';
   D.body.classList.add('foundered');lockedUntil=performance.now()+520
 }
 if(journey.active){
   const total='小浦発　'+journey.points.toLocaleString('ja-JP')+' 点　／　'+(ok?'第3区間 通過':'第'+(journey.chapter+1)+'区間　'+journey.leg);
   const headline=ok?(journey.lamps===12?'夕凪、全灯点灯':'夕凪、到着'):railRun?'運転不能':'航行不能';
   const tip=ok?(journey.lamps===12?'12灯すべて復旧。金の全線切符を獲得。':'小浦から夕凪まで完走。あと'+(12-journey.lamps)+'灯で金の全線切符。'):help;
   if(ok){
     $('stamp').firstElementChild.textContent='全 線 印';$('seal').textContent=journey.lamps===12?'金':'完';
     $('stamp').dataset.great=String(journey.lamps===12);$('stamp').setAttribute('aria-label','全線踏破')
   }
   summaryMenu(headline,total+'<br>'+(ok?'夕凪駅から救難信号。汐待に取り残された十七人を迎えに行け。':reason),can?'修理して続ける':'全線をもう一度',
     tip+(can?'<br>修理すると'+(guided?'全回復':'耐久が6に回復')+'。撃つと再開します。':''));
   return
 }
 const stat=courseName()+'　'+pad(score)+' 点　／　'+(ok&&splitClock.difference()|| (punchBook.best?'自己ベスト更新！':'最高 '+pad(record)+' 点'));
 const note=can?(guided?'全回復して待機。撃つと再開します。':'一度だけ耐久を 6 に。撃つと再開します。'):'';
 summaryMenu(ok?'終点、到着':railRun?'運転不能':'航行不能',stat+'<br>'+reason,can?'ここから続ける':'もう一度',help+(note?'<br>'+note:''))
}
function onKeyBoard(dt){
 if(state!=='go'||!hands.size)return;
 const h=(hands.has('KeyL')?1:0)-(hands.has('KeyJ')?1:0),v=(hands.has('KeyK')?1:0)-(hands.has('KeyI')?1:0);
 const m=((hands.has('ShiftLeft')||hands.has('ShiftRight'))?.397:1)*dt*.92/max(1,Math.hypot(h,v));
 aim.x=sat(aim.x+h*m/aspect);aim.y=sat(aim.y+v*m)
}
function pilotSlow(){
 if(!guided||mooring.active||finishAt)return 1;
 const threat=cox.test||cox.grip;
 if(threat&&!threat.resolved&&threat.side*cox.x<.527){
    if(threat.index===5)return .6;
    if(threat.nature==='rail')return .711;
 }
 if(t>1.06&&t<3.32&&watchBook.down===0)return .714;
 if(hp<=2&&bugs.some(b=>b.live&&b.exposed&&b.remaining>.23&&b.remaining<.79))return .74;
 return .935
}
function fullscreen(){
 if(!D.fullscreenEnabled)return;
 try{
    const r=D.fullscreenElement?D.exitFullscreen():D.documentElement.requestFullscreen();
    r?.catch?.(()=>{$('wide').textContent='F11 で全画面'})
 }catch{$('wide').textContent='F11 で全画面'}
}
$('wide').hidden=!D.fullscreenEnabled;
$('wide').onclick=e=>{e.currentTarget.blur();fullscreen()};
D.addEventListener('fullscreenchange',()=>{$('wide').textContent=D.fullscreenElement?'元に戻す':'全画面'});
$('lesson').onclick=board;$('launch').onclick=e=>{e.currentTarget.blur();if(isLocked())return;if(mayResume()||atJunction())restart();else selectRoute(0)};
$('rail').onclick=e=>{e.currentTarget.blur();selectRoute(5)};
$('fang').onclick=e=>{e.currentTarget.blur();selectRoute(4)};
$('night').onclick=e=>{e.currentTarget.blur();selectRoute(3)};
$('storm').onclick=e=>{e.currentTarget.blur();selectRoute(2)};
$('skip').onclick=e=>{e.currentTarget.blur();mooring.sail()};
$('home').onclick=e=>{e.currentTarget.blur();if(!isLocked())landing()};
