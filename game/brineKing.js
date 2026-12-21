// The gatekeeper is built in layers. Its elbows, independently hinged
// pincers, swimmerets and two hinged breastplates share a body roll.
function tideCrown(parent,sea){
 const root=group(parent),b=new Bucket(),r=localRandom(97736);
 root.visible=false;
 const {dermis,pearl,enamel,tar,glow,joint}=sea;
 const jade=0x305351,tan=0xb78462,brass=0xc7a06a,bone=0xead4a6,
       silt=0x432d31,clay=0x8a3323,ruby=0xb64f32,coal=0x1e1720,patina=0x577471;
 const limbs=[],fans=[],plates=[],lights=[];
 const tipWorld=V(),inPalm=V();
 const localEye=new T.Matrix4(),rollIn=new T.Quaternion(),straight=new T.Quaternion();
 const head=group(root);head.position.set(0,.072,.682);
 function spurs(b,a,p,amplitude,side,n=5){
   for(let i=0;i<n;i++){
     const f=(i+.33)/n,u=step(a,p,f);
     b.tube(pearl,u,add(u,side*amplitude*(1-.4*f),amplitude*(.73+r()*.61),.174),amplitude*(.39-.17*f),.002,i%3?brass:bone,7)
   }
 }
 // The dorsal carapace is made of seven nested vaulted segments. Each
 // carries a hard pale chevron, a thin dark gasket and its own barnacles.
 for(let j=0;j<7;j++){
    const p=V(0,1.02+.077*j-.044*j*j,-.466-.571*j),rad=1.93-j*j*.022,h=1.16-j*.064;
    const col=[0x47605a,0x5d6c5b,0x385755,0x34605e][j%4];
    b.ell(dermis,p,[rad,h,1.286],col,36,19,new T.Euler(-.207,0,0),.36);
    const path=[],size=[],colors=[];
    for(let i=0;i<=30;i++){
      const a=(i/30-.5)*3.16;
      const q=add(p,rad*.933*sin(a),h*.93*cos(a),.464+.081*cos(a*8));
      path.push(q);size.push(.02+.061*cos(a));colors.push(i%7===0?bone:0xa9996f);
      if(i%3===1)b.tube(pearl,add(q,0,-.031,-.025),add(q,.183*sin(a),.139+.19*cos(a),-.248),.093,.005,brass,8)
    }
    joint(b,pearl,path,size,colors,7);
    for(let k=0;k<40;k++){
      const a=(r()-.5)*2.91,w=.098*r()**3+.028;
      const q=add(p,rad*.97*sin(a),h*.994*cos(a),.185-.35*r());
      b.ell(dermis,q,[w,w*.9,w*1.19],k%3?col:brass,6,4)
    }
    for(const s of signs){
       const g=group(root);
       g.position.copy(add(p,s*rad*.648,-.55,.16));
       const n=new Bucket(),end=V(s*(1.93-j*.096),-1.02,-.29-.12*j);
       joint(n,dermis,[V(),V(s*.62,-.083,-.14),V(s*1.337,-.22,-.17),end],[.336,.259,.202,.092],[silt,jade,patina,tan],9);
       const tip=add(end,s*(.21+.078*j),-.795-j*.1,.328);
       joint(n,enamel,[end,add(end,.131*s,-.24,.08),tip,add(tip,-.178*s,-.251,.156)],[.18,.16,.059,.012],[tan,clay,bone],8);
       n.tube(glow,add(end,0,0,.048),add(end,0,-.146,.129),.104,.084,0xff9857,9);
       n.build(g,false);fans.push({g,s,j,tip:add(tip,-.178*s,-.251,.156)})
    }
 }
 b.build(root,false);
 // Broad wave-cut armour. The chest remains shut until both claws fold.
 gateShell(b,sea);
 b.build(head,false);
 for(const s of signs)plates.push(breastplate(head,sea,s));
 // The claw joints are genuine pivots. They keep their lit target attached
 // while swimming, winding up an attack, breaking and folding away.
 for(const s of signs){
   const elbow=group(root);elbow.position.set(s*1.49,.153,.41);
   const fist=group(elbow);fist.position.set(s*1.172,-.102,1.016);
   const finger=group(fist);finger.position.set(.197*s,.113,.581);
   joint(b,dermis,[V(),V(s*.624,-.286,-.216),V(s*1.336,-.617,.132),V(s*1.622,-.322,.719),fist.position],[.44,.424,.311,.349,.326],[silt,patina,silt,clay,tan],14);
   b.ell(pearl,V(s*1.44,-.499,.49),[.462,.491,.587],clay,23,11);
   b.build(elbow,false);
   const hub=V(0,0,.184);
   b.ell(dermis,hub,[.864,.863,.831],ruby,29,19,null,.32);
   b.ell(enamel,V(.206*s,.124,.312),[.772,.731,.626],0x7e3c30,25,14);
   crownClaw(b,sea,s);
   const outer=[hub,V(s*.537,.124,.522),V(s*.83,.527,.493),V(s*.829,1.062,.56),V(s*.488,1.531,.722),V(s*.056,1.788,.924)];
   joint(b,enamel,outer,[.525,.502,[.477,.375],.352,.216,.009],[silt,clay,ruby,tan,bone,bone],15);
   spurs(b,outer[2],outer[3],.359,s,4);
   for(let i=0;i<9;i++){
      const a=i/8,bite=V(s*(.616-.154*a),.466+.847*a,.749);
      b.tube(pearl,bite,add(bite,-s*(.149+.139*(1-a)),.104,.036),.091-.033*a,.002,bone,8)
   }
   for(let k=0;k<21;k++){
      const a=r()*TAU,v=.593+r()*.135;
      b.ell(pearl,V(cos(a)*v,sin(a)*v,.571),[.047,.049,.052],k%3?tan:bone,6,4)
   }
   b.build(fist,false);
   const inner=[V(),V(-.162*s,.445,.133),V(-s*.19,.951,.247),V(-s*.06,1.321,.347),V(s*.164,1.477,.349)];
   joint(b,pearl,inner,[.211,.178,.129,.079,.006],[clay,ruby,tan,bone,bone],13);
   b.build(finger,false);
   lights.push(sea.lamp(fist,V(-s*.089,-.014,.949),1.127));
   limbs.push({elbow,fist,finger,s})
 }
 lights.push(sea.lamp(head,V(0,-.336,1.674),1.212));
 return {root,lights,span:8.65,pose(u,drive,loss,dead,flash,fold=[0,0,0],strike=null){
   const open=loss[0]&&loss[1],beat=sin(u*2.113);
   for(const [j,{elbow,fist,finger,s}] of limbs.entries()){
      const back=fold[j]||0;
      elbow.rotation.set(.08*sin(3.2*u+s)-.59*drive-.168*back,
            s*(.14*beat-.11*drive+.652*back),s*(.186*sin(2.31*u+s)-.043+.337*drive-.147*back+.206*dead));
      fist.rotation.set(.113*cos(3.114*u+s)-.069*flash[j]-.12*drive,s*(-.206+.116*cos(2*u+s)),s*(-.168*beat+.214*back));
      finger.rotation.z=s*(.21+.294*sin(u*3.665+s)-.674*drive);
      fist.scale.setScalar(1-.311*back);
      fist.rotation.x+=back*.741;
      elbow.position.y=.247+.244*back+.345*dead;
      if(strike&&back<.98){
        const {side,wind,thrust,name}=strike,k=(1-back);
        const heavy=name==='pin'||name==='claw'&&s===side;
        const rise=heavy?k*wind:0,slam=heavy?k*thrust:0;
        const reach=k*(1-.556*wind-.367*thrust);
        elbow.rotation.y+=reach*(.24*strike.jink+.113*s*strike.lead);
        elbow.rotation.z+=reach*(.137*strike.cant-.081*strike.lead);
        fist.rotation.y+=reach*(.221*strike.lead+.107*strike.cant);
        elbow.rotation.x-=.51*rise-.44*slam;
        elbow.rotation.z+=s*(.62*rise-.476*slam);
        elbow.rotation.y+=s*(.37*rise-.731*slam);
        fist.rotation.x+=.21*rise-.26*slam;
        fist.rotation.z+=s*(.291*rise+.676*slam);
        finger.rotation.z+=s*(.417*rise-.495*slam);
        // Supinate the active wrist when the elbow crosses the bridge.
        // Limit the angle to the viewer with a continuous soft stop.
        // Rotate mesh, animated finger and lamp together so the target
        // actually stays on the front face instead of piercing the claw.
        fist.updateWorldMatrix(true,false);
        inPalm.copy(cam.position).applyMatrix4(localEye.copy(fist.matrixWorld).invert()).normalize();
        const yaw=Math.acos(Math.max(-1,Math.min(1,inPalm.z)));
        if(yaw>.346){
           const limit=.346+.184*(1-Math.exp(-((yaw-.346)/.184)));
           rollIn.setFromUnitVectors(Z,inPalm);
           rollIn.slerp(straight,1-(1-smooth(back))*(1-limit/yaw));
           fist.quaternion.multiply(rollIn)
        }
      }
   }
   head.rotation.x=.063*cos(u*2.447)-drive*.163+dead*.327;
   head.rotation.y=.069*sin(u*2.51)+.207*(strike?.lead||0);
   head.rotation.z=-.093*(strike?.jink||0);
   head.position.x=.177*(strike?.jink||0);
   const parting=smooth(min(fold[0]||0,fold[1]||0));
   for(const {node,s} of plates){
      const latch=.018*sin(u*3.41)+.059*drive;
      node.position.x=s*(1.252+.553*parting);
      node.position.y=-.327-.137*parting;
      node.position.z=1.114+parting*.191;
      node.rotation.set(latch,s*(-.892*parting-.043*drive),s*(.324*parting-.026*drive))
   }
   const core=lights[2].root;
   core.scale.setScalar(.041+1.171*parting);
   core.position.z=1.592+.266*parting;
   // Fold the small rear swimmers clear of the two top handrails.
   // The six long oars reach the water separately from the dorsal fans.
   root.updateWorldMatrix(true,false);
   for(const {g,s,j,tip} of fans){
      g.rotation.x=.261*sin(u*3.226-j*.607+s);g.rotation.z=s*(.521+.122*cos(u*2.745-j*.628)+.312*dead);
      if(strike?.r){
         g.updateMatrix();tipWorld.copy(tip).applyMatrix4(g.matrix).applyMatrix4(root.matrixWorld);
         const gap=abs(tipWorld.x-alignment.centre(strike.r.d,tipWorld.z));
         const lift=1-smooth((gap-3.382)/1.786);
         const bend=smooth((2.219-tipWorld.y)/2.78)*lift;
         g.rotation.z+=s*bend*.865
      }
   }
   lights[2].root.visible=open;
   root.updateMatrixWorld(true);
   for(let j=0;j<3;j++)lights[j].move(u,loss[j],drive,flash[j])
 }}
}
