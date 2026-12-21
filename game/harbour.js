// The three special trips have a live title scene. These are the actual
// articulated models and lights. There is no second renderer, clock or audio.
const harbour=(()=>{
 const cover=$('cover'),lead=$('sub'),buttons=Array.from($('passage').querySelectorAll('button'));
 const routeParams=new URLSearchParams(location.search);
 const requested=routeParams.has('story')?'':routeParams.get('trip');
 const direct=['night','fang','rail'].includes(requested)?requested:'';
 let over=null,caption=null,selected=null,pending='',changed=-10;
 // When the other world is cold, use its own title frame on hover. Do
 // not construct 400 metres of terrain because the pointer crossed a button.
 const card=new Image();
 card.id='routePreview';card.alt='';card.hidden=true;card.decoding='async';
 $('ready').after(card);
 let imageKey='';
 function postcard(trip){
   const desired=trip?trip+(aspect<.75?'-portrait':''):'';
   if(desired===imageKey)return;
   imageKey=desired;card.hidden=true;
   if(!desired){card.onload=null;return}
   card.onload=()=>{
     if(imageKey===desired&&state==='intro'&&!chartRoom.busy)card.hidden=false
   };
   card.src='/'+desired+'.jpg'
 }
 function offer(){
    for(const id of ['night','rail','fang','launch','storm'])$(id).hidden=id!==direct;
    $('pickTrip').hidden=false;
    if(!direct)return;
    const hero=$(direct);
    cover.dataset.primary=direct;
    hero.setAttribute('aria-label',direct==='rail'?'落日特急に乗る':direct==='fang'?'巨鰐の瀬へ':'夜行で出航');
    $('passage').insertBefore(hero,$('lesson'));
    const index=direct==='rail'?5:direct==='fang'?4:3;
    window.logbook.mode('intro',index);punchBook.suggest(index);
    $('go').textContent='全線を遊ぶ';
    // Preserve keyboard and gamepad order on a course-specific invitation.
    if(D.activeElement===D.body)hero.focus({preventScroll:true})
 }
 function reset(){
   over=selected=caption=null;pending='';changed=-10;postcard('');
   expressLine.leave();if(cam.view?.enabled)cam.clearViewOffset();
   delete cover.dataset.trip
 }
 function observe(time){
   const key=buttons.includes(D.activeElement)?D.activeElement.id:null;
   const hint=over||key||direct;
   const requestedTrip=hint==='night'||hint==='fang'||hint==='rail'?hint:'';
   const pick=!chartRoom.ready?'rail':requestedTrip==='rail'&&!chartRoom.railReady?'':requestedTrip;
   const preference=requestedTrip+'|'+pick;
   if(preference!==pending){pending=preference;changed=time}
   if(selected!==pick&&(selected===null||time-changed>.122)){
      if(selected==='fang')blackwater.hide();
      selected=pick;
      if(selected!=='rail')expressLine.leave();
      watchLights.start(selected)
   }
   if(caption!==requestedTrip&&(caption===null||time-changed>.122)){
      caption=requestedTrip;cover.dataset.trip=caption;
      const line=caption==='rail'?'落日特急　／　列車の最後尾を守れ。<br>光る翅を壊して、大蛾の急降下を止めろ。':caption==='fang'?'巨鰐の瀬　／　黒鉄が艇を狙う。<br>光る喉を撃て。避けた直後も狙い目だ。':
         caption==='night'?'夜行　／　川を照らす電気クラゲ。<br>紫の傘を撃ち、放電で群れを払え。':initialCopy.sub;
      if(lead.innerHTML!==line)lead.innerHTML=line
   }
   if(window.loaded&&selected!==null){
      const cold=caption==='rail'?!chartRoom.railReady:!chartRoom.ready;
      postcard(cold?(caption||'launch'):'')
   }
   // Move the principal point to keep the muzzle and eye above the
   // bottom-aligned phone menu, without stretching the world.
   const bias=(selected==='rail'?.332:selected==='fang'?.379:selected==='night'?.215:0)*(1-smooth((aspect-.684)/.387));
   const offset=Math.round(bias*viewportH);
   if(offset){
      if(!cam.view?.enabled||cam.view.offsetY!==offset||cam.view.fullWidth!==viewportW||cam.view.fullHeight!==viewportH)
        cam.setViewOffset(viewportW,viewportH,0,offset,viewportW,viewportH)
   }else if(cam.view?.enabled)cam.clearViewOffset();
   if(selected==='fang')blackwater.preview(time);
   return selected
 }
 for(const b of buttons){
   b.addEventListener('pointerenter',e=>{if(state==='intro'&&e.pointerType==='mouse')over=b.id});
   b.addEventListener('pointerleave',()=>{if(over===b.id)over=null});
 }
 window.addEventListener('blur',()=>over=null);
 return {reset,observe,offer,get hunter(){return selected==='fang'}}
})();
