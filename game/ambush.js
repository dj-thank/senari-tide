// 瀬鳴島。The tide marks are the clock for the whole valley. Fliers wait
// in the scenery or outside the lens. The boat reaches them at cruise speed.
const riverClock=a=>6.1*a+.79*(1.-cos(.94*a))/.94+.34*sin(1.66*a)/1.66;
const knots=[
  // Route coordinate, river side, broken end, height, slant.
  [21.46,-1,1.51,3.36,.17],
  [91.38,-1,.68,3.86,.41],
  [101.91,1,1.16,3.13,.52],
  [190.81,1,1.59,4.14,.28],
  [258.26,-1,1.07,3.97,.41],
  [264.77,1,.61,3.42,.31]
];
function roostPoint(id,u){
  const [f,s,x,h,tilt]=knots[id];
  return here(f+.24*u+.183*sin(u*2.94),s*(x+u),h+tilt*u+.159*sin(2.26*u)+.086*cos(u*4.1))
}
function growRoost(){
 const prev=seed,past=groveSeed,R=localRandom(173239);groveSeed=1928173;
 for(let i=0;i<knots.length;i++){
   const [f,s,x,h]=knots[i],B=new Bucket(),limb=group(),yew=R()>.5?0xa38364:0xa6a48a;
   let root=here(f+1.93,s*8.6,.201),strut=roostPoint(i,5.27);
   let arc=arcC(root,add(root,-s*.41,.6,.27),add(strut,.36*s,-1.19,.314),strut);
   sliced(B,tideBark,arc,u=>.455-.267*u,()=>C(0xa7866d),10,14,.96,.139);
   for(let j=0;j<27;j++){
     const u=j/5,w=u+.2,p=roostPoint(i,u),q=roostPoint(i,w);
     const r=.027+.031*u;
     B.tube(tideBark,p,q,r+.008,r+.009,yew,11,2.37);
     if(j%3===1)B.ell(tideBark,p,[r+.007,r+.009,r+.005],0x96765a,9,5);
     const out=j%2===0?1:-1;
     const tip=add(p,-s*(.18+.74*R()),(j%4===1?-1.:1.)*(.178+.75*R()),out*(.395+.963*R()));
     if(j%2===0){
        const mid=step(p,tip,.57);mid.y+=.126;
        B.branch(tideBark,[p,mid,tip],r*.53,.008,0x71574a,8,1.68);
        for(let k=0;k<9;k++){
           let a=TAU*k/9;
           stemLeaf(B,step(mid,tip,.31+.72*R()),V(cos(a),.71*R()-.27,sin(a)),.227+.291*R(),.058+.053*R(),.42+.84*R(),k%2===1)
        }
     }
     if(j%3===1){
       let last=p;
       for(let k=1;k<=11;k++){
         let a=k/11,l=.49+.66*sin(.589*j);
         const next=add(p,.064*sin(7*a+j),-a*(.49+l),.041*sin(j+a*4.6));
         B.tube(tideBark,last,next,.01,.007,0x6b7843,5,1.54);
         if(k%2)stemLeaf(B,next,V(sin(3.1*k),-.97,cos(2.7*k)),.135+.213*R(),.038+.021*R(),.46+.583*R(),true);
         last=next
       }
     }
   }
   B.build(limb,true);berths.push({f,limb})
 }
 seed=prev;groveSeed=past
}
const berths=[],formation=[
 // Take-off or breach, contact, attack, bank, origin, branch abscissa.
 [1.08,3.61,'hunter',-1,0,.27],
 [1.99,4.79,'hunter', 1,'wake'],
 [3.26,6.12,'hook',-1,'high'],
 [4.22,6.77,'hunter',1,'high'],
 [4.73,7.29,'hunter',-1,'wake'],
 // First broadside. The water boils off the starboard beam.
 [7.27,10.15,'ram',1,'wake'],
 [11.98,14.74,'hunter',-1,1,2.55],
 [12.41,15.49,'hunter',-1,1,.16],
 [12.94,16.25,'hook',-1,1,1.31],
 [13.55,16.72,'hunter',1,2,2.34],
 [14.12,17.31,'hunter',1,2,.34],
 [15.73,18.42,'hook',-1,'wake'],
 [16.27,18.97,'hunter',1,'high'],
 [17.37,19.71,'hunter',-1,'high'],
 // The first sound in the fog comes before the body clears the surface.
 [21.05,23.81,'hook',1,'wake'],
 [22.08,25.07,'ram',-1,'wake'],
 [22.98,25.79,'hunter',1,'high'],
 [24.29,26.93,'hunter',-1,'wake'],
 [24.53,27.67,'hook',1,'high'],
 [26.13,29.01,'hunter',-1,'high'],
 [27.48,30.17,'hook',1,3,1.84],
 [28.31,30.97,'hunter',1,3,.14],
 [28.93,31.79,'hunter',-1,'high'],
 [29.56,32.56,'hook',-1,'wake'],
 [30.62,33.49,'hunter',1,'wake'],
 [31.34,33.97,'hunter',-1,'high'],
 // Broken rail, second roost and the crossing at the last red light.
 [33.88,36.66,'ram',1,'high'],
 [35.06,37.97,'hook',-1,'wake'],
 [36.04,38.63,'hunter',1,'wake'],
 [38.15,40.72,'hunter',-1,4,2.14],
 [38.84,41.68,'hook',-1,4,.11],
 [39.41,42.34,'hunter',1,5,1.35],
 [39.87,43.05,'hunter',1,5,.083],
 [40.56,43.63,'hook',-1,'high'],
 [41.25,44.025,'hunter',1,'wake'],
 [42.14,44.65,'hunter',-1,'high'],
 [43.46,45.97,'hook',1,'wake'],
 [44.79,47.82,'ram',-1,'wake'],
 [45.53,48.39,'hunter',1,'high']
].map(([start,at,kind,side,origin,u],index)=>({start,at,kind,side,origin,u,index,perch:typeof origin==='number'}));
// Hang the animals and branches beyond the camera's far plane. A branch
// entering the fog at 77 m was faintly visible against the opening in the sky.
// These are the actual resting rigs, still excluded from the flight and hit sets.
const roostHorizon=cam.far+12;
// Keep every home, seed and launch on the original clock. In the dense
// river mist the 94 m roost is still well outside the 35 m hit volume.
function hiddenRoost(b,d){
 return leanScenery&&mobileBudget()&&b.perch&&-b.home.z-d>94
}
function disperse(){
  for(let o of berths)o.limb.visible=o.f<roostHorizon;
  for(let v of formation)v.cast=false;
  for(let b of bugs){b.live=b.mesh.visible=false;b.index=-1;hunt.reset(b.mesh,'hunter')}
  for(let v of formation)if(v.perch&&knots[v.origin][0]<roostHorizon)enlist(v)
}
function enlist(v){
  const {kind,side,origin,u,index,perch}=v;
  // Give the last hunter its own crossing window. Shift takeoff and
  // contact together so that head lock follows the horn passing the bow.
  const stagger=index===38?(undertow?.192:guided?.449:.312):0;
  const start=v.start+stagger,at=v.at+stagger;
  // A hook emerging from deep water or from above the lens can choose
  // a blind side. Commit before the first foam or sound, never in view.
  const flank=undertow&&(index===18||index===36);
  const s=flank&&Math.abs(aim.x-.5)>.042?(aim.x>.5?-1:1):nightRun&&!perch&&[1,2,3,5,11,12,13,15,17,18,22,24,25,26,28,33,35,36,37,38].includes(index)?-side:side;
  if(flank)recordEvent('flank',index,s,aim.x);
  const rig=kind==='hunter'?(index%5===3?1:0):1;
  const b=bugs.find(x=>!x.live&&x.id%2===rig)||bugs.find(x=>!x.live);
  if(!b)throw Error('No free flight skeleton for '+v.index);
  const k=b.mesh;v.cast=true;
  const r=localRandom(1747+index*93697),ram=kind==='ram',hook=kind==='hook',water=origin==='wake';
  const plated=index===18||(undertow||journey.chapter===0)&&(index===8||index===36);
  const scale=(ram?1.59:plated?1.283:hook?1.174:.899)*(.929+.109*r());
  const seed=TAU*r(),depth=ram?12.954:10.46+1.872*r();
  const home=perch?add(roostPoint(origin,u),0,.41*scale+.022,-.023):
     water?here(riverClock(start)+depth,s*(1.357+2.03*r()),-.006):here(riverClock(start)+8.6,s*3.846,16.35);
  const life=ram?5:hook?6:index>9&&index%3===0?4:3;
  Object.assign(b,{kind,plated,s,index,seed,perch,ram,hook,water,home,at,start,duration:at-start,
     scale,life,cap:life,hit:-11,flinch:0,wreck:0,dropSide:0,tornAt:-11,live:true,age:0,size:0,type:b.id%2,soaked:water,entered:false,loose:false,near:false,
     cocked:false,harried:false,warnedShell:false,locked:false,clutch:false,driven:false,prepared:false,announced:false,barrier:ram,
     drain:0,eased:0,shy:.57*r(),splay:1.79+1.56*r(),loft:1.5+2.51*r(),swept:0,weak:0,hot:V(),eye:V(),anchor:V()});
  recruit(b);hunt.reset(k,plated?'clamp':kind);k.visible=!hiddenRoost(b,d);k.scale.setScalar(scale);k.position.copy(home);
  if(water){
    riverPassage.hatch(home,s,scale);
    k.position.copy(home);k.position.y=level-3.84
  }
  b.mark.copy(k.position);
  recordEvent('arrive',index,home.y,scale)
}
function launchFlock(){
   for(let o of berths)o.limb.visible=o.f<d+roostHorizon&&o.f>d-7;
   for(let v of formation){
     if(v.cast||blackwater.skip(v.index))continue;
     if(v.perch?knots[v.origin][0]<d+roostHorizon:t>v.start-(v.origin==='high'?2.31:.787))enlist(v)
   }
}
function surfaceBlow(b,where,gain){
   const p=where.clone();p.y=splashHeight(p);
   const bulk=b.ram?1.43:.69;
   impactEvent({kind:'water',p,bulk},t,gain);
   if(gain>.52)footSound(p,bulk,true)
}
function rustle(b,phase){
  if(!ac||!masterOn)return;
  const pan=b.s*(.539+.312*abs(sin(b.seed)));
  if(phase==='lift'){
     trigger(b.water?'splashB':'wingsB',b.water?.401:.347,pan,b.ram?.599:.919,.041,7180,.67,.71);
     if(b.ram){trigger('wash',.484,pan,.617,.173,6440,1.24,.92);trigger('stridor',.351,pan,.724,.267,7090,1.737,.6,.14)}
     if(b.perch)trigger('flicker',.29,pan,.745,.022,9480,.471,.37,.41)
  }else if(phase==='lock'){
     const side=point(b.mark).x/viewportW*2-1;
     trigger(b.hook?'pincer':'insectB',b.hook?.598:.49,side*.81,b.hook?.793:1.14,.003,11900,.388,.3,.035,false,true);
     if(!b.hook)trigger(b.ram?'stridor':'hiss',b.ram?.574:.236,side,b.ram?.611:.846,.026,8710,.499,.4,.753);
     if(b.hook||b.ram)trigger('tarsus',.592,side*.66,.728,.156,8990,.413,.159,.014,false,true);
     // A short intake and a dry snap are tied to the wind-up. The
     // rushing sound at contact is conditioned on the animal surviving.
     if(!b.hook)trigger('flicker',b.ram?.392:.233,side*.69,.677+.13*cos(b.seed),.036,9790,.226,.22,.21)
  }else if(phase==='cling'){
     trigger('timber',.639,pan,.678,.017,8110,.53,.4,.007,false,true);
     trigger('hookClack',.508,pan,.684,.052,12200,.641,.71);
     trigger('stridor',.339,pan,.659,.104,8360,.769,.35,.58);
     trigger('rope',.339,pan,1.18,.097,7400,.43,.43);
     if(b.plated)trigger('rattle',.274,pan*.92,.719,.157,7790,.532,.23,.177,false,true)
  }
}

