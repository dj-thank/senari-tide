// 雨代行き 第十七便. The little 0-6-0 crosses the actual fourth truss.
// Axles, coupling rods, exhaust pulses and rail sounds share distance.
const lastTrain=(()=>{
 const span=9.52,at=361,skew=.117;
 const bridge=group(),stock=group(bridge),track=new Bucket(),M=new Bucket(),lampSites=[];
 bridge.position.copy(here(at));bridge.rotation.y=-Math.atan(skew);
 bridge.scale.set(Math.hypot(1,skew),1,Math.hypot(1,skew));
 const engine=group(stock),drives=[],links=[],R=localRandom(6733118);
 const coal=0x1c2528,iron=0x303839,red=0x922e20,dark=0x191d1c,cream=0xe7d3a0,brass=0xdbae5f;
 const plate=metal(0xf2ebd8,42,{normalMap:tex('rusty_metal_04_nor_gl',true),normalScale:new T.Vector2(.327,.318),specular:0x343733});
 const lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const oil=mat(0xe8e2d1,null,{emissive:0x110b07,shininess:34,specular:0x6c6357});
 const box=(x,y,z,w,h,l,c,m=plate)=>M.box(m,V(x,y,z),w,h,l,c);
 const barrel=(x0,x1,y,z,r,c,m=plate,n=28)=>M.tube(m,V(x0,y,z),V(x1,y,z),r,r,c,n,1,true);
 const post=(x,y0,y1,z,r0,r1,c,m=plate,n=15)=>M.tube(m,V(x,y0,z),V(x,y1,z),r0,r1,c,n,1,true);
 const wheel=(x,y,z,r,dir)=>{
   const rotor=group(engine);rotor.position.set(x,y,z);
   const Q=new Bucket();
   for(let i=0;i<11;i++){
      let a=TAU*i/11;
      Q.tube(galv,V(0,0,0),V(.969*r*cos(a),.969*r*sin(a),0),.026,.032,red,6)
   }
   ring(Q,plate,V(),r-.037,.042,iron,25,Z);
   ring(Q,galv,V(0,0,.041*dir),r-.021,.02,0xc8b391,25,Z);
   Q.tube(plate,V(0,0,-.059),V(0,0,.059),.131,.131,red,12,1,true);
   Q.tube(galv,V(.194,0,0),V(.194,0,.157*dir),.065,.061,0xbca784,9,1,true);
   Q.build(rotor,false);drives.push({rotor,dir})
 };
 // Add the pair of running rails and replace the sleepers missing from
 // the old deck. Existing angle irons and coping remain in front of them.
 for(const s of signs){
   const z=.747*s;
   track.beam(flaked,V(-22,8.14,z),V(22,8.14,z),.089,.128,0xb5a899);
   track.beam(galv,V(-22,8.207,z),V(22,8.207,z),.107,.029,0x827f76)
 }
 for(let j=-2;j<=1;j++)track.beam(wood,V(j*.5,7.982,-1.55),V(j*.5,7.982,1.56),.246,.207,0xaa937c);
 track.build(bridge,false);
 function roof(x,y,width,height,colour){
    for(let i=0;i<12;i++){
      const a=(i/12-.5)*1.26,b=((i+1)/12-.5)*1.26;
      const end=(length,angle)=>V(x+length,y+height*(cos(angle)-.806),1.892*sin(angle));
      M.quad(plate,end(-width/2,a),end(width/2,a),end(width/2,b),end(-width/2,b),colour)
    }
 }
 function lamp(par,p,c,radius,strength){
    const o=shine(par,p,c,radius,strength);o.material.fog=false;
    lampSites.push({o,strength});return o
 }
 // Passenger faces are about eight pixels high from the launch. Build
 // their profiles at the seat line behind the sash, with a readable jaw,
 // collar and a single edge of light from the far lamp. Only the arm of
 // the passenger who sees the launch needs a separate draw.
 let salute=null;
 function occupant(parent,x,y,z,dir,role,coat){
    const driver=role===4,hat=role===1||driver,lean=role===2?.066:driver?.039:.013;
    const D=dir,skin=driver?0x875033:0x774027,hair=0x201914;
    const point=(u,v,w=0)=>V(x+D*u,y+v,z+w);
    const oval=(p,r,c)=>M.ell(lit,p,r,c,9,6);
    const sleeve=(p,q,r,s,c)=>M.tube(lit,p,q,r,s,c,7);
    sleeve(point(-lean,-.55),point(-.012,-.213),.164,.136,coat);
    oval(point(-.009,-.238),[.169,.091,.132],coat);
    sleeve(point(-.009,-.205),point(lean,-.037),.079,.067,skin);
    sleeve(point(0,-.205),point(.007,-.142),.109,.084,role===0?0xb98e66:0x583d2c);
    oval(point(lean,.009),[.102,.125,.095],skin);
    oval(point(lean+.03,-.061),[.071,.065,.071],skin);
    sleeve(point(lean+.069,-.008,.023),point(lean+.133,-.028,.026),.039,.009,0x9d6540);
    oval(point(lean-.03,.044),[.108,.109,.101],hair);
    oval(point(lean-.074,-.015),[.051,.088,.086],hair);
    if(role===2)oval(point(lean-.145,.022),[.073,.07,.078],0x302116);
    if(hat){
       oval(point(lean+.044,.08),[.164,.023,.112],hair);
       oval(point(lean-.018,.124),[.142,.063,.114],driver?0x172322:0x392b1c);
       sleeve(point(lean-.119,.103,.086),point(lean+.085,.104,.086),.007,.007,driver?brass:0x946340)
    }
    const side=role===3?-1:1,elbow=point(.088,-.409,.084*side);
    sleeve(point(-.03,-.231,.073*side),elbow,.072,.056,coat);
    sleeve(elbow,point(.216,driver?-.331:-.274,.112*side),.058,.042,coat);
    if(role===2){
       M.beam(lit,point(.197,-.363,.084),point(.252,-.163,.058),.117,.014,0xd5ae71);
       oval(point(.203,-.309,.116),[.042,.033,.028],skin)
    }
    if(role===3){
       salute=group(parent);salute.position.copy(point(.096,-.277,.09));
       const T0=new Bucket();
       T0.tube(lit,V(),V(.09,.101,.039),.052,.044,coat,7);
       T0.tube(lit,V(.09,.101,.039),V(.091,.274,.074),.046,.033,coat,7);
       T0.ell(lit,V(.09,.311,.077),[.041,.068,.021],0xb6794a,7,5);
       T0.build(salute,false)
    }
 }
 // Tank, footplate, cylinders, smokebox door and the flared stack.
 box(0,.836,0,6.12,.174,2.028,dark);
 box(0,.667,0,5.91,.249,1.405,iron);
 box(.07,.932,0,5.93,.05,2.064,brass);
 barrel(-1.517,2.573,1.61,0,.672,0x243330);
 barrel(1.55,2.617,1.61,0,.693,0x212529);
 barrel(2.615,2.71,1.61,0,.583,dark);
 for(let f of [-1.31,-.54,.27,1.16,1.57,2.56]){
    barrel(f-.032,f+.025,1.61,0,.697,f===1.57||f<0?brass:iron,galv)
 }
 for(let l=0;l<16;l++){
   const a=TAU*l/16;
   barrel(2.699,2.763,1.61+.526*cos(a),.526*sin(a),.029,brass,galv,6)
 }
 for(const [x,y,w,h,c] of [[1.995,2.244,.26,.176,iron],[1.995,2.386,.192,.392,coal],[1.995,2.763,.277,.094,0x544435],[1.995,2.857,.317,.06,coal],[.373,2.24,.28,.189,brass],[-.65,2.24,.267,.235,0x374038]]){
   post(x,y,y+h,0,w,w*1.013,c)
 }
 post(1.995,2.53,2.82,0,.17,.306,coal);
 M.ell(galv,V(.373,2.419,0),[.291,.172,.291],brass,15,8);
 M.ell(plate,V(-.65,2.462,0),[.275,.147,.275],0x374038,14,8);
 // The cab, ember light, eaves, tanks and safety rails.
 box(-2.125,1.288,0,1.736,.741,1.858,0x28322f);
 box(-2.125,2.565,0,1.736,.172,1.858,0x28322f);
 for(const x of [-2.891,-2.115,-1.359])box(x,2.073,0,.159,.839,1.854,0x28322f);
 occupant(engine,-1.776,2.137,.659,1,4,0x1e282a);
 roof(-2.108,2.642,2.153,1.16,dark);
 box(-2.132,2.677,0,2.093,.103,2.143,0x202824);
 for(let s of signs){
   for(let i=0;i<2;i++){
      const x=-2.53+i*.83;
      box(x,2.074,s*.353,.762,.866,.04,tint(0xffb34f,1.474-i*.365),lit);
      box(x,1.655,s*.957,.673,.051,.075,0x533527);
      for(let offset of [-.33,.33])box(x+offset,2.057,s*.987,.031,.878,.051,brass);
      box(x,2.379,s*.989,.663,.037,.042,coal)
   }
   box(-2.136,1.437,s*.944,1.744,.059,.041,brass);
   box(-2.117,1.243,s*.969,.629,.301,.038,red,oil);
   box(-2.088,1.248,s*.996,.491,.083,.023,brass,lit);
   box(-.362,1.274,s*.691,1.96,.59,.596,0x314543);
   for(let y of [1.018,1.535])box(-.367,y,s*.998,1.967,.023,.018,brass,lit);
   for(let i=0;i<=25;i++)M.ell(galv,V(-1.297+i*.075,1.448,s*.996),[.016,.016,.016],brass,4,3);
   for(let x of [-1.073,-.018,.961,1.82])post(x,.94,1.802,s*.887,.019,.019,brass,galv,6);
   barrel(-1.178,2.157,1.807,s*.887,.021,brass,galv,7);
   barrel(1.511,2.439,.681,.819*s,.243,iron);
   for(let w of [-1.33,-.282,.766])wheel(w,.462,s*.741,.456,s);
   const rods=group(engine),Q=new Bucket();rods.position.set(-.285,.462,.892*s);
   Q.beam(galv,V(-1.133,0,0),V(1.139,0,0),.097,.103,0xb6aca1);
   Q.beam(galv,V(-1.107,0,.064*s),V(1.113,0,.064*s),.015,.046,red);
   Q.build(rods,false);links.push({rods,s});
   for(const dir of signs){
     const x=dir*2.887;
     box(x,.781,s*.521,.173,.35,.958,red);
     barrel(x-.182,x+.182,.73,.673*s,.113,iron,plate,12)
   }
   post(2.772,.973,1.224,s*.796,.087,.086,brass);
   barrel(2.72,2.922,1.257,s*.801,.148,coal);
   barrel(2.907,2.965,1.257,s*.801,.12,tint(0xffdab0,4.58),lit);
   lamp(engine,V(2.95,1.26,s*.828),0xffb04a,1.671,.83)
 }
 barrel(2.411,2.864,2.328,0,.212,brass);
 barrel(2.843,2.926,2.328,0,.197,tint(0xffe3ba,5.67),lit);
 lamp(engine,V(2.993,2.33,0),0xffdf92,3.246,.994);
 lamp(engine,V(-2.13,2.088,1.086),0xff9d37,2.379,.401);
 M.build(engine,false);
 // The two end balconies, glazed transoms, lamps and catches distinguish
 // each coach. Interior shadows lie behind the thin sash bars.
 function coach(number){
   const g=group(stock);g.position.x=-6.959-7.615*number;
   const claret=number?0x503129:0x722f20;
   box(0,.667,0,7.043,.221,1.893,dark);
   box(0,1.105,0,6.49,.84,1.973,claret,oil);
   box(0,1.511,0,6.49,.127,1.944,cream,oil);
   box(0,2.475,0,6.49,.163,1.944,cream,oil);
   for(let e of signs)box(e*3.155,1.983,0,.18,.958,1.944,cream,oil);
   roof(0,2.599,6.991,1.513,0x3c4741);
   box(0,2.595,0,7.038,.103,2.179,iron);
   for(let k=0;k<5;k++)post(-2.38+k*1.19,2.806,2.976,0,.109,.185,0x302b25,plate,10);
   for(let s of signs){
     for(const d of [-1,1]){
       box(d*3.454,.821,s*.253,.667,.085,1.541,iron);
       box(d*3.731,.594,s*.057,.287,.159,.237,coal);
       post(d*3.639,.863,2.591,s*.807,.031,.034,brass);
       box(d*3.628,1.619,0,.042,.041,1.614,brass);
       for(let j of [-1,1])M.tube(plate,V(d*2.35+.325*j,.335,s*.694),V(d*2.35+.325*j,.335,s*.809),.327,.327,iron,16,1,true);
       box(d*2.344,.42,.853*s,1.336,.201,.187,0x232820)
     }
     for(let y of [.811,1.294,2.475])box(0,y,s*1.011,6.491,.034,.035,brass,lit);
     for(let i=0;i<8;i++){
       const x=(i-3.5)*.772;
       const reveal=.632;
       // Oiled timber jambs, top ventilator and a recessed roller shade.
       for(const u of [-.351,.351]){
         box(x+u,1.991,s*.915,.070,.904,.11,cream,oil);
         box(x+u*.93,1.991,s*.976,.036,.878,.049,0x59382c,oil)
       }
       const colour=(i+number*3)%4===0?0xffb765:0xffd79a;
       const warm=tint(colour,.748+R()*.70);
       M.quad(lit,V(x-.39,1.442,s*.312),V(x+.39,1.442,s*.312),V(x+.39,2.475,s*.312),V(x-.39,2.475,s*.312),tint(warm,.544),1,1,0,0,warm);
       box(x,1.556,s*.952,.677,.053,.067,0x392f27);
       box(x,2.402,s*.964,.663,.062,.051,0x392f27);
       const drop=.04+R()**3*.455;
       box(x,2.386-drop*.5,s*.902,reveal,drop,.021,tint(0xc47e40,.718+R()*.44),lit);
       box(x,2.392-drop,s*.905,reveal,.023,.031,0x573923);
       box(x,2.22,s*.986,.663,.034,.039,0x403028);
       if(s>0){
         const id=number*8+i;
         const pose=[0,2,-1,3,1,-1,0,1,2,-1,1,-1,0,2,-1,0][id];
         if(pose>=0){
           const direction=[0,3,6,7,10,12].includes(id)?1:-1;
           const stain=[0x241b1a,0x202729,0x382020,0x384341][id%4];
           occupant(g,x-.065*direction,1.918+(id%3)*.044,.679,direction,pose,stain)
         }
         if(i%2===0)lamp(g,V(x,2.138,.877),0xffad5d,2.167,.182)
       }
     }
     if(number){
       box(-3.173,1.026,1.017*s,.121,.161,.098,0xfa3927,lit);
       lamp(g,V(-3.176,1.083,1.06*s),0xff3e26,1.436,.61)
     }
   }
   M.build(g,false)
 }
 coach(0);coach(1);
 // Soft, wind-sheared steam. Each diminishing puff remains in its world
 // position as the chimney advances. The same puff is visible in reflection.
 const steam=canvasMap(128,128,(c)=>{
   for(let i=0;i<170;i++){
     const a=TAU*R(),r=43*sqrt(R()),x=64+cos(a)*r,y=64+sin(a)*r;
     const b=c.createRadialGradient(x,y,0,x,y,8+R()*13);
     b.addColorStop(0,'rgba(255,255,255,'+(.13+.14*R())+')');b.addColorStop(1,'rgba(255,255,255,0)');
     c.fillStyle=b;c.fillRect(x-22,y-22,44,44)
   }
 });
 const puffs=Array.from({length:32},(_,i)=>{
     const m=new T.SpriteMaterial({map:steam,transparent:true,color:0xe8d9c5,depthWrite:false,opacity:.28,rotation:R()*TAU});
     const s=new T.Sprite(m);bridge.add(s);return {s,i,r:R()}
 });
 let crossing=false,lastBeat=-1,called=false;
 function reset(){
   bridge.visible=crossing=called=false;lastBeat=-1;
   stock.position.set(-51,8.218,0);
   for(const {s} of puffs)s.visible=false;
   D.body.classList.remove('arrival')
 }
 reset();
 function ride(){return finishAt>0&&counter===4}
 const age=()=>t-finishAt;
 function move(){
   if(!finishAt||!ride())return;
   const a=age();
   const tr=rangeOf((a-4.28)/5.12,0,1);
   const x=-22.+tr*52.;
   // A single traveller acknowledges the signal as their coach passes.
   if(salute)salute.rotation.z=-1.256+smooth((a-6.419)/.51)*(1-smooth((a-7.56)/.49))*(1.33+.241*sin((a-6.51)*13.1));
   if(a>2.72&&!crossing){
     crossing=true;
     bridge.visible=true;
     recordEvent('train',17,counter,nightRun?1:0)
   }
   if(!crossing)return;
   if(a>4.328&&!called){
     called=true;
     D.body.classList.add('arrival');
     if(ac){trigger('rattle',.584,-.53,.791,.034,5200,2.38,.812);
       trigger('bridge',.499,-.25,.824,.684,6160,2.91,.912);
       trigger('bridgeB',.43,.46,.937,2.375,5730,2.74,.711)}
   }
   stock.position.set(x,8.23+.012*sin(x*4.181),0);
   const phase=-x/.456;
   for(const {rotor,dir} of drives)rotor.rotation.z=phase+dir*.786;
   for(const {rods,s} of links)rods.position.set(-.285+.194*cos(phase+s*.786),.461+.194*sin(phase+s*.786),s*.892);
   const warm=nightRun?1:.75;
   for(const {o,strength} of lampSites)o.material.opacity=strength*warm;
   const beat=Math.floor((x+22)*.519);
   if(beat>lastBeat&&tr>0&&tr<1&&ac){
     lastBeat=beat;
     const pan=rangeOf((x-4.2)/19,-.79,.81),v=.267*(1.-.59*abs(pan));
     trigger(beat%2?'hookClack':'metalB',v,pan,.592+.041*sin(beat*3.24),.01,3720,.22,.83,.062);
     trigger('thud',v*.795,pan,.907,.071,4410,.184,.72,.026);
     if(beat%2===0)trigger('hiss',.127,pan,1.189+.11*cos(beat*3.6),.04,4960,.338,.33,.014)
   }
   for(const {s,i,r} of puffs){
     const v=((tr*3.16+i/32)%1),xx=x+2.-(15.35+2.51*r)*v;
     s.visible=xx>-18.5&&xx<20.1;
     if(!s.visible)continue;
     s.position.set(xx,11.053+v*3.26+v*.677*sin(i*3.213),.021+v*(1.6*r-.8));
     const radius=(.78+3.414*v)*(.657+r*.847);
     s.scale.set(radius*1.3,radius,1);
     s.material.color.setHex(nightRun?0x849daa:0xccc8bc);
     s.material.opacity=(1.-smooth((v-.273)/.723))*(.292+.25*r)
   }
   if(a>4.24){
     birdMist.position.set(bridge.position.x+x+.21,10.131,bridge.position.z+skew*x+1.849);
     birdMist.color.setHex(0xffc378);birdMist.intensity=nightRun?19:37
   }
 }
 function cinematic(p,q){
   if(!ride())return 0;
   const a=age(),rise=smooth((a-3.29)/2.634),travel=smooth((a-5.496)/3.59);
   const center=add(bridge.position,-1.887+travel*4.238,8.875,.173);
   q.lerp(center,rise);p.y+=rise*.407;
   return rise
 }
 return {move,reset,cinematic,ride,span}
})();
