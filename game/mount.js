// Survey Launch No.17. Fictional deck-mounted arcade prop. All visible parts
// are modelled in the same moving scene as the craft (including the bore,
// the tilting hood, the changing belt and the heel of the mount).
const carriage=(()=>{
 const frame=group(null),socket=group(frame),box=group(socket),breech=group(box),shoe=group(frame),link=group(box);
 const oil=salting(metal(0xb8c4c3,53,{specular:0x596b75,bumpMap:waveSlope,bumpScale:.00026}),'waxedTool',.286);
 const grey=salting(metal(0xf3f1dd,71,{specular:0x919d99}),'honedTool',.471);
 const paint=salting(metal(0xc6cbc2,37,{specular:0x586558,bumpMap:shellTex,bumpScale:.00092}),'coverOil',.259);
 const cast=0x414944,black=0x212627,edge=0x757e7a,olive=0x666546,gasket=0x131a19;
 const pick=localRandom(56196);
 const G=new Bucket(),shoeB=new Bucket(),feedB=new Bucket(),slide=new Bucket();
 const amber=salting(metal(0xeac792,64,{specular:0xb79363}),'beltBrass',.482);
 const pin=(B,m,p,q,r,c,n=14)=>B.tube(m,p,q,r,r,c,n,5,true);
 // Bevel the sheet edges and roll the corners of the housings.
 function rolled(B,m,x,y,z,w,h,len,r,col){
   const ring=[];
   for(let n=0;n<4;n++){
     const a=n*Math.PI*.5,X=x+Math.sign(cos(a+.55))*(w*.5-r),Y=y+Math.sign(sin(a+.55))*(h*.5-r);
     for(let k=0;k<=4;k++){let u=a+k*Math.PI/8;ring.push(V(X+cos(u)*r,Y+sin(u)*r,z-.5*len))}
   }
   const p=V(x,y,z-.5*len),f=V(x,y,z+.5*len);
   for(let j=0;j<ring.length;j++){
     let a=ring[j],b=ring[(j+1)%ring.length],c=add(b,0,0,len),e=add(a,0,0,len);
     let top=(a.y-y)/h;
     B.quad(m,a,b,c,e,tint(col,.895+.21*top+.054*pick()),.13,len*6,pick(),.4);
     B.quad(m,a,p,p,b,tint(col,.57),.6,.8);
     B.quad(m,c,f,f,e,tint(col,.71),.23,.17)
   }
 }
 const nozzle=(z,z1,r,r1,c,m=oil)=>G.tube(m,V(0,0,z),V(0,0,z1),r,r1,c,38,4,true);
 // A fork on the console. Its swivel is independent of the sliding jacket.
 pin(shoeB,paint,V(0,-.37,.019),V(0,-.087,.019),.062,0x484936,19);
 for(let s of signs){
   shoeB.beam(paint,V(.024*s,-.185,0),V(.107*s,-.067,.001),.044,.094,olive,Y,2.7);
   rolled(shoeB,paint,.105*s,-.049,.008,.031,.133,.088,.013,0x585c49);
   pin(shoeB,grey,V(.081*s,-.023,.011),V(.133*s,-.023,.011),.033,cast,19);
   pin(shoeB,oil,V(.131*s,-.023,.011),V(.136*s,-.023,.011),.019,0x706a57,6);
 }
 shoeB.build(shoe,false);
 rolled(G,oil,0,-.003,.019,.175,.14,.454,.015,black);
 rolled(G,paint,0,.015,-.031,.176,.117,.352,.018,0x414944);
 rolled(G,rubber,0,.055,.029,.19,.029,.341,.007,gasket);
 rolled(G,paint,0,.079,.022,.196,.051,.36,.013,olive);
 rolled(G,oil,0,.108,-.009,.109,.012,.248,.005,0x3a4341);
 rolled(G,paint,0,.114,-.013,.067,.013,.225,.005,0x565c49);
 rolled(G,paint,0,.059,.211,.18,.066,.078,.009,0x414536);
 // Buffed edges, cap screws, pivoting clasps and the front sight hood.
 for(const s of signs){
   pin(G,grey,V(.097*s,.076,-.142),V(.097*s,.076,.19),.0024,edge,8);
   G.beam(oil,V(s*.096,.041,-.161),V(s*.096,.041,.205),.009,.012,black);
   pin(G,oil,V(.04*s,.119,-.115),V(.04*s,.119,.084),.003,0x616a5e,8);
   for(let k=0;k<3;k++){
     let q=V(s*.077,.104,-.134+.151*k);
     pin(G,rubber,add(q,0,-.003,0),add(q,0,.00118,0),.0115,0x1a1d18,18);
     pin(G,oil,add(q,0,-.009,0),add(q,0,.003,0),.009,0x363b37,13);
     pin(G,grey,add(q,0,.002,0),add(q,0,.005,0),.0057,0x8a8372,6);
     G.box(rubber,add(q,0,.005,0),.007,.0013,.002,gasket);
     let l=V(s*.089,.017,-.157+.099*k);
     pin(G,oil,l,add(l,.009*s,0,0),.009,0x242924,12);
     pin(G,grey,add(l,.009*s,0,0),add(l,.01*s,0,0),.0052,edge,7)
   }
   for(let j=0;j<11;j++){
     let l=V(s*.073,.104,-.107+j*.009);
     G.box(rubber,l,.029,.0023,.0047,0x161a17);
     G.beam(oil,add(l,-.013,.0018,-.0018),add(l,.013,.0018,-.0018),.0013,.0014,0x585342);
     G.beam(oil,add(l,-.012,.0014,.0016),add(l,.012,.0014,.0016),.0008,.0012,0x282825)
   }
   // Wear follows edges and the direction of travel.
   for(let k=0;k<126;k++){
      let x=(k%3===0?.034:k%3===1?.088:.052)*s,depth= -.141+.331*pick();
      let where=V(x+.003*pick(),k%3===0?.118:k%3===1?.104:.107,depth);
      if(k%3===0&&depth>.093)continue;
      G.box(k%4===1?paint:grey,where,.00038+.0021*pick(),.00078,.001+pick()*.013,k%4===1?0x423c2a:0xb3b09a)
   }
 }
 // Hinged rear leaf and open notch.
 rolled(G,oil,0,.123,-.108,.083,.028,.073,.007,0x262e29);
 pin(G,grey,V(-.052,.14,-.105),V(.052,.14,-.105),.009,0x676856,17);
 for(let s of signs){
   G.beam(oil,V(s*.033,.134,-.106),V(s*.035,.17,-.099),.012,.016,0x242927);
   G.beam(oil,V(s*.035,.17,-.099),V(s*.016,.165,-.095),.013,.011,0x313732);
   pin(G,dies,V(s*.023,.165,-.091),V(s*.023,.165,-.088),.0029,0xd4cf9d,8)
 }
 rolled(G,oil,0,.086,-.182,.104,.032,.054,.009,0x2c3333);
 // Long heat shroud and alternating pierced lips. Ends of the open slots
 // stay dark, with a fine sunward ridge along the outside of the housing.
 nozzle(-.196,-.746,.038,.031,0x242927);
 nozzle(-.193,-.274,.073,.058,cast);
 nozzle(-.209,-.234,.072,.074,0x343c36,paint);
 nozzle(-.243,-.273,.064,.064,edge,grey);
 for(let j=0;j<7;j++){
   let z=-.273-j*.047;
   nozzle(z,z-.012,.052,.052,0x3b423e);
   for(let k=0;k<10;k++){
     let a=k*TAU/10+.32,pt=(a,z,r)=>V(cos(a)*r,sin(a)*r,z);
     for(let m=0;m<3;m++){
        const l=a-.152+m*.102;
        G.quad(oil,pt(l,z,.051),pt(l+.103,z,.051),pt(l+.103,z-.05,.051),pt(l,z-.05,.051),0x393e3a,.046,.302)
     }
     for(let s of signs){
       let l=a+s*.152;
       G.quad(oil,pt(l,z,.043),pt(l,z,.051),pt(l,z-.048,.051),pt(l,z-.048,.043),s<0?0x777964:0x141817,.11,.343)
     }
   }
 }
 nozzle(-.601,-.645,.054,.053,0x323b34);
 nozzle(-.644,-.663,.047,.046,0x85806b,grey);
 for(let k=0;k<6;k++)nozzle(-.666-k*.01,-.671-k*.01,.035,.035,cast);
 nozzle(-.72,-.759,.042,.048,0x444b4b);
 nozzle(-.759,-.796,.048,.048,0x262e30);
 turnedRing(G,grey,V(0,0,-.794),.046,.002,edge,Z,36,7);
 rolled(G,oil,0,.055,-.62,.034,.034,.052,.006,black);
 for(let s of signs)G.beam(oil,V(s*.014,.057,-.62),V(s*.026,.093,-.62),.009,.02,0x2d3533);
 G.box(oil,V(0,.077,-.62),.005,.029,.012,black);
 G.box(dies,V(0,.094,-.613),.005,.005,.003,0xeca859);
 // The drive shoe tracks the kick. The conveyor advances one pitch per shot.
 rolled(slide,grey,.043,.115,.105,.062,.018,.082,.005,0x6c6e62);
 for(let n=0;n<6;n++)slide.box(oil,V(.043,.125,.084+.009*n),.043,.003,.004,0x383f34);
 pin(slide,grey,V(.07,.099,.114),V(.142,.097,.114),.011,0x555249);
 rolled(slide,oil,.149,.098,.114,.032,.032,.054,.008,0x242420);
 slide.build(breech,false);
 rolled(G,oil,-.109,.031,-.086,.081,.057,.189,.01,0x313a36);
 rolled(G,grey,-.118,.063,-.085,.064,.012,.166,.004,0x555950);
 rolled(G,paint,-.211,-.168,-.084,.151,.174,.213,.017,0x555841);
 G.box(oil,V(-.21,-.079,-.084),.154,.012,.217,0x2e3831);
 G.box(grey,V(-.209,-.073,-.084),.143,.004,.191,0x444938);
 pin(G,grey,V(-.15,.043,-.169),V(-.15,.043,-.005),.008,0x343c35,13);
 for(let u of [-.172,.004]){
    G.beam(paint,V(-.133,.036,u),V(-.202,.011,u),.021,.012,0x636043);
    pin(G,oil,V(-.146,.046,u-.003),V(-.146,.046,u+.005),.011,cast,13)
 }
 for(let i=0;i<5;i++)G.box(rubber,V(-.118,.072,-.128+.022*i),.031,.003,.008,0x192021);
 G.build(box,false);
 for(let j=0;j<10;j++){
   let v=group(link),E=feedB;
   v.userData.j=j;
   const lo=V(0,0,.081),hi=V(0,0,-.021);
   E.tube(amber,lo,hi,.0125,.0105,tint(0xdfb365,.778+.21*pick()),21,4,true);
   E.tube(amber,hi,V(0,0,-.031),.0108,.0071,0xc08b42,15,4,true);
   E.tube(amber,V(0,0,-.031),V(0,0,-.056),.0071,.001,0xb47c4c,13,4,true);
   E.tube(amber,lo,add(lo,0,0,.004),.0131,.0131,0xe8ca84,15,4,true);
   E.tube(grey,V(0,0,.013),V(0,0,.015),.0147,.0147,0x655f4f,14);
   E.tube(oil,V(0,0,.013),V(0,0,.037),.0146,.0146,0x282e29,14);
   E.box(oil,V(.011,.002,.025),.026,.009,.013,0x343934);
   E.tube(oil,V(0,0,.035),V(0,0,.039),.015,.015,0x45463b,14);
   E.tube(oil,V(0,0,-.009),V(0,0,-.002),.0127,.0127,0x383c32,14);
   E.build(v,false)
 }
 // Stamped cover. A worn witness stripe follows the receiver, not the viewport.
 const warning=canvasMap(332,414,(g,w,h)=>{
   const scratch=localRandom(1747141);
   g.fillStyle='#c5c2a3';g.font='900 164px Consolas';g.textAlign='center';
   g.fillText('17',166,237);
   g.lineWidth=5;g.strokeStyle='#babc9e';g.strokeRect(12,12,308,389);
   g.fillStyle='#c4bb90';g.fillRect(47,266,238,5);
   g.font='bold 42px Consolas';g.fillText('S R   /   04',166,74);
   g.fillStyle='#d1ceb4';g.font='bold 49px "Yu Gothic",sans-serif';g.fillText('測 量 局',166,345);
   for(let j=0;j<1226;j++)g.clearRect(w*scratch(),h*scratch(),1+5*scratch(),2+scratch()*9);
   g.globalCompositeOperation='destination-out';g.strokeStyle='#000a';g.lineWidth=3;
   for(let j=0;j<27;j++){
     let x=w*scratch(),y=h*scratch();
     g.beginPath();g.moveTo(x,y);g.lineTo(x+20*scratch()-5,y+25+97*scratch());g.stroke()
   }
 });
 const label=mk(new T.PlaneGeometry(.054,.078),new T.MeshPhongMaterial({map:warning,transparent:true,shininess:9,depthWrite:false,alphaTest:.14}),box,false,false);
 label.rotation.x=-Math.PI*.5;label.position.set(0,.12094,-.012);
 const cases=Array.from({length:7},()=>{
    let shell=group(frame),C=new Bucket();
    C.tube(amber,V(0,0,-.037),V(0,0,.031),.009,.0115,0xb18448,12,4,true);
    C.tube(amber,V(0,0,.031),V(0,0,.035),.0123,.0123,0xdbac65,12,4,true);
    C.tube(oil,V(0,0,-.037),V(0,0,-.038),.0062,.0062,0x161e16,10,4,true);
    C.tube(dies,V(0,0,.035),V(0,0,.0355),.004,.004,0x9f8b65,10,3,true);
    C.build(shell,false);
    shell.visible=false;return {shell,start:-4,origin:V(),speed:V(),spin:V()}
 });
 const flash=group(box);flash.position.set(0,0,-.811);
 const flareMap=canvasMap(192,192,(c,w,h)=>{
    let g=c.createRadialGradient(96,96,0,96,96,96);
    for(let [d,v] of [[0,'#fffef4'],[.12,'#fff3c4f1'],[.23,'#ffc862ca'],[.48,'#fb7c202a'],[.67,'#ca46150f'],[1,'#74280400']])g.addColorStop(d,v);
    c.fillStyle=g;c.fillRect(0,0,w,h)
 });
 let head=new T.Sprite(new T.SpriteMaterial({map:flareMap,depthWrite:false,blending:T.AdditiveBlending,opacity:.9}));
 flash.add(head);head.position.z=-.060;
 const pulseMap=canvasMap(256,256,(g,w,h)=>{
    const pixels=g.createImageData(w,h),L=pixels.data;
    const seed=localRandom(1923173),roll=Array.from({length:512},()=>seed());
    function noise(x,y){
      let u=Math.floor(x),v=Math.floor(y),a=smooth(x-u),b=smooth(y-v);
      const f=(i,j)=>roll[(i*319+j*111)&511];
      return lerp(lerp(f(u,v),f(u+1,v),a),lerp(f(u,v+1),f(u+1,v+1),a),b)
    }
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
       const x=i/w,y=1.-j/h,n=noise(8*x,5*y)*.6+.27*noise(21*x,15*y)+.13*noise(58*x,25*y);
       const spread=(.18+.296*Math.pow(y,.35))*(1.-y*.619),v=(x-.5+(.5-n)*.366*y)/spread;
       const heat=.82*(1.-smooth(.84*v*v))*(1.-smooth((y-.144)/.83))*(.42+.65*n);
       let k=4*(j*w+i);
       L[k]=255;L[k+1]=Math.floor(91+163*smooth(heat*1.94));L[k+2]=Math.floor(23+222*smooth(heat*1.26));
       L[k+3]=Math.round(255*sat(heat*(1.-y*.31)*(.88+2.86*(n-.444)))*smooth(y/.093));
    }
    g.putImageData(pixels,0,0)
 });
 const fan=Array.from({length:9},(_,i)=>{
    const g=new T.PlaneGeometry(1,1);
    const m=new T.MeshBasicMaterial({color:i%3?0xffecd8:0xffcc91,map:pulseMap,transparent:true,side:T.DoubleSide,forceSinglePass:true,blending:T.AdditiveBlending,depthWrite:false});
    const f=mk(g,m,flash,false,false);f.renderOrder=7;return f
 });
 // A handful of cool plumes advect away in the airstream. They use
 // different noise samples, with soft edges and a smooth fade in/out.
 const vapor=canvasMap(128,128,(g,w,h)=>{
    for(let i=0;i<171;i++){
       let a=pick()*TAU,r=41*Math.pow(pick(),.663),x=64+r*cos(a),y=64+r*sin(a),s=5+18*pick();
       let grad=g.createRadialGradient(x,y,0,x,y,s);
       grad.addColorStop(0,'rgba(209,219,216,'+(.041+pick()*.084)+')');
       grad.addColorStop(1,'rgba(184,197,202,0)');
       g.fillStyle=grad;g.fillRect(x-s,y-s,2*s,2*s)
    }
 });
 const mist=Array.from({length:13},()=>{
   const f=new T.Sprite(new T.SpriteMaterial({map:vapor,color:0xbed0d4,opacity:0,depthWrite:false}));
   frame.add(f);f.visible=false;return {f,start:-10,at:V(),dir:V(),size:0}
 });
 const anchor=V(),scope=V(),invert=new T.Matrix4();
 let id=-1,born=-40,last=-10,amp=0,wink=0,yaw=.0,elevation=.0,hold=0,kick=0,rock=0,dip=0,spring=0;
 boat.add(frame);frame.matrixAutoUpdate=false;
 const recoilSample=(age)=>Math.exp(-age*26.4)*(1.-Math.exp(-age*177.))*1.59;
 function update(time,fresh=false){
   const sailing=state==='go',dt=min(.075,max(.0,time-last)),a=1-Math.exp(-dt*16.41);
   if(last<0||time<last){yaw=elevation=0;hold=0}
   last=time;
   frame.parent.updateWorldMatrix(true,false);invert.copy(frame.parent.matrixWorld).invert();
   frame.matrix.multiplyMatrices(invert,cam.matrixWorld);frame.matrixWorldNeedsUpdate=true;
   let u=sailing?2*aim.x-1:0,v=sailing?1-2*aim.y:0;
   const aspectFit=min(1,cam.aspect/1.46),skirt=Math.tan(cam.fov*Math.PI/360)/.595;
   const h=aspectFit<.65?.84:1;
   yaw+=a*(-.508*Math.tanh(1.59*u)+.103-yaw);elevation+=a*(.246*Math.tanh(1.52*v)+.036-elevation);
   const age=max(0,time-born+.0042);
   if(!fresh)hold=hold*Math.exp(-dt*10);
   kick=sailing?amp*recoilSample(age):0;
   // Forearm and receiver return at different speeds. The sight is
   // independent, so a precise burst is still possible during recoil.
   const short=sailing?amp*sin(89*age)*Math.exp(-age*24):0;
   const grip=bugs.find(b=>b.live&&b.clutch&&b.remaining>0&&b.s>0);
   const drawBack=sailing&&railRun?pursuit.pressure:0;
   dip+=((sailing&&grip?smooth((1.235-grip.remaining)/.186):0)-dip)*(1.-Math.exp(-dt*17.));
   if(!fresh)spring*=Math.exp(-dt*12.);
   let dither=.0039*sin(91*time)*hold+.0033*sin(3.6*time+.8)+.0049*cos(time*3.14)-.0025*sin(7.7*time);
   rock=sailing?(.018*kick+.0057*hold+.007*short)*wink:0;
   const strike=sailing?smooth((time-elapsedHit)/.098)*(1.-smooth((time-elapsedHit-.104)/.287)):0;
   // After the last hostile is down the crew stows the weapon. Lower
   // the muzzle before the camera follows the passengers or station staff.
   const secure=sailing&&finishAt?smooth((time-finishAt-.342)/1.521):0;
   const down=sailing?.336+.064*dip+.066*strike+.544*secure:.462;
   const water=sailing?hullHistory.bank:0;
   const lift=sailing?.052*smooth((time-.13)/.65)-.052:-.042;
   const cropX=aspectFit<.57?-.073:0;
   socket.position.set((.378*aspectFit+cropX+.0032*sin(time*2.73)+(.021*yaw-.012*hold+.076*dip-.004*spring+.026*water))*h,(-down*skirt+dither+lift-.008*hold+.004*water+.006*spring-.166*drawBack)*h,-.507+.163*drawBack);
   socket.rotation.order='YXZ';
   socket.rotation.set(elevation+.104*kick+.021*hold+.018*short-.079*dip+.092*water-.074*strike-.621*secure,yaw+rock,.016+water*.73+.083*strike+.017*hold*wink+.008*sin(1.72*time));
   socket.scale.setScalar(h);shoe.position.copy(socket.position);shoe.rotation.set(-.052,0,water+.007*sin(time*2.3));
   shoe.scale.setScalar(h);
   box.position.z=.067*kick+.009*hold+.011*spring;
   breech.position.z= .104*smooth((age-.003)/.018)*(1.-smooth((age-.029)/.046))-.006*smooth((age-.064)/.008)*(1.-smooth((age-.075)/.012));
   let shift=smooth((age-.012)/.049);
   for(const q of link.children){
      let j=(q.userData.j+1.-shift)%10;
      let u=j/10,ang=1.318*pow(u,1.45);
      q.position.set(-.103-.124*sin(ang*1.26)-.028*u,.048-.142*u*u+.004*sin(12*u+6*time)*hold,-.097+.012*u*u+.0017*hold*sin(16*u+24*time));
      q.rotation.set(.027*u,.018*u,ang);
      q.visible=j>.21&&j<9.74;
   }
   frame.updateMatrixWorld(true);
   anchor.set(0,0,-.811).applyMatrix4(box.matrixWorld);
   // Brief illumination stays on the barrel and deck, never on a screen overlay.
   const brightness=sailing&&age<=.049?(comfort.gentler?.163:1)*amp*pow(1.-smooth((age-.002)/.042),1.63):0;
   flash.visible=brightness>.02;
   if(flash.visible){
      head.material.opacity=min(.935,brightness*.883);
      const rad=.283+.121*amp;head.scale.set(rad,rad,1);
      for(let j=0;j<fan.length;j++){
         const f=fan[j],u=sin(id*31.942+j*199.45)*.5+.5,phi=j*TAU/8+id*.77;
         const thrust=V(cos(phi)*(.15+.61*u),sin(phi)*(.15+.61*u),-.921).normalize();
         let len=( .094+.246*pow(u,1.38))*amp*sat(brightness/.32);
         f.quaternion.setFromUnitVectors(Y,thrust);
         f.rotateY(-phi-.082*id);
         f.position.copy(thrust).multiplyScalar(.5*len);f.position.z-=.014;
         f.scale.set(.052+u*.082,len,1.);
         f.material.opacity=min(.91,brightness*(.51+.41*u));
      }
   }
   if(deckFlash){
     deckFlash.position.copy(anchor).addScaledVector(scope.set(0,.083,.145).applyQuaternion(cam.quaternion),1);
     deckFlash.intensity=1.231*brightness;
     deckFlash.distance=3.4
   }
   for(const e of cases){
      let age=time-e.start;
      e.shell.visible=age>=0&&age<.36;
      if(e.shell.visible){
         e.shell.position.copy(e.origin).addScaledVector(e.speed,age);
         e.shell.position.y-=4.905*age*age;
         e.shell.rotation.set(e.spin.x*age,e.spin.y*age,.42+age*e.spin.z)
      }
   }
   for(const e of mist){
      let age=time-e.start;
      e.f.visible=age>=0&&age<.58;
      if(e.f.visible){
         const a=age/.58;
         e.f.position.copy(e.at).addScaledVector(e.dir,age*(1.-.42*a));e.f.position.y+=.175*age*age;
         e.f.material.rotation=e.size*81+age*2.6;e.f.material.opacity=.297*smooth(age/.047)*pow(1.-a,1.37);
         e.f.scale.setScalar((.086+.637*Math.sqrt(a))*e.size)
      }
   }
 }
 function shoot(time,n){
    let fresh=time-born>.198;born=time;id=n;
    const rand=localRandom(197+8891*id);
    amp=(fresh?1.077:.79)*(.69+.584*rand());wink=rand()>.5?.707:-1;
    if(!fresh&&rand()<.29)amp*=.699;
    spring=min(1.526,spring+(fresh?.97:.612));hold=min(1,hold+.319);update(time,true);
    const e=cases[id%cases.length];e.start=time+.016;
    scope.set(.096,.051,.016).applyMatrix4(box.matrixWorld);e.origin.copy(scope).applyMatrix4(cam.matrixWorldInverse);
    e.speed.set(.663+rand()*.839,1.234+.875*rand(),-.343+.477*rand());e.spin.set(17+rand()*31,10+rand()*15,27*rand());
    const haze=mist[id%mist.length];haze.start=time+.015;haze.size=fresh?1.046:.73;
    haze.at.copy(anchor).applyMatrix4(cam.matrixWorldInverse);
    haze.dir.set(-.361+.39*rand(),.326+rand()*.26,-.76+rand()*.81);
    return anchor.clone()
 }
 function reset(){last=-4;born=-10;id=-1;amp=kick=hold=rock=dip=spring=0;for(const e of cases)e.start=-20;for(const e of mist)e.start=-20;flash.visible=false}
 return {update,shoot,reset,frame,box,anchor,flash,cases,mist,get back(){return kick},get tilt(){return rock}}
})();
