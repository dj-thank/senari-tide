// Eight walking legs. The planted toe is specified in the river's frame;
// only the recovery leg sweeps forward. Solve the four rigid links in the
// socket's own frame, then transform the pre-shaped chitin and the bristles.
const gait={time:-1,phase:0,previous:V(),speed:V()};
function clearPlant(){
 gait.time=-1;gait.phase=0;gait.speed.set(0,0,0);
 for(const a of soleWater)a.set(0,0,0,0);
 for(const a of legs)if(a.bones){
   a.g.rotation.set(0,0,0);a.stamp=-1;a.wet=0;a.contact=false;
   a.plant.set(0,0,0);a.swung=false;a.lastStep=-1;
 }
 lastSurface=-10;breakerId=0
}
function jointArc(o,out,a,b,pole){
 const dir=out.clone().sub(o),dist=max(.0001,dir.length());dir.divideScalar(dist);
 const u=(dist*dist+a*a-b*b)/(.00001+2*dist);
 pole.addScaledVector(dir,-pole.dot(dir)).normalize();
 return o.clone().addScaledVector(dir,u).addScaledVector(pole,sqrt(max(.0,a*a-u*u)))
}
function placePlate(a,h){
 const {bone,axis}=a.bones[h],u=a.links[h],v=a.links[h+1];
 bone.quaternion.setFromUnitVectors(axis,v.clone().sub(u).normalize());
 bone.position.copy(a.rest[h]).applyQuaternion(bone.quaternion).negate().add(u)
}
function reachBed(a,socket,goal,lift,fold){
 const j=a.j,s=a.s,m=a.links,l=a.bones;
 m[0].set(0,0,0);m[4].copy(goal).applyMatrix4(socket);
 const toe=V(s*(.21-.031*j+.09*lift),1.-.19*lift,-.38+.146*j-.36*lift).normalize();
 // Fold the dactyl almost flat against the bed before breaching.
 if(fold>.001)toe.lerp(V(s*.633,-.031,.56*(j-1.48)).normalize(),fold).normalize();
 m[3].copy(m[4]).addScaledVector(toe,l[3].len);
 // On the far end of a lunge the dactyl rotates towards the socket to
 // keep the leg in reach without stretching the exoskeleton.
 let L=l[0].len+l[1].len+l[2].len-.035;
 if(m[3].length()>L){
    const d=m[4].length(),dir=m[4].clone().normalize();
    const x=min(.997,(d*d+l[3].len*l[3].len-L*L)/(2*d*l[3].len));
    toe.addScaledVector(dir,-toe.dot(dir)).normalize().multiplyScalar(sqrt(max(.0,1.-x*x))).addScaledVector(dir,-x);
    m[3].copy(m[4]).addScaledVector(toe,l[3].len)
 }
 let low=l[1].len+l[2].len,hi=l[0].len;
 let d=m[3].length(),bend=min(low-.018,max(abs(l[1].len-l[2].len)+.056,low*(.903-.17*lift),d-hi+.036));
 bend=min(bend,d+hi-.04);
 const fan=1.48-j;
 m[1].copy(jointArc(m[0],m[3],hi,bend,V(.51*s,1.19,.316*fan)));
 m[2].copy(jointArc(m[1],m[3],l[1].len,l[2].len,V(s,.493,.247*fan)));
 // Rotate the whole pair of upper links about the base-to-wrist
 // axis: the elbow changes plane, while the toe stays in place.
 if(fold>.001){
   const axis=m[3].clone().normalize(),turn=fold*s*(j<2?1:-1)*1.53;
   m[1].applyAxisAngle(axis,turn);m[2].applyAxisAngle(axis,turn)
 }
 for(let i=0;i<4;i++)placePlate(a,i)
}
// Choose the next foothold once at lift-off. A continuous extrapolation of
// body velocity makes the toes whip backwards as a forward lunge brakes.
function chartLanding(a,t,age,look,slot,z){
 const u=t+look,A=age+look,swing=(A+1.97)%4.6;
 const shift=Math.exp(-Math.pow((swing-4.11)/.34,2));
 const route=min(308,d+look*6.1),head=route+lerp(31,10.04,smooth(A/5.7))+1.29*sin(A*1.51)-2.47*shift;
 const ahead=here(head,1.19*sin(u*.847)),x=path(route)+.34*sin(u*.62);
 const bearing=Math.atan2(x-ahead.x,head-route)+.083*sin(u*2.77);
 const cx=cos(bearing),sx=sin(bearing);
 a.landing.set(ahead.x+a.s*slot*cx+sx*z,0,ahead.z+cx*z-a.s*slot*sx);
 a.landing.y=riverBedAt(a.landing.x,a.landing.z)-.033
}
function weighIn(t,age,y,hit){
 if(finishAt)return;
 const r=gait,p=titan.position,init=r.time<0||t<r.time;
 const dt=init?0:max(.00001,t-r.time),up=smooth((age-.18)/2.32);
 if(!init){
    const inst=p.clone().sub(r.previous).multiplyScalar(1/dt);inst.y=0;
    r.speed.lerp(inst,1.-Math.exp(-dt*14))
 }
 r.previous.copy(p);r.time=t;
 const speed=min(8.6,r.speed.length()),pace=min(2.34,.786+speed*.227);
 r.phase+=dt*pace;
 const phase=r.phase*TAU,stretch=sin(phase*2.-.72);
 const meet=.033*stretch+.022*sin(phase+.21)+.031*sin(2.178*t)-.088*hit;
 // Weight transfer crests after the supporting group changes. The shell
 // starts under the water and the lower edge remains close to the surface.
 p.y=y-1.17-2.151*(1.-smooth(age/1.027))+2.29*up+.086*sin(3.653*t)*up+meet*up+.136*hit;
 titan.rotation.z=.051*sin(t*1.58)+.036*sin(phase-.24)+.068*(1.-up);
 titan.rotation.x+=.021*stretch+.074*hit;
 titan.updateMatrix();
 const basis=titan.matrix.clone().invert(),yaw=titan.rotation.y;
 const cy=cos(yaw),sy=sin(yaw);
 for(const a of legs){
  const {s,j,g}=a;
  g.rotation.set(0,0,0);
  const slot=3.54+j*.258+.124*sin(3*j+s),z=2.38-j*1.462+s*.091;
  const plane=V(p.x+s*slot*cy+sy*z,0,p.z+cy*z-s*slot*sy);
  const offset=(j&1)*.5+.5*(s>0?1:0)+.069*j+.024*s;
  const cycle=r.phase+offset,f=cycle-Math.floor(cycle),support=.555+.023*cos(j*3.14);
  const fixed=f<support;
  let lift=0,goal;
  if(fixed){
    if(init||!a.contact){
      if(init)a.plant.copy(plane);
      else a.plant.copy(a.landing);
      a.plant.y=riverBedAt(a.plant.x,a.plant.z)-.033;
      
    }
    goal=a.plant.clone()
  }else{
    if(a.contact||init){
      if(init){a.plant.copy(plane);a.plant.y=riverBedAt(plane.x,plane.z)-.033}
      a.takeoff.copy(a.plant);
      chartLanding(a,t,age,(1.-f+support*.41)/max(1.31,pace),slot,z)
    }
    const u=(f-support)/(1.-support);
    lift=pow(max(0,sin(u*Math.PI)),1.5);
    goal=step(a.takeoff,a.landing,smooth(u));
    const heave=(.83+.28*up+.21*(j===0)+.127*sin(2.11*j+s)+.097*hit)*lift;
    goal.y+=heave*smooth((age-.169)/.492);goal.x+=s*.22*cy*lift;goal.z+=.11*lift*(1.21-j);
  }
  a.stride=f;a.contact=fixed;a.height=goal.y;a.lift=lift;
  const socket=new T.Matrix4().makeTranslation(-g.position.x,-g.position.y,-g.position.z).multiply(basis);
  reachBed(a,socket,goal,lift,1.-smooth((age-.041*j-.017*(s<0))/.838))
 }
}
// Find the true intersection on a curved shin, including a foot that skims
// the surface on its return. Wave energy is independent for each contact.
function sampleShank(a,water){
 // Search upwards from the toe. The joint can break through the
 // surface while the socket is still submerged.
 let prev=a.links[4].clone().applyMatrix4(a.g.matrixWorld);
 if(prev.y>water)return false;
 for(let i=3;i>=0;i--){
   let p=a.links[i].clone().applyMatrix4(a.g.matrixWorld);
   if(p.y>water){
     const u=sat((water-prev.y)/max(.00001,p.y-prev.y));
     a.ankle.copy(prev).lerp(p,u);
     a.ankle.x+=a.s*.048*4*u*(1.-u);a.ankle.z+=.039*4*u*(1.-u);
     a.ankle.y=water;return true
   }
   prev=p
 }
 return false
}
function walkWater(time,age,dt,kick){
 for(let i=0;i<legs.length;i++){
   const a=legs[i],entry=soleWater[i],was=a.wet;
   const wet=sampleShank(a,level);
   const stepIn=a.stride>.792&&a.stride<.97&&a.height<level+.08;
   a.wet=wet?1:0;
   if(wet){
     let disturbance=(age>1.22&&time-a.lastStep>.29&&(!was||stepIn&&!a.swung));
     if(disturbance){
       a.lastStep=time;a.swung=true;
       kick(a.ankle,.72+.16*(a.j<2)+.13*Math.min(1,gait.speed.length()*.23),a.j===0||a.j===2)
     }
     if(a.contact)a.swung=false;
     const push=.30+.18*(1.-a.lift)+.49*Math.exp(-Math.max(0,time-a.lastStep)*6.72);
     entry.set(a.ankle.x,a.ankle.z,push,sat(time-a.lastStep))
   }else entry.z*=Math.exp(-dt*11.8)
 }
}
