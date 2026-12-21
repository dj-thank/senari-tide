// Separate droplets leaving the stream, midway through a drop. Each
// streamline samples the same lip as the connected surface. Splashes below
// the last ledge follow the tide, even when the level changes during flight.
const splitMist=new T.ShaderMaterial({
 uniforms:{clock:breeze,datum:tideHeight},
 transparent:true,depthWrite:false,
 vertexShader:`
 #include <clipping_planes_pars_vertex>
 attribute vec4 foot;
 attribute vec4 randoms;
 attribute vec2 push;
 uniform float clock,datum;
 varying float faded,flash;
 varying vec2 sweep;
 varying float ratio;
 void main(){
   float seconds=foot.w;
   float alpha=fract(clock/seconds+randoms.x);
   float life=alpha*seconds;
   float gravity=4.905*life*life;
   float drop=position.y-foot.y;
   float vy=(drop-4.905*seconds*seconds)/seconds;
   vec2 speed=(foot.xz-position.xz)/seconds;
   float spread=sin(17.*randoms.y+8.55*(clock-life)+randoms.x*11.);
   vec2 crossJet=vec2(push.y,-push.x);
   vec2 pressure=push*(.297*randoms.z+.216*spread)+crossJet*(.133+randoms.z*.421)*spread;
   vec3 p=position;
   p.y-=gravity+vy*life;
   p.xz+=(speed+pressure)*life;
   p.y+=datum*randoms.w*alpha*alpha;
   vec4 mvPosition=modelViewMatrix*vec4(p,1.);
   float dist=max(.2,-mvPosition.z);
   // Preserve every visible drop; the existing fade is zero from 56 m.
   if(dist>=56.){
      faded=flash=ratio=0.;sweep=vec2(0.);
      gl_PointSize=1.;gl_Position=vec4(2.,2.,2.,1.);
      return;
   }
   vec3 v=mat3(modelViewMatrix)*vec3(speed.x+pressure.x,-9.81*life-vy,speed.y+pressure.y);
   vec2 trail=(v.xy+v.z*mvPosition.xy/dist)*vec2(1.,-1.)/dist;
   float streak=length(trail);
   sweep=trail/max(.001,streak);
   float widthPx=clamp((2.64+randoms.y*randoms.y*13.49)/dist,.95,1.79);
   gl_PointSize=widthPx+clamp(streak*4.16,.01,2.91);
   ratio=gl_PointSize/widthPx;
   float pulse=.69+.31*sin(life*23.84+17.92*randoms.y-13.77*clock);
   float dur=smoothstep(.036,.28,alpha)*(1.-smoothstep(.847,1.,alpha));
   faded=dur*pulse*(.44+.56*randoms.y)*(1.-smoothstep(19.,56.,dist));
   flash=smoothstep(.31,.93,randoms.y*randoms.z+.32*abs(spread));
   gl_Position=projectionMatrix*mvPosition;
   #include <clipping_planes_vertex>
 }`,
 fragmentShader:`
 #include <clipping_planes_pars_fragment>
 varying float faded,flash;varying vec2 sweep;varying float ratio;
 void main(){
   #include <clipping_planes_fragment>
   if(faded<=0.)discard;
   vec2 p=gl_PointCoord-.5;
   vec2 q=vec2(dot(p,vec2(-sweep.y,sweep.x))*ratio,dot(p,sweep));
   float mask=(1.-smoothstep(.023,.249,dot(q,q)))*faded;
   gl_FragColor=vec4(vec3(.571,.706,.721)*(.54+1.29*flash),mask*(.306+.075*flash));
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`
});
function airborneSpray(gp,rows,strike,out,across,d){
 const r=localRandom(81147*d+3),pos=[],fall=[],randoms=[],push=[];
 for(let j=0;j<rows.length-1;j++){
   const a=rows[j],b=rows[j+1],dy=a.y-b.y,tail=j+2===rows.length;
   for(let i=0;i<2;i++){
     const W=i?a.k:a.w,D=i?b.k:b.w;
     let n=Math.ceil((107+dy*272)*W);
     for(let m=0;m<n;m++){
       let lateral=(r()-.5)*1.08,side=Math.sign(lateral);
       if(m%4===2)lateral=side*(.38+.14*r());
       let p=strike(j,(i?a.l:a.x)+W*lateral),q=strike(j+1,(i?b.l:b.x)+lateral*D);
       let f=.7+r()*.38,t=tail?1:f;
       let landing=step(p,q,t);landing.y=q.y;
       p.addScaledVector(out,.019+.163*r());
       p.y+=.058+.041*r();
       landing.addScaledVector(out,.054+.14*r());
       landing.addScaledVector(across,.05*(r()-.5)+side*.126*r());
       const v0=.12+r()*.953,sec=(sqrt(v0*v0+19.62*max(.012,p.y-q.y))-v0)/9.81;
       pos.push(...p.toArray());fall.push(...landing.toArray(),sec);
       randoms.push(r(),r(),r(),tail?1:0);push.push(out.x,out.z)
     }
   }
 }
 const g=new T.BufferGeometry();
 for(let [k,data,n] of [['position',pos,3],['foot',fall,4],['randoms',randoms,4],['push',push,2]])g.setAttribute(k,new T.Float32BufferAttribute(data,n));
 let spray=new T.Points(g,splitMist);spray.renderOrder=3;gp.add(spray)
}
