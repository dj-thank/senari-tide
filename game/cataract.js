// Water falls over a flight of irregular sandstone benches. The horizontal
// coordinate is measured across each apron, and fall time is carried in UV.y.
const basalt=wetTrees(mat(0xffffff,'mossy_rock_diff',{normalMap:tex('mossy_rock_nor_gl',true),normalScale:new T.Vector2(1.19,1.19),shininess:22,specular:0x484b44}),'ledge');
const mossCap=wetTrees(mat(0xadb994,'rock_pitted_mossy_diff',{normalMap:tex('mossy_rock_nor_gl',true),normalScale:new T.Vector2(.64,.64),shininess:14,specular:0x373934}),'dampmoss');
const fallWater=new T.ShaderMaterial({
 uniforms:{noiseTex:{value:waveSlope},time:breeze,skyTint:{value:fog.color},datum:tideHeight},
 transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,vertexColors:true,
 vertexShader:`
 #include <clipping_planes_pars_vertex>
 varying vec2 vStream;varying vec3 params; varying float eyeZ;
 uniform float time,datum;
 void main(){
  vStream=uv; params=color;
  vec3 p=position;
  p.y+=color.b*datum;
  p.x+=.016*sin(15.7*uv.x+cos(11.*uv.y-6.3*time)+7.57*time)*color.g;
  p.z+=.021*cos(29.*uv.x-9.2*time+14.3*uv.y)*color.g;
  vec4 mvPosition=modelViewMatrix*vec4(p,1.);
  eyeZ=-mvPosition.z;gl_Position=projectionMatrix*mvPosition;
  #include <clipping_planes_vertex>
 }`,
 fragmentShader:`
 #include <clipping_planes_pars_fragment>
 varying vec2 vStream; varying vec3 params; varying float eyeZ;
 uniform sampler2D noiseTex;uniform float time;uniform vec3 skyTint;
 void main(){
  #include <clipping_planes_fragment>
  float travel=vStream.y;
  float x=vStream.x;
  float u=fract(x);
  float weight=params.r;
  float f=params.g;
  float splash=smoothstep(.81,.998,f);
  float uvClock=travel-time;
  vec3 l=texture2D(noiseTex,vec2(x*.47,travel*.151-time*.113)).rgb;
  vec3 m=texture2D(noiseTex,vec2(x*1.36+.066*l.b,uvClock*.737)).rgb;
  vec3 b=texture2D(noiseTex,vec2((x+.036*m.b)*2.84,uvClock*2.743)).rgb;
  vec3 grit=texture2D(noiseTex,vec2(x*6.41,uvClock*5.26+.13*l.r)).rgb;
  float edge=min(u,1.-u);
  float stria=texture2D(noiseTex,vec2(1.87*x+.052*m.b,travel*.023+floor(x)*.043+time*.0064)).b;
  float breaks=smoothstep(.0,.184,edge+.124*(m.b-.59)+.104*(l.g-.5));
  float sieve=smoothstep(.184,.60,stria*.66+.34*b.b+.066*(grit.r-.54));
  float accel=smoothstep(.41,1.,f);
  float cover=smoothstep(.336,.867,.49*l.b+.41*m.b+.19*b.r+.27*grit.g-.138*accel);
  float white=clamp(.32*grit.g+.29*b.b+.42*m.b+.22*l.b+.241*splash+.027,0.,1.);
  vec3 outC=mix(vec3(.047,.081,.078),vec3(.622,.709,.723),white*white);
  float glint=pow(max(.0,(b.r*.61+grit.r*.79)),7.);
  outC+=vec3(.59,.56,.52)*min(2.,glint)*weight;
  float opacity=breaks*weight*(.93*cover+.026+.141*splash)*(.11+.89*sieve);
  outC+=vec3(.231,.226,.214)*smoothstep(.64,.836,grit.r+.21*b.r)*splash;
  outC*=.85+.28*accel;
  gl_FragColor=vec4(mix(outC,skyTint,1.-exp(-.000235*eyeZ*eyeZ)),min(.911,opacity));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`
});
const impacts=new T.ShaderMaterial({
 uniforms:{salt:{value:waveSlope},time:breeze,datum:tideHeight},transparent:true,depthWrite:false,
 vertexShader:`
 #include <clipping_planes_pars_vertex>
 attribute vec4 impulse;
 attribute vec3 variance;
 uniform float time,datum;
 varying float density;varying vec3 dissipate;
 void main(){
   float elapsed=fract(variance.x+time*4.905/impulse.y);
   float life=elapsed*impulse.y/4.905;
   float id=variance.x*82.73;
   float randomT=sin(id+51.71*(time-life));
   float mist=smoothstep(.105,.215,variance.y);
   float force=.91+.176*randomT;
   vec3 p=position+vec3(impulse.x,impulse.y-4.905*life,impulse.z)*life*force;
   p.xz+=vec2(.103*randomT,.153*cos(71.*id+16.83*(time-life)))*smoothstep(.0,.33,elapsed);
   p.y+=datum*impulse.w+mist*life*.84;
   dissipate=vec3(id,elapsed,mist);
   vec4 mvPosition=modelViewMatrix*vec4(p,1.);
   float dist=max(.1,-mvPosition.z);
   float fogFade=1.-smoothstep(24.,66.,dist);
   density=variance.z*fogFade*(1.-smoothstep(.44,1.,elapsed));
   float cloud=smoothstep(.064,.142,variance.y);
   float imageSize=variance.y*479./dist;
   gl_PointSize=clamp(imageSize,.875,mix(2.17,67.,cloud));
   gl_PointSize*=1.+mist*.92*elapsed;
   density*=mix(1.,.79,cloud)*smoothstep(.1,1.,imageSize)*smoothstep(0.,.083,elapsed);
   gl_Position=projectionMatrix*mvPosition;
   #include <clipping_planes_vertex>
 }`,
 fragmentShader:`
 #include <clipping_planes_pars_fragment>
 varying float density;varying vec3 dissipate;uniform sampler2D salt;
 void main(){
   #include <clipping_planes_fragment>
   vec2 uv=gl_PointCoord-.5;
   float r=dot(uv,uv);
   float vapor=1.;
   if(dissipate.z>.001){
     vec3 g=texture2D(salt,uv*.691+dissipate.xy*vec2(.413,.317)).rgb;
     vapor=mix(1.,.156+1.18*smoothstep(.326,.763,g.b+.185*g.g),dissipate.z);
     r+=.117*(g.b-.5)*dissipate.z;
   }
   gl_FragColor=vec4(.673,.759,.778,density*vapor*(1.-smoothstep(.004,.252,r)));
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`
});
function waterfall(par,d,side){
 if(!edition.fall){priorFall(par,d,side);return}
 if(study.get('fall')!=='4')return cutBank(par,d,side);
 const saved=seed,origGrove=groveSeed;
 const r=localRandom(9371+d*497),pickr=(a,b)=>a+(b-a)*r();
 const gp=group(par),B=new Bucket(),apron=new Bucket(),splashPoints=[],kick=[],randoms=[];
 const ctr=here(d,side*6.39,0),out=V(-side*.794,0,.608),across=V(side*.608,0,.794);
 const xyz=(height,back,w)=>ctr.clone().addScaledVector(Y,height).addScaledVector(out,-back).addScaledVector(across,w);
 const gap=d===57||d===316;
 const height=gap?7.96:d===32?6.46:7.82+r()*2.5;
 const bench=gap?[[1,4.93],[.805,4.04],[.771,3.68],[.406,2.53],[.336,1.99],[.235,1.37],[.194,1.01],[.144,.735],[.119,.56],[0,0]]
                :[[1,4.96],[.917,4.44],[.854,4.03],[.631,3.06],[.588,2.71],[.542,2.31],[.486,1.89],[.347,1.33],[.309,.98],[.218,.59],[0,0]];
 const levels=bench.map(([a,h],j)=>({y:height*a,r:h,span:3.28+.26*sin(j*2.19+d),tilt:pickr(-.062,.057)}));
 const baseSplit=pickr(-.5,.5);
 const flows=levels.map((L,j)=>{
    let u=j/(levels.length-1);
    return [[baseSplit+.41*sin(u*4.21+d)-.55,.85+1.42*u+.17*sin(j*2.71)],
            [1.034+.433*cos(d+u*5.8),.38+.67*u+.19*sin(j*1.82+1.)],
            [-1.65+.41*cos(u*7.7+d),.21+.44*u+.084*sin(j*.86)]]
 });
 function cross(L,u,j){
   const joint=.196*sin(2.43*u+d+j*.389)+.052*sin(7.3*u+j*11)+.047*sin(4.19*u+9.*j);
   const slump=.049*sin(2.61*u+j*.19+d)+.025*sin(6.1*u+1.57*j)+.018*sin(13.*u-j);
   return xyz(L.y+L.tilt*u+slump,L.r+joint,u);
 }
 function pieces(L,j){
   const N=39,span=L.span;
   const bottom=j+1<levels.length?levels[j+1].y:-1.66;
   let prev;
   for(let n=0;n<=N;n++){
     let x=(2*n/N-1)*span;
     let v=cross(L,x,j),lip=add(v,0,-.06-r()*.056,0).addScaledVector(out,.087+r()*.047);
     let toe=add(v,0,bottom-L.y-.35-r()*.21,0).addScaledVector(out,-.109+r()*.17);
     let back=v.clone().addScaledVector(out,-2.63-r()*.35);back.y+=.17*sin(x*3.4+j);
     let stripe=step(lip,toe,.38+.14*sin(x*1.43+j));stripe.addScaledVector(out,.152*sin(x+j*1.78));
     const row=[back,v,lip,stripe,toe];
     if(prev){
       const wet=flows[j].some(([mid,w])=>abs(x-mid)<w*.425);
       for(let k=1;k<5;k++){
        let wetLip=k<3,co=wetLip?(wet?0x929486:0xc0bf78):(wet?0x847768:0xb2a080);
        let q=tint(co,.71+.17*cos(1.6*x+d)+.07*r());
        let src=(k===1&&!wet||k===2&&!wet&&r()<.8)?mossCap:basalt;
        B.quad(src,prev[k-1],row[k-1],row[k],prev[k],q,span*.81/N,(k===1?1.215:k===2?.056:(L.y-bottom)*.271),x*.405,1.95+j*.64+(k-1)*.41);
       }
     }
     prev=row
   }
 }
 // Low fractured stone slabs have a broken lip on a black, damp underside.
 function shale(p,w,thick,depth,color,turn){
   const rt=localRandom((p.z*52341+p.x*43128)|0),N=9;
   let contour=Array.from({length:N},(_,i)=>{
     let a=turn+(i+.31*rt())*TAU/N;
     return [w*cos(a)*(.73+.41*rt()),depth*sin(a)*(.71+.48*rt()),rt()*.58-.29]
   });
   let prev;
   for(let [rise,amount] of [[-2.34,.31],[-.79,.896],[-.373,.942],[.33,1.07],[.73,.89],[1.06,.09]]){
     let row=contour.map(([x,z,y])=>{
       let v=add(p,0,(rise+y)*thick,0);
       return v.addScaledVector(across,x*amount).addScaledVector(out,z*amount-.24*depth)
     });
     if(prev)for(let j=0;j<N;j++){
       const k=(j+1)%N,col=tint(color,(rise<.45?.47:1.21)*(.64+.57*rt()));
       B.quad(rise>.45?mossCap:basalt,prev[j],prev[k],row[k],row[j],col,w*.49,thick*1.12,j*w*.49,rise*.14)
     }
     prev=row
   }
 }
 function spray(p,amp,atWater,count){
  for(let k=0;k<count;k++){
    let ang=r()*TAU,puff=r()<.096,vel=pickr(.36,1.46)*amp;
    let o=p.clone().addScaledVector(across,pickr(-.13,.13)*amp).addScaledVector(out,pickr(-.086,.251));
    splashPoints.push(o.x,o.y-.015,o.z);
    kick.push(vel*sin(ang)-side*.36*amp,pickr(.47,1.81)*amp,vel*cos(ang)+.37*amp,atWater?1:0);
    randoms.push(r(),puff?pickr(.148,.521)*amp:pickr(.006,.026)*amp,puff?pickr(.044,.119):pickr(.27,.84))
  }
 }
 for(let j=0;j<levels.length-1;j++){
  let L=levels[j],next=levels[j+1],end=j===levels.length-2;
  pieces(L,j);
  const drop=L.y-next.y,flight=sqrt(2*drop/9.81);
  for(let channel=0;channel<3;channel++){
    let [from,wide]=flows[j][channel],[to,fan]=flows[j+1][channel];
    if(channel===2&&j<4&&!gap)continue;
    let strands=channel===0?5:channel===1?3:2;
    for(let strand=0;strand<strands;strand++){
     let frac=strand===0?0:(strand-1+r()*.56)/(strands-1)-.45;
     let main=strand===0,width=main?1:pickr(.107,.48);
     let a=from+frac*wide, b=to+frac*fan, offset=main?.003:pickr(.019,.165);
     let Q=apron.get(fallWater),dt=16,cols=main?12:4;
     let power=main?(channel===0?.9:.71):pickr(.52,.94);
     let depth=pickr(.013,.043),phase=pickr(.01,1.48),id=(j*7+channel*17+strand*4)%59;
     let walk=pickr(-.069,.067);
     for(let k=0;k<=dt;k++){
      let fallT=k===0?0:(k-1)/(dt-1);
      const wetFlow=fallT*fallT;
      for(let u=0;u<=cols;u++){
       let edge=u/cols-.5,displace=edge*width, ix=Q.p.length/3;
       let top=cross(L,a+wide*displace,j),bottom=cross(next,b+fan*displace,j+1);
       let pos=step(top,bottom,fallT);
       pos.y=lerp(top.y,bottom.y,wetFlow)+depth-.086*wetFlow;
       pos.addScaledVector(out,offset+.065+.042*sin(5.7*edge+j+u*.8)+.044*sin(fallT*3.142));
       pos.addScaledVector(across,walk*fallT+.018*Math.sin(6.1*fallT+u*.7));
       if(end)pos.addScaledVector(out,.021);
       if(k===0){pos.addScaledVector(out,-.438);pos.y+=.025}
       apron.vert(Q,pos,{r:power*(k===0?0:1),g:fallT,b:end?wetFlow:0},id+u/cols,phase+flight*fallT);
       if(k*u)Q.i.push(ix-cols-2,ix-cols-1,ix,ix-cols-2,ix,ix-1);
      }
     }
    }
    const n=channel===0?9:5;
    for(let m=0;m<n;m++){
      let p=cross(next,to+fan*((m+r())/n-.5),j+1);
      if(end)p.y=.016;
      spray(p,end?1.41:.4+.54*sqrt(drop),end,end?68:13)
    }
  }
 }
 // Dry margins retain ferns and torn leaves. Keep the projecting rock out of the channel.
 for(let i=0;i<levels.length-1;i++){
   let l=levels[i];
   for(let m=0;m<5;m++){
     let x=pickr(-3.58,3.29);
     if(flows[i].some(([mid,w])=>abs(x-mid)<w*.396)&&r()<.68)continue;
     let a=cross(l,x,i),dy=pickr(.071,.175);
     a.y-=dy*.63;
     shale(a,pickr(.134,.592),dy*1.17,pickr(.17,.56),pickr(0,1)<.51?0xb4bb88:0x748767,r()*.69-.16);
     if(r()<.4)blades(B,add(a,0,dy*.73,0),pickr(.179,.487),'hego',6)
   }
   for(let s of signs){
    let p=cross(l,s*pickr(2.29,3.2),i);
    let h=pickr(.28,.86);
    B.ell(moss,add(p,0,-.12,0),[h*1.17,.39*h,h*.88],0x819458,9,5,new T.Euler(.11,r()*1.84,.1),.27);
    if(r()<.77)blades(B,add(p,0,.156,0),pickr(.51,1.19),'hego',9);
    if(r()<.46)blades(B,p,pickr(.42,.85),'reed',12)
   }
 }
 B.build(gp,true);
 for(let item of apron.build(gp,false))item.renderOrder=2;
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(splashPoints,3));
 g.setAttribute('impulse',new T.Float32BufferAttribute(kick,4));g.setAttribute('variance',new T.Float32BufferAttribute(randoms,3));
 const mist=new T.Points(g,impacts);mist.renderOrder=3;mist.frustumCulled=false;gp.add(mist);
 falls.push(ctr);
 // Keep stochastic placement of every subsequent tree independent of the waterfall.
 seed=saved;groveSeed=origGrove;
 for(let i=0;i<6*5+7*4;i++)noiseLeaf()
}
