// Objects on the rescue line have fixed kilometre posts. No sprite cards
// for buildings or the illuminated portion of the bore.
function rescueCoast(rig){
 const {world,coast}=rig,root=group(world),deck=group(root);
 const terminus=makeTerminal(root,true),door=floodDoor(root,lampMaterial());
 const town=typeof cityInTide==='function'?cityInTide(root,lampMaterial()):null;
 function lampMaterial(){return new T.MeshBasicMaterial({color:0xffffff,vertexColors:true,side:T.DoubleSide,toneMapped:false})}
 const amber=0xffbb62,straw=0xffe4ac;
 const rand=localRandom(771468),U=(a,b)=>lerp(a,b,rand());
 const lamp=new T.MeshBasicMaterial({color:0xffffff,vertexColors:true,side:T.DoubleSide,toneMapped:false});
 const pearl=mat(0xf6e9cc,'dirty_concrete_Diffuse',{shininess:17,specular:0x494444});
 const tube=metal(0xa3c5c7,57),worn=metal(0xe1e2cf,29,{map:tex('rusty_metal_04_diff'),normalMap:tex('rusty_metal_04_nor_gl',true),normalScale:new T.Vector2(.35,.35)});
 const stoneMat=mat(0xc7ccbd,'rock_moss_set_01_diff_1k',{normalMap:tex('rock_moss_set_01_nor_gl_1k',true),normalScale:new T.Vector2(.99,.96)});
 const solid=mat(0xf1faf8,null,{shininess:23});
 const build=(b,parent,cast=false)=>b.build(parent,cast);
 function hut(b,x,y,z,r){
    b.box(pearl,V(x,y+1.54,z),5*r,3.1,4.3*r,0xb0a88a);
    b.box(worn,V(x,y+3.14,z),5.35*r,.21,4.68*r,0x566960);
    for(let s of signs){
       b.beam(worn,V(x+s*2.79*r,y+3.21,z),V(x,y+4.04,z),4.89*r,.088,0xa8462b);
       for(let j=0;j<3;j++){
         let p=V(x+(j-1)*r*1.3,y+1.67,z+2.16*r*s);
         b.box(tube,p,1.025,1.34,.13,0x192e31);
         b.box(lamp,add(p,0,0,s*.078),.85,1.14,.06,j===0?0xe6aa5b:0x354c4b);
         b.box(worn,add(p,0,0,s*.114),.066,1.16,.071,0x79593c)
       }
    }
 }
 function bluff(b,s,n){
    // Eroded columnar rock under the lamp station.
    b.tube(stoneMat,V(0,-18,0),V(0,-.56,0),9.85,6.49,0x766c5c,18,.23,true);
    for(let j=0;j<20;j++){
       const a=j*TAU/20,r=U(5.5,8.2),y=U(-10,-.24);
       let p=V(r*cos(a),y,r*sin(a));
       b.tube(stoneMat,V((r+2.2)*cos(a),-18,(r+1.8)*sin(a)),p,U(2.45,4.92),U(.72,2.64),tint(0x697480,U(.74,1.24)),7,.22,true);
       if(j%3!==0)coast.cedar(b,p,U(1.25,4.31))
    }
    for(let i=0;i<9;i++){
       const angle=TAU*i/9;
       coast.cedar(b,V(cos(angle)*5,-.66,sin(angle)*5),U(2.36,6.18))
    }
    b.tube(pearl,V(0,-1.24,0),V(0,.1,0),6.53,6.04,0x827665,19,.26,true)
 }
 function lantern(){
    let node=group(root),b=new Bucket();
    bluff(b);hut(b,2.21,.12,2.74,.76);
    const foot=V(-.65,0,-.88);
    const post=(h0,h1,r,w,c,m=pearl,n=30)=>b.tube(m,add(foot,0,h0,0),add(foot,0,h1,0),r,w,c,n,.38,true);
    post(0,1.56,3.12,2.74,0xb5af99);post(1.56,16.51,2.57,1.71,0xfcf2d8);
    for(let i=0;i<23;i++){const h=i*.638+1.684,r=2.62-(h-1.56)*.058;post(h,h+.077,r,r-.009,0xb4ada0)}
    post(6.164,8.398,2.337,2.203,0xa82e22,solid);
    for(let j=0;j<8;j++){
       const h=2.68+j*1.716,dx=2.57-(h-1.73)*.057;
       b.box(tube,add(foot,0,h,dx),.615,.99,.094,0x242a28);
       b.box(lamp,add(foot,0,h,dx+.061),.427,.69,.092,j===6?0xffd38b:0x454432);
       b.box(pearl,add(foot,0,h-.499,dx),.794,.128,.27,0xe5ded4)
    }
    post(16,16.71,1.963,3.055,0xe2d4b0);post(16.65,16.92,3.09,3.09,0x42443c,tube);
    for(const y of [17.46,17.98,18.52])ring(b,tube,add(foot,0,y,0),2.89,.045,0x282a29,28);
    for(let i=0;i<20;i++){
       const a=i*TAU/20;
       const p=add(foot,cos(a)*2.89,16.92,sin(a)*2.89);
       b.tube(tube,p,add(p,0,1.62,0),.054,.041,0x1e3339,6)
    }
    post(16.91,17.72,1.483,1.313,0x334140,tube);
    post(17.71,19.975,1.274,1.274,0xffc671,lamp,20);
    for(let j=0;j<12;j++){
       const a=TAU*j/12,p=add(foot,1.295*cos(a),17.7,1.295*sin(a));
       b.tube(tube,p,add(p,0,2.36,0),.083,.083,0x232628,6)
    }
    for(let i=0;i<4;i++)ring(b,tube,add(foot,0,17.88+i*.653,0),1.31,.052,0x132826,24);
    post(19.93,20.24,1.884,1.952,0x202d32,tube);
    post(20.24,21.38,1.88,.385,0x394440,tube);post(21.38,23.05,.187,.047,0x1c3536,tube,10);
    build(b,node);
    const eye=add(foot,0,18.86,0),halo=shine(node,eye,0xffd792,9.77,.79);
    const lens=group(node);lens.position.copy(eye);
    const g=new T.CylinderGeometry(13,.34,105,23,1,true);
    g.translate(0,52.5,0);g.rotateZ(-Math.PI/2);
    const beam=mk(g,new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false,
      vertexShader:'varying vec2 source;void main(){source=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec2 source;void main(){float e=pow(clamp(1.-source.y,0.,1.),1.58);gl_FragColor=vec4(.98,.78,.45,e*.041);}'
    }),lens,false,false);beam.rotation.z=-.135;
    return {node,halo,lens}
 }
 const towers=Array.from({length:3},lantern);
 const yard=group(root);
 {
    // An offshore flood defence with machine rooms, wind vanes, ladders and
    // travelling hoists. The centre opening stays large enough for the boss.
    const b=new Bucket();
    for(const s of signs){
       const x=s*23;
       for(let i=0;i<7;i++){
         const a=x+s*5*i,hi=12+2.4*(i%3);
         b.box(pearl,V(a,-2,-i*1.8),4.41,31,.99,0x87999b);
         b.box(worn,V(a,-3,-i*1.8+.69),4.616,22,.744,0x5b7674);
         for(let j=0;j<15;j++)b.box(tube,V(a,7-j*1.42,-i*1.8+1.18),4.79,.11,.37,0x475960);
         b.box(pearl,V(a+2.33*s,-2,-i*1.8),1.574,34,5.01,0xb39f81);
         b.box(worn,V(a,hi,-i*1.8),6.34,3.28,5.68,0x335761);
         b.box(lamp,V(a,hi,-i*1.8+2.88),5.87,.296,.072,i%2?0xeba253:0xaee4da);
       }
       for(let j=0;j<2;j++){
          const p=V(x+s*1.8,15,-j*3.7);
          for(let k=0;k<6;k++){
             const y=k*2.15;
             b.beam(worn,add(p,-2,y,0),add(p,2,y+2.16,0),.174,.24,0xb85d35);
             b.beam(worn,add(p,2,y,0),add(p,-2,y+2.16,0),.174,.24,0xbd572e)
          }
          for(let d of signs)b.beam(worn,add(p,2*d,0,0),add(p,2*d,13,0),.38,.42,0xd9682f);
          b.beam(worn,add(p,-s*10,13,0),add(p,s*19,13,0),.71,.63,0xe37133);
          b.beam(worn,add(p,-s*10,14.39,0),add(p,s*19,14.39,0),.36,.45,0xf5ae67);
          for(let k=0;k<18;k++)b.beam(worn,add(p,s*(k*1.614-10),13,0),add(p,s*(k*1.614-8.4),14.39,0),.112,.127,0xcc5728)
       }
       b.box(tube,V(x,28.73,0),6.34,3.75,5.26,0x31535b);
       b.box(lamp,V(x,28.93,2.71),5.234,.638,.21,0x9cffff);
       for(let n=0;n<3;n++)b.tube(tube,V(x+n*s*5,13,-2),V(x+n*s*5,35-n*5,-2),.11,.057,0x283640,8);
       shine(yard,V(x,34.56,-2),0xff4135,4.813,.62)
    }
    build(b,yard)
 }
 const lineSignals=[];
 for(let j=0;j<7;j++){
   const plate=group(root),b=new Bucket(),s=j%2?1:-1;
   const col=j%3?0x46636a:0xe6a139;
   b.tube(worn,V(0,0,0),V(0,4.12,0),.093,.071,0xb57d57,9);
   b.box(tube,V(0,3.95,0),.91,2.46,.273,0x25383a);
   for(let n=0;n<3;n++){
     const h=4.615-n*.68;
     b.tube(worn,V(0,h,.119),V(0,h,.44),.341,.284,0x272829,15);
     b.tube(lamp,V(0,h,.401),V(0,h,.452),.196,.188,n===j%3?0xffb041:0x302821,16,1,true)
   }
   for(let i=0;i<5;i++)b.box(worn,V(0,.6+i*.419,.12),.31,.216,.038,i%2?0x202e31:col);
   build(b,plate);
   const gl=shine(plate,V(0,4.615-(j%3)*.68,.517),amber,1.56,.55);
   lineSignals.push({plate,gl,s})
 }
 // A loop of leaking service galleries and split cable trays. The tunnel
 // roof, rails and doors are drawn at the same 16m joints as the track.
 const sections=[];
 const arch=group(null);
 {
   const b=new Bucket();
   for(const s of signs){
     for(let i=0;i<4;i++){
       const x=s*(3.855-.061*i),y=.87+.083*i;
       b.tube(tube,V(x,y,.012),V(x,y,-16.012),.056,.056,i===3?0xae572a:0x455253,8);
     }
     b.box(worn,V(s*3.751,.628,-8),.461,.086,16,0x464944);
     for(let j=0;j<8;j++){
       b.box(tube,V(s*3.85,.922,-j*2),.151,.684,.129,0x141e1c);
       b.box(lamp,V(s*3.51,.722,-j*2),.032,.065,.538,0x3bdbbb)
     }
     b.box(slate,V(s*4.011,2.078,-6),.117,2.8,2.29,0x413c3a);
     b.box(worn,V(s*3.93,2.057,-6),.174,2.43,1.94,0x1c3739);
     b.box(lamp,V(s*3.81,3.207,-6),.105,.105,1.42,0x97e7d0);
     for(let i=0;i<4;i++)b.box(tube,V(s*3.79,2.24+.133*i,-6),.12,.048,1.34,0x547065);
     for(let i=0;i<2;i++){
       const q=V(s*3.635,3.056,-i*8-.06);
       shine(arch,q,0xffb363,1.899,.54);
       const p=add(q,-s*.15,.12,-.44);
       b.box(worn,p,.183,.515,.389,0x323231);
       b.box(lamp,add(p,-s*.101,0,.201),.141,.339,.107,0xffc477)
     }
   }
   b.box(slate,V(0,-.458,-8),8.72,.112,16,0x423e36);
   for(let j=0;j<4;j++){
      const p=V(0,7.142,-4*j);
      b.box(tube,p,.883,.231,1.683,0x222724);
      b.box(lamp,add(p,0,-.126,0),.587,.06,1.274,0xecd395)
   }
   build(b,arch)
 }
 for(let j=0;j<11;j++){const o=arch.clone();sections.push(o);root.add(o)}
 const streaks=(()=>{
   const n=compactGPU?327:709,pos=new Float32Array(n*6),geo=new T.BufferGeometry();
   const p=new T.BufferAttribute(pos,3);p.setUsage(T.DynamicDrawUsage);geo.setAttribute('position',p);
   const drops=Array.from({length:n},()=>[U(-13,13),U(0,12),U(0,25),U(.72,1.26)]);
   const o=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xe3fbff,transparent:true,opacity:.22,blending:T.AdditiveBlending,depthWrite:false}));o.frustumCulled=false;root.add(o);
   return (time,strength)=>{
     o.visible=strength>.019&&!comfort.gentler;
     if(!o.visible)return;
     o.material.opacity=.16*strength;
     for(let j=0;j<n;j++){
       const [x,y,z,r]=drops[j],q=(z+time*16*r)%25-25;
       const a=(y+12000-time*9.76*r)%12,b=(x+13000+time*2.96*r)%26-13;
       p.setXYZ(2*j,b,a,q);p.setXYZ(2*j+1,b+.051*r,a-.182*r,q+.284*r)
     }
     p.needsUpdate=true
   }
 })();
 function move(r,time,menu,lean,jolt,bump){
    if(cam.view?.enabled)cam.clearViewOffset();
    const {u,d,dark,night,dawn,after,id}=r,story=id===6&&!menu;
    const storm=id===6?(1-smooth((u-57)/79))*(.21+.58*smooth((u-6)/23)):id===2?1:id===4?.7:0;
    const stationShot=story?max(1-smooth((u-2.1)/4.01),smooth((u-497.41)/4.07)):0;
    const highSea=story?max(r.seaTown,r.u>262?smooth((u-374)/32):0):id===7?smooth((u-35)/14):id===5?1:id===3?smooth((u-96.1)/10.47):0;
    const water=-14.2+highSea*13.52;
    r.water=water;coast.sea.position.y=water;
    if(story&&u<10)pursuit.platform.along(d,false,u);else pursuit.platform.along(39,false,u);
    if(story&&u>484)terminus.along(d-signalBook.distance(504),true,u);else terminus.reset();
    if(town)town.move(r,time,water,menu);
    door.move(r,menu);
    const silhouette=story&&u<7.14||story&&u>494;
    carriage.frame.visible=!silhouette;
    rig.van.frame.visible=!silhouette||stationShot<.09;
    const sun=coast.sunward;
    coast.climate.set(night,dawn,storm,1);
    sun.set(id===6?lerp(.365,-.277,smooth((u-47)/189)):id===3?-.234:.377,.069+abs(dawn-.5)*.118,-1).normalize();
    const portrait=aspect<.9,drift=menu?.01:comfort.gentler?.2:1;
    const sway=sin(1.97*time)*.048*drift,hop=.022*cos(12.56*time)*drift;
    const punch=state==='go'&&time-lastShot<.15?.015*max(0,1-(time-lastShot)*9):0;
    cam.position.set(sway+lean*.714+jolt*drift*.057*sin(time*62),2.184+hop+.05*abs(lean)+.08*jolt*drift*cos(time*78),0);
    cam.lookAt(lean*.286+alignment.offset(d,11)*.33,2.43+.037*sin(time*.74)*drift,-11);
    cam.rotateZ((-.037*lean+.005*sin(time*4.7)+.017*jolt*sin(time*92))*drift);
    cam.rotateX(punch*drift);
    const reunion=story?smooth((u-501.423)/1.904):0;
    if(stationShot>0){
       cam.position.x+=.651*stationShot;
       const p=V(aspect<.83?5.276:4.714,2.383,-4.476);
       // On arrival pan from the station sign to the last passenger.
       if(reunion){
          cam.position.x-=reunion*(comfort.gentler?.19:.834);
          p.lerp(V(3.993,1.94,-6.278+d-signalBook.distance(504)),reunion)
       }
       const q=cam.getWorldDirection(V()).multiplyScalar(6.61).add(cam.position);
       cam.lookAt(q.lerp(p,stationShot))
    }
    const z=1+.044*bump+(aspect<.92?.033:.18)*stationShot+reunion*(comfort.gentler?.13:aspect<.92?.891:1.221);
    if(abs(cam.zoom-z)>.0001){cam.zoom=z;cam.updateProjectionMatrix()}
    cam.updateMatrixWorld();
    // The fog is kept translucent enough for the far aperture to be readable.
    world.fog.color.setHex(0x84989a).lerp(C(0x1c405b),night).lerp(C(0xbcdade),dawn).lerp(C(0x273539),dark);
    world.fog.density=.0099+.003*storm+.002*night+.0093*dark-.003*after;
    const flash=storm*(1-dark)*(1-smooth((u%22-.35)/.18))*smooth((u%22-.12)/.16);
    rig.sunKey.color.setHex(0xffdfae).lerp(C(0x9cc7eb),night);
    rig.sunKey.intensity=(3.53-1.77*night+.85*dawn)*(1-dark)+flash*.86;
    rig.skyFill.color.setHex(0xb1ddff).lerp(C(0x8eaac4),dark);
    rig.skyFill.groundColor.setHex(0xb09374).lerp(C(0x785041),dark);
    rig.skyFill.intensity=1.57-.59*night-.72*dark+.24*after;
    rig.beam.intensity=4.22+17*dark+3.3*night;rig.beam.color.setHex(0xffdba7);
    const lane=r.d%8;
    rig.headLight.position.set(Math.floor(r.d/8)%2?3:-3,3.066,lane-7.21);
    rig.headLight.intensity=dark*(20+4*cos(lane*.78));
    rig.rim.intensity=1.111-.51*dark;
    ren.toneMappingExposure=1.052+.13*dark+.44*after+.045*flash;
    skyReturn.value=.78-.54*dark;
    emulsion.uniforms.lamplight.value.set(.5,.521,dark*min(1.75,aspect),bump);
    rig.update(time,r,menu);
    carriage.frame.visible=!silhouette;
    for(let j=0;j<towers.length;j++){
       const q=menu?[39,88,151][j]:((14200+j*83.451-d)%244)-28;
       const side=menu?(j===0?-1:1):j%2===0?1:-1;
       const {node,lens,halo}=towers[j];
       node.visible=(!story||r.seaTown<.14&&u<403)&&(id!==7||u<43)&&q<147&&q>-21&&!r.tunnel(Math.floor((q+d)/16))&&!r.portal(Math.round((q+d)/16));
       node.position.set(side*(22.41+j*7.06)+alignment.offset(d,q)*.25,0,-q);
       const s=menu?.824:.93+j*.08;
       node.scale.setScalar(s);
       const a=time*.816+2.513*j;
       lens.rotation.y=a;halo.material.opacity=.51+.466*pow(max(0,sin(a)),7.3)
    }
    // Machinery on the breakwater fills the horizon as the train approaches.
    const inFight=story&&signalBook.fights.some(a=>u>=a.time-4.411&&u<=a.until+1.241);
    const remaining=(id===7?108:mailRoute.charts[id].boss)-u;
    yard.visible=!menu&&remaining<10.33&&id!==4&&id!==2&&(!story||u<499);
    if(yard.visible)yard.position.set(0,-4.5,-52-85*(1-smooth((11.39-remaining)/24.5))-14*cos(u*.046)+(story?max(0,d-signalBook.distance(481)):0));
    const base=Math.floor(d/16);
    for(const [j,part] of sections.entries()){
       const i=base+j-1,q=i*16-d;
       part.visible=r.tunnel(i)&&q<137;if(!part.visible)continue;
       const here=alignment.offset(d,q),to=alignment.offset(d,q+16);
       part.position.set(here,0,-q);part.rotation.y=-Math.atan2(to-here,16);part.scale.z=Math.hypot(1,(to-here)/16)
    }
    for(const [j,s] of lineSignals.entries()){
       const i=(Math.ceil((base-1-j*3)/21)*21+j*3),q=i*16+5-d;
       s.plate.visible=q>-6&&q<118&&!r.tunnel(i)&&!r.portal(i)&&!r.web(i)&&!menu&&remaining>3&&!inFight&&(!story||u<162||u>202);
       if(s.plate.visible){s.plate.position.set(alignment.offset(d,q)+2.451*s.s,0,-q);s.gl.material.opacity=.49+.227*cos(time*3.01+j)}
    }
    streaks(time,(.824*storm+.42*night)*(1-dark)*(menu?.48:1))
 }
 return {move,root}
}
