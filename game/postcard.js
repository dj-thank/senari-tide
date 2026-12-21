// The share sheet never receives a room, session, replay or private URL.
// No third-party SDK or network request is needed to preview a score.
window.tideShare=(()=>{
 "use strict";
 const el=id=>document.getElementById(id),box=el('postcard'),canvas=el('pcImage');
 const publicHome=new URL('/',location.origin).href;
 const onSite=location.protocol==='https:'&&!['localhost','127.0.0.1'].includes(location.hostname);
 const fmt=n=>Number(n).toLocaleString('ja-JP');
 const valid=n=>Number.isSafeInteger(n)&&n>=0;
 const path=(s)=>{
   const period=s.week?'&span=week':'';
   if(s.work==='series')return onSite&&(s.id===8||s.id===1002)?'?board='+s.id+period:'';
   if(s.work==='first'&&onSite&&(s.kind==='place'||s.kind==='leaders')&&valid(s.id)&&s.id<=7)return '?board='+s.id+period;
   if(s.work==='yocho'){
     // The private player must not send followers to its loopback address.
     return onSite&&[2,3,4,5,6,7].includes(s.id)?'?trip=rail&story='+s.id+(s.board?'&board='+s.board+period:''):''
   }
   return ({3:'?trip=night',4:'?trip=fang',5:'?trip=rail'})[s.id]||''
 };
 const url=s=>publicHome+path(s);
 const local=onSite?'':'このPC内・';
 const title=s=>s.work==='yocho'?'潮の終点 余潮':'潮の終点';
 const unit=s=>s.pair?'組':'人';
 const time=s=>s.week?'今週'+(s.weekStart?'（'+new Date(s.weekStart+32400000).toISOString().slice(5,10).replace('-','/')+'〜）':''):'歴代';
 const standing=s=>local+time(s);
 const place=s=>s.place+'位'+(s.count?'（'+fmt(s.count)+unit(s)+'中）':'');
 const mode=s=>[s.label,s.level].filter(Boolean).join('・');
 const linkTitle=s=>s.work==='yocho'&&!onSite?'初代はこちら ↓':'';
 function copyText(s,nick=''){
   const head='『'+title(s)+'』';
   const label=mode(s);
   let line;
   const score=fmt(s.points)+(s.unit||'点');
   const who=nick?nick+'　':'';
   if(s.kind==='game')line=head+' 舟から最終列車へ。\n巨大ワニと大蛾を振り切って、夕凪駅まで行ける？';
   else if(s.kind==='leaders')line=head+label+'　'+standing(s)+'ランキング\n'+s.leaders.map((v,i)=>(i+1)+'位 '+fmt(v)+(s.unit||'点')).join(' ／ ')+'\nこの記録、超えられる？';
   else if(s.kind==='place')line=head+label+'\n'+who+score+'　'+standing(s)+' '+place(s)+'！';
   else {
     const v=s.kind==='best'?'自己ベスト':s.win?'クリア！':'今回の記録';
     line=head+label+'　'+v+'\n'+who+(s.pair?'合計 ':'')+score;
     if(s.place)line+='　'+standing(s)+' '+place(s);
     else if(s.extra)line+='　'+s.extra;
   }
   return [line,'#潮の終点',linkTitle(s)].filter(Boolean).join('\n');
 }
 function format(s,name=''){return copyText(s,name)+'\n'+url(s)}
 function record(base,row){
   if(!row||!row.mine||!valid(row.points)||!valid(row.place)||!row.place)return null;
   return {...base,kind:'place',tab:base.pair?'ペアの順位':'自分の順位',points:row.points,place:row.place,
     count:valid(row.participants)&&row.participants>=row.place?row.participants:0}
 }
 const game={kind:'game',tab:'ゲーム紹介',art:'rail',label:'瀬鳴島・水没線 17'};
 function board(base,rows,showTop=true){
   const mine=record(base,rows.find(r=>r.mine)),options=[];
   if(mine)options.push(mine);
   const podium=rows.slice(0,3);
   if(showTop&&podium.length&&podium.every((r,i)=>r.place===i+1&&valid(r.points)))options.push({
     ...base,kind:'leaders',tab:'上位の得点',name:'',leaders:podium.map(r=>r.points)
   });
   options.push({...game,id:undefined});return options
 }
 function round(base,play,row){
   const rank=record(base,row);
   const same=rank&&rank.points===play.points;
   const options=[{...(same?rank:base),kind:'play',tab:'今回の得点',points:play.points,win:!!play.won}];
   // A lower-scoring run does not inherit a previous personal best's rank.
   if(rank&&!same)options.push(rank);
   return options
 }
 function paint(s,nick,img){
   canvas.width=1200;canvas.height=630;
   const g=canvas.getContext('2d');
   if(!g)return false;
   const ink='#062927',light='#fff7da',gold='#ffd17d',mist='#bbe0d0';
   const sans='"Yu Gothic","Hiragino Kaku Gothic ProN",Meiryo,sans-serif';
   const serif='"Yu Mincho","Hiragino Mincho ProN","MS PMincho",serif';
   const latin='"Arial Black","Arial",sans-serif';
   function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
   function type(t,x,y,size,c=light,max=1000,face=sans,weight=700,align='left'){
     g.shadowColor='rgba(0,8,7,.60)';g.shadowBlur=5;g.shadowOffsetY=1;
     g.textAlign=align;g.fillStyle=c;g.font=weight+' '+size+'px '+face;
     g.fillText(t,x,y,max);return Math.min(max,g.measureText(t).width)
   }
   const wash=g.createLinearGradient(0,0,1200,0);
   wash.addColorStop(0,'#021a1aec');wash.addColorStop(.27,'#031e1dde');wash.addColorStop(.53,'#051d20a5');wash.addColorStop(.82,'#09201916');wash.addColorStop(1,'#09201900');
   rect(0,0,1200,630,ink);
   if(img?.naturalWidth){
     const k=Math.max(1200/img.naturalWidth,630/img.naturalHeight);
     const w=img.naturalWidth*k,h=img.naturalHeight*k;
     g.drawImage(img,(1200-w)/2,(630-h)*.36,w,h)
   }
   rect(0,0,1200,630,wash);
   const shade=g.createLinearGradient(0,225,0,630);
   shade.addColorStop(0,'#031a1b00');shade.addColorStop(.35,'#031b1c3c');shade.addColorStop(1,'#001717c9');rect(0,225,1200,405,shade);
   rect(0,0,1200,9,gold);
   rect(53,57,48,4,gold);
   type('瀬鳴島鉄道    /    SENARI    17',119,68,26,gold,558);
   type('潮の終点',48,172,88,light,486,serif,850);
   if(s.work==='yocho'){
     g.save();g.translate(450,86);g.rotate(.067);g.strokeStyle=gold;g.lineWidth=3;g.strokeRect(0,0,56,99);
     type('余',9,41,37,gold,41,serif);type('潮',9,85,37,gold,41,serif);g.restore()
   }
   if(s.kind==='game'){
     type('舟から、最終列車へ。',52,335,64,gold,720,serif);
     type('夕凪駅まで、逃げ切れるか。',55,417,40,light,673);
   }else{
     type(mode(s),55,245,38,light,742);
     if(s.kind==='leaders'){
       type(standing(s)+'ランキング',55,309,35,gold,742);
       s.leaders.forEach((n,i)=>{
         const y=378+i*62;type((i+1)+' 位',58,y,34,i===0?gold:mist,100);
         const m=type(fmt(n),161,y,57,light,509,latin,850);
         type(s.unit||'点',177+m,y-1,29,gold,80)
       })
     }else{
       const m=type(fmt(s.points),50,388,139,gold,635,latin,900);
       type(s.unit||'点',m+67,382,48,light,88);
       const tagline=s.place?standing(s)+' '+place(s):s.kind==='best'?'自己ベスト':
           [s.win?'クリア':'プレイ記録',s.extra].filter(Boolean).join('　／　');
       type(tagline,56,477,44,light,847)
     }
   }
   rect(0,546,1200,84,'#061f20ef');
   rect(0,546,1200,2,'#e0d5a86b');
   type(nick?'乗船名  '+nick:s.kind==='game'?'小浦　→　黒鉄の瀬　→　雨代　→　夕凪':s.work==='series'?s.id===8?'シリーズ　／　採用ポイント':'完全踏破　／　全線乗り継ぎ':s.work==='yocho'?(onSite?'救難列車　／　水没線':'救難列車　／　先行プレイ'):s.pair?'ふたり乗車券　／　合計点':'瀬鳴島　／　乗務記録',54,601,29,light,812);
   type('#潮の終点',1145,601,33,gold,281,sans,750,'right');
   return true
 }
 let entries=[],selection=0,version=0,file=null,opener=null;
 function fit(){
   if(!box.open)return;
   const draft=el('pcDraft');
   draft.style.height='1px';draft.style.height=(draft.scrollHeight+3)+'px'
 }
 window.addEventListener('resize',fit,{passive:true});
 const say=v=>{el('pcStatus').textContent=v};
 function render(){
   const token=++version,s=entries[selection];
   const nickname=s.name&&s.name!=='名無し'&&!s.pair&&s.kind!=='leaders'&&s.kind!=='game'?s.name:'';
   el('pcOpt').hidden=!nickname;
   const name=el('pcNamed').checked?nickname:'';
   const text=copyText(s,name),preview=format(s,name);
   const intent=new URL('https://x.com/intent/tweet');
   intent.searchParams.set('text',text);intent.searchParams.set('url',url(s));
   el('pcX').href=intent.href;
   const draft=el('pcDraft');
   draft.value=preview;draft.scrollTop=0;fit();
   canvas.setAttribute('aria-label',text);
   for(const [i,b] of Array.from(el('pcTabs').children).entries())b.setAttribute('aria-pressed',String(i===selection));
   say('');el('pcSave').disabled=true;file=null;
   const art=s.art||(({3:'night',4:'fang',5:'rail',6:'rail',7:'rail'})[s.id]||'launch');
   const img=new Image();
   const done=image=>{
     if(token!==version||!box.open)return;
     try{
       if(!paint(s,name,image))return;
       canvas.toBlob(blob=>{
         if(token!==version||!box.open||!blob)return;
         file=blob;el('pcSave').disabled=false
       },'image/png')
     }catch{say('画像を作れませんでした。投稿文はそのまま使えます。')}
   };
   try{paint(s,name,null)}catch{}
   img.onload=()=>done(img);img.onerror=()=>done(null);
   img.src='/'+(['night','launch','fang','rail','departure'].includes(art)?art:'launch')+'.jpg'
 }
 function open(options,source){
   if(!options?.length||box.open)return;
   entries=options;selection=0;opener=source||document.activeElement;
   const tabs=el('pcTabs');tabs.replaceChildren();tabs.hidden=options.length<2;
   el('pcNamed').checked=false;el('pcMore').hidden=typeof navigator.share!=='function';
   options.forEach((s,i)=>{
     const b=document.createElement('button');b.type='button';b.textContent=s.tab;
     b.onclick=()=>{selection=i;el('pcNamed').checked=false;render()};tabs.appendChild(b)
   });
   box.showModal();box.scrollTop=0;render()
 }
 function close(){
   if(box.open||!entries.length)return;
   version++;entries=[];file=null;el('pcNamed').checked=false;canvas.width=canvas.height=1;
   canvas.removeAttribute('aria-label');el('pcDraft').value='';el('pcX').removeAttribute('href');
   if(opener?.isConnected)opener.focus({preventScroll:true});
   opener=null
 }
 function dismiss(){box.close();close()}
 el('pcClose').onclick=dismiss;
 box.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
 box.addEventListener('close',close);
 box.addEventListener('click',e=>{
   if(e.target!==box)return;
   const r=box.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()
 });
 el('pcNamed').onchange=render;
 el('pcCopy').onclick=async()=>{
   const v=version,draft=el('pcDraft');
   try{await navigator.clipboard.writeText(draft.value);if(v===version)say('投稿文とリンクをコピーしました。')}
   catch{if(v===version){draft.focus();draft.select();say('選択された投稿文を手動でコピーしてください。')}}
 };
 el('pcSave').onclick=()=>{
   if(!file)return;
   const a=document.createElement('a');a.download='潮の終点-'+(entries[selection].kind==='leaders'?'ランキング':'乗務記録')+'.png';
   const path=URL.createObjectURL(file);a.href=path;a.click();setTimeout(()=>URL.revokeObjectURL(path),30000);
   say('画像はXの投稿画面で添付できます。')
 };
 el('pcMore').onclick=async()=>{
   const token=version,s=entries[selection],name=el('pcNamed').checked&&!el('pcOpt').hidden?s.name:'';
   const data={title:title(s),text:copyText(s,name),url:url(s)};
   try{
     if(file&&typeof File==='function'&&navigator.canShare){
       const files=[new File([file],'潮の終点-乗務記録.png',{type:'image/png'})];
       if(navigator.canShare({...data,files}))data.files=files
     }
     await navigator.share(data)
   }catch(e){if(token===version&&e.name!=='AbortError')say('共有できませんでした。「文をコピー」も使えます。')}
 };
 function pad(dir,edge,scroll){
   if(!box.open)return false;
   if(scroll)box.scrollTop+=scroll;
   const active=document.activeElement,all=Array.from(box.querySelectorAll('button,a[href],input')).filter(b=>!b.disabled&&b.getClientRects().length);
   const i=all.indexOf(active);
   if(edge&4)dismiss();
   else if(dir&&all.length)all[(Math.max(0,i)+dir+all.length)%all.length].focus();
   else if(edge&3&&i>=0)active.click();
   return true
 }
 return {open,round,board,record,format,game,pad}
})();
