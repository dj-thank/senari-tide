// The upper valley fans out in three ranges beyond the physical forest.
// Coarser relief stays continuous under the tree-size perturbations; vapour
// pools lower than the ridges. The camera's horizontal offset gives the 
// nearer saddle a small parallax instead of dragging it with the far sky.
if(newStand){
 sky.material.uniforms.rainCloud={value:new T.Vector2()};
 sky.material.uniforms.blueHour={value:0};sky.material.uniforms.flightTime=breeze;
 sky.material.fragmentShader=`
 varying vec3 d;
 uniform sampler2D backcountry;
 uniform vec3 valley;uniform float flightTime,blueHour;uniform vec2 rainCloud;
 // Filter the lattice in its own domain. The upper cloud bank travels slowly
 // overhead, independently of the boat, while the breaks in the mist stay
 // registered to the three distant shorelines.
 float volume(vec2 uv){
   vec2 ij=floor(uv),xy=fract(uv);
   return texture2D(backcountry,(ij+.5+xy*xy*(3.-2.*xy))/256.).r;
 }
 float field(vec2 p){
   mat2 rot=mat2(.831,.556,-.556,.831);
   float t=.442*volume(p);
   p=rot*p*2.121+21.6;t+=.251*volume(p);
   p=rot*p*2.138+24.1;t+=.155*volume(p);
   p=rot*p*2.226-31.7;t+=.093*volume(p);
   p=rot*p*2.053+61.23;t+=.059*volume(p);
   return t;
 }
 float vnoise(vec2 x){return texture2D(backcountry,(x+.5)/256.).r;}
 float hnoise(vec2 p){
   return .47*vnoise(p)+.28*vnoise(p.yx*2.04)+.164*vnoise(p*4.11)+.086*vnoise(p.yx*8.3);
 }
 float timberline(float x,float j,float rate){
   vec2 p=vec2(x,j);
   float leaves=.014*vnoise(p*vec2(rate,8.31))+.0047*vnoise(p*vec2(rate*3.84,2.29));
   return .118*hnoise(p*3.63)+.041*hnoise(p*9.37)+.013*vnoise(p*37.)+leaves;
 }
 vec3 massif(float h,float y,float top,float scale,vec3 c,vec3 air){
   float dif=top-y;
   vec2 p=vec2(h,y)*scale;
   float hummock=hnoise(p*vec2(13.43,17.51));
   float canopy=hnoise(p*vec2(99.9,141.7));
   float grain=vnoise(p*vec2(328.,676.));
   vec2 upland=vec2(p.x+.36*p.y,p.y-.25*p.x);
   float gap=field(upland*vec2(28.,49.)+1.41*hummock);
   float colour=.942+1.07*(canopy-.5)+.413*(grain-.5)+.64*(hummock-.46);
   float gapLight=smoothstep(.293,.774,.62*gap+.22*grain+.31*canopy);
   c*=mix(vec3(.414,.686,.729),vec3(1.47,1.36,.961),gapLight);
   c+=vec3(.044,.064,.021)*smoothstep(.58,.84,gap*canopy+grain*.38);
   float fold=smoothstep(.37,.763,hummock+.274*gap+.143*canopy-.24);
   c*=.631+.491*fold;
   float rim=1.-smoothstep(.0,.026,dif+.018*canopy-.012);
   float layers=(.31+.22*sin(h*9.4+y*18.4)+.47*hummock)*smoothstep(.001,.117,dif);
   float haze=clamp( .136*rim+.32*layers+.49*(1.-smoothstep(.04,.206,y+.046*(hummock-.54))),.0,.96);
   return mix(c*colour,air,haze);
 }
 // Sightline hitting a fixed ring centred halfway down the valley. A linear
 // yaw offset used to squeeze the nearest ridge to a line at the last station.
 float bearing(vec2 sight,float radius){
   vec2 c=vec2(cameraPosition.x,-cameraPosition.z-169.);
   float along=dot(c,sight);
   float travel=sqrt(max(1.,radius*radius-dot(c,c)+along*along))-along;
   vec2 mark=c+travel*sight;
   return atan(mark.x,mark.y);
 }
 void main(){
   vec3 v=normalize(d);float h=atan(v.x,-v.z),y=v.y;
   vec2 gaze=vec2(sin(h),cos(h));
   vec2 q=vec2(h,y);
   float strength=pow(max(0.,dot(v,normalize(vec3(-22.,39.,-21.)))),7.);
   float grey=1.-smoothstep(.17,.5,valley.g);
   vec2 drift=vec2(flightTime*.0024,flightTime*.0004);
   vec2 slope=v.xz/(max(.01,y)+.136)+cameraPosition.xz/1732.;
   vec2 front=slope*1.932+drift+vec2(14.07,.42);
   float macro=field(front*.82);
   vec2 off=vec2(macro,volume(front*1.341+4.31))*.672;
   float middle=field(front*3.56+off+drift*.7);
   float edge=volume(front*28.4+off*2.84);
   float deck=smoothstep(.286,.784,.616*macro+.331*middle+.053*edge+.124*grey);
   float fringe=smoothstep(.26,.593,macro+.39*(middle-.5))*(1.-deck);
   float sunScatter=1.-smoothstep(.16,.84,y);
   float temp=smoothstep(.147,.843,y);
   vec3 blue=mix(vec3(.537,.718,.802),vec3(.086,.245,.467),temp);
   vec3 overcast=mix(vec3(1.28,1.334,1.294),vec3(.318,.403,.477),deck*(.754+.246*grey));
   vec3 c=mix(blue,overcast,smoothstep(.076,.448,deck+.112*grey));
   c+=vec3(.488,.489,.446)*fringe;
   c=mix(c,vec3(.515,.733,.783),.167*grey);
   c*=.84+.22*sunScatter;
   c+=vec3(1.,.898,.631)*strength*(.415+1.32*(1.-deck));
   c=mix(c,vec3(.779,.836,.864),.78*(1.-smoothstep(.047,.354,y)));
   vec3 air=mix(valley,vec3(.662,.736,.777),.27);
   float u=bearing(gaze,1282.),z=bearing(gaze,539.),k=bearing(gaze,332.);
   float hill1=.183+.056*cos(4.1*u+1.4)+.027*sin(16.7*u-.923)+timberline(u,3.19,111.);
   float hill2=.112+.056*cos(6.39*z-2.2)+.013*sin(13.2*z)+timberline(z,14.48,93.);
   float hill3=.025+.042*sin(8.63*k-.83)+.011*cos(24.6*k)+timberline(k,22.1,57.);
   vec3 sun=vec3(.224,.197,.143)*strength;
   vec3 farC=massif(u,y,hill1,1.4,vec3(.106,.175,.189),air);
   c=mix(c,mix(farC,air,.449)+sun,1.-smoothstep(hill1-.003,hill1+.002,y));
   vec3 midC=massif(z,y,hill2,1.,vec3(.081,.142,.134),air);
   c=mix(c,mix(midC,air,.327)+sun*.68,1.-smoothstep(hill2-.003,hill2+.002,y));
   vec3 nearC=massif(k,y,hill3,.693,vec3(.045,.099,.063),air);
   c=mix(c,mix(nearC,air,.198)+sun*.46,1.-smoothstep(hill3-.002,hill3+.002,y));
   c=mix(c,valley,.8*(1.-smoothstep(.028,.136,y)));
   if(rainCloud.x>.005){
     float shroud=clamp(.16+.54*macro+.531*middle+.097*edge,0.,1.);
     float high=smoothstep(hill1-.073,hill1+.14,y);
     vec3 cap=mix(vec3(.326,.52,.638),vec3(.049,.104,.174),shroud);
     cap+=.42*vec3(.61,.792,1.)*(rainCloud.y+.31*fringe)*(1.-.613*deck);
     float slit=exp(-abs(y-.19)*13.)*(1.-smoothstep(-.35,.62,v.x));
     cap+=slit*vec3(.562,.263,.076)*(1.-.593*deck);
     c=mix(c,mix(c*vec3(.48,.701,.84),cap,high),rainCloud.x);
   }
   if(blueHour>.5){
     float moon=distance(v,normalize(vec3(.182,.294,-1.)));
     vec3 colour=mix(vec3(.014,.040,.083),vec3(.101,.233,.33),.92*sunScatter);
     float cloud=clamp(.74*deck+.221*middle+.12*edge,0.,1.);
     colour*=.926-.79*cloud;
     colour+=vec3(.13,.255,.361)*(.26+.74*fringe)*exp(-moon*6.27);
     colour+=vec3(.536,.787,.931)*(1.-smoothstep(.024,.028,moon))*(1.-.843*cloud);
     float skyline=smoothstep(hill1-.002,hill1+.003,y);
     vec3 foothills=mix(valley,vec3(.012,.039,.057),.93*(1.-smoothstep(hill3-.02,hill1+.02,y)));
     c=mix(foothills,colour,skyline);
   }
   gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`
}
