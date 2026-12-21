// At low water the railway stays wet. Reflect the local forest above the
// exposed gauge, break the reflection along the grain of split timber.
const lineSky={value:null},wearMap={value:tex('weathered_planks_rough',true)};
function oilTrack(m,steel){
 m.customProgramCacheKey=()=>steel?'wet-rail':'wet-wood';
 m.onBeforeCompile=s=>{
   s.uniforms.woodWear=wearMap;
   s.uniforms.lineSky=lineSky;
   s.uniforms.algae={value:waveSlope};s.uniforms.river=tideHeight;
   s.vertexShader='varying vec3 trackPoint;\n'+s.vertexShader.replace('#include <begin_vertex>','\n#include <begin_vertex>\ntrackPoint=position;');
   s.fragmentShader='varying vec3 trackPoint;uniform float river;uniform samplerCube lineSky;uniform sampler2D algae,woodWear;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 v=normalize(trackPoint-cameraPosition);
     vec3 n=inverseTransformDirection(normal,viewMatrix);
     vec3 a=texture2D(algae,vec2(trackPoint.x*.26-trackPoint.z*.18,trackPoint.z*.74)).rgb;
     vec3 b=texture2D(algae,trackPoint.xz*vec2(.69,1.67)+.058*a.br).rgb;
     float wet=smoothstep(.23,.72,a.b*.61+b.b*.39+.14);
     float wall=1.-smoothstep(.018,.159,trackPoint.y-river+.021*(a.b-.56));
     float up=smoothstep(.26,.96,n.y);
     float fil=pow(clamp(1.-abs(dot(n,v)),0.,1.),3.);
     vec3 micro=normalize(n+vec3(a.g-.45,.0,b.r-.5)*(.16-.113*wet));
     vec3 light=textureCube(lineSky,reflect(v,micro),1.38).rgb;
     float damp=step(-.68,trackPoint.y)*(1.-step(-.064,trackPoint.y));
     float tin=`+(steel?'1.':'0.')+`;
     vec3 moss=mix(vec3(1.),vec3(.628,.91,.607),smoothstep(.461,.78,b.b*.6+.42*a.b)*(.84-.61*tin));
     float film=wet*(.053+.252*fil)*(.73+.34*tin)*(.3+.70*up);
     vec3 shade=vec3(.021,.026,.019)*(.16+.43*a.b+.33*up)*(.82-.5*tin);
     vec3 wash=outgoingLight*moss*mix(.90,1.37,b.g)+shade;
     wash*=mix(vec3(1.),vec3(.44,.56,.5),wall*.672);
     wash+=film*(light*vec3(.722,.823,.84)+vec3(.041,.064,.059))*(1.-.68*wall);
     // Salt and iron from the clips streak along the grain instead of
      // following the timber as a single glossy rectangle.
      vec3 veins=texture2D(algae,vec2(trackPoint.x*.941,trackPoint.z*4.77)+.03*b.rg).rgb;
      vec3 flecks=texture2D(algae,trackPoint.xz*9.537+.21*veins.bg).rgb;
      float stain=smoothstep(.416,.719,.58*a.b+.32*veins.b+.23*flecks.g);
      float scale=smoothstep(.412,.793,.57*b.b+.32*flecks.r+.33*veins.g);
      float old=smoothstep(.261,.721,.43*veins.r+.243*flecks.b+.42*veins.g);
      float mineral=.41+.6*old+.37*stain;
      float line=smoothstep(.335,.748,.43*b.b+.36*veins.b+.35*flecks.g);
      float grain0=texture2D(woodWear,vMapUv,-.64).g;
      float grain1=smoothstep(.166,.78,.71*grain0+.27*veins.r);
      float grooved=.31+.687*grain1+.073*flecks.b;
      vec3 iron=wash*vec3(.926,.842,.693)*(.82+.313*flecks.g);
      iron=mix(iron,vec3(.114,.051,.021)*(.51+.74*old+.29*veins.b),stain*.68);
      iron+=min(vec3(.637),light)*(.093+.107*fil)*scale*up;
      vec3 wood=wash*(.678+.471*old+.239*scale)*grooved;
      wood+=vec3(.031,.024,.016)*(.381+.826*scale)*(.731+.47*up)*(.47+.57*grain1);
      wood=mix(wood,vec3(.048,.061,.009)*mineral,stain*stain*stain*.343);
      wood+=vec3(.109,.129,.125)*line*line*(.31+.61*fil)*up*(.42+.5*scale)*(.48+.37*grain0);
      vec3 topcoat=mix(wood,iron,tin);
      topcoat*=1.-.38*wall;
      outgoingLight=mix(outgoingLight,topcoat,damp);
     #include <opaque_fragment>
   `)
 }
}
oilTrack(sleeper,false);oilTrack(runningHead,true);
