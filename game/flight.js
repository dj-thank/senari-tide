// The leading edge carries the load. Chord and incidence change along
// the span. Each temporal tap lies on a different 3D surface during one
// virtual exposure, including its own reflection and projected contour.
// The central sample is drawn first for low quality and distant flies.
const flightGrid=new Map();
function spanMesh(s,back){
 const key=(s<0?2:0)+back;
 if(flightGrid.has(key))return flightGrid.get(key);
 const geo=new T.BufferGeometry(),p=[],side=[],idx=[],U=27,W=6;
 for(let moment of [0,-.82,.82,-.38,.38,-.17,.17,-.61,.61]){
   for(let i=0;i<=U;i++)for(let j=0;j<=W;j++){
     let k=p.length/3;p.push(i/U,j/W,moment);side.push(s,back);
     if(i*j)idx.push(k-W-2,k-1,k,k-W-2,k,k-W-1)
   }
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
 geo.setAttribute('blade',new T.Float32BufferAttribute(side,2));geo.setIndex(idx);
 geo.boundingSphere=new T.Sphere(V(s*.62,0,back?-.34:.16),1.23);
 flightGrid.set(key,geo);return geo
}
function flightSilk(){
 return new T.ShaderMaterial({
   uniforms:{tear:{value:new T.Vector4(0,0,0,0)},cells:{value:membrane},skyline:envLens,skyReturn,stroke:{value:new T.Vector4()},specimen:{value:new T.Vector4()},haze:{value:fog.color}},
   transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
   vertexShader:`
    attribute vec2 blade;
    uniform vec4 stroke,specimen,tear;
    varying vec2 cut;varying vec2 cloth;varying vec3 here;varying float exposure;
    void main(){
      float s=blade.x,h=blade.y,v=position.y,f=position.x;
      cut=s<0.?tear.xz:tear.yw;
      float moment=position.z;
      float taps=specimen.y;
      float weight=1./max(1.,taps);
      // A short peak in the centre of the shutter interval keeps a hint
      // of the rib lattice without double silhouettes at the tips.
      weight*=taps>2.?(abs(moment)<.001?1.+.134*(taps-1.):.866):1.;
      if(abs(moment)>.001&&(taps<2.||(taps<6.&&abs(moment)<.73&&abs(abs(moment)-.38)>.01))){
        gl_Position=vec4(2.,2.,2.,1.);cloth=vec2(0.);here=vec3(0.);exposure=0.;return;
      }
      float beat=stroke.x-h*stroke.y+s*.047*stroke.z;
      float drag=.25*f*f+.038*f*sin(beat-1.);
      float theta=beat-drag+moment*specimen.x;
      float injury=max(cut.x,.0);
      float flap=.076+(.53+.082*h)*sin(theta)*stroke.w*(1.-.588*injury)-injury*(.28+.44*f*f);
      float span=f*mix(1.508,1.353,h);
      float arc=sin(f*3.1415926);
      float bladeHalf=mix(.139,.193,h)*pow(max(.0,arc),.48)*mix(.69+.28*f,1.26-.491*f,h)+.0013;
      float aft=mix(.229,-.453,h)*f+.056*arc;
      // A transient flex at the nodus and delayed pronation at the tip.
      float twist=(.32+.432*f)*cos(theta-.32*f)+.112*(1.-2.*h)-.087*f;
      float camber=(1.-pow(abs(v*2.-1.),2.))*(.022+.012*sin(theta))*arc;
      float chord=(2.*v-1.)*bladeHalf;
      float sweep=aft+.083*f*cos(theta-.36)+.026*f*stroke.z;
      float lift=.061*arc+.032*f*sin(6.283*f+1.2)*cos(theta)+camber+chord*sin(twist);
      vec3 b=vec3(s*(span*cos(flap)-lift*sin(flap)),span*sin(flap)+lift*cos(flap),sweep+chord*cos(twist));
      vec4 wp=modelMatrix*vec4(b,1.);
      here=wp.xyz;cloth=vec2(f,v);exposure=weight;
      gl_Position=projectionMatrix*viewMatrix*wp;
    }`,
   fragmentShader:`
    uniform sampler2D cells;uniform samplerCube skyline;uniform float skyReturn;
    uniform vec4 stroke,specimen;uniform vec3 haze;varying vec2 cut;
    varying vec2 cloth;varying vec3 here;varying float exposure;
    void main(){
      vec4 ink=texture2D(cells,cloth,-.32);
      vec3 dir=cameraPosition-here;
      float dist=length(dir);dir/=max(dist,.01);
      vec3 raw=cross(dFdx(here),dFdy(here));
      vec3 normal=raw*inversesqrt(max(1.e-18,dot(raw,raw)));
      normal*=sign(dot(normal,dir));
      vec3 refl=reflect(-dir,normal);
      vec3 bank=min(vec3(.793),textureCube(skyline,refl,1.56).rgb*skyReturn);
      float edge=max(.0,1.-abs(dot(normal,dir)));
      float leading=1.-smoothstep(.004,.027+min(.037,.44*fwidth(cloth.y)),1.-cloth.y);
      float stalk=pow(1.-cloth.x,3.);
      float ax=smoothstep(.726,.764,cloth.x)*(1.-smoothstep(.825,.862,cloth.x))*smoothstep(.838,.934,cloth.y);
      float glare=pow(max(.0,dot(refl,normalize(vec3(-.422,.78,-.49)))),47.);
      float gleam=smoothstep(.16,.77,dot(bank,vec3(.2,.7,.1)));
      vec3 film=.57+.43*cos(vec3(1.61,3.64,5.43)+edge*12.36+cloth.y*1.53+3.12*cloth.x);
      vec3 sky=(.081+.115*edge)*film+bank*(.207+.365*edge)+vec3(.069,.081,.088);
      float reach=cloth.x,lower=cloth.y;
      float scar=.87+.088*specimen.w;
      float nick=1.-smoothstep(.006,.028,abs(reach-scar)+.065*lower);
      float nick2=1.-smoothstep(.0,.019,abs(reach-scar+.11)+.037*lower);
      float membraneColor=exp(-pow(abs((reach-.197-.083*specimen.w)*7.),2.))*(1.-smoothstep(.31,.81,lower));
      float vein=smoothstep(.137,.59,ink.a);
      vec3 honey=mix(vec3(.18,.067,.018),vec3(.062,.036,.013),max(vein,ax));
      vec3 rib=mix(ink.rgb*vec3(.89,.78,.44)+.041,honey,.61);
      vec3 pattern=mix(vec3(.263,.104,.019),vec3(.021,.039,.023),specimen.z);
      vec3 col=mix(sky,rib,min(.98,vein+leading+.43*stalk+ax));
      col=mix(col,pattern,.61*membraneColor);
      col*=1.-.48*ax;
      col+=vec3(.76,.87,.86)*(.383*glare+.077*gleam+.031*edge);
      // A cornea-like flash on the spars; the thin membrane between
      // them stays transparent, including at the end of the downstroke.
      float lengthwise=cloth.y*21.17+.842*sin(9.2*cloth.x+2.47*cloth.y);
      float corrugation=.5+.5*cos(6.283*lengthwise);
      float resolve=1.-smoothstep(.17,.76,fwidth(lengthwise));
      float slices=mix(.44,corrugation,resolve);
      vec3 rippleN=normalize(normal+.163*(slices-.5)*vec3(.69,-.71,.451)+vec3(.012));
      float glimpse=pow(max(0.,dot(reflect(-dir,rippleN),normalize(vec3(-.412,.803,-.463)))),61.5);
      float flash=(.18+.82*slices)*(.55*glimpse+.22*glare);
      float ribbing=.066+.76*vein+.477*leading+.153*ax;
      col=mix(col,col*vec3(.56,.63,.673),.53*(1.-gleam)*(1.-vein));
      col+=vec3(1.,.924,.716)*(.136*leading*edge+.92*flash)*(.53+.73*ribbing);
      float a=ink.a*.633+.009+.038*edge+.042*gleam+.17*glare+.321*leading+.4*ax+.13*flash;
      float glaze=smoothstep(.16,.89,.63*glimpse+glare*.51);
      float filmFade=.675+.254*min(1.,vein*.79+ax+.69*leading)+.34*glaze;
      col*=mix(.838,1.,smoothstep(.24,.765,flash+.24*gleam));
      a*=filmFade;
      if(abs(cut.x)>.00001){
         // Tears deflect along spars. Use a shared one-dimensional crack
         // on both pieces, so a single vein never leaves a floating patch.
         float intervals=lower*8.57+cut.y*6.335;
         float segment=floor(intervals),q0=fract(intervals);
         float fork=mix(sin(segment*17.42+cut.y),sin((segment+1.)*17.42+cut.y),q0);
         float chipped=.029*fork+.0112*sin(27.34*lower+6.14*cut.y)+.004*cos(lower*85.95+23.4*cut.y);
         float ripped=clamp(.149+.639*cut.y,.439,.86)+chipped;
         float notch=smoothstep(.32,.85,lower)*.073;
         float trim=reach-ripped-notch;
         float seam=1.-smoothstep(.0019,.010+min(.007,fwidth(trim)),abs(trim));
         float whole=smoothstep(-.012,.008,trim);
         if(cut.x<0.){
           // Same veins and torn boundary as the section still on the animal.
           // Freeze the final stroke on the falling fragment, then tumble it.
           float show=-cut.x;
           col+=vec3(.79,.731,.473)*(.072+.249*glaze+.212*seam);
           a=(a*1.245+.069+.148*glare+(.117+.194*vein)*seam)*whole*show;
         }else{
           a=(a+(.115+.124*vein)*seam)*(1.-whole);
           col+=vec3(.226,.139,.05)*seam;
         }
      }
      a=clamp(a+(cut.x>=.0?.196*membraneColor:.0),.0,.914)*smoothstep(.13,.34,dist)*(1.-max(nick,nick2));
      a=1.-pow(1.-a,exposure);
      float mid=smoothstep(6.3,15.8,dist);
      float silver=smoothstep(.19,.83,bank.g+.211*edge+.076*gleam);
      float ridge=leading*.78+vein*.57;
      col+=vec3(.83,.96,.907)*mid*(.06+.15*silver)*(.31+ridge+.11*stalk);
      a=1.-pow(1.-a,1.+mid*(.273+.27*silver));
      float fog=1.-exp(-.000396*dist*dist);
      gl_FragColor=vec4(mix(col,haze,fog),a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
 })
}
// Resting membranes use just the centre shutter sample. Project the
// same span, twist and camber as flightSilk onto world Y. The component
// along a chord is quadratic, so each row needs only one set of trig.
function membraneLow(part){
 const p=part.geometry.attributes.position,blade=part.geometry.attributes.blade;
 const {stroke,tear}=part.material.uniforms,d=stroke.value;
 const s=blade.getX(0),h=blade.getY(0),hurt=max(0,s<0?tear.value.x:tear.value.y);
 const e=part.matrixWorld.elements,a=s*e[1],b=e[5],c=e[9];
 const beat=d.x-h*d.y+s*.047*d.z,drag=.038*sin(beat-1);
 let lo=Infinity;
 for(let i=0;i<p.count&&p.getZ(i)===0;){
    const f=p.getX(i),arc=sin(f*3.1415926),theta=beat-.25*f*f-f*drag;
    const flap=.076+(.53+.082*h)*sin(theta)*d.w*(1-.588*hurt)-hurt*(.28+.44*f*f);
    const l=cos(flap),r=sin(flap),up=b*l-a*r;
    const span=f*lerp(1.508,1.353,h),aft=lerp(.229,-.453,h)*f+.056*arc+.083*f*cos(theta-.36)+.026*f*d.z;
    const base=e[13]+span*(a*l+b*r)+c*aft+up*(.061*arc+.032*f*sin(6.283*f+1.2)*cos(theta));
    const twist=(.32+.432*f)*cos(theta-.32*f)+.112*(1.-2.*h)-.087*f;
    const width=lerp(.139,.193,h)*pow(max(0,arc),.48)*lerp(.69+.28*f,1.26-.491*f,h)+.0013;
    const slope=width*(up*sin(twist)+c*cos(twist)),bow=up*(.022+.012*sin(theta))*arc;
    do{
       const q=p.getY(i++)*2-1;
       lo=min(lo,base+slope*q+bow*(1-q*q))
    }while(i<p.count&&p.getX(i)===f)
 }
 return lo
}
function wingDrive(b,t,seed,dist){
 const a=b.userData,drive=a.silk.uniforms;
 const cadence=53.17+3.16*sin(6.26*seed+.12)+2.71*a.variant;
 const phase=t*cadence+.633*sin(7.11*t+seed)+seed;
 const attack=smooth((7.5-dist)/5.),accel=smooth(.43+.56*sin(2.49*t+seed*3.8));
 const locking=.53*attack+.24*accel;
 const lag=lerp(2.613+.34*sin(t*3.1+seed),.564,locking);
 const bend=cos(t*3.34+seed);
 const glide=1.-.53*pow(max(.0,sin(3.78*t+seed*3.14)),7)*(1.-attack*.72);
 drive.stroke.value.set(phase,lag,bend,glide);
 const taps=ql<.68?1:dist<6.12?9:dist<12.24?5:dist<21.4?3:1;
 drive.specimen.value.set(.127+.024*attack,taps,a.variant,.5+.5*sin(seed*31.57));
 for(let w of a.wings){
   const {s,back}=w.userData;
   w.children[0].geometry=wingSection(w.children[0].geometry,taps);
    w.rotation.order='YXZ';w.rotation.set(.028*bend,s*(.071*cos(phase-lag*back-.35)+.022*bend),.0)
 }
}
function insectPosture(o,t,seed,dist){
 const a=o.userData;
 const p=sin(2.51*t+seed*.78),q=cos(1.913*t+.603*seed);
 const hold=smooth((8.-dist)/6.);
 a.neck.rotation.set(-.31*o.rotation.x+.035*sin(t*5.6+seed),-.157*q+.073*p*hold,-.779*o.rotation.z+.044*sin(t*7.31+seed));
 a.tail.rotation.set(.121*p-.066+.113*hold,.238*q+.127*sin(t*3.58+seed),-.074*q);
 a.hot.material.opacity=(dist<6.4?.014:.069)+.011*sin(t*5+seed)
}
