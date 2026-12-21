import { flights, express } from "./flights";

export function nickname(raw: unknown) {
  if (typeof raw !== "string") return null;
  const n = raw.normalize("NFKC").trim().replace(/[ 　]+/g," ");
  if (Array.from(n).length < 1 || Array.from(n).length > 12) return null;
  if (!/^[\p{Letter}\p{Number} _・ー\-]+$/u.test(n) || !/[\p{Letter}\p{Number}]/u.test(n)) return null;
  if (/\p{Default_Ignorable_Code_Point}|[0-9]{8}|(?:https?|www|discord|運営|管理者|公式)/iu.test(n)) return null;
  return n;
}
type Play = {
  points:number; duration:number; hp:number; won:boolean;
  events: number[][];
};
type Valid = {points:number;duration:number;cleared:number;downs:number;lamps:number;rescues:number};
// Anticipatory shots against insects already sitting in the scene can
// precede their actual launch. At 35 m their mouth becomes targetable.
// Use the roost's river coordinate minus the camera, curve and rig allowance.
const perches:Record<number,number>={0:21,6:91,7:91,8:91,9:101,10:101,20:190,21:190,29:258,30:258,31:264,32:264};
const landfalls=[8860,20820,28090,34990,41660,49300,52320,55760,58680,62340];
const strikes=[10880,23540,36620],locks=[7,8,9];
const cargo=[76,152,229,309],channelCargo=[35,98,185,309];
const integer=(value:unknown,lo:number,hi:number): value is number =>
  typeof value === "number" && Number.isSafeInteger(value) && value>=lo && value<=hi;

