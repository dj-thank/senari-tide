// River. Slopes are derivatives of a band-limited periodic height field.
// Two advected layers ride longer swells. Only local sources generate rings or foam.
const rc=new T.PerspectiveCamera(),proj=new T.Matrix4(),clip=new T.Plane(V(0,1,0),0);
const reflection=new T.WebGLRenderTarget(860,484,{depthBuffer:true,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
function ripples(){
 const n=512,f=new Float32Array(n*n),out=new Uint8Array(n*n*4);
 let random=79;const r=()=>((random=Math.imul(random,1664525)+1013904223|0)>>>0)/4294967296;
 for(let grid of [5,10,20,40,80,160]){
  let cells=Float32Array.from({length:grid*grid},()=>r()-.5),amp=pow(5/grid,1.11);
  // The horizontal interpolation repeats unchanged on every row.
  // Keep doubles so the generated normal map stays byte-identical.
  const columns=new Uint16Array(n),neighbors=new Uint16Array(n),weights=new Float64Array(n);
  for(let i=0;i<n;i++){
   const x=i*grid/n,u=x|0;
   columns[i]=u;neighbors[i]=(u+1)%grid;weights[i]=smooth(x-u)
  }
  for(let j=0;j<n;j++){
   let y=j*grid/n,v=y|0,dy=smooth(y-v),r0=v*grid,r1=(v+1)%grid*grid;
   for(let i=0;i<n;i++){
    let u=columns[i],k=neighbors[i],dx=weights[i];
    f[j*n+i]+=amp*lerp(lerp(cells[r0+u],cells[r0+k],dx),lerp(cells[r1+u],cells[r1+k],dx),dy)
   }
  }
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   let i=y*n+x;
   out[i*4]=255*sat(.5+6.7*(f[y*n+(x+1)%n]-f[y*n+(x+n-1)%n]));
   out[i*4+1]=255*sat(.5+6.7*(f[((y+1)%n)*n+x]-f[(y+n-1)%n*n+x]));
   out[i*4+2]=255*sat(f[i]*.75+.5);out[i*4+3]=255
 }
 let tp=new T.DataTexture(out,n,n);tp.wrapS=tp.wrapT=T.RepeatWrapping;tp.minFilter=T.LinearMipmapLinearFilter;tp.magFilter=T.LinearFilter;
 tp.generateMipmaps=true;tp.anisotropy=4;tp.needsUpdate=true;return tp
}
const waveSlope=ripples(),flow={value:new T.Vector2()},currentFall={value:new T.Vector2(50,70)};
const flowWakes=Array.from({length:4},()=>new T.Vector4(0,0,1,0));
const soleWater=Array.from({length:8},()=>new T.Vector4());
const pinchWaves=[new T.Vector4(),new T.Vector4()];
const tideBoss={value:V(300,300,0)},foundering={value:new T.Vector4(0,0,0,0)};
const railPhase={value:0};
// The trough runs ahead of a shallow-draught launch. Keep a bow wave
// above the rail crown under the keel. The same profile is used for ray
// intersections, the hull pose and the vertical origin of the spray.
const swellStart=6.179,swellEnd=13.243,keelFraction=.039;
function tideAtRange(level,r){
 return level*(keelFraction+(1-keelFraction)*smooth((r-swellStart)/(swellEnd-swellStart)))
}
function splashHeight(p){
 return level>=-.0001?level:tideAtRange(level,Math.hypot(p.x-cam.position.x,p.z-cam.position.z))
}
function waterCrossing(o,dir,level){
 if(dir.y>=-.01)return Infinity;
 const deep=(level-o.y)/dir.y;
 if(level>=-.0001)return deep;
 const shallow=(level*keelFraction-o.y)/dir.y,rate=Math.hypot(dir.x,dir.z);
 if(shallow*rate>=swellEnd)return deep;
 if(deep*rate<=swellStart)return shallow;
 let a=shallow,b=deep;
 for(let i=0;i<11;i++){
   const m=(a+b)*.5;
   if(o.y+m*dir.y>tideAtRange(level,m*rate))a=m;else b=m
 }
 return (a+b)*.5
}
const wet=new T.ShaderMaterial({
 uniforms:{blueHour:{value:0},rainfall:{value:0},pressureRing:{value:new T.Vector4()},railPhase,motion:hullMotion,sole:{value:soleWater},palm:{value:pinchWaves},tideBoss,foundering,mouth:{value:flowWakes},mirror:{value:reflection.texture},clock:breeze,proj:{value:proj},center:{value:V()},sunny:{value:V(-.51,.68,-.54).normalize()},slopes:{value:waveSlope},mist:{value:fog.color},boatDir:flow,impact:currentFall},
 transparent:true,depthWrite:true,
 vertexShader:`
 uniform float clock;varying vec3 pt;
 uniform sampler2D slopes;
 uniform vec4 mouth[4],wounds[10],foundering,sole[8],palm[2];
 uniform vec3 tideBoss;
 uniform vec3 center;
 uniform vec2 boatDir;uniform vec4 motion;
 varying vec2 grade;
 float sq(float a){return a*a;}
 void main(){
  pt=(modelMatrix*vec4(position,1.)).xyz;
  grade=vec2(0.);
  vec2 c=pt.xz,fromBoat=c-center.xz;
  float distance2=dot(fromBoat,fromBoat);
  float amp=1.-smoothstep(225.,610.,distance2);
  if(amp>.0001){
    vec3 wind=textureLod(slopes,c*vec2(.061,.129)+clock*vec2(.005,.014),1.).rgb;
    vec3 swell=textureLod(slopes,mat2(.147,.047,-.082,.241)*c+clock*vec2(-.018,.041),2.26).rgb;
    float jostle=wind.b*.54+swell.b*.46-.5;
    float surfaceHeight=.044*jostle+.004*sin(c.x*1.73+c.y*3.89+4.1*clock+wind.b*3.21);
    float ahead=dot(fromBoat,boatDir);
    float off=dot(fromBoat,vec2(-boatDir.y,boatDir.x));
    if(ahead<5.6 && abs(off)<5.8){
       float drive=motion.x*(1.+.17*sign(off)*motion.y);
       float rise=4.657+.094*motion.x+.076*jostle-ahead;
       float delta=abs(off)-(.563+.268*motion.x+1.493*sqrt(max(0.,rise)));
       float env=smoothstep(.194,.971,abs(off))*smoothstep(-.038,.431,rise);
       float plume=env*exp(-sq((delta-.018)*3.13));
       float outside=env*exp(-sq((delta-.317)*1.873));
       float ripple=sin(delta*13.4+3.11*swell.b+.324*motion.z);
       surfaceHeight+=drive*(plume*(.052+.059*swell.b)+outside*(.03+.036*ripple));
       grade+=drive*(vec2(-boatDir.y,boatDir.x)*sign(off)+boatDir*.677)*plume*.171*delta;
    }
    for(int i=0;i<4;i++){
      vec4 foot=mouth[i];
      vec2 q=c-foot.xy;float r2=dot(q,q);
      if(foot.w>.013 && r2<14.6){
        float radius=sqrt(r2+.0004),a=radius-.18*abs(foot.z);
        float rim=exp(-sq((a-.23)*1.68));
        float pit=exp(-r2*3.19);
        float strength=.5+.61*min(1.,abs(foot.z)*.5);
        float roller=sin(9.38*a-clock*6.17+wind.b*4.31);
        float turbulence=.116*rim+.08*exp(-r2*.73);
        float wash=(.055*rim-.1*pit)+jostle*turbulence+.036*roller*exp(-.81*r2);
        surfaceHeight+=foot.w*strength*wash;
        grade+=foot.w*.118*rim*roller*q/radius;
      }
    }
    for(int i=0;i<10;i++){
      vec4 hit=wounds[i];float age=clock-hit.z;
      if(age>=0. && age<1.17){
        vec2 q=c-hit.xy;float r2=dot(q,q);
        if(r2<4.3){
          float spread=clamp(hit.w-.831,0.,.84);
          float edge=sqrt(r2+.00001)-(.09+.34*spread+(1.731+.086*spread)*age-.399*age*age);
          float wave=.044*exp(-sq(8.4*edge))-.025*exp(-sq(6.*(edge+.21)));
          float hole=.069*exp(-r2*(28.-12.*spread))*(1.-smoothstep(.06,.214,age));
          float returnWave=.044*exp(-r2*(22.-10.*spread))*exp(-sq((age-.228)*9.43));
          wave+=returnWave;
          surfaceHeight+=hit.w*(1.-smoothstep(.07,.973,age))*(wave-hole);
        }
      }
    }
    if(tideBoss.z>.01){
      vec2 du=c-tideBoss.xy;
      if(dot(du,du)<71.){
        float r=length(du*vec2(.74,1.));
        float swell=.086*exp(-sq(2.17*(r-1.64+.32*jostle)))*smoothstep(-.78,1.32,du.y);
        surfaceHeight+=swell*tideBoss.z*(.68+.37*wind.b);
        for(int m=0;m<8;m++){
          vec4 leg=sole[m];vec2 delta=c-leg.xy;
          float d=dot(delta,delta);
          if(leg.z>.01&&d<3.61){
            float r=sqrt(d+.0001),e=r-(.168+1.29*leg.w);
            float meet=exp(-sq((r-.175)*4.27));
            float wake=exp(-sq(e*5.3))*(1.-leg.w);
            surfaceHeight+=leg.z*((.084+.078*jostle)*meet+.098*wake);
            grade+=leg.z*delta/(r+.035)*(.27*meet+.37*wake*sin(e*15.));
          }
        }
      }
    }
    for(int i=0;i<2;i++){
      vec4 palmMark=palm[i];
      if(palmMark.z<.003)continue;
      vec2 v=c-palmMark.xy;
      float r=length(v*vec2(.79,1.1)),edge=r-palmMark.w+.246*jostle;
      float push=exp(-sq(3.08*edge));
      surfaceHeight+=palmMark.z*(.145+.128*jostle)*push;
      grade+=palmMark.z*(v/(r+.043))*(.54*push*edge);
    }
    if(foundering.w>0.){
      vec2 q=(c-foundering.xy)*vec2(.721,1.04);
      float r=length(q),age=foundering.z;
      float lobe=.19*sin(q.y*2.32+.7)+.146*cos(q.x*3.07-.7*q.y)+.145*q.x;
      float phase=r-1.153-3.12*max(0.,age-.611)+.452*jostle+lobe;
      float sidePush=smoothstep(-.81,.58,sin(2.021*q.x+.461*q.y)+.59*cos(3.78*q.y+.411*q.x)+jostle*1.41);
      float edge=exp(-sq(phase*1.495))*(.15+.41*wind.r+.386*sidePush);
      // The backwash catches up with the first oblique crest then falls
      // behind it. Dissipate into two dark sloping shoulders.
      float shelf=exp(-sq((phase+.382)*1.145))*(.59+.41*sidePush);
      float trough=exp(-sq((phase+.861)*2.16));
      float next=exp(-sq((phase+1.402+.401*age+.35*q.x)*2.66))*smoothstep(.992,1.81,age);
      float push=.247*edge+.113*shelf-.112*trough+.121*next*(.73+.43*wind.g);
      float recede=smoothstep(.676,.986,age)*(1.-smoothstep(1.087,1.416,age));
      float swellBack=.078*exp(-sq((age-1.418)*5.37));
      float centre=exp(-.72*r*r);
      float well=(-.107*recede+.696*swellBack)*centre;
      float damping=1.-.91*smoothstep(1.48,5.19,-q.y+.16*abs(q.x));
      damping*=1.-.58*smoothstep(3.1,5.57,abs(q.x));
      surfaceHeight+=foundering.w*damping*(push+well+(.16*edge+.083*centre)*jostle);
      grade+=foundering.w*damping*(1.14*phase*edge-.841*(phase+.861)*trough+.48*(phase+.382)*shelf+.661*(phase+1.402+.401*age+.35*q.x)*next+.72*well*r)*q/(r+.04);
    }
    grade*=amp;
    if(pt.y<-.0001&&distance2<${swellEnd*swellEnd}){
       float r=sqrt(distance2),f=clamp((r-${swellStart})/${swellEnd-swellStart},0.,1.);
       float rise=-pt.y*${1-keelFraction};
       pt.y+=rise*(1.-f*f*(3.-2.*f));
       grade+=fromBoat/max(.01,r)*(rise*6.*f*(1.-f)/${swellEnd-swellStart});
    }
    // A submerged rail crests 104 mm below mean level. Limit the central
    // trough at full tide so the head never cuts through a breaking crest.
    float depthDrive=surfaceHeight*amp;
    float limited=-.086*(1.-exp(min(.0,depthDrive)*11.628));
    pt.y+=depthDrive<0.?limited:depthDrive;
  }
  gl_Position=projectionMatrix*viewMatrix*vec4(pt,1.);
 }`,
 fragmentShader:`
 uniform sampler2D mirror,slopes;
 uniform float clock;uniform mat4 proj;uniform vec3 center,sunny,mist;
 uniform float blueHour,rainfall;uniform vec4 pressureRing;uniform float railPhase;uniform vec4 motion,wounds[10];uniform vec2 boatDir,impact;uniform vec4 mouth[4],foundering,sole[8],palm[2];uniform vec3 tideBoss;varying vec3 pt;varying vec2 grade;
 float channel(float d){return 4.5*sin(d*.047)-5.3*sin(d*.022)+8.*sin(d*.0145)+1.3*sin(d*.11);}
 float square(float v){return v*v;}
 void main(){
  vec2 c=pt.xz;float t=clock;
  vec3 ray=cameraPosition-pt;float dist=length(ray);vec3 v=ray/dist;
  float lateral=c.x-channel(-c.y);
  float shade=smoothstep(2.3,8.1,abs(lateral));
  vec3 wind=texture2D(slopes,c*vec2(.061,.129)+t*vec2(.005,.014)).rgb;
  vec3 swell=texture2D(slopes,mat2(.147,.047,-.082,.241)*c+t*vec2(-.018,.041)).rgb;
  vec3 micro=texture2D(slopes,c*vec2(.384,.723)+vec2(t*.051,t*-.069)).rgb;
  vec2 n=(wind.rg-.5)*vec2(.026,.04)+(swell.rg-.5)*vec2(.051,.069)+(micro.rg-.5)*vec2(.019,.047);
  float cove=smoothstep(.14,.82,wind.b+.18*swell.b);
  n*=.58+.75*cove-.21*shade;
  n+=vec2(.0028,.0067)*sin(c.x*1.73+c.y*3.89+4.1*t+wind.b*3.21);
  n+=vec2(-.0017,.0045)*sin(c.y*10.4-c.x*6.71-6.1*t+5.2*swell.b);
  vec2 b=c-center.xz;
  float across=dot(b,vec2(-boatDir.y,boatDir.x)),fwd=dot(b,boatDir);
  float bow=0.,train=0.,spume=0.,cooling=0.;
  if(fwd<5.86 && abs(across)<6.5 && motion.x>.002){
    float side=sign(across);
    float intensity=motion.x*(1.+.176*side*motion.y);
    float rise=4.657+.094*motion.x+.073*(swell.b-.5)-fwd;
    float ray0=.563+.268*motion.x+1.493*sqrt(max(0.,rise));
    float abeam=abs(across);
    float strip=abeam-ray0;
    float facing=smoothstep(-.027,.496,rise)*smoothstep(.876,1.664,abeam);
    vec2 m=vec2(strip+.093*(swell.b-.5),fwd+motion.z*.613+side*2.167);
    vec3 wisp=texture2D(slopes,m*vec2(.689,.224)+vec2(-.219*t,.026*t)).rgb;
    vec3 cell=texture2D(slopes,m*vec2(1.293,.772)+wisp.rg*.293-.174*micro.rg).rgb;
    vec3 grain=texture2D(slopes,m*vec2(2.764,1.232)+cell.gr*.178-.041*t).rgb;
    float deflected=strip+.328*(wisp.b-.5)+.243*(cell.b-.5)+.104*(micro.b-.5);
    float seam=exp(-square((deflected+.053)*5.753));
    float fan=exp(-square((deflected+.167)*2.178));
    float arc=exp(-square((deflected-.519)*1.688));
    float air=.63*wisp.b+.418*cell.b+.217*micro.b+.18*swell.g;
    float lace=1.-smoothstep(.021,.115,abs(air-.661));
    float peak=smoothstep(.42,.913,air);
    float airPct=smoothstep(.373,.858,.416*cell.b+.573*wisp.b+.196*grain.r+.051*grain.b);
    float folded=(.148+.639*peak+.714*lace)*(.534+.641*airPct);
    float rip=sin(deflected*22.3+cell.b*4.2+sin(3.17*t-m.y*3.323));
    bow=facing*intensity*(.37*seam+.674*fan)*folded;
    train=facing*intensity*arc*(.142+.561*smoothstep(.592,.936,air));
    float skim=smoothstep(.569,.863,.673*wisp.g+.471*micro.r+.328*cell.b);
    spume=facing*intensity*(.826*seam+.354*fan)*skim*(.286+.876*grain.b);
    cooling=facing*(.49*peak+.683*lace)*(.413+.398*cell.b+.229*grain.r);
    vec2 crossN=vec2(-boatDir.y,boatDir.x)*side;
    n+=(crossN*.729+boatDir*.579)*(bow*(.154*rip+.129*(cell.r-.5))+.052*train*sin(strip*17.1+wind.b*4.));
    n+=intensity*facing*fan*(wisp.rg+micro.rg-1.)*.107;
  }
  float pd=floor(-c.y/16.+.5)*16.;
  float pileOffset=(pd==320.||pd==336.)?${mastOffset(320)}:${mastOffset(0)};
  vec2 pp=vec2(c.x-channel(pd)+pileOffset,c.y+pd);float pile=length(pp);
  n+=pp/(.001+pile)*(.039+.011*wind.b)*sin(pile*28.-t*6.+swell.b*2.)*exp(-pile*1.71);
  // Foamy secondary flow is local to the *outlets*, not the cliff centre.
  // The two closest falls can be visible together. Breakers run past a lip,
  // spread out and then turn downstream. Advecting the two scales separately
  // leaves patchy, nearly clear water between the rafts of trapped bubbles.
  float lather=.0,sheetLight=.0;
  for(int jet=0;jet<4;jet++){
    vec4 foot=mouth[jet];
    vec2 df=c-foot.xy; float r2=dot(df,df);
    if(foot.w<.01||r2>35.)continue;
    vec2 side=vec2(.608*sign(foot.z),.794),normalJet=vec2(-side.y*sign(foot.z),.608);
    float widthJet=abs(foot.z),distJet=sqrt(r2+.0031);
    float x=dot(df,side),y=dot(df,normalJet),outer=max(0.,abs(x)-.326*widthJet);
    float peel=length(vec2(outer,y));
    vec2 fanDir=(normalJet*.78+df/(.1+distJet)*.32);
    float rip=wind.b*.16+swell.b*.2+micro.b*.21-.28;
    float spread=outer/(.52+.38*widthJet+.35*max(.0,y));
    float spray=exp(-3.05*square(peel+.64*rip));
    float inStream=smoothstep(-.43,.14,y);
    float fan=exp(-1.09*spread*spread-.62*square(y-.66-rip))*inStream;
    vec2 swirl=vec2(-df.y,df.x)*(.15*sin(t*1.71+distJet*2.41));
    vec2 warp=vec2(x-.163*y*y,peel-.56*t);
    vec3 wisp=texture2D(slopes,.34*warp+.071*swirl+.091*wind.rg).rgb;
    vec3 foamDetail=texture2D(slopes,.96*warp+.275*wisp.rg+.123*swell.rg+.057*swirl).rgb;
    vec3 roll=texture2D(slopes,vec2(x*.31-t*.036,distJet*.44-t*.203)+.171*wisp.br).rgb;
    float vorticity=.41*wisp.b+.39*foamDetail.b+.29*roll.b+.17*micro.r;
    float specks=smoothstep(.54,.77,vorticity);
    float rim=1.-smoothstep(.006,.079,abs(vorticity-.55));
    float belt=smoothstep(.45,.664,roll.b+.175*micro.r);
    float billow=.23+.74*specks+.34*rim;
    float wake1=exp(-.89*peel)*smoothstep(-.1,.92,y);
    float horse=.45*wake1*pow(belt,2.)*billow;
    float foamPressure=foot.w*min(1.,.67*spray+.59*fan+.13*wake1);
    float falling=.5+.24*sin(x*5.36+t*2.21+y*1.21+3.35*roll.g)+.23*cos(x*8.21-t*3.9+1.38*wisp.b);
    float rafts=.32+.74*smoothstep(.21,.817,falling+.34*(foamDetail.g-.45));
    float edge1=smoothstep(.413,.774,.36*wisp.g+.31*roll.r+.28*foamDetail.b+.184*micro.g);
    float lobe=(.903*spray*rafts+(.21+.573*edge1)*fan*rafts)*billow+horse*(.37+.73*edge1);
    lather+=foot.w*max(.0,lobe);
    sheetLight+=foot.w*rafts*(.23*fan+.66*spray)*(.67+.53*foamDetail.r);
    vec2 breakDir=normalJet*(.85+.41*outer)+side*.58*sign(x);
    n+=(.083*fan+.054*spray)*(wisp.rg+foamDetail.rg-1.)
       +foamPressure*(micro.rg-.5)*.224+.046*breakDir*sin(15.8*peel-t*7.51+3.75*wind.b+2.1*roll.b)*exp(-.54*peel)*foot.w;
  }
  // Drawdown currents around each rail, tie end and shoulder.
  float railShadow=0.;
  if(pt.y<-.044&&abs(lateral)<3.2&&dist<44.){
    float bias=.5*(channel(-c.y+.5)-channel(-c.y-.5))/.5;
    float transverse=abs(lateral)/sqrt(1.+bias*bias);
    float long0=-c.y+lateral*bias/(1.+bias*bias);
    float tie=abs(fract(long0*1.1875+.5)-.5)*.842;
    float bolt=abs(transverse-.78),crest=transverse-1.227;
    float when=smoothstep(.05,.143,-pt.y);
    float shelf=smoothstep(.274,.381,-pt.y);
    float shift=wind.b*.047+.019*swell.b+.021*micro.b-.041;
    float planks=length(vec2(max(0.,tie-.118),max(0.,crest)));
    float edge=length(vec2(max(0.,tie-.094),crest+.034));
    float nearRail=exp(-bolt*12.)*when;
    float wetEnd=exp(-edge*6.1)*shelf;
    float gap=exp(-planks*7.79)*shelf;
    float power=.7*nearRail+.91*wetEnd+.44*gap;
    railShadow=clamp(.44*nearRail+.42*gap+.18*wetEnd,.0,.75);
    float front=min(bolt,abs(crest))+shift;
    float flow=.22+.78*railPhase;
    float wave=sin(front*26.1-6.52*t+1.61*micro.b+.73*sin(long0*3.34));
    n+=vec2(sign(lateral),bias)*wave*exp(-3.1*abs(front))*flow*when*.034;
    n+=(micro.rg+swell.rg-1.)*power*.113*flow;
    float fleck=smoothstep(.59,.891,.63*micro.b+.54*swell.b+.118*wind.r);
    lather+=min(.7,flow*power*fleck*.55);
    sheetLight+=wetEnd*.167*flow;
    // Irregular foam on the upstream lips of the steel and ties. Carry
    // small bubbles into the trough rather than drawing a stripe on it.
    float surge=length(b);
    if(surge>${swellStart}&&surge<${swellEnd}){
       float reach=smoothstep(${swellStart},${swellStart+.621},surge)*(1.-smoothstep(${swellEnd-1.075},${swellEnd},surge));
       float roll=.376*(micro.b-.5)+.353*(swell.r-.5)+.083*sin(5.67*lateral-t*2.6+micro.g*4.9);
       vec2 grain=texture2D(slopes,c*vec2(.81,1.31)+.25*wind.rg-vec2(.02,.116)*t).rg;
       float strands=sin(39.1*lateral-19.67*long0+63.*grain.x+36.*grain.y+3.781*t);
       float froth=exp(-square((pt.y+.129+roll*.364)*12.69));
       float filament=smoothstep(.472,.869,.494*grain.r+.336*micro.b+.129*swell.b+.145*strands+.279*grain.g);
       float chips=exp(-square((abs(lateral)-.791+roll)*4.424));
       float wash=froth*filament*min(.961,.04+.785*chips+.187*when)*reach;
       n+=(grain-.5)*(.074*wash+.082*power*reach);
       sheetLight+=wash*.27;
       lather+=wash;
    }
  }
  float crab=0.,shellShade=0.;
  if(tideBoss.z>.01){
   vec2 delta=c-tideBoss.xy;
   if(dot(delta,delta)<72.){
     float ring=length(delta*vec2(.74,1.));
     float sill=ring-1.72+.23*(micro.b-.4)+.16*(swell.r-.5);
     float swellT=sin(7.1*ring-6.1*t+3.11*micro.b);
     n+=delta/(ring+.025)*swellT*.072*exp(-.28*ring)*tideBoss.z;
     shellShade=.746*exp(-.323*ring*ring)*tideBoss.z;
     float bowPress=exp(-square(sill*1.3))*smoothstep(-.97,1.01,delta.y);
     crab+=.33*bowPress*tideBoss.z;
     for(int i=0;i<8;i++){
       vec4 axis=sole[i];vec2 v2=c-axis.xy;
       float dd=dot(v2,v2);
       if(dd<3.61&&axis.z>.005){
         float r=sqrt(dd+.00001),z=r-.17-1.29*axis.w;
         float lip=exp(-square(4.71*(r-.18+.12*(wind.r-.49))));
         float ripple=exp(-square(3.38*z))*(1.-axis.w);
         float vort=sin(24.5*z+5.8*micro.r+4.*swell.r);
         vec2 dir=v2/(r+.004);
         n+=axis.z*(dir*(.296*vort*ripple+.203*lip)+.163*(micro.rg-.5)*exp(-dd*1.33));
         float rim=(1.23*lip+.78*ripple)*axis.z;
         vec3 fleck=texture2D(slopes,1.54*v2+.31*micro.rg-.093*t).rgb;
         float comb=smoothstep(.466,.79,.31*micro.b+.29*wind.g+.26*swell.b+.41*fleck.r)*(.51+.78*fleck.b);
         lather+=rim*comb;
         sheetLight+=.54*rim*comb;
         shellShade+=axis.z*1.03*exp(-dd*5.8);
       }
     }
   }
  }
  // Separate submerged footprints of the two chelae. The nearer one
  // leaves its own short wake before the body ever reaches the surface.
  for(int i=0;i<2;i++){
    vec4 a=palm[i];vec2 delta=c-a.xy;
    if(a.z<.004||dot(delta,delta)>6.1)continue;
    float r=length(delta*vec2(.79,1.1));
    float lip=r-a.w+.136*(wind.b-.491)+.328*(swell.b-.461)+.124*(micro.r-.5);
    float load=exp(-square(3.076*lip))*a.z;
    float slip=exp(-square(4.12*(lip-.397)))*a.z;
    float flick=smoothstep(.349,.73,.39*wind.b+.46*micro.g+.29*swell.g+.113*micro.r);
    float fresh=flick*(.23+.81*micro.b)*(.965*load+.263*slip);
    n+=(delta/(.026+r)*sin(21.8*lip-6.33*t+5.1*swell.r)*.215+.31*(micro.rg-.5))*(load+slip);
    sheetLight+=.43*fresh;lather+=fresh;shellShade+=.742*a.z*exp(-2.81*r*r);
  }
  // Water piles up on the descending shell, then runs into the hollow.
  // Material travels with each expanding front. The foam outlives the body.
  if(foundering.w>0.){
    vec2 v0=c-foundering.xy;
    vec2 q=v0*vec2(.721,1.04);
    float r0=length(q),impactTime=foundering.z;
    if(r0<10.53){
      float front=1.153+3.12*max(0.,impactTime-.611);
      float lobe=.19*sin(q.y*2.32+.7)+.146*cos(q.x*3.07-.7*q.y)+.145*q.x;
      vec2 dir=v0/(r0+.04);
      vec2 course=v0-1.14*dir*max(.0,impactTime-.78);
      vec2 eddy=course+.26*(swell.rb-.53)+.081*(micro.rg-.46);
      vec3 flakes=texture2D(slopes,.287*eddy-.047*impactTime).rgb;
      vec3 current=texture2D(slopes,eddy*.549-.146*impactTime+.173*flakes.bg).rgb;
      float arc=r0-front+lobe+.439*(current.b-.46)+.13*(micro.g-.51);
      float dampArc=1.-.91*smoothstep(1.48,5.19,-q.y+.16*abs(q.x));
      dampArc*=1.-.58*smoothstep(3.1,5.57,abs(q.x));
      float breaker=exp(-square(arc*1.54))*dampArc;
      float roll=exp(-r0*r0*.32);
      float ragged=smoothstep(.426,.844,.37*flakes.b+.466*current.b+.184*micro.g+.167*micro.r);
      vec3 lace=texture2D(slopes,eddy*1.69-.117*impactTime-.371*current.rb+.203*micro.rg).rgb;
      float openFoam=smoothstep(.331,.762,.38*current.g+.37*flakes.g+.294*lace.b+.151*micro.g);
      float split=smoothstep(.319,.744,.67*flakes.r+.47*current.g-.091*wind.b);
      // Keep bubbles near the last hull contact. Fragment the broad crest
      // into two small side wakes as the back disappears under the river.
      float sideWash=.15+.82*smoothstep(.091,1.665,abs(v0.x));
      float loose=1.-smoothstep(.82,1.61,impactTime);
      float turbulence=.84*smoothstep(.282,.693,.571*lace.b+.421*flakes.g+.115*wind.r);
      float shadowPatch=exp(-square((v0.x-.42*v0.y)*.537)-square(v0.y*.66));
      float field=foundering.w*(.31+.618*openFoam)*(.348+.59*ragged+.136*lace.b)*ragged;
      float rimPulse=sin(11.7*arc-8.5*t+micro.b*4.97);
      float hollow=roll*smoothstep(.583,1.081,impactTime);
      float froth=exp(-.171*r0*r0)*smoothstep(1.162,1.783,impactTime);
      float shoulder=exp(-square((arc-.216)*1.91))*dampArc;
      float pool=exp(-square((arc+.94)*2.064))*(.627+.37*wind.r)*dampArc;
      float surf=smoothstep(.29,.814,.68*flakes.g+.346*current.b+.33*lace.b-.147*micro.b);
      float tipped=smoothstep(.238,.802,.38+.44*sin(1.14*q.x+1.61*q.y+2.28*flakes.b)+.371*lace.r);
      float flank=.61+.41*tipped;
      n+=foundering.w*(dir*rimPulse*.059*breaker*sideWash+(current.rg+micro.rg-1.)*(.19*breaker+.194*hollow));
      lather+=field*(.37*breaker*split*(.139+.93*sideWash)*loose*tipped+.571*sideWash*hollow*turbulence+.124*roll+.43*surf*flank*pool+froth*surf*(.364+.75*tipped));
      sheetLight+=field*(.235*breaker*split*sideWash+.136*hollow);
      shellShade+=(.464*shadowPatch+.42*shoulder*flank+.184*pool)*foundering.w;
    }
  }
  // Bubbles outline the dispersing sheet. The centre darkens first, then a
  // smaller rebound reaches the surface while the leading ring is still moving.
  if(dist<56.){
    for(int i=0;i<10;i++){
       vec4 mark=wounds[i];float age=t-mark.z;
       if(age<.0||age>1.17)continue;
       vec2 delta=c-mark.xy;
       float rr=dot(delta,delta);
       if(rr>4.3)continue;
       float len=sqrt(rr+.00001);
       vec2 dir=delta/len;
       float spread=clamp(mark.w-.831,0.,.84);
       float leading=.09+.34*spread+1.731*age-.399*age*age+.086*spread*age;
       float fade=(1.-smoothstep(.063,1.17,age))*mark.w;
       vec3 fast=texture2D(slopes,2.383*delta-dir*(.097+.492*age)+.174*micro.rg).rgb;
       float wavy=len-leading+.061*(micro.b-.5)+.073*(fast.g-.5);
       float crest=exp(-abs(wavy)*8.371);
       float following=exp(-abs(wavy+.187)*5.91);
       float band=exp(-square((len+.071*micro.r-.5*leading)/(.146+.236*spread+.11*age)));
       float eddy=exp(-rr/(.019+.082*spread+.115*age));
       float slip=.093*crest*cos(wavy*23.)-.055*following*cos((wavy+.187)*26.);
       n+=fade*(slip*dir+(.19*eddy+.151*band)*(fast.rg+micro.rg-1.));
       float bubbles=smoothstep(.341,.849,.28*swell.b+.526*fast.b+.314*micro.g+.117*fast.r);
       float gap=smoothstep(.007,.164,age);
       float debris=(.158*crest+.215*band+.096*following+eddy*(.096+.193*gap))*bubbles;
       float spit=exp(-square((len-.067-.18*age)*8.4))*exp(-square((age-.214)*11.38));
       lather+=fade*(debris+.261*spit*bubbles);
       sheetLight+=fade*(.072*crest+.28*debris+.081*spit);
    }
  }
  if(rainfall>.005&&dist<26.){
    // One impact per cell, at a hashed point. The optical ripple
    // expands across the reflection and dies before reaching a seam.
    vec2 grid=2.73*mat2(.91,.414,-.414,.91)*c;
    vec2 cell=floor(grid);
    vec3 hash=fract(vec3(cell.xyx)*vec3(.1031,.1030,.0973));
    hash+=dot(hash,hash.yzx+33.33);
    vec3 jitter=fract((hash.xxy+hash.yzz)*hash.zyx);
    vec2 axis=fract(grid)-.5+.225*(jitter.xy-.5);
    float age=fract(t*(1.752+.771*jitter.x)+jitter.z);
    float r=length(axis)+.0001;
    float edge=r-.358*age-.051;
    float level0=rainfall*(1.-smoothstep(9.,26.,dist))*(1.-smoothstep(.07,.94,age));
    float rim=level0*exp(-square(edge*23.6));
    n+=mat2(.91,-.414,.414,.91)*(axis/r)*(rim*.065*sin(62.*edge+.57));
    sheetLight+=.079*rim+.41*level0*exp(-r*21.)*(1.-smoothstep(0.,.27,age));
  }
  n+=grade*.53;
  n*=1.-.72*smoothstep(25.,83.,dist);
  vec3 N=normalize(vec3(n.x,1.,n.y));float nv=clamp(dot(v,N),.0,1.);
  vec4 h=proj*vec4(pt,1.);vec2 uv=h.xy/h.w*.5+.5;
  vec2 warp=vec2(n.x*.45,n.y*1.49+n.x*.17)*(.36+min(1.,8./dist));
  uv+=warp*min(.99,min(uv.y,1.-uv.y)*8.);
  vec3 r=texture2D(mirror,clamp(uv,.002,.998),-.82).rgb;
  float sparkle=max(0.,dot(reflect(-sunny,N),v));
  float glint=pow(sparkle,67.)*.135+pow(sparkle,518.)*3.6;
  vec3 sediment=mix(vec3(.022,.037,.029),vec3(.044,.035,.018),shade)*(.44+.45*wind.b+.29*swell.b);
  float fr=.066+.87*pow(1.-nv,4.34);
  vec3 col=mix(sediment,r*vec3(.84,.91,.90),min(.992,fr+.115+.085*shade));
  col*=1.-.63*smoothstep(.15,.37,.64-pile);
  col*=(1.-.31*shade)*(1.-min(.74,shellShade))*(1.-.74*railShadow);
  col+=vec3(1.,.93,.74)*glint;
  float foam=crab*smoothstep(.29,.88,micro.b)*.76;
  float sparkleR=pow(max(0.,.64*micro.r+.74*swell.g),9.);
  col+=foam*vec3(.64,.72,.67)*(.41+2.94*sparkleR);
  vec3 entrained=vec3(.507,.635,.618)*(.349+.36*micro.b+.94*cooling);
  float frost=clamp(.881*bow+.264*train+.249*spume,0.,.919);
  col=mix(col,entrained,frost)+(.381*spume+train*.111)*vec3(.686,.722,.746);
  foam+=frost;
  col=mix(col,vec3(.428,.541,.523)*(.43+.39*micro.b+.38*swell.r)+.26*min(.92,sheetLight),min(.863,lather));
  col+=vec3(.27,.312,.291)*min(1.,lather)*min(1.09,sparkleR*1.4);
  col=mix(col,mist*.71,1.-exp(-.00019*dist*dist));
  if(blueHour>.5){
    float heatLamp=smoothstep(.081,.369,r.r-r.b);
    col=mix(col*vec3(.274,.421,.538),col*vec3(1.08,.769,.534),heatLamp);
    col+=vec3(.004,.013,.018)*smoothstep(.31,.71,wind.g);
  }
  if(pressureRing.w>.001){
    float range0=length(pt.xz-pressureRing.xy);
    float crest=range0-pressureRing.z+(micro.r-.5)*.081;
    float train0=exp(-5.31*abs(crest))+.354*exp(-6.*abs(crest+.73));
    col+=vec3(.37,.77,.684)*train0*(.218+.96*wind.r)*pressureRing.w;
  }
  float shallow=1.-smoothstep(1.43,2.49,abs(lateral)+.093*wind.g);
  float lowWater=smoothstep(.11,.44,-pt.y);
  float bedSight=shallow*(.062+.33*lowWater)*(.17+.83*smoothstep(.12,.56,nv))*(1.-smoothstep(4.6,15.,dist));
  float alpha=.998-bedSight;
  gl_FragColor=vec4(col,min(1.,alpha+foam));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }
 `
});
// In the domain of breaking waves a cell covers 12.5 cm. Grow the cells
// outside the channel so the same sheet continues under the distant forest.
// Coordinates are quantised in sea() to avoid the grid sliding through foam.
function riverGrid(){
 // Keep the original 12.5 cm phase and all the close wake samples.
 // In the distance, two grid intervals project to less than a pixel.
 const X=leanScenery?128:184,Z=leanScenery?159:225,g=new T.PlaneGeometry(1,1,X,Z),attr=g.attributes.position;
 for(let j=0;j<=Z;j++)for(let i=0;i<=X;i++){
    let dx=i-X/2;
    if(leanScenery&&abs(dx)>36)dx=Math.sign(dx)*(36+(abs(dx)-36)*2);
    const row=leanScenery?j+Math.min(j,66):j,dist=(row-202)*.125;
    let x=dx*.125+Math.sign(dx)*79.5*pow(max(0,(abs(dx)-77)/15),2.72);
    let z=48+dist-112.25*pow(max(0,(22-row)/22),2.81)+38.625*pow(max(0,(row-215)/10),2.38);
    attr.setXYZ(j*(X+1)+i,x,0,z)
 }
 g.computeBoundingSphere();return g
}
const surface=mk(riverGrid(),wet,scene,false,false);surface.renderOrder=-2;
// Narrow overflows, kept separate so they accelerate against the rock face.
const spindrift=new T.ShaderMaterial({
 uniforms:{slopes:{value:waveSlope},clock:breeze,mist:{value:fog.color}},
 side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,
 vertexShader:`varying vec2 q;varying float z;void main(){
   q=uv;vec4 p=modelViewMatrix*vec4(position,1.);z=-p.z;gl_Position=projectionMatrix*p;
 }`,
 fragmentShader:`varying vec2 q;varying float z;uniform sampler2D slopes;uniform float clock; uniform vec3 mist;
 void main(){
  float speed=sqrt(.21+max(0.,q.y));
  vec3 a=texture2D(slopes,vec2(q.x*1.463,speed*.76-clock*.85)).rgb;
  vec3 b=texture2D(slopes,vec2(q.x*9.71+.31*a.b,speed*3.89-clock*5.67)).rgb;
  float e=smoothstep(.0,.23,min(fract(q.x),1.-fract(q.x)));
  float v=.19+.37*a.g+.68*b.b;
  float x=e*smoothstep(.319,.76,a.b*.81+b.r*.28)*.769;
  gl_FragColor=vec4(mix(vec3(.64,.76,.74)*v,mist,1.-exp(-.00051*z*z)),x*smoothstep(0.,1.24,q.y));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`
});
const whiteWater=new T.ShaderMaterial({
 uniforms:{clock:breeze,datum:tideHeight},transparent:true,depthWrite:false,
 vertexShader:`uniform float clock,datum;varying float den;
 void main(){
   float u=fract(position.x+clock*(1.28+.64*position.z));
   float a=position.y*6.283185;
   float size=(.29+position.z*.721);
   vec3 q=vec3(cos(a)*size*(.49+u),datum+4.*u*(1.-u)*size*.75,sin(a)*size*(.7+u));
   vec4 p=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*p;
   den=(1.-u)*(.32+.39*position.z);
   gl_PointSize=clamp(39.*size*size/-p.z,1.,9.);
 }`,
 fragmentShader:`varying float den;
 void main(){vec2 d=gl_PointCoord-.5;float v=1.-smoothstep(.0,.251,dot(d*vec2(1.32,1.),d));
   gl_FragColor=vec4(.672,.79,.758,v*den);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`
});
function priorFall(par,d,side){
 let B=new Bucket(),gp=group(par),h=10.7+4.3*sin(d*.91),mount=here(d,side*10.61,h),foot=here(d,side*7.47,0);
 falls.push(foot);
 for(let n=0;n<6;n++){
  let shift=vr(-.74,.9),a=add(mount,side*vr(-.9,.47),vr(-.38,.28),vr(-1.29,1.26)),last,prior=0;
  let width=vr(.14,1.22);
  for(let k=0;k<=16;k++){
    let u=k/16,p=add(a,side*(-3.46*u+.18*sin(4.75*u)),-u*u*(a.y+1.41),.36*u+.43*u*shift);
    let w=width*(.74+.65*u*u+.15*sin(k*.82+n)),pair=[add(p,-side*.32*w,.012,-w*.69),add(p,side*.32*w,0,w*.69)];
    if(k)B.quad(spindrift,last[0],last[1],pair[1],pair[0],tw,1,11.8*u*u-prior,n*3,prior);
    last=pair;prior=11.8*u*u
  }
 }
 B.build(gp,false);
 let zz=381+d,rs=()=>((zz=Math.imul(zz,1664525)+1013904223|0)>>>0)/4294967296;
 for(let n=0;n<15;n++){
  let h0=h*(.06+rs()*.882);
  let p=here(d+4.5*(rs()-.5),side*(9.68+1.71*Math.sqrt(h0/h)),h0);
  B.ell(cliff,p,[1.19+1.03*rs(),.82+1.71*rs(),1.71+rs()],0x909c97,9,7,new T.Euler(.15*rs(),.87*rs(),.34*rs()))
 }
 B.build(gp,true);
 let pp=new Float32Array(3*597);
 for(let n=0;n<pp.length;n++)pp[n]=rs();
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pp,3));
 let splash=new T.Points(geo,whiteWater);splash.position.copy(foot);splash.frustumCulled=false;gp.add(splash);
 for(let i=0;i<7;i++){
  let c=shine(gp,add(foot,vr(-1.13,1.13),vr(.03,1.12),vr(-1.51,1.56)),0xd4e6df,vr(2.9,6.4),.109);c.scale.y*=.69
 }
}
function animalWake(t,level){
 if(v4.boss&&finishAt&&titan.visible&&t>=finishAt){
   const age=(t-finishAt)*.752,beat=smooth((age-.246)/.562)*(1.-smooth((age-1.968)/.972));
   const follow=.27+.63*smooth((age-.316)/1.012);
   foundering.value.set(lerp(sounding.p.x,titan.position.x,follow),lerp(sounding.p.z,titan.position.z,follow)+.19,age,beat)
 }else foundering.value.w=0;
 for(let i=0;i<2;i++){
   const v=pinchWaves[i],a=claws[i];
   if(!v4.boss||!titan.visible||!a?.palm){v.z=0;continue}
   const p=a.palm.clone().applyMatrix4(a.g.matrixWorld),y=p.y-level;
   const coverage=smooth((.977-y)/.649)*smooth((y+1.27)/.876);
   v.set(p.x,p.z,coverage,.237+.533*sqrt(max(0.,1.-y*y)))
 }
 if(titan.visible)tideBoss.value.set(titan.position.x,titan.position.z,smooth((titan.position.y-level+(finishAt?1.153:1.929))*1.38));else tideBoss.value.z=0;
 if(rapidsRun||state==='intro'&&harbour.hunter)blackwater.wake(t,level)
}
function updateFlow(t,level){
 let d=-cam.position.z;
 if(state!=='go')animalWake(t,level);
 flow.value.set(path(d+10)-path(d),-10).normalize();
 let f=falls[0],best=1e4;for(let p of falls){let v=abs(p.z+d+10);if(v<best)best=v,f=p}
 currentFall.value.set(f.x,f.z);
 let d0=d+12;
 let near=outfalls.slice().sort((a,b)=>abs(a.d-d0)-abs(b.d-d0));
 for(let i=0;i<2;i++){
   const o=near[i],main=flowWakes[i*2],fork=flowWakes[i*2+1];
   if(!o){main.w=fork.w=0;continue}
   let fade=1.-smooth(abs(o.d-d0)/46);
   main.set(o.p.x,o.p.z,o.side*o.w,fade);
   fork.set(o.q.x,o.q.z,o.side*o.k,fade*.69)
 }

}
function reflect(t){
 let y=surface.position.y;rc.copy(cam,false);rc.position.y=2*y-cam.position.y;
 let p=cam.getWorldDirection(V());p.y=-p.y;
 rc.up.set(0,1,0).applyQuaternion(cam.quaternion);rc.up.y*=-1;
 rc.lookAt(rc.position.clone().add(p));rc.updateMatrixWorld();
 proj.multiplyMatrices(rc.projectionMatrix,rc.matrixWorldInverse);
 clip.constant=-y+.008;
 // Keep the same light layout in the mirror while extinguishing the
 // off-camera muzzle. This shares programs with the environment capture.
 const flash=deckFlash?.intensity;
 if(deckFlash)deckFlash.intensity=0;
 surface.visible=false;riverFloor.visible=false;boat.visible=false;ren.clippingPlanes=[clip];
 let off=[];for(let {par,start} of segments)if(par.visible&&start>53-cam.position.z){off.push(par);par.visible=false}
 // Keep the full shadow casters for the colour pass. Only thin distant
 // reflected vegetation and preserve the map when the mirror is reused.
 const redraw=ren.shadowMap.needsUpdate,prior=ren.getRenderTarget();
 const shortened=sun.shadow.map!==null;
 try{
    if(shortened){
       ren.shadowMap.needsUpdate=false;
       clipThickets(d,true)
    }
    seatHalos(rc);ren.setRenderTarget(reflection);ren.render(scene,rc)
 }finally{
    if(shortened){ren.shadowMap.needsUpdate=redraw;clipThickets(d)}
    ren.setRenderTarget(prior);ren.clippingPlanes=[];
    for(let p of off)p.visible=true;
    surface.visible=riverFloor.visible=boat.visible=true;
    if(deckFlash)deckFlash.intensity=flash
 }
}
// Pale spent leaves, isolated rafts of twigs and a dark underside at the meniscus.
const litter=mat(0xffffff,'island_tree_01_leaves_diff',{alphaMap:tex('island_tree_01_leaves_alpha',true),alphaTest:.48,shininess:24,specular:0x3c3935});
litter.onBeforeCompile=sh=>{
 sh.uniforms.tide=tideHeight;sh.uniforms.clock=breeze;
 sh.vertexShader='uniform float tide,clock;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
 #include <begin_vertex>
 transformed.y+=tide+.012+.006*sin(position.x*2.+position.z*3.4+clock*3.9);
 transformed.x+=.086*sin(position.x*.67+clock*1.21);
 transformed.z+=.145*sin(position.z*.27+clock*.71);`)
};
function driftwood(par,d){
 let b=new Bucket(),seedD=14+d;
 let r=()=>((seedD=Math.imul(seedD,22695477)+1|0)>>>0)/4294967296;
 for(let i=0;i<61;i++){
  let t=d+32*r(),s=r()<.5?1:-1,x=s*(i<17?r()*5.6:4.1+3.16*r()),p=here(t,x,.0);
  for(let j=0;j<(i%7===0?5:1);j++){
   let v=add(p,(r()-.5)*.4,0,(r()-.5)*.47),a=r()*TAU,l=.078+r()*.145,e=v.clone().add(rad(a,l,.009*r())),w=rad(a+1.53,l*.19);
   let c=r(),dry=c<.18?0xffeb92:c<.63?0xe1a464:0xa7966b;
   leafUV(b,litter,foliageRects[Math.floor(r()*8)],v.clone().sub(w),v.clone().add(w),e.clone().add(w),e.clone().sub(w),dry,0xffdd97);
  }
 }
 b.build(par,false)
}
