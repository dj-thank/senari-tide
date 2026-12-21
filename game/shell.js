// 潮招き。左右非対称の鉗脚、腹側の口器、関節膜、歩脚、眼柄を別々に成形。
// Local surface distance is carried through curved pieces to avoid UV seams on the wrist.
const stipes=[],mouthFans=[],tideRand=localRandom(7237881);
const speckle=canvasMap(512,512,(ctx,w,h)=>{
 const img=ctx.createImageData(w,h),b=img.data;
 for(let j=0;j<b.length;j+=4){
   const a=tideRand();b[j]=150+tideRand()*100;b[j+1]=112+143*a;
   b[j+2]=122+tideRand()*133;b[j+3]=255
 }
 ctx.putImageData(img,0,0);
 for(let i=0;i<2700;i++){
   let x=tideRand()*w,y=tideRand()*h,k=.32+pow(tideRand(),3)*4.2;
   ctx.fillStyle=tideRand()<.56?'#35251cc3':'#fff1ca92';
   ctx.beginPath();ctx.ellipse(x,y,k,.78*k,TAU*tideRand(),0,TAU);ctx.fill()
 }
});
speckle.wrapS=speckle.wrapT=T.RepeatWrapping;speckle.colorSpace=T.NoColorSpace;
function brine(mode){
 const shell=metal(0xffffff,mode===1?104:41,{specular:mode===1?0x82908a:0x697168,bumpMap:speckle,bumpScale:.0048});
 facet(shell,'crustacean'+mode);
 const prev=shell.onBeforeCompile;
 shell.onBeforeCompile=u=>{
   prev(u);u.uniforms.crustMarks={value:speckle};u.uniforms.surf=tideHeight;u.uniforms.shellTime=breeze;
   u.vertexShader='varying vec3 chitinPos;\n'+u.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nchitinPos=position;');
   u.fragmentShader=`
     uniform sampler2D crustMarks;uniform float surf,shellTime;
     varying vec3 chitinPos;
     float grain3(vec3 p){
       p=fract(p*vec3(.1431,.11369,.12787));p+=dot(p,p.yzx+13.37);
       return fract((p.x+p.y)*p.z);
     }
     float marbled(vec3 p){
       vec3 f=fract(p),b=f*f*(3.-2.*f),a=floor(p);
       const vec3 x=vec3(1,0,0),y=vec3(0,1,0),z=vec3(0,0,1);
       return mix(mix(mix(grain3(a),grain3(a+x),b.x),mix(grain3(a+y),grain3(a+y+x),b.x),b.y),
                mix(mix(grain3(a+z),grain3(a+z+x),b.x),mix(grain3(a+z+y),grain3(a+y+z+x),b.x),b.y),b.z);
     }
    `+u.fragmentShader;
   u.fragmentShader=u.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 p0=chitinPos*vec3(3.8,4.7,5.1);
    vec3 dust=texture2D(crustMarks,chitinPos.xy*.689+chitinPos.z*vec2(.41,-.54)).rgb;
    float cloud=marbled(p0),grit=marbled(p0*7.1);
    float fleck=.60*cloud+.24*marbled(p0*2.65+cloud)+grit*.16;
    float spot=smoothstep(.54,.60,fleck+.2*(dust.r-.68));
    float edge=1.-smoothstep(.0,.051,abs(fleck-.555));
    ${mode===0?`
     vec3 island=mix(vec3(.038,.061,.048),vec3(.242,.259,.148),smoothstep(.41,.72,fleck));
     diffuseColor.rgb=mix(diffuseColor.rgb*(.48+.73*grit),island,spot*.51);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.047,.027,.012),.24*(1.-smoothstep(.35,.63,cloud)));
     diffuseColor.rgb*=.73+.22*grit+(.72+.28*dust.r)*edge*.27;
    `:mode===1?`
     float line=1.-smoothstep(.0,.026,abs(fleck-.524));
     float rings=length((abs(chitinPos.xy)-vec2(2.59,.97))*vec2(1.,1.44))-.048*cloud-.026*grit;
     float lamina=.5+.5*cos(85.*rings+4.*cloud);
     float natural=mix(.73,1.,smoothstep(.35,.74,fleck));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.476,.312,.146),.058);
     diffuseColor.rgb*=natural*(.916+.115*lamina);
     vec3 oxide=vec3(.103,.043,.019);
     diffuseColor.rgb=mix(diffuseColor.rgb,oxide,.44*smoothstep(.64,.7,fleck+.063*grit));
     diffuseColor.rgb*=mix(vec3(.6,.456,.39),vec3(1.27,1.15,1.),fleck+.21*grit);
     diffuseColor.rgb+=vec3(.068,.056,.034)*(line*.37+spot*.21);
    `:`
     diffuseColor.rgb=mix(diffuseColor.rgb*.72,vec3(.39,.36,.25),.51*spot);
    `}
    diffuseColor.rgb*=vec3(.54+.67*dust.g)+.1*(grit-.5);
    vec3 worldEye=cameraPosition-inverseTransformDirection(normalize(vViewPosition),viewMatrix)*length(vViewPosition);
    // Vary the narrow bright lip with the water in world space. Damp
    // shell higher up carries islands of thin water around the bumps.
    float ripple=.028*sin(dot(worldEye.xz,vec2(4.16,3.78))+3.73*shellTime+.91*cloud)
      +.021*sin(dot(worldEye.xz,vec2(-2.1,9.4))-5.1*shellTime);
    float wetH=worldEye.y-surf-ripple;
    float stains=marbled(p0*vec3(2.48,.57,2.82)+cloud);
    float slick=smoothstep(.326,.679,.61*stains+.23*dust.g+.177*grit-.041*max(wetH,0.));
    float seal=1.-smoothstep(.08,1.14,wetH+.134*(grit-.48)-.136*slick);
    diffuseColor.rgb*=mix(vec3(1.),vec3(.24,.342,.314),seal);
    diffuseColor.rgb*=1.-.274*slick;
   `).replace('#include <opaque_fragment>',`
    vec3 waterSide=inverseTransformDirection(normal,viewMatrix);
    float lacquer=smoothstep(.29,.74,.56*grit+.32*cloud+.12*dust.r);
    outgoingLight*=.612+.329*smoothstep(-.71,.47,waterSide.y);
    outgoingLight*=mix(vec3(1.),vec3(.48,.639,.64),seal);
    vec3 backwater=vec3(.037,.089,.082)+.041*grit;
    outgoingLight=mix(outgoingLight,backwater,.74*(1.-smoothstep(-.087,.184,wetH)));
    float drop=smoothstep(.509,.872,stains+.27*grit);
    vec3 slip=textureCube(forest,reflectionDir,.32).rgb;
    outgoingLight+=slip*(.029+.23*sheen+.079*topLight)*drop*(.53+.51*seal);
    ${mode===1?`
     // Moist, patchy gloss. The bright edge moves over these marks as the
     // animal turns, whereas the pigment remains on the hard, curved hand.
     vec3 ambientWater=mix(vec3(.016,.037,.034),vec3(.069,.097,.089),grit);
     float skyWindow=smoothstep(.13,.867,reflectionDir.y);
     float fresnel=.012+.38*sheen;
     float running=smoothstep(.346,.737,.54*stains+.38*cloud+.21*grit);
     float polish=clamp(.029+.127*skyWindow+.294*running+.434*fresnel,.0,.674);
     vec3 bank=mix(ambientWater,slip,.24+.69*skyWindow);
     outgoingLight=mix(outgoingLight,bank*vec3(.79,.871,.856),polish*(.24+.66*running));
     outgoingLight+=min(vec3(1.4),slip)*(.023+.298*sheen)*(.31+.78*running);
    `:''}

    outgoingLight+=jungleLight*(.011+.148*sheen+seal*.071)*(.32+.71*lacquer);
    outgoingLight+=vec3(.055,.067,.046)*(1.-smoothstep(.016,.072,abs(wetH-.037)))*(.29+grit);
    #include <opaque_fragment>
   `)
 };
 return shell
}
const chiton=brine(0),china=brine(1),jointLiner=brine(2);
const arcC=(...points)=>new T.CatmullRomCurve3(points);
function sliced(B,m,spine,radi,shades,N=12,J=20,flat=1,rush=.04){
 let q=B.get(m),last=V(0,0,1);
 for(let i=0;i<=J;i++){
  let t=i/J,dir=spine.getTangent(t),mid=spine.getPoint(t),n=V().crossVectors(dir,last).normalize(),bin=V().crossVectors(n,dir).normalize();
  last=bin;
  let r=radi(t);
  for(let j=0;j<=N;j++){
    let a=j/N*TAU,ix=q.p.length/3,R=r*(1+rush*(.5*sin(5*a+2*t)+.35*cos(a*12.-t*4.)+.28*cos(a*3.-t*3.33)));
    let pt=mid.clone().addScaledVector(n,cos(a)*R).addScaledVector(bin,flat*sin(a)*R);
    B.vert(q,pt,shades(t,a),j/N,i/J);
    if(i*j)q.i.push(ix-2-N,ix-1,ix,ix-2-N,ix,ix-1-N)
  }
 }
}
function cuttingEdge(B,base,s,isThumb){
 const r=tideRand,spine=isThumb?
   arcC(V(.079*s,-.037,-.013),V(-.24*s,.027,.065),V(-.65*s,.016,.116),V(-1.029*s,-.132,.135),V(-1.242*s,-.305,.139)):
   arcC(add(base,-.244*s,-.293,.029),add(base,-.693*s,-.444,.126),add(base,-1.211*s,-.441,.192),add(base,-1.589*s,-.359,.175),add(base,-1.775*s,-.203,.17));
 const radius=f=>isThumb?(.026+.225*pow(1-f,.774)+.043*sin(f*TAU))*min(1,7*(1-f)+.17):(.019+.293*pow(1-f,.9)+.033*cos(f*6))*min(1,6*(1-f)+.13);
 sliced(B,china,spine,radius,(f,a)=>C(isThumb?0x434c36:0x694126).lerp(C(0xa86330),smooth((f-.03)*3.9+.14*sin(a*4))).lerp(C(0xe9ba72),smooth((f-.36)*1.96+.146*sin(a*3))).lerp(C(0x37190f),smooth((f-.869)*7.62)*.9),19,29,.712,.116);
 for(let j=0;j<17;j++){
   let f=(j+2.6)/21.2,o=spine.getPoint(f),R=radius(f),k=(isThumb?-1:1),w=.027+.024*r()+(j%5?0:.025);
   let a=add(o,0,k*R*.86,.004);
   B.tube(china,a,add(a,-s*w*.35,k*w*1.48,.014),w,.009,j%3?0xf2d9ab:0x784b1e,7);
   B.ell(china,a,[w*1.09,w*.86,w*.917],0xc6ad7c,7,5)
 }
}
function mightyHand(s){
 let g=group(titan);g.position.set(1.23*s,-.192,1.128);g.scale.setScalar(s===1?1.12:.678);
 let b=new Bucket(),k=V(1.24*s,.147,1.076),q=V(s*1.61,.939,1.786);
 let arm=arcC(V(0,0,0),V(.35*s,.08,.354),V(s*.812,.076,.845),k);
 sliced(b,chiton,arm,u=>.253+.139*sin(u*2.88)+.023*cos(u*19),f=>C(0x723219).lerp(C(0x202b23),smooth(f*1.2)),13,19,.92,.18);
 b.ell(jointLiner,k,[.344,.355,.35],0x23251b,15,12);
 let carpus=arcC(k,add(k,s*.121,.269,.368),add(q,s*.153,-.319,-.178),q);
 sliced(b,china,carpus,u=>.239+u*.197+.047*sin(6*u),u=>C(0x743517).lerp(C(0x39433c),smooth(u*1.19)),14,17,.871,.19);
 for(let j=0;j<7;j++){
   let f=(j+.8)/9,p=carpus.getPoint(f);p.x+=s*(.221+.146*f);
   b.tube(china,p,add(p,s*.169,.13,-.068),.071,.006,0xaa6d3a,7)
 }
 const vol=b.get(china),N=44,H=34;
 function scalp(x,w){
    let rt=sqrt(max(0,1.-x*x)),u=rt*cos(w),z=rt*sin(w),grain=1+.027*sin(w*13+x*4.)+.041*cos(3*w+x*1.5)+.019*sin(w*24-x*.91);
    return add(q,s*x*1.057,u*.787*grain-.111*x+.093*u*x+.056*sin(x*4.81),z*.655*(1.+.141*x)*(.86+.152*grain))
 }
 for(let k=0;k<=H;k++){
  let f=k/H,x=cos(f*Math.PI);
  for(let j=0;j<=N;j++){
    let w=j*TAU/N,p=scalp(x,w),h=p.y-q.y,ix=vol.p.length/3;
    // Thin ochre seam at the lower cutting surface. The outer hand
    // is a dark olive enamel, interrupted by worn amber spots near the joint.
    let band=sin(3.8*w+7.242*x)+.6*cos(12.*w-2.913*x);
    const soft=smooth((-h-.239-.217*x+.063*band)/.636);
    const margin=smooth((x+.31+.119*band)/1.054);
    let c=C(0x934c20).lerp(C(s===1?0x405548:0x53614a),margin*.72+.213)
       .lerp(C(0xd29a58),soft*.844)
       .lerp(C(0x25261c),smooth((h-.027*x-.11+.051*band)/.634)*.704);
    c.multiplyScalar(.914+.146*sin(w*5+x*4.)+.097*band);
    b.vert(vol,p,c,j/N,k/H);if(k*j)vol.i.push(ix-2-N,ix-1,ix,ix-2-N,ix,ix-N-1)
  }
 }
 const rng=tideRand;
 for(let k=0;k<210;k++){
   let x=2*rng()-1,w=k<65?.122+.29*rng():rng()*3.04,p=scalp(x,w),h=.008+.043*pow(rng(),2);
   b.ell(china,p,[h*.933,h*1.204,h],rng()<.36?0x82431c:0xb59456,7,4);
   if(k>36&&k<95)b.tube(china,p,add(p,-s*.04,-.045-.11*rng(),.17*rng()),.011,.001,0x673a1b,4);
 }
 cuttingEdge(b,q,s,false);
 let finger=group(g);finger.position.copy(add(q,-s*.501,.283,.038));
 let n=new Bucket();
 n.ell(jointLiner,V(0,-.041,.035),[.231,.237,.153],0x372412,15,9);
 cuttingEdge(n,V(),s,true);
 n.build(finger);claws.push({g,finger,s,palm:q.clone()});
 b.build(g);lantern(g,add(q,.046*s,.061,.617),.275,s)
}
function lantern(par,p,r,s){
 const b=new Bucket(),l=new Bucket(),rng=tideRand;
 // A rosette in the shell, each lens stands proud of an uneven mineral lip.
 b.ell(jointLiner,add(p,0,0,-.074),[r*1.204,r*1.096,r*.665],0x4c281b,21,15);
 for(let i=0;i<15;i++){
   let a=i/15*TAU,w=r*(.978+rng()*.276);
   let base=add(p,r*.869*cos(a),r*.716*sin(a),r*.197);
   b.tube(china,base,add(p,w*cos(a),w*.85*sin(a),-.048-rng()*.039),.027+.024*rng(),.056+.033*rng(),i%4?0x9d5522:0xfbc571,8);
   let k=r*(.128+.134*rng());
   l.ell(ruby,add(p,r*.608*cos(a),r*.554*sin(a),r*.287),[k,k,k*.857],i%4?0xfa952f:0xffdc97,9,6)
 }
 l.ell(ruby,p,[r*.761,r*.686,r*.658],0xffb949,21,16);
 b.build(par);
 const lit=l.build(par)[0],glow=shine(par,add(p,0,0,.238),0xff6b22,1.71,.869);
 marks.push({par,v:p,r,s,hp:12,p:V(),glow,lit})
}
function walkingLeg(s,j){
 const g=group(titan),r=tideRand;g.position.set(1.23*s,-.163,.792-j*.541);
 const bones=[],k=V(s*(1.47+.27*j),.817-.197*j,1.29-j*.918),k2=add(k,s*.841,-.879+.093*j,.372),kn=add(k2,s*.292,-1.277,.294),end=add(kn,-s*.19,-1.339,.362);
 let pieces=[V(),k,k2,kn,end];
 for(let h=0;h<4;h++){
  const B=new Bucket();
  let a=pieces[h],b=pieces[h+1],th=[.259,.186,.133,.098][h],mid=step(a,b,.5);
  mid.y+=.109;mid.x+=h?s*.099:-s*.047;mid.z+=.08;
  let spine=arcC(a,mid,b);
  B.ell(jointLiner,a,[th*1.22,th*1.3,th*1.16],0x1e241d,11,8);
  sliced(B,chiton,spine,u=>th*(.858+.288*sin(u*3.2)-.236*u+.141*cos(u*7))*(h!==3?1:1-u*.91),
     (u,angle)=>C(u<.11||u>.864?0x1c261d:(h==1||h===2?0x445a57:0x533525)).lerp(C(0xd5b873),smooth(.63*cos(angle*2.+u+3)+.23)),11,14,.88,.135);
  if(h<3){
    for(let i=0;i<9;i++){
     let f=(i+.291)/10.3,p=spine.getPoint(f);
     p.y+=th*.63;
     B.tube(chiton,p,add(p,s*(.092+r()*.117),th*.861+r()*.119,-.12),th*.249,.004,i%3?0xb58948:0x4a4b38,6)
    }
    for(let i=0;i<27;i++){
     let f=r(),p=spine.getPoint(f);
     p.z+=th*.69;p.y-=th*.33;
     B.tube(chiton,p,add(p,s*.08,-.09-r()*.13,.061*r()),.008,.001,0x856e3d,4)
    }
  }
  const bone=new T.Bone();g.add(bone);collectPlate(B,bone,g.position);
  bones.push({bone,axis:b.clone().sub(a).normalize(),len:a.distanceTo(b)})
 }
 legs.push({s,j,g,bones,rest:pieces,links:pieces.map(a=>a.clone()),p:k2,kn,to:end,stamp:-1,ankle:V(),contact:false,plant:V(),takeoff:V(),landing:V(),stride:0,wet:0})
}
function crustHead(s,B){
 const r=tideRand;
 let root=V(.622*s,.517,1.295);
 B.ell(jointLiner,root,[.448,.136,.214],0x2f2013,19,11);
 let g=group(titan);g.position.copy(root);
 const k=new Bucket(),tip=V(.196*s,.789,.133);
 sliced(k,chiton,arcC(V(),V(.034*s,.243,.093),V(.163*s,.61,.101),tip),
    f=>.117-.048*sin(f*2.97),f=>C(0xf4bd74).lerp(C(0x624c29),smooth(f*.857)),14,18,.954,.096);
 k.ell(china,add(tip,0,-.136,.003),[.128,.104,.134],0xd5a45b,14,8);
 k.ell(ocellus,tip,[.148,.187,.124],0xb8d8b3,22,14);
 for(let j=0;j<72;j++){
   let a=r()*TAU,h=r()*.308-.147,w=sqrt(1-pow(h/.187,2)),rad=.008+.012*r();
   k.ell(chiton,add(tip,.144*w*cos(a),h,.121*w*sin(a)),[rad,rad*.93,rad],r()>.39?0xaba471:0x352d18,5,3)
 }
 k.build(g);stipes.push({g,s});
 const branch=group(titan);branch.position.set(.284*s,.084,1.374);
 let f=new Bucket();
 for(let j=0;j<3;j++){
    let p=V(.153*j*s,.168-.046*j,.042*j),q=add(p,.106*s,-.319,.279);
    let spine=arcC(p,q,add(q,-s*(.109+j*.038),-.179,.136),add(q,-s*(.251+j*.032),-.357,.083));
    sliced(f,chiton,spine,w=>.097*(1-.76*w),w=>C(0x40261c).lerp(C(0xa78151),w),9,14,.869,.123);
    for(let i=0;i<24;i++){
      let a=spine.getPoint(.27+.698*r());a.z+=.028;
      f.tube(china,a,add(a,-s*r()*.164,-r()*.152,r()*.148),.008,.001,0xb68141,3)
    }
 }
 f.build(branch);mouthFans.push({g:branch,s});
}
function estuaryCrab(){
 const B=new Bucket(),r=tideRand;
 B.ell(chiton,V(0,-.13,.178),[1.685,.837,1.389],0x35251a,34,19);
 let q=B.get(chiton);
 function cap(a,u){
  let k=pow(cos(u*Math.PI*.497),.818),x=cos(a),z=sin(a);
  let width=2.09-.204*z-.066*z*z;
  return V(width*k*x*(1+.095*z*z),.464+.559*sin(1.58*u)+.062*cos(9*a)*k*k+.045*cos(a*19)*k+.031*sin(27*a+u*7),.154+k*(1.428*z+.132*z*x*x))
 }
 const N=84;
 for(let j=0;j<=25;j++)for(let i=0;i<=N;i++){
  let a=TAU*i/N,p=cap(a,j/25),ix=q.p.length/3,c=C(0x754021).lerp(C(0x293f3a),smooth(.41*sin(a*4+.79)+.54*j/25+.16));
  B.vert(q,p,c,3*i/N,j/25);
  if(i*j)q.i.push(ix-2-N,ix-1-N,ix,ix-2-N,ix,ix-1)
 }
 for(let i=0;i<112;i++){
  let p=cap(i/112*TAU,0),next=cap((i+1)/112*TAU,0);
  B.tube(chiton,p,next,.086,.084,i%7?0x7f643c:0xc6ae6c,8);
  let w=r()*.043+.034;
  B.ell(china,add(p,0,.05,0),[w,w*.671,w],i%3?0xae7743:0x705229,6,4);
  if(i<56){let b=p.clone().multiplyScalar(.887);b.y-=.627;
    B.tube(chiton,p,b,.135,.083,0x483024,8)}
 }
 for(let j=0;j<473;j++){
  const a=TAU*r(),u=sqrt(r())*.94,k=.015+.056*pow(r(),3);
  let p=cap(a,u);B.ell(chiton,p,[k,k*.85,k],r()>.51?0x886841:0x3c3826,6,4)
 }
 for(let s of signs){
   for(let j=0;j<8;j++){
     let f=j/7,p=cap(s<0?Math.PI-.1-.87*f:.1+.87*f,.04);
     B.tube(china,p,add(p,s*(.282-.127*f),.142+.101*r(),.118+.118*f),.138,.006,j%3?0xc18a43:0x8d5b2e,8)
   }
   for(let j=0;j<6;j++){
     let p=V(s*(.351+j*.227),-.017+.042*j,1.364-.029*j*j);
     B.ell(chiton,p,[.405,.478,.255],j%2?0x302a1d:0x5c422c,14,10)
   }
   crustHead(s,B);for(let j=0;j<4;j++)walkingLeg(s,j);mightyHand(s)
 }
 assembleFeet();B.build(titan);lantern(titan,V(0,.158,1.639),.329,0);titan.visible=false
}
function animateClaws(t,age,hit){
 
 for(let {g,s} of stipes){g.rotation.z=s*.124*cos(2.648*t+s*.6)-s*(.213*hit);g.rotation.x=.08+.25*sin(1.71*t+.94*s)}
 for(let {g,s} of mouthFans){g.rotation.x=.192*sin(9.98*t+s*.4);g.rotation.z=.161*sin(6.721*t+.84*s)}
 for(let {finger,s} of claws){
   let tension=smooth(.66+.45*sin(t*(s>0?2.49:5.02)+s*.64));

   finger.rotation.z=-s*(.017+(.814-.438*hit)*tension)
 }
}
// Each vertex belongs to one rigid plate. Submit all 32 plates and their
// joints as just two skinned draw calls in the main view and the mirror.
const walkingRack={pieces:[],byMaterial:new Map()};
function collectPlate(B,bone,base){
 const {pieces,byMaterial}=walkingRack,k=pieces.length;pieces.push(bone);
 for(const [mat,q] of B.k){
   if(!byMaterial.has(mat))byMaterial.set(mat,{p:[],uv:[],c:[],idx:[],si:[],sw:[]});
   const m=byMaterial.get(mat),offset=m.p.length/3;
   for(let i=0;i<q.p.length;i+=3){
     m.p.push(q.p[i]+base.x,q.p[i+1]+base.y,q.p[i+2]+base.z);
     m.si.push(k,0,0,0);m.sw.push(1,0,0,0)
   }
   for(let x of q.i)m.idx.push(offset+x);
   m.uv.push(...q.uv);m.c.push(...q.c)
 }
}
function assembleFeet(){
 titan.updateMatrixWorld(true);
 const skel=new T.Skeleton(walkingRack.pieces);
 for(const [mat,q] of walkingRack.byMaterial){
   const g=new T.BufferGeometry();
   for(let [name,a,d] of [['position',q.p,3],['color',q.c,3],['uv',q.uv,2],['skinWeight',q.sw,4]])
      g.setAttribute(name,new T.Float32BufferAttribute(a,d));
   g.setAttribute('skinIndex',new T.Uint16BufferAttribute(q.si,4));
   g.setIndex(q.idx);g.computeVertexNormals();g.computeBoundingSphere();
   const mesh=new T.SkinnedMesh(g,mat);
   mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true;
   titan.add(mesh);mesh.bind(skel,new T.Matrix4())
 }
 walkingRack.byMaterial.clear()
}
if(v4.boss){estuaryCrab();spent.color.setHex(0x946347);spent.specular.setHex(0x5e6260);spent.shininess=37}
else crust();

// The spray is emitted at the true crossing of the moving shank and the river.
// One stroke per planted foot, and a separate wash as the body surfaces or sinks.
let lastSurface=-10,breakerId=0;
function legWash(time,age,dt){
 if(!v4.boss||!v4.impact||!titan.visible||finishAt)return;
 const kick=(p,h,loud)=>{
  p.y=level;impactEvent({kind:'water',p,bulk:h>.96?.69:.43},time,h);
  if(typeof footSound==='function')footSound(p,h,loud)
 };
 if(lastSurface<0||time<lastSurface){
   breakerId=0;for(let L of legs)L.stamp=-1
 }
 lastSurface=time;
 walkWater(time,age,dt,kick);
 let up=age-.29;
 if(up>=.03&&up<1.84){
   let f=Math.floor(up*7);
   if(f!==breakerId){
      breakerId=f;let p=titan.position.clone();
      const a=f*2.47;p.x+=1.71*sin(a);p.z+=cos(a)*.64+.78;kick(p,1.21,f%4===0)
   }
 }
}
// The hull is stationary for the fight. At the last hit, store the animal
// in river coordinates. Let it recoil with the current as its limbs fold.
const sounding={p:V(),e:new T.Euler(),ref:0,wash:[]};
// Two delayed water fronts. The second, wider front reaches the bow a
// little after the shell disappears. The motor note comes back on the aft roll.
function dockSurge(a){
  const crest=smooth((a-1.71)/.354)*(1.-smooth((a-2.13)/.401));
  const trough=smooth((a-2.31)/.281)*(1.-smooth((a-2.68)/.496));
  return .071*crest-.036*trough+.013*expFall(a-2.77)*sin(10.4*(a-2.77))
}
function expFall(t){return t<0?0:Math.exp(-2.44*t)}
// Travelling water entry, ordered by the descending chelae and last
// high point of the shell. Each tuple is a separate narrow rising sheet.
// start, offset from shell (x,z), energy, width, vertical gain, direction.
const entrySheets=[
 [.658, 2.221, .922,1.19,.91,1.64, 1.8],
 [.728, 2.722,1.672,1.42,.71,3.28, 2.5],
 [.842, 3.117,2.037,1.17,.87,2.13, 2.9],
 [.979, 1.736,1.277, .86,.78,1.66, 1.1],
 [1.107,-2.043,1.468,1.08,.77,2.08,-1.3],
 [1.196,-2.372, .881,1.27,.73,3.55,-1.76],
 [1.304,-2.838, .002, .97,.82,2.46,-2.61],
 [1.378,-1.33,-.551, .81,.76,1.51,-1.10],
 [1.498, .248,-.153,1.52,.87,2.83, .78],
 [1.619,-.214,-.627,1.18,.89,2.28,-.61],
 [1.772, .725,-.992, .92,.62,1.57, .94]
];
function lastWave(o,dt){
 const a=dt;
 while(o.sheetIndex<entrySheets.length&&a>=entrySheets[o.sheetIndex][0]){
    const [dt0,x0,z0,thrust,width,height,dx]=entrySheets[o.sheetIndex++];
    const p=V(o.p.x+x0,level,o.p.z+z0);
    const span=.467+.119*height;
    impactEvent({kind:'water',p,velocity:V(dx,0,.57+z0),bulk:.91,width,height,span,spray:.948+.117*height},finishAt+dt0,thrust)
 }
 while(o.breaks<3&&a>=[.687,1.151,1.554][o.breaks]){
   const k=o.breaks++;
   if(ac){
      trigger(k===0?'slam':k===1?'shell':'thud',k===2?.42:.596,k===0?.6:k===1?-.45:.07,k===0?.578:.69,.01,4120,.952,1.056);
      trigger('wash',.684,k===0?.556:k===1?-.397:.04,.669+.083*k,.027,8190,1.44,.754)
   }
 }
 if(a>=1.98&&!o.crossed){
    o.crossed=true;
    boat.updateWorldMatrix(true,false);
    for(let side of signs){
       const p=V(side*1.693,0,-4.428).applyMatrix4(boat.matrixWorld);p.y=level;
       impactEvent({kind:'water',p,velocity:V(side*1.54,0,3.31)},t,1.79);
       if(ac)trigger(side>0?'splashB':'splashC',.516,side*.714,.727,.032,10630,.966,.652)
    }
    recordEvent('wash',-1,a)
 }
 if(a>2.871&&!o.called){
    o.called=true;
    textLabel(counter===4?'信号復旧　　最終列車、通過します':'航路開通　　雨代駅へ',counter===4?1.58:2.42);
    if(ac){message(7,true);trigger('train',counter===4?.567:.368,counter===4?-.536:-.247,.954,counter===4?1.655:1.246,5450,4.39,1.27)}
    recordEvent('land',-1,a)
 }
}
function shellDown(){
 const o=sounding;o.p.copy(titan.position);o.e.copy(titan.rotation);o.ref=level;
 o.wash.length=0;o.breaks=0;o.sheetIndex=0;o.crossed=false;o.called=false;
 o.posture=[...stipes.map(p=>p.g),...legs.map(p=>p.g),...claws.flatMap(p=>[p.g,p.finger])].map(part=>[part,part.rotation.clone()]);
 for(let i=0;i<legs.length;i++)legs[i].lastLoad=soleWater[i].z;
 function watch(parent,point,k,r){
   let y=point.clone().applyMatrix4(parent.matrixWorld).y-level;
   o.wash.push({parent,point,k,r,start:y+r,marked:y+r<=0})
 }
 for(let a of claws){
    watch(a.g,a.palm,1.31,.28);
    watch(a.g,add(a.palm,-a.s*.725,-.379,.016),.98,.04)
 }
 for(let a of legs)if(a.j%2===0)watch(a.g,a.links[1],1.04,.148);
 for(let a of signs)watch(titan,V(1.34*a,.377,1.2),1.26,.12);
 watch(titan,V(-.136,.877,.36),1.78,.11)
}
function founder(wall){
 const o=sounding,p=o.p,e=o.e,elapsed=wall*.752;
 for(let [part,pose] of o.posture)part.rotation.copy(pose);
 lastWave(o,wall);
 // Off-axis impact. The heavy chela goes first and the lighter one
 // rocks against the surface before the carapace loses support.
 const tip=smooth(elapsed/.792),settle=smooth((elapsed-.266)/1.041);
 // On a very late hit the crab is already at the bow. Spend less
 // time at the surface there, so the camera never passes inside its shell.
 const depth=-p.z-308;
 const room=smooth((depth-8.14)/5.374);
 const u=smooth((elapsed-.179)/lerp(1.167,1.819,room));
 const drift=smooth((elapsed-.228)/lerp(1.06,1.434,room));
 const roll=-.465*sin(3.372*elapsed)*(1.-u)+.219*settle;
 const bob=.111*sin(elapsed*10.7)*(1.-u);
 titan.position.set(p.x+.334*tip+.149*drift,p.y+level-o.ref+bob-.194*tip-3.86*u,p.z-.324*tip-1.342*drift);
 titan.rotation.set(e.x-.165*tip+.443*settle,e.y+.226*tip-.109*settle,e.z+roll-.134*u);
 for(let a of stipes){const drop=smooth((elapsed-.105-.061*a.s)/.477);a.g.rotation.z=lerp(a.g.rotation.z,-a.s*1.16,drop);a.g.rotation.x=lerp(a.g.rotation.x,-.23,drop)}
 for(let i=0;i<legs.length;i++){
   const a=legs[i],k=smooth((elapsed-.055*a.j-.095*(a.s<0))/.714);
   a.g.rotation.set(lerp(a.g.rotation.x,-.149,k),lerp(a.g.rotation.y,a.s*.268,k),lerp(a.g.rotation.z,-a.s*(.478+.066*a.j),k));
 }
 for(let a of claws){
   let k=smooth((elapsed-(a.s<0?.441:.041))/(a.s<0?.962:.636));
   a.g.rotation.z=lerp(a.g.rotation.z,-a.s*(a.s<0?.314:.501),k);
   a.g.rotation.y=lerp(a.g.rotation.y,-a.s*.347,k);
   a.g.rotation.x=lerp(a.g.rotation.x,.443,k);
   a.finger.rotation.z=lerp(a.finger.rotation.z,-a.s*.06,k)
 }
 titan.updateMatrixWorld(true);
 for(let i=0;i<legs.length;i++){
   const a=legs[i];
   const wet=sampleShank(a,level);
   const pressure=a.lastLoad*(1.-smooth((elapsed-.28)/.649));
   if(wet)soleWater[i].set(a.ankle.x,a.ankle.z,pressure,sat(elapsed+.15));
   else soleWater[i].z=min(pressure,soleWater[i].z*.83)
 }
 for(let a of o.wash){
   if(a.marked)continue;
   let q=a.point.clone().applyMatrix4(a.parent.matrixWorld);
   if(q.y+a.r>level)continue;
   a.marked=true;q.y=level;
   impactEvent({kind:'water',p:q,bulk:a.k>=1.45?1:.83},t,a.k);
   if(a.k>1.27&&typeof footSound==='function')footSound(q,a.k,a.k>1.46)
 }
}
