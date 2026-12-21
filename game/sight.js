// Keep the danger marks outside the moving mouth. A shrinking double arc is
// the remaining strike time. Grey sparks are armour, red ticks confirm a break.
function drawWarning(a,h){
 const b=a.b,u=1.-smooth((b.remaining-.17)/(b.ram?1.216:b.hook?1.067:.96));
 if(b.dormant||u<.01||a.block)return;
 const phase=(.82+.18*cos(23*t+b.seed))*u;
 const size=lerp(min(a.r*1.33,h*.131)+10,min(a.r*.86,h*.113)+5,u);
 const weight=ctx.globalAlpha;
 ctx.save();ctx.translate(a.x,a.y);ctx.lineCap='round';
 ctx.shadowColor='#270900';ctx.shadowBlur=3;
 if(b.weak>.28){
    ctx.globalAlpha=weight*(.34+.63*phase);
    for(let i of [0,1]){
       const step=i*Math.PI,start=step+.748-u*.21,len=1.621-.943*u;
       ctx.strokeStyle='#2b120ecc';ctx.lineWidth=4.2;
       ctx.beginPath();ctx.arc(0,0,size,start,start+len);ctx.stroke();
       ctx.strokeStyle=u>.714?'#ffcdc1':'#ff8549';ctx.lineWidth=1.81;ctx.stroke()
    }
    ctx.strokeStyle='#ffc365';ctx.lineWidth=1.28;
    for(let s of signs){
       ctx.beginPath();ctx.moveTo((size-4)*s,0);ctx.lineTo((size+4)*s,0);ctx.stroke()
    }
 }
 // The branch scar, rail and water are still visible through the sight.
 ctx.restore()
}
function gunSight(x,y,h){
 const scale=max(.782,min(1.378,h/789))*(comfort.bigAim?1.392:1),step=sat((t-lastShot)/.081);
 const kick=1.-step,confirm=sat(ringHit/.147);
 const did=pierced>0,deflect=ricochet>.01;
 const shade=deflect?'#b3e4fa':did?'#ff8055':ringHit>0?'#ffc568':'#fffdec';
 ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
 ctx.lineCap='round';
 const r=13.8+3.44*kick+.745*carriage.back;
 function paintLayer(col,wide){
   ctx.lineWidth=wide;ctx.strokeStyle=col;
   ctx.beginPath();
   for(let k=0;k<4;k++){
     ctx.rotate(Math.PI/2);ctx.moveTo(r*.591,0);ctx.lineTo(r+7.44,0);
     ctx.moveTo(r*cos(.35),r*sin(.35));ctx.arc(0,0,r,.35,1.219)
   }
   ctx.stroke()
 }
 paintLayer('#04120eff',comfort.bigAim?6.24:5.216);paintLayer(shade,comfort.bigAim?3.073:2.134);
 ctx.fillStyle='#2b1c0d';ctx.beginPath();ctx.arc(0,0,2.56,0,TAU);ctx.fill();
 ctx.fillStyle=ringHit>0?shade:'#ffbb41';ctx.beginPath();ctx.arc(0,0,1.96,0,TAU);ctx.fill();
 // The successful hit, a lethal burst and a deflection have three
 // different silhouettes. A glint on a wet shell cannot erase the outline.
 const age=t-response.at;
 if(response.kind==='plate'&&age<.236){
    const k=sat(age/.236);
    ctx.save();ctx.globalAlpha=1-smooth((k-.49)/.51);
    ctx.translate(0,-2.6*k);
    ctx.beginPath();
    ctx.moveTo(-8,2);ctx.lineTo(0,-6);ctx.lineTo(8,2);
    ctx.moveTo(-8,8);ctx.lineTo(0,0);ctx.lineTo(8,8);
    ctx.lineWidth=6.05;ctx.strokeStyle='#080c11';ctx.stroke();
    ctx.lineWidth=2.95;ctx.strokeStyle='#acf0ff';ctx.stroke();ctx.restore()
 }else if(confirm>.014||did){
    const k=did?pierced/.218:confirm;
    ctx.globalAlpha=max(.027,sat(k*1.615));ctx.rotate(.7854);
    ctx.beginPath();
    for(let j=0;j<4;j++){
      ctx.rotate(Math.PI/2);ctx.moveTo(3.9+3.1*(1.-k),0);ctx.lineTo((did?16.1:10.42)+4.36*(1.-k),0);
    }
    ctx.lineWidth=6;ctx.strokeStyle='#1b0606d1';ctx.stroke();ctx.lineWidth=did?3.29:2.69;
    ctx.strokeStyle=shade;ctx.stroke();
    if(did){
       const off=20+14*(1-k);
       ctx.beginPath();
       for(let j=0;j<4;j++){
         ctx.rotate(Math.PI/2);ctx.moveTo(off,-4.6*k);ctx.lineTo(off+5,0);ctx.lineTo(off,4.6*k)
       }
       ctx.lineWidth=5.28;ctx.strokeStyle='#211205e6';ctx.stroke();
       ctx.lineWidth=2.54;ctx.strokeStyle='#ffd2a0';ctx.stroke()
    }
 }
 ctx.restore()
}
// Anchor the turn to the attacking animal, leaving an open corridor for
// the sight. The key stays upright even when the boat rolls. The fading
// underline is the remaining dodge time, not the animal's health.
function steerSight(w,h){
 const m=cox.test||cox.grip;
 if(!m||m.resolved||finishAt||m.side*cox.x>.555&&m.nature!=='rail')return;
 const s=m.side,isTouch=matchMedia('(pointer:coarse)').matches||handset.aiming; // tap once, then retarget
 let age=t-m.born,k=sat((m.at-t)/m.lead);
 const f=max(.788,min(1.41,h/777)),narrow=w/h<.917,training=m.nature==='drill';
 const b=bugs.find(a=>a.live&&a.index===m.index);
 const mark=b?point(b.hot):m.nature==='crab'?point(marks.find(a=>a.s===-s).p):null;
 let x=.5*w+s*h*.131,y=h*.568;
 if(mark?.ok){
   const shift=b?min(.123*h,max(.066*h,b.size*.848)):.114*h;
   x=lerp(.5*w+s*h*.118,mark.x+s*(shift+78*f),.643);
   y=lerp(h*.563,mark.y,.506)+.081*h;
   if(Math.hypot(mark.x-x,mark.y-y)<shift+50*f)y=max(y,mark.y+shift+11*f)
 }else if(training){x=.5*w+s*min(w*.176,h*.291);y=.617*h}
 const half=49.5*f;
 x=rangeOf(x,half+7,w-half-7);y=rangeOf(y,h*(narrow?.302:.328),h*(narrow?.661:.707));
 const weight=.79+.21*smooth(age/.106);
 ctx.save();ctx.translate(x,y);ctx.scale(f,f);ctx.globalAlpha=weight;
 ctx.fillStyle='#041816e3';ctx.lineWidth=1.01;ctx.strokeStyle='#ffd56a9b';
 ctx.beginPath();ctx.roundRect(-48,-20,96,40,5);ctx.fill();ctx.stroke();
 const fill=s*cox.x<-.14?'#ffbf72':'#ffe172';
 ctx.beginPath();ctx.roundRect(-s*20-18,-16,36,32,3);ctx.fillStyle=fill;ctx.fill();
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 22px "Yu Gothic",Arial';ctx.fillStyle='#0c2018';
 ctx.fillText(isTouch?s>0?'右':'左':s>0?'D':'A',-s*20,.8);
 ctx.save();ctx.scale(s,1);ctx.lineWidth=4.3;ctx.lineCap='round';ctx.lineJoin='round';
 const p=2.31*sin(age*11.9);
 for(let j=0;j<2;j++){
   const v=9+j*14+p;ctx.beginPath();ctx.moveTo(v,-9);ctx.lineTo(v+9,0);ctx.lineTo(v,9);
   ctx.strokeStyle=fill;ctx.stroke()
 }
 ctx.restore();
 if(!training){ctx.fillStyle=k<.27?'#ff8257':fill;ctx.fillRect(-43,18,86*k,3.16)}
 ctx.restore()
}
