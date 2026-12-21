// Impact locations are resolved against the real channel, exposed track, rock and timber.
// Gameplay hit boxes are still handled by pulse(). The visual and sound events share p.
const hitLens=new T.Raycaster(),impactCloud=group(),effectsRng=localRandom(775286);
const splashes=Array.from({length:10},()=>new T.Vector4(0,0,-20,0));
const strikeLog=[],strikeQueue=[],plumes=[],shards=[];
let splashId=0,shardId=0,strikeN=0,lastShot=-1;
wet.uniforms.wounds={value:splashes};
const hardTargets=new Set([runningHead,flaked,galv,rust,opaque,beamRust]),
 solidTargets=new Set([...hardTargets,roadbed,footing,clapboard,sleeper,wood,mature,tideBark,bark,slate,cliff,moss,basalt,mossCap,torrentRock,bank]);
let sectorBodies=[];
// The visible range changes as the boat moves. Partition the original
// indices, never reorder the mesh or approximate a point of impact.
// Large banks have far more triangles than an actual ray can reach.
const spanBounds=new WeakMap(),spanLength=72*3;
function indexBanks(o){
 const g=o.geometry;
 if(spanBounds.has(g)||!g.index||g.index.count<spanLength*2||o.isSkinnedMesh||o.isInstancedMesh||g.morphAttributes.position||Array.isArray(o.material))return;
 const ids=g.index.array,vs=g.attributes.position;
 if(vs.itemSize!==3||vs.normalized||vs.isInterleavedBufferAttribute)return;
 const p=vs.array,bb=new Float32Array(Math.ceil(ids.length/spanLength)*6);
 for(let a=0,u=0;a<ids.length;a+=spanLength,u+=6){
   let lx=Infinity,ly=Infinity,lz=Infinity,hx=-Infinity,hy=-Infinity,hz=-Infinity;
   const stop=Math.min(ids.length,a+spanLength);
   for(let i=a;i<stop;i++){
     const h=3*ids[i],x=p[h],y=p[h+1],z=p[h+2];
     if(x<lx)lx=x;if(y<ly)ly=y;if(z<lz)lz=z;
     if(x>hx)hx=x;if(y>hy)hy=y;if(z>hz)hz=z
   }
   bb[u]=lx-.0003;bb[u+1]=ly-.0003;bb[u+2]=lz-.0003;
   bb[u+3]=hx+.0003;bb[u+4]=hy+.0003;bb[u+5]=hz+.0003
 }
 // A small hierarchy over the existing index ranges. Geometry stays shared
 // between the view, reflection, shadow pass and ray test. Empty stretches of
 // trestle or a whole hillside can be skipped before reading leaf triangles.
 let levels=[bb],source=bb;
 while(source.length>6){
   const next=new Float32Array(6*Math.ceil(source.length/48));
   for(let j=0;j<source.length;j+=48){
      const out=j/8;
      for(let a=0;a<3;a++){
         let lo=source[j+a],hi=source[j+a+3];
         for(let k=j+6;k<Math.min(source.length,j+48);k+=6){
            lo=min(lo,source[k+a]);hi=max(hi,source[k+a+3])
         }
         next[out+a]=lo;next[out+a+3]=hi
      }
   }
   source=next;levels.push(source)
 }
 spanBounds.set(g,levels)
}
const localTrace=new T.Matrix4(),closePoint=V(),farPoint=V();
function bankQuery(v,mesh,exhaustive){
 const g=mesh.geometry,bb=spanBounds.get(g);
 if(!bb||exhaustive)return v.intersectObject(mesh,false);
 const start=g.drawRange.start,count=g.drawRange.count;
 if(!count)return [];
 const stop=Math.min(g.index.count,start+count);
 localTrace.copy(mesh.matrixWorld).invert();
 const p=v.ray.at(v.near,closePoint).applyMatrix4(localTrace);
 const q=v.ray.at(v.far,farPoint).applyMatrix4(localTrace);
 const ix=1/(q.x-p.x||1e-32),iy=1/(q.y-p.y||1e-32),iz=1/(q.z-p.z||1e-32);
 const result=[];let open=-1;
 const send=end=>{
   g.setDrawRange(open,end-open);
   v.intersectObject(mesh,false,result);
   open=-1
 };
 const levels=bb;
 // Descend only through nodes intersecting the finite shot. Visit ranges
 // in draw order so contiguous hits still use a single triangle query.
 function visit(depth,index,base,width){
   const j=6*index,list=levels[depth];
   if(j>=list.length||base>=stop||base+width<=start)return;
   const x0=(list[j]-p.x)*ix,x1=(list[j+3]-p.x)*ix;
   const y0=(list[j+1]-p.y)*iy,y1=(list[j+4]-p.y)*iy;
   const z0=(list[j+2]-p.z)*iz,z1=(list[j+5]-p.z)*iz;
   if(max(0,min(x0,x1),min(y0,y1),min(z0,z1))>min(1,max(x0,x1),max(y0,y1),max(z0,z1))){
      if(open>=0)send(base);
      return
   }
   if(!depth){if(open<0)open=max(start,base);return}
   for(let child=0;child<8;child++){
      const next=base+child*(width/8);
      if(next>=stop)break;
      visit(depth-1,index*8+child,next,width/8)
   }
 }
 try{
   visit(levels.length-1,0,0,spanLength*8**(levels.length-1));
   if(open>=0)send(stop)
 }finally{g.setDrawRange(start,count)}
 return result
}
function bodyColliders(){
 sectorBodies=segments.map(({par})=>{
   let objects=[];par.traverse(o=>{if(o.isMesh&&solidTargets.has(o.material))objects.push(o)});
   for(let m of objects)indexBanks(m);
   return {par,objects}
 })
}
function traceSite(px,py,exhaustive=false,range=48){
 const v=hitLens;v.setFromCamera({x:2*px-1,y:1-2*py},cam);
 const ray=v.ray,delta=ray.direction,orig=ray.origin;
 v.near=2.97;v.far=range;
 if(range<=v.near)return null;
 const waterDistance=waterCrossing(orig,delta,level);
 let result=null;
 if(waterDistance>v.near&&waterDistance<v.far){
    const p=ray.at(waterDistance,V());
    if(abs(p.x-path(-p.z))<9.08){result={p,dist:waterDistance,kind:'water'};v.far=waterDistance+.009}
 }
 if(!sectorBodies.length)bodyColliders();
 // Only opaque solids participate, so transparent cutout corners cannot make sparks.
 for(let {par,objects} of sectorBodies)if(par.visible){
   for(let mesh of objects)if(mesh.visible&&mesh.parent.visible){
     const found=bankQuery(v,mesh,exhaustive);
     if(!found.length)continue;
     const a=found[0],m=mesh.material;
     const kind=hardTargets.has(m)?'metal':m===sleeper||m===wood||m===clapboard||m===mature||m===tideBark||m===bark?'timber':'rock';
     result={kind,p:a.point,dist:a.distance};v.far=a.distance
   }
 }
 return result
}
// A transient translucent crown, a collapsing cylinder, and a narrow rebound jet.
function buildSplashes(){
 let g=new T.PlaneGeometry(1,1,129,13);
 const normalMap=wet.uniforms.slopes;
 let sprayMat=new T.ShaderMaterial({
  uniforms:{fallTime:breeze,sheetNoise:normalMap,axis:{value:new T.Vector2()},bulk:{value:0},life:{value:0},salt:{value:0}},
  side:T.DoubleSide,depthWrite:false,transparent:true,forceSinglePass:true,
  vertexShader:`
    varying vec2 coord;varying vec3 ray;
    uniform float life,salt,bulk;uniform vec2 axis;
    void main(){
      float a=uv.x*6.283185,u=uv.y;
      vec2 normal0=vec2(sin(a),cos(a));
      float roll0=sin(5.*a+salt*4.61+.431*life);
      float inertia=dot(axis,normal0);
      float bend=sin(3.*a+salt*3.7+life*1.611);
      float splay=sin(11.*a-salt*2.+.759*life);
      float crest=.16*sin(7.*a+salt)+.156*cos(4.*a+8.*salt)+.113*splay;
      float stream=pow(max(.0,cos(9.*a+salt+.9*sin(6.*a+salt*11.))),2.24);
      float stretch=.83+.17*sin(6.*a+salt*4.976);
      float wrap=pow(max(.0,cos(4.*a+salt+5.*u-2.*life)),3.);
      float lag=clamp(life-bulk*(.061+.046*bend)-.034*splay,.0,1.);
      float e=lag*(1.-lag);
      float opening=smoothstep(.0,.388,lag);
      float release=1.-smoothstep(.322,.691,lag);
      float skirt=.076+.13*bulk+.155*bulk*life+.172*life;
      skirt+=u*(.081+.06*bulk)*opening*(1.+.497*bend);
      skirt+=u*u*(.171+.321*bulk)*e*(1.+.484*splay+.389*inertia);
      float radius=skirt*(1.+.103*bend+.18*crest+.079*splay+.081*roll0);
      float amplitude=1.054-.308*bulk+.281*bend+.469*inertia;
      float sheet=sqrt(u)*.227*(1.-u)*e;
      sheet+=u*e*(amplitude+.283*crest)*(.552+.463*release);
      sheet+=u*u*u*e*(.312+.638*stream+.57*crest-.124*roll0)*(.473+.527*release);
      sheet*=1.-bulk*smoothstep(.16,.8,u)*(.093+.207*(1.-stretch)+.101*stream);
      float edge=sheet*(.73+.43*smoothstep(.021,.183,lag));
      float tilt=(.384+.317*bulk)*u*e+.166*lag;
      radius+=.028*u*u*roll0*splay+.069*e*sin(8.*a+u*2.831-salt);
      vec2 tangent=vec2(normal0.y,-normal0.x);
      vec2 xz=normal0*radius+axis*tilt;
      // A turning lip on the leading edge. The sheet narrows and breaks
      // into strings of spray before it can become a vertical sail.
      float neck=bulk*u*u*smoothstep(.02,.31,life);
      xz+=neck*(tangent*(.044*bend+.028*roll0)+normal0*(.12*wrap+.062*splay));
      edge-=.297*neck*smoothstep(.30,.785,lag)*(.53+.272*bend+.29*roll0);
      vec3 p=vec3(xz.x,edge-.027-bulk*.076*(1.-u),xz.y);
      coord=uv;ray=p;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }
  `,
  fragmentShader:`
    uniform sampler2D sheetNoise;uniform float life,salt,bulk;
    varying vec2 coord;varying vec3 ray;
    void main(){
      vec3 w=texture2D(sheetNoise,vec2(coord.x*.646+salt,coord.y*.146-life*.38)).rgb;
      vec3 g=texture2D(sheetNoise,vec2(coord.x*1.53-salt,coord.y*.731-life*.732)).rgb;
      float k=abs(dot(normalize(cross(dFdx(ray),dFdy(ray))),vec3(.12,.23,.966)));
      float rim=pow(1.-min(1.,k),2.6);
      float bubbles=.41*w.b+.59*g.g+rim*.318;
      float a=(.14+.41*smoothstep(.24,.71,bubbles)+.24*rim)*(1.-smoothstep(.37,1.,life));
      a*=1.-smoothstep(.12,.51,coord.y*.637+life*.345-.59*w.b);
      float foam=.52*w.g+.37*g.b+.43*rim+.37*g.r;
      float sheet=smoothstep(.31,.926,foam-.264*coord.y);
      a=mix(a,(.19+.54*sheet+.167*rim)*smoothstep(.155,.48,foam-.437*coord.y-.31*life)*(1.-smoothstep(.391,.88,life)),bulk);
      float fringe=texture2D(sheetNoise,vec2(coord.x*3.39+salt*.34,coord.y*1.243-life*1.173)).b;
      float shatter=smoothstep(.24,.68,.58*fringe+.49*g.b+.37*w.r+.217*rim-.38*coord.y);
      a*=mix(1.,(.43+.58*shatter)*(1.-smoothstep(.45+.26*fringe,.96,coord.y+.17*life)),bulk);
      vec3 col=mix(vec3(.022,.056,.058),vec3(.68,.81,.835),smoothstep(.27,.747,bubbles));
      float edge=smoothstep(.863,.984,coord.y);
      col+=vec3(.36,.38,.37)*edge+.26*rim;
      col=mix(col,vec3(.606,.705,.702)*(.42+.397*foam)+.13*rim,bulk*.82);
      // Keep the background in the thin parts. Holes open earlier in
      // portions of the rim that have already detached from the sheet.
      float lace=.33*fringe+.456*g.r+.373*w.b;
      float away=smoothstep(.0,.122,life)*(1.-smoothstep(.471,.891,life));
      float holes=smoothstep(.251,.604,lace-.321*coord.y-.123*life);
      float topV=smoothstep(.428,1.,coord.y);
      float neck=.214+.814*mix(holes,1.,1.-topV);
      vec3 sky=vec3(.623,.829,.828)*(.401+.479*g.b+.27*fringe);
      col=mix(col,sky,.473)+vec3(.273,.265,.24)*rim*holes;
      float lobe=smoothstep(.29,.64,.26*g.g+.31*fringe+.36*w.b+.27*w.r);
      float opening=smoothstep(.39,.86,coord.y+.26*life-.16*g.b);
      float split=1.-bulk*opening*(.92-.55*lobe);
      a=clamp(a*.827+.173*rim*(1.-.78*opening*bulk),0.,.917)*neck*away*split;
      gl_FragColor=vec4(col,a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `
 });
 for(let i=0;i<6;i++){
   const m=sprayMat.clone();m.uniforms.sheetNoise=normalMap;m.uniforms.fallTime=breeze;
   let o=mk(g,m,impactCloud,false,false);o.frustumCulled=false;o.visible=false;o.renderOrder=5;
   plumes.push({o,m,start:-20})
 }
 let pt=new T.BufferGeometry(),size=93,p=[],r=[],v=[],col=[];
 for(let j=0;j<size;j++){
   let a=effectsRng()*TAU,k=effectsRng(),amp=j<17?.13:1.94*(.3+effectsRng()*.7),kick=.23+.99*effectsRng();
   p.push(amp*cos(a),1.14+2.34*k,kick*amp*sin(a)-.39);
   r.push(k,effectsRng(),effectsRng())
 }
 const jetR=localRandom(4831727);
 // A broad water entry throws a second band of smaller, slower droplets.
 // Its random stream is independent of every later shot and sound variation.
 for(let j=0;j<584;j++){
   let a=TAU*jetR(),q=jetR(),amp=.36+jetR()*2.11;
   p.push(amp*cos(a),1.72+2.37*q,amp*sin(a));
   r.push(q,.11+.88*jetR(),-.02-.97*jetR())
 }
 pt.setAttribute('position',new T.Float32BufferAttribute(p,3));pt.setAttribute('scatter',new T.Float32BufferAttribute(r,3));
 let mask=new T.ShaderMaterial({
   uniforms:{bulk:{value:0},age:{value:0},kind:{value:0},size:{value:1},dial:{value:0},tide:{value:0}},
   transparent:true,depthWrite:false,
   vertexShader:`
   attribute vec3 scatter;
   uniform float age,kind,size,dial,tide,bulk;
   varying vec3 shade;varying vec3 rnd;varying float alpha;varying vec2 axisV,ratio;
   void main(){
    if(scatter.z<0.&&bulk<=0.){gl_Position=vec4(-3.,-3.,3.,1.);gl_PointSize=1.;return;}
    float wet=1.-step(.5,kind),isSpark=1.-step(.3,abs(kind-1.));
    float husk=step(2.5,kind);
    if(husk>.5&&scatter.z<.482){gl_Position=vec4(-3.,-3.,3.,1.);gl_PointSize=1.;return;}
    float jet=wet*(1.-step(.334,length(position.xz+vec2(.0,.39))))*(1.-.54*bulk);
    float dt=max(0.,age-.036*scatter.x-.104*bulk*abs(scatter.z)-.159*jet);
    float h=dt*(1.-.18*scatter.x);
    vec3 w=position;
    w.xz=mat2(cos(dial),-sin(dial),sin(dial),cos(dial))*w.xz;
    w*=mix(1.17+isSpark*1.67,.83,wet);
    w.z-=wet*.15;
    w.xz*=1.+.328*bulk+.16*wet;
    w.xz*=1.-.6*jet;
    w.y*=1.-wet*(.188*bulk+.123*jet);
    w.y*=1.+bulk*.128;
    w.y*=mix(.31+scatter.z*.82,1.,wet);
    w.y-=husk*(.66+1.9*scatter.x);
    w.y+=wet*(1.-smoothstep(.12,.67,length(w.xz)))*.376;
    float strength=mix(size,min(1.142,.51+.55*sqrt(size)),wet);
    vec3 p=w*(h*strength*(1.-isSpark*dt*.76));
    p.xz*=1.+wet*max(.0,size-1.)*.74;
    p.y-=4.905*dt*dt;
    p.xz+=bulk*normalize(w.xz+vec2(.0001))*(.11+.117*abs(scatter.z));
    p.z+=dt*(1.-wet)*1.94;
    vec4 mv=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*mv;
    float visible=smoothstep(.0,.021,dt);
    visible*=mix(1.-smoothstep(.021,.213+scatter.x*.15,age),smoothstep(-.012,.056,p.y)*(1.-smoothstep(.34,.758,age)),wet);
    // Project a short length of the actual ballistic path into the detector.
    // Only the airborne water elongates. Sparks and splinters keep their scale.
    vec3 velocity=w*strength*(1.-.18*scatter.x);
    velocity.xz*=1.+wet*max(.0,size-1.)*.74;
    velocity.y-=9.81*dt;
    vec3 vv=mat3(modelViewMatrix)*velocity;
    float z=max(.42,-mv.z);
    vec2 trail=(vv.xy+vv.z*mv.xy/z)*vec2(1.,-1.)/z;
    float len=length(trail);
    axisV=len>.0001?trail/len:vec2(.0,1.);
    float px=(1.+scatter.y*scatter.y*2.)*size;
    float projected=px*7.72/z;
    float dropPx=(.203+1.68*pow(scatter.y,3.44))*sqrt(size)*(6.13+bulk*5.321)/z;
    float stretch=(wet+.383*husk)*min(7.7,len*7.83);
    float radius=clamp(mix(projected,dropPx,wet),.75,mix(11.,3.36,wet));
    gl_PointSize=radius+stretch;
    alpha=visible*mix(clamp(projected,.19,.96),clamp(dropPx,.149,.766),wet)*(.423+.544*abs(scatter.z))*(1.-.159*bulk);
    ratio=vec2(gl_PointSize/radius,wet);
    vec3 dry=mix(vec3(.49,.36,.18),vec3(6.8,2.55,.51),isSpark);
    float flash=pow(.5+.5*sin(scatter.x*62.43+atan(vv.x,vv.y+.0001)+29.*age),4.);
    vec3 water=mix(vec3(.117,.186,.185),vec3(1.26,1.4,1.43),.246+scatter.y*.294+.392*flash);
    vec3 scale=mix(vec3(.049,.019,.006),vec3(.423,.198,.057),scatter.y);
    scale+=vec3(.81,.696,.436)*flash*scatter.z;
    shade=mix(mix(dry,water,wet),scale,husk);
    alpha*=1.-.244*husk;rnd=scatter;
   }
   `,
   fragmentShader:`
   varying vec3 shade;varying vec3 rnd;varying float alpha;varying vec2 axisV,ratio;
   void main(){
     vec2 uv=gl_PointCoord-.5;
     vec2 v=vec2(dot(uv,vec2(-axisV.y,axisV.x))*ratio.x,dot(uv,axisV));
     v.x*=1.+ratio.y*(.4*v.y+.096*sin(rnd.z*23.));
     float d=dot(v,v);
     float weight=1.-smoothstep(.034,.244,d);
     float glint=1.-smoothstep(.0,.053,dot(v-vec2(-.061,-.11),v-vec2(-.061,-.11)));
     vec3 c=shade*(.33+.56*smoothstep(-.26,.26,-v.y+.18*v.x)+glint*.65*ratio.y);
     gl_FragColor=vec4(c,weight*alpha);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
   }
   `
 });
 for(let i=0;i<13;i++){
   let mat=mask.clone(),o=new T.Points(pt,mat);
   o.visible=false;o.frustumCulled=false;o.renderOrder=6;impactCloud.add(o);
   shards.push({o,m:mat,start:-20})
 }
}
if(v4.impact)buildSplashes();
function impactEvent(h,start,volume=1){
 const {kind,p}=h,wat=kind==='water',hot=kind==='metal'||kind==='signal',hard=kind==='shell';
 let energy=volume*(.8+.46*effectsRng());
 if(wat){
   splashes[splashId%splashes.length].set(p.x,p.z,start,energy);
   const a=plumes[(splashId++)%plumes.length];
   a.start=start;a.o.position.copy(p);a.o.scale.set(energy*(h.width??1),energy*(h.height??1),energy*(h.width??1));
   let bias=a.m.uniforms.axis.value;
   if(h.velocity)bias.set(h.velocity.x,h.velocity.z).normalize().multiplyScalar(.971);
   else if(h.bulk)bias.set(0,-.128);
   else bias.set(p.x-cam.position.x,p.z-cam.position.z).normalize().multiplyScalar(.891);
   a.m.uniforms.bulk.value=h.bulk||0;
   a.duration=h.span??(h.velocity?.567:h.bulk?.388+.157*h.bulk:.263+.073*energy);
   a.m.uniforms.salt.value=effectsRng()*6.283;
 }
 const a=shards[(shardId++)%shards.length];a.start=start;a.o.position.copy(p);
 a.m.uniforms.kind.value=wat?0:hot?1:kind==='insect'?3:2;
 a.m.uniforms.bulk.value=h.bulk||0;
 a.m.uniforms.size.value=energy*(h.spray??1)*(hard?.77:kind==='insect'?(h.frayed?.37:h.blocked?.548:.619):1);
 a.m.uniforms.dial.value=effectsRng()*TAU;
 if(debug&&strikeLog.length<680)strikeLog.push([+start.toFixed(3),kind,+p.x.toFixed(2),+p.y.toFixed(2),+p.z.toFixed(2)]);
}
// The forgiving screen-space radius should never fire through a wall.
// Cast along the trigger ray to the depth of the animal, allowing the
// distance from its centre to the shell. Reuse a blocked shot for the FX.
function shotCover(hit,x,y){
 if(!hit||hit.school||hit.s||hit.lever||hit.rocket||hit.pick)return null;
 const inset=hit.frayed?.059:(hit.m||hit.jaw)?.55:hit.b?.26*hit.b.scale:.187;
 const range=cam.position.distanceTo(hit.p)-inset;
 if(railRun)return range>.9?expressLine.contact(x,y,range):null;
 return traceSite(x,y,false,range)
}
function onRound(target,obstacle){
 if(!v4.impact)return;
 const x=aim.x,y=aim.y;
 let result;
 if(target){
  // Locate the contact along the actual player's ray. The aim-assist
  // fringe may extend beyond a snout, so clamp only that extra fringe.
  const p0=target.p,centre=p0.clone().project(cam);
  const p=V(x*2-1,1-y*2,centre.z).unproject(cam);
  const toward=cam.position.clone().sub(p0).normalize();
  const inset=target.frayed?.023:target.b?(target.focus?.051:.158)*target.b.scale:target.m?.112:.041;
  const maxR=target.frayed?.108:target.b?(target.b.ram?.221:.265)*target.b.scale:target.m?.494:.258;
  p.sub(p0).clampLength(0,maxR).add(p0).addScaledVector(toward,inset);
  if(target.b?.plated){
    const face=shellWear.strike(target.b,x,y);
    if(face)p.copy(face).addScaledVector(toward,.016)
  }
  result={p,blocked:target.block&&!target.frayed,frayed:target.frayed,dist:cam.position.distanceTo(p),spray:target.jaw?.73:target.log?.62:1,kind:target.trainPart||(target.b||target.jaw?'insect':target.s||target.school?'signal':target.log?'wood':'shell')}
 }else result=obstacle||(railRun?expressLine.contact(x,y):traceSite(x,y));
 strikeN++;lastShot=t;witness.shot(result,t,strikeN);
 if(!result)return;
 const flight=min(.085,result.dist/516);
 if(typeof contactSound==='function')contactSound(result.blocked?'shell':result.kind,result.p,result.dist,flight);
 strikeQueue.push({...result,start:t+flight})
}
function clearImpacts(){
 witness.clear();
 for(let q of [...shards,...plumes]){q.start=-20;q.o.visible=false}
 for(let v of splashes)v.z=-20;
 strikeLog.length=0;strikeQueue.length=0;
 lastShot=-1;strikeN=0
}
function drawImpacts(time){
 if(!v4.impact)return;
 for(let j=strikeQueue.length-1;j>=0;j--){
  let h=strikeQueue[j];if(time>=h.start){if(h.kind==='water')h.p.y=splashHeight(h.p);impactEvent(h,h.start);strikeQueue.splice(j,1)}
 }
 for(let a of plumes){
   let u=(time-a.start)/(a.duration||.347);
   a.o.visible=u>=0&&u<1;
   if(a.o.visible){a.o.position.y=splashHeight(a.o.position);a.m.uniforms.life.value=u}
 }
 for(let a of shards){
   let u=time-a.start,wat=a.m.uniforms.kind.value===0;
   a.o.visible=u>=0&&u<(wat?.81:.403);
   if(a.o.visible){a.m.uniforms.age.value=u;if(wat)a.o.position.y=splashHeight(a.o.position)}
 }
}
