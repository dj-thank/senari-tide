'use strict';
const comfort=window.tidePort.prefs,visitorRecords=window.tidePort.records;
const study=new URLSearchParams();
const v4={impact:!study.has('nohit'),face:!study.has('oldface'),boss:!study.has('oldcrab'),cove:!study.has('oldbank'),deck:!study.has('oldboat'),image:!study.has('oldlight'),wet:!study.has('drylens')};
const edition={fall:study.get('fall')!=='2',legs:study.get('legs')!=='2',grove:study.get('grove')!=='2'};
function localRandom(seed0){let a=seed0|0;return ()=>((a=Math.imul(a,1664525)+1013904223|0)>>>0)/4294967296}
const T=THREE, V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),C=c=>new T.Color(c),D=document,$=id=>D.getElementById(id),TAU=Math.PI*2,{sin,cos,min,max,abs,sqrt,pow}=Math,
  sat=t=>max(0,min(1,t)),lerp=(a,b,t)=>a+(b-a)*t,smooth=t=>(t=sat(t),t*t*(3-2*t));
let seed=34369622;
const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296,
  between=(a,b)=>lerp(a,b,rnd()),pick=a=>a[(rnd()*a.length)|0],signs=[-1,1],
  path=d=>4.5*sin(d*.047)-5.3*sin(d*.022)+8*sin(d*.0145)+1.3*sin(d*.11),
  here=(d,x=0,y=0)=>V(path(d)+x,y,-d),
  rad=(a,l,h=0)=>V(cos(a)*l,h,sin(a)*l),
  add=(v,x,y,z)=>v.clone().add(V(x,y,z)),step=(a,b,t)=>a.clone().lerp(b,t),
  tint=(c,t=1)=>C(c).multiplyScalar(t);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(63,1,.041,195);
// Keep the native back buffer single-sampled. MSAA belongs to the bounded
// scene target, avoiding a second full-size MSAA buffer on high-DPI devices.
const compactGPU=window.tidePort.mobileView||(navigator.deviceMemory||8)<=4;
// Keep every interactive part and collision target. Only reduce subdivisions
// of small scenery on mobile. An explicit full asset request opts out.
const leanScenery=compactGPU&&window.tidePort.lightData;
const ren=new T.WebGLRenderer({canvas:window.tidePort.canvas,antialias:false,alpha:false,powerPreference:'high-performance'});
const bootLight=!!window.tidePort.startLight;
$('stage').append(ren.domElement);ren.setClearColor(0xafc7c2);
ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.07;
ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.shadowMap.autoUpdate=false;
ren.outputColorSpace=T.SRGBColorSpace;ren.info.autoReset=false;
const hemi=new T.HemisphereLight(0xcce8ed,0xb5b4a1,1.51);scene.add(hemi);
const sun=new T.DirectionalLight(0xffecd0,3.48);sun.castShadow=true;sun.shadow.mapSize.setScalar(compactGPU?1024:1536);Object.assign(sun.shadow.camera,{left:-29,right:29,top:30,bottom:-30,near:.1,far:110});sun.shadow.normalBias=.026;sun.shadow.bias=-.00022;sun.shadow.camera.updateProjectionMatrix();scene.add(sun,sun.target);
const fog=scene.fog=new T.FogExp2(0xb2c8ba,.021);
const maps={},loader=new T.TextureLoader(),assets=[];
// A single stalled file can delay the entire departure.
// Re-request only a lone, stalled small map. Never duplicate a batch or
// speculative traffic on a metered data-saver / very slow connection.
const pendingMaps=new Set();
let mapTailTimer;
function watchLastMap(){
 clearTimeout(mapTailTimer);
 if(!window.tidePort.lightData||pendingMaps.size!==1)return;
 mapTailTimer=setTimeout(()=>{
   const net=navigator.connection;
   if(pendingMaps.size!==1||D.hidden||navigator.onLine===false||net?.saveData||/^(slow-)?2g$/.test(net?.effectiveType))return;
   const [retry]=pendingMaps;
   retry()
 },5500)
}
function tex(name,data=false){
  if(maps[name])return maps[name];
  let source=textures[name];if(!source)throw Error(name);
  let done,fail;
  const job=new Promise((r,f)=>{done=r;fail=f});
  // Some maps are requested before the world is built. Handle an early
  // rejection here as well as propagating it to the loading screen.
  assets.push(job);job.catch(()=>{});
  const t=new T.Texture(),url=window.tidePort.resource(source);
  let tries=0,inFlight=0;
  function finish(image){
    // The late original must not upload again during a fight.
    if(!pendingMaps.delete(fetchMap))return;
    watchLastMap();
    if(image){t.image=image.image;t.needsUpdate=true;done()}
    else fail(Error('texture '+name))
  }
  function fetchMap(){
    if(!pendingMaps.has(fetchMap)||tries>=2)return;
    inFlight++;
    loader.load(tries++?url+'?retry=1':url,finish,undefined,()=>{
      if(!pendingMaps.has(fetchMap))return;
      inFlight--;
      if(tries<2)setTimeout(fetchMap,520);
      else if(!inFlight)finish(null)
    })
  }
  pendingMaps.add(fetchMap);watchLastMap();fetchMap();
  t.colorSpace=data?T.NoColorSpace:T.SRGBColorSpace;
  t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=(/nor_gl|leaves|fern_|calathea/.test(name)?1:2);return maps[name]=t
}
function canvasMap(w,h,paint,alpha=true){
 let c=D.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}
