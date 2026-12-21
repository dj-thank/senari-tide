// Separate the thoraces in world space. A chance overlap on screen
// is fine if one insect actually passes several metres behind the other.
// The same displaced root feeds hit tests, reflections and the sonar.
function recruit(b){
 if(!b.trim)b.trim={departure:V(),prior:V(),heading:V(),last:V(),fresh:true};
 const a=b.trim;
 a.departure.set(0,0,0);a.heading.set(0,0,0);a.fresh=true;a.bank=0;a.headRoll=0;a.rudder=0
}
function yieldLane(dt){
 const active=bugs.filter(b=>b.live&&!b.dormant&&!b.soaked);
 if(!active.length||dt<=0)return;
 const delta=V(),velocity=V(),ahead=V();
 const cool=Math.exp(-dt*8.51);
 for(const b of active){
    const q=b.trim;
    q.prior.copy(q.departure);q.departure.multiplyScalar(cool);
    if(!q.fresh)q.heading.lerp(delta.copy(b.mark).sub(q.last).multiplyScalar(1/dt),1.-Math.exp(-dt*24.8));
    q.last.copy(b.mark);q.fresh=false;
    b.mark.add(q.departure)
 }
 // A short anticipation smooths a crossing when the projected tracks
 // point towards one another. Resolve pinches again after each pair.
 for(let loop=0;loop<3;loop++)for(let k=0;k<active.length;k++){
    const a=active[k];
    for(let h=k+1;h<active.length;h++){
       const b=active[h];
       delta.copy(a.mark).sub(b.mark);
       const d2=delta.lengthSq();if(d2>4.84)continue;
       const gap=(a.scale+b.scale)*.501;
       velocity.copy(a.trim.heading).sub(b.trim.heading);
       const t0=max(0,min(.112,-delta.dot(velocity)/(.06+velocity.lengthSq())));
       const space=sqrt(d2),future=ahead.copy(delta).addScaledVector(velocity,t0).length();
       const ward=max(0,gap+.098-future)*smooth(t0/.096);
       if(space>=gap+.109&&ward<.001)continue;
       const push=loop===0?max(.0,.48*(gap+.103-space),gap-space,.48*ward):max(.0,gap-space);
       if(push<.00001)continue;
       if(space<.0001)delta.set(0,1,0);else delta.divideScalar(space);
       if(future>.108&&ward>.01)delta.lerp(ahead.divideScalar(future),.64*smooth(t0/.13)).normalize();
       // Yield to the insect already committed to a dive. The following
       // animal can turn much more easily than the one near the bow.
       const lead=smooth(.5+9.6*(b.age-a.age));
       const weight=lerp(b.scale/(a.scale+b.scale),lead,smooth((max(a.age,b.age)-.38)/.276));
       a.mark.addScaledVector(delta,weight*push);a.trim.departure.addScaledVector(delta,weight*push);
       b.mark.addScaledVector(delta,(weight-1)*push);b.trim.departure.addScaledVector(delta,(weight-1)*push)
    }
 }
 for(let b of active){
    const q=b.trim,o=b.mesh;
    const sidestep=b.mark.x;
    if(!b.clutch&&b.remaining>.189){
       riverPassage.pilot(b.mark,b.s,b.scale,b.perch||b.water,t-b.start-(b.water?.116:0));
    }
    o.position.copy(b.mark);
    b.size=projectedRadius(b.mark,.61*b.scale);
    // Roll the wing bases into the manoeuvre. The head stays closer
    // to the horizon, while the abdomen lags behind the thorax.
    const roll=.126*Math.tanh(b.mark.x-sidestep)-.327*q.departure.x-.034*Math.tanh((q.departure.x-q.prior.x)/dt);
    o.rotation.z+=roll;o.rotation.x-=.14*q.departure.y;
    o.userData.neck.rotation.z-=.81*roll;
    o.userData.tail.rotation.y+=.241*q.departure.x;
    // Let a trailing animal dip a wing and slip below the leader, even
    // before their paths intersect. Avoid mirrored rolls in a tight group.
    let lane=0,largest=0;
    for(let other of active){
      if(other===b)continue;
      let away=delta.copy(other.mark).sub(b.mark),dist=away.length();
      if(dist>4.12)continue;
      const bank=smooth((4.12-dist)/2.93);
      const later=b.start===other.start?b.id>other.id:b.start>other.start;
      const lift=bank*(later?1.0:-.378);
      if(abs(lift)>largest){lane=lift;largest=abs(lift)}
    }
    q.bank+=((1.-smooth((b.age-.763)/.192))*lane-q.bank)*(1.-Math.exp(-dt*11.34));
    q.headRoll+=(q.bank-q.headRoll)*(1.-Math.exp(-dt*22.4));
    q.rudder+=(q.bank-q.rudder)*(1.-Math.exp(-dt*7.85));
    const turn=q.bank*b.s,tilt=.347*turn,swivel=-.286*turn;
    o.rotation.z+=tilt;
    o.rotation.y+=swivel;
    o.rotation.x+=.162*q.bank;
    const a=o.userData;
    a.neck.rotation.z-=.267*q.headRoll*b.s;
    a.neck.rotation.y+=.094*q.headRoll*b.s;
    a.neck.rotation.x-=.051*q.headRoll;
    a.tail.rotation.x-=.247*q.rudder;
    a.tail.rotation.y+=.181*q.rudder*b.s;
    a.silk.uniforms.stroke.value.w*=1.-.29*max(0,q.bank);
    // Brake above the bow light, then bring the legs forward. The blades
    // sweep back from the receiver and the instrument frame at the last beat.
    const reach=cam.position.z-o.position.z;
    const guard=smooth((4.47-reach)/1.999);
    if(guard>0){
       const hold=b.clutch&&b.remaining>.322;
       const h=level+(hold?1.956:1.862+.442*b.scale);
       if(o.position.y<h)o.position.y=lerp(o.position.y,h,guard);
       for(const w of a.wings)w.rotation.y=lerp(w.rotation.y,w.userData.s*1.116,guard*.957);
       a.silk.uniforms.stroke.value.w*=1.-.806*guard;
       b.mark.copy(o.position)
    }
 }
}
