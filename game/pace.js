// Local split board. Save only a best completed trip's cumulative points at
// the five changes of scenery. A failed run, restart or another route can
// never overwrite those splits. No identity or input history is involved.
const splitClock=(()=>{
 const stages=[65,134,212,278,302];
 const sign=$('pace'),gap=$('margin'),local=new Map();
 let prev=null,here=[],at=-20,delta=0,course=0;
 const key=()=> 'tide17-splits-v1-'+course;
 function read(){
   const cached=local.get(course);
   try{
     const s=JSON.parse(visitorRecords.getItem(key())||'null');
     if(Array.isArray(s)&&s.length===6&&s.every((v,i)=>Number.isSafeInteger(v)&&v>=0&&v<=1000000&&(!i||v>=s[i-1]))&&(!cached||s[5]>cached[5]))return s
   }catch{}
   return cached||null
 }
 function reset(){
   course=journey.active?'full-'+journey.chapter:courseSlot();prev=read();here=[];at=-20;
   delta=0;sign.hidden=true
 }
 function move(){
   if(mooring.active||readyShot||finishAt||state!=='go'){sign.hidden=true;return}
   const n=here.length;
   if(n<stages.length&&d>=stages[n]){
      here.push(score);
      if(prev){
         delta=score-prev[n];at=t;
         gap.textContent=(delta>0?'＋':delta<0?'−':'')+abs(delta).toLocaleString('ja-JP');
         sign.dataset.behind=String(delta<0);
         recordEvent('split',n+1,delta,prev[n])
      }
   }
   sign.hidden=!prev||t-at>2.741||t-response.wound<.531;
   if(!sign.hidden)sign.style.opacity=String(1.-smooth((t-at-2.18)/.56))
 }
 function finish(){
   if(here.length!==stages.length||prev&&score<=prev[5])return;
   const result=[...here,score];
   local.set(course,result);
   try{visitorRecords.setItem(key(),JSON.stringify(result))}catch{}
 }
 function difference(){
   if(!prev)return '';
   const v=score-prev[5];
   if(v===0)return '完走ベストと同点';
   return v>0?'完走ベスト ＋'+v.toLocaleString('ja-JP'):'完走ベストまで '+(-v).toLocaleString('ja-JP')+' 点'
 }
 return {reset,move,finish,difference}
})();
