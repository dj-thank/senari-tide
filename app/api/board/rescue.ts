import { env } from "cloudflare:workers";
import { STORY, standings, currentWeek } from "./standings";
import { validateRescue } from "./rescue-proof";

const keep=30*86400000;
const reply=(data:unknown,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
const expired=()=>reply({error:"departure"},409);
const receiptId=(v:unknown):v is string=>typeof v==="string"&&/^[0-9a-f-]{36}$/.test(v);
export const expireRuns=(now:number)=>env.DB.prepare("DELETE FROM rescue_runs WHERE receipt IN (SELECT receipt FROM rescue_runs WHERE issued<? LIMIT 32)").bind(now-keep);

export async function beginRescue(owner:string,course:number,now:number,connection?:unknown){
  const db=env.DB;
  if(connection!==undefined){
    if(course!==STORY||!receiptId(connection))return expired();
    // Claiming the connection twice can follow a lost response. Never reset
    // its clock or replace the first leg with a different personal best.
    const q="receipt=? AND owner=? AND course=? AND issued>=? AND first_points>0 AND finished=0";
    const args=[connection,owner,STORY,now-keep];
    const items=await db.batch<{first_points:number}>([
      db.prepare("UPDATE rescue_runs SET started=? WHERE "+q+" AND started=0").bind(now,...args),
      db.prepare("SELECT first_points FROM rescue_runs WHERE "+q).bind(...args)
    ]);
    const row=items[1].results[0];
    return row?reply({receipt:connection,first:row.first_points}):expired()
  }
  const receipt=crypto.randomUUID();
  await db.batch([db.prepare("INSERT INTO rescue_runs(receipt,owner,course,issued,started) VALUES(?,?,?,?,?)")
     .bind(receipt,owner,course,now,now),expireRuns(now)]);
  return reply({receipt})
}

export async function postRescue(owner:string,course:number,now:number,receipt:unknown,play:Parameters<typeof validateRescue>[0]){
  if(!receiptId(receipt))return expired();
  const proof=validateRescue(play,course);
  if(!proof)return reply({error:"score"},400);
  const db=env.DB,week=currentWeek(now);
  const {points,downs,cleared,lamps,rescues,duration}=proof;
  const permitted="receipt=? AND owner=? AND course=? AND issued>=? AND started>0 AND started<=?";
  const args=[receipt,owner,course,now-keep,now-Math.max(350,duration-2300)];
  const eligible=permitted+" AND finished=0";
  // One D1 transaction. Never accept a first-leg score, player or aggregate
  // from the sequel client. A replay of a win cannot create next week's row.
  const completed=course===STORY&&cleared===1;
  const writes=[
    db.prepare("INSERT INTO records(owner,course,week,player,points,cleared,downs,lamps,rescues,stamp) "+
      "SELECT owner,course,?,COALESCE((SELECT player FROM records WHERE owner=? LIMIT 1),''),?,?,?,?,?,? FROM rescue_runs WHERE "+eligible+" "+
      "ON CONFLICT(owner,course,week) DO UPDATE SET points=excluded.points,cleared=excluded.cleared,"+
      "downs=excluded.downs,lamps=excluded.lamps,rescues=excluded.rescues,stamp=excluded.stamp "+
      "WHERE excluded.points>records.points OR (excluded.points=records.points AND excluded.cleared>records.cleared)")
      .bind(week,owner,points,cleared,downs,lamps,rescues,now,...args)
  ];
  if(completed)writes.push(db.prepare("INSERT INTO crossing_bests(owner,last_work,week,points,splits,stamp) "+
    "SELECT owner,2,?,first_points+?,json_array(first_points,?),? FROM rescue_runs WHERE "+eligible+" AND first_points>0 "+
    "ON CONFLICT(owner,last_work,week) DO UPDATE SET points=excluded.points,splits=excluded.splits,stamp=excluded.stamp "+
    "WHERE excluded.points>crossing_bests.points").bind(week,points,points,now,...args));
  if(cleared)writes.push(db.prepare("UPDATE rescue_runs SET finished=?,result=? WHERE "+eligible).bind(now,points,...args));
  writes.push(db.prepare("SELECT first_points,finished,result FROM rescue_runs WHERE "+permitted).bind(...args));
  const batch=await db.batch<{first_points:number;finished:number;result:number}>(writes);
  const run=batch[batch.length-1].results[0];
  if(!run||run.finished&&(!cleared||run.result!==points))return expired();
  return reply({...await standings(owner,course,false),improved:!!batch[0].meta.changes,
    ...(completed&&run.first_points>0?{crossing:{first:run.first_points,second:points,points:run.first_points+points}}:{})})
}
