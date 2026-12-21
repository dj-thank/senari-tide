// Living head of the island darner. The darker spot is a view-dependent
// pseudopupil. The image of the sky is from the river's own environment probe.
function enamelEye(mat){
 const previous=mat.onBeforeCompile;
 mat.customProgramCacheKey=()=>'darner-compound-sunset';
 mat.onBeforeCompile=sh=>{
   previous(sh);
   sh.fragmentShader=sh.fragmentShader
    .replace(/float breed=[\s\S]*?diffuseColor.rgb=spectral[^;]+;/,`
      float breed=step(.65,vColor.g);
      float signEye=2.*step(.34,vColor.r)-1.;
      float spacing=length(fwidth(vMapUv)*vec2(214.,118.));
      float detail=1.-smoothstep(.447,1.54,spacing);
      float cell=mix(.655,max(.07,1.22*diffuseColor.g-.156),detail);
      float phi=vMapUv.x*6.283185;
       float longitude=mix(3.14159265-phi,phi,step(0.,signEye));
      float r=vMapUv.y+.054*sin(longitude*2.1-.4)+.013*cos(vMapUv.y*47.+longitude*3.);
      // The smaller ventral facets look into the dark water, the dorsal
      // facets towards the bright break in the forest.
      vec3 dorsal=mix(vec3(.332,.087,.036),vec3(.083,.168,.146),breed);
      vec3 side=mix(vec3(.215,.266,.082),vec3(.052,.139,.145),breed);
      vec3 stripe=mix(vec3(.211,.102,.041),vec3(.014,.042,.065),breed);
      vec3 ground=mix(vec3(.047,.021,.009),vec3(.012,.028,.033),breed);
      float fan=sin(longitude*4.+3.*r)+.55*sin(longitude*6.-7.*r);
      float cheek=cos(longitude);
       float brim=r+.008*fan+.007*cos(9.*longitude+13.*r);
       float arch=.25*brim+.75*vMapUv.y-.038*sin(cheek*2.91-.611)-.016*cheek;
       float band=smoothstep(.532,.581,arch)*(1.-smoothstep(.586,.629,arch))*
                  smoothstep(.004,.41,sin(longitude))*(1.-smoothstep(.61,.827,abs(cheek-.14)));
       float ink=1.-smoothstep(.007,.039,abs(arch-.635));
       float skyMask=smoothstep(.11,.48,sin(longitude))*(1.-smoothstep(.46,.65,abs(cheek-.08)));
      vec3 spectral=mix(ground,side,smoothstep(.066,.393,brim));
      spectral=mix(spectral,stripe,smoothstep(.39,.533,brim)*(.73+.21*breed));
      spectral=mix(spectral,dorsal,smoothstep(.514,.581,brim));
      spectral+=vec3(.043,.046,.028)*smoothstep(.561,.928,brim);
      spectral*=.97+.074*sin(5.*longitude+11.*r)+.023*sin(31.*longitude+36.*r)+.049*fan;
      spectral=mix(spectral,mix(vec3(.443,.286,.109),vec3(.072,.261,.194),breed),band*.621);
       spectral*=1.-(.723-.38*breed)*ink*skyMask;
       spectral*=.945+.089*sin(21.*longitude+23.8*r)+.051*sin(428.7*r+36.2*longitude);
       // Uneven yellow margin under the blue dorsal field. Capillary pigment
       // follows the small facets around the rear of each eye.
       float fringe=(1.-smoothstep(.016,.043,abs(arch-.313-.017*fan)))*(.61+.39*cheek);
       float ocelli=exp(-pow(abs(arch-.401-.014*fan)*21.,2.))*pow(max(0.,sin(24.*longitude+2.2*r)),4.);
       spectral=mix(spectral,vec3(.415,.277,.059),fringe*.462);
       spectral*=1.-.753*ocelli;
       diffuseColor.rgb=spectral*(.087+1.09*cell);
    `)
    .replace(/float pseudo=pow[\s\S]*?sqrt\(fres\);/,`
      vec3 look=normalize(vd+vec3(.143*signEye,-.079,.008));
      float axis=clamp(dot(normal,look),0.,1.);
      float blind=pow(axis,8.);
      float pupil=pow(axis,31.);
      float darkSpot=pow(max(.0,dot(normal,normalize(vd+vec3(-.231*signEye,-.273,.0)))),33.);
      diffuseColor.rgb*=max(.082,1.-.53*blind-.44*pupil-.25*darkSpot);
      diffuseColor.rgb*=.51+.56*sqrt(fres);
    `)
    .replace('(.077+.328*sheen)','(.036+.213*sheen)')
    .replace('outgoingLight+=diffuseColor.rgb*.096;',`
      vec3 gap=textureCube(forest,reflectionDir,1.31).rgb*skyReturn;
      // Corneal relief brightens small adjacent facets on the sunward
      // side. The darker rim and the moving pseudopupil carry at range.
      vec2 comb=vMapUv*vec2(114.,62.);comb.x+=.5*mod(floor(comb.y),2.);
      float combAA=1.-smoothstep(.27,1.33,length(fwidth(vMapUv)*vec2(114.,62.)));
      vec2 pane=fract(comb)-.5;
      float flatCell=fract(52.982*fract(dot(floor(comb),vec2(.06711056,.00583715))));
      float edgeCell=smoothstep(.33,.53,max(abs(pane.x),abs(pane.y)*.886+abs(pane.x)*.47));
      vec3 rCell=normalize(reflectionDir+combAA*vec3(.049*pane.x,.054*pane.y,.018*flatCell));
      vec3 pinSight=textureCube(forest,rCell,-.41).rgb*skyReturn;
      float darkLine=smoothstep(.06,.273,fres);
      float breakUp=clamp((dot(pinSight,vec3(.264,.656,.08))-.123)*2.37,.0,1.);
      float salt=1.-(edgeCell*.143+.122*(flatCell-.39))*combAA;
      float limbus=1.-smoothstep(.006,.154,fres);
      float dorsalLight=smoothstep(.414,.738,r);
      float glance=pow(clamp(dot(normal,normalize(vd+vec3(-.177*signEye,.285,-.078))),0.,1.),87.);
      outgoingLight*=salt*(.764+.154*darkLine)*(1.-.282*breed*dorsalLight);
      float opening=smoothstep(.068,.71,dot(gap,vec3(.3,.551,.149)));
      float line=pow(max(.0,dot(reflectionDir,normalize(vec3(-.19,.75,.627)))),17.);
      float glimmer=pow(max(.0,dot(reflectionDir,normalize(vec3(-.29,.65,.69)))),98.);
      outgoingLight+=vec3(.812,.948,1.)*(.002+.009*opening)*(.217+.783*topLight)*(.32+.64*cell);
      outgoingLight*=1.-.387*blind;
       float seam=1.-smoothstep(.024,.062,abs(arch-.717-.014*sin(24.*r+5.14*longitude)));
       vec3 pigment=mix(vec3(.183,.126,.073),vec3(.066,.149,.172),breed);
       outgoingLight+=pigment*seam*.246*cell;
       outgoingLight+=min(gap,vec3(.87))*smoothstep(.39,.67,brim)*.031*cell;
      float horizon=1.-smoothstep(.014,.105,abs(reflectionDir.y-.035-.092*sin(7.13*reflectionDir.x+2.5*reflectionDir.z)));
      outgoingLight*=1.-.176*horizon;
      outgoingLight+=min(jungleLight,vec3(.88))*(.007+.027*sheen)*(.33+.86*cell);
      outgoingLight+=vec3(.95,.986,.942)*(.017*line+.68*pow(glimmer,3.4))*(.31+.84*cell)*salt;
             float arc=pow(max(0.,dot(normal,normalize(vd+vec3(-.512*signEye,.249,.031)))),57.);
       float shade=clamp(.44+.364*normal.y-.721*normal.x*signEye,.0,1.);
       outgoingLight+=diffuseColor.rgb*(.084+.057*shade);
       outgoingLight+=min(vec3(1.18),pinSight)*vec3(.034,.042,.047)*shade*(.33+.71*cell)*salt;
       outgoingLight+=vec3(.068,.077,.074)*arc*(.648+.47*cell)*breakUp;
       float spotOpen=smoothstep(.57,.93,breakUp);
       outgoingLight+=min(vec3(.926),pinSight)*(.019+.092*sheen+.026*shade)*(.12+.88*spotOpen)*salt;
       outgoingLight*=.591+.409*darkLine;
       outgoingLight+=vec3(.844,.929,.934)*(.048*glance+.211*pow(glance,4.3))*(.462+.484*spotOpen)*salt;
       outgoingLight*=1.-.29*limbus;
       // A dark compound eye admits light down individual facets. The
       // wax along the cornea has a narrow aperture; avoid reflecting the
       // entire sky dome as a broad white ring on both sides of the head.
       vec3 planeEye=inverseTransformDirection(normal,viewMatrix);
       vec3 lampDir=normalize(vec3(-.518,.774,.373));
       float gainEye=clamp(dot(planeEye,lampDir)*.72+.43,.0,1.);
       float dotEye=max(0.,dot(rCell,lampDir));
       float ae=pow(dotEye,27.)*(.148+.413*cell)+pow(dotEye,187.)*.53;
       float fleck=clamp(.6+.617*(flatCell-.37)*combAA+.29*cell,.2,1.33);
       vec3 glossEye=clamp(pinSight*vec3(.83,.956,.904),0.,1.);
       vec3 tissue=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse;
       float shroud=smoothstep(.082,.837,dot(glossEye,vec3(.211,.701,.088)));
       float facetLimb=.92-.388*limbus;
       float gridMask=salt*(.871+.257*fleck)*facetLimb;
       vec3 enamelBody=tissue*(.994+.13*gainEye)+diffuseColor.rgb*vec3(.106,.134,.117);
       vec3 openingPin=glossEye*(.008+.026*sheen+ae*(.401+.74*shroud));
       enamelBody+=openingPin*fleck;
       enamelBody+=vec3(.005,.019,.017)*cell*(1.-.7*pupil)*dorsalLight;
       enamelBody+=vec3(.713,.922,.983)*pow(dotEye,128.)*.284*(.426+.59*fleck);
       enamelBody*=gridMask;
       // Skylight leaks through two irregular bands in the leaf canopy.
       // Only the unobscured portions can form a strong catch light.
       vec3 lampForest=normalize(vec3(-.208,.73,.645));
       float lens=clamp(dot(rCell,lampForest),0.,1.);
       float flicker=mix(.53,1.17,shroud)*(.626+.783*fleck);
       float sheenPatch=pow(lens,61.)*.075+pow(lens,493.)*.882;
       float tone=pow(lens,19.)*.037*shroud*shroud;
       float skyCrack=clamp(.12+.9*shroud,.0,1.);
       enamelBody+=vec3(.746,.945,1.)*(sheenPatch*flicker*skyCrack+tone)*facetLimb;
       float dip=pow(clamp(dot(normal,normalize(vd+vec3(.212*signEye,.204,-.011))),0.,1.),46.);
       enamelBody*=1.-dip*breed*(.48+.17*flatCell);
       outgoingLight=mix(outgoingLight,enamelBody,.108+.765*breed);
    `)
 }
}
function insectHead(b,fine,index){
 let seal=0x190f0b,tip=index?0x66743e:0x9c6931,line=index?0xa0a34e:0xe9a44b;
 let skin=mat(0xfffff9,null,{map:cuticle,bumpMap:cuticle,bumpScale:.0016,shininess:49,specular:0x53503c});
 facet(skin,'wax');
 const enamel=skin.onBeforeCompile;
 skin.onBeforeCompile=sh=>{
    enamel(sh);
    sh.vertexShader='varying vec3 waxPos;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n waxPos=position;');
    sh.fragmentShader='varying vec3 waxPos;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 region=vec2(waxPos.x+.56*waxPos.z,waxPos.y+.34*waxPos.z);
      vec3 bloom=texture2D(map,region*vec2(2.53,7.522)).rgb;
      vec3 pits=texture2D(map,region*vec2(1.611,2.13)+bloom.rg*.007).rgb;
      float wax=clamp(.49*bloom.g+.86*pits.r-.215,.01,1.);
      float crown=1.-smoothstep(.0,.032,abs(waxPos.y-.042));
      vec3 rLight=textureCube(forest,reflectionDir,2.1).rgb*skyReturn;
      outgoingLight=outgoingLight*(.743+.49*wax)+diffuseColor.rgb*(.118+.115*wax);
      outgoingLight+=smoothstep(.16,.431,bloom.g)*(.016+.181*crown)*rLight*coat;
      #include <opaque_fragment>
    `)
 };
 let rand=localRandom(321+index*147),f=(a,b)=>lerp(a,b,rand());
 b.ell(carina,V(0,.007,.395),[.252,.205,.171],0x1c150d,22,17);
 for(let s of signs){
   const eye=V(s*.129,.090,.442);
   const rot=new T.Euler(.157,-s*.041,.509*s);
   let q=b.get(insectSkin),first=q.p.length;
   b.ell(insectSkin,eye,[.148,.153,.147],index?(s===1?0xd3fc21:0x18fc31):(s===1?0xe00905:0x310905),59,46,rot);
   // The ommatidial field wraps over the vertex with a narrow medial suture.
   for(let n=first;n<q.p.length;n+=3){
      const x=s*q.p[n],y=q.p[n+1],top=smooth((y-.085)/.16);
      const span=sin(2.97*sat((y+.112)/.38));
      const middle=1.-smooth((x-.03)/.114);
      const v=x*(1.-.119*top)-.029*middle*top+.0081*span*smooth(x/.22);
      q.p[n]=s*(.00036+.00018*cos(57*y)+.5*(v+sqrt(v*v+.000115)));
      q.p[n+1]+=.047*(x-.151)*4.285+.009*top*middle-.009*top*smooth(x/.25)+.0012*span*sin(8*y+4.1*x);
      q.p[n+2]+=.01*top*middle+.012*span*smooth(x/.17)
   }
   // The darker margin is inside the reshaped eye so that it cannot
   // separate from the head when the neck swivels.
 }
 // Black vertex, ocelli, and the enamel cap. Each row wraps under the face.
 b.ell(carina,V(0,.172,.476),[.012,.075,.095],0x31271a,13,14);
 b.ell(carina,V(0,.079,.577),[.102,.035,.067],seal,29,18);
 b.ell(ocellus,V(0,.094,.64),[.010,.009,.006],0xffdbc5,14,9);
 b.ell(skin,V(0,.127,.588),[.061,.029,.046],line,17,10);
 b.ell(carina,V(0,.121,.607),[.046,.027,.038],0x271c14,16,10);
 let rows=[
  [.091,.042,.043,seal],[.081,.079,.071,0x221a10],[.065,.101,.087,seal],
  [.057,.109,.092,0x4a2913],[.055,.107,.093,0x735223],
  [.051,.106,.105,line],[.041,.119,.113,line],[.036,.122,.116,line],
  [.031,.124,.118,line],[.026,.125,.117,line],[.022,.127,.116,line],
  [.019,.128,.116,line],[.015,.129,.117,line],
  [-.005,.136,.117,tip],[-.013,.135,.115,tip],[-.016,.134,.109,0x6a421d],
  [-.021,.133,.107,0x331b0c],[-.024,.134,.115,0x5a3514],[-.026,.133,.119,tip],
  [-.046,.134,.118,index?0x94ac72:0xdfb153],[-.065,.127,.113,index?0x849e61:0xc09a45],
  [-.076,.118,.103,index?0x93a45b:0xbd873d],[-.081,.104,.095,0x664824],
  [-.087,.1,.09,0x3d2412],[-.092,.107,.097,0x7a5026],[-.105,.094,.098,0x553115],
  [-.122,.088,.087,0x432613],[-.143,.071,.069,seal],[-.149,.038,.062,seal],[-.156,.001,.025,seal]
 ];
 const face=b.get(skin),segments=b.quick?20:60;
 function ballPoint(y,rad,depth,u){
   let a=sin(u),z=cos(u);
   let dy=y-.007*a*a+.0072*cos(2.*u)*Math.exp(-pow(38*(y+.02),2))+.0104*cos(5.*u)*Math.exp(-pow(58*(y+.076),2))+.002*cos(4*u)-.001*cos(7*u+2*y)+.002*sin(6.*u+y*21.)+.0052*cos(u*4.)*Math.exp(-pow((y+.078)*43,2));
   const fold=.006*cos(2.16*a)*sin(y*43)+.0034*cos(4*u+.25)-.0046*Math.exp(-55*a*a);
   return V(rad*a*1.086,dy,.545+z*depth+max(0,z)*(1.-z)*depth*.73+fold+.0012*sin(11.*u-24*y))
 }
 for(let j=0;j<rows.length;j++){
   let [y,rad,depth,col]=rows[j];
   for(let k=0;k<=segments;k++){
    const u=k*TAU/segments-Math.PI,id=face.p.length/3,vert=ballPoint(y,rad,depth,u);
    let central=.813+.192*cos(2*u)+.114*sin(7*u+45*y)+.071*cos(11*u+47*y);
    central*=1.-.28*Math.exp(-pow(15.*(abs(sin(u))-.52),2)-pow(54*(y-.037),2));
    central*=1.-.37*smooth((abs(sin(u))-.78)/.19);
    const browBand=(1.-smooth((abs(u)-.49)/.16))*smooth((y-.017)/.006)*(1.-smooth((y-.027)/.009));
    const pigment=tint(col,central*f(.969,1.04)).lerp(C(0x1d170e),.964*browBand);
    vert.z+=.004*browBand;
    b.vert(face,vert,pigment,k/segments,j*.029);
    if(j*k)face.i.push(id-segments-2,id-segments-1,id,id-segments-2,id,id-1)
   }
 }
 for(let s of signs){
   // A short jointed antenna grows out of a pale socket on the vertex.
   // Lateral cheek and postgenal groove roll under the head. Pile here
   // breaks up the otherwise ink-black arc below each compound eye.
   const plate=b.get(skin),cols=b.quick?10:24,rowsN=b.quick?5:9;
   const gena=(u,v)=>{
     const a=.63+u*1.66;
     const phi=.44+(.469+.19*cos(u*2.46))*(.11+.963*v)+.144*pow(u,2);
     const f=.938+.096*sin(Math.PI*u)+.024*cos(v*13-.9)*sin(Math.PI*u)+.013*cos(6*a);
     return V(s*.256*sin(a)*cos(phi)*f,-.212*sin(phi)*f+.009,.398+.197*cos(a)*cos(phi)*f)
   };
   for(let j=0;j<=rowsN;j++)for(let k=0;k<=cols;k++){
      let v=j/rowsN,u=k/cols,a=gena(u,v),i=plate.p.length/3;
      let shade=.636*smooth(v*3.6)*(1.-smooth((v-.74)/.26))*sin(u*Math.PI)*(.491+.321*cos(4.*u-1.2)+.213*rand());
      const rusty=C(index?0x243634:0x442616).lerp(C(index?0xa8854d:0xa46e3b),shade);
      b.vert(plate,a,rusty,u*.17,v*.134);
      if(j*k)plate.i.push(i-cols-2,i-1,i,i-cols-2,i,i-cols-1);
      if(rand()<.653)fine.tube(filaments,a,add(a,s*f(.001,.01),-f(.004,.017),f(-.003,.017)),f(.00033,.00114),.00009,rand()>.59?0xc29f6c:0x675233,3)
   }
   let socket=V(s*.085,.074,.626);
   b.ell(ocellus,V(s*.031,.102,.634),[.01,.008,.008],0xeee498,12,9);
   b.ell(skin,socket,[.021,.017,.02],0xa9a473,10,7);
   let base=add(socket,0,.001,.014),mid=add(base,s*.022,.014,.029),join=add(mid,s*.029,.023,.027);
   b.ell(ocellus,base,[.010,.009,.011],0xfff9d1,11,8);
   b.tube(carina,base,mid,.0064,.0035,seal,8);
   b.tube(skin,mid,join,.0039,.0019,0x392413,8);
   b.tube(skin,join,add(join,s*.034,.031,.021),.002,.00013,0x3e2b1d,6);
   let jaw=V(s*.043,-.132,.591);
   b.ell(carina,jaw,[.056,.033,.05],0x342514,19,13,new T.Euler(.16,0,.43*s));
   // Fold the labrum back under the grooved lower rim of the clypeus.
   const upper=V(s*.044,-.098,.628),lower=V(s*.043,-.126,.629);
   b.ell(skin,upper,[.053,.021,.018],0x67462b,25,14,new T.Euler(.18,s*.221,.28*s));
   b.ell(carina,add(upper,0,-.018,.002),[.051,.008,.017],0x271919,22,10,new T.Euler(.24,s*.248,.164*s));
   b.ell(skin,lower,[.048,.024,.031],index?0xb8cb74:0xd9a75b,26,15,new T.Euler(.17,.271*s,.143*s));
   b.ell(skin,add(lower,-s*.027,-.006,.001),[.021,.016,.029],index?0xcacc7b:0xc58e49,15,13);
   for(let j=0;j<60;j++){
     let phi=f(-.31,1.46),theta=f(.68,2.11);
     const p=add(lower,s*.049*sin(phi)*sin(theta),.024*cos(theta)-.003,.033*cos(phi)*sin(theta));
     fine.tube(filaments,p,add(p,s*.006,f(-.008,.001),f(.006,.016)),.00074,.00012,j%3?0xaa7747:0xd7c689,3)
   }
   b.branch(carina,[V(s*.056,.061,.64),V(s*.097,.052,.632),V(s*.135,.007,.606),V(s*.136,-.053,.593)],.006,.0021,0x381f12,6);
   for(let j=0;j<11;j++){
      let a=V(s*f(.024,.076),f(-.12,-.097),.65);
      fine.tube(filaments,a,add(a,s*.009,-.017,.005),.00068,.0001,0x74461b,3)
   }
   b.branch(skin,[add(jaw,s*.03,0,.027),add(jaw,.001,-.018,.051),add(jaw,-s*.043,-.026,.046)],.013,.001,0x27170e,7);
   for(let j=0;j<147;j++){
     let row=rows[5+(rand()*16|0)],u=s*f(.03,1.57),p=ballPoint(row[0],row[1],row[2],u);
     let len=rand()*.012+.0036;
     let q=add(p,len*sin(u),f(-.002,.014)*Math.sign(row[0]),cos(u)*len+.006);
     if(j%4===0)fine.ell(filaments,p,[.0021,.002,.0019],0x5a3416,4,3);
     fine.tube(filaments,p,q,f(.00046,.00092),.000052,j%4?0x765722:0xedc374,3)
   }
   for(let j=0;j<97;j++){
    let u=s*f(.012,1.58),v=ballPoint(f(-.082,-.056),.125,.109,u);
    fine.tube(filaments,v,add(v,.009*sin(u),f(-.012,-.002),.008*cos(u)),.00081,.00012,j%3?0x967e48:0x755525,3)
   }
   for(let j=0;j<62;j++){
    let p=V(s*f(.006,.076),f(.153,.191),f(.431,.515));
    fine.tube(filaments,p,add(p,s*f(-.013,.022),f(.017,.061),.01),.00103,.00015,0xdcc389,3)
   }
 }
}
