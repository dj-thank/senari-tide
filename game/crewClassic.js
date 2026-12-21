// The browser draws this same course that the room referee uses for hits.
// Positions are in a shared safe rectangle, independent of device aspect.
export const crewClassic=(()=>{
 const route=[],end=71000,train=44000;
 function wave(at,type,x,y,hp,span=3700){
   const i=route.length;
   route.push({i,at:at*1000,type,x,y,hp,span,dir:i%2?1:-1})
 }
 for(const [j,at] of [4,5.6,7.9,9.6,12,12.5,15.6,18,18.7,21.3,22,24.4,26].entries())
   wave(at,j%4===2?'ram':j%4===1?'hook':'fly',j%2?.74:.26,.32+j%3*.105,j%4===2?8:4);
 wave(14,'lamp',.51,.31,1,3200);wave(25,'lamp',.52,.43,1);
 wave(32,'jaw',.52,.56,15,5100);wave(37,'jaw',.37,.55,16,4400);wave(42,'jaw',.62,.55,18,4450);
 wave(35,'fly',.79,.27,4,3200);wave(40,'fly',.24,.29,4,3200);
 for(const [j,at] of [48,48.8,51,53,54,56,56.5,59,60,62,62.7,64].entries())
   wave(at,j%4===3?'ram':j%3?'fly':'hook',j%2?.28:.72,.28+j%3*.11,j%4===3?9:4,3350);
 wave(55,'lamp',.5,.35,1,3000);wave(63,'lamp',.53,.42,1,3000);
 wave(69.4,'queen',.5,.4,31,5300);
 const clamp=v=>Math.max(0,Math.min(1,v));
 function position(e,u){
   const k=clamp(1-(e.at-u)/e.span),big=e.type==='jaw'||e.type==='queen',lamp=e.type==='lamp';
   const grip=e.type==='hook'&&k>.8;
   const x=lamp?e.x:grip?e.x+(e.i%2?-.11:.11):e.x+Math.sin(k*5.7+e.i*3.4)*(big?.069:.115);
   const y=lamp?e.y:grip?.61:e.y+Math.cos(k*6.28+e.i)*.066+(big?0:.065*k);
   const r=lamp?.052:big?.086+.055*k:.045+.055*k;
   return {x,y,r,k,big,lamp,grip}
 }
 function live(e,u){return u>=e.at-e.span&&u<e.at+(e.type==='jaw'?1350:400)}
 function pick(s,u,x,y){
   let best=1,out=null;
   for(const e of route){
     if(!live(e,u)||s.left[e.i]<=0)continue;
     const p=position(e,u),sx=(x-p.x)/p.r,sy=(y-p.y)/p.r;
     const hit=Math.hypot(sx/(p.lamp?1.25:e.type==='jaw'?1.12:1.85),sy/1.18);
     if(hit<best){best=hit;out={e,p,side:p.lamp||e.type==='jaw'||Math.abs(sx)<.56?0:sx<0?-1:1}}
   }return out
 }
 function fresh(){
   return {u:-3200,hp:8,point:[0,0],bonus:0,left:route.map(e=>e.hp),wings:{},last:[-5000,-5000],help:{},dodged:{},slow:0,steam:100,chain:0,expires:-1,notice:'',until:-1,botAt:0,ev:0,saved:0,evades:0,lamps:0}
 }
 function msg(s,text){s.notice=text;s.until=s.u+1350;s.ev++}
 function strike(s,who,cmd){
   const [op,when,x,y]=cmd;
   if(!Number.isFinite(when)||when<s.u-1450||when>s.u+400||s.u<0)return;
   const u=Math.min(s.u,when);
   if(op==='slow'){
     if(s.steam>=100&&s.slow<=s.u){s.steam=0;s.slow=s.u+1700;msg(s,'汽笛発動　ふたりで連射！')}
     return
   }
   if(op==='turn'){
     const e=route.find(e=>s.left[e.i]>0&&['jaw','ram','queen'].includes(e.type)&&u>=e.at-1620&&u<=e.at+250);
     if(e&&x===e.dir&&s.dodged[e.i]==null){s.dodged[e.i]=who;s.evades++;s.point[who]+=180;msg(s,'回避成功　反撃のチャンス！')}
     return
   }
   if(op!=='fire'||!Number.isFinite(x)||!Number.isFinite(y)||u-s.last[who]<44)return;
   s.last[who]=u;
   const found=pick(s,u,x,y);if(!found)return;
   const {e,p,side}=found,i=e.i,a=s.help[i]??=[0,0];
   let amount=1,duet='';
   if(side){
     const w=s.wings[i]??={};
     if(w[side]==null){w[side]=who;amount=2}
     if(w[-side]!=null){
       if(e.type!=='queen'){amount=e.hp;if(w[-side]!==who)duet='両翼撃破'}
       else if(!w.broken&&w[-side]!==who){amount=8;w.broken=true;msg(s,'女王の装甲破壊　口を狙え！')}
     }
   }
   if(e.type==='jaw'&&s.dodged[i]!=null&&u>e.at-70){
     amount=6;if(s.dodged[i]!==who)duet='切り返し'
   }
   if(p.grip&&who!==(i%2)){amount+=2;duet='相棒を救出'}
   const dmg=Math.min(amount,s.left[i]);s.left[i]-=dmg;a[who]+=dmg;s.point[who]+=dmg*25;
   s.steam=Math.min(100,s.steam+3*dmg);
   if(s.left[i])return;
   if(p.lamp){s.hp=Math.min(8,s.hp+1);s.lamps++;s.point[who]+=450;msg(s,'信号復旧　耐久 ＋1');return}
   const reward=(p.big?1300:e.type==='ram'?600:300)+Math.min(s.chain,8)*25;
   const first=Math.round(reward*(duet==='両翼撃破'?.5:a[0]/e.hp));
   s.point[0]+=first;s.point[1]+=reward-first;s.chain++;s.expires=s.u+3500;
   if(a[0]&&a[1]||duet){s.bonus+=300;s.saved++;msg(s,(duet||'連携撃破')+'　＋300')}
   else msg(s,p.big?'大物撃退！':'撃退　＋'+reward)
 }
 function advance(s,delta,bots,aims){
   // Keep substeps short even if a device is backgrounded.
   while(delta>0&&!s.done){
     const step=Math.min(delta,65);delta-=step;s.u+=step*(s.u<s.slow&&s.u>=0?.53:1);
     if(s.u<0)continue;
     if(s.expires<s.u)s.chain=0;
     if(bots.length&&s.u>=s.botAt){
       s.botAt=s.u+176;
       for(const who of bots){
         const list=route.filter(e=>s.left[e.i]>0&&live(e,s.u)&&s.u>e.at-e.span+810).sort((a,b)=>
           (a.at+(s.help[a.i]?.[1-who]?740:0))-(b.at+(s.help[b.i]?.[1-who]?740:0)));
         const e=list[0];if(!e)continue;
         const p=position(e,s.u),w=s.wings[e.i];
         const x=p.x+(w?.[1]!=null?-p.r:w?.[-1]!=null?p.r:.037*Math.sin(s.u/147));
         aims[who]=[x,p.y,1];
         if(e.at-s.u<420&&e.i%3)strike(s,who,['turn',s.u,e.dir]);
         if(Math.floor(s.u/175)%4!==0&&(!s.help[e.i]?.[1-who]||e.at-s.u<1300||w))strike(s,who,['fire',s.u,x,p.y])
       }
     }
     for(const e of route){
       const i=e.i;
       if(s.left[i]<=0||live(e,s.u)||s.u<e.at)continue;
       s.left[i]=-1;
       if(e.type==='lamp'||s.dodged[i]!=null)continue;
       s.hp=Math.max(0,s.hp-(['jaw','ram','queen'].includes(e.type)?2:1));s.chain=0;
       msg(s,'被弾！　耐久 '+s.hp+' / 8')
     }
     if(!s.hp||s.u>=end){
       s.done=true;s.win=!!s.hp;
       if(s.win)for(let i=0;i<2;i++)s.point[i]+=1000+s.hp*100
     }
   }
 }
 return {route,position,live,pick,fresh,strike,advance,end,train}
})();
