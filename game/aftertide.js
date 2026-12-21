// The four legs share one title and rendering context. The rescue service
// keeps its own score slots so existing journeys and tickets remain valid.
const aftertide=(()=>{
 const query=new URLSearchParams(location.search);
 const initial=Number(query.get('story'));
 const originalTitle=D.title,sheet=$('waSheet'),body=$('waBody'),actions=$('waActions');
 const controls=$('waControls'),rt=mailRoute.charts;
 const helmKeys=controls.querySelectorAll('[data-helm]');
 let id=rt[initial]?initial:6,rig,coast,fight,showing=false,sceneName='title',heroAge=0;
 let tape=[],runTicket=null;
 // Record decisions, not camera frames. Sending a tape never sends a display
 // name or serialized world. Roll back to the same prefix when retrying.
 function event(code,actor=-1,seq=0){
   tape.push(Math.round((beforeRide+elapsed)*1000)*100000+code,
             Math.round(t*1000)*100000+(actor+1)*100+seq)
 }
 let serial=0,wake=0,elapsed=0,slowTo=0,shotAt=-1,whistlePower=100,helm=null,bank=0,committed=null;
 let info=null,notice='',noteTo=-1,noteColor='#ffdd95',lastBonus=-3,gameOver=false;
 let beforeRide=0,damageAt=-2,well=0,missileUntil=0,checkpoint=null;
 let activeCourse=2,lastPressed=-1,travel=null,resultState=null,invulnerable=0;
 const fmt=n=>Math.round(n).toLocaleString('ja-JP');
 const say=(node,s)=>{if(node.textContent!==s)node.textContent=s};
 const chapter=()=>rt[id];
 const prefs='senari/yocho/22';
 const store=()=>{
   try{
     const data=JSON.parse(visitorRecords.getItem(prefs)||'{}');
     return data&&typeof data==='object'&&!Array.isArray(data)?data:{}
   }catch{return {}}
 };
 const book=store();
 function save(){
   try{visitorRecords.setItem(prefs,JSON.stringify(book))}catch{}
 }
 let surge=book.level===2,guide=book.level===1||book.level==null&&!!book.guide,radio=null,voiceLast=-1,transition=-20,transitionLabel='',towLossAt=-10;
 const slot=n=>surge?'surge'+n:guide?'assist'+n:n;
 const top=n=>Number(book[slot(n)]?.hi)||0;
 const limit=()=>chapter().hp+(guide?5:surge?-3:0);
 const lamps=()=>id===6?9:3;
 const mode=()=>surge?'荒潮':guide?'支援つき':'激戦';
 const publicId=(n=id)=>100+n+(surge?20:guide?10:0);
 let pass=null,guestFirst=0;
 let joining=false;
 function switchLevel(){
   surge=book.level===2;guide=book.level===1||book.level==null&&!!book.guide
 }
 const recordPath=()=>joining?'joinedSave':surge?'surgeSave':guide?'assistSave':'mainSave';
 const saved=()=>{
   const q=book[recordPath()];
   return q&&q.id===6&&(!joining||q.runTicket?.receipt===pass?.receipt)&&signalBook.chapters.some(a=>a[0]===q.time)&&Number.isFinite(q.score)&&q.info?q:null
 };
 const resumeLabel=()=>signalBook.chapters.find(a=>a[0]===saved()?.time)?.[1]||'夕凪駅';
 function logLine(shelf,j,words){
   const p=add('p','',shelf,'waLog');
   add('strong',signalBook.story[j][2],p);add('span',words,p)
 }
 function journal(label){
   const shelf=add('div');shelf.id='waShelf';shelf.tabIndex=0;
   shelf.setAttribute('role','region');shelf.setAttribute('aria-label',label);
   return shelf
 }
 function radioLog(){
    openPanel('radio',chapter().name+'　／　交信記録','無線手帳');
    const shelf=journal('最新の交信から表示');
    for(let j=signalBook.story.length-1;j>=0;j--){
       const words=info?.heard?.[j];
       if(words)logLine(shelf,j,words)
    }
    if(!shelf.children.length)add('p','まだ交信はありません。',shelf,'waText');
    button('一時停止へ',pauseMenu,true);button('再開',pause)
 }
 // The archive is the actual radio transcript of the latest completion
 // for this difficulty, including only the version of each line we heard.
 function archive(){
    const log=book[slot(6)]?.log;
    if(!Array.isArray(log)||!log.some(Boolean))return ledger();
    openPanel('archive',mode()+'　／　前回の完走時','水没線の交信記録');
    const chapters=[0,119.02,263.47,398.31,505],labels=['一　終点のその先','二　屋根の上の海','三　鉄の鯨','終　十七人目'];
    const tabs=add('nav','',body,'waChapters');
    tabs.setAttribute('aria-label','章を選ぶ');
    const shelf=journal('交信を時系列で表示');
    function page(section){
       shelf.replaceChildren();
       for(let i=0;i<signalBook.story.length;i++){
          const time=signalBook.story[i][0];
          if(time>=chapters[section]&&time<chapters[section+1]&&log[i])logLine(shelf,i,log[i])
       }
       for(const [index,el] of Array.from(tabs.children).entries())el.setAttribute('aria-pressed',String(index===section));
       shelf.scrollTop=0
    }
    for(const [i,name] of labels.entries()){
       const el=add('button',name,tabs);
       el.disabled=!signalBook.story.some(([at],k)=>log[k]&&at>=chapters[i]&&at<chapters[i+1]);
       el.onclick=()=>page(i)
    }
    page(Array.from(tabs.children).findIndex(b=>!b.disabled));
    button('乗務記録へ',ledger,true)
 }
 // The train, the river and the rescue legs use the same desk, renderer,
 // physical controls and audio context. Construct the rescue set only once.
 let panelOnly=false,returnFocus='',pendingTrip=false;
 function single(){
   joining=false;pass=null;guestFirst=0;switchLevel()
 }
 function setSheet(enabled){
   sheet.hidden=!enabled;D.body.classList.toggle('sheetOpen',enabled);
   $('toolbar').inert=enabled;$('cover').inert=enabled
 }
 function updateMap(){
   const ticket=window.logbook.connection(),file=saved();
   const linkedSave=ticket&&book.joinedSave?.runTicket?.receipt===ticket.receipt?book.joinedSave:null;
   const label=q=>signalBook.chapters.find(a=>a[0]===q?.time)?.[1]||'夕凪駅';
   $('waJoin').hidden=!ticket;
   if(ticket){
      say($('waJoin').querySelector('b'),linkedSave?'続きから':'乗り継ぐ');
      say($('waOrigin'),label(linkedSave)+'　／　'+fmt(ticket.points)+' 点を引き継ぎ完全踏破へ')
   }
   $('waResume').hidden=!file;
   if(file)say($('waResumeName'),label(file)+'　／　'+mode()+'　'+fmt(file.score)+' 点');
   say($('waLevel'),'救難列車の難度　'+mode());
   $('waLevel').dataset.level=surge?'surge':guide?'aid':'standard';
   say($('waTip'),(guide?'支援つきは耐久が5増え、照準が広がります。':surge?'荒潮では耐久が3減り、敵の動きが速くなります。':'激戦は救難列車の標準難度です。')+' 完全踏破に乗り継ぐときは激戦に固定されます。');
   for(const el of D.querySelectorAll('#chartStops [data-leg]')){
     const n=+el.dataset.leg,caption=el.querySelector('span');
     if(!caption.dataset.text)caption.dataset.text=caption.textContent;
     caption.textContent=top(n)?caption.dataset.text+'　最高 '+fmt(top(n))+' 点':caption.dataset.text;
     const active=+el.dataset.leg===initial&&query.get('trip')==='rail'&&new URLSearchParams(location.search).has('story');
     if(active)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current')
   }
 }
 function changeLevel(){
   const level=guide?2:surge?0:1;
   book.level=level;book.guide=level===1;switchLevel();save();updateMap()
 }
 function openExtra(view,button){
   if(state!=='intro'||!window.loaded||showing)return;
   $('manual').close();returnFocus=button;panelOnly=true;showing=true;id=6;
   if(view==='help')help();else ledger()
 }
 function boot(){
   window.tidePort.refreshRoute=updateMap;
   for(const el of D.querySelectorAll('#chartStops [data-leg]')){
     el.onclick=()=>{if(state!=='intro'||el.disabled)return;$('manual').close();depart(+el.dataset.leg)}
   }
   for(const el of D.querySelectorAll('[data-helm]')){
     el.addEventListener('pointerdown',e=>{e.preventDefault();turn(+el.dataset.helm)});
     el.onclick=e=>{if(!e.detail)turn(+el.dataset.helm);el.blur()}
   }
   $('waJoin').onclick=()=>{$('manual').close();depart(6,true,true)};
   $('waResume').onclick=()=>{$('manual').close();depart(6,false,true)};
   $('waLevel').onclick=changeLevel;
   $('waHorn').onclick=e=>{slow();e.currentTarget.blur()};
   $('waLedger').onclick=()=>openExtra('ledger','waLedger');
   $('waHelp').onclick=()=>openExtra('help','waHelp');
   updateMap();
   if(!rt[initial]||query.get('trip')!=='rail'||query.has('crew')||query.has('watch')||window.logbook.blocked())return;
   const target=query.get('through')==='1'&&initial===6&&window.logbook.connection()?
      $('waJoin'):D.querySelector('#chartStops [data-leg="'+initial+'"]');
   $('pickTrip').click();
   if(target&&$('manual').open){target.focus({preventScroll:true});target.scrollIntoView({block:'nearest'})}
 }
 function select(n){
   if(!rt[n])return;
   id=n;gameOver=false;
   const here=new URL(location.href);
   here.searchParams.set('trip','rail');here.searchParams.set('story',n);
   here.searchParams.delete('through');here.searchParams.delete('board');here.searchParams.delete('span');
   history.replaceState(history.state,'',here);
   document.title='潮の終点　／　'+rt[n].name
 }
 let prepared=false;
 async function prepare(progress){
   if(prepared)return;
   const view=expressLine.rescue(true);
   if(!coast){coast=rescueCoast(view);coast.root.visible=false}
   await progress(.74);
   if(!fight){fight=rescueEncounter(view);fight.root.visible=false}
   await progress(.83);
   // Queue hidden models with the real train lights and colour space,
   // restoring the previous render target before yielding to the UI.
   // A ticket is issued only when the player actually takes control.
   async function compile(root){
     if(!ren.compileAsync||graphicsDown)return;
     const prior=ren.getRenderTarget();
     try{
       ren.setRenderTarget(filmPlane||null);
       return ren.compileAsync(root,cam,view.world)
     }finally{ren.setRenderTarget(prior)}
   }
   await compile(coast.root);await progress(.89);
   fight.prepare();await compile(fight.root);await progress(.96);
   prepared=!graphicsDown
 }
 async function depart(n,link=false,resume=false){
   if(!rt[n]||pendingTrip||showing||!window.loaded||graphicsDown||D.hidden||chartRoom.busy||window.logbook.blocked())return;
   if(state!=='intro'&&!(state==='won'&&railRun))return;
   pendingTrip=true;
   try{
     const ticket=link&&window.logbook.connection();
     if(link&&!ticket){updateMap();if(state==='intro')$('pickTrip').click();return}
     const ready=await chartRoom.rescue(rt[n].name);
     if(!ready)return;
     pass=ticket||null;joining=!!ticket&&n===6;
     if(joining)surge=guide=false;else switchLevel();
     const res=resume?saved():null;
     // Guest journeys never enter the public board. Still show their four-leg total.
     guestFirst=!window.logbook.canPublish&&n===6?(journey.active?journey.points:res?.guestFirst||0):0;
     journey.clear();harbour.reset();clearWreck();mooring.hide();releaseFire();
     window.logbook.mode('go');$('crewOpen').hidden=true;
     $('cover').hidden=true;$('hud').hidden=true;
     $('cover').classList.remove('results');$('motorTip').hidden=true;
     rapidsRun=guided=undertow=nightRun=false;railRun=true;
     showing=true;panelOnly=false;D.body.classList.add('follow');
     rig=expressLine.rescue();
     coast.root.visible=fight.root.visible=true;
     select(n);checkpoint=res;
     start(!!res)
   }catch(error){
     if(rig)leaveTrain();
     if(window.loaded){window.loaded=false;window.loadTrouble(error)}
   }finally{pendingTrip=false}
 }
 function leaveTrain(){
   if(fight){fight.clear();fight.root.visible=false}
   if(coast)coast.root.visible=false;
   if(rig){
     carriage.frame.visible=rig.van.frame.visible=true;
     rig.sunKey.color.setHex(0xffdaa2);rig.skyFill.groundColor.setHex(0xc9996e);rig.beam.color.setHex(0xffd2ab)
   }
   expressLine.leave();showing=false;controls.hidden=true;setSheet(false);
   D.body.classList.remove('follow','ingame','running');
   $('pause').hidden=true;$('motor').hidden=false;single()
 }
 function home(){
   if(panelOnly){
     panelOnly=showing=false;setSheet(false);sceneName='title';
     $('pickTrip').click();$(returnFocus||'waLedger')?.focus();return
   }
   serial++;handset.stop();releaseFire();stopSound();clearImpacts();carriage.reset();cox.reset();
   leaveTrain();sceneName='title';gameOver=false;readyShot=false;checkpoint=null;
   ctx.clearRect(0,0,viewportW,viewportH);
   const here=new URL(location.href);
   for(const k of ['trip','story','through','board','span'])here.searchParams.delete(k);
   history.replaceState(history.state,'',here);document.title=originalTitle;
   landing();updateMap();
   if(handset.aiming)$('lesson').focus({preventScroll:true});else D.activeElement?.blur?.()
 }
 function preview(){}
 function add(tag,text='',parent=body,cls=''){
   const el=D.createElement(tag);if(cls)el.className=cls;el.textContent=text;parent.append(el);return el
 }
 function row(k,v){
   const r=add('div','',body,'waItem');add('span',k,r);add('strong',v,r);return r
 }
 function openPanel(kind,mark,header){
   sceneName=kind;setSheet(true);
   say($('waStamp'),mark);say($('waHead'),header);body.replaceChildren();actions.replaceChildren();
   sheet.scrollTop=0
 }
 function button(text,fn,primary=false){
   const el=add('button',text,actions,primary?'primary':'');el.type='button';
   el.onclick=()=>{el.blur();fn()};
   if(primary)el.focus({preventScroll:true});return el
 }
 function help(){
   openPanel('help','救難列車　／　乗務案内','長押しで連射');
   add('p','物語は夕凪駅の続きから始まります。中継地点で自動保存。難度は激戦、支援つき、荒潮。記録はそれぞれ別です。');
   add('p','青い補給箱を撃つと、5秒間は追尾ミサイルも撃ち放題。敵に自動で狙いをつけ、撃破すると次の敵を追います。追尾中に汽笛を鳴らせば、最大6発を一斉発射。');
   add('p','紫色の敵は救命艇を狙います。糸が光る前に倒しましょう。赤い十字は耐久回復。琥珀色の救難灯は2発で復旧します。矢印が出たらその方向へ回避。金色の弱点と、飛んでくる赤い弾を狙ってください。電気の網はどちらか片方を。汽笛を鳴らすと時間が遅くなり、飛んでくる弾もはじけます。');
   add('p','終盤、電鍵の合図に汽笛で応答すると、赤い鉤に捕まったときに同じボタンで一度だけ援護を頼めます。応答も援護も、汽笛の残量を使いません。');
   add('p','タッチは押したまま移動。PCはマウスか I・J・K・L ＋ Space、回避は A・D、汽笛は Q。パッドは右スティック／ジャイロと ZR、回避は左右、X で汽笛。手帳は右スティックでスクロール。',body,'waText');
   button('コース選択に戻る',home,true)
 }
 function souvenir(entry,host){
    const slip=add('canvas','',host,'waStub');
    slip.setAttribute('role','img');slip.setAttribute('aria-label','汐待発、夕凪行き。十七人目の帰りの切符。');
    const letter=add('p','',host,'waLetter');
    const press=button('',()=>{
       if(entry.cut){
          const link=D.createElement('a');link.download='潮の終点-汐待駅-第十七号.png';
          link.href=slip.toDataURL('image/png');link.click();return
       }
       entry.cut=true;save();draw();
       if(ac){
          trigger('snapB',.429,.02,1.269,0,11930,.219,.114);
          trigger('hookClack',.308,.091,1.377,.122,11343,.331,.219);
          trigger('bell',.227,.133,.984,.412,8310,1.746,.589)
       }
       handset.buzz('rail')
    },!entry.cut);
    function draw(){
       press.textContent=entry.cut?'切符を保存':'最後の一枚に鋏を入れる';
       inkTicket(slip,entry);
       letter.hidden=!entry.cut;
       if(entry.cut)letter.textContent=entry.lights===9?'「うちの表札、どこに掛けよう」「決まってるよ。ふたりで帰る家に。」':'「行き先は？」「きみのいる駅まで。」';
    }
    draw()
 }
 function shareTrip(n){
   return {work:'yocho',id:n,label:rt[n].name,level:mode(),name:window.logbook.alias(),art:'departure'}
 }
 function postButton(where,caption,pages){
   const el=add('button',caption,where,'waPostBtn');el.type='button';el.setAttribute('aria-haspopup','dialog');
   el.onclick=()=>window.tideShare.open(pages(),el);
   return el
 }
 function ledger(){
   openPanel('ledger',mode()+'　／　自己記録','乗務記録');
   for(const [n,c] of Object.entries(rt).reverse()){
     const line=row(c.name,(book[slot(n)]?.clear?'完走　':'')+(top(n)?fmt(top(n))+' 点':'未乗車'));
     if(top(n))postButton(line,'Xでシェア',()=>[{...shareTrip(+n),kind:'best',points:top(n)}]).setAttribute('aria-label',c.name+'の自己ベストをXでシェア')
   }
   if(saved())row('物語　／　中継地点',resumeLabel());
   const ticket=book[slot(6)]?.ticket;
   if(ticket)souvenir(ticket,body);
   if(book[slot(6)]?.log?.some(Boolean))button('交信記録',archive);
   add('p',window.tidePort.persistent?'自己ベストと中継地点はこのブラウザーに保存します。公開順位は「ランキング」で確認できます。':'ゲストまたは保存できない環境です。記録はこのページを閉じると消えます。',body,'waText');
   button('ランキング',()=>window.logbook.open(publicId()));
   button('戻る',home,!ticket||ticket.cut)
 }
 function stopSound(){
   if(ac){stopReport();engine.gain.setTargetAtTime(.001,ac.currentTime,.055);for(const o of hoverers)o.level.setTargetAtTime(0,ac.currentTime,.063)}
 }
 function start(fromCheck=false){
   if(!window.loaded||graphicsDown||D.hidden)return;
   const res=fromCheck&&checkpoint?.id===id?checkpoint:null;
   releaseFire();handset.stop();soundOn();radioCaptions.reset();
   if(ac&&ac.state==='suspended')ac.resume();
   state='go';sceneName='ride';setSheet(false);controls.hidden=false;
   $('hud').hidden=true;$('pause').hidden=false;$('motor').hidden=true;$('motorTip').hidden=true;
   D.body.classList.add('running','ingame');D.activeElement?.blur?.();
   portable.start(true);
   activeCourse=id;serial++;frames=acc=0;slowTo=0;helm=null;bank=0;
   beforeRide=res?.journeyTime||0;elapsed=0;shotAt=-1;whistlePower=100;invulnerable=1.05;missileUntil=0;
   triggerIdle=true;gameOver=false;lastBonus=damageAt=-9;noteTo=-1;notice='';
   voiceLast=-1;radio=null;transition=-20;towLossAt=-10;committed=null;resultState=null;
   t=res?.time||0;d=0;hp=res?max(res.hp,Math.ceil(limit()*.76)):limit();
   score=res?.score||0;counter=res?.counter||0;combo=shake=flare=ringHit=hurt=pierced=ricochet=finishAt=0;
   lastShot=-10;fireAt=0;elapsedHit=-10;
   aim.x=aim.y=.5;readyShot=false;held=false;
   if(!res)checkpoint=null;
   clearImpacts();cox.reset();whistle.reset();carriage.reset();pursuit.reset();
   travel=mailRoute.track(id,t);
   info={kills:0,shots:0,landed:0,missiles:0,locks:0,reacquired:0,salvos:0,salvoShots:0,hitRockets:0,bosses:0,breaks:0,intercepts:0,barrages:0,cancels:0,weakHits:0,clasps:0,tow:5,furies:0,anchors:0,returns:0,whistles:0,answered:false,coverShots:0,heard:[],evades:0,damage:0,packs:0,relays:counter,best:0,revived:!!res};
   if(res){Object.assign(info,res.info,{revived:true});info.heard=[...(res.info.heard||[])];info.tow=max(info.tow,3)}
   tape=res&&Array.isArray(res.tape)?res.tape.slice():[];
   if(res)event(20010);
   runTicket=res?res.runTicket:window.logbook.depart(publicId(),joining);
   rig.resetMix();fight.begin(id,t);last=performance.now();nextDraw=previousDraw=0;
   notify(res?'中継地点から再出発':id===6?'夕凪駅　／　最終列車 到着直後':id<4?'長押しで連射　／　青い補給箱を撃て':id===4?'60秒間、生き残れ！':id===7?'一戦目　／　耐久を残して三体を倒せ！':'光るハサミを狙え',3.62);cue('go');
   update(0)
 }
 function storeAt(u){
   checkpoint={id,time:u,score,hp,counter,guestFirst,tape:tape.slice(),runTicket,journeyTime:beforeRide+elapsed,info:{...info,heard:[...info.heard]}};
   // Starting a second trip must not erase a later resume point before
   // we catch up. In-ride retries always use the current trip instead.
   if(id===6&&(!saved()||saved().time<=u)){book[recordPath()]=checkpoint;save()}
   notify('中継地点　／　ここから再挑戦できます',2.24,'#adf1dd')
 }
 function pause(){
   if(!showing||panelOnly)return;
   if(state==='paused'){
      if(graphicsDown||D.hidden)return;
      state='go';sceneName='ride';setSheet(false);controls.hidden=false;last=performance.now();nextDraw=0;
      if(ac)ac.resume();return
   }
   if(state!=='go'||gameOver)return;
   state='paused';releaseFire();handset.stop();if(ac)ac.suspend();controls.hidden=true;
   pauseMenu()
 }
 function pauseMenu(){
   openPanel('rest',chapter().name+'　／　'+travel.name,'一時停止');
   const first=joining?pass.points:guestFirst;
   if(first){
      row('全4区間 合計',fmt(first+score)+' 点');
      row('夕凪まで ＋ 余潮',fmt(first)+' ＋ '+fmt(score)+' 点')
   }else row('得点',fmt(score)+' 点');
   row('耐久',hp+' / '+limit());
   add('p','青い補給箱で追尾ミサイルが5秒間撃ち放題。追尾中に汽笛で一斉射。赤い十字で回復し、矢印が出たら左右に回避。',body,'waText');
   button('再開',pause,true);
   if(id===6){button('無線手帳',radioLog);if(checkpoint)button('中継地点から',()=>start(true))}
   button('最初から',()=>start());button('タイトルに戻る',home)
 }
 function finish(ok,why){
   if(gameOver)return;gameOver=true;controls.hidden=true;releaseFire();handset.stop();
   if(ok){score+=hp*120+counter*300;cue('clear');handset.buzz('rail')}
   else{cue('slam');handset.buzz('lost')}
   state=ok?'won':'lost';$('pause').hidden=true;D.body.classList.remove('running');
   stopSound();portable.finish(ok);
   const maxed=top(id)<score;
   const ticket=id===6&&ok?{mode:mode(),score,lights:counter,clean:!info.damage&&!info.revived&&info.tow===5,cut:false}:book[slot(id)]?.ticket;
   const previous=book[slot(id)];
   const log=id===6&&ok?[...info.heard]:previous?.log;
   book[slot(id)]={hi:max(score,top(id)),clear:!!(ok||previous?.clear),ticket,log};
   if(ok&&id===6){book[recordPath()]=null;checkpoint=null}
   const linked=joining;
   save();
   resultState={ok,score,hp,t,id,why,info:{...info}};
   openPanel('end',chapter().name+'　／　'+(maxed?'自己ベスト更新':'乗務記録'),ok?id===6?'十七人、全員帰還':id===2?'霧笛が応えた':id===3?'水門の朝':id===4?'群れを突破':id===7?'三体の主を撃破！':'主を撃退！':why||'列車大破');
   add('div',fmt(score)+' 点',body,'waSum');
   if(ok&&id===6&&guestFirst)row('全4区間 合計',fmt(guestFirst+score)+' 点');
   add('p',ok?id===6?(counter===9?'九つの救難灯が、海の上に帰り道を描く。':'明け方。汐待から、最後の一枚の切符が戻る。')+'\n「お父さん、改札はこっち。」':id===2?'灯台から無線が入る。\n「零号線、開通。次の列車はあなたです」':id===3?'水門の向こう、朝の漁船が汽笛を返す。\n「夕凪発、最終救難列車。全員、帰還しました」':'次は連鎖を切らさず、自己記録に挑もう。':fight.advice(),body,'waText');
   row('撃退 '+info.kills+' 体　／　最大 '+info.best+' 連鎖','回避 '+info.evades+' 回');
   row('追尾 '+info.missiles+' 発　／　斉射 '+info.salvos+' 回','耐久 '+hp+' / '+limit());
   if(id<4||id===6)row('救難灯',counter+' / '+lamps());
   if(id===6||id===7)row(mode()+'　／　主を撃退 '+info.bosses+' 体','迎撃 '+info.intercepts+' 発');
   if(id===6&&info.answered)row('電鍵　・・－　／　応答',info.coverShots?'駅長の援護 '+info.coverShots+' 発':'交信成功');
   if(ok&&id===6)souvenir(ticket,body);
   if(ok&&id===2)button('零号隧道へ',()=>{select(3);start()},true);
   if(!ok&&checkpoint)button('中継地点から',()=>start(true),true);
   button(ok?'もう一度':'最初から',()=>start(),!(ok&&(id===2||id===6))&&!(!ok&&checkpoint));
   button('タイトルに戻る',home);
   const run={...shareTrip(id),kind:'play',tab:'今回の得点',points:score,win:ok,extra:'撃退 '+info.kills+'体 ／ 最大 '+info.best+'連鎖'};
   const posts=[run];
   if(top(id)>score)posts.push({...shareTrip(id),kind:'best',tab:'自己ベスト',points:top(id)});
   const details=add('div','',body,'waSaved');details.setAttribute('role','status');
   const published=publicId();
   const play={course:published,points:score,hp,won:ok,position:Math.round(t*1000),
     duration:Math.round((elapsed+beforeRide)*1000),events:tape};
   const rank=button('順位を見る',()=>window.logbook.open(published));
   postButton(actions,'Xでシェア',()=>posts);
   const seq=serial;
   const result=runTicket;
   function render(saved){
     if(seq!==serial||!details.isConnected)return;
     const mine=saved.rows.find(r=>r.mine);
     details.textContent=(saved.name||'名無し')+'　'+(mine?((mine.points===play.points?'歴代 ':'自己ベスト ')+fmt(mine.place)+'位　・　'):'')+'登録済み';
     const base={...run,name:saved.name},options=window.tideShare.round(base,play,mine);
     posts.splice(0,posts.length,...options);
     rank.textContent='順位を見る';
     rank.onclick=()=>window.logbook.open(published);
     if(!saved.name){
       const name=add('button','名前を登録',details,'waInline');
       name.onclick=()=>window.logbook.open(published,true)
     }
     if(saved.crossing){
       const through=saved.crossing;
       const line=add('div','全4区間 完全踏破　'+fmt(through.first)+' ＋ '+fmt(through.second)+' ＝ '+fmt(through.points)+' 点',details,'waComplete');
       const entry=add('button','完全踏破の順位',line,'waInline');
       entry.onclick=()=>window.logbook.open(1002);
       posts.push({work:'series',id:1002,kind:'play',tab:'完全踏破',label:'第1〜2作 完全踏破',art:'departure',points:through.points,win:true})
     }
   }
   async function send(){
     rank.disabled=false;
     if(!window.logbook.canPublish){details.textContent='このページだけの記録です';return}
     details.textContent=linked?'完全踏破の乗車記録を確認中…':'ランキングに記録中…';
     try{const saved=await window.logbook.publish(result,play);render(saved)}
     catch(e){
       if(seq!==serial||!details.isConnected)return;
       details.textContent=window.logbook.message(e);
       if(!['departure','score','course','size'].includes(e.message)){
         const retry=add('button','再送する',details,'waInline');
         retry.onclick=()=>{retry.disabled=true;send()}
       }
     }
   }
   if(ok&&linked)single();
   send()
 }
 function notify(text,seconds=1.7,color='#ffdc96'){notice=text;noteTo=t+seconds;noteColor=color}
 function turn(side){
    if(state!=='go'||id===6&&(t<6.31||t>493.8)||!side||(helm&&elapsed-helm.start<.16))return;
    // Once the direction lamp is lit, even the earliest correct press
    // counts through that strike. A deliberate opposite press supersedes it.
    const caution=fight?.warning;
    committed=caution?.side===side?{side,until:t+caution.remain+.087}:null;
    helm={side,start:elapsed};if(ac)trigger('slide',.33,side*.532,1.356,0,6630,.521,.68);handset.buzz('helm',side);
 }
 function guarded(side){
   return !!side&&(committed?.side===side&&committed.until>=t||bank*side>.57||helm?.side===side&&elapsed-helm.start<.82)
 }
 function dodge(side){
   if(!guarded(side))return false;
   info.evades++;award(190,false);notify('回避成功　＋190',1.05,'#aafae9');return true
 }
 // A one-time reply is separate from the normal slow-motion charge.
 // The answer persists across the last checkpoint. Calling in a salvo
 // requires a second, deliberate press while a grapnel is attached.
 function signal(){
    if(id!==6||!info||state!=='go')return '';
    if(t>=380.4&&t<389.04&&!info.answered)return '応答';
    if(info.answered&&!info.coverShots&&t>404&&fight.targets.some(a=>a.anchor&&a.live&&a.hp>fight.queued(a,null)*3))return '援護';
    return ''
 }
 function answer(kind){
    if(kind==='応答'){
       info.answered=true;
       // Short, short, long. This is the same motif as the telegraph.
       if(ac)for(const delay of [0,.386,.787]){
          trigger('train',.396,.041,1.207,delay,5660,delay>.71?.833:.239,.772,.048)
       }else cue('horn');
       notify('・・－　／　汽笛で応答した',1.842,'#ffdc8f')
    }else{
       const n=fight.volley(true);
       if(!n)return;
       info.coverShots=n;
       if(ac)trigger('bell',.381,.287,1.28,0,12240,1.16,.637);
       notify('原田駅長の援護　／　追尾 '+n+' 発！',1.411,'#96f9ff')
    }
    handset.buzz('whistle')
 }
 function slow(){
    const kind=signal();
    if(kind){answer(kind);return}
    if(state!=='go'||id===6&&(t<6.31||t>493.8)||whistlePower<100||elapsed<slowTo)return;
    slowTo=elapsed+3.65;whistlePower=0;
    const blown=fight.blast();info.whistles++;info.returns+=blown;
    const batch=missileUntil>elapsed?fight.volley():0;
    notify(batch?'汽笛連動　／　追尾 '+batch+' 発を一斉発射！':blown?'汽笛で迎撃　／　スローモーション':'汽笛　／　スローモーション',1.4,'#92fffc');if(ac)trigger('train',.563,.08,.81,0,7860,3.19,.87);else cue('horn');handset.buzz('whistle')
 }
 function award(n,kill=true,actor=-1){
   const base=n;
   if(kill){
     info.kills++;combo=elapsed-lastBonus<2.15?combo+1:1;lastBonus=elapsed;
     info.best=max(info.best,combo);n+=min(16,combo-1)*15
   }
   if(base)event(base,actor,kill?min(combo,17):0);
   score+=Math.round(n);whistlePower=min(100,whistlePower+(kill?2.742:n>=130?1.34:.226));
   return n
 }
 function take(side,loss=1){
   if(invulnerable>elapsed||damageAt>elapsed-.57||gameOver)return false;
   event(20000+loss);damageAt=elapsed;hp=max(0,hp-loss);info.damage+=loss;combo=0;hurt=shake=1;elapsedHit=t;
   strikeHull(side,loss,!hp);handset.buzz('hurt',side,loss);cue('slam',side*.41);
   notify('被弾　耐久 '+hp+' / '+limit(),1.2,'#ffa280');
   return true
 }
 function pickup(type,actor){
    if(type==='crate'){
       info.packs++;missileUntil=elapsed+5;
       notify('追尾ミサイル　5秒間 撃ち放題！',1.7,'#92fff5');
       cue('sweep');handset.buzz('rail');award(175,false,actor)
    }else if(type==='relay'){
       counter++;info.relays=counter;
       award(500,false,actor);notify('救難灯を復旧　'+counter+' / '+lamps()+'　＋500',1.66);
       if(ac)trigger('bell',.47,.1,1.14,.004,9500,.79,.76);
       if(counter%3===0){whistlePower=100;hp=min(limit(),hp+2);notify((counter===lamps()?'全灯復旧':'救難灯３基')+'　耐久 ＋2　汽笛充填',1.78,'#aff5da')}
    }else{
       const change=min(surge?2:3,limit()-hp);hp+=change;award(200,false,actor);
       notify(change?'応急修理　耐久 ＋'+change:'耐久満タン　＋200',1.41,'#abfadc');cue('sweep')
    }
 }
 function towHit(){
    if(towLossAt>t-.625)return;
    towLossAt=t;info.tow=max(0,info.tow-1);
    if(ac)trigger('timber',.562,.66,.741,0,7337,.632,.646);
    handset.buzz('hurt',1,1);
    notify('救命艇が被弾　／　残り '+info.tow,1.34,'#ffab7a')
 }
 function clasp(actor){
    info.clasps++;award(450,false,actor);
    if(ac)trigger('bell',.456,.32*info.clasps-.58,.89+.062*info.clasps,0,12860,1.134,.814);
    notify(info.clasps===3?'通行許可　／　汐待駅へ':'水門の留め金　'+info.clasps+' / 3',1.21);
    if(info.clasps===3){info.clearedAt=t;if(ac)trigger('bridgeB',.416,.06,.685,.012,6130,2.167,1.32);handset.buzz('rail')}
 }
 function voice(){
    if(id!==6)return;
    radio=signalBook.voice(t,counter,info.answered);
    if(!radio||radio.i===voiceLast)return;
    voiceLast=radio.i;info.heard[radio.i]=radio.text;
    if(ac){
       trigger('flicker',.126,.263,1.254,0,3650,.238,.284);
       if([0,4.63,278.37,314.19,495.02].includes(radio.start))trigger('bell',.267,.573,.958,.21,6930,1.913,.626);
       if(radio.start===60.5){
          for(const s of [0,1.716])trigger('train',.382,-.256,.654,s,2230,1.102,.681)
       }
       if(radio.start===376.18){
          for(const a of [0,1.19,2.38])for(const b of [0,.213,.436])
             trigger('snapB',b>.4?.34:.234,.267,b>.4?.728:1.302,.083+a+b,3300,b>.4?.392:.113,.267)
       }
    }
 }
 function shoot(){
    if(state!=='go'||gameOver||elapsed+1e-6<shotAt||id===6&&(t>493.8||t<6.31))return;
    shotAt=(elapsed-shotAt>.041?elapsed:shotAt)+.082;
    flare=1;triggerIdle=false;info.shots++;
    const hit=fight.fire(aim.x*viewportW,aim.y*viewportH);
    if(hit){info.landed++;ringHit=.14}
    onRound(hit?{p:hit.p,jaw:hit.living,block:hit.blocked}:null,null);
    cue('pulse',aim.x*1.6-.8);handset.buzz('shot');
    if(missileUntil>elapsed)fight.launch(aim.x*viewportW,aim.y*viewportH)
 }
 function update(dt){
    const f=helm?elapsed-helm.start:5;
    const target=helm?helm.side*smooth(f/.148)*(1-smooth((f-.57)/.35)):0;
    bank+=(target-bank)*(1-Math.exp(-dt*38));
    if(helm&&f>1)helm=null;
    controls.classList.toggle('cinematic',id===6&&(t<6.31||t>493.8));
    travel=mailRoute.track(id,t);cox.pair(bank,dt);
    const warp=sat((slowTo-elapsed)*2);
    coast.move(travel,t,false,bank,shake*shake,warp);
    fight.step(dt,travel);
    voice();
    const completed=id===6&&t>493.8;
    if(completed)releaseFire();
    if(!completed&&(held||handset.trigger)&&hp>0)shoot();
    else triggerIdle=true;
    drawImpacts(t);carriage.update(t);
    const warn=fight.warning?.side||0;
    for(const el of helmKeys)el.classList.toggle('warn',warn===+el.dataset.helm);
    const horn=$('waHorn');
    const prompt=signal();
    const disabled=!prompt&&(whistlePower<100||slowTo>elapsed);
    if(horn.disabled!==disabled)horn.disabled=disabled;
    if((horn.dataset.prompt||'')!==prompt){
       horn.classList.toggle('answer',!!prompt);
       horn.setAttribute('aria-label',prompt==='応答'?'汽笛で駅長に応答':prompt?'駅長に援護射撃を頼む':'汽笛で時間を遅くする。追尾中は一斉射');
       horn.dataset.prompt=prompt
    }
    const ready=!prompt&&missileUntil>elapsed&&!horn.disabled&&fight.reticle?.live;
    horn.classList.toggle('salvo',!!ready);
    say(horn,prompt?prompt:slowTo>elapsed?Math.ceil(slowTo-elapsed)+'秒':whistlePower>=100?ready?'斉射':'汽笛':Math.floor(whistlePower)+'%')
 }
 function tick(dt){
   if(!fight||gameOver)return;
   onKeyBoard(dt);elapsed+=dt;const prev=t;
   // Hold for the stationmaster's acknowledgement after the train stops.
   const cadence=id===6&&t>502.27?lerp(1,.41,smooth((t-502.27)/.59)):1;
   t+=dt*(elapsed<slowTo?.51:cadence);d=min(307,t*3.6);
   whistlePower=min(100,whistlePower+dt*1.82);
   ricochet=max(0,ricochet-dt);flare=max(0,flare-13*dt);hurt=max(0,hurt-1.57*dt);shake=max(0,shake-2.23*dt);ringHit=max(0,ringHit-dt);
   if(elapsed-lastBonus>2.15)combo=0;
   if(id===6){
     // Once the rising door is clear there is no need to wait out the
     // balance of the lock timer. The train is at rest at both instants.
     if(info.clasps===3&&t>=info.clearedAt+1.87&&t>486.01&&t<493.49){t=493.49;event(20012)}
   }
   if(id===6||id===7){
     const jump=fight.skipTo();
     if(jump){
       t=jump;event(20011);missileUntil=slowTo=0;helm=null;bank=combo=shake=hurt=0;
       transition=elapsed;transitionLabel=id===7?(jump===48?'第二戦　沈鐘のウツロ':'最終戦　大水門の主 八ツ波'):jump===118?'第二章　屋根の上の海':jump===263?'第三章　鉄の鯨':'汐待駅　最終閉塞';
       clearImpacts()
     }
   }
   if(id===6){
     for(const [u] of signalBook.chapters)if(prev<u&&t>=u&&(u!==481||info.bosses===3))storeAt(u);
     if(prev<8.36&&t>=8.36)notify('長押しで連射　／　青い補給箱を撃て',3.33);
     if(prev<165&&t>=165)notify('救命艇を守れ　／　紫の敵を先に撃て',3.1,'#bdfef3');
     if(prev<200.67&&t>=200.67){
       const bonus=info.tow*629;award(bonus,false);notify('救命艇を護衛　＋'+fmt(bonus),1.567)
     }
   }
   if(id===3)for(const u of [42.5,95.65])if(prev<u&&t>=u)storeAt(u);
   if(id===2&&prev<56.85&&t>=56.85)storeAt(56.85);
   update(dt);
   if(fight.fail)return finish(false,fight.fail);
   if(id===6&&info.tow<=0)return finish(false,'護衛失敗');
   if(!hp)return finish(false,'耐久限界');
   if(fight.gone&&t>=chapter().boss+7)return finish(true);
   if(t>=chapter().end){const ok=id===4||id===6&&info.bosses===3&&fight.cleared||id!==6&&fight.down;finish(ok,ok?'':'時間切れ')}
 }
 function hud(){
   if(state!=='go'||!fight)return;
   drawDispatch({id,info,hp,score,combo,through:!!(joining||guestFirst),travel,remaining:chapter().end-t,elapsed:elapsed+beforeRide,slow:max(0,slowTo-elapsed),ms:max(0,missileUntil-elapsed),notice:t<noteTo?notice:'',color:noteColor,fight,radio,transition:elapsed-transition,transitionLabel,maximum:limit(),lamps:lamps(),guide})
 }
 function pad(dir,edge,scroll=0){
   if(!showing||D.querySelector('dialog[open]'))return;
   if(scroll){
      const pane=$('waShelf')||sheet;
      pane.scrollTop+=scroll
   }
   const list=Array.from(sheet.querySelectorAll('button,a[href]')).filter(n=>!n.hidden&&!n.disabled&&n.getClientRects().length);
   if(!list.length)return;
   if(edge&4){if(sceneName==='archive')ledger();else if(sceneName==='radio')pauseMenu();else if(state==='paused')pause();else if(!sheet.hidden)home();return}
   const n=list.indexOf(D.activeElement);
   if(dir){list[((n<0?0:n)+dir+list.length)%list.length].focus();return}
   if(edge&3){
     if(n>=0)list[n].click();
     else (list.find(b=>b.classList.contains('primary'))||list[0]).click()
   }
 }
 function key(e){
   if(e.isComposing||e.ctrlKey||e.altKey||e.metaKey||D.querySelector('dialog[open]'))return false;
   if(e.code==='KeyF'||e.code==='KeyM')return false;
   if(e.code==='KeyP'||e.code==='Escape'){e.preventDefault();if(!e.repeat){if(sceneName==='archive')ledger();else if(sceneName==='radio')pauseMenu();else if(state==='go'||state==='paused')pause();else if(!sheet.hidden)home()}return true}
   if(state==='go'){
     if(e.code==='KeyQ'){e.preventDefault();if(!e.repeat)slow();return true}
     if(['KeyH','Enter'].includes(e.code))return true;
     return false
   }
   if(sceneName==='radio'||sceneName==='archive'){
     if(['PageUp','PageDown','ArrowUp','ArrowDown','Home','End'].includes(e.code)){
        const pane=$('waShelf');e.preventDefault();
        if(e.code==='Home'||e.code==='End')pane.scrollTop=e.code==='Home'?0:pane.scrollHeight;
        else pane.scrollTop+=(e.code.endsWith('Up')?-1:1)*(e.code.startsWith('Page')?pane.clientHeight*.89:43);
        return true
     }
   }
   const direction=({ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1})[e.code];
   if(direction){e.preventDefault();if(!e.repeat)pad(direction,0);return true}
   if(e.code==='Enter'||e.code==='Space'){
     if(e.target.tagName==='BUTTON')return true;
     e.preventDefault();if(!e.repeat)pad(0,2);return true
   }
   return true
 }
 return {boot,prepare,get prepared(){return prepared},invalidate(){prepared=false},depart,tick,hud,shoot,key,pad,turn,slow,pause,preview,
   get signal(){return signal()},get drift(){return sat((slowTo-elapsed)*2)},get assist(){return guide},get surge(){return surge},get maximum(){return limit()},get dialogue(){return radio},get showing(){return showing},get focus(){return fight?.near||10},get position(){return travel},get status(){return sceneName},get time(){return elapsed},
   get remaining(){return max(0,missileUntil-elapsed)},get ammo(){return info},get pick(){return id},get report(){return resultState},
   get lock(){return fight?.reticle},get combat(){return fight},get checkpoint(){return checkpoint},
   get api(){return {award,take,pickup,dodge,guarded,notify,towHit,clasp,get bank(){return bank},get info(){return info},get elapsed(){return elapsed},get missile(){return missileUntil>elapsed},get stage(){return id}}}
 }
})();