const mat=(c,map,o={})=>new T.MeshPhongMaterial({color:c,vertexColors:true,shininess:5,specular:0x161815,side:T.DoubleSide,...(map?{map:tex(map)}:{}),...o}),
 metal=(c,shine=28,props={})=>mat(c,null,{specular:0x5c655e,shininess:shine,...props}),
 base=mat(0xffffff),rust=mat(0xffeded,'rusty_metal_04_diff',{specular:0x393630,shininess:21}),
 bark=mat(0xaaa689,'palm_tree_bark_diff',{normalMap:tex('palm_tree_bark_nor_gl',true),normalScale:new T.Vector2(.58,.58)}),
 cliff=mat(0xf3f7ea,'mossy_rock_diff',{normalMap:tex('mossy_rock_nor_gl',true),normalScale:new T.Vector2(.77,.77)}),
 bank=mat(0xcdd3bb,'brown_mud_leaves_01_diff'),moss=mat(0xb1c569,'rock_pitted_mossy_diff'),wood=mat(0xe2d9b9,'weathered_planks_diff'),
 slate=mat(0xabb4af,'dirty_concrete_Diffuse'),galv=metal(0xffffff,38),
 opaque=mat(0xfffcdf,null,{shininess:28,specular:0x49544a}),trunk=mat(0x9f9077,'moss_wood_diff');
