// Position targets in a shared world and project the same animated sockets
// for the reticle and collision checks. Keep the combat area on narrow screens.
function rescueEncounter(rig){
 const world=rig.world,salt=pelagicMaterials(),root=group(world);
 const ray=fogRay(root,salt),king=tideCrown(root,salt);
 const shoal=typeof shearFlight==='function'?shearFlight(root,salt):null;
 const pods=typeof floatingStores==='function'?floatingStores(root,salt):null;
 const jets=typeof starfire==='function'?starfire(root,salt):null;
 const wash=tideWash(root);
 const creatures=[ray,king].filter(Boolean),threads=ionLinks(root),plum=C(0xe589ff),edge=V();
 let area=null,glance=0,near=10,reticle=null,warning=null,victory=null;
 let plan=[],squads=[],book=null,chapter=2,targets=[],id=0,boss=null;
 const range=()=>Math.tan(cam.fov*Math.PI/360)/cam.zoom;
 const at=(x,y,z)=>V((2*x-1)*aspect*z*range(),(1-2*y)*z*range(),-z).applyMatrix4(cam.matrixWorld);
 const arena=(x,y,z)=>at(.5+(x-.5)*min(1,1.389/aspect),.451+(y-.45)*min(1,1.264*aspect),z);
 function clear(){
   pursuit.reset();threads.reset();wash.reset();
   for(const model of creatures)model.root.visible=false;
   combatClock?.reset?.();parts.length=sounds.length=0;jets?.reset();shoal?.reset();pods?.reset();
   plan=[];squads=[];targets=[];id=glance=0;near=10;reticle=warning=victory=boss=null
 }
 function show(n,time,chart){
    if(glance!==n){clear();glance=n}
    const portrait=aspect<.89,compact=viewportH<555&&aspect>1;
    const rayTitle=n===2||n===4||n===6||n===7;
    const model=rayTitle?ray:king;if(!model)return;
    const z=rayTitle?8.32:9.87;
    const centre=portrait?.5:rayTitle?(compact?.765:.739):(compact?.732:.717);
    const pos=at(centre,(portrait?(rayTitle?.216:.241):rayTitle?.354:.374)+(rayTitle?.017:.008)*sin(time*.94),z);
    const size=(portrait?(rayTitle?.797:.759):rayTitle?.513:.368)*2*aspect*z*range()/model.span;
    const o=model.root;
    o.visible=true;o.position.copy(pos);o.scale.setScalar(min(size,portrait?2:1.161));
    o.rotation.set((rayTitle?.386:portrait?.541:.168)+.074*cos(time*.921),
       (rayTitle?-.603:portrait?-.187:-.547)+.074*sin(time*.937),rayTitle?-.179+.139*sin(time*1.441):.051*cos(time*.752));
    model.pose(time*.58,.112,[false,false,false],0,[0,0,0]);
    if(!rayTitle&&chart)wash.move(model,'crown',chart,time*.457,0,0,.048,0,0)
 }
 const adversary=coilEel(root,salt);
 if(adversary)creatures.push(adversary);
 const models={ray,eel:adversary,crown:king};
 const parts=[],sounds=[];
 let combatClock=null,shieldSide=0,attacks=0,gateClear=false,rule=false,nextId=0;
 const itemTypes=['relay','repair','crate','clasp'];
 const item=a=>itemTypes.includes(a.type);
 const detailLimit=min(11,bugs.length);
 const flock=()=>({alive:0,kills:0,total:0,sealed:false,side:0});
 function ensureCombatClock(){
   if(!combatClock)combatClock=bossHunt(root,salt,models,arena,at,mark,alertCrew,jets,wash)
 }
 function begin(n,now){
   clear();chapter=n;book=mailRoute.charts[n];rule=aftertide.assist;
   plan=mailRoute.plan(n).filter(a=>a.time+.001>=now).map(a=>({
     ...a,hp:a.strength,live:false,dead:-100,emerging:true,p:V(),pos:V(),facing:0,hitAt:-8,hiss:false,born:false,
     removed:false,item:item(a),side:a.x<.5?-1:1,px:a.x,py:a.y,depth:0
   }));
   if(!rule)for(const a of plan){
      const rough=aftertide.surge;
      if(a.item){
         if(rough&&(a.type==='repair'||a.type==='crate'))a.span*=.884;
         continue
      }
      if(rough)a.span*=a.type==='shoal'?.878:.86;
      // Keep the satisfaction of clearing a flock with a single pass.
      // Only the scattered front runners have an extra layer of scale.
      const extra=a.type==='shoal'?Number(a.i%(rough?4:8)===3):
         a.type==='ram'?(rough?4:2):a.type==='leech'?(rough?3:1):(rough?2:1);
      a.strength+=extra;a.hp=a.strength
   }
   squads=[];parts.length=sounds.length=0;attacks=nextId=0;gateClear=false;
   for(const a of plan)if(a.squad){
      const f=squads[a.squad]??=flock();f.total++;f.alive++;f.side=a.squad%2?-1:1
   }
   ensureCombatClock();
   combatClock.begin(n,now,rule);
 }
 function alertCrew(side,remain,why,hard=false){
    if(!warning||remain<warning.remain)warning={side,remain,why,hard}
 }
 function mark(a,r,minSize=.037){
    const p=point(a.p);a.x=p.x;a.y=p.y;a.z=-a.p.z;
    const short=min(viewportW,viewportH);
    const base=max(minSize*short,projectedRadius(a.p,r),min(24,.053*short));
    a.r=min(.169*short,base*(rule?1.194:1));
    if(!p.ok||p.x<1||p.x>viewportW-1||p.y<1||p.y>viewportH-1||a.z<.6||!a.live||a.hp<=0)return false;
    targets.push(a);
    if(!a.item)near=min(near,a.z);return true
 }
 function release(a){
    if(a.o)a.o.visible=false;
    a.live=false;a.removed=true
 }
 function wake(a){
    if(a.item){a.pod=pods.get(a.type);a.o=a.pod.o}
    else if(a.type!=='shoal'){
       const free=bugs.slice(0,detailLimit).find(b=>!b.mesh.visible);
       if(!free)return false;
       a.o=free.mesh;a.o.visible=true;
       hunt.reset(a.o,a.type==='ram'?'ram':a.type==='hook'||a.type==='leech'?'hook':'hunter')
    }
    if(a.type==='leech'&&rule){a.strength=a.hp=Math.ceil(a.strength*.619);a.span+=.634}
   a.live=a.born=true;parts.push(a);
    return true
 }
 function die(a,shot){
    a.live=false;a.dead=t;a.shot=shot;
    if(a.o){a.lastQ=a.o.quaternion.clone();a.lastScale=a.o.scale.x}
    if(a.squad){
       const f=squads[a.squad];f.alive--;if(shot)f.kills++
    }
    if(shot)return;
    const api=aftertide.api,k=-a.side;
    if(a.item){
      if(a.type==='clasp'&&api.info.clasps<3)gateClear=false;
      return
    }
    if(a.squad){
       const f=squads[a.squad];
       if(f.sealed||f.kills>=Math.ceil(f.total*.65))return;
       f.sealed=true;
       if(!api.dodge(f.side))api.take(-f.side,f.total-f.kills>=9&&!rule?2:1)
    }else if(a.type==='leech'){
       api.towHit()
    }else if(!api.dodge(k))api.take(a.side,a.type==='ram'&&!rule?2:1)
 }
 function sink(a,now){
    const f=(now-a.dead)/(a.item?.275:a.type==='shoal'?.335:.518);
    if(f>=1){release(a);return}
    if(a.o){
       a.o.quaternion.copy(a.lastQ);
       a.o.position.copy(a.pos);
       if(a.item){
          a.o.position.y+=f*.492;
          a.o.rotateY(4*f);a.o.scale.setScalar(a.lastScale*(1-smooth(f)))
       }else{
          a.o.rotateZ(a.side*f*3.936);a.o.rotateX(-1.304*f);
          a.o.position.y-=2.681*f*f-.162*f;
          a.o.position.x+=a.side*.569*f;
          a.o.position.z-=f*(a.shot?1.394:2.87);
          a.o.scale.setScalar(a.lastScale*(1-smooth((f-.361)/.639)))
       }
    }else{
       const p=add(a.pos,a.side*.592*f,-1.431*f*f,-.638*f);
       shoal.push(p,a.scale*(1-smooth(f)),a.yaw,a.roll+2.986*f,now*16+a.seed,.432*f)
    }
 }
 // The lateral envelope anticipates signal masts, both portal jambs and
 // the shoulder of the arch. Limit full wings before a brace, not after.
 function settle(p,a,r,depth,span,ego=false){
    const z=depth,distance=r.d+z;
    const i=Math.floor(distance/16);
    const q=alignment.centre(r.d,-z);
    let bound=3.72,ceiling=6.37,floor=1.042;
    for(let k=i-1;k<=i+1;k++){
      const g=max(0,k*16-distance,distance-(k+1)*16);
      const f=1-smooth((g-2.21)/9.32);
      if(f<=0)continue;
      if(r.tunnel(k)){bound=min(bound,3.71-.553*f);ceiling=min(ceiling,6.32-.943*f)}
      if(r.web(k)){bound=min(bound,3.67-.231*f);ceiling=min(ceiling,6.254)}
    }
    const side=p.x-q>=0?1:-1;
    if(!r.tunnel(i)&&!r.web(i)&&!ego){
       // The old painted signals sit 2.45m off the line. Each third bay
       // carries one, alternating sides within a repeating 21-bay row.
       const base=Math.round((distance-5)/48);
       const signal=base*48+5,face=((base%7+7)%7)%2?1:-1;
       const smoothIn=1-smooth((abs(signal-distance)-2.4)/10.8);
       if(side===face&&r.u<book.boss-3&&!r.tunnel(3*base)&&!r.web(3*base)&&!r.portal(3*base))
          bound=min(bound,lerp(bound,1.981,smoothIn))
    }
    const clearance=max(.761,bound-span);
    p.x=q+alignment.coast(p.x-q,clearance,max(.216,clearance*.67));
    const gap=abs(p.x-q);
    floor=gap>1.54?1.634:1.183;
    if(ego)floor=.922;
    const bottom=floor+span*.254,top=ceiling-span*.652;
    const mid=(bottom+top)*.5;
    p.y=mid+alignment.coast(p.y-mid,(top-bottom)*.5,.576);
    p.z=-z
 }
 function supply(a,age,r){
    const f=age/a.span,k=a.seed,clasp=a.type==='clasp',signal=a.type==='relay'||clasp;
    const enter=smooth(age/(clasp?1.206:.96)),out=smooth((f-.818)/.191);
    const z=clasp?lerp(15,5.52,enter):lerp(20.721,4.63,smooth(age/2.146))-.556*sin(age*1.413+k)+out*1.467;
    const to=a.px+.039*cos(age*1.831+k)*(clasp?0:1);
    const yy=clasp?a.py:a.py+.077*sin(age*1.417+k)-.29*(1-enter)-out*.274;
    const p=arena(to,yy,z);
    const scale=(signal?1.08:.92)*min(1.073,max(.47,aspect*1.075))*(.058+.942*smooth(age/.415))*(1-out*.694);
    if(!clasp)settle(p,a,r,z,.67*scale);
    if(clasp&&r.bolts)p.copy(r.bolts[Math.round((a.px-.246)/.254)]);
    a.p.copy(p);a.pos.copy(p);
    const o=a.o;o.position.copy(p);o.scale.setScalar(scale);
    if(clasp){o.scale.setScalar((.092+.908*enter)*min(1.037,.584+aspect*.479));o.rotation.set(0,0,.211*max(0,5-a.hp))}
    else o.rotation.set(.013+.082*sin(2.09*age+k),-Math.atan2(p.x-cam.position.x,z)+.223*sin(age*1.446),.101*cos(age*1.779+k));
    a.pod.rotor.rotation.y=age*32;
    a.pod.halo.material.opacity=.491+.219*sin(age*5.59+k);
    if(enter>.26&&(clasp||out<.886))mark(a,(clasp?.752:.612)*o.scale.x,clasp?.071:.052);
    if(age>=a.span)die(a,false)
 }
 function swoop(a,age,r){
    const type=a.type,s=a.side,k=a.seed,f=age/a.span,left=a.span-age;
    a.left=left;
    const fast=type==='shoal',ram=type==='ram',grip=type==='leech',hook=type==='hook'||grip,low=type==='skate';
    const attack=smooth((f-(ram?.68:fast?.778:.737))/(ram?.341:fast?.22:.26));
    const detach=grip?smooth((f-.489)/.267):0;
    const emerging=smooth(age/(fast?.746:.989)),circle=smooth(f/.42)*(1-smooth((f-.556)/.23));
    const route=fast?.64:.77,advance=smooth(f/route);
    let depth=lerp(fast?30:22,fast?5.298:4.031,1-pow(1-advance,.61));
    depth+=(fast?1.992:.583)*sin(k+.874*age)*advance+.694*(1-advance)*cos(k);
    depth=lerp(depth,grip?3.93:fast?1.93:ram?1.734:2.117,attack);
    let x=a.px+(fast?.031:.043)*sin(k+age*2.514)+(1-emerging)*s*.24;
    let y=a.py+(fast?.026:.063)*cos(k+2.094*age);
    if(hook){x-=s*.399*circle*smooth((f-.23)/.364);y-=.108*circle}
    if(low)y=.664-.411*smooth((f-.11)/.392)+.216*sin(f*9);
    if(ram)y+=.114*circle;
    if(fast){
      const flare=smooth((f-.467)/.194);
      x+=.133*flare*sin(k*1.32+.487*f);
      y+=.133*flare*cos(k*1.48+.31*f)
    }
    // Commit to the final lunge. While there is distance, swerve through
    // alternating lanes with a bank in advance of the centre crossing.
    const tight=aftertide.surge?1.166:1;
    const arc=k*1.537+(ram?2.517:fast?1.922:hook?3.258:2.822)*age*tight;
    const slip=(rule?0:1)*smooth((f-.083)/.149)*(1-smooth((f-.62)/.186));
    const lateral=slip*Math.tanh(1.44*sin(arc))*(fast?.036:ram?.109:low?.118:.084)*tight;
    x+=lateral;
    y+=.15*(1-emerging)*sin(k)+.026*slip*cos(arc);
    const shakeHit=(1-smooth((t-a.hitAt)/.197))*smooth((t-a.hitAt)/.031);
    x=lerp(x,.5+s*(fast?.268:.103),attack);
    y=lerp(y,.522+.049*cos(k),attack);
    if(grip){
       x=lerp(x,.694+.038*sin(1.49*t),detach);y=lerp(y,.645+.016*sin(t*9.1),detach);
       depth=lerp(depth,5.31+.371*sin(t),detach)
    }
    const p=arena(x,y,depth);
    p.y+=shakeHit*.092;depth+=shakeHit*.19;
    // A load line breach is more threatening when it rises into the light.
    if(low)p.y=lerp(1.219,p.y,smooth(f/.497));
    const initial=(fast?.742:ram?1.038:hook?.859:.818);
    const size=initial*min(1.085,max(.46,aspect*1.062))*(.083+.917*emerging)*(1+.066*attack);
    const span=(fast?.926:ram?1.136:1.075)*size;
    const cl=alignment.centre(r.d,-depth);
    // Deflect approaching pairs before their bodies overlap, but never
    // push one into a truss in order to separate their centre lines.
    for(const other of parts){
       if(other===a)break;
       if(!other.live||other.item)continue;
       const q=other.pos,dx=p.x-q.x,dy=p.y-q.y,dz=depth+q.z;
       const radius=fast?.667:other.type==='shoal'?.956:1.343;
       const d2=dx*dx+.96*dy*dy+.54*dz*dz;
       if(d2<radius*radius){
          const v=(1-sqrt(d2)/radius)*emerging*(1-.619*attack);
          p.x+=(dx<0?-1:1)*v*radius*.841;p.y+=(dy<0?-1:1)*v*.488
       }
    }
    settle(p,a,r,depth,span);
    if(a.depth){
       const lateral=fast?18.88:11.44;
       // Pull a turn out across frames. Moving signal posts cannot make a
       // flyer jump by one full lane.
       const w=1-Math.exp(-lateral*(t-a.stamp));
       p.x=lerp(a.pos.x,p.x,w);p.y=lerp(a.pos.y,p.y,w);
       settle(p,a,r,depth,span)
    }
    if(grip&&r.tow){
       // They fly high above the tow rail and cast a shock line instead
       // of disappearing into passengers. Leave both sockets in view,
       // including with one thumb obscuring the right edge of a phone.
       const drift=smooth((f-.263)/.467);
       const escort=add(r.tow,-.942+.462*s,1.963+.591*s+.243*sin(k+age*3.69),1.689);
       const face=arena(.686+.133*s,.378+.081*s,12.14);
       escort.lerp(face,.467+.53*smooth((1.244-aspect)/.48));
       p.lerp(escort,drift);p.y+=1.238*sin(Math.PI*drift);
       depth=-p.z
    }
    a.depth=depth;a.stamp=t;
    const roll=(fast?.293:.193)*sin(k+age*2.691)+shakeHit*.243*s+(hook?.241:-.048)*s*circle
      -.23*slip*cos(arc-.278);
    const yaw=-Math.atan2(p.x-cam.position.x,depth)+.122*cos(k+age*1.294);
    a.pos.copy(p);a.scale=size;a.yaw=yaw;a.roll=roll;
    if(fast){
       shoal.push(p,size,yaw,roll,t*18.274+k,attack*.448);
       a.p.copy(p);a.p.z+=.183*size
    }else{
       const o=a.o;o.visible=true;o.scale.setScalar(size);o.position.copy(p);
       o.rotation.set(.072+.077*sin(k+t*4.77)+.171*shakeHit+.166*attack,yaw,roll,'YXZ');
       fly(o,t,k);
       const tuck=max(smooth((abs(p.x-cl)-.914)/1.111),smooth((3.617-depth)/1.493),detach);
       for(const w of o.userData.wings)w.rotation.y=lerp(w.rotation.y,w.userData.s*1.063,tuck);
       hunt.pose(o,t,k,.165+.11*sin(12*t+k)+.67*max(attack,detach),0,shakeHit*.497,attack*.136);
       const skin=o.userData;skin.neck.updateWorldMatrix(true,false);
       a.p.copy(skin.gland.position).applyMatrix4(skin.neck.matrixWorld)
    }
    a.emerging=age<(grip?.524:fast?.415:.428);
    if(grip&&r.tow){
       const cast=smooth((f-.358)/.26);
       a.left=left;a.linked=cast>.635;
       edge.lerpVectors(a.p,r.tow,cast);
       if(cast>.051)threads.spark(a.p,edge,left<.754?0xff7164:0xda72ff,t,.651+.284*cast,k,.376);
       threads.knot(a.p,size*(.144+.04*sin(k+t*14)),plum);
       if(cast>.59&&!a.tethered){
          a.tethered=true;
          if(ac)trigger('rope',.34,.516,1.317,0,7150,.421,.511)
       }
    }
    if(!a.emerging)mark(a,(fast?.396:ram?.521:grip?.61:.48)*size,grip?.059:fast?.039:.044);
    if(left<1.19&&!a.hiss){
       a.hiss=true;
       if(ac&&!fast)trigger(ram?'hiss':'whip',ram?.333:.226,.567*s,ram?.784:1.22,.017,10920,.671,.54)
    }
    if(!fast&&depth<12)sounds.push({gain:.054+.348*smooth((11-depth)/8),pan:Math.tanh(p.x*.571),rate:ram?.768:1.092+.13*cos(k)});
    if(left<1.454&&left>0){
       const fleet=a.squad?squads[a.squad]:null;
       if(fleet){
         if(!fleet.sealed&&fleet.kills<Math.ceil(.65*fleet.total))alertCrew(fleet.side,left,'群れの突入')
       }else if(!grip)alertCrew(-s,left,ram?'甲殻の突進':hook?'飛びつき':'急襲',ram)
    }
    if(left<=0)die(a,false)
 }
 function strike(a,rocket){
    if(!a.live||a.hp<=0)return;
    const api=aftertide.api;a.hitAt=t;
    if(a.bossPart||a.type==='barb'||a.type==='net')return combatClock.hit(a,rocket,api);
    a.hp-=rocket?3:1;
    if(a.hp>0){
       api.award(a.item?0:12,false,a.i);
       return
    }
    die(a,true);
    if(a.item){
       if(a.type==='clasp'){
          api.clasp(a.i);if(api.info.clasps===3)gateClear=true
       }else api.pickup(a.type,a.i);
       jets.burst(a.p,.564,false)
    }else{
       const award=api.award(a.type==='shoal'?115:a.type==='ram'?385:a.type==='leech'?430:269,true,a.i);
       if(!rocket)jets.burst(a.p,a.type==='shoal'?.274:.566,true);
       if(ac&&a.type!=='shoal')trigger('insectB',.258,a.side*.39,.82+.081*sin(a.seed),.015,9870,.46,.61);
       if(a.squad&&squads[a.squad].kills===squads[a.squad].total){
          api.award(480,false);api.notify('群れを全滅　＋480',1.24,'#afffee')
       }
    }
 }
 // A pack hidden by an attacker cannot be collected by shooting
 // through its abdomen. Use the same projected body for HUD and gun.
 function coverTargets(){
    const masks=[];
    for(const a of parts){
       if(!a.live||a.item||a.emerging)continue;
       const centre=point(a.pos);if(!centre.ok)continue;
       const big=a.type==='ram',small=a.type==='shoal';
       const radius=projectedRadius(a.pos,(small?.221:big?.621:.49)*a.scale);
       masks.push({a,z:-a.pos.z,x:centre.x,y:centre.y,r:radius})
    }
    for(const a of targets){
       a.hidden=false;
       if(!a.item&&!a.bossPart)continue;
       const hide=masks.some(m=>m.z+.26<a.z&&Math.hypot((a.x-m.x)*.902,a.y-m.y)<m.r*1.146);
       a.hidden=hide
    }
    let kept=0;
    for(const a of targets)if(!a.hidden)targets[kept++]=a;
    targets.length=kept
 }
 function fire(x,y){
    let hit=null,dist=Infinity;
    for(const a of targets){
       if(!a.live||a.hp<=0)continue;
       const q=Math.hypot(a.x-x,a.y-y)/a.r;
       const fit=q+.028*a.z;
       if(q<=1.016&&fit<dist){hit=a;dist=fit}
    }
    if(hit){
       strike(hit,false);
       return {p:hit.p.clone(),living:!hit.item,blocked:false}
    }
    const deflect=combatClock.deflect(x,y);
    if(deflect){ricochet=.116;return {p:deflect,living:false,blocked:true}}
    return null
 }
 function launch(x,y){
    jets.launch(x,y,targets,aftertide.time)
 }
 function simulate(dt,r){
    targets.length=0;near=14;reticle=warning=null;sounds.length=0;
    shoal.start();threads.start();
    while(nextId<plan.length&&plan[nextId].time<=t){
       const a=plan[nextId];
       if(!wake(a))break;
       // Active actors are owned by parts; completed actors need no plan reference.
       plan[nextId++]=null
    }
    for(const a of parts){
       if(a.removed)continue;
       if(!a.live)sink(a,t);
       else if(a.item)supply(a,t-a.time,r);
       else swoop(a,t-a.time,r)
    }
    for(let j=parts.length-1;j>=0;j--)if(parts[j].removed)parts.splice(j,1);
    shoal.end();threads.finish();
    boss=combatClock.move(dt,r,aftertide.api);
    if(chapter===6&&t>=493.76&&!gateClear)combatClock.fail('水門の閉鎖');
    coverTargets();jets.update(dt,targets,strike);
    let kept=0;
    for(const a of targets)if(a.live&&a.hp>0)targets[kept++]=a;
    targets.length=kept;
    if(aftertide.remaining>0)reticle=jets.choose(targets,aim.x*viewportW,aim.y*viewportH,null);
    sounds.sort((a,b)=>b.gain-a.gain)
 }
 function advice(){
    if(chapter===6&&t>481)return '琥珀色の留め金を各5発。中央から壊すと左右を狙いやすくなります。';
    if(boss)return combatClock.tip();
    if(chapter===6&&t>163&&t<201)return '救命艇に近づく紫色の敵を最優先で。汽笛で時間を稼ぎ、補給箱を撃ってください。';
    return '回避の矢印を見てから左右へ。青い補給箱を撃ち、押し続けるとミサイルも連射できます。'
 }
 return {root,prepare:ensureCombatClock,begin,step:simulate,launch,fire,show,clear,advice,volley(support=false){return jets.volley(aim.x*viewportW,aim.y*viewportH,targets,aftertide.time,support)},queued:jets.queued,blast(){return combatClock.blast(aftertide.api)},
   skipTo(){
     const u=combatClock?.skip()||0;
     if(u){
       for(const a of parts)release(a);
       while(nextId<plan.length&&plan[nextId].time<u)plan[nextId++]=null;
       parts.length=targets.length=0;jets.reset();shoal.reset();pods.reset();
     }
     return u
   },
   get actors(){return parts},get near(){return near},get warning(){return warning},get targets(){return targets},
   get down(){return combatClock?.down},get gone(){return combatClock?.gone},get reticle(){return reticle},
   get boss(){return boss},get shots(){return jets.active},get sounds(){return sounds},get fail(){return combatClock?.failure},
   get cleared(){return gateClear},get barrier(){return combatClock?.barrier||0},get strikes(){return combatClock?.strikes||0}
 }
}
