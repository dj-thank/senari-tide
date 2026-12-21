// Short-range fire-and-forget rounds. Target leases prevent the whole
// salvo chasing the first 1-HP fish. Re-lock starts at the current position
// and velocity rather than teleporting a trail when the first target dies.
function starfire(parent,sea){
 const root=group(parent),template=group(null),b=new Bucket(),lit=sea.glow;
 const load=13,rounds=[],rand=localRandom(19721),haze=rocketHaze(root);
 const alloy=metal(0xffffff,55),cream=0xffe4bc;
 b.tube(alloy,V(0,0,-.302),V(0,0,.21),.056,.056,cream,12,1,true);
 b.tube(alloy,V(0,0,.174),V(0,0,.225),.057,.057,0x302e2a,12);
 b.tube(alloy,V(0,0,.229),V(0,0,.366),.056,.003,0xfd682d,12);
 b.tube(alloy,V(0,0,-.319),V(0,0,-.19),.047,.058,0x5a5852,12);
 b.tube(lit,V(0,0,-.317),V(0,0,-.377),.035,.049,0xff984a,12,1,true);
 b.tube(lit,V(0,0,-.37),V(0,0,-.586),.041,.001,0xffecd2,9,1,true);
 for(const [z,ink,width] of [[.14,0xf89d38,.021],[.091,0x605248,.009],[-.042,0x2f332e,.013],[-.179,0x8f3526,.034]]){
    b.tube(alloy,V(0,0,z),V(0,0,z+width),.05676,.05676,ink,12)
 }
 b.tube(lit,V(0,0,-.113),V(0,0,-.08),.057,.057,0x86ffff,12);
 for(let i=0;i<4;i++){
   const u=V(cos(i*1.5708),sin(i*1.5708),0);
   const f=(s,z)=>u.clone().multiplyScalar(s).addScaledVector(Z,z);
   b.quad(alloy,f(.048,-.087),f(.174,-.273),f(.161,-.318),f(.037,-.276),0x944234);
   b.quad(alloy,f(.045,.152),f(.109,.084),f(.108,.041),f(.039,.01),0x766041)
 }
 b.build(template,false);shine(template,V(0,0,-.381),0xffad57,.614,1);
 for(let i=0;i<load;i++){
    const o=template.clone(true);o.visible=false;root.add(o);
    rounds.push({o,target:null,start:V(),origin:V(),control:V(),goal:V(),before:V(),vel:V(),age:0,life:0,trail:null,active:false})
 }
 // Vapour and glowing filaments are drawn in a single instanced strip each.
 const halo=canvasMap(96,96,(g,w,h)=>{
   const q=g.createRadialGradient(48,48,0,48,48,48);
   q.addColorStop(0,'#fff');q.addColorStop(.18,'#ffffffb8');
   q.addColorStop(.69,'#ffffff36');q.addColorStop(1,'#ffffff00');
   g.fillStyle=q;g.fillRect(0,0,96,96)
 });
 const capacity=420;
 const strips=new T.InstancedMesh(new T.PlaneGeometry(1,1),
    new T.MeshBasicMaterial({transparent:true,opacity:.414,blending:T.AdditiveBlending,map:halo,toneMapped:false,depthWrite:false}),capacity);
 strips.instanceMatrix.setUsage(T.DynamicDrawUsage);strips.count=0;strips.frustumCulled=false;
 root.add(strips);
 const cloud=[],bursts=[],matrix=new T.Matrix4(),scale=V(),color=C(0xffffff),warm=C(0xff9a38),blue=C(0x9bf7ff),soot=C(0x97a6a9);
 // Queue the coloured trail, including its first missile, during preflight.
 strips.setColorAt(0,color);strips.instanceColor.setUsage(T.DynamicDrawUsage);
 function puff(p,r,c,k){
   if(strips.count>=capacity||k<.009)return;
   const j=strips.count++;
   strips.setMatrixAt(j,matrix.compose(p,cam.quaternion,scale.setScalar(r)));
   strips.setColorAt(j,color.copy(c).multiplyScalar(k))
 }
 let tube=0,next=-1,detonated=-2;
 const vector=V(),stage=V(),forward=V(),normal=V(),aimPoint=V();
 function queued(a,skip){
    let n=0;for(const m of rounds)if(m!==skip&&m.active&&m.target===a)n++;
    return n
 }
 function choose(targets,x,y,skip,strict=false){
    let best=Infinity,track=null;
    for(const a of targets){
      if(a.item||!a.live||a.hidden||a.hp<=0)continue;
      const reservations=queued(a,skip);
      if(strict&&reservations*3>=a.hp)continue;
      // Lead the imminent attack when no particular target was painted.
      // A deliberate aim at a lamp still overrides mere proximity.
      const distance=Math.hypot(x-a.x,y-a.y);
      const urgent=a.left>0&&a.left<1.6;
      const value=distance/max(1,min(viewportW,viewportH))+.012*min(a.z,19)
        +(a.anchor?-.62:a.type==='net'?-.468:a.type==='barb'?-.392:a.type==='leech'?-.327:0)
        -(urgent?.42:0)-(distance<a.r*.76?.336:0)
        +.265*reservations+(reservations*3>=a.hp?4:0);
      if(value<best){track=a;best=value}
    }
    return track
 }
 function volley(x,y,targets,now,support=false){
    let count=0;
    for(let j=0;j<6;j++){
       if(!launch(x,y,targets,now,j+1,support))break;
       count++
    }
    if(count){
       const info=aftertide.ammo;info.salvos++;info.salvoShots+=count;
       if(ac){
         trigger('bridgeB',.29,0,.973,0,4870,.719,.569);
         trigger('hiss',.39,0,.969,.024,11638,.573,.671)
       }
    }
    return count
 }
 function launch(x,y,targets,now,fan=0,support=false){
    if(!fan&&now+.00001<next)return false;
    const m=rounds.find(q=>!q.active);if(!m)return false;
    let locked=null;
    if(support){
       // A pair from each side of the lock. Assign one to each cable
       // before assigning a second. Do not waste a pair on a broken hook.
       let least=Number.POSITIVE_INFINITY;
       for(const a of targets){
          if(!a.live||!a.anchor||a.hp<=0)continue;
          const q=queued(a,m);
          if(q*3<a.hp&&q<least){least=q;locked=a}
       }
    }else locked=choose(targets,x,y,m,!!fan);
    if(fan&&!locked)return false;
    if(!fan)next=now+.145;
    const api=aftertide.api,s=tube++%2?-1:1;
    const pair=fan?Math.floor((fan-1)/2):0;
    m.fan=fan;m.relocks=0;m.flight=0;
    const w=Math.tan(cam.fov*Math.PI/360)*.958/cam.zoom;
    m.o.visible=m.active=true;
    m.start.set((fan?.853-.27*pair:.656)*aspect*w*s,-(.649+.095*pair)*w,-.958).applyMatrix4(cam.matrixWorld);
    m.support=support;
    m.control.set(s*(fan?1.19-.371*pair:.745+.144*rand())*min(2.83,aspect*2.89*w),w*(fan?.681+.771*pair:.571+rand()*.625),-2.63).applyMatrix4(cam.matrixWorld);
    if(support){
       // Station-side launchers are beyond the animal. The missiles
       // arc inward over the track from the raised gate towers.
       const xz=Math.min(1.18,Math.max(.49,aspect));
       m.start.set(s*(6.64+.18*pair)*xz,3.58+.39*pair,-21.52).applyMatrix4(cam.matrixWorld);
       m.control.set(s*(6.12-pair*1.43)*xz,4.95+pair*.719,-7.4).applyMatrix4(cam.matrixWorld)
    }
    m.origin.copy(m.start);
    m.o.position.copy(m.start);m.vel.subVectors(m.control,m.start).normalize();m.o.quaternion.setFromUnitVectors(Z,m.vel);
    m.o.scale.setScalar(.592);m.age=0;haze.begin(m,now);m.spent=false;
    m.target=locked;
    if(m.target){m.goal.copy(m.target.p);api.info.locks++}
    else{
      aimPoint.set(2*x/viewportW-1,1-2*y/viewportH,.69).unproject(cam);
      m.goal.copy(cam.position).addScaledVector(vector.subVectors(aimPoint,cam.position).normalize(),31)
    }
    m.life=support?.707+pair*.073:min(.596,.269+m.goal.distanceTo(m.start)*.014)+.025*pair;
    api.info.missiles++;
    if(ac&&fan<3){
      trigger('whip',.286,s*.364,1.02+rand()*.269,.003,10600,.319,.62);
      trigger('hiss',.297,s*.485,1.386+rand()*.241,.067,7130,.411,.38,.287);
      if(tube%4===1)trigger('metalB',.163,-s*.457,1.276,.011,7900,.193,.41)
    }
    return true
 }
 function burst(p,k=1,hot=false){
    if(bursts.length>=18)bursts.shift();
    bursts.push({p:p.clone(),a:0,k,hot});
    witness.breakLight(p,hot);
    for(let j=0;j<7;j++){
       const v=V(rand()-.5,rand()-.37,rand()-.5).multiplyScalar(k*2.24);
       cloud.push({a:0,p:p.clone(),v,size:k*(.68+rand()*.67),heat:.422+rand()*.42})
    }
 }
 function update(dt,targets,impact){
    strips.count=0;
    const api=aftertide.api;
    for(const m of rounds){
      if(!m.active)continue;
      const p=m.o.position;
      m.flight+=dt;
      if(m.target&&(!m.target.live||!targets.includes(m.target)))m.target=null;
      if(!m.target&&m.relocks<3&&m.flight<.793){
         const found=choose(targets,aim.x*viewportW,aim.y*viewportH,m,true);
         if(found&&m.age<m.life*.901){
            const distance=p.distanceTo(found.p);
            m.target=found;m.start.copy(p);m.age=0;m.relocks++;
            m.control.copy(p).addScaledVector(m.vel,min(1.214,distance*.297));
            m.life=.139+min(.224,distance*.018);
            api.info.locks++;api.info.reacquired++
         }
      }
      if(m.target)m.goal.copy(m.target.p);
      m.age+=dt;
      const f=sat(m.age/m.life),g=1-f;
      m.before.copy(p);
      p.copy(m.start).multiplyScalar(g*g).addScaledVector(m.control,2*f*g).addScaledVector(m.goal,f*f);
      const ds=p.distanceTo(m.before);
      if(ds>.00001){
        m.vel.subVectors(p,m.before).normalize();m.o.quaternion.setFromUnitVectors(Z,m.vel)
      }
      const size=min(1,.463+.164*p.distanceTo(cam.position));
      m.o.scale.setScalar(size);
      haze.pin(m,api.elapsed,stage.copy(p).addScaledVector(m.vel,-.323*size));
      const k=max(1,min(8,Math.ceil(ds/.224)));
      for(let j=0;j<k;j++){
        stage.lerpVectors(p,m.before,j/k).addScaledVector(m.vel,-.361*size);
        puff(stage,(m.support?.493:m.fan?.332:.247)*size,m.fan?blue:warm,(m.support?1.42:.976)-j/k*.47);
        if(j===k-1)cloud.push({a:0,p:stage.clone(),v:V(rand()*.269-.139,.149+rand()*.29,0),size:.274*size,heat:.638})
      }
      if(f>=1){
        m.active=m.o.visible=false;
        if(m.target&&m.target.live&&m.target.hp>0&&targets.includes(m.target)){
           burst(p,.749,true);api.info.hitRockets++;
           impact(m.target,true);
           if(ac&&api.elapsed-detonated>.109){
              const pan=2*m.target.x/viewportW-1;
              trigger('shellB',.377,pan*.71,.78+rand()*.17,0,8610,.489,.864);
              trigger('thud',.417,pan*.52,.64,.049,4060,.478,.651);
              detonated=api.elapsed
           }
        }
        m.target=null
      }
    }
    for(let i=bursts.length-1;i>=0;i--){
       const o=bursts[i];o.a+=dt;
       const a=o.a/.39;
       if(a>=1){bursts.splice(i,1);continue}
       const r=o.k*(1.98+sqrt(a)*2.41);
       puff(o.p,r,o.hot?warm:blue,(1-a)**2*2.7);
       puff(o.p,r*(1-a)*.701,C(0xffefd3),(1-a)**3*6.9);
       const rot=.8*cos(o.a*18);
       for(let j=0;j<13;j++){
          const theta=TAU*j/13+rot;
          normal.set(cos(theta),sin(theta),0).applyQuaternion(cam.quaternion);
          forward.copy(o.p).addScaledVector(normal,.374*r*sqrt(a));
          puff(forward,.217+o.k*.136,o.hot?warm:blue,(1-a)**2*2.084)
       }
    }
    for(let i=cloud.length-1;i>=0;i--){
       const o=cloud[i];o.a+=dt;
       const a=o.a/.531;
       if(a>=1){cloud.splice(i,1);continue}
       o.p.addScaledVector(o.v,dt);
       puff(o.p,o.size*(.759+a*1.517),a<.17?warm:soot,o.heat*(1-a)**2)
    }
    haze.draw(api.elapsed);
    strips.instanceMatrix.needsUpdate=true;
    if(strips.instanceColor)strips.instanceColor.needsUpdate=true;
    strips.visible=!!strips.count
 }
 function reset(){
    next=-1;tube=0;detonated=-2;haze.reset();
    for(const a of rounds){a.active=a.o.visible=false;a.target=null}
    cloud.length=bursts.length=strips.count=0;strips.visible=false
 }
 return {launch,volley,update,burst,reset,choose,queued,get active(){return rounds.filter(o=>o.active).length}}
}
