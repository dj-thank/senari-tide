// The fourth service leaves in the blue hour. Warm fishing lamps provide
// bankside scale. The launch's search lamp slews a little behind the sight.
const watchLights=(()=>{
 const fleet=group(),lit=[],R=localRandom(834621);
 fleet.visible=false;
 const brass=0xad7e47,frame=0x493927;
 const amber=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false});
 const lampMap=canvasMap(96,256,(g,w,h)=>{
   const glow=g.createLinearGradient(0,0,0,h);
   glow.addColorStop(0,'rgba(255,191,122,.35)');glow.addColorStop(.38,'rgba(254,170,82,.13)');glow.addColorStop(1,'rgba(255,164,90,0)');
   g.fillStyle=glow;g.fillRect(0,0,w,h);
   g.globalCompositeOperation='destination-in';const fall=g.createLinearGradient(0,0,w,0);
   for(const [a,b] of [[0,0],[.23,.41],[.43,.93],[.57,.93],[.77,.41],[1,0]])fall.addColorStop(a,'rgba(255,255,255,'+b+')');
   g.fillStyle=fall;g.fillRect(0,0,w,h)
 });
 const cone=new T.MeshBasicMaterial({map:lampMap,side:T.DoubleSide,blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false});
 const moorings=[[8,-1],[19,1],[34,-1],[50,1],[68,-1],[80,-1],[99,1],[112,-1],[117,-1],[131,1],[154,1],[164,-1],[181,1],[202,-1],[216,-1],[228,1],[232,1],[252,-1],[270,-1],[281,1],[297,-1],[307,1],[319,-1],[328,-1],[332,-1],[350,1],[360,1],[373,-1]];
 function buoy(q,dir,i){
   const f=group(fleet),B=new Bucket();
   const x=4.32+1.04*R(),e=1.42+R()*2.33;
   const p=here(q,dir*x,-1.333),a=add(p,dir*.144,1.333+e,.175),g=add(a,-dir*.923,-.14,0);
   B.tube(wood,p,a,.127,.109,0xa78962,9,1.14,true);
   B.beam(flaked,a,g,.119,.094,0x966941);
   B.tube(flaked,add(a,0,-.506,0),step(a,g,.79),.03,.03,frame,6,2);
   for(const u of [0,.073,.227])B.tube(galv,add(a,0,-.27-u,0),add(a,0,-.313-u,0),.117,.118,brass,9);
   const s=add(g,0,-.304,0);
   B.tube(galv,g,add(s,0,.082,0),.023,.027,frame,6);
   B.tube(galv,add(s,0,.076,0),add(s,0,.191,0),.248,.069,brass,12,1,true);
   B.tube(amber,add(s,0,-.12,0),add(s,0,.076,0),.09,.117,tint(0xffbc6b,3.32),10,.61,true);
   B.tube(galv,add(s,0,-.15,0),add(s,0,-.114,0),.106,.125,brass,10,1,true);
   for(const k of signs)B.tube(galv,add(s,k*.094,-.129,.039),add(s,k*.14,.092,.039),.012,.012,frame,5);
   const u=add(s,0,-.09,0);
   B.quad(cone,add(u,-1.13,-e,0),add(u,1.13,-e,0),add(u,.14,0,0),add(u,-.14,0,0));
   B.build(f,false);
   const bloom=shine(f,add(s,0,-.031,.027),0xff993b,2.14,.55);
   const veil=shine(f,add(s,0,-.13,.016),0xff872d,5.38,.106);
   lit.push({f,q,i,bloom,veil})
 }
 for(let i=0;i<moorings.length;i++)buoy(...moorings[i],i);
 // Luminous insects in the low, warm air drift in patches. No screen-
 // locked glitter or painted-on rain. They are also in the river mirror.
 const pt=[],flick=[];
 for(let i=0;i<482;i++){
   const q=R()*80,dir=R()<.5?-1:1,x=dir*(1.79+R()*5.55),y=.42+R()*3.49;
   pt.push(x,y,-q);flick.push(R()*TAU,.61+R()*1.57)
 }
 const spots=new T.BufferGeometry();
 spots.setAttribute('position',new T.Float32BufferAttribute(pt,3));
 spots.setAttribute('seed0',new T.Float32BufferAttribute(flick,2));
 const flecks=new T.ShaderMaterial({
   uniforms:{phase:breeze,aspect0:sprayWindow,river:{value:0}},
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`
    uniform float phase,aspect0,river;attribute vec2 seed0;varying float heat;
    void main(){
      float p=seed0.x+phase*seed0.y;
      vec3 v=position;
      float a=mod(-v.z-river+4.,80.)-4.;
      float z=river+a;
      v.x+=4.5*sin(z*.047)-5.3*sin(z*.022)+8.*sin(z*.0145)+1.3*sin(z*.11);
      v.x+=.22*cos(seed0.x*11.+p);
      v.y+=.32*sin(p*.62+seed0.x*37.);
      v.z=-z-.32*cos(p*.53);
      vec4 eye=modelViewMatrix*vec4(v,1.);
      gl_Position=projectionMatrix*eye;
      float dist=max(1.,-eye.z);
      gl_PointSize=clamp(.126*aspect0/dist,1.,24.);
      heat=pow(.5+.5*cos(2.3*p),2.)*smoothstep(1.,5.,dist)*(1.-smoothstep(13.,41.,dist));
    }`,
   fragmentShader:`varying float heat;
    void main(){
      vec2 uv=2.*gl_PointCoord-1.;
      float u=dot(uv,uv);
      gl_FragColor=vec4(vec3(.87,1.,.31)*(exp(-u*6.)+.87*exp(-u*81.)),heat);
    }`
 });
 const flies=new T.Points(spots,flecks);flies.frustumCulled=false;fleet.add(flies);
 let on=false,lastFrame=-1,x=.5,y=.5;
 const color=emulsion.uniforms.lamplight.value;
 function start(preview=''){
   squall.reset(preview==='fang');
   const newRoute=preview==='night'||nightRun&&state!=='intro';lastFrame=-1;x=y=.5;
   on=fleet.visible=newRoute;
   sky.material.uniforms.blueHour.value=on?1:0;
   wet.uniforms.blueHour.value=on?1:0;
   motes.material.opacity=on?.088:.76;
   sun.color.setHex(on?0x95cdff:0xffecd0);
   hemi.color.setHex(on?0x80c6f3:0xcce8ed);
   hemi.groundColor.setHex(on?0x6b9190:0xb5b4a1);
   guide.color.setHex(on?0xffda97:0xfff1d6);guide.intensity=on?4.46:6.6;
   birdMist.color.setHex(on?0xffdbac:0xffe4c2);
   birdMist.intensity=on?29:86;birdMist.distance=on?11.21:16;
   color.set(.5,.5,0,0);for(const s of trailMist)s.visible=!on;
   ren.shadowMap.needsUpdate=true
 }
 function move(time,dist){
   color.w=whistle.fraction;
   if(!on){squall.move(time,dist);return}
   const step=lastFrame<0?1:min(.125,abs(time-lastFrame)/whistle.pace);lastFrame=time;
   const damp=1-Math.exp(-step*9.63);
   const end=finishAt?smooth((time-finishAt-1.13)/2.17):0;
   x=lerp(x,lerp(rangeOf(aim.x,.098,.902),.5,end),damp);
   y=lerp(y,lerp(rangeOf(aim.y,.119,.881),.39,end),damp);
   color.set(x,1-y,aspect,whistle.fraction);
   const glowTarget=V(x*2-1,1-2*y,.58).unproject(cam).sub(cam.position).normalize();
   birdMist.position.copy(cam.position).addScaledVector(glowTarget,6.27);birdMist.position.y=max(.94,birdMist.position.y);
   const reach=smooth((dist-106)/64)*(1-smooth((dist-183)/67));
   const line=counter*.25;
   sun.intensity=.773+.23*reach;hemi.intensity=.517+.093*line;fill.intensity=.245;
   fill.color.setHex(0x75b0d6);
   fog.color.setHex(0x28526a).lerp(C(0x336e75),.57*reach);
   fog.density=(ql<.68?.031:.0239)+.0027*reach;
   ren.toneMappingExposure=1.047;
   flecks.uniforms.river.value=dist;
   for(const item of lit){
     const q=item.q-dist;
     if(!(item.f.visible=q>-4&&q<57))continue;
     const strength=(.96+.048*sin(7.6*time+item.i)+.031*cos(31*time-item.q))*(1.-smooth((q-30)/24));
     item.bloom.material.opacity=.644*strength;
     item.veil.material.opacity=.146*strength
   }
 }
 return {start,move}
})();
