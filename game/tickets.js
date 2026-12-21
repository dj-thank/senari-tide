// The optional trip continues right from a river results screen. A fresh
// journey never inherits ammunition or a score from the preceding vehicle.
// Both legs can therefore use the same public boards as a single departure.
const throughLine=(()=>{
 const key='tide17-connection-12';
 const names=['通常','案内つき','荒潮','夜行','巨鰐'];
 let first=null,here=null,recorded=false,kept=null;
 function read(){
   try{
      const s=JSON.parse(visitorRecords.getItem(key)||'null');
      if(s&&Number.isSafeInteger(s.score)&&s.score>0&&s.score<=2000000&&Number.isInteger(s.route)&&names[s.route]&&
         Number.isInteger(s.lamps)&&s.lamps>=0&&s.lamps<=8&&typeof s.gold==='boolean'&&(!kept||s.score>kept.score||s.gold&&!kept.gold))kept=s
   }catch{}
   return kept
 }
 function begin(next){
    const from=courseSlot();
    first=state==='won'&&from!==5&&next===5?{from,score,lamps:counter}:null;
    here=null;recorded=false
 }
 function arrive(ok){
    if(!first||!railRun||!ok)return;
    const last=read();
    here={score:first.score+score,route:first.from,lamps:first.lamps+counter};
    const gold=here.lamps===8||!!last?.gold;
    recorded=!last||here.score>last.score;
    kept={...(recorded?here:last),gold};
    try{visitorRecords.setItem(key,JSON.stringify(kept))}catch{}
 }
 function caption(){
    if(!here)return '';
    return (here.lamps===8?'金の通し切符':recorded?'通し新記録':'通し得点')+'　'+here.score.toLocaleString('ja-JP')+' 点　／　'+here.lamps+' 灯'
 }
 function render(){
    const item=$('through'),r=read();
    item.hidden=false;item.classList.toggle('goldSeal',!!r?.gold);
    $('transferName').textContent=r?.gold?'金の通し切符':'通し切符';
    $('transferBest').textContent=r?names[r.route]+' → 特急　'+r.score.toLocaleString('ja-JP')+' 点':'川から特急へ乗り継ぐ';
    $('transferTip').textContent=r?.gold?'小浦から夕凪まで、8灯すべて点火。':'川と特急で合計8灯をともすと金の切符に。';
    if(state==='won'&&!railRun&&!journey.active)$('transferTip').textContent='このまま特急で夕凪駅へ。信号 '+counter+' / 4 で乗り継ぎ。';
    $('transferAgain').hidden=!r||state==='paused';
    if(r)$('transferAgain').textContent=names[r.route]+'から再挑戦'
 }
 $('transferAgain').onclick=()=>{
   const r=read();
   if(!r||state==='go'||state==='paused')return;
   $('ticketBook').close();selectRoute(r.route)
 };
 return {begin,arrive,caption,render,get first(){return first},get current(){return here},get gold(){return first?.lamps===4&&counter===4}}
})();

