// 汽笛 • A pressure reserve bought by good shots and real helm manoeuvres.
// Only the river clock is slowed. The trigger, aim and gauge use elapsed
// playing time. Pausing or putting the tab away never spends pressure.
const steamFront=wet.uniforms.pressureRing;
const whistle=(()=>{
 const button=$('whistle'),needle=$('needle'),arc=$('steamArc'),label=$('gaugeWord'),key=$('gaugeKey');
 const coarse=matchMedia('(pointer:coarse)'),gentle=window.tidePort.motion;
 const span=3.2,bonus=1.2;
 let length=span,marks=0,extensions=0,shineUntil=-1;
 let steam=0,age=length,rate=1,veil=0,uses=0,readyAt=-20;
 let prev='',cool=-10,first=true,peak=0,rattle=-10,perfect=0;
 function reset(){
   length=span;extensions=marks=0;shineUntil=-1;
   steam=24;age=length;rate=1;veil=0;uses=peak=perfect=0;
   cool=readyAt=rattle=-10;first=true;prev='';steamFront.value.w=0;
   button.hidden=true
 }
 function feed(n,clean=false){
   if(mooring.active||finishAt||state!=='go')return;
   if(clean)perfect++;
   if(steam>=100)return;
   steam=min(100,steam+n*(age<length?.48:1));
   if(steam>=100&&age>=length)chime()
 }
 function chime(){
   readyAt=t;
   if(ac){
     trigger('bell',.273,.334,1.316,0,9420,.447,.328);
     trigger('metal',.093,.227,1.58,.136,9260,.283,.271,.04)
   }
 }
 function award(kind,id,remain,critical){
   if(mooring.active)return;
   if(kind==='kill')feed(critical?23:8);
   else if(kind==='down')feed(13);
   else if(kind==='signal')feed(17);
   else if(kind==='plate')feed(29)
 }
 function release(){
   if(crew.active)return crew.slow();
   if(state!=='go'||readyShot||mooring.active||finishAt||age<length)return;
   if(steam<100){
     if(t-cool>1.9&&!cox.test&&!cox.grip&&bossTime<0){
       textLabel('赤い口を撃つか、回避で汽笛をためる',1.44);cool=t
     }
     return
   }
   age=steam=marks=0;length=span;shineUntil=-1;uses++;first=false;
   // Concentric waves travel through the water from the moving hull.
   const at=cam.position;
   steamFront.value.set(at.x,at.z-1.54,.18,.92);
   if(!gentle.matches)shake=max(shake,.245);
   for(const dir of signs)cox.pressWake(dir,.938);
   if(ac){
     trigger('feed',.372,.133,1.133,.005,9980,.372,.24,.021,false,true);
     trigger('train',.486,-.22,1.283,.019,8160,2.06,.767);
     trigger('wash',.371,.173,.812,.068,4230,1.315,.436);
     trigger('bell',.177,-.2,.915,2.756,9170,.695,.272)
   }
   handset.buzz('whistle');recordEvent('whistle',uses,hp,combo);display()
 }
 function move(dt){
   if(finishAt){age=length;steamFront.value.w=0}
   if(!combo&&marks<3)marks=0;
   const was=age<length;
   if(was)age=min(age+dt,length);
   const body=smooth(age/.094)*(1.-smooth((age-length+.345)/.345));
   rate=1.-.572*body;
   veil=body;
   const f=steamFront.value;
   if(was){
     f.z=.48+age*10.64;f.w=1-smooth((age-.57)/1.79);
     if(age>=length&&steam>=100)chime()
   }
   return rate
 }
 function interval(nominal){
   // The score ledger and audio mixer share the same physical shots.
   // Do not bunch overdue rounds on the frame after a stall.
   const step=rate/12;
   return max(t+.023,min(t+step,max(t-.012,nominal)+step))
 }
 function streak(){
   if(combo>peak)peak=combo;
   // Each scoring action in the current whistle lights one notch.
   // Three before the pressure drains gives a single, bounded extension.
   if(age<length&&!finishAt&&marks<3){
      if(combo===1)marks=0;
      if(++marks===3){
         length+=bonus;extensions++;shineUntil=t+.648;
         recordEvent('overtime',uses,extensions,combo);
         if(ac){
            trigger('bell',.317,-.172,1.124,.005,10976,.448,.32);
            trigger('bell',.275,.193,1.502,.094,11590,.508,.346);
            trigger('feed',.168,.247,1.207,.143,9971,.631,.41)
         }
         handset.buzz('whistle')
      }
   }
   if(combo>0&&combo%4===0){
     const n=Math.floor(combo/4);
     rattle=t;
     if(ac){
       trigger('brass',.21,.19,1.22+n*.079,0,9870,.195,.23);
       trigger('bell',.167,-.188,.92+.114*n,.058,10770,.462,.28)
     }
   }
 }
 function display(){
   const hide=mooring.active||readyShot||state!=='go'||!!finishAt;
   if(button.hidden!==hide)button.hidden=hide;
   if(hide)return;
   const on=age<length,ready=!on&&steam>=100;
   const portion=on?(1-age/length):steam*.01;
   button.classList.toggle('extraTime',on&&marks===3);
   const change=on?'open':ready?'full':'fill';
   const value=on?(Math.max(.1,length-age)).toFixed(1)+' 秒':ready?'スロー':'汽笛';
   const input=joyLink.ready?joyLink.name('horn'):handset.aiming?'X':coarse.matches?'押す':'Q';
   const delta=[change,value,input,Math.round(portion*125)].join('/');
   if(prev!==delta){
      button.dataset.phase=change;
      button.setAttribute('aria-label',on?'汽笛 作動中':ready?'汽笛で時間を遅くする':'汽笛 充填 '+Math.floor(portion*100)+'%');
      needle.setAttribute('transform','rotate('+(-126+252*portion)+' 28 28)');
      arc.setAttribute('stroke-dasharray',(100*portion).toFixed(1)+' 100');
      if(label.textContent!==value)label.textContent=value;
      if(key.textContent!==input)key.textContent=input;
      prev=delta
   }
   button.classList.toggle('call',ready&&first&&t-readyAt<3.62);
   $('chain').classList.toggle('kick',t-rattle<.186);
   $('chain').style.setProperty('--hold',String(sat((1.85-t+lastHit)/1.85)))
 }
 function paint(w,h){
   if(!veil||readyShot||finishAt)return;
   const vis=veil*(gentle.matches?.37:1),cx=w*.5,cy=h*.48;
   ctx.save();
   const vx=max(.64*h,.55*w);
   edgeLight.draw('horn',cx,cy,vx*1.16,vis);
   const a=min(h/800,1.57),drain=1-age/length;
   ctx.translate(aim.x*w,aim.y*h);
   ctx.lineCap='round';
   const radius=max(24,a*31);
   for(let i=0;i<2;i++){
     ctx.beginPath();const k=-Math.PI/2+.084+Math.PI*i;
     ctx.arc(0,0,radius,k,k+drain*(Math.PI-.168));
     ctx.lineWidth=4.1;ctx.strokeStyle='rgba(0,25,27,'+.68*vis+')';ctx.stroke();
     ctx.lineWidth=2.15;ctx.strokeStyle='rgba(120,255,222,'+.981*vis+')';ctx.stroke()
   }
   const scale=rangeOf(h/720,.886,1.392);
   for(let i=-1;i<=1;i++){
     ctx.save();ctx.rotate(i*.294);ctx.translate(0,-radius-6.56*scale);ctx.rotate(Math.PI*.25);
     const size=5.89*scale;
     ctx.fillStyle=marks===3?'#ffda85':i+1<marks?'#8bf7db':'#163534';ctx.strokeStyle='#051e1e';
     ctx.lineWidth=1.55;
     ctx.fillRect(-size*.5,-size*.5,size,size);ctx.strokeRect(-size*.5,-size*.5,size,size);ctx.restore()
   }
   ctx.restore();
   if(t<shineUntil){
      const lift=h*.045*(1.-sat((shineUntil-t)/.648));
      const x=aim.x*w,y=aim.y*h;
      smallLabel('汽笛延長 ＋1.2秒',x,y<h*.29?y+radius+36:y-radius-34-lift,h,'#ffda85',1.057)
   }
 }
 button.addEventListener('pointerdown',e=>{if(e.button===0){e.preventDefault();e.stopPropagation();release()}});
 button.addEventListener('click',e=>{e.currentTarget.blur();if(e.detail===0)release()});
 return {reset,move,award,feed,release,display,interval,streak,paint,get extensions(){return extensions},get fraction(){return veil},get full(){return steam>=100&&age>=length},get pressure(){return steam},get count(){return uses},get peak(){return peak},get perfect(){return perfect},get pace(){return rate}}
})();
