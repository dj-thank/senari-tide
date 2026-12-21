// The visitor desk is deliberately independent of Three.js. A shared film
// or a help screen can open on a device that cannot initialise WebGL.
(()=>{
 "use strict";
 const by=id=>document.getElementById(id),list=s=>[...document.querySelectorAll(s)];
 const params=new URLSearchParams(location.search);
 const guest=params.get("guest")==="1",reduced=matchMedia("(prefers-reduced-motion: reduce)");
 // Choose the download separately from the render budget. A touch screen
 // can use the small audio bank and texture atlas at native gameplay detail.
 const speed=navigator.connection,requested=params.get("quality");
 const startLight=requested==="light"||(!requested&&(
    speed?.saveData||/^(slow-)?2g$/.test(speed?.effectiveType)||
    (navigator.deviceMemory||8)<=4
 ));
 const mobileView=matchMedia("(pointer:coarse)").matches||
    (navigator.maxTouchPoints>1&&/Android|iP(ad|hone|od)|Macintosh/.test(navigator.userAgent));
 const lightData=startLight||(!requested&&(
    mobileView||speed?.effectiveType==="3g"
 ));
 const resource=src=>lightData?src.replace(/^\/img\//,"/lite/").replace(/\.(png|jpg)$/,".webp"):src;
 const stash=new Map(),temporary={
   getItem:k=>stash.get(k)??null,
   setItem:(k,v)=>stash.set(k,String(v)),
   removeItem:k=>stash.delete(k)
 };
 let records=temporary;
 if(!guest){
   try{
     const s=window.localStorage,key="senari-17.test";
     s.setItem(key,"1");s.removeItem(key);records=s
   }catch{}
 }
 const persistent=records!==temporary;
 const defaults=()=>({loudness:100,subtitles:false,gentler:reduced.matches,bigAim:false,raiseAim:false,lockFire:false});
 const prefs=defaults(),options=Object.keys(prefs),prefKey="senari-17.comfort2";
 let explicitMotion=false;
 try{
   const obj=JSON.parse(records.getItem(prefKey)||"null");
   if(obj&&typeof obj==="object"){
     for(const k of options)if(typeof obj[k]===typeof prefs[k])prefs[k]=obj[k];
     if(!Number.isFinite(prefs.loudness)||prefs.loudness<0||prefs.loudness>100)prefs.loudness=100;
     explicitMotion=typeof obj.gentler==="boolean";
   }
 }catch{}
 const motion={get matches(){return prefs.gentler}};
 const manual=by("manual"),theatre=by("cinema"),film=by("movie"),help=by("guide");
 let entry="intro",device=matchMedia("(pointer: coarse)").matches?"touch":"mouse",playable=false;
 let keyboardTips=false;
 const descriptions={
  touch:["敵に指を置き、そのままなぞる。","画面を押し続ける。赤い口を狙おう。","矢印と同じ側の「左」「右」をタップ。射撃中は別の指でも押せます。","たまったら右下の汽笛をタップ。周りがスローに。","右上の一時停止から設定を変えられます。"],
  mouse:["マウスを動かして照準を合わせる。","左ボタンを長押し。赤い口を狙おう。","矢印が出た側を右クリック。A・D でも回避できます。","たまったらホイールを押し込むか Q でスロー。","P または Esc で一時停止。M で消音、F で全画面。"],
  keys:["I・J・K・L で上・左・下・右。Shift と一緒に押すと微調整。","Space を押し続ける。赤い口が弱点。","矢印に合わせ、A・D または ←・→ を押す。","ゲージがたまったら Q でスロー。","Tab で項目を選び Enter で決定。P または Esc で一時停止。M で消音。"],
  joy:["ボタン面を上にして画面に向ける。右は R、左は L を押しながら微調整。","右は ZR、左は ZL を長押し。","スティックを左右に倒すか、SL で左、SR で右。","ゲージがたまったら右は X、左は ↑ でスロー。","画面中央を向けて右は Y、左は ← で照準をリセット。＋ または − で一時停止。右は A で決定、B で戻る。左は → で決定、↓ で戻る。"],
  pad:["右スティックで照準を動かす。LT・L2 で微調整。","RT・R2 を引き続ける。赤い口が弱点。","左スティックか十字キーを矢印と同じ側に倒す。","ゲージがたまったら X・□ でスロー。","標準配列に対応。A・× で決定、スタートで一時停止。"]
 };
 function input(k){
   device=k;
   // Reading the Joy-Con guide alone should not change the usual tutorial.
   if(k!=="joy")keyboardTips=k==="keys";
   const settings=by("joySettings");
   if(settings)settings.hidden=k!=="joy";
   const lines=descriptions[k].slice();
   if(k==="touch"&&prefs.raiseAim)lines[0]="指の少し上が照準です。敵の下をなぞろう。";
   if(k!=="pad"&&k!=="joy"&&prefs.lockFire)lines[1]=({keys:"Space",touch:"画面",mouse:"左ボタン"})[k]+"を一度押すと連射、もう一度で停止。";
   if(k==="touch"&&prefs.lockFire)lines[1]="タップで連射の開始・停止。指を滑らせると撃ったまま移動。";
   ["aimHelp","fireHelp","turnHelp","steamHelp","pauseHelp"].forEach((key,i)=>by(key).textContent=lines[i]);
   for(const b of list("[data-input]"))b.setAttribute("aria-pressed",String(k===b.dataset.input))
 }
 function sync(){
   document.documentElement.classList.toggle("gentle",prefs.gentler);
   document.documentElement.classList.toggle("fixedFire",prefs.lockFire);
   for(const k of options)if(k==="loudness")by(k).value=String(prefs[k]);else by(k).checked=prefs[k];
   by("percent").textContent=prefs.loudness+"%";
   input(device);
   dispatchEvent(new CustomEvent("senari-comfort"))
 }
 function save(){
   const blob={...prefs};if(!explicitMotion)delete blob.gentler;
   try{
     records.setItem(prefKey,JSON.stringify(blob));
     by("prefSave").textContent=persistent?"この端末に保存しました":"このページ内だけで有効です"
   }catch{by("prefSave").textContent="このページ内だけで有効です"}
 }
 for(const k of options){
   const field=by(k);
   field.oninput=()=>{
     prefs[k]=k==="loudness"?Number(field.value):field.checked;
     if(k==="gentler")explicitMotion=true;
     sync();save()
   }
 }
 by("resetComfort").onclick=()=>{Object.assign(prefs,defaults());explicitMotion=false;sync();save()};
 reduced.addEventListener?.("change",()=>{if(!explicitMotion){prefs.gentler=reduced.matches;sync()}});
 by("guestBadge").hidden=persistent;
 if(!persistent){
   by("guestBadge").textContent=guest?"ゲスト":"保存なし";
   by("prefSave").textContent="このページ内だけで有効です"
 }
 const lighter=new URL(location.href);
 lighter.searchParams.delete("watch");lighter.hash="";
 lighter.searchParams.set("quality",lightData?"full":"light");
 for(const b of [by("loadChoice"),by("assetChoice")]){
   b.href=lighter.href;
   b.textContent=lightData?"高精細な素材で開く":"軽量版を開く"
 }
 by("archiveInfo").textContent=lightData?(startLight?"軽量版です。画像と音声の通信量を抑えています。":"通信量を抑えた画像と音声を使っています。描画の画質は設定から変更できます。"):"軽量版では画像と音声を小さくして読み込みます。";
 by("loadChoice").hidden=!!lightData;
  const swap=by("swapPlayer");
 const next=new URL(location.href);
 if(guest)next.searchParams.delete("guest");else next.searchParams.set("guest","1");
 next.searchParams.delete("watch");next.hash="";
 swap.href=next.href;swap.textContent=guest?"いつもの記録に戻る":"ゲストで始める";
 const topSwitch=by("guestLink");
 topSwitch.href=next.href;
 if(guest||!persistent){
   by("scoreNotice").textContent="記録はこのページ内だけに残ります";
   by("recordInfo").textContent="成績は公開されません。通常・夜行・巨鰐・特急は各1回、途中で修理できます。";
   topSwitch.hidden=!guest;
   if(guest)topSwitch.textContent="通常のプレイに戻る"
 }
 if(guest)by("privacyMode").textContent="ゲストでプレイ中";
 if(!guest&&!persistent)by("privacyMode").textContent="この端末では記録を保存できません";
 function refresh(){
   const dock=entry==="intro";
   for(const b of list("[data-sail]")){
     b.disabled=!playable||!dock;
     b.title=b.disabled?"タイトル画面で準備完了後に選択できます":"このコースを始める"
   }
   for(const option of list("#chartStops [data-leg],#chartStops [data-service],#chartStops .railTools button"))option.disabled=!playable||!dock;
   by("startPractice").hidden=!dock;
   by("startPractice").disabled=!playable;
   by("aboutWait").hidden=playable&&dock;
   by("aboutWait").textContent=!dock?"コース変更とゲストの切り替えはタイトル画面から。":
      by("cover").hasAttribute("data-failed")?"ゲームを開始できません。タイトル画面で再読み込みできます。":"ゲームの準備が終わると、ここからも出発できます。";
   by("assetOptions").hidden=!dock;
   swap.hidden=!dock||!guest&&!persistent;
   by("guestExplain").textContent=!persistent?"名前の登録はできません。成績・切符・設定はこのページを閉じると消えます。":
     "初代と余潮の得点を自動公開します。最初は名無しで、終了後に名前を付けられます。公開しない場合は出発前にゲストへ。";
   if(!swap.hidden)by("guestExplain").textContent+=" 切り替えると再読み込みします。"
 }
 function sheet(name){
   by("manualTitle").textContent=name==="itinerary"?"コースを選ぶ":name==="comfort"?"設定":"遊び方・設定";
   for(const b of list("[data-sheet]")){
     const on=b.dataset.sheet===name;
     b.setAttribute("aria-pressed",String(on));by(b.dataset.sheet).hidden=!on
   }
   if(name==="itinerary")window.tidePort?.refreshRoute?.();
   manual.scrollTop=0;manual.querySelector(".wood").scrollTop=0
 }
 for(const b of list("[data-input]"))b.onclick=()=>{
   input(b.dataset.input);
   window.dispatchEvent(new Event("senari-input"))
 };
 for(const b of list("[data-sheet]"))b.onclick=()=>sheet(b.dataset.sheet);
 for(const b of list("[data-sail]"))b.onclick=()=>{
   if(!playable||entry!=="intro")return;
   manual.close();window.tidePort.depart(b.dataset.sail,b.id==="startPractice")
 };
 for(const room of [manual,theatre]){
   room.querySelector(".close").onclick=()=>room.close();
   room.addEventListener("click",e=>{
     if(e.target!==room)return;
     const r=room.getBoundingClientRect();
     if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)room.close()
   })
 }
 help.onclick=()=>{
   sheet(entry==="paused"?"comfort":"brief");refresh();manual.showModal();manual.scrollTop=0
 };
 by("pickTrip").onclick=()=>{
   if(!playable||entry!=="intro")return;
   sheet("itinerary");refresh();manual.showModal();manual.scrollTop=0;
   by("chartStops").querySelector("[data-sail=whole]").focus({preventScroll:true})
 };
 // Never share the current query string. It can include a private-session
 // switch or local debug and device settings.
 const watch=params.get("watch");
 let format="",notice=0;
 const banner=by("filmStatus");
 function status(text,link=""){
   clearTimeout(notice);
   banner.hidden=!text;banner.textContent=text;
   if(link){
     const field=document.createElement("input");
     field.type="url";field.readOnly=true;field.value=link;
     field.setAttribute("aria-label","共有する映像のリンク");
     banner.appendChild(field);field.focus();field.select()
   }else if(text)notice=setTimeout(()=>{banner.hidden=true},3800)
 }
 // Only the chosen, unpersonalised movie is ever handed to the OS picker.
 // No name, player key, course, copied link or page query is attached.
 const native=by("shareFilm");
 let transfer=null,selection=null;
 function resetShare(){
   transfer?.abort();transfer=null;selection=null;
   native.disabled=false;native.textContent="動画を共有"
 }
 try{
   const probe=new File([new Uint8Array(1)],"Senari17.mp4",{type:"video/mp4"});
   if(navigator.share&&navigator.canShare?.({files:[probe]})){
     native.hidden=false;theatre.classList.add("nativeShare");
     by("copyFilm").textContent="リンクをコピー"
   }
 }catch{}
 native.onclick=async()=>{
   const file=by("saveFilm");
   if(!theatre.open||native.hidden||native.disabled)return;
   const ctl=transfer=new AbortController();
   film.pause();status("");native.disabled=true;
   const timeout=setTimeout(()=>ctl.abort(),45000);
   try{
     if(!selection){
       native.textContent="準備中…";
       const response=await fetch(file.href,{signal:ctl.signal,credentials:"same-origin"});
       if(response.status!==200)throw Error("movie not available");
       const body=await response.blob();
       if(transfer!==ctl||!theatre.open)return;
       if(!body.size||body.size>24000000||!/^video\/mp4(?:;|$)/i.test(body.type))throw Error("invalid movie");
       selection=new File([body],file.download,{type:"video/mp4"});
     }
     const data={files:[selection]};
     if(!navigator.canShare?.(data))throw Error("format");
     if(navigator.userActivation&&!navigator.userActivation.isActive){
       status("動画を用意しました。「動画を共有」をもう一度押して共有先を選んでください。");return
     }
     clearTimeout(timeout);
     await navigator.share(data);
   }catch(e){
     if(transfer===ctl&&theatre.open&&(e.name!=="AbortError"||ctl.signal.aborted)){
       if(e.name==="NotAllowedError"&&selection)status("もう一度「動画を共有」を押すか、MP4を保存してください。");
       else status("動画を共有できませんでした。「MP4を保存」からお試しください。")
     }
   }finally{
     clearTimeout(timeout);
     if(transfer===ctl){transfer=null;native.disabled=false;native.textContent="動画を共有"}
   }
 };
 const startFilm=by("projectFilm"),meter=by("reelLoading"),percent=by("reelPercent");
 let reading=null,movieURL="",directOnly=!window.URL?.createObjectURL||(!window.AudioContext&&!window.OfflineAudioContext);
 function clearFilm(){
   reading?.abort();reading=null;meter.hidden=true;film.pause();
   if(film.hasAttribute("src")){film.removeAttribute("src");film.load()}
   if(movieURL)URL.revokeObjectURL(movieURL);
   movieURL="";resetShare()
 }
 function playFile(){
   if(!theatre.open)return;
   film.controls=true;
   if(film.ended)film.currentTime=0;
   const before=film.src;
   film.play().catch(()=>{
     if(before===film.src&&theatre.open&&!film.error&&film.paused){
       startFilm.hidden=false;film.controls=false
     }
   })
 }
 // The host can answer a Range request with the complete file (200).
 // On Chromium this resets a seek to time zero. Read just the selected
 // cut once and let playback, scrubbing, saving and sharing use that file.
 async function runFilm(){
   if(reading)return;
   startFilm.hidden=true;
   if(film.getAttribute("src")){playFile();return}
   const file=by("saveFilm"),src=by("movieTab").href;
   if(directOnly){film.src=src;playFile();return}
   const ctl=reading=new AbortController();
   native.disabled=true;film.controls=false;
   meter.hidden=false;percent.textContent="映像を読み込んでいます";
   by("filmBar").removeAttribute("value");
   let timeout;
   function watch(){clearTimeout(timeout);timeout=setTimeout(()=>ctl.abort(),28000)}
   try{
     if(!selection){
       watch();
       const r=await fetch(src,{signal:ctl.signal,credentials:"same-origin"});
       if(!r.ok||!r.body)throw Error("movie unavailable");
       const size=Number(r.headers.get("content-length")),reader=r.body.getReader();
       const blocks=[];let bytes=0,last=-1;
       while(true){
         const {value,done}=await reader.read();
         if(done)break;
         watch();
         if(reading!==ctl)return;
         blocks.push(value);bytes+=value.byteLength;
         if(size>0){
           const p=Math.min(100,Math.floor(100*bytes/size));
           if(last!==p){by("filmBar").value=last=p;percent.textContent="映像を読み込み中　"+p+"%"}
         }
       }
       if(!bytes||size&&size!==bytes)throw Error("incomplete movie");
       if(reading!==ctl||!theatre.open)return;
       selection=new File(blocks,file.download,{type:"video/mp4"})
     }
     if(reading!==ctl||!theatre.open)return;
     movieURL=URL.createObjectURL(selection);
     film.src=movieURL;
     file.href=movieURL
   }catch{
     if(reading!==ctl||!theatre.open)return;
     film.src=src
   }finally{
     clearTimeout(timeout);
     if(reading===ctl){meter.hidden=true;reading=null;native.disabled=false}
   }
   playFile()
 }
 startFilm.onclick=runFilm;
 film.addEventListener("play",()=>{startFilm.hidden=true;film.controls=true});
 function chooseFilm(kind,start){
   if(kind!==format||film.error)clearFilm();
   const short=kind==="short",stem=short?"short":"trailer",src="/"+stem+".mp4?v=14";
   const file=by("saveFilm");
   by("movieFail").hidden=true;status("");
   startFilm.removeAttribute('data-replay');startFilm.style.backgroundImage='';
   startFilm.setAttribute('aria-label','紹介映像を再生');
   for(const b of list("[data-film]"))b.setAttribute("aria-pressed",String(kind===b.dataset.film));
   theatre.dataset.shape=kind;
   by("movieTab").href=src;file.href=movieURL||src;
   file.download=short?"Senari17-Short-20s.mp4":"Senari17-Trailer-30s.mp4";
   if(format!==kind||!film.hasAttribute("src")){
     film.pause();film.poster="/"+stem+"-poster.jpg?v=14";
     by("movieCC").src="/"+stem+"-ja.vtt?v=14";
     film.setAttribute("aria-label",short?"潮の終点　巨鰐、夜の水路、落日特急のプレイ映像。縦20秒":"潮の終点　巨鰐、昼と夜の水路、鉄橋と落日特急のプレイ映像。横30秒");
     format=kind;
     if(film.textTracks[0])film.textTracks[0].mode=prefs.subtitles||!prefs.loudness?"showing":"hidden";
   }
   film.volume=prefs.loudness/100;film.muted=prefs.loudness===0;
   if(film.ended&&film.hasAttribute("src"))film.currentTime=0;
   startFilm.hidden=start;film.controls=start&&!!film.getAttribute("src");
   if(start)runFilm();
   theatre.scrollTop=0
 }
 function cinema(kind,play){
   if(!theatre.open)theatre.showModal();
   by("playFromMovie").textContent=entry==="paused"?"一時停止に戻る":entry==="intro"?"ゲームへ":"結果に戻る";
   chooseFilm(kind,play)
 }
 by("teaser").onclick=()=>cinema(format||(matchMedia("(orientation: portrait)").matches?"short":"wide"),true);
 for(const b of list("[data-film]"))b.onclick=()=>chooseFilm(b.dataset.film,true);
 by("playFromMovie").onclick=()=>theatre.close();
 by("copyFilm").onclick=async()=>{
   const url=new URL("/",location.origin);url.searchParams.set("watch",format);
   try{
     await navigator.clipboard.writeText(url.href);
     status("映像のリンクをコピーしました")
   }catch{status("このリンクを選択してコピーしてください。",url.href)}
 };
 film.onerror=()=>{
   if(!theatre.open||!film.hasAttribute("src"))return;
   if(movieURL&&film.src===movieURL){
     directOnly=true;film.src=by("movieTab").href;
     by("saveFilm").href=film.src;
     URL.revokeObjectURL(movieURL);movieURL="";
     playFile();return
   }
   by("movieFail").hidden=false;startFilm.hidden=true;film.controls=true
 };
 film.onended=()=>{
   if(!theatre.open||!film.ended)return;
   film.controls=false;
   startFilm.dataset.replay="true";
   startFilm.setAttribute("aria-label","もう一度再生");
   startFilm.style.backgroundImage='url("'+film.poster+'")';
   startFilm.hidden=false;
   if(document.activeElement===film||document.activeElement===document.body)
     by("playFromMovie").focus({preventScroll:true})
 };
 theatre.addEventListener("close",()=>{
   clearFilm();status("");
   if(new URL(location.href).searchParams.has("watch")){
     const target=new URL(location.href);target.searchParams.delete("watch");
     history.replaceState(history.state,"",target)
   }
   if(!document.activeElement||document.activeElement===document.body)by("teaser").focus({preventScroll:true})
 });
 // Do not compile WebGL programs during playback, even if the viewer
 // opened the trailer halfway through the loading sequence.
 async function clearScreen(){
   while(theatre.open)await new Promise(resolve=>theatre.addEventListener("close",resolve,{once:true}))
 }
 window.tidePort={
   prefs,records,guest,persistent,motion,clearScreen,lightData,startLight,mobileView,resource,
   get keyboardTips(){return keyboardTips},
   mode(s){entry=s;if(manual.open)refresh()},
   ready(){
     playable=true;by("tickets").disabled=false;by("pickTrip").disabled=false;delete by("cover").dataset.loading;by("loadChoice").hidden=true;
     if(manual.open)refresh()
   },
   fail(){playable=false;by("loadChoice").hidden=true;by("cover").dataset.failed="true";refresh()},
   setVolume(value){prefs.loudness=value;sync();save()}
 };
 sync();refresh();
 if(watch==="short"||watch==="wide"||watch==="1")cinema(watch==="short"?"short":"wide",false)
})();
