// Water is carried out on the lower cutting edges and behind the leg plates.
// Track attachment points, not the camera. Detached beads inherit some of
// their launch velocity, then accelerate downwards until crossing the river.
const runoff=(()=>{
 const R=localRandom(1142007),sample=[],v=V(),capacity=650,drop=[];
 for(let {g,s} of claws){
   for(let i=0;i<18;i++){
     const x=R()*1.92-.96,b=sqrt(max(0,1.-x*x));
     const h=.939-.728*b-.111*x-.093*b*x+.056*sin(x*4.81);
     sample.push({g,p:V(s*(1.61+x*1.057),h,1.794+.156*b),prev:V(),salt:R()})
   }
   for(let i=0;i<10;i++){
     const f=(i+.3)/10;
     sample.push({g,p:V(s*(1.084-1.18*f),.327+.365*pow(f,3),1.94),prev:V(),salt:R()})
   }
 }
 for(let a of legs)if(a.bones)for(let m=0;m<2;m++){
    sample.push({g:a.bones[m+1].bone,p:step(a.rest[m+1],a.rest[m+2],.47),prev:V(),salt:R()})
 }
 const geom=new T.InstancedBufferGeometry();
 geom.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,-1,1,0,1,1,0],3));
 geom.setIndex([0,1,2,1,3,2]);
 for(let key of ['foot','vector'])geom.setAttribute(key,new T.InstancedBufferAttribute(new Float32Array(capacity*4),4).setUsage(T.DynamicDrawUsage));
 const shine=new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
   vertexShader:`
     attribute vec4 foot,vector; varying vec2 st;varying float exposure;
     void main(){
       vec3 q=foot.xyz;vec3 v=vector.xyz;
       vec4 p=viewMatrix*vec4(q,1.);
       vec2 t=(viewMatrix*vec4(v,0.)).xy;
       vec2 dir=normalize(t+vec2(0.,-.001));
       float w=foot.w;
       p.xy+=vec2(-dir.y,dir.x)*position.x*w+dir*(length(t)*.019+1.85*w)*(position.y-.5);
       gl_Position=projectionMatrix*p;
       st=position.xy;exposure=vector.w;
     }
   `,
   fragmentShader:`
     varying vec2 st;varying float exposure;
     void main(){
       float d=st.x*st.x+pow(abs(st.y*2.-1.),2.8);
       float rim=smoothstep(.27,.88,d),edge=1.-smoothstep(.46,1.,d);
       float a=(.63-.24*rim)*edge*exposure;
       gl_FragColor=vec4(vec3(.57,.722,.725)*(.84+rim*.78+1.44*max(.0,st.x)),a);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }
   `
 });
 const o=mk(geom,shine,scene,false,false);o.frustumCulled=false;o.renderOrder=4;o.visible=false;
 let rng,sinceReset=0;
 function clear(){
  rng=localRandom(85396);sinceReset=0;o.visible=false;drop.length=0;
  for(let a of sample){a.last=-99;a.spilt=false;a.soaked=-8}
 }
 function draw(dt,age){
   let sec=max(.001,dt);sinceReset+=sec;
   for(const a of sample){
     v.copy(a.p).applyMatrix4(a.g.matrixWorld);
     if(v.y<level+.085){a.soaked=age;a.spilt=true}
     if(a.spilt&&age-a.soaked>2.6)a.spilt=false;
     let rate=a.spilt?(.79+a.salt*.41)*Math.exp(-1.36*(age-a.soaked)):.0;
     const above=v.y-level;
     if(sinceReset>sec&&above>.052&&age-a.last>.03&&rate>.076&&age<13&&drop.length<capacity-3){
       const count=Math.floor((44*rate+4)*sec+rng());
       const vel=v.clone().sub(a.prev).divideScalar(sec).clampLength(.0,8.);
       for(let i=0;i<count;i++){
         const velocity=vel.clone().multiplyScalar(.42+.55*rng());
         velocity.y=min(.18,.164*velocity.y)-.38-rng()*.75;
         velocity.x+=(rng()-.5)*.46;
         drop.push({p:stepAround(a.prev,v,.21+.79*rng()),v:velocity,width:.006+.009*rate+.009*rng(),glint:.235+rng()*.576})
       }
       if(count)a.last=age
     }
     a.prev.copy(v)
   }
   const A=geom.attributes;
   let count=0;
   for(let i=0;i<drop.length;i++){
     const bead=drop[i],p=bead.p,u=bead.v;
     p.addScaledVector(u,sec);p.y-=4.905*sec*sec;u.y-=9.81*sec;
     if(p.y<=level-.012)continue;
     A.foot.setXYZW(count,p.x,p.y,p.z,bead.width);
     A.vector.setXYZW(count,u.x,u.y,u.z,bead.glint*smooth((p.y-level)/.103));
     drop[count++]=bead
   }
   drop.length=geom.instanceCount=count;o.visible=count>0;
   A.foot.needsUpdate=A.vector.needsUpdate=true;
 }
 function stepAround(a,b,f){return a.clone().lerp(b,f).add(V((rng()-.5)*.061,-.017,(rng()-.5)*.065))}
 clear();
 return {clear,draw}
})();