function group(parent=scene){
 let g=new T.Group();if(parent)parent.add(g);return g
}
function mk(g,m,p=scene,c=true,r=true){let o=new T.Mesh(g,m);o.castShadow=c;o.receiveShadow=r;p.add(o);return o}
const axes=[V(1,0,0),V(0,1,0),V(0,0,1)],Y=axes[1],X=axes[0],Z=axes[2],tw=0xffffff;
// Area-weighted vertex normals and a tight bounding sphere in contiguous
// arrays. Avoid three attribute reads/writes and several temporary vectors
// per corner while constructing the river. Keep positions and UVs untouched.
function finishBankGeometry(g,packed){
 const p=g.attributes.position.array,index=g.index.array;
 const sums=new Float32Array(p.length);
 let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity,z0=Infinity,z1=-Infinity;
 for(let i=0;i<p.length;i+=3){
   const x=p[i],y=p[i+1],z=p[i+2];
   x0=min(x0,x);x1=max(x1,x);y0=min(y0,y);y1=max(y1,y);z0=min(z0,z);z1=max(z1,z)
 }
 const mid=V((x0+x1)*.5,(y0+y1)*.5,(z0+z1)*.5);
 for(let i=0;i<index.length;i+=3){
   const a=index[i]*3,b=index[i+1]*3,c=index[i+2]*3;
   const x=p[c]-p[b],y=p[c+1]-p[b+1],z=p[c+2]-p[b+2];
   const u=p[a]-p[b],v=p[a+1]-p[b+1],w=p[a+2]-p[b+2];
   const nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u;
   sums[a]+=nx;sums[a+1]+=ny;sums[a+2]+=nz;
   sums[b]+=nx;sums[b+1]+=ny;sums[b+2]+=nz;
   sums[c]+=nx;sums[c+1]+=ny;sums[c+2]+=nz
 }
 let radius2=0;
 const normals=packed?new Int16Array(p.length):sums;
 for(let i=0;i<p.length;i+=3){
   const x=p[i]-mid.x,y=p[i+1]-mid.y,z=p[i+2]-mid.z;
   radius2=max(radius2,x*x+y*y+z*z);
   const a=sums[i],b=sums[i+1],c=sums[i+2];
   const scale=1/(sqrt(a*a+b*b+c*c)||1);
   if(packed){
     normals[i]=Math.round(a*scale*32767);normals[i+1]=Math.round(b*scale*32767);normals[i+2]=Math.round(c*scale*32767)
   }else{
     normals[i]=a*scale;normals[i+1]=b*scale;normals[i+2]=c*scale
   }
 }
 g.setAttribute('normal',new T.BufferAttribute(normals,3,packed));
 g.boundingSphere=new T.Sphere(mid,sqrt(radius2))
}
// Keep world positions and repeating UVs in full precision. Compact
// static vertex colours without clipping the sunlit values above 1.0.
// Older WebViews without native half conversion keep the float path.
function packBankSurface(g){
 const {color,uv}=g.attributes;
 if(typeof Float16Array==='function'&&T.Float16BufferAttribute&&ren.capabilities.isWebGL2){
   const rgb=new Float16Array(color.array);
   g.setAttribute('color',new T.Float16BufferAttribute(new Uint16Array(rgb.buffer),3))
 }
 const tex=uv.array;
 for(let j=0;j<tex.length;j++)if(tex[j]<0||tex[j]>1)return;
 const fixed=new Uint16Array(tex.length);
 for(let j=0;j<tex.length;j++)fixed[j]=Math.round(tex[j]*65535);
 g.setAttribute('uv',new T.BufferAttribute(fixed,2,true))
}
class Bucket {
 constructor(){this.k=new Map()}
 get(m){if(!this.k.has(m))this.k.set(m,{p:[],uv:[],c:[],i:[]});return this.k.get(m)}
 vert(q,p,c,u,v){q.p.push(p.x,p.y,p.z);q.c.push(c.r,c.g,c.b);q.uv.push(u,v)}
 quad(m,a,b,c,d,k=tw,w=1,h=1,cu=0,cv=0,k2=null){
   let q=this.get(m),i=q.p.length/3;let col=C(k),col2=k2===null?col:C(k2);
   this.vert(q,a,col,cu,cv);this.vert(q,b,col,w+cu,cv);this.vert(q,c,col2,w+cu,h+cv);this.vert(q,d,col2,cu,h+cv);q.i.push(i,i+1,i+2,i,i+2,i+3);
 }
 ell(m,p,s,c=tw,N=12,H=8,rot=null,mottle=0){
   let q=this.get(m),c0=C(c),i=q.p.length/3;
   for(let j=0;j<=H;j++){
    let a=j*Math.PI/H,r=sin(a);
    for(let n=0;n<=N;n++){
     let b=n*TAU/N,v=V(s[0]*r*cos(b),s[1]*cos(a),s[2]*r*sin(b));if(rot)v.applyEuler(rot);
     this.vert(q,p.clone().add(v),mottle?tint(c0,1+rnd()*mottle):c0,n/N,1-j/H);
     let h=i+j*(N+1)+n;if(j*n)q.i.push(h-N-2,h-1,h,h-N-2,h,h-N-1)
    }
   }
 }
 tube(m,a,b,ra,rb=ra,c=tw,N=7,rep=1,cap=false){
  if(this.packed&&m.userData.fineTwigs&&max(ra,rb)<.035)N=min(N,3);
  let along=b.clone().sub(a),len=along.length();if(len<.0001)return;along.normalize();
  let h=V().crossVectors(along,abs(along.y)<.96?Y:X).normalize(),v=V().crossVectors(along,h);
  let q=this.get(m),i=q.p.length/3,cc=C(c),w=Math.max(.1,ra*TAU*rep),e=len*rep;
  for(let j=0;j<=N;j++){let n=j*TAU/N,u=h.clone().multiplyScalar(cos(n)).addScaledVector(v,sin(n));
   this.vert(q,a.clone().addScaledVector(u,ra),cc,j*w/N,0);this.vert(q,b.clone().addScaledVector(u,rb),cc,j*w/N,e);
   let t=i+2*j;if(j){q.i.push(t-2,t,t+1,t-2,t+1,t-1);if(cap&&j>1)q.i.push(i,t,t-2,i+1,t-1,t+1)}
  }
 }
 branch(m,pts,r1,r2,c,n=6,rep=1){for(let j=1;j<pts.length;j++)this.tube(m,pts[j-1],pts[j],lerp(r1,r2,(j-1)/(pts.length-1)),lerp(r1,r2,j/(pts.length-1)),c,n,rep)}
 beam(m,a,b,w,h,c=tw,up=Y,rep=.6){
  let f=b.clone().sub(a),l=f.length();if(l<.00001)return;f.normalize()
  let x=V().crossVectors(f,abs(f.dot(up))>.98?X:up).normalize(),y=V().crossVectors(x,f).normalize();
  let pts=[];for(let p of [a,b])for(let [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]])pts.push(p.clone().addScaledVector(x,w*.5*i).addScaledVector(y,h*.5*j));
  for(let k=0;k<4;k++){let l2=(k+1)%4;this.quad(m,pts[k],pts[k+4],pts[l2+4],pts[l2],c,l*rep,(k%2?h:w)*rep,.031*k,.07)}
  this.quad(m,pts[0],pts[1],pts[2],pts[3],c,w*rep,h*rep);this.quad(m,pts[4],pts[7],pts[6],pts[5],c,h*rep,w*rep)
 }
 box(m,p,w,h,d,c=tw,rep=.6){this.beam(m,add(p,0,0,-d/2),add(p,0,0,d/2),w,h,c,Y,rep)}
 build(target=scene,shadow=true){
  let out=[];for(let [m,q] of this.k){if(!q.p.length)continue;let g=new T.BufferGeometry();
    for(let [k,v,n] of [['position',q.p,3],['uv',q.uv,2],['color',q.c,3]])g.setAttribute(k,new T.Float32BufferAttribute(v,n));
    if(leanScenery&&q.p.length>=960)packBankSurface(g);
    g.setIndex(q.i);
    if(q.p.length>=960)finishBankGeometry(g,leanScenery);
    else{g.computeVertexNormals();g.computeBoundingSphere()}
    out.push(mk(g,m,target,shadow&&m.userData.cast!==false,true))
  }this.k.clear();return out
 }
}
function ring(B,m,center,r,w,c=tw,n=36,axis=Y){
 let x=abs(axis.y)>.9?X:V().crossVectors(axis,Y).normalize(),y=V().crossVectors(axis,x).normalize(),last=null;
 for(let j=0;j<=n;j++){let a=j*TAU/n,p=center.clone().addScaledVector(x,r*cos(a)).addScaledVector(y,r*sin(a));if(j)B.tube(m,last,p,w,w,c,5);last=p}
}
function spriteTex(){
 return canvasMap(128,128,(g,w)=>{let s=g.createRadialGradient(64,64,0,64,64,64);for(let [p,a] of [[0,1],[.12,.85],[.32,.42],[.58,.13],[1,0]])s.addColorStop(p,'rgba(255,255,255,'+a+')');g.fillStyle=s;g.fillRect(0,0,w,w)})
}
const bloomMap=spriteTex();
function shine(parent,p,c,size,opacity=.7){
 let m=new T.SpriteMaterial({map:bloomMap,color:c,transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
 let o=new T.Sprite(m);o.position.copy(p);o.scale.setScalar(size);parent.add(o);return o
}
const ball=(p,r,col,par)=>{let s=mk(new T.SphereGeometry(r,12,8),new T.MeshBasicMaterial({color:col,toneMapped:false}),par,false,false);s.position.copy(p);return s};
const skyGeo=new T.SphereGeometry(170,44,28);
const sky=mk(skyGeo,new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:
`
varying vec3 d;
float rockHash(float h){return fract(sin(h*11.813)*4137.116);}
float ridgeNoise(float x){
 float a=floor(x);float r=fract(x);return mix(rockHash(a),rockHash(a+1.),r*r*(3.-2.*r));
}
void main(){
 vec3 v=normalize(d);
 float f=pow(max(dot(v,normalize(vec3(-.38,.52,-.87))),.0),9.);
 vec3 c=mix(vec3(.72,.81,.832),vec3(.145,.315,.477),smoothstep(.0,.79,v.y));
 float h=atan(v.x,-v.z);
 float billow=.44*ridgeNoise(5.3*h+6.*v.y)+.25*ridgeNoise(14.*h-19.*v.y)+.18*ridgeNoise(47.*h+5.3*v.y);
 c=mix(c,vec3(.82,.88,.9),billow*.68);
 c+=vec3(1.36,1.075,.642)*f;
 float tree=.013*ridgeNoise(h*273.+.56)+.004*ridgeNoise(921.*h);
 float remote=.047+.193*ridgeNoise(4.6*h-6.13)+.065*ridgeNoise(h*12.)+.026*ridgeNoise(h*37.)+tree;
 c=mix(c,vec3(.47,.565,.566)+vec3(.58,.54,.47)*f,1.-smoothstep(remote-.005,remote,v.y));
 float hill=.014+.109*ridgeNoise(7.2*h+1.97)+.052*ridgeNoise(20.*h)+.015*ridgeNoise(h*74.)+1.4*tree;
 c=mix(c,vec3(.306,.407,.389)+vec3(.34,.329,.28)*f+.038*ridgeNoise(96.*h),1.-smoothstep(hill-.003,hill,v.y));
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`}),scene,false,false);
const world=group(),segments=[],falls=[],signals=[],bubbles=[];
const drawLetter=(B,par,txt,p,w,h,col='#f2e8bf',paint='#223128')=>{
 let t=canvasMap(768,224,(g,W,H)=>{g.fillStyle=paint;g.fillRect(0,0,W,H);g.strokeStyle=col;g.lineWidth=5;g.strokeRect(13,13,742,198);g.font='bold 125px "Yu Gothic","Meiryo",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;g.fillText(txt,384,120,672);
 for(let k=0;k<3100;k++){g.fillStyle='rgba(20,15,00,.16)';g.fillRect(rnd()*W,rnd()*H,rnd()*4,1+rnd()*4)}});
 let o=mk(new T.PlaneGeometry(w,h),new T.MeshPhongMaterial({map:t,side:T.DoubleSide,shininess:1}),par);o.position.copy(p);return o
};
