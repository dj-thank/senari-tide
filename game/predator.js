// 灯蛉の口器。Latchers pull with two hinged blades. The armoured
// morph grows a pair of horn shields which part during a charge.
const hunt=(()=>{
 const dry=0x432119,shell=0x1c1210,lip=0x5c170e,brass=0xcf8839;
 const rind=mat(0xfff9ed,null,{map:cuticle,shininess:55,specular:0x453428,bumpMap:cuticle,bumpScale:.0028});
 facet(rind,'blade');
 // The inside of the mouth is shaded from the sky even on a sunny
 // stretch. Corrugated folds and a wet lip catch narrow highlights.
 const palate=mat(0xf1b18e,null,{map:cuticle,bumpMap:cuticle,bumpScale:.00146,shininess:39,specular:0x24100c,emissive:0x170403});
 const enamel=rind.onBeforeCompile;
 rind.onBeforeCompile=sh=>{
   enamel(sh);
   sh.vertexShader='varying vec3 cutP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncutP=position;');
   sh.fragmentShader='varying vec3 cutP;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
     vec2 field=vec2(cutP.x+.807*cutP.z,cutP.y+.377*cutP.z);
     vec3 shellGrain=texture2D(map,field*vec2(4.5,2.81)).rgb;
     vec3 ivory=texture2D(map,field*vec2(17.2,23.3)+shellGrain.rb*.12).rgb;
     float old=clamp(.47*shellGrain.g+.89*ivory.r-.3,.0,1.);
     float dark=1.-smoothstep(.32,.806,shellGrain.r*.61+ivory.g*.69);
     vec3 nut=outgoingLight*(.623+.55*old+.12*shellGrain.r);
     nut=mix(nut,nut*vec3(.342,.259,.182),.47*dark);
     float groove=smoothstep(.181,.666,.5*shellGrain.g+.52*ivory.r);
     float sideLight=pow(clamp(dot(reflectionDir,normalize(vec3(-.36,.871,.386))),.0,1.),83.);
     outgoingLight=nut*(.746+.31*groove)+diffuseColor.rgb*(.207+.138*old)+jungleLight*(.013+.134*sheen)*old;
     outgoingLight+=vec3(.941,.858,.711)*sideLight*coat*(.16+.281*groove);
     outgoingLight+=vec3(.077,.043,.016)*pow(1.-groove,4.)*max(0.,normal.y);
     #include <opaque_fragment>
   `)
 };
 const flame=new T.MeshPhongMaterial({color:0x942f10,emissive:0xb22707,emissiveIntensity:.494,shininess:50,map:shellTex,bumpMap:shellTex,bumpScale:.0017});
 // A paired red sac is revealed between the closing palps. A dark
 // wet furrow splits the lobes. The glow is in the membranes, not a
 // glass sphere, and does not light the back of the entire animal.
 flame.customProgramCacheKey=()=>'lumen.8';
 flame.onBeforeCompile=sh=>{
   sh.vertexShader='varying vec3 gillP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ngillP=position;');
   sh.fragmentShader='varying vec3 gillP;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 g=gillP;
     float track=g.x+.084*sin(g.y*3.83)+.063*g.z-.093*g.y;
     float channel=1.-smoothstep(.026,.121,abs(track));
     float f=g.y*18.33-3.02*abs(track)+.54*sin(11.*g.y+3.02*g.x);
     float crease=.5+.5*cos(f);
     float thin=pow(crease,4.93)*smoothstep(.02,.39,abs(track));
     float light=pow(max(0.,1.-dot(g.xy,g.xy)*.72),1.043);
     float wet=pow(max(0.,dot(normal,normalize(vec3(-.574,.528,.699)))),84.);
     vec3 tissue=mix(vec3(.128,.005,.001),vec3(1.118,.093,.011),light*(.826+.14*crease));
     tissue*=1.-.663*thin;tissue*=1.-.793*channel;
     outgoingLight=outgoingLight*.192+tissue+wet*vec3(1.41,1.02,.76);
     #include <opaque_fragment>
   `)
 };
 const hinge=V(.111,-.084,.314),mouth=V(0,-.138,.395),up=V(0,.013,.389);
 // Use local coordinates relative to the head pivot. All compartments on
 // the same side share their material, skeleton and geometry between shots.
 function jaws(s,variant){
    const o=group(null),b=new Bucket(),r=localRandom((s+4)*7389+variant);
    const red=variant?0x865025:0xa94e1d;
    const path=arcC(V(.0,0,0),V(s*.051,-.023,.068),V(s*.076,-.083,.126),V(s*.059,-.156,.168),
                    V(-s*.015,-.209,.195),V(-s*.099,-.233,.196+s*.009),V(-s*.178,-.18+s*.011,.167+s*.018));
    function width(u){return .061*pow(1.-u,.849)*(.914+.228*sin(4.*u)+.042*cos(21.2*u))+.00046}
    sliced(b,rind,path,width,(u,a)=>{
       const ridge=.5+.5*sin(a*3.3+.336+2.*u);
       const c=C(shell).lerp(C(red),.16+.74*(1.-smooth((u-.09)/.428)));
       c.lerp(C(0xd3a366),.17*smooth((u-.78)/.2)+.071*pow(ridge,7));
       return c.multiplyScalar(.481+.509*ridge+.148*r())
    },19,27,.685,.055);
    b.ell(rind,V(s*.012,-.007,.014),[.054,.058,.061],dry,11,8);
    b.ell(rind,V(s*.036,.009,.017),[.035,.036,.042],0x251c15,10,8);
    b.ell(rind,V(s*.058,.016,.031),[.019,.014,.022],brass,8,6);
    // Growth ridges and worn, irregular inner hooks.
    // Taper and spacing follow the inward teeth and separate basilar brush
    // of a tiger beetle. The long tip crosses just behind its opposite.
    for(let [u,len,thickness,hook] of [[.187,.079,.023,.008],[.277,.087,.019,.019],[.38,.091,.025,.007],[.53,.097,.020,-.004]]){
       u+=s*.008;let p=path.getPoint(u);
       const to=add(p,-s*len,.002+(u-.2)*.136+hook,.007+s*.006);
       const mid=step(p,to,.6);mid.z+=.0098;mid.y-=.007;
       const curve=arcC(p,mid,to);
       sliced(b,rind,curve,v=>thickness*(1.-v)*(.93+.2*sin(5*v))+.00039,(v,phi)=>{
          let c=C(0x1e1410).lerp(C(0x74431e),.25+.63*v);
          return c.multiplyScalar(.64+.3*cos(2.*phi+.1)+.13*r())
       },10,9,.79,.013)
    }
    for(let j=0;j<51;j++){
       const u=.068+r()*.176,point=path.getPoint(u);
       point.x-=s*.037;point.y+=.039*(r()-.5);point.z+=.021*(r()-.5);
       const tail=add(point,-s*(.024+r()*.051),-.019+.039*r(),-.022-.024*r());
       b.tube(rind,point,tail,.00132,.0002,j%3?0x886340:0x503819,3)
    }
    for(let j=0;j<17;j++){
       let t=.271+.46*r(),p=path.getPoint(t);p.x+=s*width(t)*.829;
       b.tube(rind,p,add(p,s*(.013+r()*.016),-.018+r()*.028,.037+r()*.028),.0018,.00014,0x563420,4)
    }
    for(let j=0;j<3;j++){
       let stripe=[];for(let k=0;k<13;k++){
         const u=.084+k*.045,p=path.getPoint(u);
         p.x+=s*width(u)*(.12+.298*j);p.z+=width(u)*(.808-.104*j);stripe.push(p)
       }
       b.branch(rind,stripe,.0032,.0004,j===1?0xcd8f37:0x482811,4)
    }
    b.build(o,false);o.position.copy(hinge);o.position.x*=s;return o
 }
 function helmet(s,variant){
    const o=group(null),b=new Bucket(),r=localRandom(5376+variant*27+s);
    const path=arcC(V(s*.054,-.002,-.073),V(s*.112,.031,-.015),V(s*.154,.112,.031),V(s*.179,.199,.041),V(s*.153,.296,.093),V(s*.092,.33,.181));
    const brass=variant?0xb4602e:0xbc7129;
    sliced(b,rind,path,u=>(.066+.032*sin(5*u))*pow(1-u,.57)+.0002,(u,a)=>C(0x261d1a).lerp(C(brass),
       .365*pow(max(.01,sin(6.8*u+.17*cos(a))),1.42)+.225*pow(abs(sin(4*a+.3)),16)+.068*r()),16,27,.649,.053);
    for(let j=0;j<3;j++){
       const curve=[];
       for(let k=0;k<9;k++){
          let u=k/8,sp=sin(u*Math.PI),p0=V(s*(.056+.156*sp-.006*j),.080+.095*u+.017*j,.157-.126*u-.013*j);
          curve.push(p0)
       }
       sliced(b,rind,arcC(...curve),u=>(.004+.023*pow(sin(Math.PI*u),.55))*(1.-.18*u),u=>C(j===2?0x935129:0x372419).lerp(C(0x1c1009),.593*u),10,17,.96,.081)
    }
    for(let j=0;j<5;j++){
      const q=path.getPoint(.18+.087*j);
      const tip=add(q,s*(.094+.019*r()),.093+.051*r(),-.062+.021*r());
      b.tube(rind,q,step(q,tip,.63),.037,.018,0x522914,9);
      b.tube(rind,step(q,tip,.63),tip,.018,.0003,0x241916,8)
    }
    b.build(o,false);o.position.set(.076*s,-.009,.185);return o
 }
 function throat(variant){
    const o=group(null),b=new Bucket();
    const grain=localRandom(79031+variant*323);
    // Recessed, striated palate. The ridges sit in shadow between the blades.
    const pal=b.get(palate),n=48,jawcols=19;
    const sp=(a,z)=>{
      let x=sin(a),y=cos(a);
      const rip=.93+.051*sin(a*4.+z)+.055*cos(a*7.3-z*5.2)+.059*sin(3*a-.21);
      const g=.153+.837*z+.221*sin(z*2.75);
      return V(x*(.071+.025*y)*g*rip+.005*sin(7.*z),-.133+y*.105*g*rip,.386+.095*sin(z*2.37)+.006*cos(a*12.+z*7.6)*g-.012*y*y+.008*sin(32.*z+sin(a*3.))*g);
    };
    for(let j=0;j<=jawcols;j++)for(let k=0;k<=n;k++){
      const z=j/jawcols,a=k/n*TAU,idx=pal.p.length/3;
      const col=C(0x180b08).lerp(C(0x731608),(.56+.12*sin(a*5.3))*(1.-z)).lerp(C(0x39190e),pow(z,2));
      b.vert(pal,sp(a,z),col,k/n,.83*z);
      if(j*k)pal.i.push(idx-n-2,idx-n-1,idx,idx-n-2,idx,idx-1)
    }
    b.ell(palate,V(0,-.145,.381),[.106,.129,.022],0x280601,22,14);
    for(let j=0;j<13;j++){
       let a=TAU*(j+.135)/13;
       const rib=arcC(sp(a,.05),sp(a+.039,.229),sp(a-.053,.431),sp(a+.034,.642));
       sliced(b,palate,rib,u=>.0031+.002*sin(Math.PI*u),u=>C(j%4===2?0x8b311d:0x6c2213).multiplyScalar(.593+u*.583),6,10,.571,.046)
    }
    for(let k=0;k<15;k++){
       const a=k*TAU/15+.076*sin(11.3*k);
       const p=sp(a,.76),f=sp(a,.39),q=add(f,-.014*sin(a),-.019*cos(a),.043+.027*sin(42.74*k));
       p.z+=.003;
       const mid=step(p,q,.517);mid.z+=.011+.006*abs(cos(a));
       q.z-=.009;q.y+=.004*sin(a*6.);q.x+=.006*cos(a*5.1);
       const line=arcC(sp(a,.94),p,mid,q),g=.0046+.006*(k%3===0)+.00221*grain();
       sliced(b,rind,line,u=>.0003+g*pow(1.-u,.73),u=>C(0x37110c).lerp(C(k%3===0?0xcc8945:0x996933),.18+.822*u),9,10,.86,.048)
    }
    for(let s of signs){
       let chain=[V(s*.106,-.092,.357),V(s*.062,-.073,.386),V(s*.032,-.067,.403),V(0,-.071,.404)];
       b.branch(rind,chain,.020,.007,0x3f1c10,7);
       for(let j=0;j<4;j++){
         let p=V(s*(.024+.025*j),-.069-.006*j,.407-.008*j);
         b.branch(rind,[p,add(p,-s*.013,-.026,.014),add(p,-s*.016,-.033,.011)],.0112,.0003,j===3?0xd99d54:0x91633c,6)
       }
       for(let j=0;j<7;j++){
         const v=(j-3)*.316;
         let p=V(s*(.032+.007*cos(v*1.85)+grain()*.005),-.109-.0151*j+.005*(grain()-.5),.419-.009*abs(v));
         const arch=arcC(p,add(p,.022*s,-.006+.007*v,.003+.007*grain()),add(p,.037*s,-.009,-.002),
             add(p,s*(.056-.012*v*v),-.003+.012*v,-.027));
         sliced(b,palate,arch,u=>.002+.0067*sin(.54+u*2.37),u=>C(j%3?0x86281c:lip).multiplyScalar(.42+.61*sin(u*3.13)),6,7,.702,.13);
         for(let h=0;h<5;h++){
            const root=arch.getPoint(.57+.37*grain());
            const end=add(root,-s*(.019+.026*grain()),.024*(grain()-.53),.022+.021*grain());
            const mid=step(root,end,.57);mid.z+=.006;
            b.branch(rind,[root,mid,end],.0013,.00023,h%2?0xb78245:0x592816,3)
         }
       }
       const brow=arcC(V(0,.011,.367),V(.066*s,.018,.355),V(.121*s,.046,.331),V(.194*s,.095,.287),V(.25*s,.131,.24),V(.278*s,.141,.131));
       sliced(b,rind,brow,u=>.008+.013*sin(Math.PI*u),(u,a)=>C(0x221711).lerp(C(variant?0xc19641:0xc3561c),.51*pow(abs(cos(2*a)),8)),9,13,.84,.06);
    }
    b.build(o,false);return o
 }
 const moulds=[0,1].map(v=>({j:signs.map(s=>jaws(s,v)),sh:signs.map(s=>helmet(s,v)),base:throat(v)}));
 const fruit=new T.SphereGeometry(1,27,21);
 const pos=fruit.attributes.position;
 for(let i=0;i<pos.count;i++){
   let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
   const groove=1.-smooth((abs(x+.078*sin(3.86*y)-.069*y)-.028)/.221);
   const crimp=sin(y*18.33+.57*sin(12.*y)-3.*abs(x));
   pos.setXYZ(i,x*(.962+.173*y+.085*crimp)+.078*y,y,z*(.967-.25*groove+.047*crimp))
 }
 fruit.computeVertexNormals();
 function attach(o){
   const a=o.userData,m=moulds[a.variant];
   const add=g=>{const box=g.clone();a.neck.add(box);return box};
   a.jaws=m.j.map(add);a.horns=m.sh.map(add);a.base=add(m.base);
   a.gland=mk(fruit,flame,a.neck,false,false);
   a.gland.position.set(0,-.148,.429);
   a.scent=shine(a.neck,V(0,-.149,.49),0xff4716,.318,.09);
   a.form='hunter';
   reset(o,'hunter')
 }
 // The rail specialist has two ribbed wing cases and a pair of hinged
 // cheek shields. Ridges fade toward the tapered end and ochre follows the
 // outer lip. Reuse one pair of shells across all three catches.
 let cases=null;
 const stormEye=insectSkin.clone();
 stormEye.customProgramCacheKey=()=>'water-tiger';
 stormEye.onBeforeCompile=sh=>{
    insectSkin.onBeforeCompile(sh);
    sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
      // The upper facets resolve small patches of sky through the canopy.
      float iris=dot(outgoingLight,vec3(.27,.59,.14));
      float wetEdge=.034+.858*pow(max(.0,grazing),1.493);
      vec3 dir0=reflectionDir+vec3(.054*signEye,-.031+.017*fan,.022*sin(longitude*9.));
      vec3 fieldDir=normalize(dir0+vec3( .052*pane.x,.073*pane.y,.04*(flatCell-.5))*combAA);
      vec3 pin=textureCube(forest,fieldDir,.31).rgb*skyReturn;
      float copper=pow(clamp(.53*fan+.23,0.,1.),3.);
      float pebble=.73+.27*sin(198.7*r+sin(13.*longitude))*sin(169.*longitude-81.9*r);
      float bright=smoothstep(.17,.882,dot(pin,vec3(.34,.56,.1)));
      float grain=.926+.074*cell;
      float sightLine=dot(fieldDir,normalize(vec3(-.47,.73,.392)));
      float topGap=pow(max(.0,sightLine),8.);
      float pointGap=pow(max(.0,sightLine),193.);
      float beneath=smoothstep(.021,.667,topLight+.381*bright);
      float curve=.46+.54*smoothstep(.018,.397,fres);
      outgoingLight=(iris*vec3(.187,.133,.086)+vec3(.007,.011,.009)+.016*vec3(.919,.489,.136)*copper)*grain*pebble*curve;
      outgoingLight+=(.009+.081*wetEdge+.017*bright)*min(pin,vec3(1.63))*(.079+.921*beneath)*pebble;
      outgoingLight+=vec3(.721,.883,.923)*grain*(.097*topGap+.46*pointGap)*(.16+.84*bright)*salt;
      // The dark reflected bank should read as a broken horizon rather
      // than two identical studio lights. Preserve the tiny corneal sun.
      float rimB=dot(fieldDir,normalize(vec3(.047,.077,.996)));
      float bankLine=.018+.098*sin(4.7*dir0.x+dir0.z)+.037*fan;
      float inBank=1.-smoothstep(.044,.224,abs(fieldDir.y-bankLine));
      float sector=smoothstep(-.462,.479,fieldDir.x+.262*fan);
      outgoingLight*=1.-(.31+.347*sector)*inBank;
      outgoingLight+=(1.-copper)*vec3(.0024,.0041,.001)*(.3+pebble);
      outgoingLight+=grain*(.006*line+.272*pow(glimmer,4.)+.0009);
      vec3 viewLeaf=textureCube(forest,normalize(reflectionDir+vec3(.028*fan,.117,.061)),.49).rgb*skyReturn;
      float az=pow(max(.0,dot(fieldDir,normalize(vec3(-.284,.506,.758)))),126.);
      outgoingLight+=viewLeaf*(.0041+.0162*rimB*rimB+.17*az)*salt;
      #include <opaque_fragment>
    `)
 };
 // Two linked lengths on each side yield a small phase lag at the tip.
 function feeler(s){
   const base=group(null),tip=group(base),r=localRandom(44653+s*119);
   let B=new Bucket(),end=V();
   for(let k=0;k<11;k++){
      if(k===5){B.build(base,false);tip.position.copy(end);end=V()}
      const t=k/10,rad=.0091*(1.-.483*t);
      const next=add(end,s*(k===0?.092:.051-.007*t),.011+.012*cos(t*3.26)+s*.003,.04*(1.-t)-.021*t*t);
      B.ell(rind,end,[rad*1.157,rad*.946,rad*1.117],k?0x432119:0x9d6427,7,5);
      B.tube(rind,end,step(end,next,.71),rad*.52,rad*.905,k%3===1?0xab6121:0xb17838,8);
      B.tube(rind,step(end,next,.71),next,rad*.905,rad*(k===10?.053:.68),0x4c2109,8);
      if(k>1)B.tube(rind,next,add(next,.008*s,-.011-r()*.012,.009),.00112,.0002,0x643924,4);
      end=next
   }
   B.build(tip,false);base.position.set(s*.181,.018,.334);return base
 }
 // Microfilm trapped in the flutes of the wing cover after a breach.
 // Local UVs run along the animal, so highlights follow the ridge under
 // changing view and light angles. Moisture thins towards the ochre rim.
 const caseSkin=rind.clone();
 caseSkin.customProgramCacheKey=()=>'ribbed-elytron-8';
 caseSkin.onBeforeCompile=sh=>{
    rind.onBeforeCompile(sh);
    sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 ely=vMapUv/vec2(1.216,.79);
      float stage=sin(9.*ely.x+ely.y);
      float furrow=45.2*ely.y+.57*stage;
      vec4 wet=texture2D(roughWax,vec2(.827,1.328)*ely+vec2(.02*stage,.457*sign(cutP.x)));
      float bending=.141*stage+.191*(wet.r-.5);
      float lineAA=1.-smoothstep(.37,2.4,fwidth(furrow));
      float furrows=pow(.5+.5*cos(furrow+bending),6.)*lineAA;
      float trace=pow(.5+.5*cos(furrow+.64+bending),14.)*lineAA;
      float catchment=smoothstep(.089,.46,ely.x)*(1.-smoothstep(.78,.965,ely.x));
      float edgeWet=1.-smoothstep(.795,.938,ely.y);
      float ridge=furrows*catchment*edgeWet;
      vec3 splitRay=normalize(reflectionDir+inverseTransformDirection(T1,viewMatrix)*
         ((.018+.21*ridge)*sin(furrow+bending)+.181*(wet.g-.5)));
      vec3 skyDrop=textureCube(forest,splitRay,.06).rgb*skyReturn;
      float light=smoothstep(.051,.733,dot(skyDrop,vec3(.254,.658,.088)));
      float waxScale=smoothstep(.314,.817,wet.a+.17*(sealWax.b-.5));
      float exposed=smoothstep(-.31,.521,reflectionDir.y);
      outgoingLight*=vec3(.903,1.007,.942)*(.919+.133*waxScale-.13*ridge);
      outgoingLight+=vec3(.0157,.0231,.013)*(.182+ridge)*waxScale;
      vec3 glints=min(vec3(.953),skyDrop)*mix(vec3(1.,.813,.624),vec3(.721,.946,1.),light);
      outgoingLight+=glints*(.014+.177*ridge+.069*trace+.034*sheen)*(.23+.783*exposed)*waxScale;
      // Sparse beads held at the sides. A meniscus shadows the incident
      // edge, while light through the lens gathers at the opposite foot.
      vec2 cord=vec2(ely.x*21.,ely.y*12.)+vec2(2.611*sign(cutP.x),.73);
      vec2 tile=floor(cord);
      float rho=fract(52.982*fract(dot(tile,vec2(.06711056,.00583715))));
      float lensSize=.044+.154*rho*rho;
      vec2 uvSkin=(fract(cord)-.5+vec2(.213*sin(rho*44.31),.198*cos(rho*63.12)))/lensSize;
      float thickness=length(uvSkin);
      float rad=length(fwidth(cord))/lensSize;
      float inside=(1.-smoothstep(.64,1.04,thickness))*smoothstep(.617,.873,rho)*(1.-smoothstep(.51,1.58,rad));
      vec2 lamp=uvSkin+vec2(.234,.36);
      float pinprick=exp(-15.2*dot(lamp,lamp))+.07*pow(max(0.,1.-abs(thickness-.761)*4.2),2.);
      outgoingLight*=1.-.396*inside;
      outgoingLight+=inside*(.096+.677*exposed)*(.068+.86*pinprick+.145*max(0.,uvSkin.y))*vec3(.829,.943,.97);
      #include <opaque_fragment>
    `)
 };
 function divingCase(s,face){
   const box=group(null),B=new Bucket(),patch=B.get(caseSkin);
   const r=localRandom(88471+13*s+(face?249:0));
   const n=face?31:41,m=41;
   function shellPoint(u,v){
     const swell=pow(max(0,sin(Math.PI*u)),.63),phi=1.754*v;
     const rib=pow(max(0,cos(45.2*v+.57*sin(9*u+v))),8.)*smooth((.918-u)*6.1);
     const tooth=.025*pow(abs(sin(13.78*v+.1)),3);
     if(face){
        // The clypeus covers the throat. Cut back the outside corners so
        // that the compound eyes still see around the horn.
        const brow=.126*v*v*(1.-smooth((u-.041)/.342));
        const shoulder=.084+.141*swell+.012*u;
        const burr=.0037*sin(v*41.4+u*14.8+s*3.9)*sin(u*19.01-3*v);
        const keel=pow(1.-v,6.)*(1.-smooth((u-.45)/.5));
        return V(s*(.001+.0017*sin(19*u)+v*shoulder),.132-.414*u+.072*v*v*u-tooth*u*u+.012*sin(2.8*v)-brow,
          .434+.105*swell-.199*v*v-.077*pow(1.-u,3.)+.0063*abs(rib)*swell+burr+.021*keel)
     }
     const w=.04+.354*swell+.029*(1.-u);
     const y=.037+.266*swell+.008*rib;
     return V(s*(.002+w*sin(phi)),.05+y*cos(phi)+.016*(1.-swell)-.049*u,.226-1.161*u-.019*v)
   }
   for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
      let u=i/n,v=j/m;
      let p=shellPoint(u,v),k=patch.p.length/3;
      let trim=smooth((v-.866-.011*sin(16*u)-.024*r())*28);
      trim=max(trim,.67*(1.-smooth((u-.044-.016*cos(13*v))/.047)));
      let taper=1.-smooth((u-.731)/.254),rib=pow(max(0,cos(45.2*v+.57*sin(9*u+v))),6.);
      let patina=.081+.366*rib*taper+.257*r()+.089*sin(6.36*v+5.172*u);
      const hilite=max(0,1.-abs(v-.548+.057*sin(7*u+s))*11.)*smooth((.415+.052*cos(9*v)-u)/.086);
      let mark=C(0x0c110d).lerp(C(0x405348),patina).lerp(C(0xe4b951),max(trim,hilite*.54));
      if(face){
         const brow=(1.-smooth((u-.183)/.104))*(.84+.16*cos(v*8.+5.*u));
         mark.lerp(C(0xdcae50),.925*brow)
      }
      mark.multiplyScalar(.804+.27*r()-.47*(1.-smooth(v/.031))-.35*smooth((v-.95)/.05));
      B.vert(patch,p,mark,u*1.216,v*.79);
      if(i*j){
         let g=k-m-2,l=g+1,d0=k-1;
         if(s<0)patch.i.push(g,d0,k,g,k,l);else patch.i.push(g,k,d0,g,l,k)
      }
   }
   for(let v of [.013,.964]){
      let line=Array.from({length:15},(_,i)=>shellPoint(i/14,v));
      B.branch(rind,line,v>.6?.018:.008,.0049,v>.6?0xaa7928:0x231a10,7)
   }
   if(face){
     // Scattered pits in the amber lip, larger towards the lateral joints.
     for(let j=0;j<55;j++){
       const u=.122+.543*r(),v=.621+.34*r(),p=shellPoint(u,v);
       const z=.0018+.005*r()*v;
       B.ell(rind,p,[z,z*.86,.003],r()<.86?0xb07629:0x472319,6,4)
     }
     for(let j=0;j<21;j++){
        let x=.126+r()*.557,v=.092+r()*.762;
        const a=shellPoint(x,v),b=shellPoint(x+.057*r(),max(.014,v-.012-.13*r()));
        B.tube(rind,a,step(a,b,.41),.00085,.0017,0xbd943f,5);
        B.tube(rind,step(a,b,.41),b,.0017,.00032,0x5e421e,5)
     }
     for(let j=0;j<6;j++){
        let p=shellPoint(.976,.073+j*.126),f=add(p,s*.013,-.024-r()*.037,.0071);
        B.tube(rind,p,step(p,f,.69),.0167,.009,0x985522,9);
        B.tube(rind,step(p,f,.69),f,.009,.00046,0x291b16,9)
     }
     for(let j=0;j<19;j++){
        let u=.114+j*.042,p=shellPoint(u,.943);
        B.tube(rind,p,add(p,.022*s+.028*s*r(),-.014-.038*r(),.017),.0028,.0003,j%2===0?0xb79548:0x705333,5)
     }
   }
   B.build(box,false);return box
 }
 function fitScutes(o,active){
    const a=o.userData;
    if(active&&!a.scutes){
       if(!cases){
         const saved=seed;
         cases=signs.map(s=>[divingCase(s,false),divingCase(s,true),feeler(s)]);
         seed=saved
       }
       a.eyecase=a.neck.children.find(c=>c.material===insectSkin);
       a.scutes=cases.map(([back,face,probe])=>{
          const shell=back.clone(),plate=face.clone();
          const palpus=probe.clone(),tip=palpus.children[0];
          o.add(shell);a.neck.add(plate,palpus);return {shell,plate,palpus,tip,marks:[]}
       })
    }
    if(a.eyecase)a.eyecase.material=active?stormEye:insectSkin;
    for(const set of a.scutes||[]){
       set.plate.visible=set.shell.visible=set.palpus.visible=active;
       set.used=0;for(let m of set.marks)m.visible=false
    }
    for(const w of a.wings)w.visible=!active||w.userData.back===1
 }
 function closeScutes(o,when,tremor,gape,hold){
    const a=o.userData;
    const up=smooth((gape-.672)/.321);
    for(let i=0;i<2;i++){
       const {plate,shell,palpus,tip}=a.scutes[i],s=signs[i];
       const bend=8.21*when+s*1.81;
       palpus.rotation.set(.12*s,-s*(.314+.194*sin(6.3*when-s)+.153*hold),s*(.094*sin(bend)-.55*up+.12*tremor));
       tip.rotation.set(.277,-s*.286*cos(6.1*when+s),s*(.252*sin(bend-.873)+.221*hold-.257*up));
       plate.rotation.order='YXZ';
       plate.rotation.set(-.122*tremor-.516*up+.017*sin(15.4*when+s),s*(.001+.958*up+.024*tremor+.0041*sin(13.37*when-s)),s*(.009+.143*up));
       shell.rotation.order='YXZ';
       shell.rotation.set(.072-.19*hold,s*(-.336+.319*hold),s*(.046+.18*(1.-hold)+.021*sin(14.89*when+s)));
    }
    for(const w of a.wings){
       w.rotation.y+=w.userData.s*(.473+.461*hold);
       w.rotation.z-=w.userData.s*.176;
    }
    a.hot.material.opacity=0;
    a.gland.visible=a.scent.visible=false
 }
 function reset(o,kind){
   const a=o.userData;
   a.form=kind;fitScutes(o,kind==='clamp');
   a.base.visible=a.hot.visible=true;
   for(const jaw of a.jaws)jaw.visible=true;
   a.silk.uniforms.tear.value.set(0,0,0,0);
   for(let h of a.horns)h.visible=kind==='ram';
   const scale=kind==='hunter'?.864:kind==='hook'?1.105:1.228;
   for(let j of a.jaws)j.scale.setScalar(scale);
   a.neck.scale.set(kind==='ram'?1.106:1.,kind==='ram'?1.023:1.,1);
   a.tail.scale.set(kind==='ram'?1.46:1,kind==='ram'?1.58:1,kind==='ram'?.794:1);
   a.gland.visible=a.scent.visible=false;
   for(let q=0;q<2;q++)a.jaws[q].rotation.set(.074,signs[q]*.055,signs[q]*.017)
 }
 function pose(o,t,phase,open,perched=0,hit=0,hold=0){
   const a=o.userData;
   const snap=sin(13.81*t+phase),high=a.form==='ram';
   a.gape=open;
   // Only the folded mouth lining and small jaw fittings disappear into
   // the mist. Keep the whole head, eyes, abdomen and folded wing contour.
   // Restore before the first warning and well before a shot can connect.
   const detail=!(leanScenery&&mobileBudget()&&perched>.99&&-o.position.z-d>46);
   a.base.visible=a.hot.visible=detail;
   for(const jaw of a.jaws)jaw.visible=detail;
   for(let j=0;j<2;j++){
     const s=signs[j],pulse=.046*sin(t*19.6+s*.63+phase);
     a.jaws[j].rotation.set(.048-.239*open+hit*.282+s*.025,-.025*s+s*(open*.721+pulse),s*(.014+.107*open+.132*hit));
     a.horns[j].rotation.set(-.15+.35*open,s*(.053*open-.193),s*(.217-.51*open))
   }
   const shine=smooth((open-.09)/.84);
   a.gland.scale.set(.006+.023*shine+.0023*shine*snap,.011+.034*shine-.0027*shine*snap,.010+.019*shine);
   a.gland.visible=open>.048;a.scent.visible=open>.069;
   a.scent.material.opacity=shine*(high?.513:.247)*(.838+.161*snap);
   a.neck.rotation.x-=.161*open-.065*perched+.298*hit;
   a.neck.rotation.y*=1.-.888*open;
   a.neck.rotation.z+=.077*sin(t*8.42+phase)*open;
   a.tail.rotation.x-=.294*open+.213*hold;
   for(let h of a.hinges||[]){
      let pull=open*(h.j===0?1:h.j===1?.46:.17),s=h.s;
      h.upper.rotation.z+=s*(.372*pull-.276*hold-.231*perched);
      h.upper.rotation.x+=-.308*pull-.43*perched+.252*hold;
      h.shin.rotation.x-=.207*pull+.28*perched;
      h.shin.rotation.y+=s*(.135*pull-.27*hold);
      h.foot.rotation.x-=.34*pull-.18*hold;
      h.foot.rotation.z+=s*(.34*pull-.221*hold)
   }
   const settle=max(perched,hold*.842);
   for(let w of a.wings){
      const {s,back}=w.userData;
      w.rotation.y+=s*settle*(.56+.21*back+.029*sin(2*t+s));
      w.rotation.z+=s*settle*(.08-.151*back);
   }
   a.silk.uniforms.stroke.value.w*=1.-.942*settle;
   a.silk.uniforms.specimen.value.x*=1.-.904*settle;
   if(a.form==='clamp')closeScutes(o,t,hit,open,hold)
 }
 for(let b of [...bugs,...flyOff])attach(b.mesh);
 return {pose,reset}
})();
