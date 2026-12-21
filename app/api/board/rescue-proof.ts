import {stops,timetable} from "./timetable";

type Run={course:number,points:number,hp:number,won:boolean,duration:number,position:number,events:number[]};
const whole=(v:number,max:number)=>Number.isSafeInteger(v)&&v>=0&&v<=max;
const enemy=new Set([115,269,385,430]);
const pickups=new Set([500,175,200,450]);

// Two safe integers per action: elapsed ms + event, script ms + target + chain.
// The two clocks differ during a whistle, a boss transition and a restart.
// Validate the schedule, life and item budgets and reprice each action. This
// is a plausibility check, not a claim of fully authoritative client physics.
export function validateRescue(play:Run,course:number){
  if(!play||course!==play.course||typeof play.won!=="boolean"||
    !whole(play.points,1500000)||!whole(play.duration,1800000)||!whole(play.position,800000)||
    !Array.isArray(play.events)||play.events.length>14500||play.events.length%2!==0)return null;
  const id=course%10, level=Math.floor((course-100)/10),aid=level===1, hard=level===2;
  const {actors,end,hp,fights}=timetable[id];
  const limit=hp+(aid?5:hard?-3:0),events=play.events;
  if(!whole(play.hp,limit)||play.duration<500||play.position>end+150)return null;
  let hull=limit,total=0,downs=0,lamps=0,rescues=0,clasps=0,boss=0,plates=0,damage=0,guard=0;
  let prev=0,at=0,lastKill=-10000,chain=0,shift=0,runStart=-1,packBonus=0,docks=0;
  let deadline=0,skipped=0,escorted=false,claspSkip=false,actions=0;
  const hit=new Set<number>(),scratches=new Map<number,number>(),waves=new Set<number>();
  const actionCaps=new Map<number,number>();
  const targetHP=fights.map(f=>f.slice(3).map((n,j)=>Math.round(n*(aid?.698:hard?(j===2?1.317:1.35):(j===2?1.133:1.18)))));
  function allowed(value:number,max:number){
    const count=(actionCaps.get(value)||0)+1;actionCaps.set(value,count);return count<=max;
  }
  for(let j=0;j<events.length;j+=2){
    const left=events[j],right=events[j+1];
    if(!whole(left,180000099999)||!whole(right,80000100000))return null;
    const ms=Math.floor(left/100000),code=left%100000,pos=Math.floor(right/100000);
    const actor=Math.floor(right%100000/100)-1,seq=right%100;
    if(ms<prev||ms>play.duration||pos<at||pos>play.position||seq>17)return null;
    // Only crossing a defeated boss or the last gate can advance story time.
    if(code===20011){
      if(![6,7].includes(id)||boss<1||skipped>=boss||pos!==fights[boss-1][1]||ms<deadline+2490)return null;
      skipped=boss;shift+=Math.max(0,pos-at-(ms-prev));chain=0;lastKill=-10000;
    }else if(code===20012){
      if(id!==6||clasps!==3||pos!==493490||claspSkip)return null;
      shift+=Math.max(0,pos-at-(ms-prev));claspSkip=true;
    }else if(pos-at>ms-prev+3)return null;
    if(pos>ms+shift+100||pos> end+150||ms>pos*2.04+4000)return null;
    prev=ms;at=pos;
    if(code>=20000){
      if(seq||actor!==-1)return null;
      if(code===20011||code===20012)continue;
      if(code===20010){
        const permitted=id===6?stops.slice(1):id===3?[42500,95650]:id===2?[56850]:[];
        if(pos<=runStart||!permitted.includes(pos)||!hull||pos===481000&&boss!==3)return null;
        if(id===6&&((pos>=120000&&boss<1)||(pos>=265000&&boss<2)))return null;
        runStart=pos;rescues++;chain=0;lastKill=-10000;
        hull=Math.max(hull,Math.ceil(limit*.76));guard=ms+1048;
        continue;
      }
      if(code<20001||code>20004||ms<guard||ms<1048||!hull)return null;
      hull=Math.max(0,hull-(code-20000));guard=ms+568;chain=0;
      continue;
    }
    if(++actions>ms/19+35)return null;
    let kill=false;
    if(actor>=0){
      const row=actors[actor];
      if(!row||hit.has(actor))return null;
      const [open,span,price,strength,squad]=row;
      if(pos+3<open||pos>open+span+1000||open+2<runStart)return null;
      if(code===12){
        if(!enemy.has(price))return null;
        const maxHits=strength+(aid?0:price===115?Number(actor%(hard?4:8)===3):
             price===385?(hard?4:2):price===430?(hard?3:1):hard?2:1);
        const n=(scratches.get(actor)||0)+1;
        if(n>=maxHits)return null;
        scratches.set(actor,n);
      }else if(code===price){
        hit.add(actor);kill=enemy.has(code);
        if(!kill&&!pickups.has(code))return null;
        if(code===500){lamps++;if(lamps%3===0)hull=Math.min(limit,hull+2)}
        if(code===200)hull=Math.min(limit,hull+(hard?2:3));
        if(code===450)clasps++;
        if(squad&&kill)packBonus=squad;else packBonus=0;
      }else return null;
    }else if(code===480){
      if(!packBonus||waves.has(packBonus)||actors.some((a,k)=>a[4]===packBonus&&a[0]+2>=runStart&&!hit.has(k)))return null;
      waves.add(packBonus);packBonus=0;
    }else if(id===6&&code>=629&&code<=3145&&code%629===0){
      if(escorted||pos<200669||pos>200800)return null;
      escorted=true;
    }else if(code===190){
      if(!allowed(code,18+ms/400))return null;
    }else{
      const stage=fights[boss],parts=targetHP[boss];
      if(!stage||pos<stage[0]+1500||pos>stage[1]+100)return null;
      if(code===17||code===34||code===51){
        damage+=code/17;
        if(damage>parts[0]+parts[1]+(plates===2?parts[2]:0))return null;
      }else if(code===540){
        if(++plates>2||damage<plates*parts[0])return null;
      }else if(code===stage[2]){
        if(plates!==2||damage!==parts[0]+parts[1]+parts[2])return null;
        kill=true;boss++;plates=damage=0;deadline=ms;
      }else if([135,255,260,720].includes(code)){
        if(!allowed(code,code===720||code===255?12:code===260?130:390))return null;
      }else return null;
    }
    if(kill){
      const next=ms-lastKill;
      const expected=next<2150?Math.min(chain+1,17):1;
      if(seq!==expected&&!(Math.abs(next-2150)<=1&&(seq===1||seq===Math.min(chain+1,17))))return null;
      chain=seq;lastKill=ms;downs++;total+=(chain-1)*15;
    }else if(seq)return null;
    total+=code;
  }
  if(play.position-at>play.duration-prev+3||play.position>play.duration+shift+160||play.duration>play.position*2.04+4200||play.hp!==hull)return null;
  if(play.won){
    if(!hull||boss!==fights.length||id===6&&(!escorted||clasps!==3)||
       ((id===4||id===6)&&play.position<end-1))return null;
    total+=hull*120+lamps*300;
  }else if(hull>0){
    // Surviving the hull is not enough: failed escorts, expired fights and
    // missed locks are genuine game overs and keep the points earned so far.
    const timeout=fights.some(f=>Math.abs(play.position-f[1])<=155);
    if(!timeout&&Math.abs(play.position-end)>155&&!(id===6&&
       (play.position>=165000&&play.position<=201000||play.position>=481000)))return null
  }
  if(total!==play.points)return null;
  return {points:total,cleared:+play.won,downs,lamps,rescues,duration:play.duration}
}
