// The chart room works independently of WebGL, including when the GPU is unavailable.
(()=>{
 "use strict";
 const by=id=>document.getElementById(id), list=s=>Array.from(document.querySelectorAll(s));
 // The two stills are captures of the first live camera pose.
 if(new URLSearchParams(location.search).get("trip")==="rail"&&!new URLSearchParams(location.search).has("story")){
    const image=by("ready"),s=by("sub");
    image.src=matchMedia("(max-aspect-ratio: 3/4)").matches?"/rail-portrait.jpg":"/rail.jpg";
    s.dataset.river=s.innerHTML;by("cover").dataset.trip="rail";
    s.innerHTML="落日特急　／　列車の最後尾を守れ。<br>光る翅を壊して、大蛾の急降下を止めろ。";
 }
 const board=by("register"),alias=by("alias"),desk=window.tidePort;
 const labels=["通常","案内つき","荒潮","夜行","巨鰐","特急","全線","総合"], fmt=n=>Number(n).toLocaleString("ja-JP");
 const cards=window.tideShare;
 const levels=['激戦','支援つき','荒潮'];
 const works={2:'霧笛の岬',3:'零号隧道',4:'大群ラッシュ',5:'ボス決戦',6:'水没線の十七人',7:'ボス三連戦'};
 const rescue=c=>Number.isInteger(c)&&c>=102&&c<=127&&!!works[c%10];
 const group=c=>c===8?'series':c===1002?'cross':'work';
 const pitch=c=>Math.floor((c-100)/10);
 let first=7,second=106;
 labels[8]='シリーズ';labels[1002]='第1〜2作 完全踏破';
 for(let i=0;i<3;i++)for(const [n,label] of Object.entries(works))labels[100+i*10+(+n)]=label+'・'+levels[i];
 function laneData(course,week=false,weekStart=0){
   const meta={id:course,label:labels[course],week,weekStart,name:who};
   if(rescue(course))return {...meta,id:course%10,board:course,art:'departure',work:'yocho'};
   if(group(course)!=='work')return {...meta,work:'series',unit:course===8?'pt':'点',art:course===8?'rail':'departure'};
   return {...meta,work:'first'}
 }
 let page=0,query="",sharedBoard=[];
 let kind=7,span="ever",view="read",ticket=null,who="",lock=false,readNo=0;
 let activeRow=null,available=true,completion=0;
 const notes={
   nickname:"名前は1〜12文字。日本語・英数字・空白・「-」「_」「・」が使えます。連絡先や運営名は使えません。",
   departure:"開始記録を確認できません。時間切れ、または同じコースの新しいプレイが始まっています。",
   score:"このプレイの記録を照合できませんでした。端末の最高点は残っています。",
   network:"ランキングに接続できません。通信を確認して、もう一度お試しください。",
   storage:"記録の管理には、このサイトのデータをブラウザに保存できる設定が必要です。"
 };
 // The browser key is never included in links, displayed names or other players' results.
 const keyId="senari-17.browser", nickId="senari-17.alias";
 let key="",localName="";
 try{
   if(!desk.persistent)throw Error("temporary");
   key=localStorage.getItem(keyId)||"";
   if(!/^[a-f0-9]{64}$/.test(key)){
     const random=crypto.getRandomValues(new Uint8Array(32));
     key=Array.from(random,n=>n.toString(16).padStart(2,"0")).join("");
     localStorage.setItem(keyId,key)
   }
   localName=localStorage.getItem(nickId)||"";
   if(localStorage.getItem(keyId)!==key)throw Error()
 }catch{key=""}
 function resetText(){by("logNote").hidden=true;by("logNote").textContent=""}
 function say(text,bad=false){
   const line=by("logNote");line.textContent=text;line.hidden=!text;line.classList.toggle("problem",bad)
 }
 function report(e){say(notes[e?.message]||notes.network,true)}
 function waiting(value){
   lock=value;
   for(const button of board.querySelectorAll("button:not(.close)"))button.disabled=value;
   alias.disabled=value
 }
 async function request(action,args={}){
   const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),10000);
   try{
     if(!key&&action!=="read")throw Error("storage");
     const url="/api/board";
     const body=key?JSON.stringify({key,action,course:kind,span,...args}):"";
     const r=key?await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},cache:"no-store",
       signal:controller.signal,body,keepalive:action==="auto"&&body.length<60000}):
       await fetch(url+"?course="+kind+"&span="+span+"&page="+page+"&q="+encodeURIComponent(query),{signal:controller.signal,cache:"no-store"});
     const data=await r.json();if(!r.ok)throw Error(data.error||"network");
     return data
   } finally {clearTimeout(timeout)}
 }
 const slip=by("scoreSlip"),form=by("finishName"),shortName=by("finishAlias"),entry=by("entry");
 const pendingKey="senari-17.pending.15";
 const onward=rescueDesk({request,ordered,canPublish:!!key,upload:async record=>{
   defer(record);
   return post(record)
 }});
 let hasScores=false,lastEnd=null,lane=Promise.resolve(),publishing=false;
 const flash=(node,text)=>{node.textContent=text;node.hidden=!text};
 function remember(name){
   who=localName=name||"";
   if(!key)return;
   try{if(who)localStorage.setItem(nickId,who);else localStorage.removeItem(nickId)}catch{}
   by("scoreNotice").textContent=who?who+" でスコアを自動公開":"スコアを「名無し」で自動公開";

 }
 if(key)remember(localName);
 function ordered(work){
   const item=lane.then(work);
   lane=item.catch(()=>{});
   return item
 }
 // Keep a receipt until the server confirms it. A retry uses the same receipt
 // and best-of-course rule. Guest mode never reads or flushes this queue.
 function stored(){
   if(!key)return [];
   try{
     const rows=JSON.parse(localStorage.getItem(pendingKey)||"[]");
     return Array.isArray(rows)?rows.filter(v=>v?.receipt&&v?.play&&v.when>Date.now()-14400000):[]
   }catch{return []}
 }
 function defer(record,done=false){
   if(!key)return;
   const rest=stored().filter(v=>v.receipt!==record.receipt||done&&v.when!==record.when);
   if(!done)rest.push(record);
   try{
     if(rest.length)localStorage.setItem(pendingKey,JSON.stringify(rest.slice(-7)));
     else localStorage.removeItem(pendingKey)
   }catch{}
 }
 async function post(record){
   try{
     const result=await request("auto",{receipt:record.receipt,course:record.play.course,play:record.play,span:"ever"});
     defer(record,true);remember(result.name);hasScores=true;
     if(result.connection)onward.arrive(result,record.play,record===lastEnd?.record);
     if(result.crossing)onward.clear(record.receipt);
     return result
   }catch(e){
     if(["score","departure","size","course"].includes(e.message))defer(record,true);
     throw e
   }
 }
 function restore(){
   if(!key)return;
   for(const record of stored())ordered(async()=>{
     if(stored().some(v=>v.receipt===record.receipt&&v.when===record.when))await post(record)
   })
 }
 restore();
 function receiptLine(end){
   if(end!==lastEnd||end.interim)return;
   const row=end.saved.rows.find(item=>item.mine);
   const personal=row&&row.points>end.play.points?"ベスト "+fmt(row.points)+"点":"登録済み";
   const place=row?"歴代 "+row.place+"位":"記録済み";
   by("autoState").textContent=(who||"名無し")+"　"+place+" ・ "+personal;
   entry.hidden=false;entry.textContent="順位を見る";entry.disabled=false;
   form.hidden=!!who;
   flash(by("finishError"),"")
 }
 function sending(end){
   if(end!==lastEnd||end.interim)return;
   by("autoState").textContent="ランキングに記録中…";
   entry.hidden=true;form.hidden=true;flash(by("finishError"),"")
 }
 function upload(end){
   sending(end);
   if(end.play.course===6&&end.play.won)onward.preparing();
   ordered(async()=>{
     try{
       const info=await end.ticket;
       if(!info?.receipt)throw Error("departure");
       if(!end.record)end.record={receipt:info.receipt,play:end.play,when:Date.now()};
       defer(end.record);
       try{end.saved=await post(end.record)}
       catch(e){
         if(!["network","offline","TypeError","AbortError"].includes(e.message)&&!(e instanceof TypeError)&&e.name!=="AbortError")throw e;
         if(!navigator.onLine)throw e;
         await new Promise(resolve=>setTimeout(resolve,650));
         end.saved=await post(end.record)
       }
       receiptLine(end)
     }catch(e){
       if(end!==lastEnd||end.interim)return;
       const retry=!!end.record&&!["score","departure","size","course"].includes(e.message);
       if(end.play.course===6&&end.play.won)onward.reset();
       end.retry=retry;
       by("autoState").textContent=retry?"ランキングに未送信":"端末のみに記録";
       entry.hidden=false;entry.disabled=false;entry.textContent=retry?"再送する":"順位を見る";
       flash(by("finishError"),notes[e.message]||notes.network)
     }
   })
 }
 function finish(play,interim=false){
   const end={play,interim,ticket,saved:null,retry:false};
   lastEnd=end;
   if(!interim){
     slip.hidden=false;shortName.value="";form.hidden=true;flash(by("finishError"),"");
     if(!key){
       by("autoState").textContent=desk.guest?"ゲストプレイ ・ 成績は非公開":"このページ内の成績です";
       entry.textContent="順位を見る";entry.hidden=false;entry.disabled=false
     }
   }
   if(key)upload(end)
 }
 window.addEventListener("online",()=>{
   if(lastEnd?.retry){lastEnd.retry=false;upload(lastEnd)}else restore()
 });
 function changeName(value,course,period){
   const name=value.normalize("NFKC").trim().replace(/[ 　]+/g," ");
   return ordered(async()=>{
     if(!name||Array.from(name).length>12||!/^[\p{Letter}\p{Number} _・ー\-]+$/u.test(name)||
        !/[\p{Letter}\p{Number}]/u.test(name)||/\p{Default_Ignorable_Code_Point}|[0-9]{8}|(?:https?|www|discord|運営|管理者|公式)/iu.test(name))throw Error("nickname");
     const result=await request("rename",{name,course,span:period});
     remember(result.name);hasScores=true;
     if(lastEnd?.saved)receiptLine(lastEnd);
     return result
   })
 }
 form.onsubmit=async e=>{
   e.preventDefault();
   const end=lastEnd;
   if(publishing||!end?.saved)return;
   publishing=true;by("saveName").disabled=shortName.disabled=true;
   try{
     await changeName(shortName.value,end.play.course,"ever");
     if(end===lastEnd&&!slip.hidden){
       by("autoState").textContent=who+" で登録しました　"+(end.saved.rows.find(row=>row.mine)?.place||"–")+"位";
       entry.focus({preventScroll:true})
     }
   }catch(e){
     if(end===lastEnd)flash(by("finishError"),notes[e.message]||notes.network)
   }finally{publishing=false;by("saveName").disabled=shortName.disabled=false}
 };
 function policy(){
   const scope=kind===7?"全線と6コースの自己ベストを合計。":kind===6?"小浦から夕凪までの3区間の合計点。途中の記録も残ります。":
     kind===8?"初代の全線10万点、余潮の物語「激戦」20万点を各1,000ptに換算。小数点以下は四捨五入。1作から参加でき、高い2作品を合計します。":
     kind===1002?"小浦から夕凪まで全線をクリアして「救難列車へ」。同じ挑戦で物語「激戦」を完走した合計点です。同じブラウザで30日以内に完走してください。":
     rescue(kind)?"余潮の各コースを難度別に集計。":"このコースの自己ベストで集計。";
   by("policy").textContent=scope+(span==="ever"?"歴代は最初の記録から。":"今週の記録のみ。")+(!key?"ゲストは閲覧のみ。":"")
 }
 function actions(){
   by("rename").hidden=by("remove").hidden=!hasScores||view!=="read";
   by("rename").textContent=who?"名前を変更":"名前を登録"
 }
 function tabs(){
   const selection=group(kind),item=rescue(kind),combined=selection!=="work";
   for(const b of list('[data-table]'))b.setAttribute('aria-pressed',String(b.dataset.table===selection));
   for(const b of list('[data-work]'))b.setAttribute('aria-pressed',String(+b.dataset.work===(item?2:1)));
   by("boardWorks").hidden=combined;by("firstBoards").hidden=item||combined;
   by("boardRange").hidden=selection!=="cross";by("rescueBoards").hidden=!item;
   if(item){second=kind;by("boardLine").value=String(kind%10);by("boardLevel").value=String(pitch(kind))}
   else if(!combined)first=kind;
   board.dataset.group=selection;
   const heads=combined?[kind===8?'合計pt':'合計点','初代','余潮']:['スコア','撃退',item?'救難灯':'信号'];
   list('#entries th').slice(2).forEach((el,i)=>{el.textContent=heads[i]});
   for(const b of list("[data-course]"))b.setAttribute("aria-pressed",String(Number(b.dataset.course)===kind));
   for(const b of list("[data-span]"))b.setAttribute("aria-pressed",String(b.dataset.span===span))
 }
 function showEntries(data){
   activeRow=null;hasScores=!!key&&data.name!=null;
   if(key)remember(data.name);policy();
   const date=ms=>new Date(ms+9*3600000).toISOString().slice(5,10).replace("-","/");
   by("season").textContent=(data.weekly?date(data.weekStart)+" – "+date(data.weekEnd-1)+"　月曜 0時更新（日本時間）":"歴代ベスト")+
     "　·　"+fmt(data.rows[0]?.participants||0)+"人";
   const count=Number(data.rows[0]?.found??data.rows[0]?.participants??0);
   if(query)by("season").textContent=(data.weekly?"今週":"歴代")+"　検索結果 "+fmt(count)+" 件";
   if(by("rankPages")){
     const pages=Math.ceil(count/30);
     by("rankPages").hidden=pages<=1&&!page;
     by("rankPage").textContent=(page+1)+" / "+Math.max(pages,page+1);
     by("rankPrev").hidden=page===0;by("rankNext").hidden=page+1>=pages
   }
   const rows=by("ranks");rows.replaceChildren();
   const blank=by("noEntries");blank.hidden=data.rows.length>0;
   if(!blank.hidden)blank.textContent=query?"該当する名前はありません。":key?"まだ記録はありません。最初の一人になろう。":"まだ記録はありません。";
   for(const item of data.rows){
     const line=rows.insertRow();if(item.mine){line.dataset.own="true";activeRow=item}
     if(item.place<4)line.dataset.prize=String(item.place);
     if(item.mine&&!page&&!query&&item.place>30)line.classList.add("beyond");
     line.insertCell().textContent=String(item.place);
     const cell=line.insertCell(),name=document.createElement("span");
     name.textContent=item.player;cell.appendChild(name);
     if(item.mine){const mine=document.createElement("small");mine.textContent="自分";cell.appendChild(mine)}
     const pts=line.insertCell();pts.textContent=fmt(item.points);
     if(kind===8||kind===1002){
       for(const n of [item.first,item.second])line.insertCell().textContent=n==null?'—':fmt(n);
       continue
     }
     if(item.cleared){
       const ribbon=document.createElement("em");ribbon.textContent=kind===7?item.cleared+" 完走":"到着";
       ribbon.title=rescue(kind)?"完走":item.rescues?"応急修理 "+item.rescues+" 回":"応急修理なし";pts.appendChild(ribbon)
     }
     line.insertCell().textContent=String(item.downs);
     const outOf=rescue(kind)?(kind%10===6?9:kind%10<4?3:0):kind===7?36:kind===6?12:4;
     line.insertCell().textContent=outOf?item.lamps+"/"+outOf:"—"
   }
   by("myRank").hidden=!activeRow||view!=="read";
   if(activeRow){
     by("myPosition").textContent="自分　"+fmt(activeRow.place)+"位 / "+fmt(activeRow.participants)+"人";
     by("myPoints").textContent=fmt(activeRow.points)+(kind===8?" pt":" 点")
   }
   by("scroller").scrollTop=0;
   sharedBoard=cards.board(laneData(kind,data.weekly,data.weekStart),data.rows,!page&&!query);
   by("rankPost").textContent=sharedBoard.length===1?"ゲームをシェア":"Xでシェア";
   by("rankPost").hidden=view!=="read";
   by("share").hidden=!activeRow||view!=="read";actions()
 }
 function showForm(mode){
   if(mode!=="read")by("rankPost").hidden=by("share").hidden=true;
   view=mode;by("logForm").hidden=mode==="read";by("confirmRemove").hidden=true;
   by("logTitle").textContent=mode==="read"?"ランキング":who?"名前を変更":"名前を登録";
   by("post").textContent=who?"変更する":"登録する";
   by("nameCaption").textContent="公開する名前";
   by("privacy").textContent="12文字まで。名前と成績は公開されます。初代・余潮の以前の成績にも反映されます。実名や連絡先は使わないでください。";
   by("myRank").hidden=mode!=="read"||!activeRow;
   alias.value=who||localName;actions();by("leagueTabs").hidden=mode!=="read";
   by("logForm").classList.toggle("writing",mode!=="read");
   if(mode!=="read"&&board.open){alias.focus({preventScroll:true});alias.select()}
   tabs();policy()
 }
 async function read(){
   const n=++readNo;
   if(by("rankPages"))by("rankPages").hidden=true;
   resetText();tabs();policy();by("season").textContent=labels[kind]+"　·　集計中";
   by("noEntries").hidden=false;by("noEntries").textContent="読み込んでいます…";by("ranks").replaceChildren();
   sharedBoard=[];activeRow=null;by("myRank").hidden=by("rankPost").hidden=by("share").hidden=true;
   try{
     await lane;if(n!==readNo)return;
     const result=await request("read",{page,q:query});if(n!==readNo)return;
     showEntries(result);
     if(!key&&view!=="read")say(notes.storage,true)
   }catch(e){
     if(n!==readNo)return;
     by("season").textContent=labels[kind];by("noEntries").textContent="「更新」で再接続できます。";report(e)
   }
 }
 function resetPages(){page=0;query="";if(by("rankQuery"))by("rankQuery").value=""}
 if(by("rankTools")){
   const input=by("rankQuery");
   by("rankPrev").onclick=()=>{page=Math.max(0,page-1);read()};
   by("rankNext").onclick=()=>{page++;read()};
   by("rankSearch").onsubmit=e=>{e.preventDefault();query=input.value.trim();page=0;input.blur();read()};
   input.oninput=()=>{if(!input.value&&query){resetPages();read()}}
 }
 function openLog(course,register=false,period="ever"){
   if(lock||board.open)return;
   kind=course;if(group(kind)!=="work"||kind<100)first=7;span=period;resetPages();showForm(register?"rename":"read");board.showModal();board.scrollTop=0;read();
   if(register){alias.focus({preventScroll:true});alias.select()}
 }
 function changeBoard(course){
   if(lock||kind===course)return;
   kind=course;resetPages();read()
 }
 for(const b of list("[data-course]"))b.onclick=()=>changeBoard(+b.dataset.course);
 let workChoice=7;
 for(const b of list("[data-table]"))b.onclick=()=>{
   if(group(kind)==='work')workChoice=kind;
   changeBoard(b.dataset.table==='series'?8:b.dataset.table==='cross'?1002:workChoice);
 };
 for(const b of list("[data-work]"))b.onclick=()=>changeBoard(+b.dataset.work===1?first:second);
 by('boardLevel').onchange=by('boardLine').onchange=()=>changeBoard(100+10*(+by('boardLevel').value)+(+by('boardLine').value));
 for(const b of list("[data-span]"))b.onclick=()=>{span=b.dataset.span;page=0;read()};
 by("refresh").onclick=read;
 by("standings").onclick=()=>openLog(7);
 entry.onclick=()=>{
   if(lastEnd?.retry){lastEnd.retry=false;upload(lastEnd)}
   else openLog(lastEnd?.play.course??7)
 };
 by("rename").onclick=()=>{resetText();showForm("rename");board.scrollTop=0};
 by("remove").onclick=()=>{by("confirmRemove").hidden=false;by("cancelRemove").focus()};
 by("cancelRemove").onclick=()=>{by("confirmRemove").hidden=true;by("remove").focus()};
 by("yesRemove").onclick=async()=>{
   if(lock)return;
   waiting(true);readNo++;
   try{
     await ordered(async()=>{
       await request("remove");
       remember("");hasScores=false;lastEnd=ticket=null;onward.clear();
       try{localStorage.removeItem(pendingKey)}catch{}
       slip.hidden=true
     });
     showForm("read");await read();say("このブラウザから登録した記録を削除しました。")
   }catch(e){report(e)}finally{waiting(false)}
 };
 by("rankPost").onclick=e=>cards.open(sharedBoard,e.currentTarget);
 by("resultPost").onclick=e=>{
   if(!lastEnd||lastEnd.interim||slip.hidden)return;
   const {play,saved}=lastEnd;
   cards.open(cards.round(laneData(play.course),play,saved?.rows.find(r=>r.mine)),e.currentTarget)
 };
 by("share").onclick=async()=>{
   if(!activeRow)return;
   const row=sharedBoard.find(s=>s.kind==="place");
   if(!row)return;
   const msg=cards.format(row);
   try{await navigator.clipboard.writeText(msg);say("成績とゲームのURLをコピーしました。")}
   catch{say(msg)}
 };
 by("addSailor").onsubmit=async e=>{
   e.preventDefault();if(lock)return;
   const hadName=!!who;waiting(true);readNo++;
   try{
     const result=await changeName(alias.value,kind,span);
     resetPages();showForm("read");showEntries(result);board.scrollTop=0;
     say(hadName?"名前を変更しました。":"名前を登録しました。");
     board.querySelector(".close").focus({preventScroll:true})
   }catch(error){report(error)}
   finally{waiting(false)}
 };
 for(const dialog of [board,by("ticketBook")]){
   dialog.querySelector(".close").onclick=()=>dialog.close();
   dialog.addEventListener("click",e=>{
     if(e.target!==dialog)return;
     const r=dialog.getBoundingClientRect();
     if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
   })
 }
 board.onclose=()=>{readNo++;resetText()};
 by("standings").disabled=false;
 by("gpuStatus").oncancel=e=>e.preventDefault();
 const recover=new URL(location.href);recover.searchParams.set("quality","light");recover.searchParams.delete("watch");
 by("gpuStatus").querySelector("a").href=recover.href;

 // Start downloading the recorded soundtrack alongside geometry. Drop the
 // compressed buffer after decoding so it does not add to steady-state memory.
 async function audioPack(){
   const ctl=new AbortController(),timeout=setTimeout(()=>ctl.abort(),30000);
   try{
     const r=await fetch(desk.lightData?"/lite/sound.pack":"/sound.pack",{signal:ctl.signal});
     if(!r.ok)throw Error("bank");
     const data=await r.arrayBuffer();
     if(data.byteLength<1)throw Error("bank size");
     return data
   }finally{clearTimeout(timeout)}
 }
 let pack=desk.canvas&&window.AudioContext&&window.OfflineAudioContext?audioPack().catch(e=>e):null;
 const incoming=new URLSearchParams(location.search),initialBoard=Number(incoming.get("board"));
 if(/^\d{1,4}$/.test(incoming.get("board")||"")&&labels[initialBoard]&&!incoming.has("crew")){
   const here=new URL(location.href);here.searchParams.delete("board");here.searchParams.delete("span");history.replaceState(history.state,"",here);
   queueMicrotask(()=>openLog(initialBoard,false,incoming.get("span")==="week"?"week":"ever"))
 }
 function pad(dir,edge,scroll=0){
   if(!board.open||lock)return;
   if(edge&4){
     if(!by("confirmRemove").hidden)by("cancelRemove").click();
     else board.close();
     return
   }
   if(scroll){
     const rack=by("scroller"),here=document.activeElement;
     const area=rack===here||rack.contains(here)?rack:board;
     area.scrollTop+=scroll
   }
   const choices=Array.from(board.querySelectorAll("button,select,input,#scroller"))
     .filter(b=>!b.disabled&&b.getClientRects().length);
   const pos=choices.indexOf(document.activeElement);
   if(dir&&choices.length){
     choices[(Math.max(0,pos)+dir+choices.length)%choices.length].focus();
     return
   }
   if(!(edge&3)||pos<0)return;
   const target=choices[pos];
   if(target.tagName==="SELECT"){
     target.selectedIndex=(target.selectedIndex+1)%target.options.length;
     target.dispatchEvent(new Event("change",{bubbles:true}))
   }else if(target.id==="scroller"){
     target.scrollTop=target.scrollTop+target.clientHeight>=target.scrollHeight-2?0:target.scrollTop+target.clientHeight*.78
   }else target.click()
 }
 window.logbook={
   pad,
   connection:onward.connection,transferring:onward.transferring,boarding:onward.boarding,
   depart:onward.depart,publish:onward.publish,canPublish:!!key,
   message:e=>notes[e?.message]||notes.network,
   open:openLog,
   blocked:()=>!!document.querySelector("dialog[open]"),
   mode(s){
     desk.mode(s);
     if(s==="intro"||s==="go"||s==="paused"){
       slip.hidden=true;
       if(s==="intro"){lastEnd=null;onward.reset()}
     }
   },
   begin(course){
     lastEnd=null;slip.hidden=true;onward.reset();
     ticket=key?ordered(async()=>{
       try{return await request("begin",{course})}
       catch{try{return await request("begin",{course})}catch{return null}}
     }):null
   },
   finish,
   alias:()=>who,
   progress(fraction){
     if(!available)return;
     completion=Math.max(completion,fraction);
     by("go").textContent="準備中　"+completion+"%";
     by("cover").style.setProperty("--loaded",completion+"%");
   },
   ready(){available=false;desk.ready()},
   async sound(expectedLength){
     const data=await pack;pack=null;
     if(data instanceof ArrayBuffer&&data.byteLength===expectedLength)return data;
     if(data?.name==="AbortError")throw data;
     const second=await audioPack();
     if(second.byteLength!==expectedLength)throw Error('bank size');
     return second
   },
   soundMissing(){by("musicOff").hidden=false;setTimeout(()=>{by("musicOff").hidden=true},6000)},
   videoReset(down){
     const warning=by("gpuStatus");
     if(down&&!warning.open)warning.showModal();
     if(!down&&warning.open)warning.close()
   }
 }
})();
