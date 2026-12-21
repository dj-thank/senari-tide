// Death, near miss and a flock startled by the tide signal are three
// different trajectories. Reuse geometry and a bounded set of skeletons.
// No transient has a hit box. Spawning and scoring keep their original RNG.
const flyOff=Array.from({length:10},(_,i)=>{
  let mesh=insect(i,swarm);mesh.visible=false;return {mesh,i,when:-100}
});
// A low shot can send a long abdomen through the crown of a dry rail
// even after the thorax has fallen off the outside edge. On a draining
// reach give the final stroke a cross-current impulse. Solve time of
// flight from the original knockback, then let the tail trail the flow.
const rollOut=(()=>{
 const q=new T.Quaternion(),angle=new T.Euler(0,0,0,'YXZ');
 function cast(a){
    const p=a.at,v=a.velocity;
    a.shunt=0;
    if(cam.position.z-p.z<5.12)return;
    const reach=cam.position.z-p.z+1.9*a.mesh.scale.x;
    if(reach<7.2)return;
    const side=p.x-path(-p.z),dy=max(.04,p.y-.29*a.mesh.scale.x);
    const first=(v.y+sqrt(v.y*v.y+19.62*dy))/9.81;
    a.pitchTime=max(.181,.843*first);
    a.outside=abs(side)>.213?Math.sign(side):Math.sign(v.x)||a.sign;
    a.bank=2.285+.245*a.mesh.scale.x+.112*sin(a.seed*5.36);
    a.shunt=smooth((reach-7.2)/2.06);
 }
 function follow(a,k,age,p,roll){
    if(!a.shunt)return 0;
    const z=-p.z;
    const low=smooth((-level-.003)/.101);
    const drain=low+(1.-low)*smooth((1.4-p.y)/2.37)*.18;
    const heel=smooth(age/a.pitchTime)*a.shunt*drain;
    if(heel<=0)return 0;
    const yaw=Math.atan((path(z-.64)-path(z+1.74))/2.38);
    const lean=.149+.077*sin(2.41*a.seed+age*3.94);
    p.x=lerp(p.x,path(z)+a.outside*a.bank,heel);
    q.setFromEuler(angle.set(lean,yaw,roll));
    k.quaternion.slerp(q,heel);
    return heel
 }
 return {cast,follow}
})();
function retireFly(b,mode){
 const from=b.mesh;b.live=from.visible=false;
 let a=flyOff.find(x=>!x.mesh.visible&&x.i%2===b.id%2);if(!a)return;
 const k=a.mesh,dist=from.position.distanceTo(cam.position);
 hunt.reset(k,from.userData.form);shellWear.inherit(from,k);k.userData.silk.uniforms.tear.value.copy(from.userData.silk.uniforms.tear.value);a.open=from.userData.gape||0;
 k.visible=true;k.scale.copy(from.scale);k.position.copy(from.position);k.rotation.copy(from.rotation);
 const dx=from.position.x-path(-from.position.z);
 const side=dist<3.1?b.s:(dx<0?-1:1),near=1.-smooth((dist-1.38)/6.2);
 const tumble=(.5+.5*sin(b.seed*27.+5.1));
 a.when=t;a.mode=mode;a.seed=b.seed;a.sign=side;a.near=near;
 a.at=from.position.clone();a.spin=from.rotation.clone();
 a.contact=false;a.impactTime=-1;
 if(mode===3){
   // A direct strike is distinct from a fly-by. Brake against the moving
   // bow, close the blades in front of the observer and tear away to the
   // side. Carry the original off-axis contact through the entire movement.
   a.line=from.position.clone().sub(cam.position);
   a.right=V(1,0,0).applyQuaternion(cam.quaternion);
   a.fwd=V(0,0,-1).applyQuaternion(cam.quaternion);
   a.sideOffset=a.line.dot(a.right);
   a.forward=a.line.dot(a.fwd);
   a.scale=k.scale.x;
   a.peak=Math.max(.986*a.scale+.974,a.forward*.923);
   a.heavy=b.ram;
   a.sign=Math.abs(a.sideOffset)>.087?Math.sign(a.sideOffset):b.s
 }
 if(mode===0){
   // The hit kicks a nearby animal clear of the gunwale. Distant strikes
   // retain the animal's sideways momentum until it breaks the surface.
   a.velocity=V((side*(.627+tumble*1.046+near*2.763)-dx*.171-b.flinch*.667),-1.086-tumble*.521-.84*near,-1.462-tumble*1.66-near*2.319);
   // Carry a close casualty ahead of the bow until it clears the
   // brightwork. Otherwise the launch overtakes its abdomen as it falls.
   const deck=smooth((8.76-dist)/3.5);
   a.velocity.z=lerp(a.velocity.z,-8.64,deck);
   a.velocity.x+=deck*(path(d+6.8)-path(d));
   a.impulse=1.478+1.117*tumble;
   if(b.wreck===3){
      a.velocity.set(side*(.741+tumble*1.63),-1.873-tumble*.8,-.696);
      a.velocity.z=lerp(a.velocity.z,-8.46,deck);
      a.velocity.x+=deck*(path(d+6.8)-path(d));
      a.impulse=.73+.673*tumble;
      a.sign=b.dropSide;
   }
   rollOut.cast(a)
 }else{
   a.impulse=1.31+1.19*tumble;
   a.velocity=mode===1?V(side*6.32,5.94,5.66):V(side*(2.37+near*3.8),3.08+tumble*3.1,1.91+tumble*3.84)
 }
 if(mode===4){
    const yaw=(path(d+2)-path(d-2))*.25;
    a.sign=b.s;a.impulse=1.76+.437*tumble;
    // The animal still travels with the launch for a moment. Only after
    // the tips release does it fall behind and strike the water off the beam.
    a.velocity=V(yaw*5.36+b.s*(3.17+.513*tumble),.59+.47*tumble,-5.46);
    a.clingZ=from.rotation.z
 }
 fly(k,t,b.seed);hunt.pose(k,t,b.seed,a.open)
}
function advanceFlyOff(){
 for(let a of flyOff){
   let k=a.mesh;if(!k.visible)continue;
   let age=t-a.when,s=a.sign,p=k.position;
   if(age<0||age>1.76){k.visible=false;continue}
   p.copy(a.at).addScaledVector(a.velocity,age);
   let spin=a.spin,angle=a.impulse*age;
   if(a.mode===0&&p.z<cam.position.z+.7)riverPassage.pilot(p,s,k.scale.x,false);
   if(a.mode===3){
      const stop=smooth(age/.131),deflect=smooth((age-.141)/.379);
      const eject=smooth((age-.245)/.387);
      const drift=age*age*(1.-smooth((age-.423)/.259));
      const pinned=stop*(1.-deflect);
      const sway=s*(deflect*(.813+.204*a.scale)+eject*(2.33+.177*a.scale));
      p.copy(cam.position).add(a.line);
      p.addScaledVector(a.fwd,(a.peak-a.forward)*stop+.31*deflect-3.1*eject);
      p.addScaledVector(a.right,sway-a.sideOffset*pinned*.572);
      p.y+=(.061+.105*a.scale)*stop+deflect*.71+eject*1.917-.73*drift;
      k.rotation.set(spin.x+.041*stop-.301*deflect-.51*eject,
          spin.y+.058*s*stop+.55*s*deflect,spin.z-.13*s*stop-.67*s*deflect);
      fly(k,t,a.seed);
      const bite=.084+a.open*(1.-smooth((age-.046)/.098))+.198*smooth((age-.151)/.213);
      hunt.pose(k,t,a.seed,bite,0,0,.19*pinned);
      for(const w of k.userData.wings){
         w.rotation.y=lerp(w.rotation.y,w.userData.s*1.145,.967*(1.-deflect))
      }
      k.userData.silk.uniforms.stroke.value.w*=.194+.806*deflect;
      const lean=sin(stop*Math.PI)*.139+.183*pinned;
      for(const h of k.userData.hinges){
         if(h.j>1)continue;
         h.upper.rotation.x-=lean*1.26;h.shin.rotation.x+=lean;h.foot.rotation.z-=h.s*.67*lean
      }
      k.userData.neck.rotation.y-=s*.12*pinned;
      k.userData.neck.rotation.x-=.149*pinned;
      if(eject>.168){
         riverPassage.pilot(p,s,k.scale.x,false);
         // The leading edge rises into the slipstream before crossing the gun.
         const lift=smooth((eject-.168)/.229);
         p.y=lerp(p.y,max(p.y,level+2.614+.417*a.scale),lift);
         k.userData.tail.rotation.x+=.543*lift
      }
      if(age>.691)k.visible=false;
      continue
   }
   if(a.mode===4){
      const s=a.sign,q=smooth(age/.224),c=smooth((age-.097)/.347);
      p.y-=4.905*age*age;
      p.x-=s*.171*smooth(age/.103);p.z+=.947*age*age;
      riverPassage.pilot(p,s,k.scale.x,false);
      k.rotation.set(spin.x+.255*q+.926*c,spin.y-.29*s*c,a.clingZ-s*(.43*q+1.68*c));
      fly(k,t,a.seed);
      const u=k.userData;
      u.silk.uniforms.stroke.value.w*=1.-.731*c;
      for(const leg of u.hinges){
         const grab=1.-smooth((age-.022*leg.j)/.16);
         leg.upper.rotation.z+=s*.661*grab;
         leg.shin.rotation.x-=.46*q+.282*grab;
         leg.foot.rotation.z+=leg.s*(.313*q+.497*grab)
      }
      hunt.pose(k,t,a.seed,.61-.393*c,0,0,0);
      const skin=splashHeight(p);
      if(!a.contact&&p.y<skin+.17){
        a.contact=true;a.impactTime=t;
        const spot=p.clone();spot.y=skin;
        impactEvent({kind:'water',p:spot,velocity:a.velocity,bulk:.846,width:.89,height:1.61},t,1.387);
        if(ac)trigger('splashB',.734,s*.846,.67,0,9250,1.16,.659)
      }
      if(p.y<skin-1.18)k.visible=false;
      continue
   }
   if(a.mode===0){
      // At point blank the wing root first yields, then the body follows.
      // Spread the transverse acceleration over 75 ms, while the body
      // falls back into view. A hit below a wing can pitch the head down.
      const t0=.068,lag=a.near*.83*age*Math.exp(-age/t0)*(1.-smooth((age-.18)/.165));
      p.x-=a.velocity.x*lag;
      p.y-=4.905*age*age;
      angle-=a.impulse*lag;
      const roll=s*(angle*2.336+.484*sin(5.84*(age-lag)));
      k.rotation.set(spin.x+.72*angle+.182*smooth(age/.183),spin.y+s*.514*angle,spin.z+roll);
      const bank=rollOut.follow(a,k,age,p,spin.z+roll);
      // The two pairs of wings fold on slightly different beats. Legs curl
      // as the load lifts off. The abdomen still has its own angular momentum.
      fly(k,a.when+.039*(1.-Math.exp(-age*25.64)),a.seed);
      const arrest=1.-smooth(age/.131);
      k.userData.silk.uniforms.specimen.value.x*=arrest;
      k.userData.silk.uniforms.stroke.value.w*=.065+.935*arrest;
      for(let wing of k.userData.wings){
        let u=smooth((age-(wing.userData.back?.021:0)-(wing.userData.s===s?.033:0))/.205);
        wing.rotation.y=lerp(wing.rotation.y,wing.userData.s*(1.22+.249*bank),u);
        wing.rotation.z=wing.userData.s*u*(-.231-.11*wing.userData.back)
      }
      for(let h of k.userData.hinges||[]){
        let u=smooth((age-.011*h.j)/.148);h.shin.rotation.x-=u*.779;
        h.foot.rotation.z+=u*h.s*.483;h.upper.rotation.z-=h.s*.32*u
      }
      const skin=splashHeight(p);
      if(!a.contact&&p.y<=skin+.055){
         a.contact=true;a.impactTime=t;
         let point0=p.clone();point0.y=skin;
         if(abs(point0.x-path(-point0.z))<5.32&&cam.position.z-point0.z>1.55){
            const h=k.scale.x*.746;impactEvent({kind:'water',p:point0,bulk:.81,velocity:a.velocity},t,k.scale.x*1.426);
            if(typeof footSound==='function')footSound(point0,h,true)
         }
      }
      if(p.y<skin-1.31)k.visible=false;
   }else{
      p.y+=7.04*age*age;
      if(a.mode===1)p.y+=.526*smooth(age/.246);
      riverPassage.pilot(p,s,k.scale.x,false);
      const bank=smooth(age/.343);
      k.rotation.set(spin.x-.88*bank,spin.y+.61*s*bank,spin.z-.85*s*bank+.084*sin(13.*age));
      fly(k,t,a.seed);
   }
   hunt.pose(k,t,a.seed,Math.max(0,a.open*(1.-smooth(age/.282))));
   if(a.mode===1)k.userData.tail.rotation.x+=.773*smooth(age/.261);
   if(p.z>cam.position.z+1.81)k.visible=false
 }
}
