// The through service owns the public ticket. Each leg still runs its own
// clock and reuses the same combat, physics, audio and damage as the timetable.
const journey=(()=>{
 const order=[1,4,5],stops=['小浦水路','黒鉄の瀬','落日特急'];
 const strip=$('transferScene'),paperKey='tide17-terminus-15';
 let step=-1,past=[],lastLeg=null,wait=0,holding=false,complete=null;
 const fmt=n=>n.toLocaleString('ja-JP');
 const sum=field=>past.reduce((total,leg)=>total+leg[field],0);
 function clear(){
   step=-1;past=[];lastLeg=null;wait=0;holding=false;
   strip.hidden=true;D.body.classList.remove('between')
 }
 function begin(dock){
   if(!window.loaded||state==='go'||state==='paused'||isLocked())return;
   clear();step=0;selectRoute(order[step],dock,true)
 }
 function combine(play){
   lastLeg={...play,lamps:counter,downs:watchBook.down+watchBook.casts,evades:watchBook.evades,hits:watchBook.hits,shots:strikeN};
   const legs=[...past,lastLeg].map(({course,points,won,hp,duration,events})=>({course,points,won,hp,duration,events}));
   const trip={course:6,legs,points:sum('points')+play.points,duration:sum('duration')+play.duration,
     hp:play.hp,won:step===2&&play.won};
   if(trip.won){
     const old=read(),lamps=sum('lamps')+counter;
     complete={points:max(trip.points,old?.points||0),lamps:max(lamps,old?.lamps||0)};
     try{visitorRecords.setItem(paperKey,JSON.stringify(complete))}catch{}
   }
   return trip
 }
 function read(){
   try{
     const item=JSON.parse(visitorRecords.getItem(paperKey)||"null");
     if(Number.isSafeInteger(item?.points)&&item.points>0&&item.points<=3000000&&Number.isInteger(item.lamps)&&item.lamps>=0&&item.lamps<=12)complete=item
   }catch{}
   return complete
 }
 function render(){
   const best=read();
   $('lineBest').textContent=best?fmt(best.points)+' 点　／　最多 '+best.lamps+' 灯':'小浦から夕凪まで、信号は全12灯';
   $('routeRecord').classList.toggle('sealed',!!best);
   $('routeRecord').firstElementChild.textContent=best?.lamps===12?'全線点灯':best?'全線踏破':'全線切符';
   $('wholeAgain').hidden=state==='paused'||state==='go'
 }
 function clockText(){
   const text=holding?'次へ進む':'次へ進む　'+Math.ceil(wait)+'秒';
   if($('boardWhen').textContent!==text)$('boardWhen').textContent=text;
   $('waitHere').textContent=holding?'自動出発に戻す':'ここで待つ';
   $('waitHere').setAttribute('aria-pressed',String(holding))
 }
 function transfer(){
   controls(false);window.logbook.mode('transfer');$('cover').hidden=true;
   D.body.classList.add('between');
   strip.hidden=false;strip.dataset.leg=String(step+1);
   $('clearedLeg').textContent='第'+(step+1)+'区間　'+stops[step]+' 通過';
   $('throughPoints').textContent=fmt(sum('points')+score)+' 点　／　'+(sum('lamps')+counter)+' 灯';
   $('nextStop').textContent=step===0?'夜の瀬に、黒鉄が潜む。':'最終列車に乗り移れ。';
   $('journeyHint').textContent=step===0?'紫のクラゲを撃って群れを一掃。巨鰐が口を開いたら、喉の奥を狙え。':
     '雨代から夕凪へ。最後尾に迫る大蛾の、光る翅を撃ち抜け。';
   for(const [i,node] of [...strip.querySelectorAll('.trackLine b')].entries()){
     node.classList.toggle('passed',i<=step);node.classList.toggle('here',i===step+1)
   }
   wait=6;holding=D.hidden;clockText();$('boardNow').focus({preventScroll:true})
 }
 function advance(){
   if(strip.hidden||graphicsDown||chartRoom.busy||D.hidden||window.logbook.blocked())return;
   strip.hidden=true;D.body.classList.remove('between');$('boardNow').blur();$('waitHere').blur();
   past.push(lastLeg);lastLeg=null;step++;wait=0;
   selectRoute(order[step],false,true)
 }
 function update(dt){
   if(strip.hidden||holding)return;
   const prev=Math.ceil(wait);wait-=min(.1,dt);
   if(wait<=0)advance();else if(Math.ceil(wait)!==prev)clockText()
 }
 function hold(){if(!strip.hidden){holding=true;clockText()}}
 function toggle(){holding=!holding;clockText()}
 window.addEventListener('blur',hold);D.addEventListener('visibilitychange',()=>{if(D.hidden)hold()});
 $('waitHere').onclick=toggle;$('boardNow').onclick=advance;
 $('wholeAgain').onclick=()=>{$('ticketBook').close();begin(false)};
 return {begin,clear,combine,transfer,update,advance,toggle,render,sum,
   get waiting(){return !strip.hidden},get active(){return step!==-1},get chapter(){return step},
   get leg(){return stops[step]},get slot(){return step<0?courseSlot():6},
   get points(){return (past[0]?.points||0)+(past[1]?.points||0)+score},
   get lamps(){return sum('lamps')+counter}}
})();
