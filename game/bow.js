// Forward washboard. Tie the working end of the line to the cleat,
// not around the open air above a post. The rejected tail rests on the foredeck.
function moorLine(B){
 const R=localRandom(45104),O=V(.008,.686,-2.558);
 const at=(x,y,z)=>add(O,x,y,z);
 B.box(rubber,at(0,.012,0),.346,.028,.142,0x52564c);
 B.box(fitting,at(0,.035,0),.338,.021,.132,0xa4a094);
 for(let s of signs){
   B.tube(fitting,at(s*.075,.041,0),at(s*.091,.152,0),.039,.025,0x838676,17);
   B.tube(dies,at(s*.096,.146,0),at(s*.251,.18,0),.031,.017,0x868880,18,3,true);
   B.ell(dies,at(s*.25,.179,0),[.019,.016,.017],0x8a948c,14,9);
   for(let f of signs){
      B.tube(dies,at(s*.127,.043,.038*f),at(s*.127,.056,.038*f),.012,.009,0x977c58,6,1,true);
      let l=at(s*.117,.04,.039*f);
      B.ell(rubber,l,[.028,.0021,.021],0x534633,11,6)
   }
 }
 B.tube(fitting,at(-.111,.146,0),at(.111,.146,0),.032,.032,0x828375,18,1.24);
 for(let s of signs){
   B.ell(fitting,at(s*.094,.146,0),[.035,.031,.031],0x777972,14,9);
   B.tube(rubber,at(s*.076,.045,0),at(s*.076,.049,0),.043,.041,0x3e4238,14);
 }
 // Rounding a horn, crossing on top, returning behind the opposite leg.
 const knots=[
 [-.595,.03,.253],[-.356,.052,.118],[-.16,.069,.076],[.082,.072,.059],[.141,.074,.036],[.142,.076,-.031],[.075,.077,-.063],
 [-.084,.077,-.062],[-.147,.082,-.041],[-.153,.085,.029],[-.1,.093,.062],[.059,.105,.066],[.144,.101,.053],[.164,.109,-.028],[.135,.142,-.058],
 [.101,.193,-.034],[.035,.196,.006],[-.077,.198,.038],[-.132,.18,.064],[-.168,.123,.028],[-.154,.118,-.026],[-.103,.149,-.059],
 [-.082,.196,-.048],[-.036,.222,-.022],[.048,.23,.028],[.115,.213,.023],[.143,.192,-.024],[.139,.139,-.078],[.072,.119,-.096],
 [-.098,.13,-.087],[-.125,.183,-.031],[-.078,.229,.012],[.011,.249,.035],[.092,.244,.063],[.168,.173,.101],[.216,.07,.199],[.244,.031,.28],[.15,.03,.338],[.11,.025,.351]];
 laidLine(B,knots.map(k=>at(...k)),.0209,0xa6926b);
 // A loosely flaked continuation. Gravity flattens the bottom turn.
 let coil=[];
 for(let j=0;j<74;j++){
   let u=j/73,a=u*TAU*2.49-.78,rad=.19-.086*u;
   let k=at(.255+sin(a)*rad*1.09,.024+.011*u+.006*cos(3.94*a),.447-cos(a)*rad*.76);
   coil.push(k)
 }
 laidLine(B,coil,.0192,0x967d57);
 // Broad contact occlusion on wood, and a tighter contact line under
 // each turn where the rope is in direct contact with the wet planks.
 const shadowMap=canvasMap(512,512,(g,w,h)=>{
   const dot=(x,z,rx,rz,alpha)=>{
     g.save();g.translate((x+.727)*w/1.454,(z+2.76)*h/1.454);
     g.scale(rx*w/1.454,rz*h/1.454);
     let grad=g.createRadialGradient(0,0,0,0,0,1);
     grad.addColorStop(0,'rgba(11,8,4,'+alpha+')');
     grad.addColorStop(.5,'rgba(12,9,6,'+alpha*.68+')');grad.addColorStop(1,'rgba(12,9,6,0)');
     g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore()
   };
   dot(.02,-2.547,.32,.157,.84);dot(.461,-2.395,.271,.245,.96);
   dot(.251,-2.075,.272,.188,.55);dot(-.597,-1.798,.469,.308,.88);
   for(let p of coil)dot(p.x,p.z,.047,.053,.55);
   for(let n=0;n<33;n++)dot(-.596+n*.014,-2.303-n*.0052,.055,.051,.252);
 });
 let contact=mk(new T.PlaneGeometry(1.454,1.454),new T.MeshBasicMaterial({
     map:shadowMap,transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-.6,
     side:T.DoubleSide
 }),boat,false,false);
 contact.rotation.x=-Math.PI/2;contact.position.set(0,.692,-2.033);
 for(let j=0;j<9;j++){
   let x=(j-4)*.151,len=1.51-.92*abs(x)-.13*abs(x)*abs(x);
   let p=V(x,.664,-2.647+.37*abs(x)+.5*len);
   B.box(wood,p,.149,.054,len,tint(0x57443a,.87+R()*.28),2.42);
   for(let s of signs)for(let f of signs){
     let a=add(p,.049*s,.026,(.5*len-.056)*f);
     B.ell(rubber,a,[.009,.002,.008],0x40322a,6,4);
     B.ell(dies,add(a,0,.001,0),[.0045,.0025,.0045],0x645544,6,4)
   }
 }
 hullStrike.trace(B,1);
 // Longitudinal scuppers and a dark drip line below the gunwale.
 for(let s of signs){
   let prev;
   for(let j=0;j<=12;j++){
     let q=j/15,wp=V(s*(.064+1.46*sin(q*1.51)),.739-.154*q,-2.885+2.94*pow(q,1.615));
     if(prev){
        B.beam(lapis,add(prev,-.077*s,.101,.018),add(wp,-.077*s,.101,.018),.044,.024,0x78847b);
        B.beam(rubber,add(prev,-.089*s,.059,.015),add(wp,-.089*s,.059,.015),.01,.019,0x645f4b);
     }
     if(j%3===0){
       B.tube(fitting,add(wp,0,.111,0),add(wp,0,.157,0),.041,.027,0x92866c,14,1,true);
       B.tube(rubber,add(wp,0,.126,0),add(wp,0,.134,0),.043,.044,0x382c1e,16);
     }
     if(j>0&&j<=10){
       const v=add(wp,0,.38,0),u=add(prev,0,.38,0),axis=v.clone().sub(u).normalize();
       if(j%3===0){
         B.tube(fitting,v.clone().addScaledVector(axis,-.045),v.clone().addScaledVector(axis,.016),.031,.031,0x8e9888,17,1.45,true);
         for(let a of [-.044,-.034,.014])B.tube(dies,v.clone().addScaledVector(axis,a),v.clone().addScaledVector(axis,a+.0036),.032,.032,0x858376,16)
       }
       for(let m=0;m<11;m++){
         const t=R(),p=u.clone().lerp(v,t);
         let k=add(p,0,-.023,R()*.006),size=.0015+.004*R();
         B.ell(dies,k,[size,.0017+size*1.3,size],0xa6a993,7,4)
       }
       const left=V(-axis.z*s,0,axis.x*s);
       for(let m=0;m<6;m++){
         let a=R()*1.5,b=u.clone().lerp(v,R()*.965).addScaledVector(left,.0249*cos(a));
         b.y+=.0249*sin(a);
         B.tube(m%3?dies:rubber,b,b.clone().addScaledVector(axis,.005+.018*R()),.0015,.0008,m%3?0xb6b2a5:0xc99e64,5)
       }
     }
     prev=wp
   }
 }
}
// The metal shoe bears on the planks and curves up around the sounder, with
// two pivot knobs and one overhanging visor, leaving the river display readable.
function surveyCradle(B,hub){
 B.box(lapis,V(-.606,.781,-1.793),.684,.118,.355,0x5d6e62);
 B.box(rubber,V(-.606,.850,-1.793),.648,.031,.332,0x484e43);
 const W=new Bucket();
 for(let s of signs){
    W.beam(lapis,V(.353*s,-.318,-.064),V(.354*s,-.034,-.065),.052,.117,0x897e6e);
    W.tube(dies,V(.346*s,-.025,-.061),V(.42*s,-.025,-.061),.06,.044,0x676960,16,1,true);
    for(let j=0;j<6;j++)W.ell(dies,V(.398*s,-.025+.041*sin(TAU*j/6),-.061+.041*cos(TAU*j/6)),[.009,.008,.008],0x8a876a,7,5);
    W.beam(rubber,V(s*.324,.209,.113),V(s*.324,.226,.185),.027,.036,0x3b3b31)
 }
 W.box(rubber,V(0,.219,.137),.663,.024,.154,0x1b2421);
 W.box(lapis,V(0,.236,.126),.696,.012,.177,0x758076);
 W.box(dies,V(0,.231,.214),.689,.01,.011,0x828476);
 W.build(hub,false)
}
