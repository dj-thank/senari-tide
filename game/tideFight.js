// 潮招き. Wet armour covers the light organs. The lifting hand opens a
// short counter window; the other remains sealed. A missed counter leaves
// its palm exposed briefly on the water after the blow.
const homeSpan=5.86;
const tideFight=(()=>{
 let cycle=null,index=0,opened=-1,cracked=-100,lastDown=-1,dodgePaid=false;
 // A new scoring window opens only when one of the three targets breaks.
 // Waiting, taking damage, repairing or pausing cannot open another one.
 function claimDodge(){
   if(dodgePaid)return false;
   dodgePaid=true;return true
 }
 const cover=mat(0x75644b,null,{map:shellTex,shininess:44,specular:0x363923});
 function reset(){
   cycle=null;index=0;opened=-1;lastDown=-1;cracked=-100;dodgePaid=false;
   for(const m of marks){
     m.hp=m.cap=m.s?10:16;m.glow.visible=false;m.lit.material=cover;m.glow.scale.setScalar(2.04);m.hit=-10;m.open=false
   }
 }
 function next(time){
    const side=cycle?.side??-1;
    let remaining=marks.filter(o=>o.s!==0&&o.hp>0);
    let hand=remaining.find(o=>o.s===-side)||remaining[0];
    let direct=!hand;
    cycle={number:++index,side:direct?(index%2?-1:1):hand.s,direct,when:time,called:false,did:false,broken:false,discharge:-1};
    const focus=direct?'中央の発光器を撃て':cycle.side>0?'右の大鋏を狙え':'左の大鋏を狙え';
    textLabel(focus,direct?2.61:1.94);recordEvent('tide',100+index,cycle.side,cycle.when);
    if(direct&&opened<0){opened=t;cue('buzz')}
 }
 function arm(m){
   if(!cycle||!m.hp||finishAt)return false;
   const left=cycle.when-t;
   return cycle.direct?!m.s:m.s===cycle.side&&left<=1.721&&left>=-1.232
 }
 function smash(c){
   const idx=100+c.number;
   let saved=cox.result(idx);
   let a=claws.find(k=>k.s===c.side);
   const tip=add(a.palm,-a.s*.38,-.247,.11).applyMatrix4(a.g.matrixWorld);tip.y=level;
   for(let j of [-1,0,1]){
      const q=add(tip,.688*j,0,.173*abs(j));
      q.z=min(q.z,cam.position.z-2.87);
      impactEvent({kind:'water',p:q,bulk:1.18},t,1.845-.415*abs(j));
   }
   if(!saved)damage(2,idx,true,point(tip));
   shake=max(shake,saved?.433:.973);
   if(ac){
      trigger('pincer',.924,c.side*.61,.83,0,12420,1.18,.692,.06,false,true);
      trigger('wash',.699,c.side*.516,.78,.031,9690,1.75,.936)
   }
   c.did=true
 }
 function animate(dt){
   if(!cycle)next(t+4.293);
   if(!finishAt){
     const prev=t-cycle.when;
     if(cycle.broken&&t-lastDown>.463){
       const centre=!marks.some(m=>m.s&&m.hp>0);
       next(t+(centre?3.308:3.012))
     }else if(!cycle.broken&&cycle.did&&prev>1.294)next(t+2.416)
   }
   const c=cycle,idx=c.number+100;
   const left=c.when-(c.broken?lastDown:t),entry=smooth((1.879-left)/1.143);
   if(!c.called&&!c.broken&&!finishAt&&left<=1.597){c.called=true;cox.ready(-c.side,c.when,'crab',idx,1.61)}
   const lift=entry*smooth((left+.049)/.373),blow=smooth((.517-left)/.463)*(1.-smooth((-left-.116)/.706));
   const power=finishAt?0:c.broken?(1.-smooth((t-lastDown)/.414)):1.;
   const jump=power*blow,shock=smooth((t-cracked)/.076)*(1.-smooth((t-cracked-.061)/.526));
   rise(t,d,level,bossAge,jump);
   if(finishAt){
     if(v4.boss)founder(t-finishAt);
     else titan.position.y-=3.3*(t-finishAt);
     if(t-finishAt>=(lastTrain.ride()?lastTrain.span:homeSpan))done(true)
   }else{
     titan.rotation.x-=.105*shock;
     titan.rotation.z+=.173*c.side*shock;
     titan.position.z-=.59*shock;
     for(let a of claws){
        const active=c.direct||a.s===c.side;
        const killed=!marks.find(m=>m.s===a.s).hp;
        const one=active?lift*power:0,swipe=active?jump:0;
        const weak=active?shock:0;
        const size=a.s>0?1.:1.21;
        let bruise=0;
        for(let m of marks)if(a.s===m.s)bruise=.092*Math.exp(-21.*(t-m.hit));
        if(killed){
           const droop=smooth((t-(marks.find(m=>m.s===a.s).hit))/.663);
           a.g.rotation.x+=.481*droop;a.g.rotation.z-=a.s*.229*droop
        }
        const tuck=active?max(one,swipe):0;
        a.g.rotation.z=lerp(a.g.rotation.z,a.s*(.482*one-.251*swipe),tuck);
        a.g.rotation.z+=a.s*(.193*weak+.855*bruise);
        a.g.rotation.x+=(-.392*one+.468*swipe)*size+bruise;
        a.g.rotation.y+=a.s*(-.149*one-.637*swipe)+.036*weak;
        a.finger.rotation.z=lerp(a.finger.rotation.z,-a.s*(.897*one+.03*swipe),tuck)
     }
     titan.updateMatrixWorld(true);
     for(const m of marks){
       m.open=arm(m);
       m.lit.material=m.hp?m.open?ruby:cover:spent;
       m.glow.visible=m.open;
       m.p.copy(m.v).applyMatrix4(m.par.matrixWorld);
       m.glow.scale.setScalar(max(1.68,m.glow.scale.x-4.8*dt))
     }
     if(!c.did&&!c.broken&&left<=0)smash(c)
   }
   legWash(t,bossAge,dt);if(v4.boss)runoff.draw(dt,bossAge)
 }
 function hurtPlate(hit,charged=false){
   const m=hit.m;if(!m.open)return;
   const n=min(m.hp,charged?2:1);
   m.hit=t;m.hp-=n;m.glow.visible=m.hp>0;flatCredit(n*25,m.s-101);cue('point');m.glow.scale.setScalar(2.41);
   if(m.hp!==0)return;
   m.lit.material=spent;witness.breakLight(hit.p,true);points(900,hit,null,m.s-101);shake=.612;cue('slam');
   cycle.broken=true;dodgePaid=false;cracked=lastDown=t;
   recordEvent('plate',100+index,m.s,cycle.when-t);
   if(!cycle.did&&cycle.called)cox.result(100+index,'repel');
   if(marks.every(a=>!a.hp)){
     finishAt=t;if(v4.boss)shellDown();flatCredit(2000+hp*200,-200);cue('sweep');textLabel('',.01);
     for(let a of marks)a.open=false
   }
 }
 return {reset,animate,hurtPlate,claimDodge,get cycle(){return cycle}}
})();
