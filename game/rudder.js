// Boat control. A short tap gives one thrust, with enough follow-through to
// pass the animal. The collision test uses the actual offset of the hull.
const cox=(()=>{
 const L=$('port'),R=$('starboard'),bar=$('turn'),tag=$('turnText'),meter=$('turnLife'),heading=$('turnWay');
 let goal=0,x=0,v=0,until=-1,lean=0,last=-4,choice=0,test=null,rep=-8;
 const turns=[];
 let grip=null,helmAt=-9,helmX=0,helmDir=0,peak=0;
 const margin=()=>undertow?.106:guided?.243:.176;
 function catchRail(b){
   // Use the geometric instant of contact, even when a slow frame
   // straddles it. The grace interval must not shrink by a whole frame.
   b.clingTime=b.at-1.151;
   // The approaching horns take precedence. The radio operator only
   // prompts on clear reaches; an unprompted grip is just as vulnerable.
   if(test||grip||![8,18,27,36].includes(b.index))return;
   grip={b,side:-b.s,nature:'rail',index:b.index,born:b.clingTime,at:b.at-.117,lead:b.at-.117-b.clingTime,resolved:false};
   recordEvent('haul',b.index,-b.s,b.remaining)
 }
 function shakeFree(b){
   if(!b.live||!b.clutch||t-b.clingTime<.054||b.remaining<=.03||helmAt<b.clingTime-margin()||t-helmAt>.345)return false;
   const s=-b.s;
   // Both a real displacement and a snap of the bow are required. Waiting
   // on a held key, or turning into the animal, cannot generate a release.
   if(helmDir!==s||t-helmAt<.066||s*(x-helmX)<.157||peak<2.79)return false;
   if(grip?.index===b.index){
     grip.resolved=grip.success=true;grip.end=t
   }
   const pos=point(b.hot);
   retireFly(b,4);
   pressWake(s,1.342);
   if(ac){
     trigger('timber',.563,b.s*.71,.663,.012,9120,.38,.49);
     trigger('hookClack',.691,b.s*.65,.846,.044,9740,.385,.3,.076,false,true);
     trigger('whip',.437,b.s*.814,.68,.087,8410,.47,.38)
   }
   const tight=b.remaining<.348;whistle.feed(tight?62:36,tight);if(tight)stores.lastMoment();
   points((b.plated?890:380)+(tight?240:0),{x:max(viewportW*.135,min(viewportW*.865,pos.x)),y:pos.y},tight?'寸前回避　炸裂＋4':grip?.index===b.index?null:'振り落とし',b.index);
   recordEvent('cast',b.index,v,x-helmX);return true
 }
 function reset(){
   x=v=goal=lean=choice=0;until=rep=last=-4;test=grip=null;helmAt=-9;helmX=helmDir=peak=0;turns.length=0;bar.hidden=true
 }
 function ready(side,at,nature,index,lead=1.62){
   if(test||finishAt>0)return;
   grip=null;test={side,at,nature,index,lead,born:t,offset:x,attempts:[],resolved:false};
   choice=0;
   if(ac){
      // The first scrape comes from the attacking side. The player
      // turns the bow in the opposite direction.
      trigger(nature==='crab'?'pincer':'hiss',.689,-side*.856,.918,0,8400,.852,.813,.021,false,true);
      trigger('rope',.311,-side*.819,.664,.047,5460,.638,.486)
   }
   recordEvent('warn',index,side,at-t)
 }
 function press(side,src='key'){
   if(aftertide.showing)return aftertide.turn(side);
   if(crew.active)return crew.turn(side);
   if(state!=='go'||readyShot||finishAt>0||!side)return;
   if(t-last<.13&&side===goal)return;
   last=t;goal=side;choice=side;helmAt=t;helmDir=side;helmX=x;peak=0;
   // A second tap against a loaded rail gives a brief extra heave.
   // Integrate it through the same hull spring instead of warping the boat.
   const close=grip&&!grip.resolved||bugs.some(b=>b.live&&b.hook&&b.remaining>1.145&&b.remaining<1.151+margin());
   if(close&&side*x>.697){v=side*max(side*v,8.29);peak=side*v}
   const event=test&&!test.resolved;
   until=event?test.at+.237:t+(grip?.417:.496);
   if(event)test.attempts.push({time:t,side,src});
   recordEvent('helm',event?test.index:-1,side,x);
   if(ac){
     trigger('rope',.166,side*.36,1.08,0,7410,.242,.2);
     trigger(railRun?'metalB':'splashC',railRun?.268:.508,-side*.667,.82,.063,9350,.829,.51)
   }
 }
 function result(id,effect){
   if(!test||test.index!==id||test.resolved)return false;
   const n=test;
   const evaded=n.side*x>.555&&choice===n.side;
   n.resolved=true;n.success=evaded;n.repel=effect==='repel';n.actual=x;n.end=t;
   turns.push(n);recordEvent(n.repel?'stop':evaded?'evade':'collide',id,x,n.side);
   if(evaded&&!n.repel&&n.nature!=='drill'){
      const lastChance=n.at-helmAt<.354&&n.at-helmAt>0;
      pressWake(n.side,lastChance?1.32:.86);
      const bonus=lastChance?690:430;
      whistle.feed(lastChance?70:37,lastChance);if(lastChance)stores.lastMoment();
      // Later passes are still useful for pressure and ammunition.
      // Crab bonuses renew only when the fight advances, never on a timer.
      const repeated=n.nature==='crab'&&!tideFight.claimDodge();
      if(repeated||n.nature==='speed'&&id>=204||n.nature==='jaw'&&id>=102){
        addMark(6,bonus,id);
        fxTape.push({kind:2,x:viewportW*(.5+.144*n.side),y:.53*viewportH,life:.619,born:t,str:repeated?(lastChance?'炸裂＋4　弱点を撃て':'回避成功　弱点を撃て'):lastChance?'寸前回避　炸裂＋4':'回避成功'})
      }else points(bonus,{x:viewportW*(.5+.144*n.side),y:.53*viewportH},(lastChance?'寸前回避　炸裂＋4　+':'回避　+')+bonus*(1+Math.floor((t-lastHit<1.85?min(15,combo+1):1)/4)),id);
      if(ac)trigger('wash',.429,-n.side*.768,1.194,.028,9400,.905,.557)
   }
   return evaded
 }
 function pressWake(side,size){
   if(railRun)return;
   boat.updateWorldMatrix(true,false);
   const p=V(-side*1.38,0,-3.44).applyMatrix4(boat.matrixWorld);p.y=level;
   impactEvent({kind:'water',p,velocity:V(-side*5,0,-4)},t,size)
 }
 function move(dt){
   if(grip&&(grip.resolved?t>grip.end+.346:t>grip.at||!grip.b.live||grip.b.index!==grip.index))grip=null;
   if(test?.resolved&&t>test.end+.437){test=null;choice=0}
   const target=t<until?goal*1.348:0;
   const prev=x,decay=target?13.42:6.34;
   const alpha=Math.exp(-decay*dt),step=(v+decay*(x-target))*dt;
   x=target+(x-target+step)*alpha;v=(v-decay*step)*alpha;
   if(t-helmAt<.342)peak=max(peak,v*helmDir);
   lean=lerp(lean,Math.tanh(v*.224)*.058+x*.012,1.-Math.exp(-dt*16.));
   if(Math.abs(v)>4.71&&t-rep>.624&&prev*x>=0){
     rep=t;pressWake(Math.sign(v),.743)
   }
 }
 function display(){
   const o=test||grip;
   // A successful manoeuvre only applies to the charging animal. Give
   // the incoming mouth the stage at once when another one is closing.
   const release=o?.resolved&&((o.success||o.repel)&&bugs.some(b=>
       b.live&&b.exposed&&b.index!==o.index&&!b.dormant&&b.remaining>0&&b.remaining<1.213)||t-response.wound<.514);
   const active=state==='go'&&!readyShot&&o&&!finishAt&&!release;
   bar.hidden=!active;
   if(!active)return;
   const dir=o.side;
   const roll=o.nature==='rail';
   const action=roll?(helmAt>=o.born-margin()?helmDir:0):choice;
   const valid=action===dir,wrong=action&&action!==dir;
   const enough=valid&&!roll&&o.side*x>.555;
   bar.className=o.resolved?o.success||o.repel?'saved':'late':enough||o.nature==='drill'&&valid?'saved':wrong?'late':'';
   L.classList.toggle('safe',dir<0);R.classList.toggle('safe',dir>0);
   L.classList.toggle('chosen',action<0);R.classList.toggle('chosen',action>0);
   const op=railRun?(dir<0?'左へ避けろ':'右へ避けろ'):dir<0?'左へ切れ':'右へ切れ';
   const caution=o.nature==='speed'?'急降下':o.nature==='jaw'?'巨鰐':o.nature==='ram'?'角の突進':'大鋏';
   const caption=roll?(o.resolved?'振り落とした':wrong?'逆だ　'+op:o.b.plated?'殻を振り落とせ':'振り落とせ'):o.resolved?(o.repel?(o.nature==='crab'?'大鋏を阻止':'突進を阻止'):o.success?'回避成功':'直撃'):enough?(railRun?'そのまま':'舵よし'):wrong?'逆だ　'+op:op;
   const touch=handset.aiming||matchMedia('(pointer:coarse)').matches;
   const side=touch?(roll?'爪':caution):(dir<0?'A':'D');
   const note=roll?(o.resolved?'成功':side):o.resolved&&o.repel?'阻止':o.resolved||enough?caution:side;
   if(tag.textContent!==caption)tag.textContent=caption;
   if(heading.textContent!==note){
      heading.textContent=note;
      heading.dataset.bear=!touch&&note===side?(dir<0?'left':'right'):''
   }
   meter.style.transform='scaleX('+sat((o.at-t)/(o.at-o.born||1))+')';
 }
 for(const [button,side] of [[L,-1],[R,1]]){
   button.onpointerdown=e=>{e.preventDefault();e.stopPropagation();press(side,'pad')};
   button.onclick=e=>{if(e.detail===0)press(side,'pad');button.blur()};
 }
 function key(e){
   const dir=({KeyA:-1,ArrowLeft:-1,KeyD:1,ArrowRight:1})[e.code];
   if(!dir||state!=='go')return false;
   e.preventDefault();if(!e.repeat)press(dir);return true
 }
 function pair(offset,dt){
   const change=offset-x;
   v=Math.min(4.8,Math.max(-4.8,change/Math.max(.016,dt)));
   x=offset;lean=comfort.gentler?0:.046*x+.004*v
 }
 return {pair,reset,ready,press,move,display,key,pressWake,result,turns,catchRail,shakeFree,get grip(){return grip},get test(){return test},get lean(){return lean},get x(){return x},get v(){return v}}
})();
const crossingNotes=[];
function recordEvent(name,index,value=0,extra=0){
  logPlay(name,index,value,extra);
  if(crossingNotes.length<512)crossingNotes.push([Math.round(1000*t)/1000,name,index,Math.round(1000*value)/1000,Math.round(1000*extra)/1000])
}
