// The rescue train uses a forward-facing camera. Geography, collision limits,
// dispatch times and the light at each portal all use the same metre posts.
const mailRoute=(()=>{
 const charts={
  6:signalBook.line,
  7:{name:'ボス三連戦',num:'特別運転',end:176,gate:0,boss:4,kind:'gauntlet',hp:10,
    stops:[[0,'沖ノ灯台'],[48,'汐待水道'],[105,'大水門']],tubes:[],bridges:[],
    intro:'霧笛の岬、沈鐘楼、大水門。三体の主を続けて撃退。\n耐久は引き継ぎ。途中からの再出発はできません。',mark:'連続迎撃　／　全３戦'},
  2:{name:'霧笛の岬',num:'第二話',end:92,gate:55,boss:62,kind:'ray',hp:10,
   stops:[[0,'夕凪の沖'],[14,'潮見送信所'],[32,'引き潮桟橋'],[50,'沖ノ灯台'],[61,'岬の外洋']],
   tubes:[],bridges:[[7,11],[25,31],[45,49]],
   intro:'沈んだ灯台から、救難信号が届いた。\n救難列車で海を渡り、三つの灯を取り戻せ。',mark:'霧笛岬　／　日没後 18:47'},
  3:{name:'零号隧道',num:'第三話',end:156,gate:97,boss:106,kind:'crown',hp:12,
   stops:[[0,'閉鎖線　入口'],[12,'零号隧道'],[31,'旧排水区'],[43,'白波海峡'],[54,'飛針の群れ'],[77,'波除回廊'],[96,'日ノ出堤'],[106,'大水門']],
   tubes:[[12,43],[77,96]],bridges:[[5,8],[67,72]],
   intro:'廃線の奥で、眠っていた大水門が鳴る。\n隧道を抜け、夜明けの海で群れの主を討て。',mark:'零号隧道　／　夜明け前 04:51'},
  4:{name:'大群ラッシュ',num:'特別運転',end:60,gate:0,boss:Infinity,kind:'rush',hp:10,
   stops:[[0,'第一波'],[17,'第二波'],[36,'第三波'],[49,'最終波']],tubes:[],bridges:[[13,16],[34,36]],
   intro:'制限時間は60秒。海峡を埋める飛針の群れ。\n青い補給箱でミサイルを連射し、連鎖を伸ばせ。',mark:'白波海峡　／　群襲警報'},
  5:{name:'ボス決戦',num:'特別運転',end:58,gate:0,boss:6,kind:'crown',hp:10,
   stops:[[0,'大水門'],[6,'主との決戦']],tubes:[],bridges:[],
   intro:'波の上に現れる大水門の主と、一騎打ち。\n両方のハサミを壊し、胸の光を狙え。',mark:'大水門　／　最終防衛線'}
 };
 function plan(id){
   if(id===6)return signalBook.plan();
   const book=charts[id],route=[],n=localRandom(id*19261);
   const add=(time,type,x,y,span,strength=1,squad=0)=>route.push({time,type,x,y,span,strength,squad,seed:n()*39.8});
   const swarm=(time,density,form=0,count=1)=>{
     // A shoal banks together before breaking into individual dives.
     for(let i=0;i<density;i++){
       const q=(i+.5)/density,f=2*q-1,side=i%2?1:-1;
       const x=form===0?.5+.37*f:form===1?.5+side*(.10+.245*q):.5+.354*cos(i*2.39996);
       const y=form===0?.28+.25*abs(f):form===1?.29+.283*q:.42+.20*sin(i*2.39996);
       add(time+(form===0?abs(f)*.71:i*.117),'shoal',x,y,5.93+.75*abs(f)+n()*.82,1,count)
     }
   };
   const fly=(time,lane,tag='fly',hp=3,span=5.1)=>{
     add(time,tag,.5+lane*.289,.289+n()*.212,span,hp)
   };
   const raid=(at,k=1)=>{
     fly(at,-k);fly(at+.92,k,'hook',3,5.7);fly(at+2.18,-k*.18,'ram',5,5.56)
   };
   const resupply=(u,x,type='crate')=>add(u,type,x,.46,6.33);
   const relay=(u,x)=>add(u,'relay',x,.413,8.62,2);
   if(id===2){
     fly(1.26,-.65,'fly',2,6.1);fly(3.67,.79);relay(5.86,.325);
     fly(6.62,-.15,'hook',3,5.97);fly(8.21,.79,'ram',4,5.99);
     resupply(10.55,.545);swarm(13.3,9,0,1);
     raid(18.52);fly(22.1,.98);resupply(21.85,.36,'repair');
     relay(24.83,.724);raid(25.23,-1);fly(28.2,.86,'ram',5,5);
     resupply(30.55,.275);swarm(33.35,12,1,2);fly(35.42,.16,'ram',5);
     fly(39.2,-1);fly(40.3,.78,'hook');fly(41.47,-.69,'hook');
     resupply(41.12,.56,'repair');relay(43.47,.26);raid(45.86,-1);
     resupply(49.48,.735);swarm(52.1,11,2,3);fly(53,-.68,'ram',5);
     resupply(57.1,.4,'repair');resupply(65.1,.72);resupply(78.5,.284)
   }else if(id===3){
     raid(1.34);fly(5.26,.969,'hook');fly(6.18,-.666,'ram',5,5.29);
     resupply(9.7,.51);swarm(12.04,10,1,1);relay(16.9,.338);
     raid(18.85,-1);raid(24.2);resupply(25.1,.656,'repair');
     resupply(29,.36);swarm(31.94,13,2,2);
     fly(35.2,.9,'ram',6,5.1);fly(36.4,-.86,'hook',4,4.81);
     // A quiet beat leaves the portal and the sea unobstructed.
     resupply(43.16,.48);swarm(45.62,15,0,3);
     fly(49.6,-.93,'ram',5);fly(51.16,.82,'hook');relay(52.05,.31);
     resupply(53.55,.74);swarm(56.25,18,2,4);swarm(60.55,8,1,5);
     resupply(62.74,.62,'repair');fly(63.78,-.86,'ram',6);
     raid(66.45,-1);fly(69.86,.71,'ram',5);fly(71.3,-.91,'hook');
     resupply(73.42,.34);swarm(76.66,13,0,6);
     raid(81.1);relay(83.33,.696);fly(85.15,-.94,'ram',6);
     resupply(86.66,.45);swarm(89.12,13,2,7);
     resupply(96.42,.635,'repair');swarm(98.1,7,1,8);fly(99.2,-.49,'ram',5);
     resupply(111.87,.238);resupply(124.25,.7,'repair');
     resupply(130.72,.79);resupply(144.5,.29)
   }else if(id===4){
     for(const [i,at] of [1.6,6.85,12.26,18.2,23.28,28.1,33.52,38.92,43.61,49.18,52.5].entries()){
       const key=i+1;
       if(i%2===0)resupply(max(.1,at-2.33),i%4?.68:.314);
       swarm(at,8+Math.floor(i*.79),i%3,key);
       if(i%2===1)fly(at+.27,i%4===1?-.61:.8,'ram',4,5.43)
     }
     resupply(15,.265,'repair');resupply(36.26,.69,'repair')
   }else if(id===7){
     for(const [j,at] of [5.51,19.21,32.46,51.53,67,84,96,109.53,127,143,158,168].entries())resupply(at,j%2?.281:.724);
     for(const [j,at] of [48.24,104.83,151.1].entries())resupply(at,j%2?.687:.292,'repair')
   }else{
     resupply(2.68,.62);resupply(12.15,.28);resupply(24.17,.695,'repair');
     resupply(31.4,.722);resupply(44.9,.236)
   }
   return route.sort((a,b)=>a.time-b.time).map((e,i)=>({...e,i}))
 }
 // Each entrance and exit is 16m-aligned. A single arc table is used for
 // the signal gantries, animal lanes, and the train's actual draw distance.
 function track(id,u){
   if(id===6)return signalBook.track(u);
   const c=charts[id],d=16*u;
   let dark=0,after=0,near=0;
   for(const [a,b] of c.tubes){
     dark=max(dark,smooth((u-a+.19)/.59)*(1-smooth((u-b+.28)/.59)));
     after=max(after,smooth((u-b+.31)/.64)*(1-smooth((u-b-.33)/1.69)));
     near=max(near,smooth((u-a+1.98)/1.81)*(1-smooth((u-b-.14)/1.4)))
   }
   const dawn=id===3?smooth((u-40)/4.97)*.51+.49*smooth((u-92.4)/6.39):id===7?smooth((u-94)/14):id===5?1:0;
   const night=id===7?.87*smooth((u-25)/21)*(1-dawn):id===3?1-dawn:id===4?.22:id===2?.08:0;
   return {id,u,d,dark,near,after,dawn,night,
     tunnel:i=>c.tubes.some(([a,b])=>i>=a&&i<b),
     portal:i=>c.tubes.some(([a,b])=>i===a||i===b),
     web:i=>c.bridges.some(([a,b])=>i>=a&&i<b),
     pole:i=>i%2===0&&u<c.boss-2&&i<c.boss-1,
     get name(){return c.stops.filter(a=>a[0]<=u).at(-1)?.[1]||c.stops[0][1]}
   }
 }
 return {charts,plan,track}
})();
