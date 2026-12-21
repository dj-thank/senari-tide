const boat=group(),B0=new Bucket();
function launch(){
 const b=B0,rail=v4.deck?0x4f574b:0x807561;
 for(let s of signs){
   let u=V(s*.065,.739,-2.885);
   for(let i=0;i<15;i++){
    let q=(i+1)/15,v=V(s*(.065+1.46*sin(q*1.51)),.739-.154*q,-2.885+2.94*pow(q,1.615));
    b.beam(rust,u,v,.169,.251,0xff7835,Y,1.75);
    b.beam(wood,add(u,0,-.26,0),add(v,0,-.26,0),.154,.31,0x493a2f);
    b.tube(galv,add(u,0,.117,0),add(v,0,.117,0),.031,.031,rail,8);
    if(i<10){
      b.tube(v4.deck?fitting:galv,add(u,0,.38,0),add(v,0,.38,0),.025,.025,v4.deck?0xaab0a6:0xb9b09a,16,1.18);
      if(i%3===0)b.tube(v4.deck?fitting:galv,u,add(u,0,.38,0),.021,.02,0x8b907d,12,1.43)
    }
    b.tube(galv,add(u,-s*.089,0,0),add(u,-s*.102,0,0),.015,.015,0xe0d3a7,8,1,true);u=v
   }
 }
 b.box(wood,V(0,.191,-1.8),1.62,.11,2.01,0x766448);
 if(v4.deck){hullStrike.trace(b,0);outfitLaunch(b);hullStrike.bind(b.build(boat,false));return}
 b.tube(rust,V(0,.495,-2.75),V(0,.927,-2.75),.089,.089,0xff8734,14,1.6,true);
 for(let j=0;j<4;j++)ring(b,base,V(0,.767+j*.028,-2.745),.105+j*.006,.015,0xa0834a,22);
 b.branch(trunk,[V(.06,.83,-2.743),V(.35,.691,-2.55),V(.626,.751,-2.35),V(1.17,.54,-1.32)],.018,.018,0xd1ae82,6);
 b.box(galv,V(.684,.829,-2.371),.642,.504,.301,0x526358);
 b.box(base,V(.654,.849,-2.202),.438,.376,.055,0x1c2522);
 b.tube(opaque,V(.642,.855,-2.16),V(.642,.855,-2.126),.164,.167,0x273827,32);
 for(let k=0;k<6;k++){let y=.655+k*.069;b.tube(galv,V(.936,y,-2.245),V(.936,y,-2.138),.027,.031,0x201e16,8,1,true)}
 for(let k of signs)for(let j of signs)b.ell(galv,V(.675+k*.287,.831+j*.218,-2.212),[.013,.013,.014],0xc7b482,6,4);
 b.tube(galv,V(-.32,.494,-2.439),V(-.32,.967,-2.439),.172,.156,0xaa7a41,24,1,true);
 b.ell(opaque,V(-.32,.957,-2.439),[.142,.12,.143],0x373e35,18,12);
 for(let i=0;i<3;i++)ring(b,galv,V(-.32,.824+i*.061,-2.439),.165,.014,0xb89554,30);
 for(let s of [-1,0,1]){
  let last;for(let j=0;j<=16;j++){let a=j*Math.PI/16,p=V(-.32+.154*cos(a)*cos(s),.964+.129*sin(a),-2.439+.154*cos(a)*sin(s));if(j)b.tube(galv,last,p,.008,.008,0xd0a668,5);last=p}
 }
 let brass=mat(0x8d7652,null,{map:shellTex,shininess:35,specular:0xeed8ac,bumpMap:shellTex,bumpScale:.012});
 let patina=mat(0x7d9283,null,{map:shellTex,shininess:27,specular:0x989281,bumpMap:shellTex,bumpScale:.006});
 b.tube(brass,V(-.32,.6,-2.439),V(-.32,.881,-2.439),.178,.166,0xffeac1,27);
 b.box(patina,V(.684,.829,-2.37),.656,.521,.308,0x839f89,.79);
 b.tube(patina,V(.642,.855,-2.208),V(.642,.855,-2.137),.184,.173,0x9fab85,32);
 ring(b,metal(0x2c3c33,31),V(.642,.855,-2.134),.162,.014,0x97948a,48,Z);
 for(let k=0;k<23;k++){
   let a=k*TAU/23;
   b.tube(galv,V(-.32+.172*cos(a),.862,-2.439+.172*sin(a)),V(-.32+.167*cos(a),.903,-2.439+.167*sin(a)),.011,.009,0x674d25,5,true,true)
 }
 for(let s of signs){
   let c=V(s*.065,1.119,-2.885);b.tube(opaque,add(c,0,-.081,0),add(c,0,.014,0),.032,.031,0x736959,9,1,true);
   b.tube(rust,add(c,-.012,0,0),add(c,.012,0,0),.027,.026,0xcc7d47,9);
   for(let j=0;j<15;j++){
     let q=j/15,x=s*(.065+1.46*sin(q*1.51)),z=-2.885+2.94*pow(q,1.615),p=V(x,.855-.154*q,z);
     b.ell(opaque,add(p,.035*s,.014,.041),[.014,.008,.015],0x7b715e,6,5);
     if(j%3===0)b.tube(brass,add(p,0,.013,0),add(p,0,.077,0),.033,.027,0xaba396,7);
   }
 }
 b.box(brass,V(.662,1.086,-2.347),.718,.019,.445,0x949c89,1.9);
 for(let j=0;j<20;j++)b.box(patina,V(.34+j*.035,1.097,-2.365),.016,.011,.19,0x22281a);
 for(let j=0;j<2;j++)b.branch(trunk,[V(.986,.876,-2.18),V(1.088,.806,-2.163),V(1.132,.652+j*.046,-1.974),V(1.21,.34,-2.084)],.014,.024,0x442f1b,7);
 b.build(boat,false);
 let screen=canvasMap(256,256,(g,w,h)=>{g.fillStyle='#172e26';g.fillRect(0,0,w,h);g.strokeStyle='#436f54';g.lineWidth=1.4;for(let j=0;j<=16;j++){g.beginPath();g.moveTo(0,j*16);g.lineTo(256,j*16);g.moveTo(j*16,0);g.lineTo(j*16,256);g.stroke()}
 g.strokeStyle='#a2f5ae';g.lineWidth=3;g.beginPath();for(let j=0;j<w;j++)g.lineTo(j,162-abs(sin(j*.027))*28-rnd()*19-66*Math.exp(-(((j-134)/19)**2)));g.stroke();g.fillStyle='#d4fcbf';g.font='24px monospace';g.fillText('017   kHz',53,81)});
 let o=mk(new T.CircleGeometry(.16,32),new T.MeshBasicMaterial({map:screen,toneMapped:false}),boat,false,false);o.position.set(.642,.855,-2.118);
}
const foam=bowSpray();
function sea(t,level){
 bedReach(cam.position);
 wet.uniforms.clock.value=t;wet.uniforms.center.value.copy(cam.position);surface.position.set(Math.round(cam.position.x*8)*.125,level,Math.round(cam.position.z*8)*.125-48);
 foam.visible=hullMotion.value.w>.034;
 updateFlow(t,level);
}
