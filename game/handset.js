// Two jobs, one boat. A pilot on the other side of the couch can steer
// without taking the gun from the mouse. When using only a pad the right
// stick moves the reticle and the right trigger fires. A held key stays held
// if the controller disconnects. No device identifier is stored.
const handset=(()=>{
 let active=null,consented=false,pressed=0,stick=0,trigger=false,block=false;
 let aimSpeed=0,kickAt=-1000,hot=false,allowed=false;
 let tipTimer=0,timer=0,priority=0,ambient=0,phone=false,usingHid=false;
 const help=$('control'),usual=help.innerHTML;
 function relay(text){
    if(help.innerHTML!==text)help.innerHTML=text
 }
 function showHelp(){
   if(state!=='intro'&&state!=='paused')return;
   if(joyLink.ready){
      if(!joyLink.calibrated){
         relay('<b>Joy-Con 2 を机の上で 1 秒ほど静止させてください</b><br>ジャイロの補正が終わると操作方法が表示されます。');
         return
      }
      const key=joyLink.name;
      relay('<b>ジャイロで照準　／　'+key('fire')+' で連射　／　'+key('center')+' で中央</b><br>スティックで回避　／　'+key('horn')+' で汽笛　／　'+key('ok')+' で決定　／　'+key('pause')+' で一時停止');
      return
   }
   if(proLink.ready){
      relay('<b>'+(proLink.gyro?'ジャイロ・':'')+'右スティックで照準　／　ZR で連射</b><br>Y で中央　／　X で汽笛　／　A で決定　／　＋ で一時停止');return
   }
   if(!consented&&window.tidePort.keyboardTips){
      relay('<b>I J K L で照準　／　Shift で微調整</b><br>Space '+(comfort.lockFire?'で連射を開始・停止':'を長押しで連射')+'　／　← → で回避　／　Q でスロー');
      return
   }
   if(comfort.lockFire&&!consented){
      relay(matchMedia('(pointer:coarse)').matches?'<b>タップで連射・停止</b>　／　なぞって照準<br>左右ボタンで回避　／　汽笛でスロー':'<b>左クリックか Space で連射を開始・停止</b><br>A・D または ←・→ で回避　／　Q でスロー');
      return
   }
   if(consented){
      relay(state==='paused'?'右スティックで照準　／　RT・R2 で連射<br>左スティックで回避　／　X・□ で汽笛<br>汽笛中にコンボ3回で1.2秒延長<br>A・× で決定　／　B・○ で戻る':'<b>右スティックで照準　／　RT・R2 で連射</b><br>左スティックで選択・操船　／　A・× で決定')
   }else if(state==='intro')relay(usual);
   else if(state==='paused')relay(matchMedia('(pointer:coarse)').matches
      ?'<b>画面を押したまま敵を追うと連射</b><br>矢印と同じ側の「左」「右」をタップして回避<br>右下の汽笛でスロー。コンボを3回つなげば延長'
      :'<b>左ボタンを長押し</b> で連射　／　<b>A・D</b> または <b>←・→</b> を一度押して回避<br>曲がりたい側で右クリック　／　画面の左右ボタンでも回避<br>汽笛がたまったら <b>Q</b> または <b>ホイール押し込み</b> でスロー。コンボ3回で延長<br>I J K L で照準　／　Space で連射　／　M で消音')
 }
 function stop(keepTrigger=false){
    // Casting off is continuous. Entering a menu, a disconnect or a pause
    // still requires a fresh press before any more shots are allowed.
    if(!keepTrigger){trigger=false;block=true;aimSpeed=0}
    kickAt=-1000;proLink.clear();if(!keepTrigger&&joyLink.ready)joyLink.clear();
    silence()
 }
 function silence(){
    clearTimeout(timer);timer=0;priority=0;
    if(usingHid)proLink.rumble(0,0,0);
    if(phone)try{navigator.vibrate(0)}catch{}
    phone=usingHid=false;
    try{active?.vibrationActuator?.reset?.()?.catch?.(()=>{})}catch{}
 }
 function setMotor(){
   const el=$('motor');
   const on=joyLink.ready?joyLink.motor:allowed;
   el.textContent='振動　'+(on?'入':'切');
   el.setAttribute('aria-pressed',String(on))
 }
 $('motor').onclick=e=>{
   if(state!=='intro')return;
   if(joyLink.ready){joyLink.setMotor(!joyLink.motor);joyLink.buzz('shot');return}
   allowed=!allowed;setMotor();
   const tip=$('motorTip');
   clearTimeout(tipTimer);if(tip)tip.hidden=true;
   if(!allowed){silence();return}
   const notice='サイレントモードだと振動しない場合があります';
   if(proLink.ready||hot){buzz('test');feedback(notice);return}
   if(typeof navigator.vibrate!=='function'){
      allowed=false;setMotor();
      feedback('このブラウザは端末振動に非対応です。Android 版 Chrome か振動対応パッドをお試しください。');return
   }
   // Test the phone directly during the trusted tap. No frame loop, focus
   // gate, gamepad polling or multi-pulse scheduling on this path.
   vibratePhone('test',null,1);
   if(allowed)feedback(notice)

 };
 function feedback(message){
   const tip=$('motorTip');if(!tip||state!=='intro')return;
   clearTimeout(tipTimer);tip.textContent=message;tip.hidden=false;
   tipTimer=setTimeout(()=>tip.hidden=true,3600)
 }
 // Submit the whole envelope once. Each new vibration request replaces
 // the previous one, including a zero on the next animation frame.
 const patterns={
   test:[480],hurt:[190,65,115],heavy:[235,70,110,60,130],
   rail:[64,42,115],helm:[63],whistle:[88,45,55],
   lost:[170,145,95,85,80,370,75,115,58,485,44]
 };
 function vibratePhone(kind,steps,weight){
   const pattern=patterns[kind]||[kind==='shot'?(steps[0][0]>40?85:55):
       kind==='giant'?Math.round(48+65*weight):Math.round(39+42*weight)];
   let accepted=false;
   try{accepted=navigator.vibrate(pattern.length===1?pattern[0]:pattern)}catch{}
   if(!accepted){
     phone=false;priority=timer=0;allowed=false;setMotor();
     feedback('振動を開始できません。Android の Chrome で直接開いてください。');return
   }
   phone=true;
   timer=setTimeout(()=>{phone=false;priority=timer=0},pattern.reduce((a,b)=>a+b,0));
 }
 const beats={
   test:[[68,.45,.35],[50,0,0],[52,.25,.63]],
   hurt:[[108,.96,.72],[38,0,0],[76,.54,.15]],
   heavy:[[135,1,.84],[42,0,0],[67,.78,.37],[34,0,0],[103,.36,.14]],
   rail:[[52,.38,.9],[36,0,0],[95,.72,.31]],
   helm:[[82,.4,.18]],whistle:[[92,.58,.29],[57,.2,.7]],
   lost:[[160,1,.8],[143,0,0],[83,.63,.18],[86,0,0],[69,.43,.12],
         [384,0,0],[84,.37,.11],[115,0,0],[71,.2,.06],[495,0,0],[90,.13,.04]]
 };
 function buzz(kind,side=0,weight=1){
    if(joyLink.ready){joyLink.buzz(kind,weight);return}
    if(!allowed||document.hidden)return;
    const hid=proLink.ready,standard=!hid&&hot&&consented&&active?.vibrationActuator;
    if((hid||standard)&&!document.hasFocus())return;
    if(!hid&&!standard&&!navigator.vibrate)return;
    const now=performance.now(),rank=({lost:6,hurt:5,rail:4,whistle:3,helm:3,shot:2})[kind]||1;
    if(priority>rank||priority===rank&&rank===1)return;
    if(!hid&&!standard&&phone&&kind==='shot'&&now-kickAt<112)return;
    let steps=beats[kind];
    if(kind==='shot'){
       steps=now-kickAt>175?[[48,.65,.93]]:[[32,.29,.76]];
       kickAt=now
    }else if(kind==='hurt'&&weight>1)steps=beats.heavy;
    else if(kind==='giant')steps=[[98,.16+.66*weight,.09]];
    else if(kind==='spray')steps=[[112,.19+.14*weight,.23+.28*weight]];
    if(!steps)return;
    clearTimeout(timer);priority=rank;
    if(!hid&&!standard)return vibratePhone(kind,steps,weight);
    if(phone){phone=false;try{navigator.vibrate(0)}catch{}}
    let i=0;
    function step(){
       if(!allowed||document.hidden||!document.hasFocus()){silence();return}
       if(i===steps.length){
         if(hid)proLink.rumble(0,0,0);
         priority=timer=0;phone=usingHid=false;return
       }
       const [ms,lo,hi]=steps[i++];
       try{
         if(hid){usingHid=true;proLink.rumble(lo,hi,side)}
         else if(standard){
            if(lo||hi)standard.playEffect('dual-rumble',{startDelay:0,duration:ms,strongMagnitude:lo,weakMagnitude:hi})?.catch?.(()=>{})
         }
       }catch{}
       timer=setTimeout(step,ms)
    }
    step()
 }
 function swell(kind,level){
   if(!allowed||performance.now()<ambient)return;
   ambient=performance.now()+(kind==='giant'?320-160*level:128);
   buzz(kind,0,level)
 }
 window.addEventListener('blur',()=>{stop()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 function free(){
    // An empty poll is not a disconnect. Only a formerly active pad can
    // own effects that must be stopped when it disappears.
    if(!active)return;
    stop();active=null;pressed=stick=0;hot=consented=false;
    setMotor();showHelp()
 }
 function choosing(){return $('postcard').open||$('register').open||aftertide.showing&&state!=='go'||crew.menu||state==='intro'&&$('manual').open&&!$('itinerary').hidden}
 function consume(g,dt){
    if(!g||g.connected===false||g.mapping!=='standard')return free();
    if(active&&active.index!==g.index)free();
    active=g;
    const btn=n=>g.buttons[n]?.pressed||g.buttons[n]?.value>.54;
    const heldNow=(btn(9)?1:0)|(btn(0)?2:0)|(btn(1)?4:0)|(btn(2)?8:0);
    const edge=heldNow&~pressed;pressed=heldNow;
    const lx=g.axes[0]||0,rX=g.axes[2]||0,rY=g.axes[3]||0;
    let turn=btn(14)||btn(4)?-1:btn(15)||btn(5)?1:Math.abs(lx)>.55?Math.sign(lx):Math.abs(lx)<.249?0:stick;
    if(choosing()&&!turn){
      const y=g.axes[1]||0;
      turn=btn(12)||y<-.55?-1:btn(13)||y>.55?1:0
    }
    const was=stick;stick=turn;
    const norm=Math.hypot(rX,rY),push=sat((norm-.153)/.847);
    if(!consented&&(g.index===-17||g.index===-18||heldNow||turn||btn(7)||push>.195)){
       consented=true;
       hot=!!g.vibrationActuator?.playEffect&&(!g.vibrationActuator.effects||Array.from(g.vibrationActuator.effects).includes('dual-rumble'));
       setMotor();showHelp()
    }
    if(!consented)return;
    if($('postcard').open){window.tideShare.pad(turn!==was?turn:0,edge,Math.abs(rY)>.24?rY*dt*537:0);return}
    if($('register').open){window.logbook.pad(turn!==was?turn:0,edge,Math.abs(rY)>.24?rY*dt*537:0);return}
    if(aftertide.showing&&state!=='go'){
       const scroll=Math.abs(rY)>.24?Math.sign(rY)*(Math.abs(rY)-.24)*dt*697:0;
       aftertide.pad(turn!==was?turn:0,edge,scroll);return
    }
    if(crew.menu){crew.pad(turn!==was?turn:0,edge);return}
    if(journey.waiting){
       if(edge&2)journey.advance();else if(edge&5)journey.toggle();
       return
    }
    if(choosing()){
       const all=Array.from($('chartStops').querySelectorAll('button:not([disabled])')).filter(b=>!b.hidden&&b.getClientRects().length);
       const pos=all.indexOf(D.activeElement);
       if(edge&4){$('manual').close();$('pickTrip').focus();return}
       if(turn&&turn!==was&&all.length)all[(max(0,pos)+turn+all.length)%all.length].focus();
       if(edge&3&&pos>=0)all[pos].click();
       return
    }
    if(state!=='go'){
       if(turn&&turn!==was)walkMenu(turn);
       if(edge&4&&state!=='intro'){if(state==='paused')pause();else landing();return}
       if(edge&8&&state!=='paused'){changeTide();return}
       if(edge&1&&state==='paused'){pause();return}
       if(edge&2||edge&1){
          const chosen=D.activeElement;
          if(choices().includes(chosen))chosen.click();else board();
       }
       return
    }
    if(edge&1){pause();return}
    if(state!=='go'||finishAt){trigger=false;return}
    if(edge&4&&mooring.active){mooring.sail();return}
    if(edge&8){if(aftertide.showing)aftertide.slow();else whistle.release()}
    if(turn&&turn!==was){cox.press(turn,'stick');buzz('helm')}
    if(!btn(7))block=false;
    trigger=!!(btn(7)&&!block);
    if(g.index===-17)proLink.apply();
    if(g.index===-18)joyLink.apply(g);
    if(!push){aimSpeed=0;return}
    // Fine central travel, fast sweep near the mechanical stop. At the
    // outer detent a full traverse of a widescreen display takes ~620 ms.
    aimSpeed=lerp(aimSpeed,1.-.581*Number(!!btn(6)),1.-Math.exp(-41*dt));
    const speed=(.22*push+2.68*push**1.94)*dt*aimSpeed/norm;
    aim.x=sat(aim.x+rX*speed*viewportH/viewportW);
    aim.y=sat(aim.y+rY*speed)
 }
 function poll(dt){
    if(joyLink.ready&&!document.hidden&&document.hasFocus()){
       const g=joyLink.frame();if(g)return consume(g,dt)
    }
    if(proLink.ready&&!document.hidden&&document.hasFocus()){
       const g=proLink.frame();if(g)return consume(g,dt)
    }
    if(!navigator.getGamepads||document.hidden||!document.hasFocus()){if(active)free();return}
    let list;
    try{list=navigator.getGamepads()}catch{return free()}
    const g=active?list[active.index]:Array.from(list).find(p=>p?.mapping==='standard');
    consume(g,dt)
 }
 return {poll,consume,free,stop,setMotor,buzz,swell,showHelp,choosing,get aiming(){return consented},get trigger(){return trigger}}
})();
