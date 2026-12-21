// Open observation platform on the last coach. The lacquer, mesh, bolts,
// banded grip, speedometer and lamps belong to the moving car, not the HUD.
function brakeVan(world){
 const frame=group(world),deck=new Bucket();
 const bright=salting(metal(0xc8a66b,63,{map:tex('weathered_planks_rough'),specular:0xe6b975,normalMap:tex('rusty_metal_04_nor_gl',true),normalScale:new T.Vector2(.159,.148)}),'carBrass',.432);
 const ebony=salting(mat(0x666961,'rusty_metal_04_diff',{shininess:42,specular:0x807460}),'coachEnamel',.233);
 const oxide=mat(0xa75236,'weathered_planks_diff',{normalMap:tex('weathered_planks_nor_gl',true),normalScale:new T.Vector2(.51,.46),shininess:32,specular:0x614539});
 const red=mat(0x9e2515,null,{emissive:0xa31b04,specular:0xffce9f,shininess:72});
 const glow=red.clone();glow.emissive.setHex(0xc63005);
 const wick=red.clone();wick.emissive.setHex(0xfe8325);
 const polished=metal(0x935a2d,55,{emissive:0x130800,specular:0xb88e42});
 const a=0xbc9755,marble=0x926c3e,iron=0x706652;
 const post=(m,x,y,z,l,r,c)=>deck.tube(m,V(x,y,z),V(x,y+l,z),r,r,c,12,1,true);
 const pipe=(m,x,y,z,b,r,c)=>deck.tube(m,V(x,y,z),V(b,y,z),r,r,c,14,1,true);
 const lamps=[];
 for(let i=-10;i<11;i++){
    deck.box(oxide,V(i*.161,.711,-.72),.157,.043,2.01,tint(0xbfa08d,.82+.117*cos(i*38.33)+.143*sin(i*.745)),1.271);
    for(let z of [-1.422,-.987])post(ebony,i*.161,.726,z,.013,.014,iron)
 }
 for(let s of signs){
    deck.box(oxide,V(s*1.094,1.079,-1.444),1.324,.745,.086,0xfdf1d6,1.553);
    for(let j=0;j<7;j++){
       const x=s*(.518+j*.189);
       deck.box(ebony,V(x,1.153,-1.399),.021,.53,.016,iron);
       post(bright,x,1.42,-1.438,.229,.023,a);
       deck.ell(bright,V(x,1.506,-1.438),[.042,.033,.042],marble,9,6)
    }
    for(let y of [1.067,1.352,1.396])pipe(bright,s*.44,y,-1.393,s*1.706,.011,a);
    deck.box(ebony,V(s*1.111,1.429,-1.436),1.36,.067,.168,0x9b9278);
    for(let x of [.454,1.158,1.652]){
       const push=x*s;
       post(ebony,push,.735,-1.439,1.01,.048,iron);
       for(let y of [.924,1.376,1.543,1.603,1.659])post(bright,push,y,-1.44,.019,.058,a);
       deck.ell(bright,V(push,1.686,-1.44),[.058,.062,.058],0xb59554,10,7)
    }
    pipe(bright,s*.434,1.658,-1.434,s*1.637,.043,0xe8bf7b);
    const x=1.469*s;
    post(ebony,x,1.631,-1.481,.163,.066,0x909c8f);
    for(let [y,r,l,m] of [[1.753,.146,.093,ebony],[1.837,.119,.027,bright],[1.865,.116,.177,s<0?red:glow],[2.045,.123,.041,bright],[2.086,.159,.043,ebony],[2.129,.107,.041,ebony],[2.164,.048,.046,bright]]){
       post(m,x,y,-1.481,l,r,0xffdbb5)
    }
    for(let j=0;j<4;j++){
       post(ebony,x+.119*cos(j*1.57+.521),1.796,-1.481+.119*sin(j*1.57+.521),.279,.008,0xb99361)
    }
    // The brighter core sits behind each fresnel rib. Rivets and the
    // folding catch throw small silhouettes across the glass.
    for(let j=0;j<6;j++){
       const y=1.875+.028*j;
       ring(deck,j===2||j===3?wick:glow,V(x,y,-1.481),.1164,.0028,0xffcc7e,28)
    }
    const latch=x-s*.105;
    deck.box(ebony,V(latch,1.864,-1.416),.025,.088,.027,0x857f6d);
    for(const y of [1.843,1.885])deck.ell(bright,V(latch,y,-1.398),[.008,.008,.006],0xfbcb93,7,4);
    for(let j=0;j<8;j++){
       const t=j*TAU/8+.357,dx=cos(t),dz=sin(t);
       deck.tube(bright,V(x+.153*dx,2.106,-1.481+.153*dz),V(x+.165*dx,2.106,-1.481+.165*dz),.008,.0075,0xb2945d,6,1,true);
       deck.box(ebony,V(x+.107*dx,2.142,-1.481+.107*dz),.016,.018,.013,0x241c19)
    }
    for(let j=0;j<7;j++)ring(deck,polished,V(x,1.863+.028*j,-1.48),.117,.0041,0xdd935a,22);
    ring(deck,polished,V(x,2.232,-1.481),.084,.009,0xdbaa63,18,Z);
    const bulb=shine(frame,V(x,1.958,-1.348),0xff4d12,.826,.62);lamps.push(bulb);
    // The side of the observation car comes into view during the
    // station pan. All stanchions are bolted to the sill and capped.
    const edge=1.664*s;
    for(const z of [-1.44,-.618,.211]){
       post(ebony,edge,.709,z,.961,.047,0xc6b9a4);
       for(const y of [.739,1.377,1.608])post(bright,edge,y,z,.023,.062,a);
       deck.ell(bright,V(edge,1.67,z),[.057,.048,.057],0xe3bc7c,10,6)
    }
    deck.box(oxide,V(edge,1.045,-.609),.069,.643,1.65,0xdebd9f,1.7);
    deck.box(ebony,V(edge,1.374,-.61),.114,.061,1.677,0xdcb889);
    for(const y of [1.041,1.32])deck.tube(bright,V(edge-s*.043,y,.216),V(edge-s*.043,y,-1.431),.012,.012,0x957343,7);
    for(let i=0;i<8;i++){
       const dz=-1.328+.208*i;
       post(ebony,edge,1.391,dz,.266,.016,0xbb9974);
       for(let y of [.818,1.254])deck.ell(polished,V(edge-.041*s,y,dz),[.013,.014,.014],a,7,4)
    }
    deck.tube(bright,V(edge,1.662,.217),V(edge,1.662,-1.44),.041,.041,0xdaae6c,14,1,true);
    deck.box(ebony,V(edge-.023*s,.759,-.609),.121,.069,1.692,0xc4aa8f);
 }
 // The left grip has been bound with oiled canvas. Make a continuous
 // overlapping helix so the edge catches the low sun even in a curve.
 const tape=mat(0xf5e1bc,'weathered_planks_rough',{bumpMap:tex('weathered_planks_nor_gl',true),bumpScale:.00059,specular:0x24180e,shininess:6});
 const weave=localRandom(710265);
 const fold=(turn,lip)=>{
   const theta=turn*TAU+.28,r=.0477+.0022*lip+.00071*sin(turn*4.047)+.00047*cos(turn*14.64);
   return V(-1.098+.038*turn+.042*lip,1.658+r*cos(theta),-1.434+r*sin(theta))
 };
 for(let j=0;j<8*18;j++){
   const u=j/18,v=(j+1)/18;
   const stock=tint(0xe4d3b0,.705+.146*weave()+.117*sin(5.2*u));
   deck.quad(tape,fold(u,0),fold(v,0),fold(v,1),fold(u,1),stock,.114,.487,u*2,0,tint(stock,.669));
   deck.tube(tape,fold(u,1),fold(v,1),.0011,.00118,0xffe2b3,4,12);
   if(j%5===2)deck.tube(oxide,fold(u,.81),fold(u+.147,.81),.00114,.0014,0xab5434,4)
 }
 // The wrap ends under two riveted bands. One has a filed screw slot.
 for(const x of [-1.091,-.764]){
   pipe(ebony,x-.012,1.658,-1.434,x+.015,.0522,0xb6a98e);
   pipe(bright,x+.008,1.658,-1.434,x+.016,.0534,0xb9a466);
   deck.tube(bright,V(x,1.68,-1.396),V(x,1.689,-1.385),.009,.0075,a,7,1,true);
   deck.beam(ebony,V(x-.004,1.69,-1.384),V(x+.004,1.686,-1.382),.0016,.002,0x2b251d)
 }
 // Steel links run between eyes on the end posts.
 for(let j=0;j<25;j++){
    const u=j/24,mid=V(-.425+.85*u,1.536-.175*sin(Math.PI*u),-1.398);
    const ax=j%2?Z:Y;
    ring(deck,ebony,mid,.024,.0054,0xb3a886,7,ax)
 }
 for(const s of signs){
   // Supports run to the back of the speedometer on the port panel.
   const x=-.584+s*.088;
   deck.tube(ebony,V(x,1.187,-1.394),V(x,1.318,-1.309),.024,.024,0xa2836a,8);
   deck.box(ebony,V(x,1.18,-1.397),.077,.092,.024,0xc6ad9c);
   deck.ell(bright,V(x,1.159,-1.382),[.012,.012,.009],0xb3945b,6,4)
 }
 const dial=group(frame),face=canvasMap(384,384,g=>{
   g.fillStyle='#c5ad78';g.fillRect(0,0,384,384);
   const glass=g.createLinearGradient(0,0,82,342);glass.addColorStop(0,'#604734');glass.addColorStop(.46,'#e4d7ae');glass.addColorStop(1,'#9e8057');
   g.fillStyle=glass;g.fillRect(0,0,384,384);
   g.translate(192,192);g.textAlign='center';g.textBaseline='middle';
   for(let i=0;i<=50;i++){
      const k=-2.25+.09*i;g.save();g.rotate(k);g.fillStyle=i>40?'#861607':'#211914';
      g.fillRect(i%5?-1:-3,-157,i%5?2:6,i%5?17:31);
      if(i%5===0){g.translate(0,-106);g.rotate(-k);g.font='bold 24px Georgia';g.fillText(i*2,0,0)}
      g.restore()
   }
   g.fillStyle='#2a211b';g.font='bold 23px Georgia';g.fillText('km/h',0,68);g.font='bold 18px Georgia';g.fillText('SENARI    NO. 17',0,105)
 });
 dial.position.set(-.584,1.389,-1.296);dial.rotation.x=-.32;
 const part=new Bucket(),needle=group(dial);
 part.tube(ebony,V(0,0,-.24),V(0,0,.004),.174,.183,0x85755d,36,1,true);
 ring(part,bright,V(0,0,.018),.165,.022,0xc8a86b,35,Z);
 for(let i=0;i<6;i++){
    const a=TAU*i/6+.12,x=.166*cos(a),y=.166*sin(a);
    part.tube(ebony,V(x,y,.032),V(x,y,.044),.008,.0076,0xd0b791,7,1,true);
    part.beam(bright,V(x-.004,y-.002,.045),V(x+.004,y+.002,.045),.0014,.0016,0x7f6654)
 }
 part.build(dial,false);
 const enamel=mk(new T.CircleGeometry(.157,52),new T.MeshBasicMaterial({map:face,color:0xffebcb}),dial,false,false);enamel.position.z=.023;
 part.tube(ebony,V(0,-.051,.031),V(0,.129,.031),.011,.0024,0x302822,8);
 part.tube(bright,V(0,0,.021),V(0,0,.053),.017,.017,a,10,1,true);part.build(needle,false);
 deck.build(frame,false);
 return {frame,move(time,jolt,speed){
    needle.rotation.z=2.25-.045*(speed*3.6+.482*sin(time*23.81)+.714*cos(time*14.8));
    const tremor=.041*cos(19.33*time)+.023*cos(35.51*time+.716);
    for(let i=0;i<lamps.length;i++){
       const f=.472+.062*i+.049*sin((2.29+i*1.176)*time+.858*i)+tremor*(i?.872:.675)+.128*jolt;
       lamps[i].material.opacity=f;
       (i?glow:red).emissiveIntensity=.747+.437*f
    }
 }}
}
