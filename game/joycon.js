export const joyLink=(()=>{
 const panel=$('joyPanel'),setup=$('joySetup');
 if(!panel||!setup)return {start(){},clear(){},ready:false};
 const supported=()=>!!navigator.bluetooth?.requestDevice;
 const idle='Joy-Con 2 を使うには左か右を選んでください。';
 let ble=null,method='';
 const key='senari-17.joycon2',pad=joyInput.pad(),motion=joyInput.motion();
 const preview={x:.5,y:.5},sides=panel.querySelectorAll('[data-side]');
 let saved={};
 try{saved=JSON.parse(visitorRecords.getItem(key))||{}}catch{}
 const prefs={R:joyInput.settings('R',saved.R),L:joyInput.settings('L',saved.L)};
 let side=saved.side==='L'?'L':'R',enabled=false,ready=false;
 let watchdog,last=0,hitUntil=0,vibrationUntil=0,wasCenter=false,output=false;
 const config=()=>prefs[side];
 const name=action=>joyInput.label(config().map[action]);
 const save=()=>{
   try{visitorRecords.setItem(key,JSON.stringify({...prefs,side}))}catch{}
 };
 function status(text){
   if($('joyStatus').textContent!==text)$('joyStatus').textContent=text;
   $('joyInputLabel').textContent=ready?'Joy-Con 2（'+side+'）':enabled?'Joy-Con 2（'+side+'）接続待ち':'Joy-Con 2　未接続';
   $('joyConnect').hidden=!enabled||ready;
   $('joyConnect').disabled=!enabled||!supported()||!!ble;
   $('joyGrid').hidden=!enabled;
   panel.dataset.live=String(ready);
   for(const id of ['joyCal','joyCenter'])$(id).disabled=!ready;
   for(const id of ['joyHit','joyRecoil'])$(id).disabled=!ready||!config().motor||!ble?.rumble;
 }
 function connected(){
   const label='接続済み（'+method+'）';
   if(motion.calibrated&&ble&&!ble.rumble){status(label+'　／　振動は利用できません。');return}
   status(motion.calibrated?label+'　／　'+name('center')+' で中央、'+name('fire')+' で連射、'+name('pause')+' で一時停止':
     '接続済み　／　補正のため 1 秒ほど机の上で静止させてください。');
 }
 function notify(){
   handset.setMotor();handset.showHelp();mooring.refresh();
 }
 function redraw(){
   const cfg=config();
   for(const b of sides)b.setAttribute('aria-pressed',String((enabled?side:'')===b.dataset.side));
   $('joyGain').value=cfg.gain;$('joyGainValue').value=cfg.gain+'%';
   $('joyLevel').value=cfg.strength;$('joyLevelValue').value=cfg.strength+'%';
   $('joyLevel').disabled=!cfg.motor;
   $('joyX').checked=cfg.flipX;$('joyY').checked=cfg.flipY;$('joyMotor').checked=cfg.motor;
   if(ready)connected();
 }
 function showButtons(buttons){
   const text=buttons.map(joyInput.label).join('  ');
   if(text===$('joyPressed').value)return;
   $('joyPressed').value=text;
 }
 function dot(){
   $('joyDot').style.left=preview.x*100+'%';
   $('joyDot').style.top=preview.y*100+'%';
 }
 function center(target){
   target.x=target.y=.5;
   motion.clear();
   if(target===preview)dot();
 }
 function stop(){
   if(output)ble?.send({cmd:'stop'});
   output=false;hitUntil=0;
 }
 function clear(){
   pad.clear();motion.clear();wasCenter=false;stop();
 }
 function buzz(kind,weight=1){
   if(!ready||!ble?.rumble||!config().motor||D.hidden||!D.hasFocus())return;
   const cmd=joyInput.feedback(kind,weight,config().strength);
   const now=performance.now();
   if(!cmd||(kind==='shot'&&now<hitUntil))return;
   if(kind!=='shot')hitUntil=now+cmd.ms;
   vibrationUntil=now+cmd.ms+80;
   ble.send(cmd);output=true;
 }
 function setMotor(on){
   config().motor=on;
   if(!on)stop();
   save();redraw();handset.setMotor();
 }
 function lost(){
   if(!ready)return;
   clearInterval(watchdog);ready=false;
   clear();showButtons([]);
   handset.free();
   if(state==='go'&&!finishAt&&!journey.waiting)pause();
   notify();
 }
 function packet(data){
   if(data.event==='outputError'){status('振動を送れませんでした。再接続してください。');return}
   if(data.event!=='input'||data.side!==side)return;
   last=performance.now();
   if(!ready){
     method=data.step===undefined?'角速度・互換':'姿勢差分';
     ready=true;
     watchdog=setInterval(()=>{
       if(performance.now()-last<=900)return;
       disconnect();promptPair('入力が途切れました。再接続してください。');
     },400);
     motion.calibrate();pad.clear();connected();notify();
   }
   const calibrated=motion.calibrated;
   motion.sample(data,data.buttons.includes(config().map.fine),last<vibrationUntil);
   if(calibrated!==motion.calibrated){connected();handset.showHelp()}
   if(D.hidden||!D.hasFocus()){motion.clear();pad.clear();return}
   if(panel.open){
     showButtons(data.buttons);
     if(data.buttons.includes(config().map.center))center(preview);
     motion.apply(preview,$('joyPreview').clientWidth/$('joyPreview').clientHeight,config());
     dot();
     return;
   }
   if(state!=='go'||isLocked())motion.clear();
   if(isLocked()&&!handset.choosing()&&!journey.waiting){pad.clear();return}
   pad.read(data);
 }
 function promptPair(message=''){
   status(!supported()?'Web Bluetooth を利用できません。対応する Chrome や Edge で、HTTPS またはローカルのページを直接開いてください。':
     message||'他の接続を解除し、SL と SR の間のシンクロボタンをランプが流れるまで長押し。「Bluetooth 接続」で '+side+' を選んでください。');
 }
 function pair(){
   if(ble||!supported()||!enabled)return;
   const current=ble=joyBluetooth.session(side,data=>{
     if(ble===current)packet(data);
   },reason=>{
     if(ble!==current)return;
     ble=null;lost();promptPair(reason);
   });
   status('機器一覧から Joy-Con 2（'+side+'）を選んでください。');
   void current.pair(navigator.bluetooth,status);
 }
 function disconnect(){
   lost();
   ble?.close();ble=null;
 }
 function select(next){
   if(enabled&&side===next)return;
   disconnect();
   enabled=!!next;
   if(enabled)side=next;
   center(preview);redraw();save();
   if(enabled)promptPair();else status(idle);
 }
 function start(){
   setup.disabled=false;
   $('joyConnect').onclick=pair;
   for(const b of sides)b.onclick=()=>select(b.dataset.side);
   for(const [id,field] of [['joyGain','gain'],['joyLevel','strength'],['joyX','flipX'],['joyY','flipY']]){
     const input=$(id);
     input.oninput=()=>{
       config()[field]=input.type==='checkbox'?input.checked:+input.value;
       save();redraw();
     };
   }
   $('joyCal').onclick=()=>{motion.calibrate();center(preview);connected()};
   $('joyCenter').onclick=()=>center(preview);
   $('joyMotor').onchange=()=>setMotor($('joyMotor').checked);
   $('joyRecoil').onclick=()=>{stop();buzz('shot')};
   $('joyHit').onclick=()=>buzz('hurt');
   $('joyReset').onclick=()=>{stop();prefs[side]=joyInput.settings(side);save();redraw();notify()};
   setup.onclick=()=>{
     handset.stop();center(preview);redraw();panel.showModal();panel.scrollTop=0;
   };
   $('joyClose').onclick=()=>panel.close();
   $('joyDone').onclick=()=>{panel.close();if($('manual').open)$('manual').close()};
   panel.addEventListener('close',()=>{
     clear();showButtons([]);notify();
   });
   window.addEventListener('pagehide',disconnect);
   window.addEventListener('pageshow',()=>{if(enabled&&!ble)promptPair()});
   redraw();status(idle);
 }
 function frame(){
   if(performance.now()-last>900)return null;
   return pad.frame(config().map,state!=='go'||journey.waiting);
 }
 function apply(g){
   const down=g.buttons[3].pressed;
   if(down&&!wasCenter)center(aim);
   wasCenter=down;
   motion.apply(aim,viewportW/viewportH,config());
 }
 return {start,frame,apply,clear,buzz,name,setMotor,get ready(){return ready},get calibrated(){return motion.calibrated},get motor(){return config().motor}};
})();
