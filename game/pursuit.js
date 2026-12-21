// Pursuit at the back of the evening train. Distances are measured from
// the last platform, but targets come from the live 3D joints after posing.
const express=/*TRAIN*/;
const pursuit=(()=>{
 let world,moth,kit,landingPost,branch,encounters;
 let core=express.heart,plates=[],cracks=[],flareState=[],aims=[],voices=[];
 let pass=null,pulseAt=-11,burstAt=-11,visible=false,ending=null;
 let forkAge=0,choice=0,armedAt=-1,lastImpact=-10,salvo=0;
 const escorts=[],hide=()=>{if(moth)moth.body.visible=false};
 const {dashes,period,window:spotTime,bite,final}=express;
 const at=()=>t*1000;
 const wingsBlown=()=>Number(plates[0]===0)+Number(plates[1]===0);
 function construct(w){
    world=w;moth=makeBrocade(world);kit=makeBeacons(world);
    for(let i=0;i<11;i++)escorts.push({mesh:bugs[i].mesh,id:i,current:null});
    landingPost=makeTerminal(world)
 }
 function invite(time){
   const small=aspect<.83;
   const az=small?-.013:.418;
   const z=small?max(4.26,3.635/aspect):max(4.86,9.706/aspect);
   const p=cam.position.clone();
   p.addScaledVector(V(az*aspect*(z*Math.tan(cam.fov*Math.PI/360)),small?-.174:.594,-z),1);
   moth.body.position.copy(p);
   moth.body.rotation.set(.19+.063*cos(time*1.64),-.311+.084*cos(time*1.76),-.194+.146*sin(time*1.381));
   moth.body.visible=true;moth.body.scale.setScalar(.965+.04*sin(time*1.812));moth.wave(time,.22,[0,0],[0,0],.294)
 }
 function reset(){
    kit.reset();hide();landingPost.reset();
    branch=0;forkAge=choice=0;armedAt=-1;core=express.heart;
    salvo=0;
    ending=pass=null;pulseAt=burstAt=lastImpact=-11;visible=false;
    plates=[express.wing,express.wing];cracks=[-11,-11];flareState=[0,0,0,0];aims=[];voices=[];
    encounters=express.flights.map(([ms,duration,s,lane,strong,sea],id)=>({
       id,at:ms/1000,lead:duration/1000,s,lane,strong,sea,life:strong?4:3,born:false,spent:false,
       hit:-10,hurt:0,side:0,aim:V(),scale:1,noise:1.681+id*33.728
    }));
    for(let o of escorts){o.mesh.visible=false;o.current=null;world.add(o.mesh)}
    for(let o of stopIcons)o.classList.remove('ok');
    $('signalCount').textContent='信号弾　0 / 4'
 }
 function restore(){
    if(!moth)return;
    hide();kit.reset();landingPost.reset();aims.length=0;voices.length=0;
    for(let o of escorts){if(o.mesh.parent!==swarm){swarm.add(o.mesh);o.mesh.visible=false}o.current=null}
 }
 function spot(p,r,minSize,data){
    const a=point(p);
    if(!a.ok||a.x<-.08*viewportW||a.x>viewportW*1.08||a.y<-.02*viewportH||a.y>1.08*viewportH)return;
    const narrow=aspect<.88;
    let floor=Math.max(narrow?22:17,Math.min(narrow?39:64,viewportH*minSize));
    const h={...a,p:p.clone(),r:max(floor,projectedRadius(p,r)),...data};
    aims.push(h);return h
 }
 function recordKill(actor,amount,mark,label,clean=true){
    points(amount,mark,label,actor.id);recordEvent('kill',actor.id,actor.at-t,clean?1:0)
 }
 function freeFlight(o){
    if(o.mesh.visible)o.mesh.visible=false;
    o.current=null
 }
 function retire(e,shot=true){
    if(e.spent)return;
    e.spent=true;e.out=t;e.shot=shot;
    const obj=e.obj;
    if(!obj)return;
    e.last=obj.mesh.position.clone();e.roll=obj.mesh.rotation.clone();
    e.run=expressLine.distance;e.landed=-1;
    if(!shot){
       // A strike at the guard rail is not a despawn. Keep the same
       // skeleton for the recoil and fold it back into the slipstream.
       e.open=obj.mesh.userData.gape||.89;
       e.rush=obj.mesh.userData.wings.map(w=>w.rotation.y);
       return
    }
    witness.breakLight(e.aim,true);
    impactEvent({p:e.aim,kind:'insect',bulk:.318},t,.84);
    const v=soundPos(e.aim);
    if(ac)trigger(e.strong?'insectB':'insect',e.strong?.45:.266,v.pan,.831+.167*cos(e.id),0,9954,.471,.408)
 }
 // Use the actual lowest visible vertex of the folded animal when it
 // strikes a sleeper. A bounding sphere around the torso misses the tail.
 function sole(mesh){
    mesh.updateWorldMatrix(true,false);mesh.updateMatrixWorld(true);
    let low=mesh.position.y;
    mesh.traverseVisible(part=>{
       if(!part.isMesh)return;
       if(part.geometry.attributes.blade){
          if(mesh.position.y<2.4)low=min(low,membraneLow(part));
          return
       }
       const m=part.matrixWorld.elements,p=part.geometry.attributes.position.array;
       if(part.isSkinnedMesh){
          // The leg mesh uses one rigid bone per vertex. Consecutive
          // vertices on one segment share a single transform.
          const joints=part.geometry.attributes.skinIndex.array;
          const {bones,boneInverses}=part.skeleton;
          const pose=new T.Matrix4();let joint=-1;
          for(let i=0,j=0;j<p.length;j+=3,i+=4){
             if(joint!==joints[i]){
                joint=joints[i];
                pose.multiplyMatrices(bones[joint].matrixWorld,boneInverses[joint]).multiply(part.bindMatrix)
             }
             const e=pose.elements;
             low=min(low,e[1]*p[j]+e[5]*p[j+1]+e[9]*p[j+2]+e[13])
          }
          return
       }
       const a=m[1],b=m[5],c=m[9],o=m[13];
       for(let j=0;j<p.length;j+=3)low=min(low,a*p[j]+b*p[j+1]+c*p[j+2]+o)
    });
    return low
 }
 function snatch(e,k,w){
    if(w<.0001)return;
    const toe=k.userData.hinges.find(h=>h.s===e.s&&h.j===0);
    if(!toe)return;
    const grip=V(e.s*.561,1.715,-1.459);
    k.updateWorldMatrix(true,false);
    gripAt(toe,k.worldToLocal(grip),w)
 }
 function douse(o){
    const e=o.current,m=o.mesh,elapsed=t-e.out;
    if(elapsed>3.71){freeFlight(o);return}
    const knock=e.shot?1:smooth(elapsed/.214);
    const age=knock*elapsed;
    const q=-e.last.z+(expressLine.distance-e.run)*knock-2.12*(1.-Math.exp(-age*1.738));
    const x=e.last.x-alignment.centre(e.run,-e.last.z);
    const side=.116*e.s*sin(4.9*min(.942,age));
    const h=e.last.y+age*1.36-6.019*age*age+(e.shot?0:.13*sin(Math.PI*knock));
    m.position.set(alignment.centre(expressLine.distance,q)+x*(1.-smooth(age/.806)*.69)+side,max(.22,h),-q);
    const land=smooth((age-.116)/.49),roll=1.-Math.exp(-age*5.7);
    m.rotation.copy(e.roll);
    m.rotation.x=lerp(e.roll.x+age*1.633,.08,land);
    m.rotation.z=lerp(e.roll.z,e.s*3.067,roll);
    m.rotation.y=lerp(e.roll.y,.073*e.s,land);
    if(e.landed<0||age<1.168){
       fly(m,e.out+min(.778,age)*.47,e.noise);
       hunt.pose(m,e.out+min(.778,age),e.noise,e.shot?.06:lerp(e.open,.092,knock),0,.49*knock);
       const fold=smooth(age/.236);
       m.userData.silk.uniforms.stroke.value.w*=(1-fold)*(.243+.757*knock);
       if(fold===1)m.userData.silk.uniforms.specimen.value.y=1;
       m.userData.wings.forEach((w,i)=>{
          const a=w.rotation.y+w.userData.s*fold*1.21;
          w.rotation.y=e.shot?a:lerp(e.rush[i],a,knock)
       });
       if(!e.shot)snatch(e,m,1.-smooth(elapsed/.103));
       e.sole=m.position.y-sole(m)+.207
    }else if(!m.userData.far)castRange(m,q);
    if(h<=e.sole&&e.landed<0){
       const at=m.position.clone();at.y=.23;
       impactEvent({kind:'wood',p:at,bulk:.346},t,.66);
       if(ac)trigger('timber',.226,Math.tanh(m.position.x),.84,0,4315,.21,.26);
       e.landed=t
    }
    if(e.landed>=0){
       const dt=t-e.landed;
       m.position.y=e.sole+.24*abs(sin(16.6*dt))*Math.exp(-dt*6.43);
    }
 }
 function flight(e){
    const left=e.at-t,age=e.lead-left,u=sat(age/e.lead);
    if(age<0||e.spent||!!e.sea&&branch!==1)return;
    if(!e.born){
       const o=escorts.find(o=>!o.current);
       if(!o)return;
       o.current=e;e.born=true;e.obj=o;o.mesh.visible=true;hunt.reset(o.mesh,e.strong?'ram':'hunter');
       recordEvent('pursue',e.id,e.s,e.at)
    }
    let a=e.noise,m=e.obj.mesh,k=e.s;
    const under=expressLine.dark;
    const scale=e.scale=(e.strong?1.105:.852)+.071*sin(a);
    const lurch=smooth((.648-left)/.647);
    const p=m.position,z=(e.strong?2.007:1.903)+(e.strong?16.7:14.91)*(1.-u)**1.11+28.6*(1.-smooth(u/.358))+71.8*(1.-smooth(u/.189));
    // Each animal starts as a distant silhouette and picks a separate
    // formation lane. The lane is committed for the final fraction of a second.
    const space=z*Math.tan(cam.fov*Math.PI/360);
    const limit=min(3.348-.862*under,.718*space*aspect);
    let turn=smooth((u-.02)/.71);
    const h=lerp(.248*sin(5.32*t+a)+.482*cos(2.24*t+a),.634*k,turn)+.146*sin(2.16*t+a);
    const dist=rangeOf(h*limit,-limit,limit);
    let x=lerp(dist+.206*cos(2.63*t+a),k*(.486+.021*cos(a)),lurch);
    let alt=(e.lane*.219+.056*sin(3.47*t+a))*space;
    alt=alignment.coast(alt,1.122-.198*under,.35);
    const y=lerp(2.77+alt+.101*sin(7*t+a),(e.strong?2.213:2.122)+e.lane*.039,lurch);
    // Part around the leader before the outer pair of wings reaches its tail.
    for(const o of escorts){
       const leader=o.current;
       if(!leader||leader.spent||leader.id>=e.id)continue;
       const q=o.mesh.position;
       const sep=Math.hypot(q.z+z,q.y-y);
       if(sep<2.26){
          const v=q.x-alignment.centre(expressLine.distance,-q.z);
          x+=k*smooth((2.26-sep)/1.85)*smooth((1.86-abs(x-v))/1.47)*.763;
       }
    }
    const bank=alignment.settle(p,x,y,z,branch,e.strong);
    const wound=smooth((t-e.hit)/.032)*(1-smooth((t-e.hit-.031)/.181));
    // Let the armour take the impact. A sharp change in pitch reads
    // as recoil, but the jaw stays trackable during a burst at the rail.
    const shock=wound*(.37+.63*smooth((z-2.2)/5.5));
    p.z-=shock*.212;p.y+=shock*.116;
    m.scale.setScalar(scale*(1.-.23*(1-smooth(u/.218))));
    m.rotation.order='YXZ';m.rotation.set(.056+.063*cos(5*t+a)+wound*.139,-Math.atan2(p.x-cam.position.x,z),.243*sin(2.21*t+a)*(1.-lurch)+wound*k*.286);
    fly(m,t,a);
    const extent=abs(p.x-alignment.centre(expressLine.distance,z));
    const bankFold=max(smooth((extent-.81)/.97),smooth((2.81-p.y)/.98)*smooth((extent-.116)/.82));
    for(const w of m.userData.wings)w.rotation.y+=w.userData.s*bankFold*(.773+.201*bank);
    const tuck=smooth((3.84-z)/1.646);
    if(tuck>0){
       for(const w of m.userData.wings)w.rotation.y=lerp(w.rotation.y,w.userData.s*1.026,tuck);
       m.userData.silk.uniforms.stroke.value.w*=1.-.757*tuck
    }
    const strike=smooth((2.47-left)/1.16);
    hunt.pose(m,t,a,.126+strike*.743+.082*sin(11.47*t+a),0,wound*.34,.1*lurch);
    snatch(e,m,smooth((.224-left)/.198));
    const rig=m.userData;rig.neck.updateWorldMatrix(true,false);e.aim.copy(rig.gland.position).applyMatrix4(rig.neck.matrixWorld);
    if(left<=0){
        const contact=point(e.aim);
        retire(e,false);
       impactEvent({kind:'metal',p:V(k*.561,1.715,-1.432),bulk:.257},t,.54);
       damage(e.strong?2:1,e.id,false,contact);return
    }
    voices.push({gain:(.057+.43*smooth((10.-z)/9)),pan:Math.tanh(p.x*.523),rate:e.strong?.736:.978+.102*sin(a)});
    if(left<.819&&!e.hiss){
       e.hiss=true;
       if(ac)trigger(e.strong?'hiss':'whip',.246,k*.71,e.strong?.926:1.082,.018,11300,.437,.528)
    }
    if(u>.211){
       const target=spot(e.aim,.348*scale,.039,{runner:e,focus:true,trainPart:'insect',left});
       // Use the same physical centre line as the river heads. The two
       // compound eyes may fill half the view at the moment of contact.
       if(target){
          target.brow=V(0,.011,.196).applyMatrix4(rig.neck.matrixWorld);
          target.shellSize=m.scale.x
       }
    }
 }
 function flock(){
    for(let o of escorts)if(o.current?.spent)douse(o);
    for(let e of encounters){
       flight(e);if(state!=='go')return
    }
 }
 function signal(){
    let now=-1;
    for(let i=0;i<4;i++){
       let age=t-express.flares[i]*.001;if(age<0||age>3.72||flareState[i]>1)continue;
       if(!flareState[i]){
          flareState[i]=1;
          textLabel(i?'信号弾　／　撃って群れを払え':'赤い信号弾を撃て　／　耐久を回復',1.547);
          if(ac){trigger('feed',.589,i%2?.624:-.624,1.083,0,10384,.321,.573);trigger('hiss',.257,0,1.34,.026,8450,.793,.46)}
       }
       now=i;const p=kit.track(age,i%2?1:-1);
       if(p&&age>.159)spot(p,.422,.056,{rocket:i+1,trainPart:'signal'})
    }
    if(now<0)kit.track(-1,1)
 }
 function choose(id){
    if(branch)return;
    branch=id;
    addMark(4,id,60);
    if(id===1)stores.reload(10);
    else{watchBook.repairs+=min(2,8-hp);hp=min(8,hp+2);whistle.feed(37)}
    recordEvent('route',id,hp,0);
    if(ac){
       trigger('metal',.577,id===1?-.61:.61,1.08,0,11208,.321,.596);
       trigger('train',.36,id===1?-.393:.393,id===1?1.228:.963,.127,9530,1.976,.63)
    }
    textLabel(id===1?'大鉄橋へ　／　炸裂弾 ＋10':'トンネルへ　／　耐久を修復',1.691);
    for(let b of kit.panels)b.g.visible=false
 }
 function junction(){
    const u=t-17.168;
    if(branch||u<0)return;
    if(!forkAge)textLabel('分岐　／　進む方の札を撃て',3.594);
    forkAge=u;
    if(u>3.734){choose(2);return}
    if(kit.junction(u)>.98&&u>.575)for(let b of kit.panels){
       const r=b.g.scale.x;
       const a=spot(b.p,r*.336,.049,{lever:b.id+1,trainPart:'metal'});
       if(a){a.halfX=projectedRadius(b.p,r*.528);a.halfY=projectedRadius(b.p,r*.324)}
    }
 }
 function crossWind(j,when,span,first){
    const side=first?(j?1:-1):((j%2?1:-1)*(branch===1?-1:1));
    const id=first?180+j:200+j;
    const entry=!first&&j>0&&moth.body.visible?{
      from:t,p:moth.body.position.clone(),q:moth.body.quaternion.clone(),size:moth.body.scale.x
    }:null;
    pass={j,first,when,span,side,id,entry,warned:false,contact:false,repel:false,up:false,launched:false,interrupted:false,hits:0,open:false,
       broken:wingsBlown(),armed:[plates[0]>0,plates[1]>0],at:-1,sent:0,defused:0,collapsed:false};
    recordEvent('dive',id,side,when);
    if(first)textLabel(j===0?'大蛾・斑月が追ってくる':'斑月、再接近',.97);
    if(ac){
       trigger('stridor',.483,side*.715,first?.74:.61,.036,6810,1.703,.629,.048);
       trigger('overBank',.354,-side*.561,.713,.059,7770,1.52,.604,.113)
    }
 }
 function wakeUp(){
    if(at()<final){
       const i=dashes.findIndex(ms=>at()>=ms-3650&&at()<ms+1450);
       if(i===-1)return false;
       if(!pass||pass.j!==i)crossWind(i,dashes[i]*.001,3.65,true)
    }else{
       if(bossTime<0){
          bossTime=final/1000;cue('horn');
          textLabel('斑月　／　飛んでくる繭を撃ち落とせ',2.57)
       }
       const j=Math.floor((at()-final)/period);
       if(pass?.first||pass?.j!==j)crossWind(j,(final+j*period+bite)*.001,bite*.001,false);
    }
    return true
 }
 function launch(c){
    // One cocoon always breaks free of the spinneret. Each intact wing
    // contributes one more. They stay on their launch trajectory when dodged.
    c.launched=true;c.sent=3-c.broken;
    let v=0;
    for(let j of [0,1,2]){
       if(j&&!c.armed[j-1])continue;
       const s=j?(j===1?-1:1):0,m=kit.cartridges[j];
       const spot=j?moth.eyes[j-1].spot:moth.throat;
       m.active=m.par.visible=true;
       m.start=t+.173*v;m.end=m.start+2.18+.086*v;
       m.from.setFromMatrixPosition(spot.matrixWorld);
       m.side=s;m.id=500+3*c.j+j;m.atSpin=TAU*v/3;
       // The two side cocoons land on the grab irons. The middle
       // cocoon hits the centre link. Terminate the nose, not its pivot,
       // at the outer face so it never crosses the gun or platform.
       m.to.set(s*.611,s?1.661:1.365,s?-1.832:-1.756);v++
    }
    if(ac){
       trigger('hiss',.468,0,.85,0,14150,.828,.711);
       trigger('whip',.312,-.238,.701,.14,9610,.621,.579)
    }
 }
 function pods(){
   for(let m of kit.cartridges){
      if(!m.active)continue;
      const age=t-m.start,u=sat(age/(m.end-m.start));
      if(age<0){m.par.visible=false;continue}
      m.par.visible=true;
      m.par.position.lerpVectors(m.from,m.to,.56*u+.44*u*u);
      const arc=sin(Math.PI*u);
      m.par.position.y+=arc*(m.side?-.43:1.1);
      m.par.position.x+=m.side*arc*(.33+.931*smooth((aspect-.487)/1.26));
      m.par.rotation.y=-.232*m.side*(1.-smooth((u-.659)/.309));m.iris.rotation.z=m.atSpin+4.63*t;
      m.hot.scale.setScalar(.563+.478*u+.094*cos(37*t));
      m.par.scale.setScalar(.672+.369*u);
      if(u>=1){
         const where=point(m.par.position);m.par.visible=m.active=false;
         const mark=V(m.to.x,m.to.y,m.side?-1.48:-1.402);
         impactEvent({kind:'metal',p:mark,bulk:.689},t,1.18);
         damage(1,m.id,false,where);
         if(state!=='go')return
      }else spot(m.par.position,.262,.043,{pod:m,trainPart:'insect',left:m.end-t})
   }
 }
 function inbound(){
    const due=[dashes[0]*.001-3.65,dashes[1]*.001-3.65,final*.001].find(a=>a>=t&&a-t<=1.9);
    if(!due){hide();return}
    const early=due-t,side=due<15?-1:due<43?1:branch===1?1:-1;
    const first=due<43,small=smooth((1.18-aspect)/.657);
    const z=(first?26.47:9.63+small*2.37)+(first?14.3:12.4)*early+15.49*early*early;
    const x=first?side*(.302*(1.-small)+.638)+.263*cos(t*1.91):side*(.272+.264*cos(1.53*t))*(1-small*.58);
    const gap=alignment.throat(expressLine.distance-z,branch);
    const scale=(first?1.048:1.119)*lerp(1.,.846,small);
    moth.body.scale.setScalar(scale);moth.body.visible=true;
    moth.body.position.set(alignment.centre(expressLine.distance,z)+x,3.69+sin(1.941*t)*.237+.129*sin(5.4*t),-z);
    moth.body.rotation.set(.041+.055*sin(t*2.63),-.053*side+.063*sin(1.43*t),-.115*sin(2.48*t)-.126*x);
    moth.wave(t,0,[0,1].map(i=>plates[i]?0:1),[0,0],.131,0,sat(.341+.238*gap+.369*abs(x)))
 }
 function queen(dt){
    if(!wakeUp()){inbound();visible=false;return}
    const c=pass,{first,side,j,when}=c,left=when-t,running=first?t-when+3.65:t-when+bite*.001;
    const s=first?j:-1;
    const firstHit=first&&plates[s]===0;
    let crit=first?left<2.952&&left>.027:running>=spotTime*.001&&left>-.713;
    const busted=firstHit||c.repel;
    const bank=smooth((running-.03)/1.22);
    const near=first?bank:smooth((running+.178)/1.433);
    const dive=smooth((.838-left)/.821)*(1.-smooth((-left-.061)/.983));
    const zip=dive*(busted?1.-smooth((t-c.at)/.297):1);
    const push=smooth((running-.41)/.72);
    const dy=first?sin(1.9*t)*.346+.167:.83+.14*sin(2.3*t);
    const shakeHit=Math.exp(-max(0,t-lastImpact)*19);
    const spin=smooth((t-(c.at<0?999:c.at))/.469);
    const soar=first?smooth((-left-.037)/1.36):smooth((-left-.086)/1.196);
    const small=smooth((1.18-aspect)/.657);
    const wfit=lerp(1.,.846,small);
    // Enter through the bore, never through its roof. On a missed dive
    // or a stagger, carry the body away on the same chord as the train.
    const depth=first?lerp(26.47,6.21+small*1.88,near):lerp(9.63+small*2.37,5.64+small*1.42,push*.784);
    const retreat=first?smooth((-left-.062)/1.346):0;
    const retreatCurve=retreat*(21.13+61.76*retreat);
    const z=lerp(depth,first?3.274:3.332,zip)+shakeHit*.116+
        (busted?spin*(first?7.318:2.321):0)+soar*(first?3.12:1.74)+retreatCurve;
    const locked=c.contact&&c.dodged?c.side:0;
    const lane=first?side*(.302*(1.-small)+.638*(1-bank))+.263*cos(1.91*t):
        side*(.272+.264*cos(1.53*t))*(1-small*.58);
    const bankX=lerp(lane,.102*side,zip)+locked*.612*zip;
    const run=expressLine.distance;
    const pinch=alignment.throat(run-z,branch);
    let scale=(first?1.048:1.119)*wfit;
    const bankY=lerp(3.69+sin(1.941*t)*.237,first?2.854+dy*.426:3.032+dy*.088,near);
    const high=lerp(bankY,2.649,zip)+.129*sin(5.4*t)+.56*spin+.32*retreat;
    const roll=-.115*sin(2.48*t)-.126*bankX+side*spin*.243+side*retreat*.174;
    const fold=sat(.341+.238*pinch+.369*abs(bankX)+.331*spin+.285*retreat+.269*zip);
    moth.body.position.set(alignment.centre(run,z)+bankX,high,-z);
    moth.body.rotation.set(.041+.055*sin(t*2.63)+.169*zip+.143*shakeHit,
       -.053*side+.063*sin(1.43*t)+.122*locked*zip,roll);
    if(c.entry){
       // Carry the last bank and roll through the turn between attacks.
       const k=smooth((t-c.entry.from)/.652);
       moth.body.position.lerp(c.entry.p,1.-k);
       moth.body.quaternion.slerp(c.entry.q,1.-k);
       scale=lerp(c.entry.size,scale,k);
       if(k>=1)c.entry=null
    }
    moth.body.scale.setScalar(scale);
    moth.body.visible=visible=true;
    const give=[0,1].map(i=>plates[i]===0?smooth((t-cracks[i])/.43):0);
    const hot=[0,1].map(i=>plates[i]&&(!first||i===s&&crit)?1:0);
    c.open=!first&&crit&&!c.repel;
    moth.wave(t,zip,give,hot,c.open?1:.151,shakeHit,fold);
    const head=V().setFromMatrixPosition(moth.throat.matrixWorld);
    voices.push({gain:.214+1.61/max(1.83,z),pan:soundPos(head).pan,rate:.611+zip*.271-.061*spin});
    const inView=first?crit:running>.319&&left>.405;
    if(inView&&!busted)for(let i=0;i<2;i++){
        if(!hot[i])continue;
        const v=V().setFromMatrixPosition(moth.eyes[i].spot.matrixWorld);
        const target=spot(v,scale*.366,.045,{wing:i+1,focus:true,trainPart:'insect'});
        if(target&&first&&!c.taught&&target.x>17&&target.x<viewportW-17&&target.y>46){
           c.taught=true;textLabel(i?'光る右翅を連射':'光る左翅を連射',1.529)
        }
    }
    if(c.open)spot(head,.322*scale,.057,{core:true,focus:true,trainPart:'insect'});
    if(!first&&running>.584&&!c.launched)launch(c);
    if(!first)pods();
    if(state!=='go')return;
    if(!first&&!c.up&&running>=spotTime*.001){
       c.up=true;
       textLabel('赤い口が開いた　／　ここを連射',1.34);
       if(ac)trigger('pincer',.328,-.14,.72,0,8919,.59,.622)
    }
    if(!c.warned&&!busted&&left<=1.696&&left>0){
       c.warned=true;cox.ready(-side,when,'speed',c.id,1.714)
    }
    if(!c.contact&&!busted&&left<=0){
       c.contact=true;c.dodged=cox.result(c.id);
       if(!c.dodged)damage(2,c.id,true,point(head));
       if(c.dodged&&!first){c.stun=t;recordEvent('parry',c.id,core)}
       shake=max(shake,c.dodged?.337:.924);
       if(ac){
          trigger('whip',.66,side*.572,.853,0,10920,.719,.82);
          trigger('stridor',.411,side*.721,.808,.022,8276,.804,.632)
       }
    }
 }
 function fend(c){
    c.repel=true;c.at=t;
    if(!c.contact&&c.warned)cox.result(c.id,'repel');
    c.contact=true;shake=max(shake,.413);handset.buzz('whistle');
    if(ac){trigger('slam',.597,c.side*.587,1.077,.016,6405,.478,.76);trigger('stridor',.471,-c.side*.215,.709,.036,6254,1.082,.63)}
 }
 function shotsWon(c,a){
    c.defused++;
    const id=a.pod.id,bonus=c.defused===c.sent;
    if(c.j<3)points(200,a,null,id);
    else addMark(6,200,id);
    witness.breakLight(a.p,true);
    recordEvent('seed',id,c.defused,c.sent);
    whistle.feed(13);
    if(bonus){
       stores.reload(6);textLabel('繭を全弾迎撃　／　炸裂弾 ＋6',1.34);salvo++;
       if(ac)trigger('feed',.446,-.23,1.182,.029,11500,.411,.47)
    }
 }
 function shoot(a,dist,fresh){
    if(finishAt)return;
    if(a.lever){
       // A fresh tap always counts. A held trigger must stay on the
       // same enamel plate briefly, so a previous target cannot choose it.
       if(!choice||choice!==a.lever||t-armedAt>.393){choice=a.lever;armedAt=t}
       if(t-armedAt>=.139||fresh)choose(a.lever);
       return
    }
    if(a.rocket){
       const i=a.rocket-1;if(flareState[i]!==1)return;
       flareState[i]=2;kit.track(-1,1);
       counter++;stopIcons[i].classList.add('ok');
       const repaired=hp<8;
       if(repaired){hp++;watchBook.repairs++}
       points(640,a,null,70+i);
       whistle.feed(16);recordEvent('lit',i,hp);
       witness.breakLight(a.p,true);impactEvent({kind:'metal',p:a.p,bulk:1.389},t,2.394);
       let n=0;
       for(const e of encounters){
          if(!e.born||e.spent||!e.obj||e.at-t>e.lead-.153)continue;
          retire(e);flatCredit(130,e.id);recordEvent('sweep',e.id);n++
       }
       if(n)whistle.feed(9*n);
       burstAt=t;a.burst=true;shake=max(.367,shake);
       if(ac){
          trigger('slam',.72,0,.811,.022,6911,.821,.93);
          trigger('bell',.397,-.271,1.274,.067,12924,1.033,.64)
       }
       const credit=[n?n+'体を一掃':'',repaired?'耐久 ＋1':'',counter===4?'全灯点火':'信号弾 '+counter+' / 4'];
       textLabel(credit.filter(Boolean).join('　／　'),1.513);
       return
    }
    if(a.pod){
       a.pod.par.visible=a.pod.active=false;a.burst=true;
       shotsWon(pass,a);pierced=.167;return
    }
    const charged=stores.charge(a);
    const hit=charged?2:1;
    if(a.runner){
       const e=a.runner;
       if(e.spent)return;
       const crit=!a.face&&dist<.581;
       e.life-=hit+(crit?1:0);e.hit=t;
       if(e.life>0){
          flatCredit(25,e.id)
       }else{
          const value=(e.strong?380:220)+(crit?80:0);
          recordKill(e,value,a,null,crit);a.burst=true;retire(e);pierced=.176;
       }
       if(charged)for(let other of encounters){
          if(other===e||other.spent||!other.born||other.at-t>other.lead-.284)continue;
          if(other.aim.distanceTo(a.p)>4.237)continue;
          retire(other);flatCredit(130,other.id);recordEvent('sweep',other.id)
       }
       return
    }
    if(a.wing){
       const i=a.wing-1;
       if(!plates[i])return;
       const n=min(plates[i],hit);plates[i]-=n;lastImpact=t;flatCredit(n*25,171+i);
       if(plates[i]===0){
          cracks[i]=t;pierced=.236;a.burst=true;
          witness.breakLight(a.p,true);impactEvent({kind:'insect',p:a.p,bulk:1.055},t,1.833);
          points(1050,a,i?'右翼破壊':'左翼破壊',175+i);whistle.feed(53);
          textLabel(wingsBlown()===2?'両翼破壊　／　次の繭は1発':'片翼破壊　／　繭が1発減った',1.616);
          recordEvent('shorn',i,wingsBlown(),core);
          if(pass.first)fend(pass);
          else{shake=max(.284,shake);cue('buzz')}
       }
       return
    }
    if(!a.core||!core||!pass.open)return;
    const retaliation=!!pass.stun&&t-pass.stun<.82;
    const n=min(core,hit+(retaliation?3:0));
    core-=n;pass.hits+=n;lastImpact=t;flatCredit(25*n,173);
    if(retaliation){
        pass.stun=0;fxTape.push({kind:2,x:a.x,y:a.y-41,life:.756,born:t,str:'反撃 ＋3'});recordEvent('backlash',pass.id,n)
    }
    if(core>0){
       if(pass.hits>=12&&!pass.contact){
          fend(pass);whistle.feed(39);textLabel('急降下を阻止',1.056)
       }
       return
    }
    // The all-signals bonus is a flat award, independent of the combo.
    a.burst=true;finishAt=t;pass.open=false;pass.stun=0;shake=.661;pierced=.287;
    for(let m of kit.cartridges)m.par.visible=m.active=false;
    cox.reset();ending={start:moth.body.position.clone(),size:moth.body.scale.x,angle:moth.body.rotation.clone(),point:a.p.clone()};
    if(counter===4)flatCredit(1000,177);
    points(1600,a,'斑月　撃退',174);
    recordEvent('kill',174,0,1);witness.breakLight(a.p,true);
    impactEvent({kind:'insect',p:a.p,bulk:1.32},t,2.);
    textLabel(counter===4?'全灯点火 ＋1,000　／　夕凪駅へ':'追撃を振り切った　／　夕凪駅へ',2.14);
    if(ac){trigger('stridor',.84,.263,.58,.009,7216,1.41,.662);trigger('slam',.71,.31,.89,.051,9436,1.316,.76);trigger('train',.663,-.363,1.082,1.316,13960,2.658,.619)}
 }
 function finish(){
    const u=t-finishAt;
    const m=moth.body;
    m.visible=u<4.41;
    if(m.visible){
       const q=-ending.start.z+u*(13.77+5.19*u);
       const rest=smooth((u-.724)/.589),spin=smooth(u/.943);
       // Lose lift, then skid on the ties. The lanterns and side braces
       // remain outside the folded forewings for the whole roll.
       const bed=.22;
       const drop=max(bed,ending.start.y+1.67*u-4.88*u*u);
       const x0=ending.start.x-alignment.centre(expressLine.distance-16.472*u,-ending.start.z);
       m.position.set(alignment.centre(expressLine.distance,q)+x0*(1.-spin)+.219*sin(7.13*u),
          drop+.197*abs(sin(14.3*u))*rest*(1.-smooth((u-1.04)/.671)),-q);
       m.rotation.copy(ending.angle);m.rotation.z=lerp(ending.angle.z,-.393,spin);m.rotation.x=lerp(ending.angle.x,.135,spin);
       m.scale.setScalar(ending.size);
       moth.wave(finishAt+min(u,.857),.46,[1,1],[0,0],0,0,.97);
       ending.sole=m.position.y-sole(m)+.209;
       if(m.position.y<=ending.sole) m.position.y=ending.sole;
       if(m.position.y===ending.sole&&!ending.landed){
          ending.landed=true;const spot=m.position.clone();spot.y=.26;
          impactEvent({kind:'metal',p:spot,bulk:1.085},t,1.34);
          if(ac)trigger('metalB',.41,.083,.695,0,4760,.723,.691);
       }
       if(u<.57&&t-pulseAt>.06){pulseAt=t;witness.breakLight(m.position,true)}
    }
    landingPost.show(u,counter);
    if(u>5.641)done(true)
 }
 function move(dt){
    aims.length=0;voices.length=0;
    if(finishAt){finish();return}
    signal();junction();flock();
    if(state!=='go')return;
    queen(dt);if(state!=='go')return;
    voices.sort((a,b)=>b.gain-a.gain)
 }
 function targets(){
   return finishAt?[]:aims.filter(a=>a.runner?!a.runner.spent:a.rocket?flareState[a.rocket-1]===1:
      a.pod?a.pod.active:a.lever?!branch:a.wing?plates[a.wing-1]>0:a.core&&core>0&&pass?.open)
 }
 function hud(){
    const active=visible&&!finishAt;
    $('boss').hidden=!active;
    if(!active)return;
    $('express').hidden=false;
    $('bigName').textContent='斑 月';
    $('plates').style.width=(core/express.heart*100)+'%';
    const seeds=kit.cartridges.filter(s=>s.active).length;
    const label=pass.first?(plates[pass.j]?'翅　残り '+plates[pass.j]:'翅を破壊　／　急降下阻止'):
       pass.open?(pass.stun?'反撃の機会':'口　残り '+core):
       pass.repel?'急降下阻止':seeds?'繭　あと '+seeds+' 発':
       !pass.launched?'繭 '+(3-pass.broken)+' 発に備えろ':
       pass.contact?'再接近に備えろ':plates[0]+plates[1]?'翅　'+plates[0]+'　／　'+plates[1]:'赤い口が開くまで待て';
    if($('express').textContent!==label)$('express').textContent=label
 }
 function mark(active,w,h){
    const narrow=w/h<.84;
    if(t-burstAt<.48){
       edgeLight.draw('signal',w*.5,h*.5,max(w,h)*.738,.346*(1.-smooth((t-burstAt)/.48)))
    }
    for(const a of active){
       const {x,y,r}=a;
       if(a.lever){
          if(choice===a.lever&&t-armedAt<.327){
             const reach=min(1,(t-armedAt+.056)/.203)*a.halfX;
             ctx.save();ctx.translate(x,y+a.halfY*.87);ctx.strokeStyle=a.lever===1?'#ffc571':'#78ffe3';
             ctx.lineWidth=3.8;ctx.beginPath();ctx.moveTo(-reach,0);ctx.lineTo(reach,0);ctx.stroke();ctx.restore()
          }
          continue
       }
       if(a.runner&&a.left>2.68)continue;
       if(a.runner){
          const strike=a.left<.88;
          const reach=min(r,.153*h),colour=strike?'#ff7044':a.runner.strong?'#ff9855':'#ffdf78';
          halo(x,y,reach,colour,1.,'chase');
          if(strike||a.runner.strong){
             const f=rangeOf(h/713,.89,1.389),lift=reach+6.91*f;
             ctx.save();ctx.translate(x,y-lift-(strike?2.11*f*cos(16*t):0));ctx.scale(f,f);
             ctx.lineWidth=2.1;ctx.lineJoin='round';ctx.fillStyle=colour;ctx.strokeStyle='#140e0b';
             ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-7,-8);ctx.lineTo(7,-8);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()
          }
          continue
       }
       const rad=min(r,.123*h),accent=a.core&&pass.stun?'#89ffdb':a.rocket?'#86ffef':a.pod?'#ffd565':a.core?'#ff8052':'#ffbe53';
       halo(x,y,rad,accent,1.,a.rocket||a.pod?'signal':'valve');
       let name=a.rocket?'信号弾':a.core?(pass.stun?'反撃':'口　'+core):a.pod?'繭':(a.wing===1?'左':'右')+'翅　'+plates[a.wing-1];
       if(a.pod&&salvo||a.wing&&!pass.first&&(pass.open||active.some(q=>q.pod)))continue;
       if(a.wing&&narrow&&a.y<h*.289)continue;
       smallLabel(name,x,Math.max(.24*h,y-rad-12),h,accent,narrow?.937:1)
    }
 }
 function stop(){
    return finishAt?'終点　夕凪駅':t<6.1?'雨代駅 発':t<17.167?'第一海峡':t<22.4?'鳴ヶ崎分岐':t<34.015?(branch===1?'落日の大鉄橋':'黒磯トンネル'):t<46.4?'風切り峠':t<55.21?'海上線':'夕凪の湾'
 }
 function loss(id){
    if(id>=500)return ['斑月の繭','光る繭は一発で壊せる。全部撃ち落とすと炸裂弾が補充される。'];
    if(id>=180)return ['斑月の急降下','矢印の方向に避けよう。汽笛を使えば、反撃の時間も長くなる。'];
    return ['灯蛉の襲撃','赤い信号弾は近くの群れを一掃し、列車の耐久を1回復する。']
 }
 function summary(){
    return (branch===1?'大鉄橋':'トンネル')+' 経由　／　'+(counter===4?'全灯点火 ＋1,000 点':'信号弾　'+counter+' / 4')
 }
 function dual(pos,now,k,ratio,open=1,wings,exit=0){
   const body=moth.body;
   body.position.copy(pos);body.quaternion.copy(cam.quaternion);
   body.rotateX(.19+.49*exit);body.rotateZ(.14*sin(now*2)+1.23*exit);
   body.visible=true;body.scale.setScalar((.39+.51*k)*ratio);
   const torn=[wings?.[-1]!=null?1:0,wings?.[1]!=null?1:0];
   moth.wave(now,.43,torn,[0,0],.11+.89*open,0,.52*exit);
   body.position.add(pos.clone().sub(V().setFromMatrixPosition(moth.throat.matrixWorld)));
   body.updateMatrixWorld(true)
 }
 return {dual,hidePair:hide,construct,invite,restore,reset,move,targets,shoot,mark,hud,stop,loss,summary,
   near:()=>voices,
   focus(){
      let nearest=moth.body.visible?cam.position.distanceTo(moth.body.position)-.82:11.;
      for(const {current:e,mesh:m} of escorts){
         if(e&&m.visible&&(!e.spent||t-e.out<.19))nearest=min(nearest,cam.position.distanceTo(m.position)-.362)
      }
      return nearest
   },
   get platform(){return landingPost},get pressure(){
      let w=0;
      for(const {current:e,mesh:m} of escorts){
         if(e&&m.visible&&e.s>0)w=max(w,smooth((3.63+m.position.z)/1.32))
      }
      return w
   },get branch(){return branch},get wings(){return wingsBlown()},get heart(){return core},
   get armor(){return plates.slice()},get volleys(){return salvo}}
})();