// This is a plausibility check, not a trusted simulation. Re-price each
// credit, validate the hull and resume history, and reject repeated actors.
// Re-price each chapter under the rules of that stretch of water or
// track. A through score may only contain a consecutive prefix of the trip.
type Chapter = Play & {course:number};
type Itinerary = Play & {legs?:Chapter[]};
export function validate(play: Itinerary,course:number):Valid|null {
  if(course!==6)return validatePart(play,course,false);
  const legs=play?.legs;
  if(!Array.isArray(legs)||legs.length<1||legs.length>3)return null;
  const order=[1,4,5],total={points:0,duration:0,downs:0,lamps:0,rescues:0,cleared:0};
  for(let i=0;i<legs.length;i++){
    const leg=legs[i];
    if(!leg||leg.course!==order[i]||(i<legs.length-1&&!leg.won))return null;
    const part=validatePart(leg,order[i],true);
    if(!part)return null;
    total.points+=part.points;total.duration+=part.duration;
    total.downs+=part.downs;total.lamps+=part.lamps;total.rescues+=part.rescues;
    if(i===2)total.cleared=part.cleared
  }
  if(play.hp!==legs[legs.length-1].hp||play.won!==!!total.cleared||
     // Each leg checked its original claim. An old open tab can include
     // repeat dodges in its display total. Store the corrected sum above.
     legs.reduce((sum,leg)=>sum+leg.points,0)!==play.points||total.duration!==play.duration||total.duration>3600000)return null;
  return total
}
function validatePart(play: Play,course:number,full:boolean):Valid|null {
  if (!play || !integer(course,0,5) || !integer(play.points,0,1000000) || !integer(play.duration,7000,3600000)
      || !integer(play.hp,0,8) || typeof play.won!=="boolean" ||
      !Array.isArray(play.events) || play.events.length===0 || play.events.length>1500) return null;
  if(course===5)return validateExpress(play);
  let total=0,hull=8,rescues=0,combo=0,prev=-1,lastStar=-3000,downs=0;
  let lastBoss=-10000,finish=-1,lastLamp=-1000,lastShock=-1000,lastRound=-900;
  let paidStage=-1,discount=0,paidCombo=0,lastPaid=-3000;
  const river=course===4,armed=river?channelCargo:cargo;
  let belt=0,guard=0,roundAt=-10,life=58,throatDone=false,latestCase=-1,returnAt=-10000;
  const repels=[0,0,0];
  const timber=new Map<number,number>();
  const closed=new Set<number>(), lights=new Set<number>(), plates=new Set<number>();
  const wounds=Array<number>(flights.length).fill(0), carapace=[10,16,10];
  for(const tick of play.events) {
    if(!Array.isArray(tick)||tick.length!==5||!tick.every(x=>integer(x,-300,3600000)))return null;
    const [ms,kind,value,id,chain]=tick;
    if (ms<0||ms<prev||ms>play.duration||kind<0||kind>6||value<=0||finish>=0) return null;
    prev=ms;
    if(kind===3){
      if(hull!==0||course===2||((course===0||course===3||river)&&rescues!==0)||value!==(course===1?8:6)||id!==rescues+1)return null;
      hull=value;rescues++;combo=paidCombo=0;continue;
    }
    if(!hull)return null;
    if(kind===4){
      // Only one half of each floating store can be taken. Boat position
      // follows the same speed curve as play, with an integration allowance.
      const i=id-40,sec=ms*.001;
      const dist=6.1*sec+.79*(1-Math.cos(sec*.94))/.94+.34*Math.sin(sec*1.66)/1.66;
      if(i<0||i>=4||i<=latestCase||armed[i]-dist<4.81||armed[i]-dist>27.16||value>2||chain)return null;
      latestCase=i;if(value===1)belt=Math.min(16,belt+8);else guard=Math.min(2,guard+1);
      continue
    }
    if(kind===5){
      if(id!==50||value!==1||belt<1||ms-roundAt<21||chain)return null;
      belt--;roundAt=ms;lastShock=ms;continue
    }
    // Continued defence gives pressure and ammunition, never an
    // unlimited source of score. A collision still costs HP on any pass.
    const defence=river&&((id>=102&&id<10000)||id>=10003);
    const repeatClaw=!river&&id>=101&&paidStage===plates.size;
    if(kind===6&&(!(defence||repeatClaw)||chain!==0)||defence&&kind!==2&&kind!==6)return null;
    if(id>=0&&id<flights.length) {
      if(river&&[5,14,15,16,26,27].includes(id))return null;
      const [start,contact,species]=flights[id];
      const ram=species==='ram',hook=species==='hook';
      const armor=id===18||((course===2||full&&course===1)&&(id===8||id===36));
      const earliest=perches[id]!==undefined?Math.max(0,(perches[id]-41)*1000/6.1):start-875;
      if (ms<earliest || ms>contact+621 || closed.has(id))return null;
      if(kind===2) {
        if(ms<contact-200||value!==(armor?(course===2?4:2):ram?2:1))return null;
        closed.add(id);
      } else if(kind===0) {
        if(value===100) {
          if((lastLamp!==ms&&lastShock!==ms)||armor||ram)return null;
          closed.add(id);downs++;
        } else {
          if((value!==15&&value!==45)||++wounds[id]>7||ms-lastRound<21)return null;
          lastRound=ms;
        }
      } else {
        const miss=value===175&&!ram&&!armor;
        const evade=(value===430||value===690)&&ram;
        const cast=hook&&(armor?[890,1130]:[380,620]).includes(value);
        const kill=!armor&&(ram?[965,782]:hook?[275,400,310]:[100,225,310]).includes(value);
        if(!miss&&!evade&&!cast&&!kill)return null;
        if((evade||miss)&&ms<contact-210)return null;
        if(cast&&ms<contact-1510)return null;
        if(!miss&&!evade)downs++;
        closed.add(id)
      }
    } else if(id<=-210&&id>-210-landfalls.length) {
      // One discharge or one contact, never both. A discharge may
      // clear more than one unarmoured insect in the same simulation step.
      const at=landfalls[-210-id];
      if((course!==3&&!(full&&river))||closed.has(id)||ms>at+92||ms<at-3330)return null;
      if(kind===2) {
        if(ms<at-10||value!==1)return null;
      } else {
        if(kind!==1||value!==360)return null;
        lastShock=ms;downs++;
      }
      closed.add(id)
    } else if(river&&id===-241) {
      if(kind!==0||!life||ms-lastRound<21||ms<8850||value%25)return null;
      const amount=value/25;
      // Only the first hit on the open throat just after a successful
      // turn can receive the two extra units of counter damage.
      const riposte=ms-returnAt>=273&&ms-returnAt<=1055;
      if(amount>(roundAt===ms?2:1)+(riposte?2:0))return null;
      returnAt=-10000;
      if(ms<51200){
        const i=strikes.findIndex(at=>ms>=at-1990&&ms<at);
        if(i<0||closed.has(80+i)||repels[i]+amount>locks[i])return null;
        repels[i]+=amount
      }
      life-=amount;
      if(life<0)return null;
      lastRound=ms
    } else if(river&&id<=-243&&id>=-245) {
      const i=-243-id;
      if(kind!==1||value!==775||repels[i]!==locks[i]||closed.has(80+i)||ms!==lastRound)return null;
      closed.add(80+i)
    } else if(river&&id>=80&&id<=82) {
      const i=id-80;
      if(closed.has(id)||Math.abs(ms-strikes[i])>89||repels[i]>=locks[i])return null;
      if(kind===2?value!==2:kind!==1||![430,690].includes(value))return null;
      closed.add(id)
    } else if(river&&id===-242) {
      if(kind!==1||value!==2100||life!==0||ms!==lastRound||throatDone)return null;
      throatDone=true
    } else if(river&&id>=10000){
      if(ms<51800||id>10002+ms/3000||closed.has(id))return null;
      if(kind===2?value!==1:(kind!==1&&kind!==6)||value!==255)return null;
      // Three separate airborne timbers in one burst earn a counter volley.
      if(kind!==2){
        const wave=Math.floor((id-10000)/3);
        const hits=(timber.get(wave)||0)+1;
        timber.set(wave,hits);if(hits===3)belt=Math.min(16,belt+8);
      }
      closed.add(id)
    } else if(id>=101) {
      if(plates.size===3||ms<52400||ms-lastBoss<2700||closed.has(id)||id>101+ms/2700)return null;
      if(kind===2?value!==(river?3:2):(kind!==1&&kind!==6)||![430,690].includes(value))return null;
      if(river&&kind!==2)returnAt=ms;
      if(!river&&kind!==2)paidStage=plates.size;
      lastBoss=ms;closed.add(id)
    } else if(id<=-1&&id>=-4) {
      const reach=[3600,14400,27500,38600][-1-id];
      if(kind!==1||value!==650||lights.has(id)||ms<reach||ms>reach+6500)return null;
      lights.add(id);hull=Math.min(8,hull+1);lastLamp=ms;
    } else if(id<=-100&&id>=-102) {
      if(river||ms<51000||plates.has(id)||(id===-101&&plates.size!==2))return null;
      if(kind===0){
        if(!(value===25||value===50&&roundAt===ms)||ms-lastRound<21)return null;
        carapace[id+102]-=value/25;
        if(carapace[id+102]<0)return null;
        lastRound=ms;
      }else{
        if(kind!==1||value!==900||carapace[id+102]!==0||ms!==lastRound)return null;
        plates.add(id)
      }
    } else if(id===-200) {
      const extra=river&&lights.size===4?200*Math.max(0,Math.min(32,86-Math.floor(ms/1000))):0;
      if(kind!==0||(river?!throatDone:plates.size!==3)||value!==2000+hull*200+extra||ms!==lastRound)return null;
      finish=ms;
    } else return null;
    if(kind===2){
      if(guard){guard--;continue}
      hull=Math.max(0,hull-value);combo=paidCombo=0;
      continue;
    }
    if(kind===6){if(value===690)belt=Math.min(16,belt+4);continue}
    if(kind===1){
      if(value===690||value===620||value===1130)belt=Math.min(16,belt+4);
      const expected=Math.min(15,combo+1);
      if(chain!==1&&chain!==expected)return null;
      if(chain!==1&&ms-lastStar>1851)return null;
      // Preserve in-flight games using the previous event format. Check
      // the original arithmetic but do not pay for a second dodge in
      // this phase, including any multiplier it carried into a later hit.
      combo=chain;lastStar=ms;
      const claimed=value*(1+Math.floor(combo/4));
      total+=claimed;
      if(repeatClaw)discount+=claimed;
      else{
        paidCombo=ms-lastPaid>1851?1:Math.min(chain,paidCombo+1);
        lastPaid=ms;discount+=claimed-value*(1+Math.floor(paidCombo/4))
      }
    }else total+=value
  }
  if(hull!==play.hp||total!==play.points||play.won!==(finish>=0)||play.won!==(hull>0))return null;
  const curtain=play.duration-finish;
  const normalEnding=curtain>=5800&&curtain<=6120;
  const expressEnding=lights.size===4&&curtain>=9500&&curtain<=9750;
  if(play.won?!(normalEnding||expressEnding):prev!==play.duration)return null;
  return {points:total-discount,cleared:+play.won,downs,lamps:lights.size,rescues,duration:play.duration}
}

