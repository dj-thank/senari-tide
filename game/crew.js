// The single-player score ledger and replay tape are never opened by this desk.
const crew=(()=>{
 const modal=$('crewRoom'),server='/api/crew';
 const guest=window.tidePort.guest||!window.tidePort.persistent;
 const scope=guest?'senari.duo.guest.':'senari.duo.',keyName=scope+'pass',resumeKey=scope+'room';
 let course=crewRules,practice=null,digit=-1;
 const uid=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('');
 // A ranking pseudonym is separate from the seat ticket. Only consenting
 // players get one, so a new tab cannot take over a game already in progress.
 function member(){
   try{
     const id='senari.duo.member',stored=localStorage.getItem(id);
     if(/^[a-f0-9]{64}$/.test(stored))return stored;
     const next=uid();localStorage.setItem(id,next);return next
   }catch{return undefined}
 }
 if(!modal)return {boot(){},active:false,busy:false};
 const sheets=['crewDesk','duWait','duEnd','duBoard','duRest'];
 let key=uid();
 let restore='',room=null,active=false,away=false,prepared=false,waiting=0,generation=0,timeout=0,seq=0,inflight=null,queue=[],batch=null,arrived=0,at=0,retry=0,screen='crewDesk',from='',qrFor='',ending=false;
 const write=(id,v)=>{if($(id).textContent!==v)$(id).textContent=v};
 const info=v=>write('duStatus',v);
 const fmt=n=>n.toLocaleString('ja-JP');
 const invite=()=>location.origin+'/?crew='+room.code;
 const line=(box,label,n,tag='div')=>{const row=D.createElement(tag),left=D.createElement('span'),right=D.createElement('b');left.textContent=label;right.textContent=fmt(n);row.append(left,right);box.append(row)};
 const sum=s=>s.point[0]+s.point[1]+s.bonus;
 try{
   const found=sessionStorage.getItem(keyName);
   if(/^[a-f0-9]{64}$/.test(found))key=found;
   sessionStorage.setItem(keyName,key);restore=sessionStorage.getItem(resumeKey)||''
 }catch{}
 function remember(code){try{if(code)sessionStorage.setItem(resumeKey,code);else sessionStorage.removeItem(resumeKey)}catch{}}
 function show(which,title){
   digit=-1;screen=which;
   for(const id of sheets)$(id).hidden=id!==which;
   write('crewHeading',title);info('');$('crewClose').disabled=false;
   if(!modal.open)modal.showModal();modal.scrollTop=0;
   if(handset.aiming)focusPad()
 }
 function desk(){
   show('crewDesk','ふたりで遊ぶ');
   if(guest){$('duShare').disabled=true;$('duShare').checked=false;write('duPrivacy','ゲスト参加　名前は相棒にだけ表示され、順位には載りません。')}
 }
 function name(){return $('duName').value.trim()||'名無し'}
 function items(){
   return Array.from($(screen).querySelectorAll('button:not(:disabled),#duShare:not(:disabled),#duCode')).filter(b=>b.getClientRects().length)
 }
 function focusPad(){
   const nodes=items(),top=nodes.find(b=>b.classList.contains('gold'))||nodes[0];
   if(top)top.focus()
 }
 function pad(dir,edge){
   if($('crewClose').disabled)return;
   const all=items(),pos=all.indexOf(D.activeElement),code=$('duCode');
   if(digit>=0){
     if(edge&4){
       if(digit===0){digit=-1;code.value='';info('');return}
       digit--
     }else if(edge&3){
       if(++digit===6){digit=-1;info('');$('duForm').requestSubmit();return}
     }
     if(dir)code.value=code.value.slice(0,digit)+((Number(code.value[digit])+dir+10)%10)+code.value.slice(digit+1);
     code.setSelectionRange(digit,digit+1);return
   }
   if(edge&4){exit();return}
   if(pos<0){if(dir||edge)focusPad();return}
   if(dir){all[(pos+dir+all.length)%all.length].focus();return}
   if(edge&3){
     if(D.activeElement===code){
       digit=0;code.value=code.value.padEnd(6,'0');code.setSelectionRange(0,1);info('十字キーで数字を変更　A で次へ　B で戻る')
     }else all[pos].click()
   }
 }
 $('duCode').addEventListener('blur',()=>{if(digit>=0){digit=-1;info('')}});
 // Unranked AI voyages use the same simulation locally, without a room or a network clock.
 function practiceStart(){
   const now=performance.now();
   practice={last:now,data:{v:21,seat:0,now,round:uid(),s:crewRules.fresh(),ai:true,bot:true,practice:true,away:[false,false],
     names:[name(),'凪 AI'],aims:[[.33,.5,0],[.67,.5,0]],again:[false,false],cues:[],ack:0,publish:false}};
   return structuredClone(practice.data)
 }
 function practiceSync(mode,extra){
   if(mode==='again')return practiceStart();
   const {data}=practice,now=performance.now();
   if(mode==='away'||mode==='leave')return {};
   crewRules.advance(data.s,Math.max(0,now-practice.last),[1],data.aims);practice.last=now;
   if(extra.seq>data.ack&&!data.s.done){
     data.ack=extra.seq;data.aims[0]=extra.aim;
     for(const cmd of extra.actions)if(cmd[0]!=='call')crewRules.strike(data.s,0,cmd)
   }
   data.now=now;return structuredClone(data)
 }
 async function request(mode,extra={},snap=room){
   if(practice)return practiceSync(mode,extra);
   const ctl=new AbortController(),limit=setTimeout(()=>ctl.abort(),6500);
   try{
     const resp=await fetch(server,{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',signal:ctl.signal,
        body:JSON.stringify({key,v:21,code:snap?.code,round:snap?.round,mode,...extra})});
     const data=await resp.json();
     if(!resp.ok)throw Object.assign(Error(data.error||'通信に失敗しました'),{status:resp.status});
     return data
   }finally{clearTimeout(limit)}
 }
 async function warm(){
   if(prepared)return;
   info('舟と特急を準備しています…');$('crewClose').disabled=true;
   await chartRoom.pair();prepared=true
 }
 function schedule(delay){
   clearTimeout(timeout);
   if(room&&!away&&!D.hidden)timeout=setTimeout(()=>sync(),practice?Math.min(86,delay):delay)
 }
 function stopSession(notify=true){
   ++generation;clearTimeout(timeout);if(notify&&room)request('leave',{seq:++seq}).catch(()=>{});
   const was=active||ending;
   active=ending=away=false;practice=room=batch=inflight=null;pending='';queue=[];remember('');
   if(modal.open)modal.close();
   if(was){endScene();landing()}
   else if(prepared)harbour.reset()
 }
 function exit(){
   if($('crewClose').disabled)return;
   if(screen==='duRest'){resume();return}
   if(screen==='duBoard'){back();return}
   stopSession()
 }
 modal.addEventListener('cancel',e=>{e.preventDefault();exit()});
 $('crewClose').onclick=exit;
 $('crewOpen').onclick=()=>{if(window.loaded&&state==='intro'&&!isLocked())desk()};
 function toggle(flag){
   for(const el of modal.querySelectorAll('#crewDesk button,#duWait button,#duAgain'))el.disabled=flag;
   $('crewClose').disabled=flag
 }
 async function open(mode,code){
   if(code&&!/^\d{6}$/.test(code)){info('6桁の部屋コードを入力してください');return}
   const token=++generation;toggle(true);soundOn();
   try{
     await warm();if(token!==generation)return;
     if(graphicsDown||ren.getContext().isContextLost())throw Object.assign(Error('描画の復旧を待ってからもう一度お試しください'),{status:503});
     info('乗船を確認中…');
     const share=!guest&&$('duShare').checked;
     const v=mode==='ai'&&!share?practiceStart():await request(mode,{code,name:name(),share,member:share?member():undefined});
     if(token!==generation)return;
     toggle(false);waiting=performance.now();seq=0;pending='';queue=[];batch=null;inflight=null;retry=0;
     remember(v.code);accept(v)
   }catch(e){
     if(token!==generation)return;
     toggle(false);remember('');info(e.status?e.message:'接続できません。通信を確認してもう一度お試しください。')
   }
 }
 $('duHost').onclick=()=>open('host');$('duQuick').onclick=()=>open('quick');$('duBot').onclick=()=>open('ai');
 $('duForm').onsubmit=e=>{e.preventDefault();const c=$('duCode').value.trim();if(c)open('join',c);else info('部屋コードを入力してください')};
 $('duPass').onclick=async()=>{
   if(!room)return;
   const code=room.code;
   try{await navigator.clipboard.writeText(code);info('部屋コードをコピーしました')}
   catch{info('部屋コード　'+code);$('duStatus').style.userSelect='text'}
 };
 $('duCode').oninput=e=>{const el=e.target;el.value=el.value.normalize('NFKC').replace(/[^0-9]/g,'').slice(0,6)};
 $('duCopy').onclick=async()=>{
   try{await navigator.clipboard.writeText(invite());info('招待リンクをコピーしました')}
   catch{info(invite());$('duStatus').style.userSelect='text'}
 };
 function qr(){
   if(qrFor===room.code)return;qrFor=room.code;const url=invite();
   const paint=()=>{
     if(!room||invite()!==url)return;
     const c=window.qrcode(0,'M');c.addData(url);c.make();
     $('duQR').innerHTML=c.createSvgTag(4,16)
   };
   $('duQR').replaceChildren();
   if(window.qrcode)paint();
   else{const el=D.createElement('script');el.src='/crew-qr.js';el.onload=paint;D.head.append(el)}
 }
 function lobby(){
   const both=room.names.length===2;
   if(screen!=='duWait')show('duWait',room.open?'相棒を探しています':'乗船待ち');
   write('crewHeading',both?'ふたり揃いました':room.open?'相棒を探しています':'乗船待ち');
   $('duInvite').hidden=both||room.open;
   if(!both&&!room.open){write('duNumber',room.code);qr()}
   write('duSeats',room.names.map((v,i)=>v+(room.ready[i]?' ✓':'')).join('　×　'));
   const sec=Math.floor((performance.now()-waiting)/1000);
   write('duTime',both?(room.publish?'合計点を公開するペアです':'合計点はふたりだけに表示'):(room.open?'待ち時間 '+sec+' 秒　'+(sec>=15?'今すぐ AI とも遊べます':'このままお待ちください'):'6桁のコードを友だちに伝えてください。10分間有効です。'));
   $('duReady').hidden=!both;$('duReady').disabled=!!room.ready[room.seat];write('duReady',room.ready[room.seat]?'相棒を待っています':'準備完了');
   $('duFill').hidden=both;$('duFill').classList.toggle('gold',sec>=15||!room.open);
   if(handset.aiming&&!items().includes(D.activeElement))focusPad()
 }
 $('duReady').onclick=()=>{if(!graphicsDown){soundOn();sync('ready')}};
 $('duFill').onclick=()=>sync('bot');$('duLeave').onclick=()=>{stopSession();desk()};
 $('duAgain').onclick=()=>{soundOn();if(room.left){stopSession();desk();open('ai')}else sync('again')};$('duHome').onclick=()=>stopSession();
 let pending='';
 async function sync(mode='sync'){
   if(!room||away)return;
   if(inflight){if(mode!=='sync')pending=mode;return}
   const run=generation,startAt=performance.now();
   clearTimeout(timeout);inflight=mode;
   if(active&&!batch){batch={seq:++seq,aim:[...norm(),+(held||handset.trigger)],actions:queue.splice(0,18)}}
   try{
     const data=await request(mode,batch||{});
     if(run!==generation||away)return;
     if(batch&&data.ack>=batch.seq)batch=null;
     if(retry){info('');retry=0}
     accept(data);
   }catch(e){
     if(run!==generation||away)return;
     if([404,409,403].includes(e.status)){
       stopSession(false);desk();info(e.message);return
     }
     retry++;info('通信を再接続中…');if(mode!=='sync')pending=mode;
     schedule(Math.min(2600,350*retry))
   }finally{
     if(run===generation){
       inflight=null;
       if(pending&&!retry){const next=pending;pending='';sync(next)}
       else if(!retry&&active)schedule(Math.max(48,245-(performance.now()-startAt)))
     }
   }
 }
 function accept(data){
   const old=room;room=data;arrived=performance.now();course=data.v===21?crewRules:crewClassic;
   if(old?.names.length===2&&data.names.length===1)waiting=arrived;
   if(!data.s){lobby();schedule(1100);return}
   if(data.s.done){
     if(!ending){remember('');finish()}
     if(data.left){write('duAgain','AI と再出発');$('duAgain').disabled=false;info('相棒が退出しました');return}
     if(data.again[data.seat]){write('duAgain','相棒を待っています');$('duAgain').disabled=true;schedule(1000)}
     return
   }
   if(!active||old?.round!==data.round){
     remember(data.code);
     seq=data.ack;queue=[];batch=null;pending='';at=data.s.u;
     if(ending){endScene();landing()}
     active=true;away=ending=false;modal.close();beginScene();
   }
   if(old?.s&&old.round===data.round){
     if(old.s.hp>data.s.hp||old.s.damage<data.s.damage){
       const [,side,cost]=data.s.impact||[0,0,1];hurt=shake=1;elapsedHit=t;
       strikeHull(side,cost,false);cue('slam',side*.44);handset.buzz('hurt',side,cost)
     }
     if(old.s.bonus<data.s.bonus){
       if(ac&&masterOn){trigger('bell',.24,-.28,1.14,.01,11900,.65,.25);trigger('bell',.18,.28,1.52,.103,11900,.71,.25)}
       handset.buzz('rail')
     }
     if(old.s.slow!==data.s.slow){cue('sweep');handset.buzz('whistle')}
   }
   schedule(220)
 }
 function finish(){
   active=false;ending=true;queue=[];batch=null;releaseFire();handset.stop();
   state=room.s.win?'won':'lost';controls(false);$('cover').hidden=true;$('duCalls').hidden=$('duHands').hidden=true;
   if(!room.s.win){strikeHull(room.s.impact?.[1]||1,room.s.impact?.[2]||2,true);handset.buzz('lost')}cue(room.s.win?'clear':'slam');ctx.clearRect(0,0,viewportW,viewportH);
   if(ac)engine.gain.setTargetAtTime(.006,ac.currentTime,.1);
   result()
 }
 let pairRows=[],boardSeq=0,roundBest=null;
 const teamBase=ai=>({pair:true,label:ai?'ふたり乗り・AI同乗':'ふたり乗り・人間ペア',art:'rail'});
 $('duPost').onclick=e=>{
   if(!room?.s?.done)return;
   const pages=(room.recorded||room.bot)?window.tideShare.round(
      {...teamBase(room.ai),extra:'連携 '+room.s.saved+'回'},
      {points:sum(room.s),won:room.s.win},
      roundBest?.round===room.round?roundBest.row:null
    ):[window.tideShare.game];
   window.tideShare.open(pages,e.currentTarget)
 };
 $('duRankPost').onclick=e=>window.tideShare.open(pairRows,e.currentTarget);
 async function ranked(data){
   const res=await request('standing',{},data);
   if(!Array.isArray(res.rows))throw Error('missing');
   const rows=res.rows.map(r=>({...r,points:r.total}));
   if(ending&&room?.round===data.round)roundBest={round:data.round,row:rows.find(r=>r.mine)};
   return rows
 }
 function result(){
   const s=room.s;
   write('duPost',room.recorded||room.bot?'Xでシェア':'ゲームをシェア');
   if(room.recorded&&roundBest?.round!==room.round)ranked(room).catch(()=>{});
   show('duEnd',s.win?'終点到着！':'航行終了');
   write('duPartners',room.names.join('　×　'));write('duSum',fmt(sum(s))+' 点');
   const box=$('duLines');box.replaceChildren();room.names.forEach((n,i)=>line(box,n+(i===room.seat?'（あなた）':''),s.point[i]));
   line(box,'連携 '+s.saved+' 回',s.bonus);
   write('duSaved',(room.ai?'AI 同乗':'人間ペア')+'　／　'+(room.recorded?'ペア順位に登録':room.publish?'両席の参加が必要':'非公開')+'　／　回避 '+s.evades+' 回');
   $('duAgain').disabled=!!room.again[room.seat];write('duAgain',$('duAgain').disabled?'相棒を待っています':'もう一度')
 }
 async function board(ai){
   if(screen!=='duBoard')from=screen;
   show('duBoard','ペア順位　歴代ベスト');
   $('duHumans').setAttribute('aria-pressed',String(!ai));$('duRobots').setAttribute('aria-pressed',String(ai));
   const n=++boardSeq;
   pairRows=[];$('duRankPost').hidden=true;
   const list=$('duRows');list.replaceChildren();info('順位を確認中…');
   try{
     let rows=null;
     if(room?.recorded&&!!room.ai===ai)rows=await ranked(room).catch(()=>null);
     if(!rows){
       const res=await fetch(server+'?ai='+Number(ai),{cache:'no-store'});
       if(!res.ok)throw Error('board');
       rows=(await res.json()).rows.map((r,i)=>({...r,mine:false,points:r.total,place:i+1}))
     }
     if(n!==boardSeq||screen!=='duBoard'||$('duRobots').getAttribute('aria-pressed')!==String(ai))return;
     rows.forEach(r=>line(list,r.place+'　'+r.first+' × '+r.second+(r.mine?'（自分）':''),r.total,'li'));
     pairRows=window.tideShare.board(teamBase(ai),rows);
     write('duRankPost',pairRows.length===1?'ゲームをシェア':'Xでシェア');$('duRankPost').hidden=false;
     info(rows.length?'上位30組　／　各ペアの最高点':'最初の記録をお待ちしています')
   }catch{if(n===boardSeq&&screen==='duBoard')info('順位を取得できませんでした')}
 }
 function back(){if(from==='duEnd'&&room)result();else desk()}
 for(const el of modal.querySelectorAll('[data-du-board]'))el.onclick=()=>board(!!room?.ai);
 $('duHumans').onclick=()=>board(false);$('duRobots').onclick=()=>board(true);$('duBack').onclick=back;
 $('duTicket').onclick=()=>{
   const c=D.createElement('canvas');c.width=1240;c.height=644;const g=c.getContext('2d');
   g.fillStyle='#092e2b';g.fillRect(0,0,c.width,c.height);g.fillStyle='#f7ebc9';g.fillRect(25,25,1190,594);
   const type=(s,x,y,size,color='#123732',w=1040)=>{g.fillStyle=color;g.font='bold '+size+'px sans-serif';g.fillText(s,x,y,w)};
   type('瀬 鳴 島 ・ 水 没 線 17      ／      ふ た り 乗 車 券',78,105,32);
   type('潮の終点',74,218,83);type(room.ai?'AI 同乗':'人間ペア',875,190,39,'#bc4e2e');
   type('小浦水路     ━━━━━     巨鰐の瀬     ━━━━━     落日特急',80,292,32);
   g.setLineDash([10,9]);g.strokeStyle='#806e4c';g.beginPath();g.moveTo(50,332);g.lineTo(1190,332);g.stroke();
   type(room.names.join('   ×   '),76,422,52);
   type(fmt(sum(room.s))+' 点',74,559,92,'#b64a24',650);
   type('連携 '+room.s.saved+' 回　'+(room.s.win?'踏破':'航行終了'),800,536,32,'#123732',370);
   const a=D.createElement('a');a.href=c.toDataURL();a.download='潮の終点-ふたり乗車券.png';a.click()
 };
 function rest(){
   if(!active||away)return;
   away=true;clearTimeout(timeout);releaseFire();handset.stop();
   if(ac)ac.suspend();queue=[];batch=null;request('away',{seq:++seq}).catch(()=>{});$('duRest').querySelector('p').textContent=practice?'AIとの練習はここで一時停止しています。':'ふたり乗りの時間は進みます。離れている間は AI が代わります。';
   show('duRest',practice?'練習を一時停止':'相棒におまかせ中')
 }
 function resume(){
   if(!active)return;
   away=false;modal.close();soundOn();last=performance.now();if(practice)practice.last=last;sync()
 }
 $('duResume').onclick=resume;$('duQuit').onclick=()=>stopSession();
 D.addEventListener('visibilitychange',()=>{if(!D.hidden&&room&&!away)schedule(20)});
 window.addEventListener('pagehide',()=>{if(active&&room&&!practice)fetch(server,{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({mode:'away',seq:++seq,code:room.code,round:room.round,key})}).catch(()=>{})});
 function boot(){
   const code=new URLSearchParams(location.search).get('crew');
   if(code&&/^\d{6}$/.test(code)){
     desk();$('duCode').value=code;info('招待が届いています。名前を入れて「コードで合流」を押してください。');
     if(restore===code)open('sync',restore)
   }else if(restore){desk();open('sync',restore)}
 }

 const span=()=>[min(viewportW,viewportH*1.36),min(viewportH,viewportW*1.52)];
 function norm(){
   const [w,h]=span();return [.5+(aim.x-.5)*viewportW/w,.5+(aim.y-.5)*viewportH/h]
 }
 function xy(x,y){
   const [w,h]=span();return [viewportW*.5+(x-.5)*w,viewportH*.5+(y-.5)*h]
 }
 const actors=new Map(),departures=new Map();
 let heavy=null,partnerSight=null;
 function resetCast(){
   for(const o of actors.values())o.visible=false;
   for(const o of departures.keys())o.visible=false;
   actors.clear();departures.clear();heavy=null;
   blackwater.hide();pursuit.hidePair()
 }
 let cooldown=0,warningSide=0,steerUntil=0,lean=0,prevHp=8;
 function queueInput(...v){
   if(active&&!away&&at>=0&&queue.length<18)queue.push(v)
 }
 for(const el of D.querySelectorAll('[data-ping]'))el.onclick=()=>{queueInput('call',+el.dataset.ping);el.blur()};
 function turn(side){
   queueInput('turn',at,side);handset.buzz('helm')
 }
 function slow(){queueInput('slow',at)}
 $('duSlow').onclick=slow;
 for(const side of [-1,1])$(side===1?'duRight':'duLeft').onclick=e=>{turn(side);e.currentTarget.blur()};
 function beginScene(){
   journey.clear();throughLine.begin(-1);railRun=nightRun=rapidsRun=undertow=guided=false;
   start();for(const b of bugs){b.live=false;b.mesh.visible=false}
   clearImpacts();resetCast();partnerSight=null;warningSide=lean=steerUntil=cooldown=0;prevHp=8;
   D.body.classList.add('duo');$('duCalls').hidden=$('duHands').hidden=false;
   aim.x=aim.y=.5;
 }
 function endScene(){
   $('duCalls').hidden=$('duHands').hidden=true;D.body.classList.remove('duo');
   resetCast();expressLine.leave();
   for(const b of bugs){b.mesh.visible=false;b.mesh.scale.setScalar(1)}
   releaseFire();handset.stop();pending=''
 }
 function worldAt(p,depth){
   const [x,y]=xy(p.x,p.y),half=depth*Math.tan(cam.fov*Math.PI/360)/cam.zoom;
   return V((2*x/viewportW-1)*aspect*half,(1-2*y/viewportH)*half,-depth).applyMatrix4(cam.matrixWorld)
 }
 function enemy(e,p,s){
   const i=e.i;
   if(p.lamp)return;
   const approach=p.approach??1,ratio=Math.min(1,aspect*1.45);
   const depth=(p.big?12:8.6)-(p.big?5.9:6.15)*p.k+(1-approach)*(p.big?14:7);
   const pos=worldAt(p,depth);
   if(p.big){
     if(heavy?.e!==e)heavy={e,open:course.weak?0:1};
     const open=course.weak?.(e,s,at)??true;
     if(open)heavy.open=smooth((at-(heavy.opened??=at)+35)/175);
     heavy.p=p;heavy.depth=depth;heavy.ratio=ratio;heavy.wings=s.wings[i];
     if(e.type==='jaw'){
       const wake=approach>.64&&!heavy.wake;
       if(wake)heavy.wake=true;
       blackwater.dual(pos,t,p.k,heavy.open,0,wake)
     }else pursuit.dual(pos,t,p.k,ratio,heavy.open,heavy.wings);
     return
   }
   let o=actors.get(i);
   if(!o){
     o=bugs.slice(0,10).map(b=>b.mesh).find(m=>!m.visible);if(!o)return;
     actors.set(i,o);hunt.reset(o,e.type==='ram'?'ram':e.type==='hook'?'hook':'hunter');
   }
   o.visible=true;o.position.copy(pos);o.userData.duetPose={p,depth};
   o.quaternion.copy(cam.quaternion);o.rotateZ(.238*sin(t*4+i));o.rotateY(.263*cos(t*3.7+i));
   const visual=(e.type==='ram'?1.24:.96)*ratio*(.28+.72*smooth(p.k*3))*(.16+.84*approach);
   o.scale.setScalar(visual);fly(o,t,i+.8);
   hunt.pose(o,t,i+.8,.12+p.k*.71);
   const torn=o.userData.silk.uniforms.tear.value,w=s.wings[i];
   torn.set(w?.[-1]!=null?.998:0,w?.[1]!=null?.998:0,.48,.48)
 }
 // Only the departing mesh remains. Hit testing ends at the referee's
 // original cutoff and no defeated actor can be borrowed until it has fallen.
 function departuresAt(s){
   for(const [i,o] of actors)if(s.left[i]<=0||!course.live(course.route[i],at)){
     if(s.left[i]===0)witness.breakLight(o.position.clone(),false);
     const {p,depth}=o.userData.duetPose;
     departures.set(o,{start:at,p,depth,scale:o.scale.x,sign:p.x<.5?-1:1,fall:s.left[i]===0});
     actors.delete(i)
   }
   for(const [o,f] of departures){
     const q=sat((at-f.start)/370);
     if(q>=1){o.visible=false;departures.delete(o);continue}
     const x=f.p.x+f.sign*(f.fall?.22:.78)*q,y=f.p.y+(f.fall?.78:-.39)*q*q;
     o.position.copy(worldAt({x,y},f.depth+.74*q));
     o.quaternion.copy(cam.quaternion);o.rotateZ((f.sign*2.86)*q);o.rotateX(1.24*q);
     o.scale.setScalar(f.scale*(1-smooth((q-.32)/.68)))
   }
   if(!heavy||s.left[heavy.e.i]>0&&course.live(heavy.e,at))return;
   const {p,e,depth,ratio,open,wings}=heavy;
   const start=heavy.fall==null,q=sat((at-(heavy.fall??=at))/490);
   if(q>=1){heavy=null;return}
   const jaw=e.type==='jaw',x=p.x+(p.x<.5?-1:1)*q*(jaw?.16:.5),y=p.y+(jaw?.66:1.1)*q*q;
   const pos=worldAt({x,y},depth+q);
   if(jaw)blackwater.dual(pos,t,p.k,open*(1-q),q,start);
   else pursuit.dual(pos,t,p.k,ratio*(1-.7*q),open*(1-q),wings,q)
 }
 function shoot(){
   const stamp=performance.now();
   if(away||!active||at<0||stamp<cooldown||queue.length>=18)return;
   // Do not drop a shot on every third frame on 30 Hz devices.
   cooldown=(stamp-cooldown>45?stamp:cooldown)+83.333;
   const [x,y]=norm(),s=room.s,hit=course.pick(s,at,x,y);
   queueInput('fire',at,x,y);
   flare=1;triggerIdle=false;
   if(hit){
     ringHit=.144;const p=worldAt(hit.p,hit.p.big?6:4.5);
     onRound({p,jaw:true},null)
   }else onRound(null,null);
   handset.buzz('shot');cue('pulse',aim.x*1.6-.8)
 }
 function step(dt){
   if(!room||!active||away)return;
   const s=room.s,elapsed=min(620,performance.now()-arrived);
   const projected=s.u+elapsed*(s.u<s.slow&&s.u>=0?.53:1);
   at=max(at,min(projected,at+dt*1650+34));
   if(projected>at+470)at=projected;
   if(course.helm)cox.pair(course.helm(s,at),dt);
   onKeyBoard(dt);t=max(0,at*.001);
   hp=s.hp;score=sum(s);combo=s.chain;counter=s.lamps;
   flare=max(0,flare-13*dt);hurt=max(0,hurt-1.55*dt);shake=max(0,shake-2*dt);ringHit=max(0,ringHit-dt);
   if(at>=course.train&&!railRun){
     resetCast();
     railRun=true;expressLine.begin(true);cue('train');clearImpacts();handset.buzz('rail')
   }
   if(railRun){
     const sec=t-44;d=min(308,sec*11);
     expressLine.dual(sec)
   }else{
     d=min(296,riverClock(t));level=0;
     drawView(t,d,0,shake,-1.177*(1-smooth(t/.86)));
     blackwater.hide();carriage.update(t);driveAudio(t,d);
     if(t>26&&t<42)handset.swell('giant',.4+.3*sin(t*3));
     else if(outfalls.some(f=>abs(f.d-d)<4))handset.swell('spray',.5)
   }
   const danger=course.danger?.(s,at);
   warningSide=danger&&s.helm?.i!==danger.i?danger.dir:0;
   if(railRun)pursuit.hidePair();
   departuresAt(s);
   const next=room.aims[1-room.seat];
   if(next){
     const k=1-Math.exp(-dt*15);
     partnerSight??=next.slice();
     for(let i=0;i<2;i++)partnerSight[i]+=k*(next[i]-partnerSight[i]);
     partnerSight[2]=next[2]
   }else partnerSight=null;
   for(const e of course.route){
     if(s.left[e.i]<=0||!course.live(e,at))continue;
     const p=course.position(e,at,s);
     if(!course.danger&&(p.big||e.type==='ram')&&e.at-at<=1620&&e.at>at&&s.dodged[e.i]==null)warningSide=e.dir;
     if(!course.helm&&s.dodged[e.i]!=null&&e.at-at>0&&e.at-at<700){steerUntil=e.at+180;lean=e.dir}
     enemy(e,p,s)
   }
   if(steerUntil>at&&!comfort.gentler){cam.rotateZ(lean*.06*sin((steerUntil-at)/880*Math.PI));cam.updateMatrixWorld()}
   if(held||handset.trigger)shoot();drawImpacts(t);
   if(!held&&!handset.trigger)triggerIdle=true;
   for(const [el,v] of [[$('duLeft'),-1],[$('duRight'),1]])el.classList.toggle('warn',warningSide===v);
   $('duSlow').disabled=at<0||s.steam<100||s.slow>at;
   write('duSlow',s.steam>=100?'汽笛':Math.floor(s.steam)+'%');
   prevHp=hp
 }
 function overlay(){
   if(!room)return;
   const s=room.s,w=viewportW,h=viewportH,seat=room.seat,pal=['#68ebff','#ff977d'];
   const font=clampFont(),[bw,bh]=span(),unit=min(bw,bh),other=1-seat;
   ctx.save();ctx.clearRect(0,0,w,h);
   function label(str,x,y,color='#fff3d1',size=font,align='center',limit=w*.93){
     ctx.font='bold '+size+'px "Yu Gothic", sans-serif';ctx.textAlign=align;ctx.lineWidth=3.8;ctx.lineJoin='round';ctx.strokeStyle='#051917dc';ctx.strokeText(str,x,y,limit);ctx.fillStyle=color;ctx.fillText(str,x,y,limit)
   }
   if(hurt>.01){ctx.strokeStyle='rgba(255,57,12,'+hurt*.75+')';ctx.lineWidth=22;ctx.strokeRect(0,0,w,h)}
   if(s.slow>at){ctx.fillStyle='#6acaef17';ctx.fillRect(0,0,w,h)}
   const left=14;
   const banner=(str,y,color='#fff3d1',size=font,limit=w*.79)=>{
     ctx.font='bold '+size+'px "Yu Gothic", sans-serif';
     const width=Math.min(limit,ctx.measureText(str).width)+26;
     ctx.fillStyle='#041916cc';ctx.fillRect((w-width)/2,y-size*1.12,width,size*1.63);
     ctx.fillStyle=color;ctx.fillRect((w-width)/2,y-size*1.12,3,size*1.63);
     label(str,w*.5,y,color,size,'center',limit)
   };
   label(fmt(score)+' 点',left,31,'#fff4ce',font*1.39,'left');
   label('耐久 '+hp+' / 8',left,53,hp<3?'#ff916c':'#fff4ce',font,'left');
   const name=room.names[other],ai=room.away?.[other]&&!room.bot;
   label((ai?'AI 代走':name)+'　'+fmt(s.point[other]),left,74,pal[other],font*.94,'left',w*.39);
   label('自分　'+fmt(s.point[seat]),left,94,pal[seat],font*.94,'left');
   label((at<27000?'小浦水路':railRun?'落日特急':'巨鰐の瀬')+'　'+max(0,Math.ceil((course.end-max(0,at))/1000))+'秒',w-78,34,'#f5edc9',font,'right',w*.41);
   ctx.fillStyle='#ffc763';ctx.fillRect(0,h-3,w*sat(at/course.end),3);
   for(const e of course.route){
     if(!course.live(e,at)||s.left[e.i]<=0)continue;
     const p=course.position(e,at,s),[x,y]=xy(p.x,p.y),r=p.r*unit;
     if(p.approach<.1)continue;
     ctx.save();ctx.globalAlpha=min(1,(p.approach??1)*2);ctx.translate(x,y);
     if(p.lamp){
       ctx.fillStyle='#251918';ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill();ctx.fillStyle='#ff4826';ctx.shadowColor='#ff2400';ctx.shadowBlur=19;ctx.beginPath();ctx.arc(0,0,r*.77,0,TAU);ctx.fill();label('＋',0,6,'white',20);
       label('修復',0,r+18,'#ffe5a6',13)
     }else{
       ctx.strokeStyle='#ffb24f';ctx.lineWidth=2;
       for(let j=0;j<4;j++){ctx.beginPath();ctx.arc(0,0,max(12,r*.47),j*1.571+.16,j*1.571+1.04);ctx.stroke()}
       const a=s.wings[e.i];
       if(p.big&&course.weak){
         const open=course.weak(e,s,at);
         const note=open?'口に集中！':e.type==='queen'?'両翼を破れ！':s.left[e.i]>Math.ceil(e.hp*.68)?'装甲を削れ':'開口を待て';
         label(note,0,-r-13,open?'#afffe6':'#fbd49a',font*.93)
       }
       if(a&&!a.broken&&e.type!=='jaw'){
         const sign=a[1]!=null?-1:1;
         const tx=p.r*bw*sign;
         label('◇',tx,6,pal[seat],font*1.35);
         if(a[-sign]===other)label('ここ！',tx,24,pal[seat],font*.82)
       }
       ctx.fillStyle='#081916b0';ctx.fillRect(-r,-r-7,r*2,5);ctx.fillStyle='#ffbe54';ctx.fillRect(-r,-r-7,r*2*s.left[e.i]/e.hp,4);
       if(e.pair!=null&&!p.grip&&s.left[e.pair]>0&&course.live(course.route[e.pair],at)){
         const owner=e.x<.5?0:1;
         label(owner===seat?'自分':'相棒',0,-r-13,pal[owner],font*.90)
       }
       if(p.grip)label(seat===e.i%2?'取り付かれた！':'相棒を救え！',0,-r-12,'#ffe7a6',font)
     }
     ctx.restore()
   }
   const a=partnerSight;if(a){
     const [x,y]=xy(a[0],a[1]);
     ctx.save();ctx.strokeStyle=pal[other];ctx.lineWidth=2.5;ctx.globalAlpha=Math.hypot(x-w*aim.x,y-h*aim.y)<36?.35:.9;ctx.setLineDash([6,4]);ctx.beginPath();ctx.arc(x,y,a[2]?16:13,0,TAU);ctx.stroke();ctx.restore()
   }
   gunSight(aim.x*w,aim.y*h,h);
   ctx.fillStyle=pal[seat];ctx.fillRect(aim.x*w-2,aim.y*h-2,4,4);
   const c=room.cues[other];
   if(c&&at-c[1]<1800)label((ai?'AI':name)+' 「'+['','左！','右！','ありがとう'][c[0]]+'」',w*.5,h*.24,pal[other],font*1.1);
   const bottom=h*(w<h?.675:.705);
   if(at<0){
     label('ふたり乗り　'+Math.ceil(-at/1000),w*.5,h*.45,'#ffce76',font*2);
     banner('矢印で回避　／　汽笛でスロー',h*.56,'#fff1c6');
     banner(seat?'あなたは右側を援護':'あなたは左側を援護',h*.64,pal[seat])
   }
   else if(retry)label('再接続中…',w*.5,h*.69);
   else if(warningSide)banner(warningSide<0?'◀ 左に回避！':'右に回避！ ▶',bottom,'#ffcf65',font*1.28);
   else if(s.linkAt!=null&&at-s.linkAt<970)banner(s.link+'　＋300',bottom,'#a8ffd3',font*1.08);
   else if(at<4200)banner('長押しで連射　◇ は相棒の反対の翅',bottom,'#fff2c4',font,w*.76);
   else if(at<s.until)label(s.notice,w*.5,bottom,'#ffd676',font*1.08,'center',w*.74);
   ctx.restore()
 }
 function clampFont(){return Math.round(min(20,max(14,viewportH*.022)))}
 return {boot,shoot,step,overlay,turn,slow,rest,pad,get menu(){return modal.open&&!$('gpuStatus').open},get active(){return active},get busy(){return active||ending},get room(){return room}}
})();
