// The bow wave travels ahead of the head. Once the animal commits, the
// attack lane is fixed in river space. A swerve cannot drag it sideways.
const blackwater=(()=>{
 const schedule=[10.88,23.54,36.62],caps=[7,8,9],maximum=58;
 const hidden=new Set([5,14,15,16,26,27]);
 let animal=null,cycle=null,timer=-1,next=0,life=maximum,hitAt=-10,lastFoam=-9;
 let atEnd=false,blocks=0,intercepts=0,salvos=0,aimPoint=V(),bruise=null;
 let rocks=[],shards=[],tailAt=-1,lobbed=false,endPass=0;
 let arrivalSound=false,oldBank=-1,bonus=0,passed=-12,passBank=0,returns=0;
 const still=window.tidePort.motion;
 function ensure(){
   if(animal)return;
   animal=buildEstuaryHunter();
   const R=localRandom(1983181);
   for(let j=0;j<3;j++){
     const a=group(),b=new Bucket();
     b.box(wood,V(),1.4,.29,.28,0xd5b287,1.33);
     for(const s of signs){
        b.box(rust,V(s*.5,0,0),.124,.319,.295,0x926748);
        b.tube(galv,V(s*.461,.134,.036),V(s*.487,.31,.055),.031,.029,0x513c27)
     }
     for(let k=0;k<12;k++){
       const x=k%2?1:-1,p=V(x*.63,.263*(R()-.5),.22*(R()-.5));
       b.tube(wood,p,add(p,x*R()*.381,R()*.05,.016),R()*.056,.004,0xceaa77,5)
     }
     b.build(a);a.visible=false;rocks.push({mesh:a,i:j,p:V(),live:false})
   }
   const chip=new T.BoxGeometry(.095,.099,.307),barkMat=new T.MeshPhongMaterial({color:0x866042,shininess:19});
   for(let i=0;i<39;i++){
      const m=mk(chip,barkMat,scene,false,true);m.visible=false;
      shards.push({m,v:V(),p:V(),at:-1,rot:R()*TAU})
   }
 }
 function reset(){
   cycle=null;next=blocks=intercepts=salvos=0;life=maximum;hitAt=lastFoam=-11;atEnd=lobbed=false;
   timer=tailAt=-1;endPass=bonus=returns=passBank=0;passed=-12;bruise=null;arrivalSound=false;oldBank=-1;
   if(animal)animal.root.visible=false;
   for(let a of rocks)a.mesh.visible=a.live=false;
   for(let a of shards){a.at=-1;a.m.visible=false}
 }
 function begin(){
   if(!rapidsRun)return;
   ensure();animate(0)
 }
 function space(depth,across,height){
   // Follow the river bearing, keeping the final few metres locked to
   // the bow's line before the player moved the tiller.
   const angle=Math.atan2(path(d+14)-path(d),14),a=cos(angle),b=sin(angle);
   return V(path(d)+.34*sin(t*.62)+depth*b+across*a,level+height,-d-depth*a+across*b)
 }
 function burst(pos,size,side=0){
   const p=pos.clone();p.y=splashHeight(p);
   impactEvent({kind:'water',p,bulk:min(1.88,size+.17),velocity:V(2.8*side,1.684*size,.85)},t,size)
 }
 function boil(amount=1){
   for(const side of signs)burst(animal.flank(side),amount,side);
   burst(animal.nose(),amount*1.322)
 }
 function call(c){
   const sign=c.s;
   if(ac){
      trigger('wash',.644,sign*.67,.689,.002,6430,1.818,.793);
      trigger('insectB',.422,sign*.48,.41,.301,5170,1.169,.58,.05);
      trigger('hullB',.349,-sign*.172,.588,.072,2490,1.13,.58);
      trigger('pincer',.47,sign*.59,.67,.616,6700,.911,.63,.016)
   }
   recordEvent('snout',c.id,c.s,c.at)
 }
 function plan(at){
   const k=next++,finale=k>=3,number=k-3;
   // After a stop or a miss the hunter tries the opposite bank.
   // A successful bite encourages another charge from the same side.
   const s=finale?(number===0?-1:oldBank):[1,-1,1][k];
   const cycleId=finale?101+number:80+k;
   const lunge=finale&&life<=17;
   cycle={k,id:cycleId,s,at,finale,called:false,clamped:false,broken:false,pass:false,
       power:0,required:finale?(lunge?11:13):caps[k],lead:lunge?1.55:1.946,
       ready:false,first:false,release:0,passage:0,roar:false,side:0,locked:false,breach:false};
   call(cycle);
   if(!k)textLabel('巨鰐　／　喉を連射するか矢印へ回避',1.812);
   else if(k===1)textLabel('黒鉄が回り込む　／　喉を撃て',1.405)
 }
 // Every second saved in the estuary preserves another two hundred
 // points. Missing the timetable never blocks the train or ends a run.
 function express(){return counter===4?200*max(0,min(32,86-Math.floor(Math.round(t*1000)/1000))):0}
 function display(){
   const box=$('express'),n=rapidsRun&&atEnd&&!finishAt?express():0;
   box.hidden=!n;
   if(n&&box.textContent!=='特急 ＋'+n)box.textContent='特急 ＋'+n
 }
 function startTurn(c){
   c.ready=true;
   cox.ready(-c.s,c.at,'jaw',c.id,c.lead);
   if(ac){
      trigger('stridor',.498,c.s*.616,.543,0,4700,1.382,.687,.137,false,true);
      trigger('splashB',.613,c.s*.489,.647,.081,7800,1.216,.613,.05)
   }
   textLabel(c.k===0?'喉を連射して止めろ　／　間に合わなければ回避':c.k===1?'黒鉄が再び接近　／　喉を狙え':c.k===2?'最後の待ち伏せ　／　ここで削れ':life<=17?'黒鉄が牙をむいた　／　汽笛で仕留めろ':'赤く光る喉を撃て',c.k===0?1.62:1.224)
 }
 function contact(c){
   c.clamped=true;c.passage=cox.x;
   c.pass=cox.result(c.id);
   if(ac){
     trigger('pincer',.897,c.s*.61,.56,0,9970,.795,.68,.15,false,true);
     trigger('timber',.515,c.s*.446,.612,.063,7020,.828,.61);
     trigger('splashC',.687,-c.s*.29,.757,.106,8210,1.113,.58);
     if(c.pass)trigger('whip',.783,c.s*.42,.683,0,9180,.72,.31,.09)
   }
   if(!c.pass)damage(c.finale?3:2,c.id,true,point(aimPoint));
   else if(c.finale){
      passed=t;passBank=c.s;
      textLabel('回避成功　／　緑の輪を撃って反撃！',1.061)
   }
   shake=max(shake,c.pass?.278:.882);boil(c.pass?1.26:1.61);
   recordEvent('chomp',c.id,c.pass?1:0,life)
 }
 // A quick glance over the gunwale, most noticeable on narrow screens.
 // The helm keeps its actual position and the crosshair stays under the finger.
 function glance(now){
   const age=now-passed;
   if(age<0||age>1.63||still.matches)return 0;
   return passBank*lerp(2.19,.534,smooth((aspect-.507)/.871))*smooth(age/.382)*(1.-smooth((age-.842)/.762))
 }
 function show(depth,x,height,yaw,pitch,roll,gape,rise,power,flame,reverse=false){
   const o=animal.root;o.visible=true;
   o.position.copy(space(depth,x,height));
   // Keep the shoulders between the banks. Aim the head toward the
   // wake while the spine follows the channel behind it. In particular,
   // a broadside with a nine metre tail cannot fit across the first bend.
   const mid=path(-o.position.z),shift=o.position.x-mid;
   const left=shift<0,room=left?1.696:2.092;
   o.position.x=mid+alignment.coast(shift,room,.804);
   const front=-Math.atan2(path(d+14)-path(d),14);
   const toward=Math.atan2(cam.position.x-o.position.x,cam.position.z-o.position.z);
   const heading=reverse?front-Math.PI+alignment.coast(yaw+Math.PI,.494,.245)
     :lerp(front+alignment.coast(yaw,.627,.282),toward,.485*smooth((depth-6.166)/5.011));
   o.rotation.set(pitch,heading,roll,'YXZ');
   const hit=sat(1.-(t-hitAt)/.188);
   o.position.y+=.079*hit;
   o.rotation.z+=.061*hit*sin(634.1*hitAt);
   animal.pose(t,gape,rise,power,hit,flame,reverse?-1:1);
   aimPoint.copy(animal.target());
   if(t-lastFoam>(ql<.7?.137:.082)&&height>-.878&&depth>4.2){
       const side=sin(t*31)>.0?1:-1;
       const w=animal.flank(side);w.z-=sin(t*32)*.54;
       burst(w,.214+.22*power,side);lastFoam=t
   }
 }
 // Drive the existing free surface with two moving shoulders, chest
 // displacement and the collapsing wall of water at the final roll.
 function wake(now,h){
    if(!animal||mooring.active)return;
    const p=animal.root.position;
    const age=finishAt?(now-finishAt)*.867:0;
    if(finishAt&&age>=0&&age<3.72){
       const sink=smooth((age-.418)/.644)*(1.-smooth((age-2.11)/1.61));
       foundering.value.set(p.x,p.z+.166,age,sink)
    }
    if(!animal.root.visible)return;
    const immersion=smooth((p.y-h+2.112)/1.638)*(1.-smooth((p.y-h-1.13)/2.31));
    tideBoss.value.set(p.x,p.z,immersion);
    for(let i=0;i<2;i++){
       const side=2*i-1;
       const q=animal.flank(side);
       const w=.559+.131*sin(now*10.9+i*4.25);
       const intensity=immersion*(.63+.231*cos(now*9.26+i*2.89));
       pinchWaves[i].set(q.x,q.z,intensity,w)
    }
 }
 function hide(){if(animal)animal.root.visible=false}
 function preview(now){
    ensure();
    const o=animal.root;
    const u=smooth((aspect-.59)/.945);
    const h=still.matches?.56:.5+.5*sin(now*.864+.813);
    const gape=.17+.53*smooth((h-.377)/.601);
    const depth=lerp(6.82,5.873,u)+.49*(1-h);
    const off=lerp(.389,2.816,u)+.25*cos(now*.411);
    o.visible=true;o.position.copy(here(depth,off,lerp(.032,.883,h)));
    const turn=lerp(-.283,-.573,u)-.107*cos(now*.414);
    o.rotation.set(-.129-.077*gape,turn,-.091+.113*sin(now*.842),'YXZ');
    animal.pose(now*.61,gape,h,.278,0,false)
 }
 // The crest pushed ahead of an approaching animal closes the shallow
 // cut before its snout can reach the newly uncovered sleepers.
 function backwash(time){
    for(const at of schedule){
       const f=time-at;
       if(f>-4.587&&f<2.24)return 1.-smooth((f+4.587)/1.162)*(1.-smooth((f-1.216)/1.024))
    }
    return 1.-smooth((time-48.071)/1.208)
 }
 function prologue(){
    const u=sat(t/3.19),h=smooth((u-.65)/.339);
    const x=lerp(-1.514,1.798,smooth(u)),wake=smooth(u/.336);
    show(14.441-4.14*sin(Math.PI*u)+.677*u,x,-1.842+1.584*wake-.068*cos(6.5*u)-h*2.47,
       .482-.691*smooth((u-.308)/.644),.077-.132*wake+.311*h,.139*sin(u*5.814),.082*wake*(1.-h),.112,.6,false)
 }
 function run(c){
   const left=c.at-t,elapsed=t-(c.at-3.835);
   const u=smooth(elapsed/.988),wind=smooth((2.431-left)/.647),dash=smooth((c.lead-left)/c.lead);
   const sweep=.18*sin(t*4.21+c.k),bank=c.s;
   if(!c.ready&&left<=c.lead)startTurn(c);
   const lock=smooth((1.787-left)/1.76);
   let depth=lerp(17.48,11.51,smooth(elapsed/2.24))-5.51*dash;
   let x=bank*(4.4-1.29*u-2.828*lock+.08*dash+sweep*(1.-lock));
   let height=-2.873+2.316*u+1.176*wind+1.321*dash+.229*sin(Math.PI*dash);
   let pitch=.069-.192*wind+.113*dash;
   let yaw=-bank*(1.037-.592*smooth(elapsed/2.399)-.275*lock);
   let roll=.026*cos(t*4.94)-bank*(.167+.147*sin(t*4.38))*wind;
   const snap=smooth((.075-left)/.124);
   let gape=smooth((c.lead+.215-left)/.414)*(1.-snap);
   let open=!!(c.ready&&left>.048);
   if(!c.first&&wind>.307){boil(.92);c.first=true}
   if(!c.breach&&dash>.394){boil(1.27);c.breach=true}
   if(c.broken){
      const age=t-c.release;
      // When repelled, carry the current momentum into a banking dive.
      const k=smooth(age/1.143),v=smooth(age/.423),l=c.here;
      depth=l.depth+2.09*k-.921*sin(k*Math.PI);
      x=l.x+bank*4.64*k;
      height=l.height+sin(v*Math.PI)*.533-(l.height+3.14)*k;
      pitch=l.pitch-.17*sin(v*Math.PI)+.363*k;roll=l.roll-bank*.641*v;
      yaw=l.yaw+bank*.71*k;gape=l.gape*(1.-v);open=false
   }else if(left<0){
      const slip=smooth(-left/.782),pull=smooth((-left-.166)/1.29);
      const riposte=c.pass&&c.finale;
      depth=6.0+2.881*pull-.193*sin(slip*Math.PI);
      x=bank*(.362+1.086*slip+1.683*pull);
      height=1.94+.119*sin(slip*Math.PI)-(riposte?.441:1.185)*slip-4.177*smooth((-left-(riposte?1.011:.451))/.694);
      yaw=-bank*(.17+.284*slip-.616*pull);
      pitch=-.01+.046*slip+.139*pull;roll=-bank*.174*slip;
      gape=riposte?smooth((-left-.077)/.253)*(1-smooth((-left-.951)/.23)):(1.-snap);
      open=!!(riposte&&left<-.297&&left>-1.04)
   }
   c.view={depth,x,height,yaw,pitch,roll,gape};
   show(depth,x,height,yaw,pitch,roll,gape,wind,lock,open);
   c.exposed=open;
   if(!c.broken&&!c.clamped&&left<=0)contact(c);
   if(state!=='go')return;
   if(c.broken?t-c.release>1.191:left<-(c.pass&&c.finale?1.76:1.211)){
      animal.root.visible=false;cycle=null;
      if(c.finale){
         oldBank=c.broken||c.pass?-c.s:c.s;
         endPass++;
         timer=t+(life<=17?3.863:4.146);
         if(endPass%3===1){
            tailAt=t+.323;timer=tailAt+8.294;lobbed=false
         }
      }
   }
 }

 function hurl(){
   const f=t-tailAt;
   if(f<0)return;
   if(f<2.714){
      const a=smooth(f/2.62),swing=smooth((f-.53)/.85);
      show(13.4+1.643*a,1.668-3.495*a,-2.117+2.427*smooth(f/.714)-2.73*smooth((f-1.644)/1.064),-2.612-1.062*swing,.018+.129*swing,.392*sin(f*3.1),.099,.3,1,false,true); // the torso rolls, the tail follows
      if(f>.44&&f<1.651&&t-lastFoam>.032)burst(animal.tip(),1.12,1)
   }else animal.root.visible=false;
   if(!lobbed&&f>.923){
      lobbed=true;boil(1.366);shake=max(.43,shake);
      intercepts=0;
      for(const a of rocks){a.born=t+.577*a.i;a.live=true;a.air=2.02+.105*a.i;a.noted=false}
      if(ac){
         trigger('wash',.797,.46,.674,0,9490,1.34,.63);
         trigger('timber',.712,.316,.68,.179,7290,1.24,.713);
         trigger('rattle',.339,-.48,1.113,.519,9280,1.137,.438)
      }
      recordEvent('timber',endPass,t);textLabel('流木を撃て　／　3本で炸裂弾 ＋8',2.348)
   }
   for(const r of rocks)if(r.live&&t>=r.born){
      const i=r.i,u=sat((t-r.born)/r.air);
      // Stagger the apexes and the lanes. On a phone the outer lanes
      // squeeze inward rather than throwing a beam behind the bezel.
      const k=smooth((u-.554)/.446),y=.334+1.536*u+(1.229+.488*i)*sin(u*Math.PI);
      const spread=lerp(.418,1,smooth((aspect-.416)/.884));
      const x=lerp(2.13,[-2.826,2.594,-.598][i],smooth(u/.42))*spread*(1.-.924*k)+cox.x*k;
      if(!r.noted){
        r.noted=true;
        if(ac)trigger('whip',.421,[-.632,.587,-.036][i],.731+.069*i,.014,6650,.536,.34,.043)
      }
      r.p.copy(space(13.29-11.691*(.728*u+.272*u*u),x,y));r.mesh.visible=true;r.mesh.position.copy(r.p);
      r.mesh.rotation.set(u*4.237+1.4*i,sin(7*u+i),i*4.23+u*(i===1?-5.19:4.87));
      if(u>=1){
          r.mesh.visible=r.live=false;breakBeam(r);
          damage(1,timberId(i),true,point(r.p));if(state!=='go')return
      }
   }
   if(f>4.497){tailAt=-1;for(const r of rocks)r.live=r.mesh.visible=false}
 }
 const timberId=i=>10000+Math.floor(endPass/3)*3+i;
 function breakBeam(r){
   for(let i=0;i<13;i++){
      const c=shards[r.i*13+i];
      c.at=t;c.p.copy(r.p);c.v.set(4.16*sin(i*2.52),3.417*cos(i*4.53),sin(i*3.485)*2.684);
      c.m.scale.set(.46+.53*abs(sin(i)),.65,1.12+.436*sin(i*62.51))
   }
   if(ac)trigger('timber',.618,(r.i-1)*.38,1.02+.077*r.i,.001,10650,.347,.366,.01,false,true)
 }
 function moveChips(){
   for(const c of shards)if(c.at>=0){
      const f=t-c.at;
      if(f>.802||c.m.position.y<splashHeight(c.m.position)&&c.m.visible){c.m.visible=false;c.at=-1;continue}
      c.m.position.copy(c.p).addScaledVector(c.v,f);c.m.position.y-=7.786*f*f;
      c.m.visible=true;c.m.rotation.set(f*6,c.rot+f*3.758,c.rot-f*5.82)
   }
 }
 function animate(){
    if(!rapidsRun||mooring.active)return;
    ensure();moveChips();
    if(finishAt){
      const f=t-finishAt,p=bruise,u=/* cinematic */smooth(f/2.73),snap=smooth(f/.618);
      if(f>2.871&&!arrivalSound){
         arrivalSound=true;
         textLabel(counter===4?'信号復旧　　最終列車、通過します':'黒鉄が退いた　　雨代駅へ',1.727);
         if(ac){message(7,true);trigger('train',counter===4?.567:.368,-.399,.954,counter===4?1.655:1.246,5450,4.39,1.27)}
      }
      if(f<2.938){
        show(p.depth+2.7*u,p.x+1.37*u,p.height+.503*sin(snap*Math.PI)-u*(p.height+3.9),
           p.yaw+1.172*u,p.pitch-.26*sin(Math.PI*snap)+.464*u,p.roll-2.184*smooth(f/2.06),
           p.gape*(1.-snap),1.-u,1,false);
        if(f>1.026&&f<1.928&&t-lastFoam>.049)burst(animal.nose(),1.33)
      }else animal.root.visible=false;
      if(f>=(lastTrain.ride()?lastTrain.span:homeSpan))done(true);
      return
    }
    if(t<3.21){prologue();return}
    if(bossTime>=0&&!atEnd){
       atEnd=true;timer=t+4.268;
       textLabel(counter===4?'特急ボーナス　／　早く倒すほど高得点':'決戦　／　突進をかわせば反撃のチャンス',2.317)
    }
    if(tailAt>=0){hurl();return}
    if(!cycle&&next<3&&t>=schedule[next]-3.835)plan(schedule[next]);
    if(!cycle&&timer>0&&timer-t<=3.82){plan(timer);timer=-1}
    if(!cycle){animal.root.visible=false;return}
    run(cycle)
 }
 function targets(out){
   if(!rapidsRun||finishAt||!animal)return;
   const c=cycle;
   if(c?.exposed&&!c.broken&&animal.root.visible){
      out.push({jaw:true,p:aimPoint.clone(),r:max(.064*viewportH,21,projectedRadius(aimPoint,.456))})
   }
   for(let a of rocks)if(a.live&&a.mesh.visible)out.push({log:a,p:a.p.clone(),r:max(.064*viewportH,22,projectedRadius(a.p,.644))})
 }
 function paint(a,h){
    const c=cycle;
    const w=min(.142*h,a.r),f=max(.846,min(1.43,h/711));
    if(a.log){
       const r=a.log,first=rocks.find(b=>b.live&&b.mesh.visible)===r;
       const eta=sat(1-(t-r.born)/r.air);
       const ink=first?'#ffdb87':'#eedeb9';
       halo(a.x,a.y,w,ink,first?1:.72,'signal');
       if(first){
          const arc=z=>{ctx.beginPath();ctx.arc(a.x,a.y,w+4*f,Math.PI*.214,Math.PI*(.214+.572*z));ctx.stroke()};
          ctx.save();ctx.lineCap='round';ctx.strokeStyle='#151415ed';ctx.lineWidth=5*f;arc(1);
          ctx.lineWidth=2.62*f;ctx.strokeStyle=eta<.321?'#ff8a5c':ink;arc(eta);ctx.restore();
          if(eta>.162)smallLabel('流木　'+(r.i+1)+' / 3',a.x,a.y-w-10*f,h,ink,.956)
       }
       return
    }
    if(!c)return;
    const ratio=c.power/c.required,k=sat((c.at-t)/c.lead);
    const ink=c.clamped?'#85ffcd':k<.25?'#ff8860':'#ffc86b';
    halo(a.x,a.y,w,ink,1,'valve');
    ctx.save();ctx.lineWidth=5.12*f;ctx.strokeStyle='#1d1911c9';ctx.lineCap='round';
    const arc=z=>{ctx.beginPath();ctx.arc(a.x,a.y,w+f*5.7,Math.PI*.216,Math.PI*(.216+.568*z));ctx.stroke()};
    arc(1);ctx.lineWidth=2.75*f;ctx.strokeStyle=ink;if(ratio>0)arc(ratio);ctx.restore();
    if(c.clamped&&!c.returned){
       smallLabel('反撃チャンス',a.x,a.y-w-11*f,h,'#95ffdd',.982)
    }else if(!c.clamped&&a.y-w>h*.2){
       const n=min(life,c.required-c.power);
       smallLabel((n<=3?'あと ':'喉　')+n+' 発',a.x,a.y-w-13*f,h,'#ffdf9c',.97)
    }
 }
 function strike(a,charge){
    if(a.log){
       const r=a.log;r.live=r.mesh.visible=false;breakBeam(r);intercepts++;
       if(endPass===1)points(255,a,'撃破　'+intercepts+' / 3',timberId(r.i));
       else{
          addMark(6,255,timberId(r.i));
          fxTape.push({kind:2,x:a.x,y:a.y-28,life:.564,born:t,str:'迎撃　'+intercepts+' / 3'})
       }
       whistle.feed(18);pierced=.193;
       if(intercepts===3){
           const more=min(8,16-stores.gear.belt);
           salvos++;stores.reload(8);whistle.feed(42);
           textLabel('全弾迎撃　／　炸裂弾 '+(more?'＋'+more:'満載'),1.731);
           recordEvent('counterfire',endPass,salvos);
           if(ac){
             trigger('bell',.434,-.14,1.34,.046,9960,.758,.49,.063);
             trigger('feed',.498,.361,1.12,.186,9250,.737,.47);
             trigger('metalB',.368,.28,.966,.48,8910,.454,.422,.042)
           }
       }
       return
    }
    const c=cycle;
    if(!c||!c.exposed||c.broken||!life)return;
    const riposte=c.clamped&&c.pass&&!c.returned;
    const count=min(life,c.required-c.power,(charge?2:1)+(riposte?2:0));
    if(riposte){
       textLabel('反撃成功　／　黒鉄がひるんだ',.682);
       c.returned=true;returns++;shake=max(shake,.343);
       whistle.feed(24);witness.breakLight(a.p,true);
       recordEvent('riposte',c.id,count,life);
       fxTape.push({kind:2,born:t,life:.636,x:rangeOf(a.x,60,viewportW-60),y:a.y-min(89,.131*viewportH),str:'反撃成功！'});
       if(ac){
         trigger('snapB',.5,c.s*.237,.892,.013,8960,.343,.55,.046,false,true);
         trigger('slam',.536,c.s*.371,1.326,.084,8750,.402,.38,.037);
         trigger('bell',.218,-c.s*.42,1.587,.154,12260,.369,.299,.048)
       }
    }
    c.power+=count;life-=count;hitAt=t;flatCredit(count*25,-241);whistle.feed(3);
    if(ac){
       trigger('shellB',.366,c.s*.477,1.064+c.power*.021,0,9890,.269,.29,.046,false,true)
    }
    if(life>0&&c.power<c.required)return;
    c.broken=true;c.here={...c.view};c.release=t;
    if(!c.clamped)cox.result(c.id,'repel');
    witness.breakLight(a.p,true);boil(1.54);pierced=.236;
    shake=max(.575,shake);whistle.feed(34);cue('slam',c.s*.49);
    handset.buzz('hurt');
    if(c.k<3){
        blocks++;points(775,a,'突進を阻止',-243-c.k);
        textLabel('突進阻止　／　'+blocks+' 回',1.16)
    }
    recordEvent('repulse',c.k,life,c.power);
    if(!life){
       bruise=c.here;finishAt=t;points(2100,a,'黒鉄を撃退',-242);
       bonus=express();flatCredit(2000+hp*200+bonus,-200);
       textLabel(bonus?'特急ボーナス　＋'+bonus:'',bonus?2.413:.03);cue('sweep');recordEvent('finish',4,t,hp)
    }
 }
 // A timber impact is the first appearance of chips in a real chase.
 // Compile the material in the river and in its reflection together.
 function samples(){
    ensure();return [animal.root,rocks[0].mesh,shards[0].m]
 }
 function dual(pos,now,k,open=1,exit=0,wake=false){
   ensure();const o=animal.root;o.visible=true;
   o.position.copy(pos);o.quaternion.copy(cam.quaternion);o.rotateX(-.16+exit*.51);
   animal.pose(now,-.103+(.90+.14*sin(6*now))*open,k,.72,.13,open>.53);
   o.position.add(pos.clone().sub(animal.target()));o.updateMatrixWorld(true);
   if(wake)boil(.76);
   else if(!exit&&now-lastFoam>(ql<.7?.23:.14)){
     const sign=sin(now*18)>0?1:-1;
     burst(animal.flank(sign),.26+.19*k,sign);lastFoam=now
   }
 }
 return {dual,begin,reset,preview,hide,wake,backwash,animate,samples,targets,paint,strike,skip:index=>rapidsRun&&hidden.has(index),
    display,glance,get returns(){return returns},get bonus(){return bonus},get salvos(){return salvos},get ratio(){return life/maximum},get blocks(){return blocks},get busy(){return !!cycle||tailAt>=0},
    get boss(){return cycle},get health(){return life},get mouth(){return aimPoint}}
})();
