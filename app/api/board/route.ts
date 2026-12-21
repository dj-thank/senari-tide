import { env } from "cloudflare:workers";
import { nickname,validate } from "./validate";

import { validBoard,readOnly,standings,currentWeek,isRescue,STORY } from "./standings";
import { beginRescue,postRescue,expireRuns } from "./rescue";
const ttl=4*3600000;
const headers={"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"};
const out=(v:unknown,status=200)=>Response.json(v,{status,headers});
const fail=(error:string,status=400)=>out({error},status);
async function ownerHash(key:string){
  const bytes=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("senari-17/"+key));
  return Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,"0")).join("");
}
export async function GET(request:Request){
  const query=new URL(request.url).searchParams;
  const kind=query.get("course")??"0";
  if(!/^(?:0|[1-9]\d{0,3})$/.test(kind)||!validBoard(Number(kind)))return fail("course");
  try{return out(await standings("",Number(kind),query.get("span")==="week",query.get("page"),query.get("q")))}
  catch{return fail("offline",503)}
}

export async function POST(request:Request){
  if(!/^application\/json(?:;|$)/i.test(request.headers.get("content-type")||""))return fail("json",415);
  if(request.headers.get("sec-fetch-site")==="cross-site")return fail("origin",403);
  if(Number(request.headers.get("content-length"))>196608)return fail("size",413);
  let data;
  try{
    const body=await request.text();
    if(body.length>196608)return fail("size",413);
    data=JSON.parse(body);
    if(data?.course!==6&&!isRescue(data?.course)&&body.length>49152)return fail("size",413)
  }catch{return fail("json")}
  if(!data||typeof data.key!=="string"||!/^[a-f0-9]{64}$/.test(data.key))return fail("browser");
  const {action,course}=data;
  if(!validBoard(course)||readOnly(course)&&action!=="read"&&action!=="remove"&&action!=="rename")return fail("course");
  const owner=await ownerHash(data.key),db=env.DB,now=Date.now();
  const weekly=data.span==="week";
  try {
    if(action==="read")return out(await standings(owner,course,weekly,data.page,data.q));
    if(action==="begin"){
      if(isRescue(course))return await beginRescue(owner,course,now,data.connection);
      const receipt=crypto.randomUUID();
      const open=db.prepare(
        "INSERT INTO sailings(owner,course,receipt,departed,submitted) VALUES(?,?,?,?,0) "+
        "ON CONFLICT(owner,course) DO UPDATE SET receipt=excluded.receipt,departed=excluded.departed,submitted=0"
      ).bind(owner,course,receipt,now);
      const expire=db.prepare("DELETE FROM sailings WHERE rowid IN(SELECT rowid FROM sailings WHERE departed<? LIMIT 64)").bind(now-ttl);
      await db.batch([open,expire]);
      return out({receipt})
    }
    if(action==="remove"){
      await db.batch([db.prepare("DELETE FROM records WHERE owner=?").bind(owner),
        db.prepare("DELETE FROM sailings WHERE owner=?").bind(owner),
        db.prepare("DELETE FROM rescue_runs WHERE owner=?").bind(owner),
        db.prepare("DELETE FROM crossing_bests WHERE owner=?").bind(owner)]);
      return out({removed:true})
    }
    // The automatic request cannot set a name. Load the name inside the
    // same transaction as the score, including if another tab just renamed it.
    const auto=action==="auto";
    const player=auto?null:nickname(data.name);
    if(!auto&&!player)return fail("nickname");
    if(action==="rename"){
      const changed=await db.prepare("UPDATE records SET player=? WHERE owner=?").bind(player,owner).run();
      if(!changed.meta.changes)return fail("missing",409);
      return out(await standings(owner,course,weekly))
    }
    if(!auto&&action!=="submit")return fail("action");
    if(isRescue(course)){
      if(!auto)return fail("action");
      return await postRescue(owner,course,now,data.receipt,data.play)
    }
    const proof=validate(data.play,course);
    if(!proof||data.play.course!==course||typeof data.receipt!=="string"||data.receipt.length!==36)return fail("score");
    const {points,downs,cleared,lamps,rescues,duration}=proof;
    const week=currentWeek();
    // Without a recent, matching departure no public row can be created.
    // Re-submission is idempotent, and a repair may still improve the same run.
    // A tab opened before the dodge cap may have already sent a loss.
    // Compare the verified on-screen totals on this short-lived ticket,
    // so a later repair is still monotonic across the release. Rankings
    // and the onward ticket below use only the re-priced score.
    const submitted=data.play.points;
    const permitted="owner=? AND course=? AND receipt=? AND departed BETWEEN ? AND ? AND submitted<=?";
    const args=[owner,course,data.receipt,now-ttl,now-Math.max(5000,duration-2200),submitted];
    const connection=course===6&&cleared===1;
    const result=await db.batch([
      db.prepare("UPDATE sailings SET submitted=? WHERE "+permitted).bind(submitted,...args),
      db.prepare("INSERT INTO records(owner,course,week,player,points,cleared,downs,lamps,rescues,stamp) "+
        "SELECT owner,course,?,COALESCE(?,(SELECT player FROM records WHERE owner=? LIMIT 1),''),?,?,?,?,?,? FROM sailings WHERE "+permitted+" "+
        "ON CONFLICT(owner,course,week) DO UPDATE SET player=excluded.player,points=excluded.points,cleared=excluded.cleared,"+
        "downs=excluded.downs,lamps=excluded.lamps,rescues=excluded.rescues,stamp=excluded.stamp "+
        "WHERE excluded.points>records.points OR (excluded.points=records.points AND excluded.cleared>records.cleared)"
      ).bind(week,player,owner,points,cleared,downs,lamps,rescues,now,...args),
      ...(connection?[db.prepare(
        "INSERT OR IGNORE INTO rescue_runs(receipt,owner,course,issued,started,first_points) "+
        "SELECT receipt,owner,?,?,0,? FROM sailings WHERE "+permitted
      ).bind(STORY,now,points,...args),expireRuns(now)]:[]),
      ...(auto?[]:[db.prepare("UPDATE records SET player=? WHERE owner=? AND player<>? AND EXISTS(SELECT 1 FROM sailings WHERE "+permitted+")")
        .bind(player,owner,player,...args)])
    ]);
    if(!result[0].meta.changes)return fail("departure",409);
    return out({...await standings(owner,course,weekly),improved:!!result[1].meta.changes,...(connection?{connection:{receipt:data.receipt,points,issued:now}}:{})})
  } catch {
    return fail("offline",503)
  }
}
