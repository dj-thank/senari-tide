import { env } from "cloudflare:workers";

// Keep the v21 wire protocol: 0–6 are the original courses, 7 is their sum.
// 8 is the series. 1xx is a Yocho course; 1000+n is a confirmed finish line.
// Adding a work never moves an existing finish line or changes its prices.
export const SERIES=8, STORY=106, CROSS=1002;
const catalogue=[
  {work:1,course:6,base:100000},
  {work:2,course:STORY,base:200000}
] as const;
export const isRescue=(n:number)=>Number.isInteger(n)&&n>=102&&n<=127&&n%10>=2&&n%10<=7;
export const validBoard=(n:number)=>Number.isInteger(n)&&(n>=0&&n<=SERIES||isRescue(n)||n===CROSS);
export const readOnly=(n:number)=>n===7||n===SERIES||n===CROSS;
const weekMS=604800000, epoch=4*86400000-9*3600000;
export const currentWeek=(now=Date.now())=>Math.floor((now-epoch)/weekMS);

// One stored row per owner, course and week. A weekly view is already
// deduplicated. An all-time view keeps each owner's best week per course.
function bestRun(week:number|null){
  // Test only this owner's other runs. A correlated ORDER BY ... LIMIT 1
  // can make D1 walk the whole score index once for each potential leader.
  return week===null?` AND NOT EXISTS (
    SELECT 1 FROM records b WHERE b.owner=r.owner AND b.course=r.course AND
      (b.points>r.points OR (b.points=r.points AND
        (b.cleared>r.cleared OR (b.cleared=r.cleared AND
          (b.stamp<r.stamp OR (b.stamp=r.stamp AND b.week<r.week))))))
  )`:" AND r.week="+week;
}
function source(course:number,week:number|null){
  const span=week===null?"":" AND week="+week;
  if(course===SERIES){
    const values=catalogue.map(c=>"("+[c.work,c.course,c.base].join(",")+")").join(",");
    return "weights(work,course,base) AS (VALUES "+values+"), "+
      "wins AS (SELECT r.owner,r.course,r.player,work,CAST((points*1000+base/2)/base AS INTEGER) AS pts,stamp "+
      "FROM records r JOIN weights w ON w.course=r.course WHERE 1"+bestRun(week)+"), "+
      "selected AS (SELECT *,ROW_NUMBER() OVER(PARTITION BY owner ORDER BY pts DESC,work ASC) AS pos FROM wins), "+
      "best AS (SELECT owner,MAX(player) AS player,SUM(pts) AS points,0 AS cleared,0 AS downs,0 AS lamps,0 AS rescues,MAX(stamp) AS stamp,"+
      "COUNT(*) AS events,MAX(CASE WHEN work=1 THEN pts END) AS first,MAX(CASE WHEN work=2 THEN pts END) AS second,"+
      "GROUP_CONCAT(work||':'||pts) AS used FROM selected WHERE pos<=2 GROUP BY owner)";
  }
  if(course===CROSS){
    return "choices AS (SELECT *,ROW_NUMBER() OVER(PARTITION BY owner ORDER BY points DESC,stamp ASC) AS pick FROM crossing_bests WHERE last_work="+(course-1000)+span+"), "+
      "best AS (SELECT owner,COALESCE((SELECT player FROM records r WHERE r.owner=c.owner LIMIT 1),'') AS player,points,1 AS cleared,0 AS downs,0 AS lamps,0 AS rescues,stamp,last_work AS events,"+
      "json_extract(splits,'$[0]') AS first,json_extract(splits,'$[1]') AS second,splits AS used FROM choices c WHERE pick=1)";
  }
  const all=course===7;
  const columns=all?"owner,MAX(player) AS player,SUM(points) AS points,SUM(cleared) AS cleared,"+
    "SUM(downs) AS downs,SUM(lamps) AS lamps,SUM(rescues) AS rescues,MAX(stamp) AS stamp,COUNT(*) AS events":
    "r.*,1 AS events";
  return "best AS (SELECT "+columns+" FROM records r WHERE "+
    (all?"course BETWEEN 0 AND 6":"course="+course)+bestRun(week)+(all?" GROUP BY owner":"")+")";
}
// The end-of-game response and the first page only need 30 leaders and
// the caller. Walk the score index up to that boundary. For an all-time
// rank, an owner is ahead iff at least one of their weeks is ahead.
// Count owners once even if they have played in several weeks.
function courseHead(course:number,week:number|null){
  const eligible="course="+course+(week===null?"":" AND week="+week);
  const order="points DESC,cleared DESC,stamp ASC";
  const count=week===null?"COUNT(DISTINCT owner)":"COUNT(*)";
  return `WITH podium AS (
    SELECT r.* FROM records r INDEXED BY ${week===null?"overall_board":"course_board"}
    WHERE r.course=${course}${bestRun(week)}
    ORDER BY ${order},owner LIMIT 30
  ), leaders AS (
    SELECT *,ROW_NUMBER() OVER(ORDER BY ${order},owner) AS place FROM podium
  ), me AS (
    SELECT * FROM records WHERE owner=?1 AND ${eligible} ORDER BY ${order},week LIMIT 1
  ), shown AS (
    SELECT * FROM leaders UNION ALL
    SELECT m.*,1+(SELECT ${count} FROM records r
      WHERE ${eligible} AND r.points>=m.points AND
      (r.points>m.points OR r.cleared>m.cleared OR
        (r.cleared=m.cleared AND (r.stamp<m.stamp OR (r.stamp=m.stamp AND r.owner<m.owner)))))
    FROM me m WHERE NOT EXISTS(SELECT 1 FROM leaders WHERE owner=?1)
  ), total AS (SELECT ${count} AS n FROM records WHERE ${eligible})
  SELECT place,CASE WHEN player='' THEN '名無し' ELSE player END AS player,
    points,cleared,downs,lamps,rescues,stamp,1 AS events,n AS participants,n AS found,owner=?1 AS mine
  FROM shown CROSS JOIN total ORDER BY place`;
}
export async function standings(owner:string,course:number,weekly:boolean,offset:unknown=0,term:unknown=""){
  if(!validBoard(course))throw Error("course");
  const page=Math.max(0,Math.min(99999,Math.trunc(Number(offset)||0)));
  const search=typeof term==="string"?term.trim().normalize("NFKC").slice(0,24):"";
  const week=currentWeek(),db=env.DB,start=page*30,lower=search?3:2;
  const matches=search?
    ", matches AS (SELECT *,ROW_NUMBER() OVER(ORDER BY place) AS idx,COUNT(*) OVER() AS found FROM places WHERE instr(lower(CASE WHEN player='' THEN '名無し' ELSE player END),lower(?2))>0) ":
    ", matches AS (SELECT *,place AS idx,participants AS found FROM places) ";
  // Only allowlisted integers and constants enter the CTE. Player input stays bound.
  const paginated=()=>db.prepare("WITH "+source(course,weekly?week:null)+
    ", places AS (SELECT *,ROW_NUMBER() OVER(ORDER BY points DESC,cleared DESC,stamp ASC,owner ASC) AS place,COUNT(*) OVER() AS participants FROM best) "+
    matches+"SELECT place,CASE WHEN player='' THEN '名無し' ELSE player END AS player,points,cleared,downs,lamps,rescues,stamp,events,participants,found,owner=?1 AS mine"+
    (course===SERIES||course===CROSS?",first,second,used":"")+" FROM matches WHERE (idx>?"+lower+" AND idx<=?"+(lower+1)+") "+
    (!page&&!search?"OR owner=?1 ":"")+"ORDER BY place").bind(owner,...(search?[search]:[]),start,start+30);
  const run=(pick:ReturnType<typeof paginated>)=>db.batch<Record<string,unknown>>(
    owner?[pick,db.prepare("SELECT player FROM records WHERE owner=? LIMIT 1").bind(owner)]:[pick]
  );
  async function read(){
    if(!page&&!search&&!readOnly(course)){
      try{
        return await run(db.prepare(courseHead(course,weekly?week:null)).bind(owner));
      }catch(error){
        // Older snapshots without the score index can still use the general
        // query. Never retry overloads or repeat the score write.
        if(!/no such index/i.test(String(error)))throw error;
      }
    }
    return run(paginated())
  }
  const batch=await read();
  return {rows:batch[0].results,weekly,course,page,weekStart:week*weekMS+epoch,weekEnd:(week+1)*weekMS+epoch,
    name:batch[1]?.results?.[0]?.player??null}
}
