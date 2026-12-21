// Cells are fixed to world-space streamlines while aeration travels on the
// integrated clock. Several octaves disintegrate at different distances from a lip.
const rapids=new T.ShaderMaterial({
 uniforms:{upperLight:solarLayers,waves:{value:waveSlope},clock:breeze,haze:{value:fog.color},datum:tideHeight,forestSky:{value:null}},
 transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,vertexColors:true,
 vertexShader:solarShader+`
 #include <clipping_planes_pars_vertex>
 uniform float clock,datum;
 attribute vec4 strand;
 attribute vec2 forward;
 attribute vec3 discharge,catchment;
 varying vec3 rockGap;varying vec3 wp;varying vec2 spate;
 varying vec2 stream; varying vec4 row; varying vec4 flow; varying float skyFraction;
 void main(){
   vec3 p=position;stream=uv;row=strand;rockGap=discharge;
   float x=uv.x,flight=uv.y-clock*strand.z;
   float phase=sin(8.73*flight+x*3.4+.97*sin(x*7.3-flight*4.5))+.41*sin(25.7*flight-6.9*x);
   skyFraction=openSkyAt(position);
   float h=clamp(color.g,0.,1.);
   float mid=4.*h*(1.-h);
   float bend=.51*phase+.49*sin(13.4*x-17.2*flight+.7*sin(7.4*x+3.11*clock));
   float ripple=sin(31.7*flight+23.6*x)*.007+cos(x*9.2-12.37*flight)*.024;
   // Airborne strands remember their own launch impulse as they fall.
   // Only the free ends break off. Do not sway a whole ribbon like cloth.
   float launch=sin(x*4.8-7.1*flight+.37*sin(9.4*flight));
   float thickness=(.029+strand.y*.023)*(.51*mid+.61*h)*(.54+.46*discharge.x);
   bend=.47*bend+.53*launch;
   p.xz+=forward*(thickness*bend+ripple)+vec2(forward.y,-forward.x)*((.31*phase+.54*launch)*thickness);
   // An unsteady head at the spillway changes the launch velocity.
   // Use the travel time of the same parcel for every surface layer,
   // but give the little fissures a different cycle from the main notch.
   float pathX=catchment.x, head=uv.y-clock+catchment.y;
   float surge=.57*sin(3.11*head+pathX*3.73+.86*sin(1.624*head-1.8*pathX))
         +.35*sin(6.71*head-4.6*pathX+.7*sin(4.62*pathX))+.24*cos(11.37*head-1.73*pathX);
   float fall=catchment.z;
   float mass=smoothstep(-.84,.81,surge+.114*sin(3.83*pathX-1.3*head));
   float reach=fall*(.71*mid+.43*h)*(1.-.89*smoothstep(1.,2.,color.g));
   float driftX=.68*sin(4.41*pathX+head*3.89+.58*cos(head*3.1))+.29*sin(3.7*pathX-6.21*head);
   vec2 along=vec2(-forward.y*sign(forward.x),abs(forward.x));
   p.xz+=reach*(forward*(.123*surge+.034*driftX)+along*(.086*driftX+.048*surge));
   spate=vec2(mix(mass,max(.41,mass),.71*(1.-smoothstep(.017,.29,abs(strand.x-.43)))*(1.-strand.y)),fall);
   // Small outside strands turn a turbulent edge into short arcs.
   // Keep the parent sheet anchored. Spin and deflection travel with the
   // parcel and ramp up as it leaves the lip, ending back on the stone.
   float tendril=strand.y*smoothstep(.15,1.,strand.w);
   float driftSide=sin(4.817*x+8.51*flight+1.1*sin(5.27*flight));
   float arc=tendril*mid*(.049+.089*fall);
   p.xz+=arc*(forward*(.58+.63*phase)+along*(.749*driftSide+.229*phase));
   p.y+=color.b*datum+(.49+.51*h)*ripple;
   vec4 mvPosition=modelViewMatrix*vec4(p,1.);
   flow=vec4(color.r,color.g,-mvPosition.z,phase);wp=p;
   gl_Position=projectionMatrix*mvPosition;
   #include <clipping_planes_vertex>
 }`,
 fragmentShader:`
 #include <clipping_planes_pars_fragment>
 uniform sampler2D waves;uniform samplerCube forestSky;
 varying vec3 rockGap;varying vec3 wp;varying vec2 spate;
 uniform vec3 haze;
 uniform float clock;
 varying vec2 stream; varying vec4 row; varying vec4 flow; varying float skyFraction;
 void main(){
  #include <clipping_planes_fragment>
  float age=stream.y-clock*row.z, x=stream.x;
  float h=clamp(flow.y,0.,1.),fly=smoothstep(.09,.97,h);
  float burst=smoothstep(.75,.995,flow.y)*(1.-smoothstep(1.,1.55,flow.y));
  float apron=smoothstep(1.,1.27,flow.y);
  float toss=clamp(.36+.41*row.w+.48*row.y,.3,1.);
  float edge=min(row.x,1.-row.x);
  vec3 whorl=texture2D(waves,vec2(x*.37,age*.34)).rgb;
  vec3 jets=texture2D(waves,vec2(x*.97+.074*whorl.b,age*.731+whorl.b*.127)).rgb;
  float drift=.022*flow.w+(.065*whorl.g+.052*jets.g-.059)*toss;
  vec3 thin=texture2D(waves,vec2(1.37*(x+drift),.071*stream.y-.028*clock)).rgb;
  vec3 churn=texture2D(waves,vec2((x+drift)*2.62,age*2.42)+.088*jets.rb).rgb;
  vec3 flake=texture2D(waves,vec2(4.56*x,age*5.42)+.214*churn.bg).rgb;
  vec3 glitter=texture2D(waves,vec2(11.37*x,age*12.1)+.146*churn.rb).rgb;
  float rag=(.16+.32*row.y)*(jets.b-.49)+.19*(whorl.b-.47)+.113*(churn.r-.54);
  float border=smoothstep(.008,.145,edge+rag*(.49+.63*h));
  float fluxMask=.47*thin.b+.25*jets.b+.19*whorl.b+.14*churn.g+.08*flake.b;
  float ropes=smoothstep(.372,.724,fluxMask);
  float channels=smoothstep(.391,.798,.39*jets.b+.21*whorl.b+.26*churn.b+.28*flake.b+.13*glitter.g);
  float grain=.34*churn.r+.28*flake.r+.22*glitter.r+.16*jets.g;
  float bubbles=smoothstep(.403,.731,grain+.066*burst+.062*fly+.053*channels);
  float cut=clamp(.90-.51*fly*toss-.47*row.y,.02,.95);
  float foamLine=smoothstep(.36,.67,.42*churn.b+.36*flake.g+.33*glitter.r);
  float gap=smoothstep(.1,.565,.67*whorl.b+.29*jets.g+.31*flake.b);
  float cover=mix(ropes*channels,ropes*.86+.14,cut)*(.55+.45*gap);
  float retained=smoothstep(.221+.142*row.y,.727,fluxMask+.041*channels);
  // A tongue of clear water and entrained air have very different
  // transmission. Trace individual ropes in the falling clock, keep the
  // thin rim connected to the parent flow, and tear it downstream.
  float vein=rockGap.x;
  float caustic=rockGap.y;
  float load=rockGap.z;
  float speck=smoothstep(.52,.812,.514*glitter.r+.423*flake.g+.142*churn.b);
  vec2 ride=vec2((x+drift*.664)*1.173,age*.425);
  vec3 holes=texture2D(waves,ride+.048*whorl.gr+.013*churn.gb).rgb;
  vec3 silk=texture2D(waves,vec2((x+drift*.57)*4.11,age*.213)+.035*holes.rg).rgb;
  float lace=smoothstep(.345,.773,.55*silk.r+.27*thin.b+.286*holes.g);
  float cluster=smoothstep(.362,.729,.41*holes.b+.32*jets.g+.18*whorl.b+.254*flake.g);
  float structure=mix(.28,1.22,vein)*(.67+.36*load);
  float shred=smoothstep(.24,.80,.28*channels+.41*cluster+.226*lace+.117*speck);
  float high=clamp(.42*fly*load+.44*burst+.21*toss+.33*row.y,.0,1.);
  float pockets=smoothstep(.27,.77,.318*foamLine+.21*lace+.34*speck+.324*cluster);
  float air=smoothstep(.28,.83,.135*load+.218*bubbles+.167*high+.233*shred+
      .187*pockets+.089*structure+.173*burst-.19*apron);
  air=clamp(air*(.46+.62*shred+.274*speck),.0,1.);
  float froth=mix(air,min(1.,.58*air+.57*cluster+.36*speck),burst*.64);
  float gaps=mix(.922,.244+.943*shred,clamp(.17+.59*high+.303*row.y,.0,1.));
  float alpha=border*flow.x*retained*structure*mix(.21+.53*cover,.51+.56*cover+.164*speck,air);
  alpha*=gaps*(.69+.34*lace+.175*foamLine);
  alpha+=border*flow.x*smoothstep(.26,.83,vein)*burst*.174*foamLine;
  float wetRim=1.-smoothstep(.08,.39,h);
  float threads=smoothstep(.226,.73,.32*grain+.436*lace+.396*cluster);
  float unbroken=1.-high*.19;
  float jet=smoothstep(.274,.73,.57*speck+.37*cluster+.186*lace);
  alpha*=(1.-.393*apron)*mix(.53+.57*threads,.869+.253*jet,unbroken);
  alpha*=1.-.46*row.y*(1.-jet)*fly;
  // Reflect the same trees as the cuticle. A milky-white rope is opaque
  // only for a short distance after it takes air, never for the entire fall.
  vec3 view=normalize(cameraPosition-wp);
  vec3 N=cross(dFdx(wp),dFdy(wp));
  N*=inversesqrt(max(1e-18,dot(N,N)));
  N=normalize(N+.286*vec3(jets.r-.5,churn.g-.5,silk.r-.5)+.15*(flake-.5));
  vec3 reflection=reflect(-view,N);
  vec3 greenery=textureCube(forestSky,reflection,2.04).rgb;
  float sheen=pow(1.-min(1.,abs(dot(view,N))),2.);
  float exposed=.41+.59*skyFraction;
  float sparkle=smoothstep(.474,.826,.38*silk.r+.42*glitter.r+.37*flake.g);
  vec3 water=vec3(.012,.029,.028)+min(greenery,vec3(.94))*(.119+.389*sheen);
  vec3 milk=mix(vec3(.313,.434,.453),vec3(.826,.906,.882),.29*foamLine+.51*speck+.31*air);
  vec3 c=mix(water,milk,.152+.84*froth);
  c*=mix(vec3(.672,.799,.807),vec3(1.023,1.018,.994),skyFraction);
  c*=.583+.384*glitter.b+.143*holes.g+.137*caustic;
  c*=.721+.429*jet+.093*wetRim;
  c+=vec3(1.,1.,.96)*.83*jet*jet*jet*speck;
  float glint=sparkle*(.28+.63*sheen+.35*air);
  c+=vec3(.942,.972,.917)*(.064*lace+1.28*glint*glint+.17*burst*foamLine)*exposed;
  alpha+=.186*border*sparkle*glint*flow.x*structure;
  alpha+=.167*jet*jet*flow.x*border;
  // A clear, thin film remains between aerated plumes. It catches a
  // reflected glint only where a tumbling edge faces the observer.
  float pulse=smoothstep(.121,.929,spate.x+.21*(holes.b-.5)+.14*(jets.r-.51));
  float influence=min(1.,spate.y)*(.38+.62*smoothstep(.01,.49,h));
  float flood=mix(.337,1.21,pulse)+.327*jet*(1.-pulse);
  float tears=smoothstep(.19,.731,.35*holes.r+.31*thin.b+.204*whorl.r+.15*cluster+.23*pulse);
  alpha*=mix(1.,flood*(.38+.653*tears),influence);
  c=mix(c,water*.93+vec3(.416,.509,.473)*glint,.46*influence*(1.-pulse)*(1.-jet));
  // At each lip the moss and bare rock show through the clear inlets.
  // Foam is brightest only where that strand actually strikes the shelf.
  float pocket=smoothstep(.302,.691,holes.b*.348+cluster*.347+jets.b*.251+.184*thin.b);
  float hush=(1.-burst)*(.72+.28*row.y)*(1.-.49*wetRim);
  float clearFilm=(.49+.46*(1.-pulse))*(1.-.646*jet)*(1.-.48*pocket)*hush;
  float strike=burst*border*(.331+.464*pulse+.167*speck)*structure;
  alpha*=1.-.628*clearFilm;
  alpha+=.192*strike*flow.x;
  c=mix(c,water*.847+vec3(.419,.476,.441)*glint,.541*clearFilm);
  c+=vec3(.21,.247,.239)*strike*(.73+.27*lace);
  // Detached fingers alternate between clear seams and short foamy
  // clusters. Preserve the narrower sheltered part against the rock.
  float loose=row.y*smoothstep(.052,.64,h)*(1.-.71*apron);
  float parcel=sin(16.8*age+3.81*x+.973*whorl.y)+.79*sin(26.83*age-6.32*x+.67*flow.w);
  float tangle=smoothstep(-.33,1.24,parcel+.74*shred-.37);
  float frit=clamp(.38*jet+.63*tangle+.26*cluster-.084,.0,1.);
  alpha*=mix(1.,.063+1.43*frit*frit,loose);
  float rimBead=loose*tangle*speck*speck;
  c*=1.+.295*rimBead;
  alpha+=.117*rimBead*border*flow.x;
  gl_FragColor=vec4(mix(c,haze,1.-exp(-.000204*flow.z*flow.z)),min(.966,alpha));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`
});

