// The station salutes a full set of signal flares. A single draw call
// carries the curved paths in world space behind the struts and wires.
function stationSalute(world){
 const R=localRandom(83406),stars=[],tail=7;
 const timings=[1.108,1.784,2.38,3.164];
 const origins=[V(-4.63,8.57,-27.62),V(7.36,11.21,-34.44),V(1.604,10.68,-31.52),V(8.523,7.953,-27.68)];
 for(let j=0;j<4;j++){
    for(let i=0;i<101;i++){
       const theta=TAU*R(),q=R()*2.-1.,l=Math.sqrt(1.-q*q);
       const v=(i<82?6.113:3.137)*(1.+R()*.456);
       const dir=V(l*cos(theta),l*sin(theta),q).multiplyScalar(v);
       const colour=i<82?(j%2===0?C(0xffae58):C(0x9dffed)):C(0xfff6c9);
       stars.push({j,dir,colour,delay:timings[j]+R()*.037,life:1.146+R()*.712,seed:R()*33.})
    }
 }
 const points=stars.length*tail*2;
 const geo=new T.BufferGeometry(),xyz=new T.BufferAttribute(new Float32Array(points*3),3),ink=new T.BufferAttribute(new Float32Array(points*3),3);
 xyz.setUsage(T.DynamicDrawUsage);ink.setUsage(T.DynamicDrawUsage);
 geo.setAttribute('position',xyz);geo.setAttribute('color',ink);
 const light=new T.LineBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,toneMapped:false});
 const trails=new T.LineSegments(geo,light);trails.frustumCulled=false;world.add(trails);trails.visible=false;
 let last=-1;
 const haze=origins.map(p=>shine(world,p.clone(),0xffb15a,5.31,0));
 function reset(){trails.visible=false;last=-1;for(const o of haze)o.visible=false}
 function fly(u){
    if(u>5.11){reset();return}
    const gold=throughLine.gold;
    for(let i=0;i<4;i++){
       const a=u-timings[i],o=haze[i];
       o.visible=a>0&&a<.535;
       if(!o.visible)continue;
       if(last<i){
          last=i;
          if(ac){
             trigger('slam',.208,i%2?.469:-.425,.724+i*.074,.097,3873,.584,.415);
             trigger('rattle',.142,i%2?.371:-.237,1.311,.185,7831,.473,.351)
          }
       }
       o.material.opacity=.871*(1.-smooth(a/.535));o.scale.setScalar(2.42+a*12.5)
    }
    let n=0;
    for(const p of stars){
       const a=u-p.delay;if(a<=0||a>p.life)continue;
       const o=origins[p.j],c=p.colour,v=p.dir;
       const brightness=(.796+.204*sin(a*24+p.seed))*(1.-smooth((a-.35)/(p.life-.35)));
       const scale=(gold?1.314:1.)*.89;
       for(let k=0;k<tail;k++)for(let e=0;e<2;e++){
          const progress=(k+e)/tail,elapsed=max(0,a-progress*min(a,.628));
          const drag=(1-Math.exp(-1.34*elapsed))*.74627*scale;
          xyz.setXYZ(n,o.x+v.x*drag-1.045*elapsed*elapsed,o.y+v.y*drag+.98*elapsed-2.464*elapsed*elapsed,o.z+v.z*drag);
          const m=brightness*(1.-progress)**1.55*(gold?2.78:2.041);
          ink.setXYZ(n++,m*(gold?1:c.r),m*c.g,m*c.b)
       }
    }
    geo.setDrawRange(0,n);trails.visible=n>0;xyz.needsUpdate=ink.needsUpdate=true
 }
 reset();return {reset,fly}
}

