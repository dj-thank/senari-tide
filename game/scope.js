// All markers are derived from the actual moving targets. Never tag a
// dormant perch, an arm still under water or an animal behind a nearer head.
const response={at:-10,kind:'',burst:-1,wound:-12,side:1,cost:0,reason:'',feedbackAt:-4};
function resetResponse(){
 Object.assign(response,{at:-10,kind:'',burst:-1,wound:-12,reason:'',feedbackAt:-4})
}
function impactHUD(side,cost,reason){Object.assign(response,{side,cost,reason,wound:t})}
const depthAt=p=>-p.clone().applyMatrix4(cam.matrixWorldInverse).z;
function resolveRound(x,y,active){
 let hit=null,best=1.01,front=Infinity,under=null;
 const test=(a,ratio)=>{
   if(ratio>1.0001)return;
   const z=depthAt(a.p);
   if(z<=0)return;
   // A head more than a third of a metre closer always intercepts the
   // shot. Only use screen distance to resolve overlapping assist edges.
   const gap=min(.342,.068*z);
   if(!hit||z<front-gap||abs(z-front)<=gap&&ratio<best){
     hit=a;best=ratio;front=z
   }
 };
 for(const a of active){
   if(a.lever){test(a,max(abs(x-a.x)/a.halfX,abs(y-a.y)/a.halfY));continue}
   let r=a.r;
   if(guided&&!a.school)r+=min(viewportH*.013,r*.234);
   const gap=Math.hypot(x-a.x,y-a.y);
   test(a,gap/r);
   // A shot into the upper mask, outside the mouth, is a normal hit.
   // Project the actual posed helmet, never equate the whole bracket or
   // wing span with the vulnerable core. Let nearer solids intercept it.
   if(a.runner&&a.brow&&gap>r){
      const q=point(a.brow);
      const cr=projectedRadius(a.brow,a.shellSize*.345);
      const side=(x-q.x)/cr,up=(y-q.y)/cr;
      if(q.ok&&side*side*.871+up*up*1.269<1){
         test({...a,...q,p:a.brow,focus:false,face:true},1)
      }
   }
   // At point blank a hit on the solid face outside the red gland
   // should neither go through the head nor count as a critical hit.
   if(a.school||!a.b||a.b.size<.052*viewportH||a.b.dormant)continue;
   const b=a.b,p=point(b.eye);
   const size=projectedRadius(b.eye,b.scale*.346);
   const u=Math.hypot((x-p.x)*.83,(y-p.y)*1.12)/size;
   if(p.ok&&u<1.&&(!under||b.range<under.b.range))under={...a,...p,p:b.eye,focus:false,face:true}
 }
 if(under&&(!hit||under.b!==hit.b&&under.b.range<front-.335)){
    hit=under;front=under.b.range;best=1
 }
 if(!mooring.active&&!railRun){
   const span=testSpan(x,y);
   // Do not let a forgiving wing edge steal a shot on its own mouth.
   if(span&&(!hit||span.b!==hit.b&&depthAt(span.p)<front-.31)){hit=span;best=1}
 }
 const obstacle=shotCover(hit,x/viewportW,y/viewportH);
 return {hit:obstacle?null:hit,best,obstacle}
}
function feedback(hit,dist){
 const b=hit.b,hp0=b?.life;
 let kind=hit.burst||hit.spore?'finish':hit.block?'plate':hit.frayed?(b.live?'span':'finish'):b&&hp0<=0||hit.m&&!hit.m.hp?'finish':hit.s?'light':hit.focus&&dist<(hit.runner?.581:.8)?'crit':'strike';
 const stutter=response.kind==='finish'&&t-response.at<.134;
 if(!stutter||kind==='finish'){
   response.at=t;response.kind=kind;response.burst=strikeN
 }
 const f=ac&&t-response.feedbackAt>.12;
 if(f){
   const s=rangeOf(2*hit.x/viewportW-1,-.82,.82);
   if(kind==='plate'){
      trigger('metalB',.322,s,1.426,.008,13140,.207,.219,.016,false,true);
      trigger('slideB',.188,-s,.931,.04,9360,.228,.171,.035,false,true)
   }else if(kind==='finish'||kind==='crit'){
      trigger('pincer',.415,s,1.25,.019,9480,.284,.23,.017,false,true);
      trigger('timber',.34,s,.795,.033,7260,.397,.31,.039)
   }else if(b&&!hit.frayed||hit.m||hit.runner){
      trigger('insectB',.183,s,1.38,.018,8360,.196,.15,.008,false,true)
   }
   response.feedbackAt=t
 }
}
function priority(active){
 if(finishAt)return null;
 let chosen=null;
 for(const a of active){
   const b=a.b;
   if(!b||b.dormant||!b.exposed||b.plated||b.barrier||!b.loose||b.remaining<.006)continue;
   if(b.remaining>(guided?1.86:b.hook?1.337:1.218))continue;
   if(a.x<8||a.y<8||a.x>viewportW-8||a.y>viewportH-8)continue;
   if(!chosen||b.remaining<chosen.b.remaining)chosen=a
 }
 return chosen
}
// Four separated brackets allow a finger, a sight, a reflection and a moving
// weak spot to coincide. The centre remains open even on a 360px screen.
function halo(x,y,r,ink,strength,style='head'){
 const f=max(.84,min(1.466,viewportH/733));
 const ring=style==='signal',boss=style==='valve',fast=style==='chase';
 ctx.save();ctx.translate(x,y);ctx.lineJoin='round';ctx.lineCap='round';ctx.globalAlpha*=strength;
 ctx.beginPath();
 for(const s of [-1,1]){
    if(ring){
       for(const j of [-1,1]){
          const c=(s>0?0:Math.PI)+j*.786;
          ctx.moveTo(r*cos(c-.288),r*sin(c-.288));ctx.arc(0,0,r,c-.288,c+.288)
       }
       continue
    }
    const offset=s<0?Math.PI:0,len=(boss?.627:fast?.804:.54);
    ctx.moveTo(r*cos(offset-len),r*sin(offset-len));
    ctx.arc(0,0,r,offset-len,offset+len);
    ctx.moveTo(s*(r+5.51*f),-4.05*f);ctx.lineTo(s*(r+.85*f),0);ctx.lineTo(s*(r+5.51*f),4.05*f)
 }
 ctx.strokeStyle='#061e20db';ctx.lineWidth=f*(ring?6.18:fast?7.55:6.1);ctx.stroke();
 ctx.lineWidth=f*(ring?2.93:fast?3.71:2.89);ctx.strokeStyle=ink;ctx.stroke();
 ctx.restore()
}
function smallLabel(msg,x,y,h,ink='#fffce5',factor=1){
 const sz=max(12,min(24,h*.0196))*factor;
 ctx.save();ctx.font='700 '+sz+'px "Yu Gothic",Meiryo,sans-serif';
 const len=ctx.measureText(msg).width+sz*1.16;
 x=rangeOf(x,len*.5+6,viewportW-len*.5-6);
 const top=rangeOf(y,.045*h,.911*h);
 ctx.fillStyle='rgba(3,22,20,.84)';ctx.beginPath();ctx.roundRect(x-len*.5,top-sz*1.2,len,sz*1.67,sz*.223);ctx.fill();
 ctx.fillStyle=ink;ctx.textAlign='center';ctx.fillText(msg,x,top);ctx.restore()
}
function paintMark(a,h,threat){
 const f=max(.86,min(1.44,h/805)),rr=min(a.r*(1.043+.035*sin(t*6)),h*.153);
 if(a.pick){stores.mark(a,h,threat);return}
 if(a.jaw||a.log){blackwater.paint(a,h);return}
 if(a.spore){medusa.mark(a,h);return}
 if(a.s){
   const aimable=a.x>.035*viewportW&&a.x<viewportW*.965&&a.y>h*.041&&a.y<h*.923;
   if(!aimable)return;
   const head=threat&&Math.abs(a.x-threat.x)<rr+threat.r+48*f;
   const blocked=head&&Math.abs(a.y-threat.y)<rr+threat.r*.97;
   if(blocked)return;
   const below=head&&threat.y<=a.y&&Math.abs(a.y-threat.y)<rr+threat.r+42*f;
   halo(a.x,a.y,rr,'#4af1d2',1.,'signal');
   if(!below||a.y+rr+31*f<h*.81)
     smallLabel((guided||counter===0)?hp<8?'回復　＋1':'信号　掃討':'信号',a.x,below?a.y+rr+26*f:a.y-rr-12*f,h,'#acfbe7',.953)
 }else if(a.m){
   halo(a.x,a.y,rr,'#ff9239',1.,'valve');
   const size=min(rr*1.76,78*f),x=a.x-size*.5,y=a.y-rr-8*f;
   ctx.save();ctx.fillStyle='#17120edb';ctx.fillRect(x-2,y-2,size+4,4*f+4);
   ctx.fillStyle='#ffdb96';ctx.fillRect(x,y,size*a.m.hp/a.m.cap,4*f);
   if(guided&&a.m.hp===a.m.cap)smallLabel(a.m.s?'鋏を撃て':'ここを連射',a.x,y-11*f,h);
   ctx.restore()
 }
}
function drawScope(a,w,h){
 if(!a)return;
 const b=a.b,f=max(.78,min(1.39,h/816)),gap=b.remaining;
 const pinch=1.-smooth((gap-.046)/.931);
 const rim=min(.134*h,max(21*f,(a.r*(1.14-.19*pinch)+5.913*f)));
 const open=b.weak>.329;
 halo(a.x,a.y,rim,open?'#ff8432':'#ffa139',guided?1:open?.972:.718);
 const last=cox.turns.at(-1);
 if(last&&(last.success||last.repel)&&last.index!==b.index&&t-last.end<.937&&gap<1.25&&gap>.283&&!b.ram){
    smallLabel('次の口を撃て',a.x,a.y-rim-13*f,h,'#ffbc86');
 }else if(guided&&(watchBook.down<1||b.ram&&t<12)&&gap>.468){
    const note=b.ram?'口が開いた！':open?'赤い口を撃て':'ここを連射';
    smallLabel(note,a.x,a.y-rim-13*f,h,'#ffe0a8')
 }
}
function drawResponse(w,h){
 if(readyShot){
   const touch=matchMedia('(pointer:coarse)').matches;
   smallLabel('修理完了　／　'+(joyLink.ready?joyLink.name('fire'):proLink.ready?'ZR':handset.aiming?'RT・R2':touch?'タッチ':'左クリックか Space')+' で再開',w*.5,h*.25,h,'#feeaac',w/h<.64?.884:1.213);
   smallLabel('次の一発まで敵は動きません',w*.5,h*.25+max(24,h*.044),h,'#c7f8ee',.943);
   return
 }
 const f=max(.743,min(1.41,h/804)),age=t-response.wound;
 if(age>=0&&age<1.013){
    const u=sat(age/.914);
    // #collision already lights the side taking the blow. A second rotated
    // desktop-size gradient here introduced a new GPU pass on the first hit.
    ctx.save();ctx.globalAlpha=(1-smooth((u-.653)/.347));
    smallLabel(response.reason+'　−'+response.cost,min(w*.266,w*.032+96*f),h*.183-9*f*u,h,'#ffab84',.953);ctx.restore()
 }
 if(t<coverUntil){
   const u=sat((coverUntil-t)/2.15);
   ctx.save();ctx.globalAlpha=.611+.251*sin(t*14.);ctx.fillStyle='#70ffe2';
   ctx.fillRect((w-.263*w*u)*.5,h*.119,w*.263*u,3*f);ctx.restore();
   smallLabel('防護中',w*.5,h*.109,h,'#aeffef')
 }
 const b=bugs.find(b=>b.live&&b.plated&&b.exposed&&b.remaining<2.07&&!b.dormant);
 if(b&&(!cox.grip||cox.grip.index!==b.index)&&b.remaining>1.15){
    const p=point(b.eye),r=min(b.size,.124*h);
    if(p.ok&&p.x>0&&p.x<w&&p.y>0&&p.y<h)
       smallLabel('弾をはじく殻　／　爪を待て',p.x,p.y-r-12*f,h,'#ffdc81')
 }
}