// Local coordinates for each weathered outcrop: height, setback, distance along strike.
// Each record follows the actual chosen stream from headwater to tailwater.
// The two channels split, turn and reunite. Distances in metres.
const reaches={
 32:[ [6.95,5.54, .53,1.53,.12,.26], [6.35,5.11,.35,2.03,-.71,.85],
      [6.07,4.61,.09,2.02,-1.11,.48], [4.41,3.66,-.21,1.76,-1.65,.56],
      [4.03,3.23,-.19,1.97,-1.71,.74], [3.28,2.96,-.47,1.64,-2.04,.31],
      [2.91,2.28,-.37,2.12,-1.52,.38], [2.08,1.78,.13,1.95,-1.29,.62],
      [1.76,1.05,.39,2.06,-1.64,.59], [0,0,.60,2.73,-1.71,.96] ],
 57:[ [8.93,4.8,-.43,1.14,.12,.26], [8.2,4.16,-.61,1.12,.62,.46],
      [7.62,3.94,-.50,1.31,1.06,.37],[3.61,2.42,-.34,1.26,1.58,.74],
      [3.19,1.91,-.44,1.57,1.52,.46],[2.37,1.54,-.68,1.84,1.12,.67],
      [1.26, .69,-1.04,1.61,.81,.96],[.94,.42,-.97,1.94,.42,1.02],
      [0,0,-.83,2.07,.27,1.24] ],
 139:[[7.43,5.1,-1.06,1.33,-.4,.39],[6.48,4.52,-.77,1.62,.62,.54],
      [4.13,3.17,-.26,1.45,1.18,.29],[3.39,2.86,-.46,1.87,1.49,.33],
      [3.16,2.28,-.52,2.15,1.36,.50],[2.83,1.75,-.35,2.01,1.34,.87],
      [0,0,.16,2.5,1.61,1.08] ],
 191:[[10.42,6.16,1.06,1.35,.33,.23],[10.1,5.55,.94,1.19,.22,.42],
      [7.93,4.36,.56,1.53,-.53,.62],[7.35,3.87,.47,1.45,-.93,.76],
      [6.29,3.52,.89,1.26,-1.09,.36],[3.73,2.18,.70,1.49,-1.41,.31],
      [3.09,1.65,.56,1.92,-1.10,.78],[1.25,.94,.07,1.84,-1.07,.67],
      [.83,.59,-.38,2.21,-1.55,.69],[0,0,-.70,2.84,-1.78,.93] ],
 316:[[7.28,5.31,.43,2.09,-.82,.56],[6.94,4.76,.89,2.17,-.99,.57],
      [6.46,4.32,.83,1.97,-1.13,.46],[4.22,3.28,.48,2.34,-1.60,.78],
      [3.95,2.91,.33,2.27,-1.47,.68],[3.48,2.48,.13,1.77,-1.42,.54],
      [2.53,2.01,-.31,2.32,-1.58,.74],[2.19,1.53,-.49,1.93,-1.81,.49],
      [1.75,.79,-.63,1.98,-2.16,.53],[0,0,-.625,2.54,-2.13,.84]],
 355:[[9.28,4.55,.6,1.08,-.34,.22],[8.23,4.17,.52,.86,-.8,.36],
      [7.76,3.64,.45,1.10,-.98,.48],[7.52,3.36,.33,1.28,-1.04,.41],
      [2.05,1.43,-.19,1.57,-1.52,.64],[1.53,.97,-.21,1.89,-1.51,.55],
      [.98,.5,-.02,1.57,-1.27,.92],[0,0,.44,2.1,-.81,1.03]]
};
const outfalls=[];
function cutBank(par,d,side){
 const saved=seed,saveG=groveSeed;
 const r=localRandom(d*174049+9113),f=(a,b)=>a+(b-a)*r();
 const gp=group(par),B=new Bucket(),waterB=new Bucket(),throwP=[],throwV=[],throwSeed=[];
 B.packed=waterB.packed=leanScenery;
 const ctr=here(d,side*(d===316?7.29:6.67)),out=V(-side*.794,0,.608),across=V(side*.608,0,.794);
 const xyz=(y,h,u)=>ctr.clone().addScaledVector(Y,y).addScaledVector(out,-h).addScaledVector(across,u).addScaledVector(X,side*(d===316?.127:.051)*max(0.,-u-.48)**2);
 const profile=reaches[d],nb=profile.length-1;
 const vein=f(-.127,.127),bias=d===316?.062:d===32?-.109:f(-.119,.112),phase=r()*TAU;
 const rows=profile.map(([y,h,x,w,l,k],j)=>({y,h,x,w,l,k,slant:f(-.067,.068),r:f(-.14,.25)}));
 // Strike and angle of the bedding remain coherent across the waterfall. Water
 // erodes a shallow notch. Adjacent tilted strata pinch out against one another.
 const depth=(L,u)=>Math.max(0,1.-abs(u-L.x)/(.64*L.w),.7-.7*abs(u-L.l)/(.84*L.k));
 function strike(j,u){
   const L=rows[j],z=j*.427+phase;
   let s=Math.min(1,L.y*.95),cut=depth(L,u),t=abs(u)*.277;
   let bed= u*(bias+L.slant)+.09*sin(1.89*u+.13*j+d)+.032*sin(4.63*u-z)+.012*sin(12.*u+z);
   let split=.27*sin(1.594*u+.32*j+phase)+.085*sin(4.3*u-z)+.061*sin(7.36*u+.81*j)+.021*sin(22.81*u+2.03*j+d);
   let y=L.y+s*(bed-.129*cut+.079*t*sin(u*1.7-z)+.044*sin(u*3.17+j*.607+phase)+.017*sin(18.*u+z));
   let h=L.h+u*vein+split*(.82+.421*t)+.142*cut+.51*t*t*cos(phase+u+j*.23);
   if(d===316){
     // Slumped bedding on the far side of the fault. The second runnel
     // reaches a lower lip and crosses the main fall at a different angle.
     const cleft=smooth((-u+.135)/1.12),stepDown=smooth((u+.97)/.95);
     if(j===1){y-=.43*cleft;h-=.19*cleft}
     if(j===2){y-=.851*cleft+.095*u;h-=.39*cleft+.13*sin(u*2.4)}
     if(j===3||j===4){y-=.257*cleft;h-=.077*cleft}
     if(j===7){y+=.096*stepDown-.217*cleft;h+=.15*stepDown}
     if(j===8){y+=.237*stepDown-.26*cleft-.236*smooth((-u-1.6)/.63);h+=.27*stepDown-.142*cleft}
   }
   return xyz(y,h,u)
 }
 function slab(p,w,h,z,grew,light=1,patch=.0){
   const N=w>.52?9:7,off=f(.01,.92),roll=bias+f(-.17,.13),yaw=f(-.42,.35);
   let ring=Array.from({length:N},(_,i)=>{
     let a=off+(i+f(-.18,.18))*TAU/N,angX=cos(a),angZ=sin(a);
     let x=w*Math.sign(angX)*pow(abs(angX),.634)*f(.81,1.15),b=z*Math.sign(angZ)*pow(abs(angZ),.78)*f(.74,1.19);
     return [x+b*yaw,b-x*.23*yaw,h*f(-.17,.17)+x*roll+b*.117]
   });
   let q=[];
   for(let [rise,size,albedo] of [[-.97,.59,.27],[-.49,.965,.34],[.32,1,.68],[.64,.91,.95],[.84,.69,1.13],[.94,.015,1.18]]){
     let next=ring.map(([x,b,y])=>add(p,0,h*rise+y*size,0).addScaledVector(across,x*size+.085*h*rise).addScaledVector(out,b*size-.06*h*rise));
     if(q.length)for(let i=0;i<N;i++){
       let j=(i+1)%N,m=grew&&rise>.4?mossCap:basalt;
       let tone=tint(m===mossCap?0x768d67:(patch>.5?0x939382:0x777472),albedo*light*(1+.131*sin(i*.84+off)+.107*r()));
       let len=q[i].distanceTo(q[j]);
       B.quad(m,q[i],q[j],next[j],next[i],tone,len*.57,h*.51,i*w*.16,rise*.21)
     }
     q=next
   }
 }
 function wall(j){
   let L=rows[j],N=72,last,span=4.24+.19*sin(j*.34+d);
   let drop=j<nb?L.y-rows[j+1].y:1.81;
   let cuts=Math.max(2,Math.ceil(drop/.317));
   for(let n=0;n<=N;n++){
     let u=span*(n/N*2-1);
     let p=strike(j,u),wet=depth(L,u),thin=.058+.038*sin(u*3.1+phase)+.023*r();
     let end=j<nb?strike(j+1,u):xyz(-2.02,.0,u);
     let top=p.clone().addScaledVector(out,-3.82);top.y+=.27+.23*sin(u*2+j);
     const edge=add(p,0,-thin,0).addScaledVector(out,.055+.043*r());
     const row=[top,p,edge];
     for(let a=1;a<=cuts;a++){
       let t=a/cuts,y=lerp(edge.y,end.y-.31,t)+.022*sin(3.9*u+a+j)+f(-.042,.042);
       let offset=-.14+t*.038+.071*sin(u*4.17+a*.76)+.076*cos(phase+u*1.29-j)+.033*r();
       let rag=add(p,0,y-p.y,0).addScaledVector(out,offset-.131*t);
       row.push(rag);
     }
     if(last)for(let k=1;k<row.length;k++){
      let slope=k===1,lip=k===2;
      let weight=slope?1.27:lip?1.069:k===3?.42:.68;
      let m=(slope&&wet<.16&&abs(u)>1.23)?mossCap:basalt;
      let lit=(1-.29*wet)*(.86+.14*sin(6*u+phase)+.07*sin(u*1.37+j))*(.81+.25*sin(j*.87+.7)+.16*r());
      let c=tint(m===mossCap?0x82945e:0xa6957a,lit*weight);
      let interval=last[k].distanceTo(row[k]);
      B.quad(m,last[k-1],row[k-1],row[k],last[k],c,interval*.515,slope?1.91:last[k-1].distanceTo(last[k])*.43,(u-2*span/N)*.515,(slope?j*.17:-row[k-1].y*.43))
     }
     last=row;
   }
 }
 // Large boulders interrupt the outline first. Smaller fractured plates interlock
 // with their lower edges and expose a cool, almost black underside to the sun.
 for(let j=0;j<=nb;j++){
   wall(j);
   let L=rows[j],D=j<nb?L.y-rows[j+1].y:1.42;
   let n=j===nb?13:11+Math.floor(6*D);
   for(let a=0;a<n;a++){
     let u=f(-3.92,3.81),near=depth(L,u),y=f(.0,.93)*D,wide=f(.127,.89),thin=f(.042,.18);
     const wet=near>.1;
     if(wet&&r()>.46)continue;
     let c=add(strike(j,u),0,-y,0).addScaledVector(out,f(-.19,.114));
     if(d===316&&wet&&j>1&&j<9){
       c.addScaledVector(out,-.254-.086*near);
       c.y-=.047+.046*near
     }
     slab(c,wide,wet?thin*.52:thin,wet?f(.087,.256):f(.21,.51),!wet&&r()<.25,wet?.82:1,r())
   }
   for(let sign of signs){
    let x=sign*f(2.64,3.86),pos=strike(j,x);
    let wh=f(.36,1.17),v=f(.229,.49)+D*.167,depth0=f(.52,1.11);
    if(j===nb){pos.addScaledVector(out,.58);pos.y+=.045}
    let high=depth(L,x)<.16;
    if(r()<.8||j===nb){
      let flat=r()<.61;
      let p=pos.clone().addScaledVector(out,f(-.39,.22));
      p.y+=f(-.19,.24);
      let width=wh*(flat?1.45:1.);
      scree(B,p,Math.floor(6*r())+(width<.76?6:0),width,v*(flat?1.04:1.72),depth0*1.24,across,out,f(-3,3),bias+f(-.28,.35));
      if(high&&r()<.83){
       let wedge=add(p,0,v*.52,0).addScaledVector(out,.26*depth0);
       blades(B,wedge,f(.41,1.34),'hego',8);
       if(r()<.6)curtain(B,wedge,f(.48,1.63))
      }
    }else slab(pos,wh*1.1,v*.46,depth0,high&&r()<.59,.91,r());
    if(high&&j!==nb){
      let anchor=add(pos,0,v*.62,0);
      blades(B,anchor,f(.43,.97),'hego',7);
      if(r()<.53)blades(B,anchor,f(.22,.47),'reed',8);
      if(r()<.52)curtain(B,anchor,f(.35,1.89))
    }
   }
 }
 for(let a=0;a<29;a++){
    let j=Math.floor(r()*nb),L=rows[j],x=f(-3.57,3.49);if(depth(L,x)>.12||abs(x)<.71)continue;
    let p=strike(j,x).addScaledVector(out,.11);
    slab(add(p,0,-.08,0),f(.25,.45),.13,.31,true);
    blades(B,p,f(.28,.67),'hego',6);
    if(r()<.7)curtain(B,p,f(.34,1.24))
 }
 // Shoulder of the hanging valley. Let the stream disappear under the canopy.
 for(let k=0;k<21;k++){
    let u=f(-4.7,4.7),v=f(.37,2.77),p=strike(0,u).addScaledVector(out,-v);
    if(depth(rows[0],u)<.14)p.y+=v*.81;
    else p.y-=.69;
    scree(B,p,6+Math.floor(r()*6),f(.62,1.49),f(.41,1.11),f(.71,1.61),across,out,TAU*r(),bias+f(-.31,.33));
    blades(B,add(p,0,.584,0),f(.43,1.18),'hego',6)
 }
 for(let k=0;k<16;k++){
   let u=f(-3.98,3.83),p=strike(nb,u).addScaledVector(out,f(.13,1.4));
   if(depth(rows[nb],u)>.08){if(r()<.73)continue;p.y-=.26}
   const h=f(.157,.58);
   scree(B,add(p,0,-.14,0),Math.floor(6*r())+(k%4?6:0),f(.17,.78),h,f(.23,.79),across,out,f(-3,3),bias+f(-.32,.32),0x818379)
 }
 const lipData=[],normalToFall=[];
 function spray(p,amount,final,count,spread,phaseSlip,arrival,drop){
  for(let i=0;i<count;i++){
    let s=r(),dust=s<.164,breath=s<.041,a=f(-2.03,2.11);
    let speed=amount*f(.23,1.88),y=f(.41,2.12)*amount;
    if(dust){y*=breath?1.23:.87;speed*=.62}
    let center=p.clone().addScaledVector(across,f(-.132,.132)*amount).addScaledVector(out,f(-.08,.125));
    const drift=out.clone().multiplyScalar(speed*(cos(a)+.21)).addScaledVector(across,speed*sin(a));
    lipData.push(spread,phaseSlip,arrival,drop);
    normalToFall.push(out.x,out.z);
    throwP.push(center.x,center.y-.043,center.z);
    throwV.push(drift.x,y,drift.z,final?1:0);
    throwSeed.push(r(),(dust?(breath?f(.49,.89):f(.13,.35)):f(.004,.026))*amount,dust?(breath?f(.02,.065):f(.041,.15)):f(.136,.78))
  }
 }
 const Q=waterB.get(rapids),edgeData=[],direction=[],fast=[],catchment=[];
 const timeRun=[r()*5,r()*5,r()*5];
 for(let j=0;j<nb;j++){
   let L=rows[j],N=rows[j+1],tail=j+1===nb;
   const drop=L.y-N.y,inc=tail?1:f(.57,.81),flatDist=(L.h-N.h)*(1-inc);
   // The distance covered on the shelf and the time aloft both enter the
   // material coordinate, so a clump of aerated water carries over each lip.
   const vy=.43+.47*sat(.75*(.97-drop));
   const flight=(sqrt(vy*vy+2*9.81*drop)-vy)/9.81,glide=tail?0:max(.057,flatDist/f(1.53,2.43));
   for(let ch=0;ch<3;ch++){
     const get=K=>ch===0?[K.x,K.w]:ch===1?[K.l,K.k]:[K.x+(K.x>K.l?1:-1)*K.w*.638,K.w*.124];
     const [x,w]=get(L),[x1,w1]=get(N),phase0=timeRun[ch]; // advective clock
     timeRun[ch]+=flight+glide;
     if(ch===2&&(j<1||r()<.19))continue;
     let spr=ch===0?9:ch===1?5:2;
     const ca=f(.015,.076),cb=f(.027,.093);
     for(let s=0;s<spr;s++){
       let sheet=s===0,flow=sheet?1:s===1?.63:f(.048,.24),sideShift=s<2?0:((s-2+.74*r())/(spr-2)-.483)*1.12;
       let strength=(ch===0?1.:ch===1?.78:.52)*(sheet?.84:s===1?.59:f(.33,.82));
       let off=sheet?.008:s===1?.046:f(.027,.196);
       let fray=sheet?.016:f(.009,.049),push=sheet?.024:f(.036,.192);
       let dir=sheet?.026:f(-.123,.119),start=f(-1,1),bend=f(-.036,.033)*sat(drop*1.9);
       let fallDiv=sheet?Math.floor(8+min(10,drop*3)):8,columns=sheet?Math.ceil(13+w*9):s===1?11:3;
       // Keep the exact lip, trajectory, foot and pool. Narrow secondary
       // filaments cover only a few pixels on handheld screens.
       if(leanScenery){
         fallDiv=Math.max(6,Math.ceil(fallDiv*.74));
         columns=Math.max(2,Math.ceil(columns*.68))
       }
       let id=phase+ch*1.51+(s>1?f(2,13):0);
       let speed=s<2?1:f(.85,1.17);
       // Each cross-section lands at the same two rock positions for every
       // row of the fall. Reuse those endpoints instead of resampling noise.
       const banks=[];
       let rowCount=fallDiv+(tail?0:3);
       for(let i=-1;i<=rowCount;i++){
         let t=sat(i/fallDiv),g=sat((i-fallDiv)/3),shelf=i>fallDiv;
         let grav=(vy*t*flight+4.905*t*t*flight*flight)/drop,dx=inc*t+g*(1.-inc),m=sin(t*Math.PI);
         for(let k=0;k<=columns;k++){
           let a=k/columns-.5,u=sideShift+a*flow;
           let uTop=x+w*u+(s>1?ca*start:0),uBottom=x1+w1*u+dir+(s>1?cb*start:0);
           const [top,lower]=banks[k]??=[strike(j,uTop),strike(j+1,uBottom)];
           let q=step(top,lower,dx);
           q.y=lerp(top.y,lower.y,grav)+.037+(.041*(1-abs(a)*1.75)+.011*cos(11.*u+j))*(1-grav);
           q.addScaledVector(out,off+.051+m*(push+.038*cos(17*u+j))+.021*sin(21*u+1.78*j));
           q.addScaledVector(across,fray*m*sin(5.7*t+u*2.3+j)+bend*m-u*.13*m);
           if(tail){q.y-=.119*grav;q.addScaledVector(out,.17*grav)}
           if(shelf)q.y+=.034*sin(g*3.1416)*(1.26+.57*sin(11*u+j));
           if(i<0){q.addScaledVector(out,j===0?-1.57:-.386);q.y+=j===0?.117:.028}
           let ix=Q.p.length/3;
           let clock=phase0+flight*t+glide*g+(i===-1?-.184:0);
           let flux=strength*(i<0?0:1);
           waterB.vert(Q,q,{r:flux,g:(shelf?1.+g:t),b:tail?grav:0},id+u*w,clock);
           edgeData.push(a+.5,(sheet?0:s===1?.34:1.),speed,Math.min(1.62,drop*.46));
           direction.push(out.x,out.z);
           const club=d*.233+ch*3.771,jitter=sin(14.78*u+club+j*.38)+.53*sin(29.04*u-j*.83+phase);
           const slit=.63+.234*jitter+.109*sin(45.99*u+3.67*j)-.127*abs(u);
           const caustic=.51+.43*cos(9.871*u+.51*j+club);
           const full=tail?1.:min(1.08,.294+.41*sqrt(drop)+.047*w);
           const fall=(d===316?1.2:.756)*smooth((drop-.19)/1.25);
           catchment.push(uTop,phase+ch*1.67,fall);
           fast.push(sat(slit+.069*grav),caustic,full);
           if(i>=0&&k>0)Q.i.push(ix-columns-2,ix-columns-1,ix,ix-columns-2,ix,ix-1)
         }
       }
     }
     // The terminal fault has two short shelves that feed the lower fall.
     // Keep a few higher-volume threads moving over their outer faces.
     // Both ends share the lip coordinates and clock of the parent flow.
     if(d===316&&ch===0&&j>=3&&j<8){
       const lanes=[[.218,.432,.304,.89],[-.119,.328,.239,.68],[.354,.117,.279,.63],[-.262,.172,.215,.79]];
       for(let [lane,width,bulge,flux] of lanes){
         const columns=8,phaseX=phase+lane*11.81,vol=.74+.23*sin(8.71*lane+j*.85);
         for(let i=0;i<=10;i++){
           const t=i*.1,arch=sin(Math.PI*t),travel=t*(.39+.61*t);
           for(let k=0;k<=columns;k++){
             const a=k/columns-.5,h=lane+.049*cos(j*.73+phaseX),en=lane+.049*cos((j+1)*.73+phaseX);
             const u0=x+h*w+a*width*(.93+.267*cos(phaseX+j)),u1=x1+en*w1+a*width*(.93+.267*cos(phaseX+j+1));
             const top=strike(j,u0),btm=strike(j+1,u1),q=step(top,btm,t);
             q.y=lerp(top.y,btm.y,travel)+.074+arch*(.103-.079*a+.024*sin(phaseX+6.*a));
             q.addScaledVector(out,.069+arch*(bulge+.05*sin(11*a+phaseX)+.064*sin(j+5.1*t)));
             q.addScaledVector(across,arch*(.069*cos(phaseX+j)-.108*a*width));
             const ix=Q.p.length/3;
             waterB.vert(Q,q,{r:flux*vol*(.58+.53*arch),g:t,b:0},phaseX+a*width,phase0+(flight+glide)*t);
             edgeData.push(a+.5,.34,1,Math.min(1.62,drop*.52));
             direction.push(out.x,out.z);
             catchment.push(lerp(u0,u1,t),phase,.23+.47*drop);
             fast.push(.78+.18*sin(18.*a+phaseX),.67+.31*cos(phaseX+7.*a),.95);
             if(i&&k)Q.i.push(ix-columns-2,ix-columns-1,ix,ix-columns-2,ix,ix-1)
           }
         }
       }
     }
     let n=Math.ceil(w1*5)+2;
     for(let a=0;a<n;a++){
       let u=(a+r())/n-.5,p=step(strike(j,x+u*w),strike(j+1,x1+u*w1),inc);
       p.y=tail?.011:strike(j+1,x1+u*w1).y+.137;
       p.addScaledVector(out,tail?.247:.103);
       if(ch===0||r()<.64)spray(p,tail?1.424:(.345+.698*sqrt(drop)),tail,tail?128:Math.ceil(17+12.2*drop),x1+u*w1,phase+ch*1.67,phase0+flight,drop)
     }
   }
 }
 // Overhanging capstones cross the spill, rather than tiling the full
 // width of every terrace with uninterrupted parallel rims.
 fracturedLips(B,d,rows,strike,across,out,bias);
 seepGarden(B,rows,strike,across,out,d);
 // Keep the flooded track and the signal posts clear of fallen stone.
 for(let q of B.k.values())for(let i=0;i<q.p.length;i+=3){
    let center=path(-q.p[i+2]),x=side*(q.p[i]-center),limit=side<0?5.74:5.08;
    if(x<limit+2.1)q.p[i]=center+side*(limit+Math.log1p(Math.exp((x-limit)*2.68))/2.68)
 }
 for(const rock of B.build(gp,true))stampSpray(rock,rows,strike,across,out);
 const sheet=waterB.build(gp,false)[0];sheet.renderOrder=2;
 sheet.geometry.setAttribute('catchment',new T.Float32BufferAttribute(catchment,3));
 sheet.geometry.setAttribute('discharge',new T.Float32BufferAttribute(fast,3));
 sheet.geometry.setAttribute('strand',new T.Float32BufferAttribute(edgeData,4));
 sheet.geometry.setAttribute('forward',new T.Float32BufferAttribute(direction,2));
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(throwP,3));
 g.setAttribute('impulse',new T.Float32BufferAttribute(throwV,4));g.setAttribute('variance',new T.Float32BufferAttribute(throwSeed,3));
 g.setAttribute('normalToFall',new T.Float32BufferAttribute(normalToFall,2));
 g.setAttribute('lip',new T.Float32BufferAttribute(lipData,4));
 const splatter=new T.Points(g,strikeMist);splatter.renderOrder=3;gp.add(splatter);
 airborneSpray(gp,rows,strike,out,across,d);
 overflowVeins(gp,d,rows,strike,across,out);
 const foot=rows[nb],main=strike(nb,foot.x).addScaledVector(out,.26),other=strike(nb,foot.l).addScaledVector(out,.26);
 outfalls.push({p:main,q:other,w:foot.w,k:foot.k,side,d});falls.push(ctr);
 seed=saved;groveSeed=saveG;
 for(let i=0;i<58;i++)noiseLeaf()
}
