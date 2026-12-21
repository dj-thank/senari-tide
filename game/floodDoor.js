// Zero block. This is an actual lifting gate in the track coordinate
// system. Bolts are attached to its runner until the last lock is cut.
function floodDoor(parent,lit){
 const root=group(parent),gate=group(root),pulleys=[],red=[],white=[],steam=[];
 root.visible=false;
 const b=new Bucket(),R=localRandom(81991);
 const weather=metal(0xeee1d1,26,{map:tex('rusty_metal_04_diff'),normalMap:tex('rusty_metal_04_nor_gl',true),normalScale:new T.Vector2(.376,.376)});
 const enamel=metal(0xffffff,50);
 const dark=0x283a40,iron=0x4d7274,vermilion=0xa14e2f,cream=0xe7ce96,yellow=0xf4af41;
 function rivet(p){
   b.tube(enamel,p,add(p,0,0,.054),.059,.056,0x37423f,7,1,true)
 }
 const enamelSign=(copy,bg,fg)=>{
    const map=canvasMap(1536,265,(g,w,h)=>{
      g.fillStyle=bg;g.fillRect(0,0,w,h);g.lineWidth=6;g.strokeStyle=fg;g.strokeRect(13,13,w-26,h-26);
      g.font='900 141px "Yu Gothic",Meiryo';g.textBaseline='middle';g.textAlign='center';g.fillStyle=fg;
      g.fillText(copy,w/2,h/2+7,w-96);
      const n=localRandom(1174);
      for(let i=0;i<640;i++){
         g.fillStyle=n()>.6?'#16202b47':'#bd704148';g.fillRect(n()*w,n()*h,n()*9,n()*8)
      }
    });
    return new T.MeshBasicMaterial({map,side:T.DoubleSide,toneMapped:false})
 };
 const message=mk(new T.PlaneGeometry(6.518,1.121),enamelSign('汐 待 駅　｜　第 零 閉 塞','#163032','#f5e8c0'),root,false,false);
 message.position.set(0,7.602,1.044);
 b.box(weather,V(0,7.69,0),13.167,1.611,1.984,0x5b6969);
 b.box(enamel,V(0,8.53,0),13.733,.245,2.39,iron);
 b.box(enamel,V(0,6.803,0),13.983,.276,2.123,iron);
 for(let j=-12;j<=12;j++){
    b.box(weather,V(.512*j,9.253,.924),.038,1.366,.039,0xb66e3d);
    if(abs(j)>6)rivet(V(j*.512,7.479,.99))
 }
 b.box(weather,V(0,9.832,.917),12.487,.049,.071,0xca803e);
 b.box(weather,V(0,9.316,.924),12.487,.038,.045,0xa04a25);
 for(const s of signs){
    const x=s*5.38;
    b.box(slate,V(7.59*s,6,0),4.181,19.751,5.099,0x817668);
    b.box(slate,V(7.59*s,.61,.031),5.168,4.791,6.963,0x685b4f);
    b.box(weather,V(x,6.726,.116),1.613,19.364,2.076,0x7c6041);
    for(let i=0;i<3;i++){
       b.box(enamel,V(x+.3*s*i,6.711,1.213),.244,18.61,.314,iron);
       b.box(weather,V(x-1.12*s,6.711,i*.496-.628),.265,18.561,.218,i===0?vermilion:dark)
    }
    for(let j=0;j<14;j++){
      const y=1.061*j+.33;
      b.box(weather,V(x+.232*s,y,1.22),1.774,.117,.45,0xad5b34);
      rivet(V(x+.509*s,y,1.434));rivet(V(x-.246*s,y,1.437));
      b.box(enamel,V(7.841*s,y,.228+2.551),1.048,.091,.117,iron);
    }
    for(const k of signs)b.tube(weather,V(7.841*s+.531*k,-.823,2.681),V(7.841*s+.531*k,15.31,2.681),.071,.063,yellow,7);
    b.box(weather,V(x,15.409,.205),4.076,.462,3.719,iron);
    b.box(slate,V(x,16.658,0),3.729,2.604,3.264,0xc4a27a);
    for(let j=0;j<4;j++){
       const p=V(x+.795*(j-1.5),16.649,1.646);
       b.box(enamel,p,.732,1.284,.153,dark);b.box(lit,add(p,0,.032,.092),.652,1.11,.039,0xc48a44)
    }
    b.box(weather,V(x,18.096,0),4.29,.229,3.746,0xb28362);
    for(const j of [0,1,2])b.tube(weather,V(x-s*.947+.167*j,12,-.381),V(x-s*.947+.167*j,18.432,-.381),.041,.041,0x394d49,6);
    const centre=V(3.861*s,7.558,1.038);
    b.tube(enamel,centre,add(centre,0,0,.371),.49,.414,dark,19,1,true);
    for(const off of [-.071,.185])ring(b,enamel,add(centre,0,0,off),.483,.048,iron,22,Z);
    for(const [dest,col] of [[red,0xff5228],[white,0x68ffba]]){
       const lamp=group(root);
       lamp.position.copy(add(centre,0,0,.39));dest.push(lamp);
       const dot=ball(V(),.285,col,lamp);dot.scale.z=.297;
       shine(lamp,V(0,0,.182),col,2.3,.908)
    }
    for(let j=0;j<3;j++){
       const p=V(s*(14+j*5),.271,0);
       b.box(slate,p,5.028,3.369,4.916,0x7f7165);
       b.box(weather,add(p,0,1.709,0),5.65,.237,5.556,0x794327)
    }
 }
 b.build(root,false);
 // Actual metal shutter with overlapping ribs, diagonal counter-braces
 // and the one dark rubber edge that contacts the two rails.
 b.box(weather,V(0,3.141,-.319),9.136,7.349,.434,0x365154);
 for(let j=0;j<9;j++){
    const y=-.022+j*.8;
    b.box(enamel,V(0,y,-.038),8.927,.118,.297,0x527778);
    b.box(weather,V(0,y+.324,-.079),8.944,.566,.099,j%2===0?0x4d6f74:0x506769);
    for(let i=-4;i<=4;i++)rivet(V(1.022*i,y,.11))
 }
 for(const s of signs){
    for(let i=0;i<3;i++){
       const x=s*(.286+i*1.924);
       b.box(weather,V(x,3.166,.132),.197,6.976,.371,i===2?vermilion:dark)
    }
    for(let j=0;j<2;j++){
       const p=V(s*.286,3.22*j,.179),q=V(s*4.056,3.222*(j+1),.179);
       b.beam(weather,p,q,.207,.284,iron,Z)
    }
    for(let j=0;j<17;j++)b.beam(enamel,V(s*.268*j,.004,.418),V(s*(.268*j+.146),.359,.418),.194,.076,j%2?dark:yellow,Z);
 }
 b.box(enamel,V(0,-.117,.117),8.793,.372,.45,dark);
 const sign=mk(new T.PlaneGeometry(4.369,.752),enamelSign('危 険　開 閉 時 注 意','#a33923','#ffde91'),gate,false,false);
 sign.position.set(0,5.771,.395);
 b.build(gate,false);
 const bolts=[];
 for(let i=-1;i<=1;i++){
    const g=group(gate);bolts.push(g);
    b.box(enamel,V(),1.848,1.627,.173,0x2a393b);
    b.box(weather,V(0,0,.086),1.677,1.507,.127,0xa96434);
    ring(b,enamel,V(0,0,.156),.648,.064,dark,25,Z);
    for(const s of signs)for(const k of signs)rivet(V(.724*s,.623*k,.148));
    b.tube(enamel,V(0,0,.1),V(0,0,.235),.51,.438,0x152022,21,1,true);
    b.build(g,false);
    const dial=group(g);
    for(let j=0;j<6;j++){
       const q=V(.616*cos(j*TAU/6),.616*sin(j*TAU/6),.224);
       b.tube(enamel,q,add(q,0,0,.086),.069,.055,cream,7,1,true)
    }
    b.build(dial,false);pulleys.push(dial)
 }
 for(let j=0;j<18;j++){
    const g=shine(root,V(),0xecdcb8,.127,.011);g.userData.s=R();g.userData.seed=R()*8.8;
    steam.push(g)
 }
 function move(r,menu){
    root.visible=!menu&&r.id===6&&r.u>=472.25&&r.u<=497.618;
    if(!root.visible)return;
    const z=signalBook.distance(484)+9.43-r.d;
    const {clasps=0,clearedAt=-1}=aftertide.ammo||{};
    const unlocked=clasps===3;
    const a=unlocked?smooth((r.u-clearedAt)/1.145):0;
    const shaft=7.92*a;
    root.position.set(alignment.offset(r.d,z)*min(1,19/max(z,1)),0,-z);
    gate.position.y=shaft;
    const width=min(2.74,max(1.882,aspect*3.97));
    r.bolts=[];
    for(let i=0;i<3;i++){
       const p=V((i-1)*width,i===1?3.825:2.279,.598);
       bolts[i].position.copy(p);pulleys[i].rotation.z=a*7.45;
       r.bolts.push(add(p,root.position.x,shaft,1.033-z))
    }
    for(let j=0;j<2;j++){
       red[j].visible=!unlocked;white[j].visible=unlocked
    }
    for(let j=0;j<steam.length;j++){
       const q=steam[j];q.visible=a>.005&&a<.997;
       if(!q.visible)continue;
       const f=q.userData.s;
       q.position.set((j%2?1:-1)*(3.838-a*f*1.59),shaft+a*sin(q.userData.seed)*1.74,1.066+a*2.43*f);
       q.material.opacity=.221*sin(Math.PI*a);q.scale.setScalar(1.02+5.42*a)
    }
 }
 return {move}
}
