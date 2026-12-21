// Controller-local axes: +Y points through the shoulder buttons, +Z out of
// the button face. Both sides use the same grip frame.
export const joyInput=(()=>{
 const labels={Left:'←',Right:'→',Up:'↑',Down:'↓',Minus:'−',Plus:'＋',LS:'スティック押込',RS:'スティック押込'};
 const defaults=side=>side==='R'
   ? {fire:'ZR',center:'Y',fine:'R',horn:'X',left:'SL',right:'SR',pause:'Plus',ok:'A',back:'B'}
   : {fire:'ZL',center:'Left',fine:'L',horn:'Up',left:'SL',right:'SR',pause:'Minus',ok:'Right',back:'Down'};
 const slots={ok:0,back:1,horn:2,center:3,left:4,right:5,fine:6,fire:7,pause:9};
 function settings(side,stored){
   // Button assignments stay in sync with the fixed in-game instructions.
   const map=Object.freeze(defaults(side));
   const range=(key,lo,hi,fallback)=>{
     const n=stored?.[key];
     return Number.isInteger(n)&&n>=lo&&n<=hi?n:fallback;
   };
   return {map,gain:range('gain',25,250,100),strength:range('strength',5,100,100),
     flipX:stored?.flipX===true,flipY:stored?.flipY===true,motor:stored?.motor!==false};
 }
 function pad(){
   const device={index:-18,mapping:'standard',connected:true,axes:[0,0,0,0],
     buttons:Array.from({length:17},()=>({pressed:false}))};
   let held=new Set(),taps=new Set(),blocked=true,stickX=0;
   function clear(){
     held.clear();taps.clear();blocked=true;
     stickX=0;device.axes.fill(0);
     for(const button of device.buttons)button.pressed=false;
   }
   function read({buttons,stickRaw}){
     const [x,y]=stickRaw.map(n=>Math.min(1,Math.max(-1,(n-2048)/1250)));
     if(blocked){
       if(buttons.length||Math.hypot(x,y)>.4)return;
       blocked=false;
     }
     // Preserve taps shorter than one animation frame, including at 30 Hz.
     for(const b of buttons)if(!held.has(b))taps.add(b);
     held=new Set(buttons);
     stickX=x;device.axes[1]=-y;
   }
   function frame(map,menu){
     for(const [key,i] of Object.entries(slots)){
       device.buttons[i].pressed=held.has(map[key])||taps.has(map[key]);
     }
     device.axes[0]=menu&&Math.abs(stickX)<=.25?device.axes[1]:stickX;
     taps.clear();
     return device;
   }
   return {clear,read,frame};
 }
 function motion(){
   // Track world up in grip coordinates. +Y points at the target.
   // Integrate every axis, including roll: lagging roll mixes yaw into pitch.
   const rad=Math.PI/180;
   let bias=null,still=[],previous=null,up=null,velocity=null,dx=0,dy=0;
   let fineX=0,fineY=0,angles=[0,0],sideReport=false;
   const wrap=v=>v-360*Math.floor((v+180)/360);
   let quiet=0,anchor=null,overX=0,overY=0,lastTarget=null;
   function clear(){
     // Recentring changes the origin, not the evolving grip orientation.
     if(!sideReport)previous=null;
     angles=[0,0];velocity=anchor=lastTarget=null;fineX=fineY=dx=dy=overX=overY=quiet=0;
   }
   function calibrate(){bias=up=previous=null;still=[];clear()}
   const unit=a=>{const length=Math.hypot(...a);return a.map(v=>v/length)};
   const pitch=a=>Math.atan2(a[1],Math.hypot(a[0],a[2]));
   function sample({counter,gyro,accel,step,first},fine,vibrating=false){
     const integrated=step!==undefined;
     if(first||sideReport!==integrated){calibrate();sideReport=integrated}
     if(first||step===0)return;
     if(previous===counter)return;
     const elapsed=previous===null?0:integrated?step*1000/960:(counter-previous)&0xffffff;
     previous=counter;
     const g=Math.hypot(...accel),stable=!vibrating&&Math.abs(1-g)<.06;
     if(!bias){
       if(!stable||Math.hypot(...gyro)>4){still=[];return}
       if(still.length&&gyro.some((v,i)=>Math.abs(v-still[0].gyro[i])>1.5))still=[];
       if(integrated&&elapsed>120){still=[];return}
       still.push({gyro,accel,weight:integrated?step:1});
       if(still.length>=40){
         const weight=still.reduce((sum,s)=>sum+s.weight,0);
         bias=[0,1,2].map(i=>still.reduce((s,a)=>s+a.gyro[i]*a.weight,0)/weight);
         up=unit([0,1,2].map(i=>still.reduce((s,a)=>s+a.accel[i],0)));velocity=[0,0,0];still=[];
       }
       return;
     }
     if(!elapsed||elapsed>(integrated?400:80)){
       if(stable&&(!integrated||!up||Math.hypot(...gyro)<3))up=unit(accel);
       quiet=0;anchor=velocity=null;return;
     }
     const dt=elapsed*.001;
     const rates=gyro.map((v,i)=>v-bias[i]),speed=Math.hypot(...rates);
     if(!stable||fine||speed>1.05||
        (anchor&&accel.some((v,i)=>Math.abs(v-anchor[i])>.014))){
       quiet=0;anchor=null;
     }else{
       anchor??=accel;quiet+=dt;
       if(quiet>=.6){
         const gain=1-Math.exp(-dt/1.2);
         bias=bias.map((v,i)=>v+gain*rates[i]);
       }
     }
     if(quiet>.18||(!integrated&&speed<.4))rates.fill(0);
     // Side rates already represent the entire interval, including gaps.
     // Only the common report needs trapezoidal integration.
     const [x,y,z]=rates.map((v,i)=>(!integrated&&velocity?(v+velocity[i])*.5:v)*dt*rad);
     velocity=rates;
     const [a,b,c]=up,theta=Math.hypot(x,y,z);
     const s=theta<1e-6?1:Math.sin(theta)/theta;
     const k=theta<1e-6?.5:(1-Math.cos(theta))/(theta*theta);
     // Rodrigues rotation of the barrel and inverse rotation of gravity.
     const fx=k*x*y-s*z,fy=1-k*(x*x+z*z),fz=k*y*z+s*x;
     const dot=a*x+b*y+c*z,t=1-k*theta*theta;
     const next=unit([t*a+s*(b*z-c*y)+k*x*dot,
                      t*b+s*(c*x-a*z)+k*y*dot,
                      t*c+s*(a*y-b*x)+k*z*dot]);
     const heading=(integrated||(Math.abs(b)<.985&&Math.abs(next[1])<.985))?
       Math.atan2(c*fx-a*fz,fy-b*next[1]):0;
     const before=pitch(up);
     up=next;
     // Gravity is a long-term tilt reference, never a heading reference.
     // Reject impacts and avoid injecting small accelerometer noise at rest.
     if(stable&&(!integrated||quiet>.18)){
       const gravity=unit(accel);
       const error=Math.hypot(...gravity.map((v,i)=>v-up[i]));
       if(error>.004&&(quiet>.18||error<.12)){
         const gain=1-Math.exp(-dt*(quiet>.18?4:.55));
         up=unit(up.map((v,i)=>v+gain*(gravity[i]-v)));
       }
     }
     const horizontal=heading/rad,vertical=(before-pitch(up))/rad;
     angles=[wrap(angles[0]+horizontal),angles[1]+vertical];
     // Precision mode temporarily reduces travel. Rejoin the tracked
     // direction on release instead of permanently changing the origin.
     if(fine){
       fineX+=horizontal*.6;fineY+=vertical*.6;
       dx+=horizontal*.4;dy+=vertical*.4;
     }else{
       const blend=1-Math.exp(-dt/.065);
       dx+=horizontal+fineX*blend;dy+=vertical+fineY*blend;
       fineX*=1-blend;fineY*=1-blend;
     }
   }
   let lastX,lastY;
   function apply(target,aspect,prefs){
     const scale=prefs.gain/100/44;
     // Clip only what is drawn. Keep the full off-screen angle
     // so equal outward and return sweeps cancel. Drop excess on resets.
     const sx=scale*(prefs.flipX?-1:1)/aspect,sy=scale*(prefs.flipY?-1:1);
     if(target!==lastTarget||target.x!==lastX)overX=0;
     if(target!==lastTarget||target.y!==lastY)overY=0;
     // A complete rotation (including a pass over the vertical) must
     // return to the same heading, even when the reticle was off screen.
     const x=.5+wrap((target.x-.5)/sx+overX+dx)*sx,y=target.y+(overY+dy)*sy;
     target.x=lastX=Math.max(0,Math.min(1,x));
     target.y=lastY=Math.max(0,Math.min(1,y));
     lastTarget=target;
     overX=(x-lastX)/sx;
     overY=(y-lastY)/sy;
     dx=dy=0;
   }
   return {sample,apply,calibrate,clear,get angles(){return angles.slice()},get calibrated(){return bias!==null}};
 }
 // Strong recoil on each real round. A hit takes priority over automatic fire.
 function feedback(kind,weight,level){
   const pattern=kind==='shot'?[85,58]:kind==='hurt'?(weight>1?[100,360]:[100,255]):kind==='lost'?[100,420]:null;
   if(!pattern)return null;
   return {cmd:'rumble',strength:Math.max(1,Math.round(pattern[0]*level/100)),ms:pattern[1]};
 }
 return {settings,label:name=>labels[name]||name,pad,motion,feedback};
})();