function advanceInsect(b,dt){
 const {mesh:k,seed:r,at,s,home,perch,water,ram,hook,start,scale}=b;
 const elapsed=t-start,left=at-t,f=elapsed/b.duration,u=sat(f),perching=perch&&elapsed<0;
 const lockAt=ram?1.15:hook?.455:.631;
 b.remaining=left;b.age=u;b.dormant=perching;b.soaked=water&&elapsed<-.184;
 k.visible=!(perching&&elapsed< -2.5&&hiddenRoost(b,d));
 if(!k.visible){
   b.exposed=false;b.range=-home.z-d;b.mark.copy(home);b.size=0;return
 }
 if(water&&!b.prepared&&elapsed>-.693){
   b.prepared=true;surfaceBlow(b,home,.335);
   if(ac)trigger('splash',.186,s*.726,1.248,.021,7320,.42,.342)
 }
 if(!b.announced&&elapsed>(water?-.363:perch?-.305:-.54)){
   b.announced=true;rustle(b,'lift');
   if(water)surfaceBlow(b,home,ram?1.86:.947)
 }
 if(water&&!b.entered&&elapsed>-.047){
    surfaceBlow(b,home,ram?1.49:.723);b.entered=true
 }
 if(!b.loose&&elapsed>=0){
   b.loose=true;
   recordEvent('release',b.index,b.at-t,-home.z-d)
 }
 if(b.plated&&!b.warnedShell&&left<2.064){
    b.warnedShell=true;
    recordEvent('scute',b.index,b.s,left);
    if(ac){
       trigger('hookClack',.762,b.s*.876,.612,.01,7120,.57,.44,.02,false,true);
       trigger('stridor',.753,b.s*.78,.531,.16,8180,.88,.36,.18)
    }
 }
 if(!b.cocked&&ram&&left<=1.869){b.cocked=true;cox.ready(-s,at,'ram',b.index,1.869)}
 if(!b.near&&left<=(hook?1.203:ram?.86:.826)){
   b.near=true;rustle(b,'lock');recordEvent('alarm',b.index,left)
 }
 if(left<=lockAt&&!b.locked){
    b.locked=true;b.lane=ram?0:cox.x;recordEvent('lock',b.index,left,b.lane)
 }
 // A startled animal initially keeps the position of the launch point,
 // even while the boat, water level and camera roll are changing.
 const coil=smooth((u-.418)/.223),commit=1.-smooth((left-.037)/(ram?1.056:hook?.389:.572));
 const raise=water?smooth((elapsed+.426)/.938):perch?smooth(elapsed/.916):smooth((elapsed+.778)/1.237);
 const rest=perch?1.-smooth(elapsed/.359):0;
 const lean=1.-smooth((u-.367)/.412);
 let range=lerp(ram?12.46:10.07,ram?6.811:5.295,smooth((u-.08)/.648))+.33*sin(5.32*t+r)*lean;
 let j=sin(u*4.682+r),q=cos(u*6.731+r);
 let x=s*(b.splay+.64*j-.23*q)*(.849+.151*lean);
 const cross=!ram&&!hook&&b.index%3!==1;
 x+=cross?s*(-3.884*smooth((u-.084)/.581)+.386*q):s*(.519*q+.54*sin(t*2.6+r));
 x=lerp(x,s*(ram?1.627:hook?1.067:.698+1.28*sin(r)),coil*(ram?.79:.71));
 let y=lerp(water?(ram?1.098:1.381):b.loft+.41,b.loft+.33*j,smooth(u*2.051))+.427*q+.223*sin(t*3.02+r);
 y=lerp(max(.948,y),ram?1.98:hook?1.689:2.566+.347*sin(r+1.),coil*.85);
 if(ram){y+=.427*sin(4.03*t+r);x=lerp(x,s*.631,smooth((u-.351)/.426));range+=.548*coil}
 // A hook lands on a real moving gunwale. Its feet stay there while it tears
 // at the rail and the body makes a second, much faster movement.
 let hold=hook?smooth((1.722-left)/.616):0;
 if(hook)range-=1.144*smooth((2.229-left)/.672);
 if(hook&&!b.clutch&&left<1.151){
    b.clutch=true;cox.catchRail(b);rustle(b,'cling');handset.buzz('rail');shake=max(shake,.337);recordEvent('cling',b.index,left)
 }
 const a=here(d+range,x,level+y);
 if(raise<1.){
   const from=V().copy(home);
   if(water)from.y=splashHeight(home)+lerp(-3.684,.743,smooth((elapsed+.43)/.573));
   if(!perch&&!water){
      // The sky lane follows the railway out of the haze. An insect that
      // flies under an overpass must already be below its soffit on entry.
      const far=max(0,.439-elapsed);
      from.copy(here(d+10.41+far*(5.89+far*7.42),s*(1.8+.708*q),level+3.006+.411*sin(r+elapsed*3.2)));
   }
   if(perch){from.y+=.009*sin(t*6+r);from.x+=.0071*sin(t*2.6+r)}
   a.lerp(from,1.-raise);
   if(elapsed>=0&&perch)a.y+=sin(Math.PI*raise)*.782;
   if(water)a.y+=1.05*sin(Math.PI*raise)*raise
 }
 if(hold>0){
    boat.updateWorldMatrix(true,false);
    const clamp=V(s*(.849+.029*sin(t*21.+r)),1.973+.034*cos(t*15.03+r),-3.183+.064*hold).applyMatrix4(boat.matrixWorld);
    a.lerp(clamp,hold)
 }
 if(commit>0){
   const pierce=ram?2.681:hook?2.236:1.954;
   const yaw=(path(d+10)-path(d))/10;
   const side=ram?.436*s:hook?.20*s:.196*s;
   const hit=here(d,.34*sin(t*.62)+(b.plated?cox.x:b.lane)+side+pierce*yaw,level+2.277+(ram?.348:hook?.253:.135));
   hit.z-=pierce;
   // The heavy morph brakes once, then scissors past the open side.
   const drive=ram?.718*smooth(commit/.734)+.282*smooth((commit-.701)/.299):commit;
   a.lerp(hit,drive);
   a.y+=(ram?.294:hook?.387:.134)*sin(commit*Math.PI)
 }
 // Close the distance in two beats. The chest checks its descent for
 // one wingbeat, the eyes lead the bank, then the legs come forwards.
 // The final bearing is a point on the boat at lock, never a path that
 // follows a last-second dodge.
 const huntHead=ram?1.193:hook?1.38:1.102;
 const watch=smooth((huntHead+.288-left)/.409)*(1.-smooth((commit-.05)/.88));
 const tense=hook?0:smooth((huntHead-left)/(ram?.261:.302))*(1.-smooth(((ram?.936:.672)-left)/(ram?.321:.202)));
 const crossbow=ram?0:hook?0:smooth((1.41-left)/.41)*(1.-smooth((.828-left)/.333));
 a.x+=s*(crossbow*(.34+.147*cos(r))-.211*tense);
 a.z+=crossbow*.71-tense*.42;
 a.y+=.287*crossbow-.193*tense;
 const retreat=(b.plated?.389:1)*smooth((t-b.hit)/.035)*(1-smooth((t-b.hit-.034)/.138));
 a.z-=retreat*(ram?.053:.237);a.y+=retreat*.083;
 const flinch=retreat*b.flinch*(1.-hold*.91);
 a.x-=flinch*(ram?.053:.119);
 const azimuth=Math.atan2(cam.position.x-a.x,max(.78,cam.position.z-a.z));
 const away=perch?-.996*s:water?-.514*s:.148*s;
 const stiff=lerp(1.,.226,coil);
 let yaw=azimuth+stiff*(.411*q+sin(1.862*t+r)*.482)-(cross?.614*s*lean:.099*s*lean);
 yaw=lerp(yaw,away+.066*sin(t*1.91+r),1.-raise);
 const roll=.39*stiff*j+.284*s*stiff*sin(u*8.61)+.043*sin(t*3.+r);
 let pitch=perch?.047:water?-.719:.631;
 pitch=lerp(pitch,.109*cos(t*3.11+r)+.082-.148*hold,raise);
 // One damaged pair first rolls outward and loses lift. The surviving pair
 // corrects the roll before impact. A gripped animal has a separate support.
 const gapAge=t-b.tornAt,wingLoss=(b.wreck?1:0)*(1.-hold)*(1.-commit)*(1.-rest);
 const bankIn=wingLoss*smooth(gapAge/.183)*(1.-smooth((gapAge-.331)/.449));
 const recovery=wingLoss*smooth((gapAge-.433)/.271)*(1.-smooth((gapAge-.704)/.428));
 const fall0=min(.926,max(0,a.y-level-.639));
 a.y-=fall0*bankIn*.89;a.x+=b.dropSide*(bankIn*.54-recovery*.183);
 const wet=water?1-smooth((elapsed-.118)/.424):0;
 if(wet>0){
   const z=-home.z;
   // The folded abdomen points upstream. Leave a residue of surge in
   // the channel, then transfer to the free-flight lane above the track.
   const surge=.53*smooth((elapsed+.121)/.419);
   a.x=lerp(a.x,home.x+path(z-surge)-path(z),wet);
   a.z=lerp(a.z,home.z+surge,wet);
   yaw=lerp(yaw,Math.atan(path(z-.5)-path(z+.5)),wet);
   a.y+=.325*scale*wet*smooth((elapsed+.123)/.306)
 }
 // When a crest drains, skim above the head of the rail before crossing.
 if(!perch&&level<-.013&&a.y<2.4){
    const h=splashHeight(a);
    const guard=smooth((-h-.013)/.178)*(water?smooth((elapsed+.012)/.277):1);
    const gap=1.262*scale-.052-a.y;
    a.y+=guard*.5*(gap+sqrt(gap*gap+.0225))
 }
 k.position.copy(a);
 k.rotation.set(lerp(pitch-.161*tense,-.091,commit)-retreat*.136,
   lerp(yaw,ram?-.193*s:-.176*s,commit),lerp(roll*(1.-rest*.92)-.116*s*crossbow,.059*s,commit)+.104*retreat*s+.183*flinch-b.dropSide*(bankIn*.934-recovery*.272+.087*wingLoss));
 k.rotation.z*=1.-.824*wet;
 fly(k,perching?start+.035*sin(2*t+r):t,r);
 if(wet>0){
   for(const w of k.userData.wings)w.rotation.y=lerp(w.rotation.y,w.userData.s*1.482,wet);
   k.userData.silk.uniforms.stroke.value.w*=1.-.986*wet
 }
 if(perch&&elapsed<.54){
   const fold=1.-smooth((elapsed-.11)/.43);
   for(const w of k.userData.wings)w.rotation.y+=w.userData.s*fold*1.28;
   k.userData.silk.uniforms.stroke.value.w*=1.-.919*fold
 }
 const gape=b.plated?.186+.081*hold*sin(13.23*t+r)+.77*smooth((.375-left)/.244):ram?smooth((1.12-left)/.421):hook?.352*hold+.648*smooth((1.082-left)/.415):smooth((.969-left)/.41);
 b.weak=max(gape,b.ram?0:.91*bankIn)*(1.-.21*smooth((.08-left)/.074));
 hunt.pose(k,t,r,max(b.weak,.014+.021*sin(7.733*t+r)),rest,retreat,hold*(1.-commit));
 const rig=k.userData;
 if(watch>.001){
   // Head stabilisation precedes the rush. It vanishes on the committed
   // line, so steering actually evades the jaws.
   const seek=rangeOf(azimuth-k.rotation.y,-.395,.395);
   rig.neck.rotation.y=lerp(rig.neck.rotation.y,seek,.764*watch);
   rig.neck.rotation.z-=.58*watch*k.rotation.z;
   rig.neck.rotation.x-=tense*.074;
   rig.tail.rotation.x+=.251*tense;
   for(const l of rig.hinges||[]){
      if(l.j!==0)continue;
      l.shin.rotation.x+=.426*tense;
      l.upper.rotation.z-=.301*tense*l.s;
      l.foot.rotation.x-=.234*tense
   }
   rig.silk.uniforms.stroke.value.w*=1.-.342*tense
 }
 if(retreat>0){
    rig.neck.rotation.y-=.237*flinch;
    rig.neck.rotation.z+=.115*flinch
 }
 if(perch&&rest){
   k.userData.neck.rotation.y+=s*rest*(.331+.319*smooth((elapsed+.736)/.641));
   k.userData.neck.rotation.x+=rest*.153
 }
 b.barrier=b.plated||ram&&b.weak<.62;b.mark.copy(a);b.size=projectedRadius(b.mark,.578*scale);
}
function lockIn(b){
  // Use the real head and moving mouth. No fixed-size overlay can move the
  // point of aim away from the animal as it turns to face the viewer.
  restFeet(b);
  const a=b.mesh.userData;
  a.neck.updateWorldMatrix(true,false);
  b.eye.set(0,-.009,.183).applyMatrix4(a.neck.matrixWorld);
  b.hot.copy(a.gland.position).applyMatrix4(a.neck.matrixWorld);
  b.range=-b.eye.clone().applyMatrix4(cam.matrixWorldInverse).z;
  b.exposed=b.eye.y>level+.087&&b.range>0&&b.range<35&&!b.soaked&&(b.perch||t>=b.start-.745);
  // A stationary ambush can be anticipated, but only after the mouth
  // actually clears the rock, timber or the bridge on the near bank.
  if(b.exposed&&b.range>3.25&&(b.dormant||b.eye.y>3.28||abs(b.eye.x-path(-b.eye.z))>2.07)){
     const f=point(b.eye);
     if(f.ok)b.exposed=!traceSite(f.x/viewportW,f.y/viewportH,false,cam.position.distanceTo(b.eye)-.18*b.scale)
  }
  if(!b.exposed&&b.remaining>0)return;
  if(b.hook&&b.clutch&&cox.shakeFree(b))return;
  if(b.remaining<=.00001&&b.live){
     let clear=b.ram?cox.result(b.index):!b.plated&&b.locked&&Math.abs(cox.x-b.lane)>.894;
     const damagePoint=point(b.hot);
     const cost=b.plated?(undertow?4:2):b.ram?2:1;
     recordEvent(clear?'pass':'bite',b.index,b.range,cost);
     if(clear){
       const away=rangeOf(2*damagePoint.x/viewportW-1,-1,1);
       if(ac){trigger('flicker',.639,away*.94,1.288,0,9140,.473,.23,.064,false,true);
         trigger('whip',.364,away*.77,.68,0,6610,.541,.257,.022);
         trigger('wingsB',.34,away*.84,.729,.089,6700,.368,.68,.152)}
       if(!b.ram)points(175,{x:viewportW*.49,y:viewportH*.424},'すり抜け',b.index)
     }else{
       if(ac){
         trigger('whip',.384,b.s*.733,.755,0,9870,.285,.26,.019,false,true);
         trigger('pincer',.91,b.s*.43,.857,.003,11660,.529,.497,.037,false,true);
         trigger('timber',.87,b.s*.36,.664,.021,9570,.698,.748);
       }
     }
     retireFly(b,clear?1:3);
     if(!clear)damage(cost,b.index,b.ram||b.plated,damagePoint)
  }
}
function staging(dt){
  launchFlock();
  for(let b of bugs)if(b.live)advanceInsect(b,dt);
  yieldLane(dt);
  for(let b of bugs)if(b.live&&b.mesh.visible&&state==='go')lockIn(b);
}
function huntMark(b){
 if(!b.exposed)return null;
 if(b.plated){
   const world=V(0,-.086,.501).applyMatrix4(b.mesh.userData.neck.matrixWorld);
   return {p:world,r:max(15,.036*viewportH,projectedRadius(world,b.scale*.324)),b,focus:false,block:true}
 }
 const focus=b.weak>.42,world=b.eye.clone().lerp(b.hot,smooth((b.weak-.139)/.527)),close=b.scale*(b.ram?.189:b.hook?.274:.294);
 const r=max(15,.031*viewportH,projectedRadius(world,close));
 return {p:world,r,b,focus,block:b.barrier}
}
function hitAnimal(b,hit,dist,charged=false){
   b.hit=t;
   b.flinch=rangeOf((aim.x*viewportW-hit.x)/max(12,hit.r)*1.72+.15*cos(1.61*strikeN),-1.,1.);
   if((b.ram||b.plated)&&b.barrier){
      ringHit=.053;ricochet=.136;
      if(t-b.drain>.242){
        if(ac)trigger('metalB',.239,b.s*.319,1.31,.008,10600,.28,.176);
        b.drain=t
      }
      return
   }
   const critical=hit.focus&&dist<(b.ram?.961:.805);
   // The exposed throat turns a correctly timed burst into a quick rescue.
   b.life-=(critical&&!b.ram?3:1)+(charged?2:0);
   if(b.life<=0){
     const rescue=b.near||b.ram,hook=b.hook;
     if(b.ram)cox.result(b.index,'repel');
     retireFly(b,0);
     const value=b.ram?840:hook?275:100;
     const extra=rescue?125:0;
     points(value+extra,hit,b.ram?'角を破壊':rescue?'寸前撃破':null,b.index);
     recordEvent('kill',b.index,b.remaining,critical?1:0);
     witness.breakLight(hit.p,true);pierced=.218;
     if(ac&&rescue)trigger('insectB',.49,b.s*.25,.73,0,9120,.51,.46)
   }else{cue('point');flatCredit(critical?45:15,b.index)}
}
function sweepNear(){
  let rescued=0;
  for(let b of bugs){
    if(!b.live||b.plated||b.ram||b.dormant||b.soaked||b.remaining<.13||!b.exposed||b.range>15.3)continue;
    witness.breakLight(b.mark,false);retireFly(b,2);flatCredit(100,b.index);rescued++;
    recordEvent('sweep',b.index,b.range)
  }
  return rescued
}
