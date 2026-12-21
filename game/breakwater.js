// Waterline contacts, jointed hind legs and windblown rain. All materials
// persist across runs. The two sets of moving foam use three draw calls.
function tideWash(parent){
 const bank=group(parent),R=localRandom(33001);
 const inst=(geo,skin,n)=>{
    const o=new T.InstancedMesh(geo,skin,n);
    o.frustumCulled=false;o.count=0;o.instanceMatrix.setUsage(T.DynamicDrawUsage);bank.add(o);return o
 };
 const surface=canvasMap(128,128,(g,w,h)=>{
    g.clearRect(0,0,w,h);
    for(let i=0;i<884;i++){
       const f=R(),a=R()*TAU,d=(.64+.317*f+.045*sin(a*13))*63;
       const x=64+cos(a)*d,y=64+sin(a)*d;
       g.fillStyle='rgba(255,255,255,'+(.044+.583*R()**2)+')';
       g.beginPath();g.arc(x,y,.3+3.29*R()*(1-f*.673),0,TAU);g.fill()
    }
 });
 const foam=inst(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:surface,color:0xb9deed,transparent:true,
    opacity:.792,side:T.DoubleSide,depthWrite:false}),60);
 const mistMap=canvasMap(96,96,(g,w,h)=>{
    const a=g.createRadialGradient(48,48,0,48,48,46);
    a.addColorStop(0,'#e2f8ffda');a.addColorStop(.23,'#e0f4ffd0');a.addColorStop(.6,'#b4e1f75b');
    a.addColorStop(1,'#b1d4ff00');g.fillStyle=a;g.fillRect(0,0,w,h)
 });
 const mist=inst(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:mistMap,transparent:true,opacity:.294,depthWrite:false}),159);
 const drops=inst(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:0xe2f5f9,transparent:true,opacity:.836,depthWrite:false}),480);
 const armour=inst(swimmingLeg(),new T.MeshPhongMaterial({shininess:56,specular:0x836e56,vertexColors:true,side:T.DoubleSide}),42);
 const joints=inst(new T.SphereGeometry(1,12,8),new T.MeshPhongMaterial({shininess:51,specular:0x998579}),28);
 const pools=[foam,mist,drops,armour,joints];
 const surf=new T.Quaternion().setFromAxisAngle(V(1,0,0),-Math.PI/2),ident=new T.Quaternion();
 const m=new T.Matrix4(),d=V(),centre=V(),vel=V(),axis=V(0,1,0),q=new T.Quaternion(),scale=V(),a=V(),b=V(),c=V(),heel=V(),p=V(),ink=C(0xffffff);
 // The first colour assignment changes the shader variant. Allocate
 // that attribute now, while the limbs are still hidden and count=0.
 for(const o of [armour,joints]){
    o.setColorAt(0,ink);o.instanceColor.setUsage(T.DynamicDrawUsage)
 }
 const grit=Array.from({length:480},(_,j)=>({f:R(),ang:R()*TAU,v:R(),wish:R(),s:R(),phase:R(),k:j*.274}));
 const tone=[0x789892,0x663f31,0xa34b31,0xa87950,0xffc887];
 function show(o,pt,r,sz,h,w,c){
    const j=o.count++;o.setMatrixAt(j,m.compose(pt,r,scale.set(sz,h,w)));
    if(c!==undefined)o.setColorAt(j,ink.setHex(c))
 }
 function rod(a,b,width,i){
    const len=d.subVectors(b,a).length();if(len<.001)return;
    q.setFromUnitVectors(axis,d.multiplyScalar(1/len));
    centre.lerpVectors(a,b,.5);show(armour,centre,q,width,len+.092,width,tone[i])
 }
 function reset(){bank.visible=false;for(const o of pools)o.count=0}
 function plume(x,z,water,t,sz,power,mood,j){
    if(power<.08)return;
    const width=sz*power;
    for(let n=0;n<3;n++){
       const f=(t*.991+n*.333+j*.319)%1;
       const u=(.697+f*1.313)*width;
       p.set(x,water+.041+f*.082,z+f*width*.86);
       show(foam,p,surf,u*1.619,.861*u+width,1)
    }
    const count=Math.min(grit.length,Math.ceil(mood*power));
    for(let k=0;k<count;k++){
       const r=grit[(k+57*j)%480],age=(t*(1.12+r.s*.652)+r.phase)%1;
       const radius=(.153+.747*r.v)*(.133+.901*age)*width;
       const v=sz*(.313+1.13*r.wish*r.wish)*Math.sqrt(power);
       p.set(x+cos(r.ang)*radius,water+age*(1-age)*v*3.935,z+sin(r.ang)*radius+age*1.273*sz);
       const size=(.0106+.027*r.f)*sz*(1-.478*age);
       if(k%4===1&&mist.count<159){
          const s=sz*(.183+.387*age)*(.63+.413*r.s)*power;
          show(mist,p,cam.quaternion,s*.874,s*1.46,1)
       }else if(drops.count<480){
          vel.set(cos(r.ang)*r.v*.414,(1-2*age)*v,.456+.5*sin(r.ang)*r.v).normalize();
          q.setFromUnitVectors(axis,vel);show(drops,p,q,size*.621,size*(1.638+.715*r.f),size*.718)
       }
    }
 }
 function move(model,kind,r,u,rise,dip,thrust,death,round){
    reset();
    const water=r.water??-14;
    if(water< -2.6||kind==='ray')return;
    const o=model.root,span=o.scale.x,v=o.position;
    const depart=1-smooth(death/.176);
    if(kind==='crown'&&depart>.017){
       // Opposed sets of three legs reach around the outside of the
       // elevated viaduct. Each foot plants, trails, lifts and recovers.
       for(let i=0;i<6;i++){
          const j=i>>1,s=i%2?1:-1;
          const stride=.5+.5*cos(u*5.372+j*1.958+s*1.57);
          const steps=(u*5.372+j*1.958+s*1.57),f=smooth((stride-.64)/.36);
          const lift=1-rise;
          a.set(1.389*s,.24-.162*j,-.514-j*1.133).applyMatrix4(o.matrixWorld);
          const line=alignment.centre(r.d,v.z-3.294*j);
          const h=max(3.572,(3.748+.416*cos(j*2.4))*span)+.108*j;
          const site=line+s*(h+.41*stride)+Math.max(-.28,Math.min(.28,(v.x-line)*.23));
          const contact=lerp(a.x+s*2.6*span,site,(1-smooth(rise*2.42))*depart);
          // A far-side foot must first cross the whole rail in the air.
          // Unsigned distance would let it plant on the wrong side.
          const purchase=smooth((s*(contact-line)-3.086)/.468);
          const crest=1-smooth((abs(contact-line)-2.949)/.46);
          const base=lerp(lerp(a.y,max(a.y,2.28),crest),water-.086+f*.921,lift*depart*purchase);
          heel.set(contact,base,v.z-j*2.078+.757*sin(steps)+.21-2.108*rise);
          b.lerpVectors(a,heel,.481);b.y+=(1.443+.264*stride)*span*depart;b.x+=s*span*1.663*depart;
          // With a tall phone camera the animal is narrower than the
          // viaduct. Keep the knee outboard before it starts to descend.
          const bend=smooth((.487-rise)/.347)*depart*smooth((s*(contact-line)+1.91)/4.74);
          const rail=alignment.centre(r.d,b.z);
          b.x+=s*max(0,3.119+span*.119-s*(b.x-rail))*bend;
          c.lerpVectors(b,heel,.716);c.x+=s*.341*span;c.z-=.451*span;
          const size=span*depart;
          rod(a,b,.298*size,0);rod(b,c,.265*size,2);rod(c,heel,.15*size,3);
          show(joints,b,ident,.237*size,.276*size,.235*size,tone[1]);
          show(joints,c,ident,.164*size,.201*size,.158*size,tone[4]);
          const amount=(1-f*.848)*lift*depart*(1-smooth((abs(base-water)-.277)/1.382));
          plume(heel.x,heel.z,water,u,.817+.266*(j===0)+.518*thrust,amount,38,i)
       }
       const impact=1-smooth(abs(rise-.749)/.297);
       if(impact>.02)for(const s of signs)plume(v.x+3.292*s,v.z,water,u,2.88,impact,111,s+8)
    }
    if(kind==='eel'){
       const d=min(abs(v.y-water),6),near=(1-smooth((d-1.42)/3.853))*smooth((abs(v.x)-1.917)/2.021);
       if(near>.008)plume(v.x,v.z,water,u,2.7+.859*thrust,near,162,4);
       if(model.spine){
          for(const i of [18,30,40]){
             p.copy(model.spine[i]).applyMatrix4(o.matrixWorld);
             const power=(1-smooth((abs(p.y-water)-.341)/1.606))*smooth((abs(p.x)-2.031)/1.141);
             if(power>.033)plume(p.x,p.z,water,u,1.918,power,83,i)
          }
       }
    }
    const impact=1-smooth(abs(death-.632)/.293);
    if(impact>.047)plume(v.x,v.z+3.39,water,u,3.14,impact,195,13);
    bank.visible=true;
    for(const o of pools){
       o.visible=o.count>0;
       if(!o.count)continue;
       o.instanceMatrix.needsUpdate=true;
       if(o.instanceColor)o.instanceColor.needsUpdate=true
    }
 }
 reset();return {reset,move}
}
