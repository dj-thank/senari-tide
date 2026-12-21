import {env} from 'cloudflare:workers';
import {nickname} from '../board/validate';
import {crewRules} from '../../../game/crewRules';
import {crewClassic} from '../../../game/crewClassic';
// Keep rooms opened by older tabs on their original course through a deployment.
const rulebook=r=>r.v===21?crewRules:crewClassic;

const reply=(obj,status=200)=>Response.json(obj,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
const fail=(error,status=400)=>reply({error},status);
const id=()=>crypto.randomUUID();
async function hash(key){
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('crew-20/'+key));
 return Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('')
}
const ttl=600000;
function bot(){return {name:'凪 AI',id:'bot',bot:true,share:true,ready:true,seen:0,seq:0}}
function reset(r,now){
 r.recorded=false;r.round=id();r.start=now;r.updated=now;r.s=rulebook(r).fresh();r.ai=r.p.some(p=>p.bot);r.aims=[[.33,.5,0],[.67,.5,0]];r.cues=[];r.away=[];
 for(const p of r.p){p.seq=0;p.gone=false;p.departed=false;p.again=false;p.seen=now}
}
function view(r,seat,now){
 return reply({v:r.v||20,recorded:!!r.recorded,left:!!r.p[1-seat]?.departed,code:r.code,seat,now,round:r.round,start:r.start,s:r.s,ai:r.ai,away:r.away,aims:r.aims,cues:r.cues,
    names:r.p.map(p=>p.name),ready:r.p.map(p=>p.ready),again:r.p.map(p=>!!p.again),bot:r.p.some(p=>p.bot),
    publish:r.p.length===2&&r.p.every(p=>p.share),ack:r.p[seat].seq,open:r.open})
}
// Only a recorded round, checked against its two current seats, can identify
// a personal result. Return the rank of that team's best, never a raw team ID.
async function teamStandings(db,ai,reference){
 const list=await db.prepare(
   'WITH chosen AS (SELECT *,ROW_NUMBER() OVER(PARTITION BY crew ORDER BY total DESC,stamp ASC,voyage ASC) AS pick FROM duo_results WHERE bot=?), '+
   'ranked AS (SELECT *,ROW_NUMBER() OVER(ORDER BY total DESC,stamp ASC,crew ASC) AS place,COUNT(*) OVER() AS participants FROM chosen WHERE pick=1), '+
   'tagged AS (SELECT first,second,total,stamp,place,participants,CASE WHEN crew=(SELECT crew FROM duo_results WHERE voyage=?) THEN 1 ELSE 0 END AS mine FROM ranked) '+
   'SELECT * FROM tagged WHERE place<=30 OR mine=1 ORDER BY place'
 ).bind(ai,reference).all();
 return reply({rows:list.results})
}
export async function GET(request){
 const ai=new URL(request.url).searchParams.get('ai')==='1'?1:0;
 try{
  return await teamStandings(env.DB,ai,'')
 }catch{return fail('ランキングを取得できません',503)}
}
export async function POST(request){
 if(!request.headers.get('content-type')?.startsWith('application/json')||request.headers.get('sec-fetch-site')==='cross-site')return fail('形式が異なります',403);
 const raw=await request.text();if(raw.length>5000)return fail('データ量を確認してください');
 let b;try{b=JSON.parse(raw)}catch{return fail('入力を確認してください')}
 if(!b||typeof b.key!=='string'||!/^[a-f0-9]{64}$/.test(b.key))return fail('乗船券を確認してください');
 const uid=await hash(b.key),db=env.DB,mode=b.mode;
 const create=['host','quick','ai'].includes(mode);
 const me={name:nickname(b.name),share:b.share===true,id:uid,seen:Date.now(),seq:0,ready:false};
 if(me.share&&/^[a-f0-9]{64}$/.test(b.member||''))me.member=await hash('ranking/'+b.member);
 if((create||mode==='join')&&!me.name)return fail('名前は日本語・英数字など12文字以内で入力してください');
 if(!create&&!/^\d{6}$/.test(b.code))return fail('部屋番号は6桁です');
 try{
  if(create){
   const now=Date.now();
   await db.prepare('DELETE FROM duo_rooms WHERE expires<=?').bind(now).run();
  }
  for(let attempt=0;attempt<8;attempt++){
   const now=Date.now();
   let row=null;
   if(mode==='quick')row=await db.prepare('SELECT code,body,version FROM duo_rooms WHERE match=1 AND expires>? ORDER BY expires LIMIT 1').bind(now).first();
   if(create&&!row){
     const code=String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000);
     const r={code,p:[me],v:b.v===21?21:20,created:now,open:mode==='quick',lobby:mode==='quick'};
     if(mode==='ai'){r.p.push(bot());me.ready=true;reset(r,now)}
     const condition=r.open?' AND NOT EXISTS(SELECT 1 FROM duo_rooms WHERE match=1 AND expires>?)':'';
     const args=[code,+r.open,now+(r.open?14000:ttl),JSON.stringify(r),now];if(r.open)args.push(now);
     const q=await db.prepare('INSERT OR IGNORE INTO duo_rooms(code,version,match,expires,body) SELECT ?,1,?,?,? WHERE (SELECT count(*) FROM duo_rooms WHERE match IN (0,1) AND expires>?)<100'+condition).bind(...args).run();
     if(q.meta.changes)return view(r,0,now);
     continue
   }
   if(!row)row=await db.prepare('SELECT body,version FROM duo_rooms WHERE code=? AND expires>?').bind(b.code,now).first();
   if(!row)return fail('部屋が見つかりません。番号か有効期限をご確認ください',404);
   const r=JSON.parse(row.body);
   let seat=r.p.findIndex(p=>p.id===uid);
   if(mode==='standing'){
     if(seat<0||!r.s?.done||!r.recorded||!r.p.every(k=>k.share)||r.round!==b.round)return fail('このペアの記録を確認できません',409);
     return await teamStandings(db,+r.ai,r.round)
   }
   if(seat<0){
    if(!['join','quick'].includes(mode)||r.p.length!==1||r.s)return fail('この部屋は満席か出発済みです',409);
    seat=1;r.p.push(me);if(b.v!==21)r.v=20;r.lobby=!!r.open;r.open=false
   }
   const p=r.p[seat];
   if(!r.s){
     if(mode==='leave'){
       if(r.p.length===1||(!seat&&!r.lobby)){
         const g=await db.prepare('DELETE FROM duo_rooms WHERE code=? AND version=?').bind(r.code,row.version).run();
         if(!g.meta.changes)continue;
         return reply({left:true})
       }
       r.p.splice(seat,1);r.p[0].ready=false;r.open=!!r.lobby
     }
     if(mode==='bot'&&seat===0&&r.p.length===1){r.p.push(bot());r.open=false;p.ready=true}
     if(mode==='ready')p.ready=true;
     if(mode!=='leave')p.seen=now;
     if(r.p.length===2&&r.p.every(k=>k.ready&&now-k.seen<12000||k.bot))reset(r,now);
     else if(r.p.length===2&&now-r.p[1-seat].seen>17000){
       r.p=[p];seat=0;p.ready=false;r.open=!!r.lobby
     }
   }else{
     if(mode==='join')return view(r,seat,now);
     if(b.round!==r.round)return view(r,seat,now);
     const other=r.p[1-seat],rules=rulebook(r);
     if(!r.s.done){
       // A hidden, disconnected or departed seat is temporarily driven by AI.
       const absent=idx=>r.p[idx].bot||r.p[idx].gone||now-r.p[idx].seen>4000;
       if(!Number.isSafeInteger(b.seq)||b.seq<=p.seq)return view(r,seat,now);
       p.seq=b.seq;
       const expiry=r.p.map(k=>k.bot||k.gone?0:k.seen+4000);
       for(const stop of [...expiry,now].sort((a,b)=>a-b)){
         if(stop<=r.updated||stop>now||r.s.done)continue;
         const bots=[0,1].filter(i=>expiry[i]<=r.updated);
         if(bots.length&&stop-r.start>3000)r.ai=true;
         rules.advance(r.s,stop-r.updated,bots,r.aims);r.updated=stop
       }
       if(mode==='leave'||mode==='away'){p.gone=true;p.departed=mode==='leave';r.ai=true}
       else {p.gone=false;p.departed=false;p.seen=now}
       r.away=[0,1].map(i=>!!absent(i));
       if(!r.s.done&&mode==='sync'){
         if(Array.isArray(b.aim)&&b.aim.length===3&&b.aim.every(v=>Number.isFinite(v)&&Math.abs(v)<=3))r.aims[seat]=b.aim;
         if(Array.isArray(b.actions))for(const cmd of b.actions.slice(0,18)){
           if(!Array.isArray(cmd))continue;
           if(cmd[0]==='call'&&[1,2,3].includes(cmd[1])&&now-(p.called||0)>1100){
             p.called=now;r.cues[seat]=[cmd[1],r.s.u]
           }else rules.strike(r.s,seat,cmd)
         }
       }
     }else if(mode==='again'){
       p.again=true;p.seen=now;p.gone=p.departed=false;
       if(other.bot||other.again)reset(r,now)
     }else if(mode==='leave'){p.again=false;p.gone=p.departed=true}
     else return view(r,seat,now)
   }
   const done=!!r.s?.done;
   const retired=done||!!r.s&&r.p.every(k=>k.bot||k.departed);
   const tookPart=r.v!==21||r.p.every((k,i)=>k.bot||r.s?.human[i]>0);
   const publish=done&&tookPart&&!r.recorded&&r.p.every(k=>k.share);
   if(publish)r.recorded=true;
   const expires=r.open?Math.min(now+14000,r.created+ttl):!r.s?r.created+ttl:retired?now+180000:r.start+ttl;
   const body=JSON.stringify(r);
   const update=db.prepare('UPDATE duo_rooms SET body=?,version=version+1,match=?,expires=? WHERE code=? AND version=?').bind(body,retired?2:+r.open,expires,r.code,row.version);
   let result;
   if(publish){
     const [a,c]=r.p;
     const team=await hash([a.member||a.id,c.member||c.id].sort().join('/'));
     // Only the winner of the room version check can record this exact result.
     const insert=db.prepare('INSERT OR IGNORE INTO duo_results(voyage,crew,first,second,bot,total,stamp) SELECT ?,?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM duo_rooms WHERE code=? AND version=? AND body=?)').bind(r.round,team,a.name,c.name,+r.ai,r.s.point[0]+r.s.point[1]+r.s.bonus,now,r.code,row.version+1,body);
     [result]=await db.batch([update,insert])
   }else result=await update.run();
   if(!result.meta.changes)continue;
   if(mode==='leave')return reply({left:true});
   return view(r,seat,now)
  }
  return fail('混雑しています。少し待ってからお試しください',503)
 }catch{return fail('通信を再試行してください',503)}
}
