// 電気クラゲ. The bell rises with a pulse, the oral arms follow and the
// charged tips snap forward. An early hit is safe. Waiting may catch a
// whole flight inside the shock. No attacks or targets exist on day runs.
const medusa=(()=>{
 const landfalls=[8.86,20.82,28.09,34.99,41.66,49.30,52.32,55.76,58.68,62.34];
 const banks=[-1,1,1,-1,-1,1,-1,1,-1,1];
 const at=i=>landfalls[i],duration=i=>i===6?2.28:i>6?2.39:i===0?2.43:2.868;
 const bell=group(),skirt=group(bell),R=localRandom(8967153),parts=new Bucket();
 const halo0=shine(bell,V(0,.021,.233),0xbc63ff,3.26,.49);
 const pulse0=shine(bell,V(0,.144,.376),0xffafef,1.39,.49);
 const flare0=shine(scene,V(),0xb89aff,2.4,0);
 const radiant=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.938,depthWrite:false});
 const soft=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.918,depthWrite:false,shininess:61,specular:0xbfaeee,emissive:0x27183f});
 // A ribbed, scalloped bell rather than a sphere. The radial canals,
 // frills and spots all sample this same parametric surface.
 function hood(a,u,out=0){
   let tooth=.5+.5*cos(16*a),r=sin(1.82*u)*(.647+.028*cos(8*a)+.013*tooth+out);
   return V(cos(a)*r,.058+.577*cos(1.759*u)+.056*tooth*pow(u,6)+out,sin(a)*r)
 }
 const canopy={p:[],uv:[],c:[],i:[]};
 for(let j=0;j<=23;j++)for(let i=0;i<=96;i++){
    const a=TAU*i/96,u=j/23,o=j*97+i;
    parts.vert(canopy,hood(a,u),C(0xffffff),i/96,u);
    if(i&&j)canopy.i.push(o-98,o-1,o,o-98,o,o-97)
 }
 const gg=new T.BufferGeometry();
 for(let [n,data,k] of [['position',canopy.p,3],['uv',canopy.uv,2]])gg.setAttribute(n,new T.Float32BufferAttribute(data,k));
 gg.setIndex(canopy.i);gg.computeVertexNormals();
 const skin=new T.ShaderMaterial({
   transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:{clock:breeze,alarm:{value:0}},
   vertexShader:`
     varying vec3 n,v;varying vec2 tex0;
     void main(){
       vec4 p=modelViewMatrix*vec4(position,1.);
       v=-p.xyz;n=normalize(normalMatrix*normal);tex0=uv;
       gl_Position=projectionMatrix*p;
     }`,
   fragmentShader:`
    varying vec3 n,v;varying vec2 tex0;uniform float clock,alarm;
    void main(){
      vec2 uv=tex0;
      float edge=pow(1.-abs(dot(normalize(v),normalize(n))),2.49);
      float a=uv.x*6.283185;
      float line=pow(.5+.5*cos(16.*a+.3*sin(11.*uv.y+clock*2.)),16.);
      float fibre=pow(.5+.5*cos(80.*a+.77*sin(uv.y*15.+a*7.)),6.);
      float lip=pow(.5+.5*cos(69.*uv.y-1.38*line),9.)*smoothstep(.73,.93,uv.y);
      float wave=.5+.5*cos(16.*uv.y-8.68*clock);
      vec3 water=mix(vec3(.084,.027,.216),vec3(.579,.16,.856),.23+.29*wave+.34*uv.y);
      vec3 vein=mix(vec3(.54,.319,1.),vec3(1.,.319,.604),alarm);
      vec3 light=water+vein*(edge+.32*line+.8*lip+.31*wave*wave+.17*fibre);
      gl_FragColor=vec4(light,clamp(.39+edge*.42+line*.17+lip*.35,.31,.89));
    }`
 });
 const shade=mk(gg,skin,skirt,false,false);shade.renderOrder=3;
 for(let j=0;j<16;j++){
    const a=j*TAU/16;
    let before=hood(a,.11,.012);
    for(let k=2;k<=13;k++){
       const pos=hood(a,k/13,.012);
       parts.tube(radiant,before,pos,.008,.007,tint(j%2?0xe9bafe:0x86dbff,.57+.57*R()),4);before=pos
    }
    const lobe=hood(a,1,.012);parts.ell(radiant,lobe,[.045,.053,.045],tint(0xf9a9ec,2.13),6,4);
    for(let k=0;k<6;k++){
       const p=hood(a+R()*.329,.56+.43*R(),.018),r=.007+.015*R();
       parts.ell(radiant,p,[r,r*.87,r],tint(0xe2d2ff,1.29),5,3)
    }
    if(j%2)continue;
    const p=hood(a,.371,-.104);
    parts.ell(soft,p,[.092,.159,.076],0xd956bb,9,6,new T.Euler(.4*sin(a),0,-.4*cos(a)));
 }
 for(let j=0;j<7;j++){
   let a=j*TAU/7;
   const p=V(.15*cos(a),.065+.09*sin(a*3),.15*sin(a));
   parts.ell(radiant,p,[.137,.139,.161],tint(0xff9dc6,2.81),11,6)
 }
 parts.ell(radiant,V(0,.14,.11),[.264,.206,.246],tint(0xffd0d9,2.12),15,10);
 parts.build(skirt,false);
 // One GPU batch with individually phased, tapering tentacles.
 const p=[],uv=[],ind=[],tendrils=32,slices=20;
 for(let k=0;k<tendrils;k++){
   const a=TAU*k/tendrils,tail=k%4===0,len=tail?1.82+.64*R():.64+.86*R(),r0=tail?.221:.535;
   for(let m=0;m<=slices;m++){
     let u=m/slices,rad=r0*(1-.26*u)+.05*sin(u*6.4+k);
     for(let j=0;j<5;j++){
       let b=TAU*j/4,thick=(tail?.061:.024)*(1.-.914*u)*(1+.41*sin(28*u+k));
       p.push(cos(a)*rad+cos(b)*thick,.045-len*u,sin(a)*rad+sin(b)*thick);
       uv.push(k,u);const n=p.length/3-1;
       if(j&&m)ind.push(n-6,n-5,n,n-6,n,n-1)
     }
   }
 }
 const skirts=new T.BufferGeometry();
 skirts.setAttribute('position',new T.Float32BufferAttribute(p,3));skirts.setAttribute('uv',new T.Float32BufferAttribute(uv,2));skirts.setIndex(ind);
 const streamer=new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{clock:breeze,alarm:skin.uniforms.alarm},
   vertexShader:`
    uniform float clock,alarm;varying vec2 q;
    void main(){
      q=uv;vec3 v=position;float n=uv.x,u=uv.y;
      float al=.21+sin(n*4.161)*.117,a=u*6.147+n*1.713-clock*5.34;
      v.x+=al*sin(a)*u+.13*u*u*sin(3.2*n+clock*2.);
      v.z+=.193*cos(a)*u-.72*u*u+u*u*alarm*.62;
      v.y+=u*u*al*cos(a*.64)+.112*u*sin(clock*10.+n);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);
    }`,
   fragmentShader:`
    uniform float clock,alarm;varying vec2 q;
    void main(){
      float light=pow(.5+.5*cos(q.y*23.-clock*12.+q.x*3.2),3.);
      vec3 ink=mix(vec3(.309,.12,.418),vec3(.87,.51,1.),light);
      vec3 electric=mix(ink,vec3(.94,.29,.52),alarm*q.y);
      gl_FragColor=vec4(electric,(.78+light*.18)*(1.-q.y*.326));
    }`
 });
 const cords=mk(skirts,streamer,bell,false,false);cords.renderOrder=2;
 // Electrical paths live in world space so the river catches their light.
 const bolts=group(),paths=Array.from({length:12},(_,i)=>{
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(17*3),3));
    const m=new T.LineBasicMaterial({color:i%2?0xe487f8:0xdad2ff,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending});
    const l=new T.Line(g,m);l.frustumCulled=false;bolts.add(l);return l
 });
 let index=0,active=false,alive=false,first=false,contact=-10,last=-10,arcs=0,kills=0,jumps=0;
 const center=V();
 function reset(){
   bell.visible=bolts.visible=flare0.visible=active=alive=first=false;contact=last=-10;arcs=kills=index=jumps=0
 }
 reset();
 function pathFrom(src,to,phase){
    const a=paths[arcs++],q=a.geometry.attributes.position,random=localRandom(phase);
    let ray=step(src,to,.5).sub(src).length();
    for(let i=0;i<=16;i++){
      const u=i/16,w=sin(Math.PI*u)*min(.454,ray*.35)*(i%2?.827:.43),at=step(src,to,u);
      q.setXYZ(i,at.x+w*(2.*random()-1),at.y+w*(2.*random()-1),at.z+w*(2.*random()-1))
    }
    q.needsUpdate=true;a.visible=true
 }
 function flash(origin,hits){
    last=t;arcs=0;bolts.visible=flare0.visible=true;
    flare0.position.copy(origin);flare0.scale.setScalar(2.56);flare0.material.opacity=.83;
    for(const l of paths)l.visible=false;
    const r=localRandom(37831+index);
    for(const v of hits.slice(0,5)){
      pathFrom(origin,v,1677+arcs*5973);pathFrom(origin,v,717+arcs*6753)
    }
    while(arcs<12){
      const x=(r()-.5)*5.1,p=add(origin,x,-.9-2*r(),(r()-.5)*3.79);
      if(arcs<4||p.y<level)p.y=level;
      pathFrom(origin,p,87673+arcs*97)
    }
    for(const l of paths)l.material.opacity=.91;
    witness.breakLight(origin,false);
    if(ac){
      let pan=soundPos(origin).pan;
      trigger('snapB',.438,pan,.82,.008,13310,.198,.33,.013);
      trigger('squelch',.337,pan,1.137,.031,14290,.392,.383);
      trigger('shell',.329,-pan*.5,1.51,.128,7300,.383,.752)
    }
 }
 function animate(){
   if(!nightRun)return;
   if(bolts.visible){
     const a=t-last,g=1.-smooth(a/.263);
     for(const l of paths)if(l.visible)l.material.opacity=g*(.64+.26*sin(a*73));
     flare0.scale.setScalar(2.89+8.65*a);flare0.material.opacity=.52*(1.-smooth(a/.29));
     if(a>.297)bolts.visible=flare0.visible=false
   }
   if(finishAt){bell.visible=active=false;return}
   if(index>=landfalls.length)return;
   const seconds=at(index)-t,life=duration(index),u=sat(1-seconds/life),side=banks[index];
   if(!alive&&seconds>life)return;
   if(!alive){
     alive=bell.visible=first=true;contact=at(index);
     recordEvent('jelly',-210-index,side,t);
     if(index===0)textLabel('紫のクラゲを撃て　／　放電で群れを払える',1.79)
   }
   const boss=index>=6;
   const splay=sin(u*Math.PI),spring=smooth(u/.347),strike=smooth((u-.595)/.405);
   const phase=t*9.3+index*.7,contraction=.5+.5*sin(phase);
   const lift=lerp(1.91,2.19,.5+.5*sin(phase+.55));
   const depth=lerp(boss?12.47:14.62,5.73,smooth(u/.96))-strike*4.43;
   const x=side*(lerp(boss?2.51:3.54,1.64,smooth(u/.729))+.396*sin(phase*.473)*splay);
   const height=lerp(-.931,lift+.91*splay+side*.274,spring);
   const p=here(d+depth,x,level+height);
   p.x=lerp(p.x,cam.position.x+.126*side,strike);
   p.y=lerp(p.y,cam.position.y+.063,strike);
   bell.position.copy(p);bell.rotation.set(.09+.383*strike+.074*sin(phase),.075*sin(phase*.66),side*(-.32+.29*strike+.104*cos(phase*.68)));
   const scale=.939+.111*contraction+.09*strike;
   skirt.scale.set(scale,1.134-.213*contraction,scale);
   center.set(0,.126,.159).applyQuaternion(bell.quaternion).add(p);
   skin.uniforms.alarm.value=strike;
   active=height>.166&&seconds>0;
   pulse0.material.opacity=.61+.302*contraction;halo0.material.opacity=.291+.06*contraction+.261*strike;
   if(first&&height>-.17){
     first=false;
     const point=p.clone();point.y=level;
     impactEvent({kind:'water',p:point},t,1.237);
     if(ac){trigger('splashB',.363,side*.62,.826,0,9210,.697,.712);trigger('stridor',.323,side*.61,1.394,.161,10610,1.13,.372)}
   }
   if(seconds<=0){
     active=alive=bell.visible=false;
     const id=-210-index++;flash(center,[]);
     damage(1,id,false,point(center))
   }
 }
 function target(){
    if(!active||!nightRun||finishAt)return null;
    return {spore:true,p:center,r:max(18,viewportH*.042,projectedRadius(center,.614)),focus:true}
 }
 function mark(a,h){
   const r=min(h*.168,a.r),left=contact-t,u=sat(left/duration(index));
   const x=a.x,y=a.y;
   ctx.save();ctx.translate(x,y);ctx.lineCap='round';
   const size=r*1.17;
   for(const side of signs){
     ctx.beginPath();const n=side*.5*Math.PI+.118;ctx.arc(0,0,size,n,n+min(2.87,.28+u*3.08));
     ctx.lineWidth=5;ctx.strokeStyle='#1b092bdf';ctx.stroke();
     ctx.strokeStyle=left<.651?'#ffacae':'#e3a7ff';ctx.lineWidth=2.45;ctx.stroke()
   }
   ctx.restore();
   if(kills===0&&left>.59)smallLabel('撃って放電',x,y-r-17,h,'#f4c7ff',.947)
 }
 function hit(a){
   if(!active)return;
   const id=-210-index++,p=center.clone(),list=[];
   active=alive=bell.visible=false;kills++;watchBook.down++;
   points(360,a,null,id);whistle.feed(22);
   for(const b of bugs){
     if(!b.live||b.plated||b.ram||b.dormant||b.soaked||b.remaining<.035||!b.exposed||b.range>18.4||b.eye.distanceToSquared(p)>12.2**2)continue;
     list.push(b.eye.clone());witness.breakLight(b.eye,false);retireFly(b,2);flatCredit(100,b.index);
     recordEvent('sweep',b.index,b.range)
   }
   jumps+=list.length;
   if(list.length){
     fxTape.at(-1).str='連鎖　'+(list.length+1)+'体';
     whistle.feed(min(24,list.length*7));shake=max(shake,.367)
   }
   flash(p,list);pierced=.171;
   recordEvent('unload',id,list.length,contact-t)
 }
 return {reset,animate,target,mark,hit,get kills(){return kills},get jumps(){return jumps},get order(){return index}}
})();
