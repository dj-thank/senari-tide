// Flight mill. Strike the visible span of a moving wing. Reuse the angle,
// twist and local root of the central exposure in flightSilk. No extra
// screen-space targets and no hit on an unseen pending arrival.
function spanPoint(wing,u,v=.5,unhurt=false){
 const {s,back:h}=wing.userData;
 const mat=wing.children[0].material.uniforms,a=mat.stroke.value;
 const torn=unhurt?0:mat.tear.value[s<0?'x':'y'];
 const beat=a.x-h*a.y+s*.047*a.z;
 const theta=beat-.25*u*u-.038*u*sin(beat-1.);
 const flap=.076+(.53+.082*h)*sin(theta)*a.w*(1.-.588*torn)-torn*(.28+.44*u*u);
 const span=u*(h?1.353:1.508);
 const arc=sin(u*Math.PI),half=(h?.193:.139)*pow(max(0,arc),.48)*(h?1.26-.491*u:.69+.28*u)+.0013;
 const chord=(2.*v-1.)*half,twist=(.32+.432*u)*cos(theta-.32*u)+.112*(1.-2.*h)-.087*u;
 const sweep=(h?-.453:.229)*u+.056*arc+.083*u*cos(theta-.36)+.026*u*a.z;
 const camber=(1.-(v*2.-1.)**2)*(.022+.012*sin(theta))*arc;
 const lift=.061*arc+.032*u*sin(6.283*u+1.2)*cos(theta)+camber+chord*sin(twist);
 return V(s*(span*cos(flap)-lift*sin(flap)),span*sin(flap)+lift*cos(flap),sweep+chord*cos(twist)).applyMatrix4(wing.matrixWorld)
}
// Detached tips use the very same vein map and stroke as the injured side.
// Rotate about the tip's new centre of mass, not the old thorax attachment.
const vanes=Array.from({length:14},()=>{
   const mesh=mk(wingSection(spanMesh(-1,0),1),flightSilk(),scene,false,false);
   mesh.visible=false;mesh.renderOrder=1;
   return {mesh,p:V(),arm:V(),axis:V(),v:V(),rot:new T.Quaternion(),spin:new T.Quaternion(),when:-1}
});
function shedVanes(b,side,span){
 for(const root of b.mesh.userData.wings){
   if(root.userData.s!==side)continue;
   const f=vanes.find(a=>!a.mesh.visible);
   if(!f)break;
   const {back:h}=root.userData;
   root.updateWorldMatrix(true,false);
   const o=f.mesh,ink=o.material.uniforms,original=root.children[0];
   original.updateWorldMatrix(true,false);
   original.matrixWorld.decompose(o.position,f.rot,o.scale);
   o.quaternion.copy(f.rot);
   const u=.544+.5*max(.439,min(.86,.149+.639*span));
   f.p.copy(spanPoint(root,min(.955,u),.51,true));f.arm.copy(o.position).sub(f.p);
   f.when=t;f.side=side;f.span=span;f.back=h;
   const noise=sin(5.778*b.seed+3.783*h+span*18.65);
   f.v.set(side*(1.986+.698*noise+1.116*h),1.87+.646*noise-1.87*h,-1.71+.971*noise+.78*h);
   f.axis.set(.83+.44*noise,side*(.177-.457*h),side*(.626+.21*h)).normalize();
   f.speed=(h?-1:1)*(10.54+2.79*noise);
   ink.stroke.value.copy(original.material.uniforms.stroke.value);
   ink.specimen.value.copy(original.material.uniforms.specimen.value);
   ink.specimen.value.y=1;ink.tear.value.set(-1,-1,span,span);
   o.geometry=wingSection(original.geometry,1);o.visible=true
 }
}
function driftVanes(){
 for(const f of vanes){
    const o=f.mesh;if(!o.visible)continue;
    const age=t-f.when,travel=1.-Math.exp(-2.13*age);
    if(age<0||age>.973||f.p.z>cam.position.z+.86){o.visible=false;continue}
    const centre=o.position.copy(f.p).addScaledVector(f.v,travel*.585);
    centre.y+=.152*f.side*sin(age*11.9)*travel-4.287*age*age;
    if(centre.y<level-.079){o.visible=false;continue}
    const visible=(1.-smooth((age-.663)/.31))*smooth((centre.y-level+.08)/.195)*smooth((cam.position.z-centre.z-.423)/.844);
    if(visible<.002){o.visible=false;continue}
    f.spin.setFromAxisAngle(f.axis,age*f.speed*(1.-.3*age)+.187*sin(14.*age));
    o.quaternion.multiplyQuaternions(f.spin,f.rot);
    centre.add(f.arm.clone().applyQuaternion(f.spin));
    o.material.uniforms.tear.value.set(-visible,-visible,f.span,f.span)
 }
}
function frayWing(b,touch){
 const {side,span,back}=touch;
 const marks=b.mesh.userData.silk.uniforms.tear.value;
 const first=b.wreck===0;
 shedVanes(b,side,span);
 b.wreck|=side===-1?1:2;
 b.tornAt=t;b.dropSide=side;b.hit=t;
 if(side===-1)marks.set(.998,marks.y,span,marks.w);
 else marks.set(marks.x,.998,marks.z,span);
 recordEvent('wing',b.index,side,span);
 if(ac){
   const pan=sat(touch.x/viewportW)*2-1;
   trigger('flicker',.593,pan,.614,.012,7900,.541,.367,.016,false,true);
   trigger('hookClack',.307,pan,1.33,.013,11570,.219,.161,.029)
 }
 ringHit=.137;ricochet=0;
 if(!first){
   if(b.ram)cox.result(b.index,'repel');
   retireFly(b,0);points(b.ram?782:310,touch,'両翼を破壊',b.index);
   recordEvent('down',b.index,b.remaining,back);
   witness.breakLight(touch.p,true);pierced=.189
 }else{
   flatCredit(45,b.index);
   if(!b.ram)b.life=max(1,b.life-1);
   if(t<5.9||b.ram)fxTape.push({kind:2,x:touch.x,y:touch.y-19,life:.51,born:t,str:'翅を損傷'})
 }
}
function testSpan(x,y){
 let hit=null,nearest=Infinity;
 const y0=viewportH;
 for(const b of bugs){
   if(!b.live||b.plated||!b.exposed||b.dormant||b.clutch||b.range>15.16||b.remaining<.265||b.age<.07)continue;
   const c=point(b.mark);
   const r=projectedRadius(b.mark,1.89*b.scale);
   if(!c.ok||Math.abs(c.x-x)>r+13||Math.abs(c.y-y)>r+13)continue;
   for(const root of b.mesh.userData.wings){
      const {s,back}=root.userData;
      if(b.wreck&(s<0?1:2))continue;
      root.updateWorldMatrix(true,false);
      let from=spanPoint(root,.206),p=point(from);
      for(let j=1;j<=5;j++){
        let u=.206+j*.156,q=spanPoint(root,u),w=point(q);
        if(w.ok&&p.ok){
          let dx=w.x-p.x,dy=w.y-p.y,k=sat(((x-p.x)*dx+(y-p.y)*dy)/max(1.e-8,dx*dx+dy*dy));
          const span=u-.156*(1-k);
          const a=from.clone().lerp(q,k);
          let limit=max(6.7,.0091*y0,projectedRadius(a,(back?.148:.105)*b.scale*(.71+.311*sin(span*Math.PI))));
          const gap=Math.hypot(x-(p.x+dx*k),y-(p.y+dy*k));
          const dist=a.distanceTo(cam.position)+.3*gap/limit;
          if(gap<limit&&dist<nearest){
             hit={p:a,x,y,b,side:s,span,back,frayed:true};nearest=dist
          }
        }
        from=q;p=w
      }
   }
 }
 return hit
}
