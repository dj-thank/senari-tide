const $stage=$('stage');let viewportW=1280,viewportH=720,aspect=16/9,frameCounter=0,ql=bootLight?.64:1;
// This state is needed by the first resize, before the play loop loads.
let performanceMode=bootLight?1:0,mirrorDirty=true;
const mobileBudget=()=>compactGPU&&performanceMode!==2;
const bufferEdge=Math.min(ren.capabilities.maxTextureSize,ren.getContext().getParameter(ren.getContext().MAX_RENDERBUFFER_SIZE),compactGPU?1600:2048);
const pixelBudget=compactGPU?1152000:2073600;
function resize(){
 viewportW=Math.max(1,Math.floor(window.innerWidth));viewportH=Math.max(1,Math.floor(window.innerHeight));aspect=viewportW/viewportH;
 const long=max(viewportW,viewportH),area=viewportW*viewportH;
 // Bound the expensive 3D colour/depth passes independently of the HUD.
 const small=mobileBudget();
 const px=min(window.devicePixelRatio||1,small?1.25:1.5,bufferEdge/long,sqrt((small?840000:pixelBudget)/area))*ql;
 const width=max(1,Math.floor(viewportW*px)),height=max(1,Math.floor(viewportH*px));
 sprayWindow.value=height;
 // A single integer resize per frame. Never allocate the old CSS size at the new DPR.
 if(ren.domElement.width!==width||ren.domElement.height!==height){
   ren.setDrawingBufferSize(width,height,1);
 }
 ren.domElement.style.width=viewportW+'px';ren.domElement.style.height=viewportH+'px';
 cam.aspect=aspect;cam.fov=aspect>1.27?61.5:Math.min(88,70/aspect+10);cam.updateProjectionMatrix();
 const scale=min((small?680:compactGPU?864:1256)/long,small?.62:.81)*ql;
 mirrorDirty=true;
 reflection.setSize(max(1,Math.round(viewportW*scale)),max(1,Math.round(viewportH*scale)))
}
resize();
// Keep silhouettes loaded until they are lost in the haze. The edge
// plants have a shorter range than bridgework and the canopy behind it.
function revealAt(d){
  const light=ql<.68,mobile=leanScenery&&mobileBudget();
  const horizon=mobile?(light?96:104):(light?112:124);
  for(const {par,start,end,bank} of segments){
    par.visible=start<=d+horizon&&end>=d-4;
    bank.visible=start<=d+(light?74:83)&&end>=d-2
  }
  clipThickets(d)
}
function drawView(t,d,level=0,jolt=0,look=0){
  revealAt(d);waterlineVisibility(d,level);
  const motion=comfort.gentler?.14:1;
  const timeHit=state==='go'?t-elapsedHit:12;
  const punch=smooth(timeHit/.067)*(1.-smooth((timeHit-.061)/.312));
  const recover=smooth((timeHit-.132)/.178)*(1.-smooth((timeHit-.292)/.216));
  const heading=state==='go'&&hitSite?Math.tanh((hitSite.x-.5)*6.8):0;
  let shake=motion*jolt*jolt*(.526+.474*smooth(timeHit/.479)),tilt=motion*(.0113*sin(t*2.05)+.026*cos(.11*d));
  const keel=tideAtRange(level,0);
 let y=keel+1.958+motion*(.039*sin(t*3.16)+.041*cos(d*.59))+.115*shake*sin(t*128.8),
      p=here(d, .34*sin(t*.62)+.118*shake*cos(t*93.2),y),q=here(d+14,look,lerp(keel,level,.488)+2.36+.21*sin(t*.74)+.5*shake);
  if(state==='go'){
    p.x+=cox.x;q.x+=.732*cox.x+.151*cox.v;
    if(rapidsRun)q.x+=blackwater.glance(t);
    p.y+=motion*.077*abs(cox.lean)*12;
    if(finishAt)p.y+=2.1*dockSurge(t-finishAt);
    tilt-=motion*cox.lean;
  }
  const watchTrain=state==='go'?lastTrain.cinematic(p,q):0;
  const zoom=state==='go'?whistle.fraction:0;
  const targetZoom=1+motion*zoom*.079+.387*watchTrain;
  if(abs(cam.zoom-targetZoom)>.00005){cam.zoom=targetZoom;cam.updateProjectionMatrix()}
  cam.position.copy(p);cam.lookAt(q);cam.rotateZ(tilt+.046*shake*sin(t*44.1));if(state==='go'){
    const a=t-lastShot,z=(1.-Math.exp(-273*a))*Math.exp(-31*a);
    const dip=.013*Math.exp(-a*16.)*sin(a*49.);
    cam.rotateX(motion*(.0112*z+dip*.64+.043*punch-.019*recover));cam.rotateZ(motion*(.0051*z*cos(strikeN*2.77)-heading*(.087*punch-.034*recover)));
    if(finishAt){cam.rotateX(.84*dockSurge(t-finishAt));cam.rotateZ(-.356*motion*dockSurge(t-finishAt))}
  }
  cam.updateMatrixWorld();
  sky.position.copy(p);boat.position.copy(p);updateLaunch(t,d);
  setLaunchAttitude(t,d,keel,jolt);
  if(state==='go'){
    boat.rotation.z-=1.32*cox.lean;boat.rotation.y-=.012*cox.v;
    boat.rotation.x+=.104*abs(cox.lean)+(finishAt?1.52*dockSurge(t-finishAt):0);hullMotion.value.y=max(-1.39,min(1.39,hullMotion.value.y+cox.v*.22))
  }
  let target=here(d+16);sun.target.position.copy(target);sun.position.copy(add(target,-22,39,-21));
  breeze.value=t;tideHeight.value=level;sea(t,level);weather(t,d);watchLights.move(t,d);if(state==='go')lastTrain.move();if(v4.deck&&state!=='go')scanWaters(t,d);
}
let capturedForest=false;
function captureForest(){
 const target=new T.CubeCamera(.26,148,arborealCube),vis=boat.visible;let old=surface.visible;
 target.position.copy(here(25,-.25,2.73));surface.visible=boat.visible=swarm.visible=titan.visible=false;
 target.update(ren,scene);lineSky.value=arborealCube.texture;rapids.uniforms.forestSky.value=arborealCube.texture;
 surface.visible=old;boat.visible=vis;swarm.visible=true;capturedForest=true
}
function paint(t,force=false){
 if(expressLine.showing){expressLine.draw(t,force);return}
 if(!capturedForest)captureForest();
 ren.info.reset();
 // Stagger the two additional scene renders on phones. Never reuse a
 // discarded render target on the first frame after a resize.
 const small=mobileBudget(),light=ql<.68;
 const shadowPeriod=small?(light?10:8):performanceMode===2?2:light?9:5;
 const mirrorPeriod=small?(light?5:4):performanceMode===2?1:light?4:2;
 if(force||frameCounter%shadowPeriod===0)ren.shadowMap.needsUpdate=true;
 if(force||mirrorDirty||frameCounter%mirrorPeriod===(small?2:0)){reflect(t);mirrorDirty=false}
 seatHalos(cam);finishFrame(t);frameCounter++;
}
// The static index buffer is binned by distance along the river once.
// Trim invisible near and far triangles with one draw range per material.
const thickets=[],hazeScreens=new Map();
function featherEnds(m,distance){
  if(hazeScreens.has(m))return;
  // A binned strip can split a branch. Submerge its last few metres in
  // atmospheric noise before changing the index range, in both eyes of
  // the water reflection. World distance makes the transition independent
  // of the field of view or which way the camera is looking.
  const edge={value:distance},before=m.onBeforeCompile,cache=m.customProgramCacheKey();
  hazeScreens.set(m,{edge,distance});
  m.customProgramCacheKey=()=>cache+'-riverDepth1';
  m.onBeforeCompile=function(shader,renderer){
     before.call(this,shader,renderer);
     shader.uniforms.foliageLimit=edge;
     shader.vertexShader='varying float depthInValley;\n'+shader.vertexShader.replace('#include <project_vertex>',`
       depthInValley=-(modelMatrix*vec4(transformed,1.)).z;
       #include <project_vertex>
     `);
     shader.fragmentShader='uniform float foliageLimit;varying float depthInValley;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
       #include <clipping_planes_fragment>
       float bankRange=foliageLimit-depthInValley;
       if(bankRange<13.){
          float sampleAt=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
          if(sampleAt>=smoothstep(0.,13.,bankRange))discard;
       }
     `)
  }
  m.needsUpdate=true
}
function sliceRiver(){
 const horizon=new Map([[crown,68],[mature,63],[tideBark,39],[leaf,52],[green,43],[fern,47],[trunk,54],[bark,56],[runningHead,63],[sleeper,56],[flaked,62],[litter,29]]);
 for(let {par,start} of segments)par.traverse(o=>{
  const far=horizon.get(o.material),g=o.geometry;
  if(!far||!g?.index||g.index.count<660)return;
  // Stable counting sort. Never grow an array of boxed indices for
  // every metre of every material while the river loads on a phone.
  const p=g.attributes.position.array,i=g.index.array;
  const bins=new Uint8Array(i.length/3),bound=new Uint32Array(65);
  for(let m=0;m<i.length;m+=3){
    let a=i[m],b=i[m+1],c=i[m+2];
    let dist=-(p[a*3+2]+p[b*3+2]+p[c*3+2])/3,side=abs(p[a*3]+p[b*3]+p[c*3])/3;
    let j=min(63,max(0,Math.floor(dist-start+12-min(side*.38,5))));
    bins[m/3]=j;bound[j+1]+=3
  }
  for(let j=1;j<=64;j++)bound[j]+=bound[j-1];
  const cursor=bound.slice(0,64),sorted=new i.constructor(i.length);
  for(let m=0;m<i.length;m+=3){
    const j=bins[m/3],offset=cursor[j];
    sorted[offset]=i[m];sorted[offset+1]=i[m+1];sorted[offset+2]=i[m+2];
    cursor[j]+=3
  }
  i.set(sorted);
  featherEnds(o.material,far);
  thickets.push({start,far,g,bound})
 })
}
function clipThickets(d,mirror=false){
 // The reflected branch ends occupy a much smaller solid angle. Fade the
 // fine vegetation there before rendering the full skyline on the bank.
 const scale=mobileBudget()?(mirror?(ql<.68?.55:.61):(ql<.68?.75:.89)):mirror?(ql<.68?.642:.717):(ql<.68?.777:.957);
 for(const {edge,distance} of hazeScreens.values())edge.value=d+Math.round(scale*distance)+4;
 for(const v of thickets){
   const lo=Math.floor(d-v.start+9),hi=lo+Math.round(scale*v.far)+10;
   let left=v.bound[min(64,max(0,lo))],right=v.bound[min(64,max(0,hi))];
   if(v.g.drawRange.start!==left||v.g.drawRange.count!==right-left)v.g.setDrawRange(left,right-left)
 }
}
async function initWorld(step){
 seed=282188381;
 // Give input, texture decoding and the loading bulletin a turn between
 // successive reaches. Snapshot the same seed regardless of the first trip.
 for(let d=-32;d<=reach;d+=32){
    riverSection(d);
    await step(.09+.555*(d+64)/(reach+48))
 }
 shadeUpperValley();sliceRiver();
 await step(.71);bodyColliders();launch();growRoost();disperse();
 layoutSeed=611351203
}

// Compile the two eye shaders and allocate the small shell meshes during
// the launch card. Use an unused departure rig, outside all hit tests.
function warmScout(kind='clamp',slot=1,pool=flyOff){
 const k=pool[slot].mesh;
 hunt.reset(k,kind);k.visible=true;k.position.copy(here(9,-.73,1.85));
 return k
}
function parkScout(k){
 k.visible=false;k.position.set(0,0,0);hunt.reset(k,'hunter')
}
function prepareLabels(){
 // Lay out the real helm controls while the charts are still loading. On cold
 // Windows font caches the first paint of the CJK labels can cost a turn.
 // Do not hold up startup in hidden tabs, or expose controls to input/AT.
 const hud=$('hud'),turn=$('turn'),w=$('turnWay'),caption=$('turnText');
 hud.style.opacity='.002';hud.inert=true;
 hud.hidden=turn.hidden=false;
 w.textContent='A';w.dataset.bear='left';caption.textContent='左へ切れ';
 $('port').classList.add('safe');
 return ()=>{
  hud.hidden=turn.hidden=true;hud.inert=false;hud.style.opacity='';
  w.textContent=caption.textContent='';delete w.dataset.bear;
  $('port').classList.remove('safe')
 }
}
// Exercise the real water and lighting paths before input is accepted. Merely
// compiling the main view misses the clipped reflection variants. Keep this
// pass offscreen and restore the scene before the first visible frame.
async function prepareEncounters(step){
 if(!capturedForest)captureForest();
 await step(.944);
 const origin=titan.position.clone(),visible=titan.visible,previous=ren.getRenderTarget();
 const crest=marks[0]?.lit,finish=crest?.material;
 const extras=[plumes[0]?.o,shards[0]?.o,...blackwater.samples()];
 const fxList=extras.filter(Boolean).map(o=>({o,position:o.position.clone(),show:o.visible}));
 const plane=filmPlane||new T.WebGLRenderTarget(2,2);
 const scout=warmScout();
 const oldClips=ren.clippingPlanes,prevBow=foam.visible;
 try{
   for(let obj of [carriage.flash,carriage.cases[0].shell,carriage.mist[0].f])obj.visible=true;
   foam.visible=true;
   titan.visible=true;titan.position.copy(here(18,0,1.53));
   if(crest)crest.material=spent;
   for(let {o} of fxList){o.position.copy(here(8,.6,.35));o.visible=true}
   ren.shadowMap.needsUpdate=true;
   reflect(clock);
   await step(.967);
   ren.setRenderTarget(plane);ren.render(scene,cam);
 }finally{
   parkScout(scout);
   titan.position.copy(origin);titan.visible=visible;
   if(crest)crest.material=finish;
   for(let {o,position,show} of fxList){o.position.copy(position);o.visible=show}
   for(let obj of [carriage.flash,carriage.cases[0].shell,carriage.mist[0].f])obj.visible=false;
   foam.visible=prevBow;ren.clippingPlanes=oldClips;ren.setRenderTarget(previous);
   if(!filmPlane)plane.dispose();
   ren.shadowMap.needsUpdate=true;
 }
}
// Enqueue the two shader variants before the first texture upload. Three r15x
// latches the global clipping state at render, hence the empty reflection pass.
// No camera, target, or clipping state is left changed while awaiting the GPU.
function warmPrograms(){
 if(!ren.compileAsync||!ren.extensions.get("KHR_parallel_shader_compile")||!filmPlane)return Promise.resolve();
 // Some materials otherwise only exist on the first encounter frame.
 // Queue them for both eyes of the water reflection as well.
 blackwater.samples();
 const crest=marks[0]?.lit;
 const unlit=crest?new T.Mesh(crest.geometry,spent):null;
 if(unlit)scene.add(unlit);
 const scout=warmScout(),target=ren.getRenderTarget(),planes=ren.clippingPlanes,requests=[];
 try{
   ren.setRenderTarget(filmPlane);
   requests.push(ren.compileAsync(scene,cam));
   ren.clippingPlanes=[clip];ren.setRenderTarget(reflection);
   ren.render(new T.Scene(),cam);
   requests.push(ren.compileAsync(scene,cam));
 }finally{
   if(unlit)scene.remove(unlit);
   parkScout(scout);ren.clippingPlanes=planes;ren.setRenderTarget(target);
 }
 return Promise.all(requests)
}
