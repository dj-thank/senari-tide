// Rigid cuticle on a flexible chain. All six chains share a single draw.
let legDie;
function drawLegs(quick=false){
 const B=quick?new DistantSkin():new Bucket(),indices=[],weights=[],spec=[],r=localRandom(73403);
 const m=mat(0xf8fafc,null,{map:cuticle,bumpMap:cuticle,bumpScale:.0027,specular:0x242327,shininess:48});
 facet(m,'tibia');
 const parent=m.onBeforeCompile;
 m.onBeforeCompile=sh=>{
   parent(sh);
   sh.fragmentShader=sh.fragmentShader.replace('(.017+.148*sheen)','(.009+.089*sheen)').replace('#include <opaque_fragment>',`
     vec3 scuff=texture2D(map,vec2(vMapUv.x*.38,vMapUv.y*.261)+.153).rgb;
     float varnish=smoothstep(.15,.663,scuff.r);
     float granule=clamp(.8*texture2D(map,vMapUv*.582+.03*scuff.rb).g+.39*scuff.b,.1,.85);
     vec3 rim=textureCube(forest,reflectionDir,2.2).rgb*skyReturn;
     outgoingLight*=.615+.438*granule+.098*varnish;
     outgoingLight+=rim*(.011+.041*granule)*varnish;
     outgoingLight+=vec3(.011,.009,.006)*granule*max(.0,normal.y+.64);
     // Skylight on the outside of each shin. Leave shaded edges dark.
     float range=smoothstep(5.4,14.72,length(vViewPosition));
     vec3 wN=inverseTransformDirection(normal,viewMatrix);
     float light=smoothstep(-.46,.746,dot(wN,vec3(-.54,.77,-.312)));
     float catchment=(.37+.63*light)*(.13+.49*varnish+.463*granule)*range;
     outgoingLight+=catchment*(vec3(.082,.069,.035)*light+rim*(.163+.22*sheen));
     #include <opaque_fragment>
   `)
 };
 const q=B.get(m),lacquer=0x251b16,velvet=0x130f0f,rich=0x62351d,azure=0x283235,edge=0x98602e;
 function bind(k){while(indices.length/4<q.p.length/3){indices.push(k,0,0,0);weights.push(1,0,0,0)}}
 function tube(a,b,bow,sections,flat=.87,n=11){
   if(quick)n=Math.min(n,6);
   const forward=b.clone().sub(a).normalize(),u=V().crossVectors(forward,abs(forward.z)>.83?X:Z).normalize(),v=V().crossVectors(forward,u),first=q.p.length/3;
   const at=t=>step(a,b,t).addScaledVector(bow,4*t*(1-t));
   for(let j=0;j<sections.length;j++){
    let [t,rad,c]=sections[j],p=at(t);
    for(let k=0;k<=n;k++){
     let h=k*TAU/n,rr=rad*(1+.056*cos(3*h+1.4*t)+.031*sin(h*5-t)+.024*sin(49*t+4.6*h));
     let pt=p.clone().addScaledVector(u,rr*cos(h)).addScaledVector(v,flat*rr*sin(h));
     let col=tint(c,(.74+.281*cos(h*2+.6)+.217*r()+.107*sin(13.6*t+3.753*h)));
     if(k==3||k==4)col.lerp(C(azure),.21);
     B.vert(q,pt,col,k/n*.301,t*.573);let i=first+j*(n+1)+k;
     if(j*k)q.i.push(i-n-2,i-n-1,i,i-n-2,i,i-1)
    }
   }
   return at
 }
 for(let s of signs)for(let j=0;j<3;j++){
   let a=V(s*(.097+.016*j),-.108,.191-j*.152),
       c=add(a,.049*s,-.049,.035-.03*j),
       k=V(s*(.235+j*.103),-.26-.021*j,.341-.217*j),
       t=V(s*(.163+.127*j),-.389-j*.095,.573-j*.244),
       ankle=add(t,-s*.053,-.049+.011*j,.051-j*.006);
   let u=spec.length*3;spec.push({a,k,t,j,s});
   B.ell(m,a,[.054,.044,.052],0x543321,10,7);
   tube(a,c,V(),[[0,.039,velvet],[.52,.042,rich],[.78,.039,lacquer],[1,.024,velvet]]);
   tube(c,k,V(.017*s,.018,-.021),[[-.046,.019,velvet],[.034,.025,velvet],[.082,.029,0x89552b],[.16,.033,rich],[.38,.031,0x482f24],[.64,.026,0x422918],[.771,.025,0x2f1e17],[.852,.024,rich],[.91,.028,azure],[.974,.027,velvet],[1.03,.014,velvet]],.738,17);
   let d=step(c,k,.08),e=step(c,k,.8);
   B.branch(m,[add(d,0,.018,.014),add(step(d,e,.49),s*.009,.028,.01),add(e,.006*s,.015,.009)],.00293,.00068,0x985734,5);
   B.ell(m,k,[.0245,.025,.022],0x28221d,14,9);
   if(!quick)for(let side of signs){
     let cheek=add(k,s*side*.015,-.001,.003);
     B.ell(m,cheek,[.011,.026,.019],side===1?0x362921:0x211918,10,7,new T.Euler(.268,.164*s,.22*s));
     B.ell(m,add(cheek,s*side*.006,-.009,.005),[.007,.013,.011],0x151618,8,6)
   }
   if(!quick)for(let i=0;i<8;i++){
    let p=add(step(c,k,(.19+i*.087+r()*.033)),-.011*s,-.018,.007);
    B.tube(m,p,add(p,-.023*s,-.017,.031+.019*r()),.00262,.00012,lacquer,4)
   }
   bind(u);
   let low=tube(k,t,V(.012*s,-.004,.021),[[-.03,.012,velvet],[.027,.018,0x211e1b],[.064,.013,0x443932],[.086,.0128,0x927353],[.113,.014,velvet],[.252,.012,0x3d3125],[.46,.011,0x342822],[.64,.0103,0x453c35],[.78,.0093,azure],[.93,.0096,0x34281f],[.974,.011,0x765136],[1.012,.008,velvet]],.824,13);
   // The long spines face into the basket, beside the knee.
   const dir=V().subVectors(t,k).normalize();
   const inward=V(-s,-.08,.322).normalize();
   const axis=inward.addScaledVector(dir,-dir.dot(inward)).normalize();
   const back=V().crossVectors(axis,dir).normalize();
   if(!quick)for(let i=0;i<14;i++){
     const u=(i+r()*.464)/14,f=.086+.854*(u*1.23-.23*u*u),p=low(f);
     const len=(.018+.047*(1.-u))*(.84+.275*r());
     const shank=.0116-.0031*f;
     const spine=(origin,bend,along,across,size,radius,color)=>{
       const base=origin.clone().addScaledVector(bend,shank*.721);
       const from=base.clone().addScaledVector(bend,size*.47).addScaledVector(dir,size*along*.29).addScaledVector(back,size*across*.61);
       const end=base.clone().addScaledVector(bend,size*.86).addScaledVector(dir,size*along).addScaledVector(back,size*across);
       if(radius>.0021)B.ell(m,base,[.003,.0046,.0034],0x665544,5,4);
       B.tube(m,base,from,radius,radius*.54,color,4);
       B.tube(m,from,end,radius*.576,.00011,velvet,4)
     };
     spine(p,axis,.16+.25*r(),(r()-.49)*.391,len,.00237*(1.14-.32*u),0x281c13);
     if(i%3!==1)spine(low(f+.027),back,.463+r()*.291,.17,len*.619,.00172,0x1d1714);
     for(let n=0;n<2;n++){
       const o=low(f+r()*.037),stepBack=axis.clone().multiplyScalar(-1).addScaledVector(back,r()-.5);
       B.tube(m,o,o.clone().addScaledVector(stepBack,.017).addScaledVector(dir,.028*r()),.00106,.00013,0x4b3729,3)
     }
   }
   bind(u+1);
   let tip=add(ankle,-s*(.03+.009*j),.01,.015);
   let mid=add(step(t,ankle,.61),.005*s,-.009,.002);
   for(let [p,e] of [[t,mid],[mid,ankle],[ankle,tip]]){
     tube(p,e,V(0,-.002,.002),[[0,.008,velvet],[.23,.0092,0x69411e],[.44,.0079,0x382820],[.93,.006,azure],[1.032,.008,velvet]],.87,7)
   }
   for(let z of signs){
     B.branch(m,[tip,add(tip,-s*.012,.009,.010*z),add(tip,-s*.019,.021,.017*z),add(tip,-s*.017,.031,.016*z),add(tip,-s*.012,.037,.011*z)],.005,.00018,velvet,6)
   }
   bind(u+2)
 }
 let mesh=B.build(group(null),false)[0],geo=mesh.geometry;
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4));
 geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
 return {geo,m,spec}
}
function attachLegs(b){
 if(!legDie){
   legDie=drawLegs();
   flyRange.set(legDie.geo,drawLegs(true).geo)
 }
 let {geo,m,spec}=legDie,o=new T.SkinnedMesh(geo,m),bones=[];
 function bone(par,p){let bone=new T.Bone();bone.position.copy(p);par.add(bone);bones.push(bone);return bone}
 b.userData.hinges=spec.map(({a,k,t,s,j})=>{
  const upper=bone(o,a),shin=bone(upper,k.clone().sub(a)),foot=bone(shin,t.clone().sub(k));
  return {upper,shin,foot,s,j}
 });
 o.bind(new T.Skeleton(bones));o.frustumCulled=false;o.name='capture basket';b.add(o);
}
function flexLegs(b,t,seed,dist){
 const extend=smooth((9.35-dist)/6.6),grab=smooth((3.32-dist)/1.85),glide=1-extend;
 for(let {upper,shin,foot,s,j} of b.userData.hinges){
   const phase=4.13*t+seed*.437+1.56*j+.48*s;
   const release=smooth((6.58-dist-.65*j-.39*s)/2.06);
   const sweep=sin(5.22*t+seed+1.78*j+s*.84)*(.136+.124*grab);
   upper.rotation.set(.392*glide+.107*sin(phase)+.136*j*glide-.154*release+.42*sweep,-s*(.043+.108*grab+.065*cos(phase*.87)-.19*glide-.043*j),s*(-.382*glide+.101*extend+.112*cos(phase)+.052*j*grab+.23*sweep));
   shin.rotation.set(.632*glide-.286*extend+.148*sin(phase+.67)+.193*grab+.54*sweep,s*(.28*glide+.023-.127*grab+.063*sin(phase)),s*(.18*glide-.028*j+.112*cos(phase+.54)));
   foot.rotation.set(.19-.38*grab+.31*sin(phase+.48)+.86*sweep,-s*(.13+.116*cos(2*phase)+.297*grab*(j?1:-1)),s*(-.16-.24*grab+.16*cos(phase)))
 }
}
// The tarsi follow the actual fifteen rail sections. Solve the knee in body
// space. The last phalanx points round the tubing on the way back up.
function railStation(side,q){
 const j=max(0,min(14,Math.floor(q*15)));
 const at=i=>hullStrike.station(V(side*(.065+1.46*sin(i*1.51/15)),1.119-.154*i/15,-2.885+2.94*pow(i/15,1.615)));
 return at(j).lerp(at(j+1),sat(q*15-j))
}
function restFeet(b){
 const k=b.mesh;
 b.grip=0;
 if(!edition.legs||!b.hook)return;
 const w=smooth((1.456-b.remaining)/.317)*(1.-smooth((.576-b.remaining)/.283));
 if(w<=.001)return;b.grip=w;
 k.updateWorldMatrix(true,false);boat.updateWorldMatrix(true,false);
 const inv=new T.Matrix4().copy(k.matrixWorld).invert().multiply(boat.matrixWorld);
 for(let h of k.userData.hinges){
    if(h.j===2)continue;
    const rail=railStation(b.s,.302+h.s*b.s*.052-.051*h.j);
    gripAt(h,add(rail,-b.s*.008,.012,.008).applyMatrix4(inv),w);
 }
}
// A common two-link reach plus rotating tarsus. The toe is placed in
// body coordinates both on the gunwale and on the rear brass handrail.
function gripAt(h,target,w){
 const turn=(v,w)=>new T.Quaternion().setFromUnitVectors(v.clone().normalize(),w.clone().normalize());
 const {s,j,upper,shin,foot}=h;
 const toe=V(-s*(.083+.009*j),-.039+.011*j,.066-.006*j);
   const down=V(-s*.026,-.094,.031).normalize().multiplyScalar(toe.length());
   const length1=shin.position.length(),length2=foot.position.length();
   const root=upper.position;
   const prox=target.clone().sub(root),footLen=down.length(),reach=prox.length();
   const minFold=abs(length1-length2)+.001,maxReach=length1+length2-.0023;
   const straight=prox.distanceTo(down);
   // A close rail may be directly below the shoulder of a large hook.
   // Give the tarsus some lateral travel before the knee reaches its stop.
   // This changes the toe angle, never the length of the leg or its bones.
   if((straight<minFold+.017||straight>maxReach-.014)&&reach>.00001){
      const near=straight<minFold+.017;
      const bend=near?smooth((minFold+.017-straight)/.012):smooth((straight-maxReach+.014)/.011);
      const goal=lerp(straight,near?minFold+.005:maxReach-.003,bend);
      const ray=prox.clone().normalize(),limb=down.clone();
      limb.addScaledVector(ray,-limb.dot(ray));
      if(limb.lengthSq()<1.e-8)limb.crossVectors(ray,X).multiplyScalar(s);
      const h=max(-footLen,min(footLen,(footLen*footLen+reach*reach-goal*goal)/(2*reach)));
      down.copy(ray).multiplyScalar(h).addScaledVector(limb.normalize(),sqrt(max(0,footLen*footLen-h*h)))
   }
   const wish=prox.sub(down);
   const far=wish.length(),len=max(minFold,min(far,maxReach));
   const axis=wish.normalize();
   const arrow=V(s*.941,.212,.384-j*.51);
   arrow.addScaledVector(axis,-arrow.dot(axis)).normalize();
   const along=(length1*length1-length2*length2+len*len)/(2.*len);
   const radius=sqrt(max(0.,length1*length1-along*along));
   const bend=axis.clone().multiplyScalar(along).addScaledVector(arrow,radius);
   const second=axis.multiplyScalar(len).sub(bend);
   const rot1=turn(shin.position,bend);
   const rot2=turn(foot.position,second.applyQuaternion(rot1.clone().invert()));
   const rot3=turn(toe,down.applyQuaternion(rot1.clone().multiply(rot2).invert()));
   upper.quaternion.slerp(rot1,w);shin.quaternion.slerp(rot2,w);foot.quaternion.slerp(rot3,w);
   if(debug){h.contact=target;h.extent=Math.abs(far-len);h.toe=toe}
}
