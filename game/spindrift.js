// Three different sorts of rebound from the same set of strike points.
// Mist expands horizontally downwind, clumps curl back as a ballistic fan,
// and the heavier beads flash a short streak in the local light. Each group
// samples the launch time of the particular parcel arriving on that ledge.
const sprayWindow={value:810};
const strikeMist=new T.ShaderMaterial({
 uniforms:{salt:{value:waveSlope},upperLight:solarLayers,time:breeze,datum:tideHeight,filmHeight:sprayWindow},
 transparent:true,depthWrite:false,
 vertexShader:solarShader+`
 #include <clipping_planes_pars_vertex>
 uniform float time,datum,filmHeight;
 attribute vec3 variance;
 attribute vec4 impulse,lip;
 attribute vec2 normalToFall;
 varying vec4 stateSpray,waterMotion;
 varying vec2 tangentDrop;
 void main(){
   float dust=smoothstep(.066,.127,variance.y);
   float fog=smoothstep(.368,.631,variance.y);
   float individual=variance.x*117.47;
   float heightScale=smoothstep(.31,2.37,lip.w);
   float period=impulse.y/4.905;
   period=mix(period,max(.183,period*1.41),dust);
   period=mix(period,.827+.47*fract(individual*.761),fog);
   // A few larger parcels kick out a fan of beads at once. All beads
   // from one patch share an epoch, then disperse in air. Use separate
   // clocks on adjacent patches to avoid pulsing the entire foot at once.
   float pack=(1.-step(.059,variance.y))*step(.728,fract(variance.x*11.617));
   float patchPhase=fract(lip.x*.617+lip.z*.413+lip.y*.259);
   float pitch=fract(13.1*patchPhase+.121*lip.y);
   float parcel=(.394+.376*pitch)*(.722+.237*heightScale+.139*impulse.w);
   period=mix(period,parcel,pack);
   float age=fract(time/period+mix(variance.x,patchPhase+.065*variance.x,pack));
   float dt=age*period;
   float departure=time-dt;
   float spread=lip.x;
   float phase=lip.z-departure+lip.y;
   float wave=.57*sin(3.11*phase+spread*3.73+.86*sin(1.624*phase-1.8*spread))
           +.35*sin(6.71*phase-4.6*spread+.7*sin(4.62*spread))+.24*cos(11.37*phase-1.73*spread);
   float surge=smoothstep(-.79,.72,wave);
   float recoil=sin(17.186*departure+individual);
   float snap=.61+.43*surge+.17*recoil;
   vec2 forward=normalToFall;
   vec2 across=vec2(forward.y,-forward.x);
   float side=sin(31.417*departure+13.17*individual);
   float motion=cos(2.41*departure+2.81*spread+.87*sin(departure*1.763));
   float power=mix(.617,1.236,clamp(surge*.74+heightScale*.15+.22+.08*side,.0,1.));
   vec2 v=impulse.xz*(.73+.29*power)+across*(.83*side+.472*motion)+forward*(.161+.372*surge);
   float h=impulse.y*(.887+.127*power+.095*recoil);
   float launch=sin(2.817*departure+5.412*patchPhase+.82*sin(spread*2.55));
   float yaw=sin(13.72*patchPhase+3.277*departure);
   float fanSpeed=(1.77+.63*heightScale+.65*impulse.w+1.17*surge)*(.857+.26*launch);
   vec2 fanVelocity=forward*(fanSpeed+.61*side)+across*(yaw*1.874+side*.89+.427*motion);
   v=mix(v,fanVelocity,pack);
   h=mix(h,4.905*period*(.934+.094*recoil+.06*power),pack);
   vec3 p=position;
   p.y+=impulse.w*datum+.012;
   // Smooth deceleration in the thrown horizontal component. The
   // vertical velocity of the larger drops reverses under gravity.
   float drag=.872+2.44*dust;
   vec2 shift=v*((1.-exp(-drag*dt))/drag);
   vec2 breeze=forward*(.327+.58*motion)+across*(.379+.25*sin(2.81*departure));
   vec2 puff=breeze*dt*(.349+.565*dt)+shift*.497;
   // An expanding eddy in the impact cloud carries the finest sheet.
   // The wind direction stays coherent across the lip. Heavier beads
   // take a lower, faster path and keep their own downward velocity.
   float curl=sin(1.92*departure+spread*2.116+.724*cos(1.313*departure));
   float bankRoll=sin(.941*departure-2.57*spread+4.28*dt);
   float kick=impulse.w*surge;
   puff+=across*(.173*curl*dt+.317*kick*dt*dt)+forward*(.271+.16*curl)*dt;
   p.xz+=mix(shift,puff,fog);
   float loft=heightScale*impulse.w;
   float rise=mix(1.,.87,dust)*h*dt-4.905*dt*dt*(1.-.467*dust);
   float breath=.5+.5*cos(2.01*departure-2.93*spread+motion);
   float vapour=(.076+.154*side+.178*power+.231*loft*breath)*(1.-exp(-4.37*dt))+.211*dt*breath;
   vapour+=smoothstep(.073,.683,dt)*(.121*bankRoll+.25*kick+.061*curl);
   p.y+=mix(rise,vapour,fog);
   vec4 mvPosition=modelViewMatrix*vec4(p,1.);
   float dist=max(.25,-mvPosition.z);
   // The existing distance fade is exactly zero at 55 m. Clip those
   // points before rasterising large, fully transparent mist quads.
   if(dist>=55.){
      stateSpray=vec4(0.);waterMotion=vec4(0.);tangentDrop=vec2(0.);
      gl_PointSize=1.;gl_Position=vec4(2.,2.,2.,1.);
      return;
   }
   vec3 derivative=vec3(v.x*exp(-drag*dt),h-9.81*dt,v.y*exp(-drag*dt));
   vec3 screenV=mat3(modelViewMatrix)*derivative;
   vec2 line=(screenV.xy+screenV.z*mvPosition.xy/dist)*vec2(1.,-1.)/dist;
   float rate=length(line);
   tangentDrop=line/max(.00012,rate);
   float pixelRatio=filmHeight*.5*projectionMatrix[1][1];
   float imageSize=variance.y*pixelRatio/dist;
   float baseR=clamp(imageSize,.94,2.52);
   float stretch=clamp(rate*pixelRatio*mix(.0051,.0089,pack),0.,3.9);
   baseR*=1.+.247*pack;
   float diameter=baseR+stretch;
   float mistWidth=imageSize*(.492+.903*sqrt(age))*(1.+fog*age*(.14+.403*kick));
   gl_PointSize=mix(diameter,clamp(mistWidth,1.15,155.),dust);
   float distanceFade=1.-smoothstep(23.,55.,dist);
   float live=smoothstep(.0,.105,age)*(1.-smoothstep(.44+.068*fog,1.,age));
   float density=variance.z*live*distanceFade*smoothstep(.068,.87,imageSize);
   float vent=.465+.796*surge+.079*motion;
   density*=vent*mix(.888,.642,dust);
   density*=mix(1.,1.12+.781*kick+.31*curl,fog);
   density*=mix(1.077,.88+.15*loft,fog)*(.68+.564*smoothstep(.043,.886,surge));
   density*=mix(1.,.21+1.46*smoothstep(-.48,.77,launch+.317*surge),pack);
   float lit=openSkyAt(p);
   float flick=smoothstep(.66,.983,sin(22.3*dt+47.83*individual+snap*.913));
   stateSpray=vec4(density,dust,fog,lit);
   waterMotion=vec4(individual,age,diameter/baseR,flick);
   gl_Position=projectionMatrix*mvPosition;
   #include <clipping_planes_vertex>
 }`,
 fragmentShader:`
 #include <clipping_planes_pars_fragment>
 uniform sampler2D salt;
 varying vec4 stateSpray,waterMotion;
 varying vec2 tangentDrop;
 void main(){
   #include <clipping_planes_fragment>
   if(stateSpray.x<=0.)discard;
   float dust=stateSpray.y,fog=stateSpray.z,lit=stateSpray.w;
   vec2 uv=gl_PointCoord-.5;
   float n=waterMotion.x,life=waterMotion.y;
   float mask=1.;
   vec3 color=mix(vec3(.412,.546,.561),vec3(.918,.976,.935),lit);
   if(dust>.044){
      uv.y*=.857+.514*fract(n*3.67)+.084*fog;
      uv.y+=.571*uv.x*(fract(n)-.5);
      vec2 seed=vec2(n*.131,life*.274+n*.229);
      vec3 eddies=texture2D(salt,.513*uv+seed).rgb;
      vec3 small=texture2D(salt,1.171*uv-seed*.315+eddies.bg*.097).rgb;
      float hole=dot(eddies,vec3(.121,.167,.712));
      float fringe=dot(small,vec3(.26,.261,.479));
      vec2 cloud=uv+(.17*(eddies.rg-.5)+.103*(small.rg-.5));
      float rim=dot(cloud,cloud)+.186*(.5-hole)+.102*(.512-fringe);
      float billow=.079+1.21*smoothstep(.365,.733,hole*.61+fringe*.43);
      mask=(1.-smoothstep(.012,.219,rim))*billow*(1.-smoothstep(.146,.249,dot(uv,uv)));
      color*=.712+.334*fringe;
   }else{
      vec2 p=vec2(dot(uv,vec2(tangentDrop.y,-tangentDrop.x))*waterMotion.z,dot(uv,tangentDrop));
      float rim=dot(p,p);
      mask=1.-smoothstep(.014,.273,rim);
      mask*=1.-.211*smoothstep(.021,.211,abs(p.y));
      color*=.724+1.438*waterMotion.w+.543*(.5-p.y);
   }
   gl_FragColor=vec4(color,clamp(mask*stateSpray.x,0.,.955));
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`
});
