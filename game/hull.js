// The cable brackets, handrail and toe contacts share one deformation.
// Flex dies away, with a short permanent kink on the struck side.
// Repairs restore operation. A voyage reset also replaces damaged fittings.
const hullStrike=(()=>{
 const span=new Map(),parts=[],pressure=[0,0];
 let stage=0,nicked=0,when=-10,impact=0,side=1,panel=null,home=null;
 const alarm={value:new T.Vector4(0,0,0,0)};
 const crazing=canvasMap(512,512,c=>{
   const r=localRandom(75146);
   const split=(x,y,count,reach,weight)=>{
     const strands=[];
     c.lineJoin='bevel';c.lineCap='round';
     for(let j=0;j<count;j++){
       let angle=TAU*(j+r()*.644)/count;
       let a=x,b=y,ray=[[a,b]];
       let length=Math.round((.374+.712*r())*reach),bias=(r()-.5)*.123;
       for(let k=1;k<=length;k++){
          let f=angle+.351*(r()-.5)+.041*k*bias;
          const size=(6.5+r()*6.5);
          a+=cos(f)*size;b+=sin(f)*size;
          if(k===8||k===16)angle+=.46*(r()-.5);
          ray.push([a,b])
       }
       strands.push(ray);
     }
     const line=(points,w,k)=>{
       c.strokeStyle='rgba(255,255,255,'+k+')';c.lineWidth=w*weight;
       c.beginPath();c.moveTo(...points[0]);for(let p of points.slice(1))c.lineTo(...p);
       c.stroke()
     };
     for(let idx=0;idx<count;idx++){
       let ray=strands[idx],next=strands[(idx+1)%count];
       const thick=.973+1.66*r();
       line(ray,thick,.641+.356*r());line(ray.slice(0,4),thick*1.42,.94);
       for(let i=1;i<Math.min(ray.length,next.length);i++){
         const [x0,y0]=ray[i];
         if(i<9&&r()<.81-i*.071){
            const to=next[i+(r()>.493?0:-1)];
            line([[x0,y0],[.458*x0+.542*to[0]+r()*8-4,.5*y0+.5*to[1]+r()*7-3],to],thick*.684,.663)
         }
         if(i>5&&r()<.115){
            const [xc,yc]=ray[i-1];
            const x1=x0+(x0-xc)*2+(y0-yc),y1=y0+(y0-yc)*2-(x0-xc);
            line([[x0,y0],[x1,y1],[x1+(x1-x0)*1.43-3,y1+(y1-y0)*.831+2]],.943,.83)
         }
       }
     }
   };
   split(109,163,13,28,1.23);
   split(80,148,7,7,.868)
 });
 function trace(B,idx){
   for(let mat of [dies,fitting]){
      if(!span.has(mat))span.set(mat,[]);
      span.get(mat)[idx]=B.get(mat).p.length
   }
 }
 // Only the upper rail, its uprights and fasteners move. Shared lamp,
 // bollard, radar and muzzle materials must not be affected.
 function bind(items){
    for(let m of items){
       const range=span.get(m.material);if(!range)continue;
       const attr=m.geometry.attributes.position,coords=attr.array;
       const rest=[],off=[];
       for(let k=0;k<range[2];k+=3){
          if(k>=range[0]&&k<range[1])continue;
          const x=coords[k],y=coords[k+1],z=coords[k+2],w=weight(x,y,z);
          if(w>.001){rest.push(x,y,z);off.push([k,w,x>0?1:0])}
       }
       if(off.length)parts.push({off,attr,rest})
    }
 }
 function weight(x,y,z){
   const q=Math.asin(min(1,max(0,(abs(x)-.065)/1.46)))/1.51;
   const load=1.-smooth(abs(q-.147)/.155);
   return load*smooth((y-.831+.154*q)/.231)*smooth((-z-1.8)/.48)
 }
 function seat(hub){panel=hub;home=hub.rotation.clone()}
 function nick(sign,n){
    side=sign>0?1:0;when=t;impact=n;
    pressure[side]=min(1.18,pressure[side]+.211*n);
    nicked+=n;stage=min(1.,nicked*.231);
    if(n>=3){
       if(hp>0)textLabel((sign<0?'左舷':'右舷')+'に直撃　／　艇体 −'+n,1.29);
       if(ac){
          // Main frame, travelling vibration of the stanchions, then
          // the loose receiver glass on the port side of the boat.
          trigger('rattle',.495,sign*.67,.781,.047,7350,.641,.32,.012,false,true);
          trigger('metalB',.255,sign*.45,.733,.078,6200,.482,.37,.032);
          trigger('beads',.411,-.586,1.434,.107,11260,.411,.28,.022);
          trigger('brassB',.157,-.543,1.174,.291,8900,.371,.267,.008)
       }
    }
 }
 const load=[0,0];
 function deform(){
   for(let {off,attr,rest} of parts){
     const pos=attr.array;
     for(let j=0;j<off.length;j++){
        const [idx,w,s]=off[j],a=w*load[s];
        pos[idx]=rest[j*3]+(s?-.029:.029)*a;
        pos[idx+1]=rest[j*3+1]-.096*a;
        pos[idx+2]=rest[j*3+2]+.065*a
     }
     attr.needsUpdate=true
   }
 }
 function station(p){
    if(!nicked)return p;
    const s=p.x>0?1:0,a=load[s]*weight(p.x,p.y,p.z);
    p.x+=(s?-.029:.029)*a;p.y-=.096*a;p.z+=.065*a;return p
 }
 function reset(){
    if(!nicked)return;
    stage=nicked=impact=0;when=-10;
    pressure.fill(0);load.fill(0);deform();
    panel.rotation.copy(home);alarm.value.set(0,0,0,0)
 }
 function move(){
   if(!nicked)return;
   const age=max(t-when,0),shock=Math.exp(-9.03*age)*min(1,.404*impact);
   const vibration=cos(53*age)*shock;
   const shudder=sin(42*age)*shock;
   const desired=pressure[side]-.75*min(.29*impact,pressure[side])*Math.exp(-16*age)+shudder*.484;
   if(abs(desired-load[side])>.0006||load[1-side]!==pressure[1-side]){
      load[side]=age>.981?pressure[side]:desired;load[1-side]=pressure[1-side];deform()
   }
   panel.rotation.x=home.x+.102*vibration-.036*stage;
   panel.rotation.z=home.z+shudder*.074-.069*pressure[0]+.038*pressure[1];
   const pulse=hp<=4?.36+.44*pow(.5+.5*cos(8.4*t),4):0;
   const cracked=smooth((nicked-1.55)*.542);
   alarm.value.set(shock,cracked,pulse,stage);
   if(pulse>.012)sendLed.material.opacity=max(pulse,sendLed.material.opacity)
 }
 return {trace,bind,move,reset,nick,seat,alarm,crazing,station,get loads(){return load.slice()}}
})();
