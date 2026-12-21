// Surge is measured in route metres; helm is a smoothed curvature term.
// The wake continues outward during braking while spray dies first.
const hullMotion={value:new T.Vector4(0,0,0,0)};
const hullHistory={s:0,t:-1,u:0,a:0,speed:0,helm:0,wave:0,pace:0,pitch:0,heave:0,bank:0};
function updateLaunch(t,d){
 const h=hullHistory,dt=t-h.t;
 if(dt<=0&&abs(dt)<.00001)return;
 if(dt<0||dt>.31||abs(d-h.s)>15||t<.001){
   Object.assign(h,{u:0,a:0,speed:0,helm:0,wave:0,pace:0,pitch:0,heave:0,bank:0});
   h.s=d;h.t=t;hullMotion.value.set(0,0,0,0);return
 }
 const yaw=Math.atan2(path(d+10)-path(d),10);
 const corner=Math.atan2(path(d+14.2)-path(d+4.2),10)-yaw;
 const smoothAt=(v,n,k)=>lerp(v,n,1.-Math.exp(-k*dt));
 const actual=min(28,max(0,(d-h.s)/dt)),speed=state==='go'?actual:0;
 h.speed=smoothAt(h.speed,speed,11.97);
 h.helm=smoothAt(h.helm,min(1.,max(-1.,corner*4.82))*sat(h.speed/5.1),3.96);
 let fast=min(1.34,Math.sqrt(h.speed/6.18))*smooth(h.speed/3.61);
 h.u=smoothAt(h.u,fast,fast>h.u?9.05:3.84);
 h.wave=smoothAt(h.wave,fast,fast>h.wave?7.17:2.21);
 h.a=smoothAt(h.a,Math.min(1.,Math.max(-1.,(speed-h.speed)*.36)),4.37);
 h.pace+=dt*min(12.,h.speed);
 let heave=.013*sin(2.3*t+.213*d+.26)+.018*sin(t*1.41-.217*d)+.011*cos(3.83*t+.471*d);
 const bank=-.0195*h.helm +.0037*sin(.421*d-1.51*t);
 let pitch=.006*h.a+.0049*sin(.262*d+2.731*t)-.0031*cos(.564*d+3.96*t);
 h.pitch=smoothAt(h.pitch,pitch,9.526);
 h.heave=smoothAt(h.heave,heave,7.87);
 h.bank=smoothAt(h.bank,bank,5.76);
 h.t=t;h.s=d;
 hullMotion.value.set(h.wave,h.helm,h.pace,h.u);
}
function setLaunchAttitude(t,d,level,jolt){
 const h=hullHistory,run=h.u,acc=run*.59+.41;
 boat.position.y=level+.052*sin(t*3.16)+.024*cos(d*.61)+h.heave*acc+.019*h.a-.009*jolt;
 boat.rotation.order='YXZ';boat.rotation.y=-Math.atan2(path(d+10)-path(d),10);
 boat.rotation.z=-.0171*cos(2.31*t)+h.bank+.0028*jolt;
 boat.rotation.x=.0067*sin(t*3.16)+.0038*cos(d*.59)+h.pitch*acc+.0024*jolt
}
function bowSpray(){
 const r=localRandom(47261494),N=3028,P=new Float32Array(3*N),A=new Float32Array(N*4);
 for(let i=0;i<N;i++){
   let knot=Math.floor(i/15);
   P.set([i%2===0?-1:1,r(),r()],i*3);
   A.set([(knot*.6180339+.029*r())%1,r(),r(),r()],i*4)
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('shower',new T.BufferAttribute(A,4));
 const edge=new T.ShaderMaterial({
  uniforms:{motion:hullMotion,clock:breeze,viewport:{value:1.},waterHeight:tideHeight},
  vertexShader:`
    uniform vec4 motion;uniform float clock,viewport,waterHeight;
    
    attribute vec4 shower;varying vec3 shine;varying vec3 streak;
    void main(){
      float side=position.x,jet=motion.w,age=fract(clock*(1.913+.649*position.y)+shower.x);
      float bank=side*motion.y;
      float boost=(1.+.16*bank)*jet,roll=.5+.5*sin(7.651*(clock-age*.418)+side*1.39+.21*motion.z);
      float seconds=.463*age;
      float width=(1.188+1.068*shower.z)+seconds*(.991+2.97*position.z)*boost;
      float forward=4.176-.286*shower.z-.239*position.y;
      forward-=seconds*(1.78+2.114*shower.w)*(.43+.57*boost);
      float launch=(1.05+1.374*shower.y*shower.y)*(.679+.559*roll);
      float height=.017+(.043+.103*position.z)*boost+(launch*boost-4.903*seconds)*seconds;
      vec4 wp=modelMatrix*vec4(side*width,0.,-forward,1.);
      wp.y=waterHeight*${keelFraction}+height;
      float energy=smoothstep(.01,.3,age)*(1.-smoothstep(.647,.999,age));
      vec4 view=viewMatrix*wp;
      gl_Position=projectionMatrix*view;
      float bulk=smoothstep(.038,.663,jet)*max(.0,1.+bank*.456);
      float gleam=.5+.5*cos(47.31*seconds+21.67*shower.z);
      float layers=.243+.392*shower.w*shower.w;
      float near0=1.-smoothstep(.35,.821,height);
      shine=vec3(.709+.497*gleam,.113+.381*shower.w,.915*energy*bulk*layers*near0);
      vec3 vel=(modelViewMatrix*vec4(side*(.991+2.97*position.z)*boost,launch*boost-9.806*seconds,(1.78+2.114*shower.w)*(.43+.57*boost),0.)).xyz;
      vec2 sweep=vel.xy-view.xy*(vel.z/view.z);
      float length0=length(sweep);
      vec2 axis=normalize(sweep+vec2(.0001,0.));
      float dots=(.491+2.173*shower.w*shower.w+.398*gleam)*viewport/max(1.,-.314*view.z);
      float extent=min(11.,max(1.,dots+length0*.994*viewport));
      streak=vec3(axis.x,-axis.y,extent/max(.94,dots));
      gl_PointSize=extent;
    }`,
  fragmentShader:`
    varying vec3 shine;varying vec3 streak;
    void main(){
      vec2 p=gl_PointCoord*2.-1.;
      vec2 q=vec2(dot(p,streak.xy),dot(p,vec2(-streak.y,streak.x))*streak.z);
      float rr=dot(q,q);
      float alpha=(1.-smoothstep(.077,1.,rr))*shine.z*(.768+.217*q.x);
      if(alpha<.018)discard;
      float upper=1.-smoothstep(-.74,.257,p.y);
      vec3 col=vec3(.639,.724,.712)*shine.x+shine.y*upper;
      gl_FragColor=vec4(col,alpha);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  transparent:true,depthWrite:false
 });
 let o=new T.Points(g,edge);o.renderOrder=4;o.frustumCulled=false;boat.add(o);
 o.onBeforeRender=()=>edge.uniforms.viewport.value=ren.domElement.height/840;
 return o
}