// A rail chase has a different clock, inventory and attack schedule.
// Only accept prices the shared timetable can produce. In particular,
// extra passes can help a player survive but never pay indefinitely.
function validateExpress(play:Play):Valid|null {
  const {flights:wave,wing,heart,period,dashes,flares,final,bite}=express;
  let total=0,hull=8,lamps=0,downs=0,rescues=0,branch=0;
  let last=-1,finish=-1,combo=0,star=-3000,dented=-2000,shield=-1;
  let belt=0,charged=-1,blast=-1,flare=-1,core=heart;
  let breakAt=-1,payment=0,killAt=-1,rolled=-1,passHits=0,cycle=-1,stopped=false;
  let bullet=-100;
  const plates=[wing,wing],destroyed=[Infinity,Infinity];
  const closed=new Set<number>(),pods=new Set<number>(),dives=new Set<number>();
  const wounded=wave.map(()=>0);
  const reload=(n:number)=>{belt=Math.min(16,belt+n)};
  for(const row of play.events){
    if(!Array.isArray(row)||row.length!==5)return null;
    const [ms,k,v,id,seq]=row;
    if(!integer(ms,Math.max(0,last),play.duration)||!integer(k,0,6)||!integer(v,1,2700)||
       !integer(id,0,2400)||!integer(seq,k===1?1:0,k===1?15:0)||finish>=0)return null;
    if(payment&&(id!==payment||ms!==breakAt))return null;
    if(charged>=0&&(ms!==charged||!(id<wave.length||id>=171&&id<=173)))return null;
    if(k!==3&&!hull)return null;
    last=ms;
    if(k===3){
      if(hull||rescues||id!==1||v!==6||ms!==dented)return null;
      hull=v;rescues++;shield=ms+2149;combo=0;bullet=-100;continue
    }
    if(k===4){
      if(branch||id!==60||v>2||ms<17742||ms>20980)return null;
      branch=v;
      if(v===1)reload(10);else hull=Math.min(8,hull+2);
      continue
    }
    if(k===5){
      if(id!==50||v!==1||belt<1||ms===blast)return null;
      belt--;charged=ms;continue
    }
    const boosted=charged>=0,hit=boosted?2:1;
    charged=-1;
    const j=Math.floor((ms-final)/period),phase=ms-final-j*period;
    // An explosive shell may price multiple nearby targets at once. A
    // direct hit on another actor needs a new mechanical firing cycle.
    const direct=(id<wave.length&&(k===1||k===0&&v===25))||(id>=70&&id<=73)||
        (id>=171&&id<=173)||(j>=0&&id>=500+3*j&&id<=502+3*j&&k!==2);
    if(direct){
      if(ms-bullet<22)return null;
      bullet=ms
    }
    if(j!==cycle){cycle=j;passHits=0;stopped=false}
    if(id<wave.length){
      const [contact,lead,,,hard,sea]=wave[id];
      const early=contact-ms;
      if(closed.has(id)||sea&&branch!==1||early< -76)return null;
      if(k===2){
        if(early>0||v!==1+hard||boosted)return null;
        closed.add(id)
      }else if(k===0&&v===130){
        if(boosted||early>lead-(flare===ms?152:283)||flare!==ms&&blast!==ms)return null;
        downs++;closed.add(id)
      }else{
        if(early<0||early>lead*.789+1)return null;
        if(boosted)blast=ms;
        const hp=3+hard;
        if(k===0&&v===25){
          wounded[id]+=hit;if(wounded[id]>=hp)return null;
        }else if(k===1){
          const bonus=v-(hard?380:220);
          if(bonus!==0&&bonus!==80)return null;
          if(wounded[id]*2+hit+(bonus?1:0)<hp)return null;
          closed.add(id);downs++
        }else return null;
      }
    }else if(id>=70&&id<=73){
      const age=ms-flares[id-70];
      if(k!==1||v!==640||age<158||age>3721||closed.has(id))return null;
      lamps++;hull=Math.min(8,hull+1);closed.add(id);flare=ms
    }else if(id===171||id===172){
      const i=id-171,left=dashes[i]-ms;
      if(j<0?(left<26||left>2953):(phase<318||phase>5436||stopped))return null;
      const amount=Math.min(hit,plates[i]);
      if(!amount||k!==0||v!==25*amount)return null;
      plates[i]-=amount;
      if(!plates[i]){payment=175+i;breakAt=destroyed[i]=ms}
    }else if(id===175||id===176){
      if(payment!==id||v!==1050||k!==1)return null;
      payment=0
    }else if(id===173){
      if(k!==0||!core||j<0||phase<express.window-1||phase>bite+714||stopped)return null;
      const amount=Math.min(core,hit+(rolled===j?3:0));
      if(v!==25*amount)return null;
      core-=amount;passHits+=amount;rolled=-1;
      if(!core){payment=lamps===4?177:174;breakAt=killAt=ms}
      if(passHits>=12&&phase<bite&&!dives.has(200+j))stopped=true
    }else if(id===177){
      if(payment!==177||k!==0||v!==1000||lamps!==4)return null;
      payment=174
    }else if(id===174){
      if(payment!==174||killAt!==ms||k!==1||v!==1600||core)return null;
      payment=0;finish=ms;downs++
    }else if(id===180||id===181||j>=0&&id===200+j){
      const entry=id<200,edge=entry?dashes[id-180]:final+j*period+bite;
      if(ms<edge||ms>edge+76||dives.has(id)||(entry?!plates[id-180]:stopped))return null;
      dives.add(id);
      if(k===2){if(v!==2)return null;}
      else{
        if(k!==(id>=204?6:1)||(v!==430&&v!==690))return null;
        if(v===690)reload(4);
        if(!entry)rolled=j
      }
    }else if(j>=0&&id>=500+3*j&&id<=502+3*j){
      const launch=final+period*j;
      const active=[500+3*j];
      for(let w=0;w<2;w++)if(destroyed[w]>=launch)active.push(501+3*j+w);
      const index=active.indexOf(id),start=584+173*index,end=start+2180+86*index;
      if(index<0||phase<start-1||phase>end+152||pods.has(id)||closed.has(id))return null;
      if(k===2){
        if(v!==1||phase<end-1)return null;
        closed.add(id)
      }else{
        if(k!==(j<3?1:6)||v!==200||phase>end+76)return null;
        pods.add(id);if(active.every(p=>pods.has(p)))reload(6)
      }
    }else return null;

    if(k===2){
      const dive=dives.has(id)&&!closed.has(id);
      if(ms<shield||!dive&&ms-dented<678)return null;
      hull=Math.max(0,hull-v);combo=0;dented=ms
    }else if(k===1){
      if(seq!==1&&(seq!==Math.min(15,combo+1)||ms-star>1851))return null;
      combo=seq;star=ms;total+=v*(1+Math.floor(seq/4))
    }else if(k===0)total+=v
  }
  if(payment||charged>=0||play.duration>20980&&!branch||hull!==play.hp||total!==play.points||
      play.won!==(finish>=0)||play.won!==(hull>0))return null;
  if(play.won?play.duration-finish<5640||play.duration-finish>5720:last!==play.duration)return null;
  return {points:total,cleared:+play.won,downs,lamps,rescues,duration:play.duration}
}
