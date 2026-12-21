// Salvaged stores from the signal depot. One pool is shared by scenery
// and target picking. The stencilled rocket, cross and lens read without colour.
function floatingStores(parent,sea){
 const {glow}=sea,frames=metal(0xffffff,63,{map:tex('rusty_metal_04_diff')});
 const set=[];
 function pod(type){
   const o=group(parent),rotor=group(o),b=new Bucket();
   const cargo=type==='crate'||type==='repair',repair=type==='repair';
   const c=repair?0xff5942:cargo?0x31d3ff:0xffac36;
   const rim=repair?0xffead1:cargo?0x2b748c:0x875423;
   const dark=0x17282a;
   if(cargo){
      b.box(galv,V(),1.045,.777,.547,0x183139);
      b.box(galv,V(0,0,.207),.869,.68,.172,rim);
      for(const s of signs){
        b.box(frames,V(s*.494,0,0),.089,.839,.67,rim);
        b.box(galv,V(0,s*.372,0),1.13,.067,.619,rim);
        b.box(glow,V(0,s*.363,.321),.821,.036,.029,c);
        b.box(glow,V(s*.488,0,.342),.049,.587,.023,c);
        b.box(galv,V(s*.36,0,.297),.086,.639,.057,dark);
        for(const k of signs){
          b.box(galv,V(.454*s,.36*k,.336),.181,.129,.061,0xa28a62);
          b.ell(galv,V(.458*s,.36*k,.363),[.046,.046,.02],0x514434,8,6);
          b.tube(galv,V(.383*s,.379,k*.217),V(.043*s,.693,0),.021,.019,0xc9d7cc,5);
        }
      }
      if(repair){
         b.box(glow,V(0,0,.302),.45,.153,.035,0xff433b);
         b.box(glow,V(0,0,.302),.153,.47,.035,0xff433b)
      }else{
         const p=V(-.114,-.132,.36),q=V(.094,.108,.36);
         b.tube(glow,p,q,.067,.071,0xecfffd,10);
         b.tube(glow,q,V(.196,.221,.36),.077,.001,0xfdffbd,11);
         b.tube(glow,add(p,-.036,-.041,0),p,.093,.086,c,12);
         for(const s of signs)b.tube(glow,add(p,-.058*s,.063*s,0),add(p,-.153*s+.012,.123*s+.056,0),.037,.01,0xeaffff,6)
      }
      b.tube(galv,V(0,.36,0),V(0,.743,0),.057,.067,0xa77d4d,9);
      b.build(o,false);
      for(const s of signs){
         b.beam(galv,V(0,.729,0),V(s*.664,.718,.034*s),.136,.023,dark);
         b.beam(glow,V(s*.588,.718,.034*s),V(s*.69,.717,.034*s),.129,.022,c)
      }
      b.ell(galv,V(0,.739,0),[.087,.081,.087],0xc68459,10,6);b.build(rotor,false)
   }else{
      b.tube(galv,V(0,0,-.25),V(0,0,.18),.395,.417,dark,27,1,true);
      ring(b,galv,V(0,0,.092),.462,.049,0xdf994f,28,Z);
      ring(b,glow,V(0,0,.206),.381,.021,c,28,Z);
      b.ell(glow,V(0,0,.222),[.258,.264,.13],0xff9516,24,11);
      b.ell(glow,V(0,.005,.277),[.211,.204,.093],0xffdc72,19,12);
      b.ell(glow,V(-.045,.061,.319),[.086,.071,.075],0xfff4ca,9,6);
      for(let i=0;i<12;i++){
        const a=i*TAU/12,p=V(.469*cos(a),.469*sin(a),.144);
        b.tube(galv,p,add(p,0,0,.034),.035,.032,0xf2b764,6,1,true)
      }
      for(const s of signs){
         b.box(frames,V(.403*s,0,.023),.206,.233,.212,rim);
         b.ell(galv,V(.486*s,0,.02),[.084,.099,.078],0x454041,9,6);
         if(type==='clasp'){
           b.box(galv,V(.484*s,0,.018),.421,.241,.157,0x968472);
           b.box(glow,V(.484*s,0,.108),.312,.065,.037,c)
         }else{
           b.tube(galv,V(s*.424,-.015,0),V(s*.578,.523,0),.046,.05,rim,7);
           b.tube(glow,V(s*.578,.523,0),V(s*.613,.68,0),.045,.007,0xffce6f,7)
         }
      }
      b.build(o,false)
   }
   const halo=shine(o,V(0,0,.171),c,2.066,.578);
   o.visible=false;
   set.push({type,o,rotor,halo})
 }
 for(const type of ['crate','repair','relay','clasp','clasp','clasp'])pod(type);
 function get(type){
   let a=set.find(v=>!v.o.visible&&v.type===type);
   if(!a){pod(type);a=set.at(-1)}
   a.o.visible=true;return a
 }
 return {get,reset(){for(const a of set)a.o.visible=false}}
}
// A shoal is at most a few draw calls even with both waves on screen.
// The two pectoral fins have their own pivots and opposite beat directions.
function shearFlight(parent,sea){
 const hidden=group(null),lit=sea.glow,skin=sea.enamel;
 const b=new Bucket(),sets=[];
 function batch(slot){
   for(const src of b.build(hidden,false)){
     const o=new T.InstancedMesh(src.geometry,src.material,56);
     o.count=0;o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);
     o.castShadow=false;o.receiveShadow=false;
     parent.add(o);sets.push({o,slot})
   }
 }
 const dorsal=0x246477,vein=0xda9e65;
 sea.joint(b,skin,[V(0,.061,-.827),V(0,.043,-.461),V(),V(0,.014,.335),V(0,.006,.528)],
   [.029,[.1,.083],[.196,.165],[.178,.149],.013],[dorsal,dorsal,0x61a9a6,0x1c453d,0xd69455],11);
 b.ell(skin,V(0,-.051,.052),[.173,.123,.411],0xdab982,12,7);
 for(const s of signs){
    b.ell(skin,V(.135*s,.032,.301),[.108,.097,.146],0x1e2634,10,6);
    b.ell(lit,V(.154*s,.029,.385),[.067,.056,.074],0xfa7824,8,5);
    b.ell(lit,V(.156*s,.029,.452),[.039,.034,.023],0xffec6e,6,4);
    b.tube(skin,V(s*.08,0,.387),V(s*.06,-.073,.676),.077,.001,vein,7);
    b.tube(skin,V(s*.117,-.057,.105),V(s*.513,-.229,-.372),.056,.003,0xe9b468,6);
    for(let i=0;i<5;i++)b.ell(lit,V(s*.173,.046,.163-i*.092),[.017,.018,.02],0xa3ffe8,5,3)
 }
 b.tube(skin,V(0,.084,.142),V(0,.282,-.391),.113,.001,dorsal,7);batch(0);
 for(const s of signs){
   const base=V(s*.172,0,.149),tip=V(s*1.031,.142,-.391);
   for(let i=0;i<6;i++){
      const f=i/6,g=(i+1)/6;
      const upper=a=>add(base,s*(.859*a),.142*a+.107*sin(a*3.14),-.54*a);
      const lower=a=>add(upper(a),-s*.109*(1-a),-.065*(1-a),-(.436+.078*sin(a*24))*(1-a**3));
      b.quad(skin,upper(f),lower(f),lower(g),upper(g),i%2===0?0x50a6ac:0x82b3a8,.431,.713,0,0,0x29596e);
      b.tube(skin,upper(f),lower(f),.015,.002,vein,4)
   }
   b.tube(skin,base,tip,.046,.004,vein,6);b.tube(lit,add(tip,-.213*s,.044,.128),tip,.013,.007,0xfbc978,5);
   batch(s)
 }
 const temp=new T.Matrix4(),basis=new T.Matrix4(),v=V(),scale=V(),rot=new T.Quaternion(),a=new T.Euler();
 function start(){for(const {o} of sets)o.count=0}
 function push(p,size,yaw,lean,phase,dive=0){
    rot.setFromEuler(a.set(.156+.079*cos(phase*.316)+dive,yaw,lean));
    scale.setScalar(size);basis.compose(p,rot,scale);
    const f=.179+.482*sin(phase);
    for(const {o,slot} of sets){
       if(o.count>=56)continue;
       const m=slot?temp.makeRotationZ(slot*f).premultiply(basis):basis;
       o.setMatrixAt(o.count++,m)
    }
 }
 function end(){
    for(const {o} of sets){
      o.visible=o.count>0;
      if(o.visible)o.instanceMatrix.needsUpdate=true
    }
 }
 return {start,push,end,reset(){start();end()}}
}
