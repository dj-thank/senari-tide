// Old clear lacquer over warm cast metal. Avoid stretching large tiled paint
// maps over the cylindrical covers. Scratches and oxidation stay in local space.
function salting(m,key,sheen=1.){
 m.customProgramCacheKey=()=>key;
 m.onBeforeCompile=s=>{
   s.uniforms.lightWell=envLens;s.uniforms.skyReturn=skyReturn;
   s.uniforms.filmSalt={value:waveSlope};
   s.uniforms.oily={value:tex('rusty_metal_04_diff')};
   s.vertexShader='varying vec3 metalP;\n'+s.vertexShader.replace('#include <begin_vertex>','\n#include <begin_vertex>\nmetalP=position;');
   s.fragmentShader='varying vec3 metalP;uniform samplerCube lightWell;uniform float skyReturn;uniform sampler2D filmSalt,oily;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
     vec2 UVm=vec2(metalP.x+.561*metalP.z,metalP.y+.837*metalP.z);
     vec3 a=texture2D(filmSalt,UVm*2.622).rgb;
     vec3 b=texture2D(filmSalt,UVm*13.92+.131*a.rg).rgb;
     vec3 c=texture2D(oily,UVm*3.267+.113*a.rg).rgb;
     vec3 etch=texture2D(filmSalt,UVm*vec2(27.81,41.294)+b.rg*.073).rgb;
     float pits=smoothstep(.601,.766,.397*b.b+.293*a.r+.351*etch.b+.146*b.g);
     float spot=smoothstep(.643,.811,.45*b.b+.165*a.r+.374*a.b+.113*etch.g);
     float nick=smoothstep(.421,.812,.35*etch.r+.43*b.r+.31*max(c.r,c.g));
     float dull=clamp(.193+.24*pits+.298*spot+.317*a.b-.184*nick,.0,1.);
     vec3 n=inverseTransformDirection(normal,viewMatrix);
     vec3 N=normalize(n+(b.gbr-.5)*.154+(etch.rgb-.5)*.069);
     vec3 V=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
     vec3 R=reflect(-V,N);
     vec3 light=textureCube(lightWell,R,1.41+2.253*dull).rgb*skyReturn;
     float grazing=pow(clamp(1.-dot(V,N),.0,1.),3.31);
     float bounce=.14+.96*grazing;
     vec3 base=outgoingLight*(.672+.225*b.r+.174*a.g+.186*etch.b);
     float mass=`+Number(sheen).toFixed(3)+`;
     vec3 paint=mix(base,base*.354+c*vec3(.267,.131,.078),min(1.,.751*pits+.742*spot));
     vec3 patina=mix(vec3(.061,.099,.087),vec3(.073,.048,.025),b.r);
     paint=mix(paint,patina*(.387+1.18*c.g),.449*smoothstep(.481,.886,spot+.222*etch.g));
     vec3 coat=mix(vec3(.791,.885,.871),normalize(max(vec3(.012),diffuseColor.rgb)),.523);
     vec3 sky=light*coat*(.234+.79*grazing+.173*nick);
     float sun0=pow(max(0.,dot(R,normalize(vec3(-.396,.862,-.51)))),43.)*.291;
     float tr=1.-.659*spot-.229*pits;
     outgoingLight=paint*(.893+.187*a.b)+mass*tr*(sky+sun0*vec3(1.,.852,.634)+.137*nick*coat);
     outgoingLight+=.018*grazing*coat;
     `+(key==='lampBrass'?`
     // Copper cover. Salt accumulates behind the rolled seams. Burnished
     // wear is confined to raised lips that a hand or a cloth can reach.
     vec3 p0=metalP-vec3(.45,.784,-2.398);
     float r0=length(p0.xz);
     vec2 wrap0=vec2(atan(p0.x,p0.z)*.19,p0.y);
     vec3 rain=texture2D(filmSalt,wrap0*vec2(6.43,1.71)+a.bg*.071).bgr;
     float seamD=min(min(abs(p0.y-.253),abs(p0.y-.275)),min(abs(p0.y-.059),abs(p0.y-.32)));
     float flangeD=min(min(abs(p0.y-.047),abs(p0.y-.364)),abs(p0.y+.043));
     float lip=max(smoothstep(.170,.179,r0),1.-smoothstep(.0,.006,flangeD));
     float under=1.-smoothstep(.0,.011,seamD);
     float setIn=1.-smoothstep(.003,.022,abs(r0-.085));
     under=max(under,setIn*(1.-smoothstep(.004,.018,abs(p0.y-.33))));
     float oxide=smoothstep(.486,.685,.51*rain.x+.156*b.b+.213*etch.b+.193*a.r+.167*under);
     float damp=(.68+.32*rain.b)*clamp(oxide-.62*lip,0.,1.);
     vec3 metalTint=outgoingLight*vec3(.745,.516,.417)*(.72+.44*rain.g);
     metalTint=mix(metalTint,vec3(.013,.069,.052)*(.238+1.3*rain.y)+.043*light,damp*.937);
     outgoingLight=mix(metalTint,outgoingLight*vec3(.97,.81,.576)+sky*.152,lip*(.55+.36*etch.r));
     outgoingLight*=1.-.631*under;
     `:key==='coverOil'?`
     // Powder darkens the forward louvres. A narrow polished track is
     // visible only on the lid rails and on the shoulders of each screw.
     vec2 lid=vec2(abs(metalP.x),metalP.z);
     float onLid=smoothstep(.062,.101,metalP.y)*(1.-smoothstep(.114,.119,metalP.y));
     vec3 rub=texture2D(filmSalt,metalP.xz*vec2(89.3,6.93)+.048*a.rg).rgb;
     vec3 grain=texture2D(oily,metalP.xz*3.107+metalP.yy*.757).rgb;
     float row=min(abs(lid.y+.134),min(abs(lid.y-.017),abs(lid.y-.168)));
     float ring0=length(vec2(lid.x-.077,row));
     float rail0=1.-smoothstep(.0017,.0051+.001*etch.b,min(abs(lid.x-.088),abs(lid.x-.055)));
     float polish=(.22+.81*rail0)*smoothstep(.38,.687,.411*rub.b+.382*b.r+.419*etch.g);
     float washer=1.-smoothstep(.006,.0175,ring0+.003*(rub.b-.5));
     float seam=1.-smoothstep(.043,.062,abs(lid.y+.065));
     float soot=seam*(1.-smoothstep(.012,.027,abs(lid.x-.073)))*(.381+.53*b.g+.337*rub.b);
     float slideShade=1.-smoothstep(.002,.015,abs(lid.x-.054));
     float rimSalt=smoothstep(.475,.79,.461*rub.b+.496*etch.r+.339*a.g);
     float scar=1.-smoothstep(.00015,.0007,abs((lid.x-.058)+.377*(lid.y-.112)));
     scar*=(1.-smoothstep(.017,.039,abs(lid.y-.079)))*smoothstep(.322,.566,etch.g);
     vec3 oldPaint=outgoingLight*(.61+.36*rub.g+.486*grain.r+.134*a.b);
     oldPaint*=1.-min(.81,.69*washer+.53*soot+.437*slideShade);
     oldPaint+=vec3(.41,.374,.284)*(.33*scar+.381*polish*rimSalt);
     oldPaint+=light*pow(max(.0,1.34*rub.r-.47),4.)*.217;
     outgoingLight=mix(outgoingLight,oldPaint,onLid);
     `:key==='beltBrass'?`
     float seat=1.-smoothstep(.009,.028,abs(metalP.z-.025));
     float specB=pow(max(0.,dot(R,normalize(vec3(.11,.98,-.21)))),6.);
     float copper=1.-smoothstep(-.032,-.029,metalP.z);
     vec3 grain=texture2D(filmSalt,metalP.xz*vec2(47.,6.3)).rgb;
     outgoingLight=outgoingLight*mix(vec3(.61,.522,.379),vec3(.58,.285,.171),copper)
       *(.63+.512*grain.b)*(1.-.63*seat)+.23*specB*vec3(1.,.895,.68);
     `:key==='enamel'?`
     float canopy0=1.-smoothstep(.197,.228,length(metalP.xy-vec2(-.046,.014)));
     float skirt0=smoothstep(.145,.237,metalP.y);
     float panel0=smoothstep(.089,.126,metalP.z)*(1.-smoothstep(.142,.201,metalP.z));
     float scuff0=smoothstep(.55,.77,b.g*.51+etch.b*.43+a.b*.17);
     float salt0=smoothstep(.28,.325,abs(metalP.x));
     outgoingLight=mix(outgoingLight,vec3(.202,.172,.126)*(.32+.53*a.r)+sky*.246,scuff0*salt0*.836);
     outgoingLight*=1.-panel0*min(.87,.831*skirt0+.66*canopy0);
     `:"")+`
     #include <opaque_fragment>
   `)
 };
 return m
}
const brass=salting(metal(0xd9aaa1,40,{specular:0x827262,bumpMap:tex('rusty_metal_04_diff'),bumpScale:.0063}),'lampBrass',.658);
const lampCrystal=metal(0x91c5ae,76,{emissive:0x09241e,specular:0xa2cec3});
lampCrystal.customProgramCacheKey=()=>'harbourGlass';
lampCrystal.onBeforeCompile=s=>{
 s.uniforms.reflectedShore=envLens;s.uniforms.saltDots={value:waveSlope};
 s.vertexShader='varying vec3 bulge;\n'+s.vertexShader.replace('#include <begin_vertex>','\n#include <begin_vertex>\nbulge=position-vec3(.45,.784,-2.398);');
 s.fragmentShader='varying vec3 bulge;uniform samplerCube reflectedShore;uniform sampler2D saltDots;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 n=inverseTransformDirection(normal,viewMatrix);
    vec3 V=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
    float u=atan(bulge.x,bulge.z);
    vec3 fine=texture2D(saltDots,vec2(.437*u,bulge.y*8.178)).rgb;
    float g=clamp(1.-abs(dot(n,V)),.0,1.);
    float band=smoothstep(.075,.119,bulge.y)*(1.-smoothstep(.216,.239,bulge.y));
    vec3 R=reflect(-V,normalize(n+.038*(fine.grb-.5)));
    vec3 window=textureCube(reflectedShore,R,.618).rgb;
    float flange=pow(max(0.,cos(386.*bulge.y+1.7)),2.);
    float lit=.47+.44*band+.081*fine.g;
    float posts=1.-.29*pow(max(0.,cos(9.*u-1.312)),10.);
    float ripple=.63+.293*smoothstep(-.62,.92,n.y)+.12*fine.r;
    // A recessed amber burner seen through green Fresnel glass. Grazing
    // reflections move with both the camera and the curved barrel of the lens.
    float lateral=sin(u+.184+.083*V.x+.065*band+.046*n.y);
    float gate=smoothstep(.091,.138,bulge.y)*(1.-smoothstep(.203,.236,bulge.y));
    float core=exp(-pow(abs(lateral)*6.02,2.2)-pow(abs(bulge.y-.17)*27.,2.));
    float mantle=(1.-smoothstep(.185,.232,abs(lateral)))*gate;
    vec3 glass=mix(vec3(.002,.008,.006),vec3(.021,.123,.078),(.24+.5*band)*(.64+fine.g*.45));
    vec3 glow=vec3(.194,.086,.023)*mantle+vec3(.81,.643,.234)*core;
    float wire=smoothstep(.52,.76,cos(10.*u-.34))*smoothstep(.22,.3,abs(lateral));
    float facet=pow(max(.0,sin(7.61*u-.64)),13.);
    outgoingLight=(glass+glow)*lit*(.44+.56*ripple)*(1.-.68*flange)*(1.-.71*wire);
    outgoingLight+=window*(.072+.46*pow(g,2.2)+.39*flange+.32*facet)*(.46+.58*fine.b);
    outgoingLight+=vec3(.51,.834,.727)*(.081*facet+.039*flange)*(.21+.79*band);
    outgoingLight*=posts;
    #include <opaque_fragment>
 `)
};
function turnedRing(B,m,c,R,r,colour,axis,links=68,lobes=9){
 const Q=B.get(m),X0=axis===Z?X:Z,Y0=axis===Z?Y:X;
 let first=Q.p.length/3;
 for(let j=0;j<=links;j++){
   const u=j/links,k=TAU*u;
   const ray=V().addScaledVector(X0,cos(k)).addScaledVector(Y0,sin(k));
   for(let a=0;a<=lobes;a++){
     const h=a/lobes*TAU;
     const p=c.clone().addScaledVector(ray,R+r*cos(h)).addScaledVector(axis,r*sin(h));
     B.vert(Q,p,tint(colour,.854+.096*cos(h)+.063*cos(k*7.)),u,a/lobes);
     if(a*j){
       const b=first+j*(lobes+1)+a;Q.i.push(b-lobes-2,b-1,b,b-lobes-2,b,b-lobes-1)
     }
   }
 }
}
