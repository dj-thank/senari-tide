// Late afternoon squall over the third trestle. The same clock drives
// rainfall, the cloud bank, the river dimples and the two wet microphones.
// Time slows with the whistle and stops completely when the boat is paused.
const squall=(()=>{
 const gentle=window.tidePort.motion;
 let curtain=null,wetness=0,nextRumble=0,on=false;
 const front=[7.52,20.02,33.18,50.31,66.52,84.186,109.717,137.108];
 const weatherSky=sky.material.uniforms.rainCloud,river=wet.uniforms.rainfall;
 function prepare(){
   if(curtain)return;
   const a=[],b=[],R=localRandom(782435);
   for(let i=0;i<4084;i++){
      // A distributed curtain of short, thin streaks at real depths.
      const x=R()*31.2,y=R()*12.49,z=R()*30.61;
      const v=R(),len=.071+.198*R(),ink=.358+.642*R();
      for(const end of [0,1]){a.push(x,y,z);b.push(v,len,end,ink)}
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(a,3));
   g.setAttribute('fall',new T.Float32BufferAttribute(b,4));
   const mat=new T.ShaderMaterial({
     uniforms:{clock:breeze,tide:tideHeight,weight:river,shear:{value:0}},
     transparent:true,depthWrite:false,blending:T.AdditiveBlending,
     vertexShader:`
       varying float droplet;
       uniform float clock,tide,weight,shear;
       attribute vec4 fall;
       void main(){
         float v=8.2+fall.x*6.62;
         float z=mod(position.z+cameraPosition.z+clock*.72,30.61);
         float h=mod(position.y-clock*v,12.49);
         float x=mod(position.x-cameraPosition.x+clock*1.927+15.6,31.2)-15.6;
         float f=fall.z*fall.y;
         vec3 p=vec3(x+cameraPosition.x-(h+f)*shear,h+f+tide,cameraPosition.z-z+.526+.118*f);
         vec4 eye=viewMatrix*vec4(p,1.);
         float d=-eye.z;
         droplet=(.071+.087*fall.y)*weight*fall.w*(.45+fall.z*1.18)
                *smoothstep(1.32,5.89,d)*(1.-smoothstep(13.4,29.,d))
                *smoothstep(.03,.32,h)*(1.-smoothstep(12.91,15.6,abs(x)));
         gl_Position=projectionMatrix*eye;
       }`,
     fragmentShader:`varying float droplet;
       void main(){ gl_FragColor=vec4(.672,.857,.974,droplet); }`
   });
   curtain=new T.LineSegments(g,mat);curtain.frustumCulled=false;
   curtain.visible=false;curtain.renderOrder=12;scene.add(curtain)
 }
 function reset(preview=false){
   on=preview||rapidsRun&&state!=='intro';
   if(on)prepare();
   if(curtain)curtain.visible=false;
   if(weatherSky)weatherSky.value.set(0,0);
   wetness=river.value=nextRumble=0
 }
 function move(time,dist){
   if(!on)return;
   const arriving=finishAt?smooth((time-finishAt-.163)/3.488):0;
   const cloud=(.371+.34*smooth(time/7.6)+.27*smooth((dist-179)/112))*(1.-arriving);
   const gorge=smooth((dist-110)/28)*(1.-smooth((dist-179)/47));
   const burst=.5+.31*sin(time*.542)+.179*cos(time*.932);
   const canopy=1-.516*gorge;
   wetness=river.value=cloud*canopy*(.571+.529*burst);
   let sheet=0;
   if(!finishAt&&state==='go'){
     for(const at of front){
        const phase=time-at;
        if(phase>0&&phase<1.114)sheet=max(sheet,smooth(phase/.26)*(1.-smooth((phase-.26)/.837)))
     }
     if(time>front[nextRumble]+.417){
        if(ac){
          const side=nextRumble%2?.41:-.62;
          trigger('banktail',.338,side,.54,0,719,2.973,.487,.137);
          trigger('rock',.272,-side*.317,.43,.112,623,1.647,.44,.216);
          trigger('wash',.164,-side,.691,.47,2845,2.391,.38,.32)
        }
        nextRumble++
     }
   }
   sheet*=gentle.matches?0:cloud;
   if(weatherSky)weatherSky.value.set(cloud,sheet);
   const drizzle=wetness>.009;
   curtain.visible=drizzle;
   if(drizzle){
     const n=ql<.69||gentle.matches?1610:compactGPU?2342:4084;
     curtain.geometry.setDrawRange(0,2*n);
     curtain.material.uniforms.shear.value=.118+.049*sin(time*.43)+.014*sin(time*1.93)
   }
   sun.color.setHex(0xffecd0).lerp(C(0xb6dcff),.879*cloud);
   hemi.color.setHex(0xcce8ed).lerp(C(0x93c7ec),.873*cloud);
   hemi.groundColor.setHex(0xb5b4a1).lerp(C(0x758f95),.91*cloud);
   fill.color.lerp(C(0x72acce),.77*cloud);
   sun.intensity*=1.-.394*cloud+.186*sheet;
   hemi.intensity*=1.-.142*cloud+.179*sheet;
   fill.intensity*=1.-.25*cloud+.315*sheet;
   guide.color.setHex(0xfff1d6).lerp(C(0xffdfb3),.387*cloud);
   guide.intensity=6.6-.66*cloud;
   birdMist.intensity=86-39*cloud;
   fog.color.lerp(C(0x577e8e),cloud*.892);
   fog.density+=.0064*cloud+.0026*wetness;
   motes.material.opacity=.64-.49*cloud;
   ren.toneMappingExposure+=.087*sheet+.074*arriving
 }
 function sound(now,time){
    if(!on&&!amb.rain)return;
    if(!amb.rain){
       amb.rain=tape('waterfall',0,1.31,.274);amb.roof=tape('beads',0,1.083,.638)
    }
    const v=on?wetness:0;
    followTape(amb.rain,now,v*.214,-.28+.13*cos(time*.533),1.43-.132*whistle.fraction,11470,.167);
    followTape(amb.roof,now,v*.246,.31+.27*sin(time*.79),1.136+.046*sin(time*.421)-.154*whistle.fraction,9330,.168)
 }
 return {move,reset,sound}
})();