// 夕凪駅. The visual platform, brake hiss, final rail joint and speedometer
// all decelerate together. A lit station is the reward for all four flares.
function makeTerminal(world,returnTrip=false){
 const station=group(world),b=new Bucket(),board=group(station),bulbs=[];
 const salute=stationSalute(world),gentle=window.tidePort.motion;
 const cabin=mat(0xedd3ae,'weathered_planks_diff',{normalMap:tex('weathered_planks_nor_gl',true),normalScale:new T.Vector2(.39,.59)});
 const trim=mat(0x406060,'rusty_metal_04_diff',{shininess:33});
 const glass=new T.MeshBasicMaterial({color:0xffda92,vertexColors:true});
 // A long platform lit by isolated pools of incandescent light. The dark
 // contact patches are laid on the deck in the station's coordinate frame.
 const random=localRandom(9540211);
 const radial=canvasMap(96,96,(g,w,h)=>{
    const a=g.createRadialGradient(48,48,0,48,48,48);
    a.addColorStop(0,'#ffffffff');a.addColorStop(.32,'#ffffffad');
    a.addColorStop(.64,'#ffffff49');a.addColorStop(1,'#ffffff00');
    g.fillStyle=a;g.fillRect(0,0,w,h)
 });
 const soot=new T.MeshBasicMaterial({map:radial,transparent:true,depthWrite:false,vertexColors:true,side:T.DoubleSide,opacity:.81});
 const pool=soot.clone();pool.blending=T.AdditiveBlending;pool.opacity=.16;
 function bloom(x,z,u,v,shade=0x100d12,source=soot){
    const y=source===soot?.791:.783;
    b.quad(source,V(x-u,y,z-v),V(x+u,y,z-v),V(x+u,y,z+v),V(x-u,y,z+v),shade)
 }
 const name=canvasMap(1280,565,g=>{
   g.fillStyle='#0b271e';g.fillRect(0,0,1280,565);
   g.fillStyle='#e9d9b3';g.fillRect(15,15,1250,535);
   g.strokeStyle='#405441';g.lineWidth=4;g.strokeRect(30,30,1220,505);
   g.textAlign='center';g.textBaseline='middle';g.fillStyle='#182b23';
   g.font='bold 203px "Yu Mincho",serif';g.fillText(returnTrip?'汐　待':'夕　凪',640,181);
   g.font='bold 56px "Yu Gothic",Meiryo';g.fillText(returnTrip?'し　お　ま　ち':'ゆ　う　な　ぎ',640,334);
   g.fillStyle='#1c3d32';g.fillRect(30,400,1220,137);
   g.fillStyle='#f8e4ad';g.font='bold 67px Georgia';g.fillText(returnTrip?'S H I O M A C H I':'Y U N A G I',640,471);
   g.font='46px Georgia';g.fillText(returnTrip?'00':'18',141,472);g.fillText(returnTrip?'457':'450',1146,472)
 });
 const plate=mk(new T.PlaneGeometry(3.922,1.726),new T.MeshBasicMaterial({color:0xffeacc,map:name}),board,false,false);
 plate.position.z=.09;
 b.box(trim,V(),4.08,1.84,.156,0xffffff);
 for(let i of [-1,1]){
    b.box(wood,V(1.557*i,-.845,-.052),.146,3.484,.116,0xffe5b7);
    b.box(wood,V(1.557*i,1.029,-.057),.226,.18,.217,0xb88f53);
 }
 b.build(board,false);board.position.set(4.949,2.977,-2.848);board.rotation.y=-.784;
 b.box(slate,V(6.65,-.415,-7.77),6.927,2.283,47.721,0xa69280);
 // Saw cuts, cold mortar by the coping, alternating stock and heel nails.
 const plank=mat(0xe1c5ac,'weathered_planks_diff',{shininess:29,specular:0x49352a,normalMap:tex('weathered_planks_nor_gl',true),normalScale:new T.Vector2(.62,.67)});
 for(let row=0;row<25;row++){
    const x=3.21+.28*row;
    const grain=tint(0xe7d4bc,.557+.337*random());
    let from=-31.77;
    while(from<16.23){
        const end=min(16.23,from+2.33+random()*3.626);
        b.box(plank,V(x,.693,(from+end)/2),.275,.171,end-from-.009,grain,.927);
        for(const dx of [-.084,.084])b.box(trim,V(x+dx,.779,from+.049),.012,.003,.012,0x573627);
        from=end
    }
 }
 b.box(wood,V(3.262,.779,-7.77),.333,.02,48,0xffdf8a);
 // Two bays with real recesses. As the luggage trolley goes past, the
 // sash bars move across the ticket rack, pendant and desk at different
 // speeds. All the small carpentry shares the existing station batches.
 function bookingRoom(z,tickets,lit){
    const pine=0x81583b,walnut=0x473226;
    const paper=lit>.5?0xf3d694:0x987458;
    const wall=(x,y,zoff,w,h,d,c=pine,m=wood)=>b.box(m,V(x,y,z+zoff),w,h,d,c);
    const wire=(x,y0,y1,oz,r,c)=>b.tube(trim,V(x,y0,z+oz),V(x,y1,z+oz),r,r,c,7);
    wall(9.12,1.225,0,.171,1.1,4,0xd9ba82,cabin);
    wall(9.12,4.006,0,.171,.766,4,0xd9ba82,cabin);
    for(const s of signs){
       wall(9.12,2.701,s*1.841,.171,1.879,.318,0xcc9d67,cabin);
       wall(9.176,2.709,s*1.656,.384,1.879,.072,0x754633);
       wall(10.167,2.765,s*1.913,2.145,2.839,.107,tint(0xe1b782,.579*lit),glass);
       for(let i=0;i<3;i++)wall(9.437+i*.65,2.687,s*1.852,.066,2.681,.047,walnut)
    }
    wall(10.051,1.394,0,2.136,.143,3.94,0x462c22);
    wall(10.051,4.093,0,2.141,.109,3.94,0x462c22);
    for(let j=0;j<8;j++){
       const a=z-1.912+.478*j,heat=.54+.413*sin((j+.5)*Math.PI/8);
       b.quad(glass,V(11.106,1.39,a),V(11.106,1.39,a+.479),V(11.106,4.06,a+.479),V(11.106,4.06,a),tint(0x8d5735,lit*heat),1,1,0,0,tint(0xf0ce89,lit*heat))
    }
    wall(11.01,3.324,0,.085,.073,3.851,0x52351f);
    for(let j=-1;j<=1;j++)wall(11.023,2.825,j*1.54,.127,2.57,.069,walnut);
    const v=tickets?.315:-.331;
    wire(10.068,3.236,4.01,v,.012,0x161419);
    b.tube(wood,V(10.068,3.371,z+v),V(10.068,3.155,z+v),.084,.307,0x416055,18);
    b.ell(glass,V(10.068,3.118,z+v),[.191,.097,.191],0xfff9d9);
    // Dark desk edge, leather blotter, ledgers and turned brass pulls.
    wall(9.692,1.792,0,.749,.095,3.414,0x995734);
    wall(9.741,1.849,-.14,.471,.017,.886,0x304839);
    for(let i=0;i<5;i++){
       wall(9.559,1.863+i*.043,1.106+.046*sin(i*2),.255,.038,.36,i%2?0x654933:0x6e3930);
       wall(9.423,1.861+i*.043,1.106+.046*sin(i*2),.021,.028,.334,paper,cabin)
    }
    if(tickets){
       // Separate rows of cardboard tickets and the brass front stops.
       wall(10.822,2.441,-.44,.262,1.357,1.715,0x342219);
       for(let j=0;j<7;j++){
          const h=1.881+.164*j;
          wall(10.646,h-.041,-.44,.139,.038,1.767,pine);
          for(let l=0;l<9;l++){
             const q=-1.175+l*.183;
             if((l+2*j)%11!==0)wall(10.61,h+.016,q,.133,.047+.027*sin(l*7.49-j),.137,tint(paper,.29+.158*cos(j*9+l)),glass);
             wall(10.566,h+.051,q+.086,.046,.142,.014,0x633d29)
          }
       }
       for(let s of signs)wall(10.591,2.496,-.443+s*.855,.12,1.296,.069,pine);
       wall(10.534,3.038,-.44,.042,.082,1.79,0x976542);
       // A date stamp on a metal foot, and a round inkwell.
       wall(9.396,1.879,-.48,.112,.066,.19,0x443a36,trim);
       wire(9.396,1.898,2.018,-.48,.017,0x4d443a);
       b.ell(wood,V(9.396,2.024,z-.48),[.033,.043,.031],0x752922);
       wire(9.415,1.832,1.922,-.764,.048,0x21292c)
    }else{
       // The dispatcher's cork board, uneven sheets, and the desk lamp.
       wall(10.933,2.59,.442,.059,1.065,1.479,0x3f291e);
       for(let j=0;j<5;j++)wall(10.891,2.627-.143*cos(j*2.393),-.083+.258*j,.045,.467+.094*sin(j),.219,tint(paper,.388+.147*cos(j)),glass);
       const f=V(9.752,2.27,z-.81);
       wire(9.752,1.812,2.28,-.81,.018,0x796046);
       b.tube(trim,f,V(9.536,2.367,z-.749),.015,.016,0x825830,9);
       b.ell(wood,V(9.531,2.337,z-.745),[.12,.1,.216],0x236155);
       b.ell(glass,V(9.532,2.295,z-.745),[.104,.061,.181],0xffefb4)
    }
 }
 for(let k=-3;k<9;k++){
    const z=-4*k+.5;
    for(let x of [5.78,9.294]){
       bloom(x,z,.683,.592);
       b.box(trim,V(x,.812,z),.37,.067,.362,0x99907b);
       b.box(cabin,V(x,2.439,z),.212,3.789,.235,0xd0a46f);
       b.box(trim,V(x,1.092,z),.26,.704,.267,0xffffff);
       for(let s of signs)b.beam(wood,V(x,3.363,z),V(x,4.55,z+1.13*s),.126,.241,0x9f7c51);
       b.beam(wood,V(x,3.295,z),V(x-1.576,4.414,z),.132,.232,0xc1a073)
    }
    b.box(trim,V(7.61,4.691,z),6.99,.281,.242,0xa09f86);
    b.box(cabin,V(7.36,5.006,z),7.74,.262,4.037,0x8c7454);
    const service=k===2||k===3;
    if(!service)b.box(cabin,V(9.12,2.534,z),.171,3.711,4,0xd9ba82);
    // Divide a long flat strip of light into separate rooms. Depth in
    // the reveal, a roller blind, joinery, shadows and the transom above.
    const candle=k===1||k===4||k===-2?.165:k===3?.48:.67+random()*.264;
    if(service)bookingRoom(z,k===2,candle);
    const shade=k===2?.193:k===0?.813:.1+random()*.387;
    for(let pane=0;pane<4;pane++){
       const near=z-1.661+.83*pane,far=near+.827;
       const tinting=candle*(.784+.216*random());
       const foot=tint(0x973b16,tinting*.507),top=tint(0xffeda9,tinting*1.34);
       if(!service)b.quad(glass,V(8.998,1.78,near),V(8.998,1.78,far),V(8.998,3.64,far),V(8.998,3.64,near),foot,1,1,0,0,top);
       const h=shade+(service?.068:.181)*(1+sin(pane*2.429+k*.792));
       b.box(glass,V(8.974,3.638-h*.5,near+.414),.019,h,.801,tint(0xb67741,tinting*.66));
       b.box(trim,V(8.928,3.648-h,near+.414),.053,.030,.802,0xa48563);
       if(pane===0||pane===3){
          b.box(wood,V(8.946,2.256,near+.226),.045,.952,.046,0x743e22);
          b.box(wood,V(8.935,2.172,near+.421),.056,.055,.789,0x724e33)
       }
    }
    b.box(cabin,V(8.898,1.761,z),.304,.088,3.454,0xd7a367);
    b.box(trim,V(8.907,3.644,z),.221,.074,3.422,0xe7cd94);
    if(k%3===1){
       b.box(wood,V(8.847,2.41,z-.606),.056,.799,.593,0x2a2218);
       b.box(cabin,V(8.801,2.41,z-.606),.036,.728,.526,0xdcc094);
       for(let i=0;i<6;i++)b.box(trim,V(8.773,2.628-i*.081,z-.616),.011,i===0?.036:.009,.417,0x2f1715)
    }
    // Suspend the shades between trusses, clear of the knee braces.
    const drop=z-1.398;
    bloom(5.12,drop,1.871,2.778,0xffbf78,pool);
    // Glazed cable cleats, drop wires and a bell-shaped reflector.
    b.tube(trim,V(5.,4.698,z-2.02),V(5.,4.698,z+2.02),.025,.025,0x201914);
    for(const u of [-.317,.317])b.tube(cabin,V(5.,4.653,drop+u),V(5.,4.875,drop+u),.051,.041,0xe6d1b2,7);
    for(let i=-2;i<=2;i++)b.box(trim,V(8.931,2.711,z+i*.83),.098,1.92,.066,0xffffff);
    b.box(trim,V(8.897,2.927,z),.116,.068,3.29,0xffffff);
    b.tube(trim,V(5,4.811,drop),V(5,4.237,drop),.034,.034);
    b.tube(cabin,V(5,4.327,drop),V(5,4.109,drop),.069,.327,0x67321f,15);
    b.ell(glass,V(5,4.059,drop),[.174,.114,.174]);
    bulbs.push(shine(station,V(4.913,4.03,drop),0xffbd63,1.191,.37))
 }
 // A coastal halt. Leave a clear walking line between the white platform
 // edge and the blue slats, with parcel carts tucked beside the columns.
 const enamel=mat(0x668380,'weathered_planks_diff',{shininess:24,specular:0x43504e,normalMap:tex('weathered_planks_nor_gl',true),normalScale:new T.Vector2(.345,.423)});
 const leather=mat(0xe49e4f,'weathered_planks_diff',{shininess:12});
 const lightBand=glass;
 for(let i=-2;i<=7;i++){
    const z=.5-i*4.;
    for(let t0=0;t0<4;t0++)
       b.box(trim,V(3.382,.782,z+.24+t0),.158,.012,.67,0xfdc255);
    if(i%2===0){
       const x=6.64;
       bloom(x+.027,z,.833,1.604);
       b.beam(trim,V(x+.184,1.015,z-.858),V(x+.184,1.015,z+.857),.057,.058,0x565354);
       for(let f of [-.849,.849]){
          bloom(x-.207,z+f,.223,.237);bloom(x+.153,z+f,.227,.261);
          for(const u of [-.201,.166])b.box(trim,V(x+u,.806,z+f),.129,.056,.129,0xd6b388);
          b.beam(trim,V(x-.201,.806,z+f),V(x-.224,1.197,z+f),.073,.086,0xc7bc96);
          b.beam(trim,V(x+.166,.806,z+f),V(x+.314,1.671,z+f),.08,.078,0x828584);
          b.box(trim,V(x,1.137,z+f),.589,.074,.077)
       }
       for(let s=0;s<4;s++)b.box(enamel,V(x-.218+.127*s,1.212,z),.113,.056,2.34,0xd7f1e8);
       for(let s=0;s<3;s++)b.box(enamel,V(x+.178+s*.021,1.372+s*.114,z),.052,.101,2.34,0xd6f4ff);
       if(i===2||i===-2){
          b.box(leather,V(x,1.403,z-.491),.351,.326,.558,0xad695a);
          for(let s of signs)b.box(trim,V(x,1.403,z-.491+.197*s),.36,.333,.035,0x542d20);
          b.tube(trim,V(x,1.644,z-.576),V(x,1.644,z-.404),.019,.019,0x503022);
          for(let s of signs)b.tube(trim,V(x,1.644,z-.49+.086*s),V(x,1.54,z-.49+.086*s),.015,.015)
       }
    }
    if(i===4||i===-1||i===7){
       const x=4.858;
       bloom(x,z,.717,1.15);
       b.box(wood,V(x,1.043,z),.843,.143,1.381,0x9c612e);
       for(let s of signs){
          for(let f of signs)b.tube(trim,V(x+.329*s,.903,z+.424*f),V(x+.437*s,.903,z+.424*f),.126,.126,0x342c27,13,1,true);
          b.tube(trim,V(x+.359*s,1.11,z-.681),V(x+.359*s,1.713,z-.911),.028,.028)
       }
       b.tube(trim,V(x-.359,1.713,z-.911),V(x+.359,1.713,z-.911),.031,.031);
       for(let k=0;k<3;k++){
          const y=1.245+.263*(k===2?1:0),u=z+(k===0?.311:k===1?-.297:.224);
          const l=k===2?.369:.532;
          b.box(leather,V(x,y,u),.588,.254,l,k===0?0xe1bc73:0x97503e);
          for(let q of signs)b.box(cabin,V(x+q*.195,y,u),.024,.269,l+.021,0x583c2a);
          b.box(trim,V(x-.298,y,u),.011,.083,.119,0xffd98d)
       }
    }
    if(i===1||i===5){
       b.box(trim,V(5.83,3.635,z-.868),.19,.576,1.32,0x30473e);
       b.box(lightBand,V(5.718,3.631,z-.872),.027,.087,.994,0xe4ba85);
       for(let k of signs)b.tube(trim,V(5.83,3.68,z-.866+k*.452),V(5.83,4.879,z-.866+k*.452),.019,.019)
    }
 }
 // Three years of salt stains on the sea-facing uprights. The striped
 // float and staff gauge mark the high-water level above the platform.
 if(returnTrip){
    const hide=mat(0xffffff,null,{shininess:23,specular:0xb18048});
    for(const z of [-15.5,-7.5,-3.5,.5,8.5]){
       b.box(cabin,V(5.78,1.73,z),.219,.578,.246,0x607368);
       for(let m=0;m<9;m++){
          const len=.057+.059*(1+sin(m*11+z));
          b.box(cabin,V(5.672,2.005+len/2,z-.101+m*.025),.012,len,.024,0x607368)
       }
       b.box(hide,V(5.64,1.589,z),.046,1.501,.134,0xe9d3a1);
       for(let m=0;m<15;m++)b.box(hide,V(5.614,.901+m*.1,z+.01),.009,.036,m%5?.058:.118,m>9?0xbd3916:0x273838)
    }
    for(const [x,z] of [[4.94,-2.444],[4.78,-12.53],[5.38,1.14]]){
       bloom(x,z,.738,.662);
       const center=V(x,1.291,z),h=V(.713,0,.701);
       const at=(j,r)=>center.clone().addScaledVector(h,cos(j*TAU/40)*r).addScaledVector(Y,sin(j*TAU/40)*r);
       for(let j=0;j<40;j++){
          const white=j%10<2;
          b.tube(hide,at(j,.343),at(j+1,.343),.076,.076,white?0xf8edc6:0xdb4215,9);
          b.tube(hide,at(j,.453),at(j+1,.453),.012,.012,0xd6bd94,6);
          if(white)b.tube(hide,at(j,.362),at(j,.462),.019,.019,0xf8edc6,6)
       }
       b.box(cabin,V(x+.082,1.249,z-.081),.063,.936,.077,0x9f6943);
       b.box(cabin,V(x+.082,.825,z-.081),.43,.092,.279,0x684b30);
       for(let i=0;i<6;i++)ring(b,hide,V(x-.441,.824+.036*i,z-.24),.231+.017*sin(i*6.7),.022,0xab874f,22)
    }
    for(const z of [-4.123,-1.28,2.55,-8.81]){
       for(let i=0;i<5;i++){
          const x=5.712+(i%3)*.587+(i>2?.29:0),y=.902+(i>2?.206:0);
          if(i<3)bloom(x,z,.523,.379);
          b.ell(cabin,V(x,y,z),[.352,.143,.226],i%2?0xd9b788:0xe5d6a6,14,7,new T.Euler(0,.171*sin(i+z),.096*sin(i)))
       }
    }
    for(const z of [-10.12,-7.04,-4.36,-2.27,-.55]){
       bloom(4.659,z,.873,1.746,0x092329);
       bloom(4.782,z,.17,.69,0xfac27a,pool)
    }
 }
 // The hands in both stations, eleven hours apart, mark the same minute.
 const dial=group(station);dial.position.set(5.198,3.192,-7.513);dial.rotation.y=-.91;
 b.beam(trim,V(5.743,3.552,-7.517),V(5.196,3.552,-7.517),.061,.07,0xd7b876);
 b.tube(trim,V(5.19,3.169,-7.513),V(5.19,3.57,-7.513),.031,.031);
 b.build(station,false);
 b.tube(trim,V(0,0,-.081),V(0,0,.027),.318,.318,0xdbc796,36,1,true);
 ring(b,cabin,V(0,0,.029),.304,.017,0xe1a55e,34,Z);
 b.build(dial,false);
 const clockFace=canvasMap(320,320,(g,w,h)=>{
    g.translate(w*.5,h*.5);g.fillStyle='#e3d2a7';g.fillRect(-160,-160,w,h);
    g.fillStyle='#281d19';g.textAlign='center';g.textBaseline='middle';
    for(let j=0;j<60;j++){
       const v=j*TAU/60;g.save();g.rotate(v);
       g.fillRect(j%5?-1:-3,-151,j%5?2:6,j%5?9:21);
       if(j%5===0){g.translate(0,-107);g.rotate(-v);g.font='bold 34px Georgia';g.fillText(j/5||12,0,0)}
       g.restore()
    }
    for(let [v,w,h] of [[17/60,7,132],[returnTrip?5.2833/12:6.2833/12,12,87]]){
       g.save();g.rotate(TAU*v);g.fillRect(-w/2,-h,w,h+19);g.restore()
    }
 });
 const clock=mk(new T.CircleGeometry(.291,40),new T.MeshBasicMaterial({map:clockFace,color:0xf0c89a}),dial,false,false);
 clock.position.z=.038;
 station.visible=false;
 const attendant=makeAttendant(station,returnTrip);
 let sent=0;
 function reset(){station.visible=false;sent=0;salute.reset()}
 function show(u,n){
    const a=min(u,5.48);
    board.scale.setScalar(min(1.,aspect*1.88));
    station.visible=a>.512;station.position.z=16.472*(5.48-a)**2/10.96;
    if(a>1.6)attendant.move(u);
    if(a>.689&&sent===0){
       sent=1;
       if(ac){trigger('hiss',.232,.518,.714,0,6900,1.522,.35);trigger('rattle',.224,.235,.771,.37,7076,.876,.662)}
    }
    if(a>3.42&&sent===1){
       sent=2;
       if(ac){trigger('bell',.491,.418,.876,0,13350,1.479,.49);trigger('bell',.344,.242,1.337,.426,10492,1.197,.57)}
    }
    const all=n===4;glass.color.setHex(all?0xffe2ae:0x856857);
    pool.opacity=all?.15:.047;
    for(let i=0;i<bulbs.length;i++)bulbs[i].material.opacity=(all?.68:.157)+sin(a*27+2*i)*.019;
    if(all&&!gentle.matches)salute.fly(u)
 }
 function along(z,arrival,time){
    station.visible=z>-134&&z<33.2;
    if(!station.visible)return;
    station.position.z=z;board.scale.setScalar(min(1,aspect*1.496));
    const ack=arrival?time-495.94:time+1.524;
    attendant.move(ack);
    glass.color.setHex(arrival?0xffdab1:0xffdfb4);
    pool.opacity=arrival?.173:.154;
    for(const q of bulbs)q.material.opacity=.669+.021*cos(time*41.4);
    if(arrival&&time>500&&!gentle.matches)salute.fly(3.36+(time-500))
 }
 return {reset,show,along}
}
