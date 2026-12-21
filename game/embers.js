// A single short exposure in world space. The look direction after a shot can
// change without dragging the old streak along with it. Render in the normal
// depth buffer so the bow rail, insects and shell can hide a passing glint.
const witness=(()=>{
 const maxN=167,inst=new T.InstancedBufferGeometry(),data=[],size={value:new T.Vector2(1024,640)};
 inst.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,-1,1,0,1,1,0],3));
 inst.setIndex([0,1,2,1,3,2]);
 for(let key of ['originT','vectorK','params']){
   let a=new T.InstancedBufferAttribute(new Float32Array(maxN*4),4).setUsage(T.DynamicDrawUsage);
   inst.setAttribute(key,a);data.push(a)
 }
 inst.instanceCount=maxN;
 const m=new T.ShaderMaterial({uniforms:{windowSize:size,now:breeze},transparent:true,
  side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,forceSinglePass:true,
  vertexShader:`
    attribute vec4 originT,vectorK,params;
    varying vec4 tint0;
    varying vec2 xy;
    varying float hot;
    uniform vec2 windowSize;
    uniform float now;
    vec3 trace(vec3 start,vec3 velocity,float h,float wind){
       return start+velocity*h*max(.05,1.-wind*h)+vec3(.0,-4.905*h*h,.0);
    }
    void main(){
       float age=now-originT.w,u=age/max(.001,params.x);
       xy=position.xy;
       float k=vectorK.w;
       hot=1.-step(.5,k);
       if(u<0.||u>=1.||params.x==0.){
          gl_Position=vec4(3.,3.,1.,1.);return;
       }
       vec4 A,B;float radius;
       vec3 origin=originT.xyz,v=vectorK.xyz;
       float ex=windowSize.y/850.;
       if(k<.5){
          A=projectionMatrix*viewMatrix*vec4(origin,1.);
          B=projectionMatrix*viewMatrix*vec4(v,1.);
          float head=min(.994,.363+.169*params.w+.699*(1.-(1.-u)*(1.-u)));
          float tail=max(0.,head-(.257+.03*params.y)*pow(1.-u,.623));
          // Map the two exposure fractions back to points on the original ray.
          vec2 part=vec2(tail,head);
          vec2 t0=part*A.w/max(vec2(.007),mix(vec2(B.w),vec2(A.w),part));
          vec4 a=mix(A,B,t0.x);B=mix(A,B,t0.y);A=a;
          float light=(.672+.461*params.y)*(.478+.462*params.z)*(1.-smoothstep(.03,.83,u));
          radius=(2.33+1.743*params.y)*ex;
          tint0=vec4(2.285,1.084,.277,light);
       }else{
          float h0=max(0.,age-.019*(1.-u)-.006);
          vec3 a=trace(origin,v,h0,1.126),b=trace(origin,v,age,1.126);
          A=projectionMatrix*viewMatrix*vec4(a,1.);B=projectionMatrix*viewMatrix*vec4(b,1.);
          vec3 col=k>3.5?vec3(.96,.664,.286):k<1.5?vec3(2.63,1.59,.44):k<2.5?vec3(.244,1.814,1.736):vec3(1.414,.803,.317);
          float decay=(1.-smoothstep(.18,.917,u))*(.286+.84*params.w);
          tint0=vec4(col,decay*(.513+params.z*.354));
          radius=clamp((1.93+2.71*params.y)*ex/(.43+.124*B.w),.951,5.16);
       }
       if(min(A.w,B.w)<.053){gl_Position=vec4(3.,3.,1.,1.);return;}
       vec2 delta=(B.xy/B.w-A.xy/A.w)*windowSize;
       vec2 dir=normalize(delta+vec2(.000001,0.)),across=vec2(-dir.y,dir.x);
       float fy=position.y;
       float width=radius*mix(.321,1.,smoothstep(.0,.803,fy));
       gl_Position=mix(A,B,fy);
       gl_Position.xy+=2.*(across*width*position.x+dir*(fy-.5)*radius)/windowSize*gl_Position.w;
    }
  `,fragmentShader:`
    varying vec4 tint0;varying vec2 xy;varying float hot;
    void main(){
      float edge=xy.x*xy.x;
      float collimated=exp(-edge*37.);
      float glow=exp(-edge*3.98);
      float trail=smoothstep(.01,.73,xy.y)*(1.-smoothstep(.798,1.,xy.y));
      float energy=trail*(.726*collimated+.18*glow)*tint0.a;
      vec3 white=mix(tint0.rgb,vec3(2.49,2.077,1.382),hot*collimated*xy.y*.721);
      gl_FragColor=vec4(white,energy);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
 });
 const o=mk(inst,m,impactCloud,false,false);o.renderOrder=7;o.frustumCulled=false;
 o.onBeforeRender=()=>size.value.set(ren.domElement.width,ren.domElement.height);
 let next=0;
 function addBit(p,v,start,k,life,a,b,c){
    let n=next++%maxN;
    data[0].setXYZW(n,p.x,p.y,p.z,start);
    data[1].setXYZW(n,v.x,v.y,v.z,k);
    data[2].setXYZW(n,life,a,b,c);
    for(let layer of data)layer.needsUpdate=true
 }
 function shot(hit,time,shotIndex){
   const one=((shotIndex*43+18)%97)/97,from=carriage.shoot(time,shotIndex);
   const end=hit?hit.p:V(aim.x*2-1,1-aim.y*2,.999).unproject(cam);
   const dist=cam.position.distanceTo(end);
   if(dist<1.277)return;
   const clarity=shotIndex%3===0?.583:.157;
   addBit(from,end,time,0,min(.061,.036+dist*.00071),one,clarity,(shotIndex*73%163)/163);
   if(!hit)return;
   if(hit.kind==='insect'||hit.kind==='shell'){
     const normal=cam.position.clone().sub(end).normalize();
     let centre=end.clone().addScaledVector(normal,hit.kind==='shell'?.311:min(.416,.117+.017*dist));
     const spark=localRandom(9873133+shotIndex);
     const shellFlare=hit.blocked||hit.kind==='shell';
     for(let n=0;n<(shellFlare?9:3);n++){
       let a=TAU*spark(),v=V(2.58*cos(a),2.341*sin(a)+.949,2.618+.69*spark());
       v.multiplyScalar(.451+spark()*.997).applyQuaternion(cam.quaternion);
       addBit(centre,v,time+.004+.0025*spark(),shellFlare?3:4,.041+.086*spark(),spark(),spark(),spark())
     }
   }
 }
 function breakLight(p,hot){
    const toward=cam.position.clone().sub(p).normalize(),q=p.clone().addScaledVector(toward,hot?.243:.317);
    const energy=min(1.18,Math.max(.296,.148*cam.position.distanceTo(p)));
    // Three samples per fleck, matching the historic spawn and score stream.
    for(let j=0;j<19;j++){
       let a=rnd()*TAU,amp=between(1.179,6.452)*energy,hold=between(.063,.284);
       const v=V(amp*cos(a),amp*sin(a)+1.113,.823+.256*amp).applyQuaternion(cam.quaternion);
       addBit(q,v,t,hot?1:2,hold,.51+.46*sin(17.3*j),.57+.347*cos(4.11*j),.333+.542*(j%3===0))
    }
 }
 function clear(){
   for(let a of data){a.array.fill(0);a.needsUpdate=true}
   next=0
 }
 return {shot,breakLight,clear}
})();
