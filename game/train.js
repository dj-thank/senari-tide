// A second, forward-moving vehicle. Share the actual gun, casing pool,
// hit particles and post-process. The water renderer is asleep on the train.
const expressLine=(()=>{
 let world,coast,gantry,van,sunKey,skyFill,beam,on=false,timeThen=-1,axle=-1,pass=-1;
 let posts=[],dark=0,velocity=0,shift=0,swirl;
 let dust,downbeat=-11,rim,cabinFlash;
 tex('industrial_sunset_puresky_4k');
 const reduce=window.tidePort.motion;
 function create(){
    world=new T.Scene();world.fog=new T.FogExp2(0xe2b08a,.011);
    coast=estuaryCoast(world);gantry=viaduct(world,coast.cedar);van=brakeVan(world);
    // Foggy backlight through the open ironwork, warm reflected light from
    // the carriage and a blue sky above. Keep the same lamp count on entry.
    sunKey=new T.DirectionalLight(0xffdaa2,3.61);sunKey.castShadow=true;
    Object.assign(sunKey.shadow.camera,{left:-13,right:13,top:13,bottom:-13,near:.5,far:95});
    sunKey.shadow.mapSize.setScalar(compactGPU?768:1280);sunKey.shadow.camera.updateProjectionMatrix();
    sunKey.shadow.normalBias=.013;sunKey.shadow.bias=-.00024;
    sunKey.target.position.set(0,1.55,-9.6);sunKey.position.set(15,17,-48);
    skyFill=new T.HemisphereLight(0xd4e8ff,0xc9996e,1.34);
    beam=new T.PointLight(0xffd2ab,12.6,16,1.55);beam.position.set(-.18,3,.12);
    rim=new T.DirectionalLight(0xffe4ca,1.21);rim.position.set(-8,6,2);
    cabinFlash=deckFlash.clone();
    world.add(sunKey,sunKey.target,skyFill,beam,cabinFlash,rim);
    {
      let l=new T.PointLight(0xff9b4a,0,10.71,1.79);world.add(l);posts.push(l)
    }
    // Embers from the stack drift downwind. No particle surfaces are kept
    // at screen depth; the spindles, headlamp and flying insects occlude them.
    const g=new T.BufferGeometry(),particles=new Float32Array(285*3),k=new Float32Array(285*3),R=localRandom(124398);
    for(let i=0;i<285;i++){
       const w=i*3;
       particles[w]=R()*7-3.5;particles[w+1]=R()*4+2.7;particles[w+2]=R()*33;
       k[w]=R();k[w+1]=R();k[w+2]=R()
    }
    g.setAttribute('position',new T.BufferAttribute(particles,3));g.setAttribute('salt',new T.BufferAttribute(k,3));
    swirl={value:0};
    const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{now:breeze,drift:swirl},
      vertexShader:`attribute vec3 salt;uniform float now,drift;varying vec3 ink;
        void main(){
           float q=mod(position.z+drift*(.694+.169*salt.y),33.);
           vec3 p=vec3(position.xy,-q);
           p.y-=q*(.04+.107*salt.x);p.y+=sin(now*1.8+q*.41+salt.y*34.)*.23;
           p.x+=.52*sin(q*.33+salt.z*7.22+now)+q*(salt.x-.42)*.43;
           float hot=smoothstep(.75,.94,salt.z);
           ink=mix(vec3(.37,.31,.24),vec3(1.6,.548,.062),hot)*smoothstep(0.,3.,q)*(1.-smoothstep(16.,33.,q));
           gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
           gl_PointSize=clamp((25.+salt.z*13.)/max(1.,q),1.,5.);
        }`,
      fragmentShader:`varying vec3 ink;void main(){vec2 d=gl_PointCoord-.5;gl_FragColor=vec4(ink,(1.-smoothstep(.0,.269,dot(d,d)))*.64);}`
    });
    dust=new T.Points(g,m);dust.frustumCulled=false;world.add(dust);
    pursuit.construct(world)
 }
 function enter(){
    if(!world)create();
    if(on)return;
    // Restore the shared coast after a rescue-service journey.
    coast.sea.position.y=-14.2;coast.climate.set(0,0,0,0);
    coast.sunward.set(.318,.139,-1).normalize();dust.visible=true;
    on=true;world.add(carriage.frame,impactCloud);ren.shadowMap.needsUpdate=true;
    timeThen=-3;downbeat=-11;axle=pass=-1;
    D.body.classList.add('express');
 }
 function leave(){
    if(!on)return;
    envLens.value=arborealCube.texture;skyReturn.value=1;
    on=false;pursuit.restore();boat.add(carriage.frame);scene.add(impactCloud);
    D.body.classList.remove('express');
    ren.shadowMap.needsUpdate=true;ren.toneMappingExposure=1.07;cam.zoom=1;cam.updateProjectionMatrix();
    if(ac)for(const voice of hoverers)voice.level.setTargetAtTime(0,ac.currentTime,.023)
 }
 function set(time,preview){
    const braking=preview||!finishAt?0:Math.min(5.48,time-finishAt);
    const speed=preview?0:braking?16.472*(1.-braking/5.48):16.472+.407*sin(time*1.152);
    const routeTime=braking>0?finishAt:time;
    // At the departure screen keep the inspector's portrait in a clear
    // opening. The poles and cross-members must never cross the animal.
    const distance=preview?192.57+.132*sin(.664*time):16.472*routeTime+.407*(1-cos(routeTime*1.152))/1.152+16.472*braking*(1.-braking/10.96);
    const branch=preview?1:pursuit.branch;
    velocity=speed;shift=distance;
    dark=branch!==1?smooth((distance-367.4)/8.6)*(1.-smooth((distance-543)/9)):0;
    skyReturn.value=.765-.703*dark;
    const beat=1.-smooth(((distance+1.4)%16)/1.412);
    const rocking=reduce.matches?.13:1;
    const slide=preview?0:cox.x,shock=preview?0:shake*shake*rocking;
    const shoulder=.014*(cos(time*7.426)+.782*sin(time*12.89));
    const sway=sin(time*2.31)*.054+cos(time*6.671)*.011;
    const backwards=!preview&&finishAt?smooth((time-finishAt-2.081)/2.696):0;
    const x=sway*rocking+.427*slide+shock*.083*cos(time*142),
          y=2.149+(shoulder*.714-.031*beat+shock*.129*sin(time*163))*rocking+backwards*.254+.016*abs(slide);
    cam.position.set(x,y,0);
    // Let the train pull into the station before panning to its name.
    // In portrait leave the lower part of the frame free for the ticket.
    const portrait=smooth((1.14-aspect)/.45);
    const half=Math.tan(cam.fov*Math.PI/360);
    const yaw=backwards*(1.031-Math.atan(.395*min(1.47,aspect*half)*(1-portrait)));
    const tilt=lerp(2.005,y+1.437-4.933*portrait,backwards);
    cam.lookAt(.496*slide+.134*sin(time*.607)*rocking+10*sin(yaw),tilt,-10*cos(yaw));
    const a=time-lastShot,move=state==='go'&&a>=0;
    let kick=move?.0147*(1-Math.exp(-244*a))*Math.exp(-27*a):0;
    cam.rotateX((kick+.014*shock*sin(63.*time))*rocking);
    cam.rotateZ((.0081*sin(time*2.31)+.0023*cos(19.14*time)-.026*slide+kick*.429*cos(strikeN*2.31))*rocking);
    const zoom=1+(preview?0:whistle.fraction*.075)+.067*backwards;
    if(abs(cam.zoom-zoom)>.0001){cam.zoom=zoom;cam.updateProjectionMatrix()}
    cam.updateMatrixWorld();
    van.move(time,shock,speed);gantry.load(distance,branch);
    breeze.value=time;swirl.value=distance;
    coast.set(time,ql,distance,dark,branch);
    world.fog.color.setHex(0xd49a75).lerp(C(0x231a1b),dark);
    world.fog.density=.0087+.038*dark;
    skyFill.color.setHex(0xd9e8f7).lerp(C(0x779ac5),dark);
    skyFill.intensity=1.46-dark*1.106;
    sunKey.intensity=3.879*(1-dark);
    beam.intensity=3.77+dark*22.1;
    rim.intensity=1.28-1.042*dark;
    for(let i=0;i<posts.length;i++){
       const lamp=posts[i],q=(distance+4*i)%8;
       if(braking){
          // Reuse the tunnel light for the hooded platform fixture.
          lamp.position.set(3.44,3.742,-5.032+16.472*(5.48-braking)**2/10.96);
          lamp.intensity=(counter===4?9.36:6.081)*smooth((braking-2.624)/.892);
          continue
       }
       lamp.position.set(Math.floor(distance/8)%2?3.05:-3.05,3.137,-q);
       lamp.intensity=dark*(14.5+2.61*sin(distance*1.8))*smooth(q/1.3)*(1.-smooth((q-6.)/2.))
    }
    ren.toneMappingExposure=1.071+.072*dark;
    emulsion.uniforms.lamplight.value.set(.5,.5,0,preview?0:whistle.fraction);
    carriage.update(time)
 }
 function preview(time){enter();set(time,true);pursuit.invite(time)}
 function begin(pair=false){
    enter();timeThen=-1;axle=pass=-1;downbeat=-20;hullHistory.bank=0;
    pursuit.reset();set(0,false);if(pair){sound();return}pursuit.move(0);
    textLabel(throughLine.first?'乗り継ぎ　／　'+throughLine.first.score.toLocaleString('ja-JP')+' 点から夕凪へ':'最後尾を守れ　／　赤い口を狙え',2.43);
    sound()
 }
 function draw(time,force){
    coast.reflectSky();
    ren.info.reset();
    if(force||frameCounter%(mobileBudget()?(ql<.7?9:5):performanceMode===2?2:ql<.7?7:3)===0)ren.shadowMap.needsUpdate=true;
    cabinFlash.position.copy(deckFlash.position);cabinFlash.intensity=deckFlash.intensity;
    finishFrame(time,world);frameCounter++
 }
 // Warm the pooled scout, casings and muzzle flash under the actual
 // train lights. Keep the passage clock still until input is enabled.
 function prepare(){
    if(!ren.compileAsync||!ren.extensions.get('KHR_parallel_shader_compile'))return Promise.resolve();
    const prior=ren.getRenderTarget(),scout=warmScout('ram');
    try{
       world.add(scout);
       ren.setRenderTarget(filmPlane||null);
       // Queue variants for the telescope, the signal box, the tunnel and
       // every recoil effect while the image and sound data are decoding.
       return ren.compileAsync(world,cam)
    }finally{
       swarm.add(scout);parkScout(scout);ren.setRenderTarget(prior)
    }
 }
 function preheat(time){
    coast.reflectSky();
    const prior=ren.getRenderTarget(),tile=new T.WebGLRenderTarget(4,4);
    const scouts=[warmScout('ram',1,bugs),warmScout('hunter',0,bugs)];
    const pieces=[carriage.flash,carriage.cases[0].shell,carriage.mist[0].f];
    const armour=shards[0]?.o,old=armour?.position.clone();
    if(armour){pieces.push(armour);armour.position.set(0,1.71,-3.43)}
    try{
       // The first chase uses the other abdomen and rig. Exercise the
       // near and distant levels of detail before play, even on a cold GPU.
       for(const [i,scout] of scouts.entries()){
          world.add(scout);scout.position.set(i?.69:-.69,2.66,-4);
          fly(scout,time,1.24);hunt.pose(scout,time,1.24,.89,0,0,0)
       }
       for(const part of pieces)part.visible=true;
       ren.setRenderTarget(tile);ren.render(world,cam);
       // Warm the actual departure spans and the on-screen MSAA format as
       // well as the title bridge. No encounter clock or input is started.
       gantry.load(0,0);
       if(filmPlane)ren.setRenderTarget(filmPlane);
       ren.shadowMap.needsUpdate=true;
       for(const scout of scouts){
          scout.position.z=-67;fly(scout,time,1.24);hunt.pose(scout,time,1.24,.16,0,0,0)
       }
       ren.render(world,cam);
    }finally{
       gantry.load(shift,1);
       for(const part of pieces)part.visible=false;
       if(armour)armour.position.copy(old);
       for(const scout of scouts){swarm.add(scout);parkScout(scout)}
       ren.setRenderTarget(prior);tile.dispose();
       ren.shadowMap.needsUpdate=true
    }
 }
 function detachShadow(){
    if(!sunKey)return null;
    coast.resetProbe();
    const map=sunKey.shadow.map;sunKey.shadow.map=null;return map
 }
 // Two axles per bogie, 2.4 m wheelbase. Attacks follow the gauge joint
 // in world distance. Tunnel reflections are swept in on the downstream bus.
 function sound(){
    if(!ac)return;
    const now=ac.currentTime;
    if(now-timeThen<.022&&t>.07)return;
    timeThen=now;
    const drag=aftertide.showing?aftertide.drift:whistle.fraction;
    const rolling=aftertide.showing?sat(velocity/16):1;
    const slow=(1.-drag*.35)*(.81+.19*rolling),tap=Math.floor(shift/16);
    nearSteel=.21+dark*.79;waterSide=0;smoothedSpeed=slow;
    for(const a of fxReturns)a.v.gain.setTargetAtTime(a.gain*(1.27+2.06*dark),now,.116);
    if(tap!==axle&&rolling>.05){
        axle=tap;
        const k=(.18+.094*dark+.032*sin(1.49*axle))*(.37+.63*rolling);
        for(let j=0;j<2;j++){
           let a=j*.149/slow;
           trigger('thud',k,-.12+.14*j,slow*(1.244-j*.214),a,3261,.161,.412,.031);
           trigger(j?'metalB':'metal',k*.63,.36-.47*j,slow*(1.412-.155*j),a+.017,5608,.106,.74,.036);
           trigger('timber',k*.68,.15,slow*1.12,a+.048,2346,.18,.58,.09)
        }
        if(axle%4===1)trigger('rattle',.16,-.543,.752,.286,6921,.879,.34,.113)
    }
    const inside=dark>.26?1:0;
    if(pass!==inside){
       if(pass!==-1){
          trigger('bridgeB',.31,-.28,.886,0,9530,2.64,.768);
          trigger('train',.327,.37,inside?.717:1.07,.076,4687,2.81,.741)
       }
       pass=inside
    }
    if(t-downbeat>4.28&&rolling>.23){
       downbeat=t;trigger('bridge',.245,.286,slow*.749,.024,3617,4.814,.472,.166)
    }
    if(lastRound!==-1&&t-beatAt>.117&&(!held||finishAt||t-beatAt>.231))stopReport();
    gunMotion.gain.setTargetAtTime(t-beatAt<.11?.76:.983,now,.037);
    engine.gain.setTargetAtTime(finishAt?.429:.854,now,.073);fxBus.gain.setTargetAtTime(.916,now,.061);
    followTape(amb.grove,now,.012,0,.773,3400);
    followTape(amb.waterfall,now,.083-.05*dark,-.149,slow*1.283,4750);
    followTape(amb.hull,now,.13*rolling,-.407,slow*.766,2385);
    followTape(amb.engine,now,.052+rolling*(.205+.067*dark),-.097,slow*.764,1120);
    followTape(amb.wake,now,.036*rolling,.35,.672,1702);
    squall.sound(now,t);
    const sources=aftertide.showing?(aftertide.combat?.sounds||[]):pursuit.near();
    for(let i=0;i<hoverers.length;i++){
       const u=sources[i];
       followTape(hoverers[i],now,(u?.gain||0)*slow,u?.pan||0,(u?.rate||1)*slow,12941,.068)
    }
 }
 function contact(x,y,range=62,exhaustive=false){
    hitLens.setFromCamera({x:2*x-1,y:1-2*y},cam);
    hitLens.near=.89;hitLens.far=range;
    return gantry.strike(hitLens,exhaustive)
 }
 function step(dt){
    d=min(308,t*5.59);cox.move(dt);set(t,false);pursuit.move(dt);
    if(state!=='go')return;
    if(!held&&!handset.trigger)triggerIdle=true;
    else if(t+.00001>=fireAt&&!finishAt)pulse();
    drawImpacts(t);carriage.update(t);hud();sound()
 }
 function dual(now){set(now,false);sound()}
 // The mail train shares the vehicle, audio buses and frame targets.
 function rescue(preparing=false){
   // Only departure transfers the gun and effects into the train world.
   if(!preparing){enter();pursuit.reset()}
   return {world,coast,gantry,van,skyFill,sunKey,beam,rim,headLight:posts[0],
     resetMix(){timeThen=-1;axle=pass=-1;downbeat=-20},
     update(time,route,preview){
       dark=route.dark;shift=route.d;velocity=route.speed??16;
       breeze.value=time;swirl.value=-shift;dust.visible=dark>.1;
       gantry.forward(route);van.move(time,preview?0:shake,preview?0:velocity);
       coast.set(time,ql,14136-shift,dark,1);
       carriage.update(time);
       if(!preview)sound()
     }}
 }
 return {rescue,dual,get showing(){return on},begin,leave,step,draw,prepare,preheat,detachShadow,contact,preview,
         get dark(){return dark},get distance(){return shift}}
})();
