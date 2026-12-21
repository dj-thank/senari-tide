// Joy-Con 2 side and common BLE reports. See NOTICE.md for protocol references.
export const joyBluetooth=(()=>{
 const serviceId='ab7de9be-89fe-49ad-828f-118f09df7fd0';
 const inputId='ab7de9be-89fe-49ad-828f-118f09df7fd2';
 const commandId='649d4ac9-8eb7-4e6c-af44-1ea54fe5f005';
 const motors={L:'289326cb-a471-485d-a8f4-240c14f18241',R:'fa19b0fb-cd1f-46a7-84a1-bbb09e00c149'};
 const bits={
   L:{Up:25,Down:24,Left:27,Right:26,L:30,ZL:31,SL:29,SR:28,Minus:16,LS:19,Capture:21},
   R:{X:9,B:10,Y:8,A:11,R:14,ZR:15,SL:13,SR:12,Plus:17,RS:18,Home:20,C:22}
 };
 function options(side){
   // The service UUID isn't always advertised. The product ID is at
   // offsets 5 and 6 after the two-byte Bluetooth company identifier.
   const filter={companyIdentifier:0x0553,
     dataPrefix:Uint8Array.of(0,0,0,0,0,side==='L'?0x67:0x66,0x20),
     mask:Uint8Array.of(0,0,0,0,0,255,255)};
   return {filters:[{manufacturerData:[filter]}],optionalServices:[serviceId]};
 }
 function decode(side,v){
   if(v.byteLength!==63)return null;
   const word=i=>v.getUint16(i,true),vec=(i,s)=>[0,2,4].map(j=>v.getInt16(i+j,true)*s);
   const mask=v.getUint32(3,true),offset=side==='L'?10:13;
   return {event:'input',side,counter:word(0)+v.getUint8(2)*65536,
     buttons:Object.keys(bits[side]).filter(key=>mask&(1<<bits[side][key])),
     stickRaw:[word(offset)&4095,word(offset+1)>>4],
     accel:vec(48,1/4096),gyro:vec(54,2000/32767)};
 }
 // 0x07/08 side reports carry an integrated rotation. These Joy-Con 2
 // packets store ratios to the largest component, not unit components.
 const sideIds={L:'cc1bbbb5-7354-4d32-a716-a81cb241a32a',R:'d5a9e01e-2ffc-4cca-b20c-8b67142bf442'};
 const sideKeys={
   L:['Down','Right','Left','Up','L','ZL','Minus','LS','Capture','','','','','','SR','SL'],
   R:['B','A','Y','X','R','ZR','Plus','RS','Home','','','','C','','SR','SL']
 };
 function sideDecoder(side){
   let tick=null,last=null,ticks=0;
   return v=>{
     if(v.byteLength!==63)return null;
     const at=v.getUint8(14)===40?15:v.getUint8(15)===40?16:0;
     if(!at)return null;
     const read=(i,n)=>(v.getUint32(at+(i>>3),true)>>>(i&7))&((1<<n)-1);
     const format=read(20,8);
     if(format!==224&&format!==240)return null;
     const t=read(0,12),step=tick===null?0:(t-tick)&4095;
     if(t===tick)return null;
     const selector=read(34,2),q=[0,0,0,0];
     q[selector]=1;
     for(let j=0;j<3;j++)q[(selector+j+1)%4]=2*read(37+21*j,21)/2097151-1;
     const length=Math.hypot(...q);
     const quaternion=q.map(x=>x/length);
     const accel=[100,114,128].map(i=>((read(i,14)<<18)>>18)/4096);
     let gyro=[0,0,0];
     if(last){
       // Shortest rotation in local axes. Sign flips at selector changes
       // carry no motion. The interval includes missing notifications.
       const [w,x,y,z]=last,[p,r,s,h]=quaternion;
       const dot=w*p+x*r+y*s+z*h;
       const vector=[w*r-x*p-y*h+z*s,w*s-y*p-z*r+x*h,w*h-z*p-x*s+y*r];
       const size=Math.hypot(...vector);
       const scale=(dot<0?-1:1)*2*Math.atan2(size,Math.abs(dot))/(size||1)*180/Math.PI*960/step;
       gyro=vector.map(a=>a*scale);
     }
     const first=!last;
     tick=t;last=quaternion;ticks+=step;
     const mask=v.getUint16(2,true);
     return {event:'input',side,counter:Math.round(ticks*1000/960)&0xffffff,
       buttons:sideKeys[side].filter((key,i)=>key&&(mask&(1<<i))),
       stickRaw:[v.getUint16(5,true)&4095,v.getUint16(6,true)>>4],
       gyro,accel,step,first,quaternion};
   };
 }
 function pulse(level,seq){
   const amp=Math.floor(Math.min(100,Math.max(0,level))*452/100);
   const sample=(391+amp*1024)+(274+amp*1024)*1048576;
   const bytes=Array.from({length:5},(_,i)=>Math.floor(sample/256**i)&255);
   return Uint8Array.of(0,80|(seq&15),...bytes,...bytes,...bytes);
 }
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 function session(side,receive,ended){
   const unpack=sideDecoder(side);
   let native=false,fallback;
   let device,input,motor,enabled=false,closed=false,live=false,timeout,seq=0,timer,until=0,strength=0,writing=false;
   function close(){
     if(closed)return;
     closed=true;clearTimeout(timeout);clearTimeout(fallback);clearTimeout(timer);
     input?.removeEventListener('characteristicvaluechanged',reading);
     device?.removeEventListener('gattserverdisconnected',dropped);
     if(device?.gatt.connected)device.gatt.disconnect();
   }
   function fail(reason){
     if(closed)return;
     close();ended(reason);
   }
   function dropped(){fail('接続が切れました。再接続してください。')}
   function reading(e){
     if(closed||!enabled)return;
     if(e.target!==input)return;
     const data=native?unpack(e.target.value):decode(side,e.target.value);
     if(!data)return;
     if(!live){live=true;clearTimeout(timeout)}
     receive(data);
   }
   // Single outstanding write. Replace pending pulses rather than building
   // a backlog when the browser or Bluetooth adapter is busy.
   async function tick(){
     if(writing||closed||!motor)return;
     const level=performance.now()<until?strength:0;
     writing=true;
     try{await motor.writeValueWithoutResponse(pulse(level,seq++))}
     catch{if(!closed)receive({event:'outputError'});return}
     finally{writing=false}
     if(!closed&&(level||performance.now()<until))timer=setTimeout(tick,12);
   }
   function send(cmd){
     if(!live||closed)return;
     if(!motor){if(cmd.cmd==='rumble')receive({event:'outputError'});return}
     clearTimeout(timer);
     strength=cmd.strength||0;
     until=performance.now()+(cmd.ms||0);
     void tick();
   }
   async function pair(bluetooth,progress){
     try{
       const chosen=await bluetooth.requestDevice(options(side));
       if(closed)return;
       device=chosen;
       device.addEventListener('gattserverdisconnected',dropped);
       progress('Joy-Con 2 に接続中…');
       timeout=setTimeout(()=>fail('応答がありません。ほかの接続を解除して再度お試しください。'),15000);
       const server=await device.gatt.connect();
       if(closed){server.disconnect();return}
       const service=await server.getPrimaryService(serviceId);
       const command=await service.getCharacteristic(commandId);
       const common=await service.getCharacteristic(inputId);
       input=common;
       try{motor=await service.getCharacteristic(motors[side])}
       catch(e){if(e.name!=='NotFoundError')throw e}
       if(closed)return;
       const listen=async ch=>{
         input=ch;
         input.addEventListener('characteristicvaluechanged',reading);
         await input.startNotifications();
       };
       const switchToCommonReport=async()=>{
         if(closed||live)return;
         input.removeEventListener('characteristicvaluechanged',reading);
         try{await input.stopNotifications()}catch{}
         native=false;
         if(!closed)await listen(common);
       };
       try{
         const ch=await service.getCharacteristic(sideIds[side]);
         native=ch!==common&&ch.uuid===sideIds[side];
         if(!closed)await listen(native?ch:common);
       }catch{
         if(closed)return;
         if(native)await switchToCommonReport();
         else await listen(common);
       }
       if(closed)return;
       const write=sub=>command.writeValueWithoutResponse(Uint8Array.of(12,145,1,sub,0,4,0,0,255,0,0,0));
       for(let i=0;i<2&&!closed;i++){
         await write(2);
         await wait(500);
         if(closed)return;
         await write(4);
         enabled=true;
         if(native&&!i)fallback=setTimeout(()=>void switchToCommonReport().catch(()=>fail('入力形式を切り替えられませんでした。')),1250);
         if(live||i===1)return;
         await wait(2000);
         if(live)return;
       }
     }catch(e){
       const message=e.name==='NotFoundError'&&!device?'選択をキャンセルしました。':
         ['SecurityError','NotAllowedError'].includes(e.name)?'Bluetooth の許可を確認し、サイトをブラウザで直接開いてください。':
         '接続できませんでした（'+e.name+'）。ほかのアプリや本体との接続を解除して再試行してください。';
       fail(message);
     }
   }
   return {pair,send,close,get rumble(){return !!motor}};
 }
 return {session,decode,sideDecoder,pulse,options};
})();
