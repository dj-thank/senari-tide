// Nintendo Switch Pro (Bluetooth). WebHID omits the report ID from DataView.
// 0x30 layout and encoded motor levels: Nintendo_Switch_Reverse_Engineering.
// All identifiers and IMU samples remain local to this tab.
const proLink=(()=>{
 const panel=$('proPanel'),link=$('proLink'),connect=$('proConnect'),status=$('proStatus');
 // A visitor may have loaded the old title before a deployment and
 // only request the engine later, after watching the trailer.
 if(!panel||!link)return {ready:false,clear(){},rumble(){}};
 const gyro=$('proGyro'),gain=$('proGain'),cal=$('proCal');
 const neutral=[0,1,64,64],filter={vendorId:0x057e,productId:0x2009};
 const pad={index:-17,mapping:'standard',connected:true,buttons:Array.from({length:17},()=>({pressed:false,value:0})),axes:[0,0,0,0]};
 let started=0,sensor=false;
 let device=null,seq=0,ready=false,busy=false,last=0,dx=0,dy=0,offset=[0,0],samples=null,timeout,heldY=false;
 const now=()=>performance.now();
 const send=(dev,id,bytes)=>dev.sendReport(id,Uint8Array.of(seq++&15,...bytes));
 const command=(dev,code,arg)=>send(dev,1,[...neutral,...neutral,code,arg]);
 const show=msg=>status.textContent=msg;
 function controls(){
   link.textContent=ready?'プロコン接続中':'Bluetooth接続';
   connect.textContent=busy?'接続中…':device?'接続を解除':'プロコンを選択';
   connect.disabled=busy||!navigator.hid;cal.disabled=!ready;
 }
 // Keep a stationary desktop cursor from overriding a relative gyro aim.
 let gyroAim=false,mouseTravel=0,mouseAt=-1000,mouseSteps=0;
 function claim(){
   gyroAim=true;mouseTravel=mouseSteps=0;mouseAt=-1000
 }
 function acceptsMouse(e){
   if(!ready||!gyro.checked||!gyroAim||state!=='go')return true;
   if(e.type!=='pointermove'||pad.buttons[7].pressed)return false;
   const dist=Math.hypot(e.movementX||0,e.movementY||0);
   if(!dist)return false;
   const stamp=now();
   if(stamp-mouseAt>180)mouseTravel=mouseSteps=0;
   mouseAt=stamp;mouseTravel+=Math.min(8,dist);mouseSteps++;
   if(mouseSteps<2||mouseTravel<9)return false;
   gyroAim=false;return true
 }
 function clear(){dx=dy=0;heldY=false;claim()}
 function calibrate(){
   samples=[];started=now();offset=[0,0];clear();show('補正中　コントローラーを水平な場所に置いてください。')
 }
 function sample(data){
   for(let i=18;i<=42;i+=12){
     // Pro Controller: pitch = -gyroY, yaw = gyroZ. 3 x 5 ms frames.
     const x=-data.getInt16(i+4,true)*.06103,y=data.getInt16(i+2,true)*.06103;
     if(samples){
       if(now()-started>5200){
         samples=null;show('静止を確認できません。机に置き「静止して再補正」を押してください。');continue
       }
       if(!sensor)continue;
       if(Math.hypot(x,y)>5){samples.length=0;continue}
       samples.push([x,y]);
       if(samples.length>=150){
         offset=[0,1].map(k=>samples.reduce((a,b)=>a+b[k],0)/samples.length);
         samples=null;show('接続済み　補正完了。Y で照準を中央に戻せます。')
       }
       continue
     }
     if(!gyro.checked||state!=='go'||document.hidden||!document.hasFocus()||isLocked())continue;
     const a=x-offset[0],b=y-offset[1],scale=Math.min(1,Math.max(0,(Math.hypot(a,b)-.42)/1.1));
     dx+=a*scale*.005;dy+=b*scale*.005
   }
 }
 const axis=v=>Math.max(-1,Math.min(1,(v-2048)/1536));
 function receive(e){
   if(e.target!==device||e.reportId!==48||e.data.byteLength<48)return;
   const b=e.data,r=b.getUint8(2),m=b.getUint8(3),l=b.getUint8(4);
   // A confirm, B back, X whistle, Y recenter. No duplicate Gamepad events.
   const bits=[r&8,r&4,r&2,r&1,l&64,r&64,l&128,r&128,m&1,m&2,m&8,m&4,l&2,l&1,l&8,l&4,m&16];
   bits.forEach((v,i)=>{pad.buttons[i].pressed=!!v;pad.buttons[i].value=+!!v});
   for(let j=0;j<2;j++){
     const i=5+3*j,h=b.getUint8(i+1);
     pad.axes[j*2]=axis(b.getUint8(i)|((h&15)<<8));
     pad.axes[j*2+1]=-axis((h>>4)|(b.getUint8(i+2)<<4))
   }
   if(!ready){ready=true;clearTimeout(timeout);controls();calibrate()}
   last=now();
   if(!sensor)for(let j=12;j<48;j+=2)if(b.getInt16(j,true)!==0){sensor=true;break}
   sample(b);
   if(panel.open&&!samples&&gyro.checked){
     const dot=$('proDot');
     dot.style.left=(50+Math.max(-45,Math.min(45,-b.getInt16(46,true)*.025*gain.value/100)))+'%';
     dot.style.top=(50+Math.max(-40,Math.min(40,b.getInt16(44,true)*.025*gain.value/100)))+'%'
   }
 }
 function apply(){
   const y=pad.buttons[3].pressed;
   if(gyro.checked&&(y||pad.buttons[7].pressed||Math.abs(dx)+Math.abs(dy)>.012))claim();
   if(y&&!heldY){aim.x=aim.y=.5;dx=dy=0}
   heldY=y;
   const scale=+gain.value/100/44*(pad.buttons[6].pressed?.44:1);
   aim.x=sat(aim.x+dx*scale*viewportH/viewportW);
   aim.y=sat(aim.y+dy*scale);dx=dy=0
 }
 function frame(){
   if(!ready)return null;
   if(now()-last>750){drop('通信が途切れました。もう一度接続してください。');return null}
   return pad
 }
 async function drop(msg){
   const dev=device;if(!dev)return;
   device=null;sensor=false;ready=false;clearTimeout(timeout);clear();samples=null;
   dev.removeEventListener('inputreport',receive);handset.free();controls();show(msg);
   try{if(dev.opened)await send(dev,16,[...neutral,...neutral])}catch{}
   try{await dev.close()}catch{}
 }
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 async function pair(){
   if(busy)return;
   busy=true;controls();
   try{
     if(device){await drop('接続を解除しました。');return}
     const [dev]=await navigator.hid.requestDevice({filters:[filter]});
     if(!dev){show('選択をキャンセルしました。');return}
     device=dev;await dev.open();
     if(dev!==device)return;
     dev.addEventListener('inputreport',receive);
     for(const [cmd,val] of [[3,48],[64,1],[72,1]]){
       if(device!==dev)return;
       await command(dev,cmd,val);await wait(55)
     }
     if(device===dev&&!ready)timeout=setTimeout(()=>drop('センサー応答なし。Bluetooth 接続を確認してください。'),3200)
   }catch{
     const msg='接続できませんでした。PC の Bluetooth 設定と、ほかのアプリで使用中でないか確認してください。';
     if(device)await drop(msg);else show(msg)
   }finally{busy=false;controls()}
 }
 // Two bands per actuator. The frequency fields are fixed at 320/160 Hz.
 // Cap amplitude below the full-scale level; 0 is the neutral packet.
 function motor(lo,hi,g){
   if(!(lo||hi))return neutral;
   const v=Math.round(45*Math.sqrt(lo*g)),w=Math.round(45*Math.sqrt(hi*g));
   return [0,1+2*w,64+128*(v&1),64+(v>>1)]
 }
 function rumble(lo,hi,side){
   if(!ready)return;
   const dev=device;
   send(dev,16,[...motor(lo,hi,side>0?.38:1),...motor(lo,hi,side<0?.38:1)]).catch(()=>{
     if(device===dev)show('振動を送信できません。操作は続けられます。')
   })
 }
 link.onclick=()=>{controls();panel.showModal();panel.scrollTop=0};
 connect.onclick=pair;cal.onclick=calibrate;
 $('proClose').onclick=()=>panel.close();
 gain.oninput=()=>$('proPercent').textContent=gain.value+'%';
 gyro.onchange=()=>{clear();$('proDot').style.left=$('proDot').style.top='50%';handset.showHelp()};
 panel.addEventListener('close',()=>{clear();link.blur();handset.showHelp()});
 if(!navigator.hid)show('ジャイロ接続は PC 版 Chrome / Edge でお試しください。標準パッドは接続後にボタンを押してください。');
 navigator.hid?.addEventListener('disconnect',e=>{if(e.device===device)drop('接続が切れました。')});
 window.addEventListener('pagehide',()=>drop('接続を解除しました。'));
 controls();
 return {frame,apply,clear,acceptsMouse,rumble,get ready(){return ready},get gyro(){return gyro.checked}}
})();