// A paper pass for each route. Stamps are earned only on reaching the
// terminus. No identity, dates or data from the public board go into it.
const punchBook=(()=>{
 const routes=['通常','案内つき','荒潮','夜行','巨鰐','特急'],ranks=['—','C','B','A','S'];
 const chains=[8,5,10,8,5,7],personal=['応急修理なしで到着','汽笛を2回鳴らす','耐久を5以上残す','電気クラゲを5体倒す','道中の突進を2回撃ち止める','両翼を壊してから仕留める'];
 const headings=['無事帰港','汽笛二声','荒波越え','夜光採集','黒鉄迎撃','両翼撃破'];
 const drawer=$('ticketBook'),switches=Array.from($('tripOptions').children);
 const collection=routes.map(()=>({seal:0,rank:0}));
 const prefix='tide17-ticket-1-';
 const count=n=>(n&1)+((n>>1)&1)+((n>>2)&1)+((n>>3)&1);
 let slot=1,earned=0,gained=0,personalBest=false,canSave=true;
 function read(i){
   const c=collection[i];
   try{
      const entry=JSON.parse(visitorRecords.getItem(prefix+i)||'null');
      if(Number.isInteger(entry?.seal)&&entry.seal>=0&&entry.seal<=15)c.seal|=entry.seal;
      if(Number.isInteger(entry?.rank)&&entry.rank>=0&&entry.rank<5)c.rank=max(c.rank,entry.rank)
   }catch{canSave=false}
   return c
 }
 function clean(){
   $('stamp').hidden=true;gained=earned=0;personalBest=false
 }
 const emblem=[
  '<path d="M8 31h28m-26 0 4-12h16l4 12M14 19l8-8 8 8M18 31v-7h8v7M12 16l10-9 10 9"/>',
  '<path d="M16 35h12m-6 0V24"/><rect x="15" y="7" width="14" height="20" rx="7"/><circle cx="22" cy="13.5" r="2.7"/><circle cx="22" cy="21" r="2.7"/>',
  '<path d="M12 22h20m-6-6 6 6-6 6M17 14l-6 8 6 8M9 11h26M9 33h26"/>',
  '<path d="M22 10v25m-7-18h14M10 24c2 7 6 9 12 11 6-2 10-4 12-11M8 29l2-5 5 3m14 0 5-3 2 5"/><circle cx="22" cy="10" r="3.5"/>'
 ];
 function arrive(ok,previous){
   const i=slot=courseSlot();personalBest=previous>0&&score>previous;
   if(!ok)return;
   const special=[!revivals,whistle.count>=2,hp>=5,medusa.kills>=5,blackwater.blocks>=2,pursuit.wings===2][i];
   earned=1+(counter===4?2:0)+(whistle.peak>=chains[i]?4:0)+(special?8:0);
   const c=read(i);gained=earned&~c.seal;
   c.seal|=earned;c.rank=max(c.rank,count(earned));
   try{visitorRecords.setItem(prefix+i,JSON.stringify(c))}catch{canSave=false}
   $('stamp').firstElementChild.textContent=i===5?'乗 車 印':'乗 船 印';
   $('seal').textContent=ranks[count(earned)];
   $('stamp').dataset.great=String(earned===15);
   $('stamp').setAttribute('aria-label',(i===5?'乗車評価 ':'航行評価 ')+ranks[count(earned)]);
 }
 function goals(i){
    return [['終点到着',i===5?'夕凪駅に着く':'雨代駅に着く'],i===5?['全灯点火','赤い信号弾を4発撃つ']:['全線復旧','赤信号を4基撃つ'],['連続撃破',chains[i]+'連を達成する'],[headings[i],personal[i]]]
 }
 function message(){
    const i=courseSlot();
    const transfer=throughLine.caption();
    if(transfer)return '<b class="transferInk">'+transfer+'</b><br>記念切符で通し記録を確認　／　順位は各区間ごと';
    const prizes=gained?'記念切符に新しい印 '+count(gained)+' 個':'最大 '+whistle.peak+' 連　／　汽笛 '+whistle.count+' 回';
    if(earned===15)return prizes+'　／　全条件達成！';
    let challenge=goals(i).find((x,n)=>!(earned&(1<<n)));
    return prizes+'<br>次の目標　'+challenge[1]
 }
 function choose(i){
   slot=i;
   const score=collection.reduce((n,_,j)=>n+count(read(j).seal),0);
   const c=collection[i];
   for(const btn of switches)btn.setAttribute('aria-pressed',String(+btn.dataset.slot===i));
   const set=(id,v)=>{$(id).textContent=v};
   set('punchTotal','収集　'+score+' / 24');
   set('ticketKind',i===5?'落日特急　乗車券':routes[i]+'　乗船券');
   set('depName',i===5?'雨 代':'小 浦');set('destName',i===5?'夕 凪':'雨 代');
   set('travel',i===5?'特急に乗る':'この航路で出航');throughLine.render();journey.render();
   set('gradeTop',ranks[c.rank]);set('folio','№ 17−0'+(i+1));
   $('gradeTop').classList.toggle('unissued',!c.rank);
   $('voucher').dataset.ink=String(i);
   $('sealList').innerHTML=goals(i).map(([name,info],n)=>{
      const marked=!!(c.seal&(1<<n));
      const added=state==='won'&&courseSlot()===i&&!!(gained&(1<<n));
      return '<div class="stampSlot'+(marked?' stamped':'')+'"><svg viewBox="0 0 44 44" aria-hidden="true"><circle stroke-width="2" cx="22" cy="22" r="20"/><circle stroke-width=".8" cx="22" cy="22" r="17"/>'+emblem[n]+'</svg><span><b>'+name+(added?'<em>新</em>':'')+'</b><small>'+info+'</small><i>'+(marked?'獲得済み':'未獲得')+'</i></span></div>'
   }).join('');
   if(!window.tidePort.persistent)set('terms','切符と成績はこのページだけに残ります。閉じると消えます。');
   else if(!canSave)set('terms','このブラウザでは切符を保存できません。このページを開いている間だけ集められます。');
   set('nextTrip',['応急修理 1 回','練習あり・再開自由','応急修理なし','電気クラゲ出現・修理 1 回','巨鰐と対決・修理 1 回','落日特急・修理 1 回'][i]);
   $('travel').hidden=state==='paused';
   if(state==='paused')set('nextTrip','一時停止中はコースを変更できません。');
 }
 function open(){
   if(state==='go'||isLocked())return;
   choose(state==='intro'?slot:courseSlot());
   drawer.showModal();drawer.scrollTop=0
 }
 function engrave(){
   // Two cut-paper ridges, cable poles, sleepers, a train and its
   // reflected window lights. The ticket stays sharp at kiosk scale.
   const roll=localRandom(172960),paths=[];
   for(let n=0;n<2;n++){
     let stroke='M-4 98';
     for(let x=-4;x<=496;x+=3){
       const y=37+n*16+(9*cos(x*.032)+10*sin(x*.054-n*2.77)+4*cos(x*.113+n)+3*roll());
       stroke+='L'+x+' '+y.toFixed(1)
     }
     paths.push('<path opacity="'+(.153+.164*n)+'" d="'+stroke+'V98Z"/>')
   }
   let struts='',arches='',coach='';
   for(let x=-15;x<515;x+=32){
     struts+='M'+x+' 97v-30l32 30V67l-32 30';
     arches+='M'+x+' 70v-4'
   }
   for(const x of [157,214,271]){
     coach+='<path d="M'+x+' 63v-15h51v15z m-2-16 4-4h47l4 4z"/>';
     for(let k=0;k<7;k++)coach+='<rect x="'+(x+k*7+3)+'" y="50" width="4" height="7" rx=".7" fill="var(--paper)"/>'
   }
   const art='<svg viewBox="0 0 490 99" preserveAspectRatio="xMidYMax meet" fill="currentColor" aria-hidden="true">'+
    '<circle cx="383" cy="27" r="21" opacity=".53"/>'+paths.join('')+
    '<g stroke="currentColor" fill="none"><path stroke-width="1.2" d="'+struts+'"/><path stroke-width="2" d="'+arches+'"/><path stroke-width="3" d="M-4 67h501M-4 97h501"/></g>'+
    coach+'<path d="M325 61V39h20v7h12v-5h5v5h12l2-12h-2v-4h13v4h-2l2 12h4l2 12 6 5h-73zm-3-23 4-4h19l4 4z"/>'+
    '<path fill="var(--paper)" d="M329 42h10v9h-10z"/><g opacity=".55"><path d="M382 29Q360 17 336 23Q303 33 266 20Q295 24 314 17Q360 2 382 29"/><circle cx="341" cy="9" r="5"/><circle cx="329" cy="7" r="2"/></g>'+
    '<path stroke="currentColor" stroke-width="2.3" fill="none" d="M37 67V8m-10 8h20m-17-5v6m13-6v6m64 51V12M99 22h17m-15-6v7m11-7v7M441 67V20m-11 7h21"/> <path stroke="currentColor" stroke-width="1" fill="none" d="M-20 28Q10 42 30 14Q74 52 101 20Q198 53 257 19"/> </svg>';
   $('etching').innerHTML=art
 }
 engrave();
 switches.forEach(b=>b.onclick=()=>choose(+b.dataset.slot));
 $('tickets').onclick=open;
 $('travel').onclick=()=>{if(state==='paused'||state==='go')return;drawer.close();selectRoute(slot)};
 return {clean,arrive,message,suggest(i){slot=i},get best(){return personalBest}}
})();
