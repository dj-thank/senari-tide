// Browser and referee use one clock, route and trajectory. No device-space hit tests.
export const crewRules=(()=>{
 const route=[],end=71000,train=44000,grace=330;
 function wave(at,type,x,y,hp,span=3700){
   const i=route.length;
   route.push({i,at:at*1000,type,x,y,hp,span,dir:i%2?1:-1})
 }
 // The first three encounters teach tracking, a rescue, then the helm.
 for(const [j,at] of [4,5.8,8.4,10,12,12.5,15.6,18,18.7,21.3,22,24.4,26].entries())
   wave(at,j%4===2?'ram':j%4===1?'hook':'fly',j%2?.74:.26,.32+j%3*.105,j%4===2?(j===2?10:12):j<6?4:5);
 wave(14,'lamp',.51,.31,1,3200);wave(25,'lamp',.52,.27,1);
 // There is a single articulated animal. Leave room for its counterattack.
 wave(32,'jaw',.52,.56,15,5100);wave(37,'jaw',.37,.55,16,3550);wave(42,'jaw',.62,.55,18,3550);
 wave(35,'fly',.79,.27,4,3200);wave(40,'fly',.24,.29,4,3200);
 for(const [j,at] of [48,48.8,51,53,54,56,56.5,59,60,62,62.7,64].entries())
   wave(at,j%4===3?'ram':j%3?'fly':'hook',j%2?.28:.72,.28+j%3*.11,j%4===3?13:6,3140);
 wave(55,'lamp',.5,.48,1,3000);wave(63,'lamp',.53,.42,1,3000);
 wave(69.4,'queen',.5,.4,36,5300);
 // Stagger the approach lanes, including the height at which each flier emerges.
 for(const [i,offset] of [[6,-.10],[8,.10],[19,-.08],[30,-.12],[31,-.20]])route[i].entry=offset;
 route[2].x=.71;route[6].x=.23;route[23].x=.67;
 // Paired ambushes reward different seats covering opposite banks.
 for(const [a,b] of [[4,5],[7,8],[9,10],[20,21],[25,26],[29,30]]){
   route[a].pair=b;route[b].pair=a
 }
 const clamp=v=>Math.max(0,Math.min(1,v)),ease=t=>{const x=clamp(t);return x*x*(3-2*x)};
 const big=e=>e.type==='jaw'||e.type==='queen',rush=e=>big(e)||e.type==='ram';
 const lead=e=>e.type==='queen'?2050:1750;
 function live(e,u){return u>=e.at-e.span&&u<e.at+(e.type==='jaw'?1350:e.type==='queen'?920:400)}
 function helm(s,u){
   const h=s.helm;if(!h)return 0;
   return h.dir*ease((u-h.start)/280)*(1-ease((u-h.at-145)/590))
 }
 function danger(s,u){
   let out=null;
   for(const e of route)if(rush(e)&&s.left[e.i]>0&&u>=e.at-lead(e)&&u<=e.at-55&&s.dodged[e.i]==null&&(!out||e.at<out.at))out=e;
   return out
 }
 function position(e,u,s){
   const k=clamp(1-(e.at-u)/e.span),lamp=e.type==='lamp';
   const grip=e.type==='hook'&&k>.8;
   let x=e.x+Math.sin(k*5.7+e.i*3.4)*(big(e)?.069:.115);
   let y=e.y+Math.cos(k*6.28+e.i)*.066+(big(e)?0:.065*k);
   if(lamp){x=e.x;y=e.y}
   if(e.type==='hook'){
     const slide=ease((k-.61)/.23);
     x+=slide*(e.x+(e.i%2?-.11:.11)-x);y+=slide*(.61-y)
   }
   const approach=lamp?1:ease((u-e.at+e.span)/620);
   y+=(e.entry||0)*(1-ease((k-.2)/.3));
   if(e.type==='ram')x+=(.5-x)*ease((k-.43)/.55);
   if(e.type==='jaw')y+=.134*(1-approach);
   if(e.type==='queen')y-=.114*(1-approach);
   if(s?.helm?.i===e.i){
     // Once it misses the bow, the attacker carries on past the boat.
     // The camera can level out without bringing the target back on top of us.
     const missed=u>e.at&&s.dodged[e.i]!=null;
     const pass=missed?ease((u-e.at)/(e.type==='jaw'?1270:520)):0;
     const steer=helm(s,Math.min(u,e.at+145));
     x-=.105*(steer+e.dir*pass*1.18);
     if(missed)y+=pass*(e.type==='jaw'?.087:-.118)
   }
   const r=lamp?.052:big(e)?.082+.052*k:.044+.053*k;
   return {x,y,r,k,approach,big:big(e),lamp,grip}
 }
 function pick(s,u,x,y){
   let best=1,out=null;
   for(const e of route){
     if(!live(e,u)||s.left[e.i]<=0)continue;
     const p=position(e,u,s);if(p.approach<.1)continue;
     const sx=(x-p.x)/p.r,sy=(y-p.y)/p.r;
     const hit=Math.hypot(sx/(p.lamp?1.25:e.type==='jaw'?1.12:1.74),sy/1.14);
     if(hit<best){best=hit;out={e,p,side:p.lamp||e.type==='jaw'||Math.abs(sx)<.56?0:sx<0?-1:1}}
   }return out
 }
 function fresh(){
   return {u:-3200,hp:8,point:[0,0],bonus:0,left:route.map(e=>e.hp),wings:{},last:[-5000,-5000],help:{},dodged:{},helm:null,slow:0,steam:100,chain:0,expires:-1,notice:'',until:-1,botAt:0,ev:0,saved:0,evades:0,lamps:0,assist:[0,0],split:0,kills:{},turns:[0,0],human:[0,0],tracked:[null,null],activeAt:-9999,damage:0}
 }
 function msg(s,text){s.notice=text;s.until=s.u+1350;s.ev++}
 function link(s,label){
   s.bonus+=300;s.saved++;s.link=label;s.linkAt=s.u;msg(s,label+'　＋300')
 }
 // Armoured approaches cannot be skipped by firing two continuous streams.
 // Shots still wear down the plates. A dodge opens the short counter window.
 function weak(e,s,u){
   if(e.type==='jaw')return u>=e.at-1620||s.dodged[e.i]!=null;
   if(e.type==='queen')return u>=e.at-1850||!!s.wings[e.i]?.broken;
   return true
 }
 function awardTurn(s){
   const h=s.helm;if(!h||h.resolved)return;
   const u=Math.min(s.u,h.at+120);
   if(h.dir*helm(s,u)<.57)return;
   h.resolved=true;
   if(s.left[h.i]<=0)return;
   s.dodged[h.i]=h.who;s.evades++;s.turns[h.who]++;s.point[h.who]+=180;
   if(!h.bot){s.human[h.who]++;s.activeAt=s.u}
   msg(s,'回避成功　反撃のチャンス！')
 }
 function strike(s,who,cmd,bot=false){
   const [op,when,x,y]=cmd;
   if(s.done||!Number.isFinite(when)||when<s.u-1450||when>s.u+400||s.u<0)return;
   const u=Math.min(s.u,when);
   if(op==='slow'){
     if(s.steam>=100&&s.slow<=s.u){s.steam=0;s.slow=s.u+1700;msg(s,'汽笛発動　ふたりで連射！')}
     return
   }
   if(op==='turn'){
     const e=danger(s,u);
     if(e&&x===e.dir&&s.helm?.i!==e.i){
       s.helm={i:e.i,at:e.at,start:u,dir:x,who,bot};awardTurn(s)
     }
     return
   }
   if(op!=='fire'||!Number.isFinite(x)||!Number.isFinite(y)||u-s.last[who]<(u<s.slow?34:65))return;
   s.last[who]=u;
   const found=pick(s,u,x,y);if(!found)return;
   const {e,p,side}=found,i=e.i,a=s.help[i]??=[0,0],other=1-who;
   let amount=1,duet='';
   if(side){
     const w=s.wings[i]??={};
     if(w[side]==null){w[side]=who;amount=2}
     if(!w.broken&&w[-side]!=null){
       w.broken=true;
       const split=w[-side]!==who;
       if(e.type==='queen'){
         amount=split?8:3;msg(s,'装甲破壊　口を狙え！')
       }else if(split){
         amount=e.hp;duet='両翼撃破'
       }else amount=3
     }
   }
   if(e.type==='jaw'){
     if(!weak(e,s,u))amount=Math.min(1,s.left[i]-Math.ceil(e.hp*.68));
     else if(s.dodged[i]!=null)amount=s.dodged[i]===who?2:4;
   }
   if(e.type==='queen'){
     if(!weak(e,s,u))amount=Math.min(amount,s.left[i]-23);
     else if(!side)amount=s.dodged[i]!=null?4:2
   }
   if(amount<=0)return;
   if(p.grip&&who!==(i%2)){amount+=2;if(a[other])duet='相棒を救出'}
   const dmg=Math.min(amount,s.left[i]);s.left[i]-=dmg;a[who]+=dmg;s.point[who]+=dmg*25;
   if(!bot){
     s.human[who]+=dmg;
     // Holding the trigger in one place is still a valid shot, but should not
     // let a stationary cursor direct an entire course of automatic fire.
     const prev=(s.tracked??=[null,null])[who];
     if(!p.lamp&&(!prev||Math.hypot(x-prev[0],y-prev[1])>.034)){
       s.activeAt=s.u;s.tracked[who]=[x,y]
     }
   }
   s.steam=Math.min(100,s.steam+3*dmg);
   if(s.left[i])return;
   if(p.lamp){
     const need=s.hp<8;s.hp=Math.min(8,s.hp+1);s.lamps++;s.point[who]+=450;
     msg(s,need?'信号復旧　耐久 ＋1':'信号復旧　＋450');return
   }
   const reward=(p.big?1300:e.type==='ram'?600:300)+Math.min(s.chain,8)*25;
   const first=Math.round(reward*(duet==='両翼撃破'?.5:a[0]/e.hp));
   s.point[0]+=first;s.point[1]+=reward-first;s.chain++;s.expires=s.u+3500;
   const pair=s.kills[e.pair];s.kills[i]=[who,s.u];
   if(pair&&pair[0]===other&&s.u-pair[1]<=2300){duet='左右を制圧';s.split++}
   if(s.dodged[i]===other)duet='切り返し';
   if(duet||a[0]&&a[1])link(s,duet||'連携撃破');
   else msg(s,p.big?'大物撃退！':'撃退　＋'+reward)
 }
 function support(s,who,aims){
   const partner=1-who,engaged=s.u-s.activeAt<3700;
   const list=route.filter(e=>s.left[e.i]>0&&live(e,s.u)&&s.u>e.at-e.span+1100);
   const rank=e=>e.at+(s.help[e.i]?.[partner]?640:0)-(e.type==='lamp'&&s.hp<4?950:0);
   list.sort((a,b)=>rank(a)-rank(b));
   const e=list.find(e=>e.type!=='lamp'||s.hp<6&&engaged);
   if(!e){aims[who][2]=0;return}
   const p=position(e,s.u,s),w=s.wings[e.i],rem=e.at-s.u;
   const hits=s.help[e.i]?.[partner]||0;
   let x=p.x+Math.sin(s.u/177)*p.r*.62;
   if(!w?.broken&&(w?.[1]!=null||w?.[-1]!=null))x=p.x+(w[1]!=null?-p.r:p.r);
   if(p.big&&weak(e,s,s.u))x=p.x;
   const assist=engaged&&hits>0&&(rem<1600||w||p.big);
   const free=engaged&&(!hits||rem<1280)&&(hits||!rush(e)||rem<1550);
   // Cover a few strays even for a learner. Never finish a run for an idle player.
   const cover=!engaged&&e.i%3===0&&!p.big&&e.type!=='lamp';
   const fire=!!(cover||assist||free);
   aims[who]=[x,p.y,+fire];
   if(engaged&&rem<460&&rem>80&&(s.hp<=3||e.i%3===1)&&rush(e))strike(s,who,['turn',s.u,e.dir],true);
   if(fire)strike(s,who,['fire',s.u,x,p.y],true)
 }
 function advance(s,delta,bots,aims){
   while(delta>0&&!s.done){
     const step=Math.min(delta,50);delta-=step;s.u+=step*(s.u<s.slow&&s.u>=0?.53:1);
     if(s.u<0)continue;
     if(s.expires<s.u)s.chain=0;
     awardTurn(s);
     if(bots.length===1&&s.u>=s.botAt){
       s.botAt=s.u+345;support(s,bots[0],aims)
     }
     for(const e of route){
       const i=e.i;
       if(s.left[i]<=0||live(e,s.u-grace)||s.u<e.at+grace)continue;
       s.left[i]=-1;
       if(e.type==='lamp'||s.dodged[i]!=null)continue;
       const cost=rush(e)?2:1;
       s.hp=Math.max(0,s.hp-cost);s.chain=0;s.damage++;
       s.impact=[i,e.x>.5?1:-1,cost];msg(s,'被弾！　耐久 '+s.hp+' / 8')
     }
     if(!s.hp||s.u>=end){
       s.done=true;s.win=!!s.hp;
       if(s.win)for(let i=0;i<2;i++)if(s.point[i]>0)s.point[i]+=1000+s.hp*100
     }
   }
 }
 return {route,position,live,pick,fresh,strike,advance,end,train,helm,danger,weak}
})();
