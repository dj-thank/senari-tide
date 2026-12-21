// The shallow part of the flow follows the stone before it spills under
// gravity. Smaller rivulets can shed over the edges of the main stream.
// Store birth time and duration as distances on a material streamline.
const trickle=new T.ShaderMaterial({
 uniforms:{ripples:{value:waveSlope},sky:lineSky,clock:breeze,atm:{value:fog.color},waterline:tideHeight},
 side:T.DoubleSide,forceSinglePass:true,transparent:true,depthWrite:false,vertexColors:true,
 vertexShader:`
 #include <clipping_planes_pars_vertex>
 uniform float clock,waterline;
 attribute vec2 guide;
 varying vec3 sw;
 varying vec3 point;
 varying vec2 ride;
 varying float depth;
 void main(){
   ride=uv;
   float pulse=uv.y-clock;
   float sway=.66*sin(.83*color.b+8.17*pulse+.87*cos(2.82*pulse))+.34*sin(2.1*color.b-19.16*pulse);
   point=position;
   point.xz+=guide*vec2(.82,.82)*sway*color.g;
   point.y+=waterline*max(0.,color.r-1.);
   sw=vec3(min(1.,color.r),color.b,color.g);
   vec4 mvPosition=modelViewMatrix*vec4(point,1.);
   depth=-mvPosition.z;
   gl_Position=projectionMatrix*mvPosition;
   #include <clipping_planes_vertex>
 }`,
 fragmentShader:`
 #include <clipping_planes_pars_fragment>
 uniform sampler2D ripples;uniform samplerCube sky;
 uniform float clock;uniform vec3 atm;
 varying vec3 sw;varying vec2 ride;varying vec3 point;varying float depth;
 void main(){
   #include <clipping_planes_fragment>
   float x=ride.x;
   float age=ride.y-clock;
   float off=sw.y;
   vec3 pulse=texture2D(ripples,vec2(off*.49+x*.019,age*.257+off*.42)).rgb;
   vec3 a=texture2D(ripples,vec2(x*.125+off,age*.79)+.143*pulse.bg).rgb;
   vec3 b=texture2D(ripples,vec2(x*.68+off*.397,age*4.19)+.183*a.gr).rgb;
   float strip=smoothstep(.319,.678,.28*pulse.g+.142*a.g+.091*b.g+.322*pulse.b+.172*a.b);
   float edge=1.-smoothstep(.016,.531,abs(x-.5)+.385*(a.b-.49)+.317*(b.r-.5));
   float bead=smoothstep(.479,.729,.46*b.b+.22*b.r+.21*a.g+.21*a.r);
   vec3 n=normalize(cross(dFdx(point),dFdy(point))+vec3(1e-10));
   n=normalize(n+vec3(.86*(a.r-.5),.61*(b.g-.5),.66*(a.g-.5)));
   vec3 I=normalize(point-cameraPosition);
   vec3 forest=textureCube(sky,reflect(I,n),1.1).rgb;
   float shine=pow(1.-abs(dot(I,n)),3.);
   float froth=smoothstep(.34,.91,.243*strip+.396*bead+.217*sw.x+.174*a.r);
   vec3 color=.031+forest*(.316+.42*shine);
   color=mix(color,vec3(.743,.844,.843),.135+.671*froth);
   color+=vec3(.927,.974,1.)*(bead*bead*(.41+.41*shine)+.084*strip);
   float alpha=edge*clamp(.062+.41*strip+.193*bead,.0,.77)*(.29+.63*froth+.31*shine);
   float burst=smoothstep(.31,.766,.431*pulse.b+.17*a.r+.262*a.b+.17*b.g+.171*b.b);
   alpha*=(.11+.54*burst+.37*bead)*(.47+.37*strip)*(1.-smoothstep(28.,59.,depth));
   gl_FragColor=vec4(mix(color,atm,1.-exp(-.000202*depth*depth)),alpha);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`
});
function overflowVeins(gp,d,rows,strike,across,out){
 const r=localRandom(62581+d*52391),pick=(a,b)=>lerp(a,b,r());
 const veins=new Bucket(),q=veins.get(trickle),dirs=[];
 for(let j=0;j<rows.length-1;j++){
   let L=rows[j],N=rows[j+1],tail=j===rows.length-2;
   for(let k=0;k<2;k++){
    const W=k?L.k:L.w,W1=k?N.k:N.w;
    const n=Math.ceil(3.8*W+1.3);
    for(let i=0;i<n;i++){
      const t0=pick(-.499,.496);
      let off=t0*(k?1.03:1.22),id=pick(1,28);
      let x=(k?L.l:L.x)+W*off,x1=(k?N.l:N.x)+W1*off+pick(-.065,.067);
      let start=strike(j,x),end=strike(j+1,x1);
      let rise=L.y-N.y,side=Math.abs(off)>.354;
      let width=pick(.028,.113)*(k?.81:1.)*(side?.616:1.156);
      start.addScaledVector(out,pick(.022,.13));start.y+=pick(.034,.121);
      end.addScaledVector(out,pick(.031,.208));end.y+=tail?-.052:.062;
      const vy=pick(.22,.89),h=Math.max(.022,start.y-end.y);
      const flight=(Math.sqrt(vy*vy+19.62*h)-vy)/9.81,segments=6+Math.round(12*flight);
      let angle=pick(-.58,.45),rot=across.clone().multiplyScalar(Math.cos(angle)).addScaledVector(out,Math.sin(angle));
      let phase=pick(0,6),long=pick(.49,.98),stepT=pick(.77,1.02);
      for(let m=-2;m<=segments+2;m++){
         let t=sat(m/segments),g=sat((m-segments)/2);
         let p=step(start,end,t*stepT+g*(1-stepT));
         let y=vy*t*flight+4.905*t*t*flight*flight;
         p.y=start.y-y+(m<0?.013*m:.0);
         if(m<0)p.addScaledVector(out,m*.119);
         if(h<.39)p.y+=.083*sin(Math.PI*t);
         if(m>segments&&tail)p.y-=g*.11;
         p.addScaledVector(out,.045*sin(Math.PI*t)+.052);
         const drift=(.008+.069*t*long)*(side?1.18:.72);
         const thick=width*(.716+.553/(1+3.96*t)+.156*sin(9*t+phase));
         for(let a=0;a<=2;a++){
            let v=p.clone().addScaledVector(rot,(a-1)*thick);
            if(a===1)v.addScaledVector(out,thick*.37);
            let clock=flight*t+id*.1+(m<0?m*.063:.0)+g*.132;
            let idx=q.p.length/3;
            veins.vert(q,v,{r:t+(tail?y/h:0),g:drift,b:id},a*.5,clock);
            dirs.push(across.x,across.z);
            if(m>-2&&a>0)q.i.push(idx-4,idx-3,idx,idx-4,idx,idx-1)
         }
      }
    }
   }
 }
 let m=veins.build(gp,false)[0];m.renderOrder=2.2;
 m.geometry.setAttribute('guide',new T.Float32BufferAttribute(dirs,2));
}
