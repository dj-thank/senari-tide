function mooringGear(B,lamp){
 const a0=add(lamp,0,.295,0),R=localRandom(674293);
 const at=(x,y,z)=>add(lamp,x,y,z);
 const turned=(h,h1,r1,r2,c,m=brass)=>B.tube(m,at(0,h,0),at(0,h1,0),r1,r2,c,48,1.32,true);
 // Seamed copper, drainage holes, and cast feet. A second narrow ring shades
 // the bottom of each segment of glass from the reflection of the canopy.
 turned(-.451,-.076,.139,.146,0x625444,fitting);
 turned(-.094,-.081,.185,.179,0x312517,rubber);
 turned(-.081,-.029,.172,.174,0x836748);
 // Ear lugs are through-bolted to the deck. The drain slot leaves a dark
 // reveal even when the deck light catches the top rim.
 for(let s of signs){
   let p=at(s*.173,-.075,0);
   B.box(fitting,p,.104,.022,.115,0x836745);
   B.tube(dies,add(p,s*.022,.006,0),add(p,s*.022,.025,0),.016,.012,0x8e846e,6,1.12,true);
   B.ell(rubber,add(p,s*.028,.01,0),[.022,.003,.024],0x412918,9,4)
 }
 turned(-.043,.061,.168,.167,0xb18a57);
 turned(.058,.074,.178,.18,0x836341);
 turned(.074,.083,.163,.15,0x453626,fitting);
 for(let [y,v,r1,r2] of [[.083,.097,.126,.14],[.097,.109,.14,.124],[.11,.121,.129,.142],[.121,.137,.142,.127],
  [.137,.152,.127,.146],[.152,.183,.146,.148],[.183,.198,.148,.127],[.198,.218,.128,.142],[.218,.231,.142,.123],[.231,.245,.121,.137]]){
    B.tube(lampCrystal,at(0,y,0),at(0,v,0),r1,r2,0x819788,57)
 }
 turned(.244,.278,.168,.174,0x936843);
 turned(.278,.314,.172,.121,0x8f6846);
 turned(.314,.325,.121,.091,0x977245);
 turned(.323,.362,.081,.077,0x69462a);
 for(let n=0;n<16;n++){
   let a=n*TAU/16,p=at(cos(a)*.079,.342,sin(a)*.079);
   B.ell(rubber,p,[.009,.009,.01],0x211c17,7,5)
 }
 turned(.357,.376,.096,.079,0xae8d5a);
 turned(.376,.383,.073,.071,0x7e6b51);
 for(let [y,a,w] of [[-.044,.172,.0071],[.047,.171,.009],[.071,.177,.005],[.247,.17,.007],[.277,.173,.008],[.316,.094,.005],[.364,.087,.006]]){
    turnedRing(B,y===.316?fitting:brass,at(0,y,0),a,w,y===.316?0x3d3628:0xca955c,Y,42,7)
 }
 for(let j=0;j<21;j++){
  let h=.258-.22*R(),a=TAU*R();
  B.ell(fitting,at(.169*cos(a),h,.169*sin(a)),[.003,.004,.002],0x6d6753,6,5)
 }
 for(let k=0;k<9;k++){
    let angle=TAU*k/9+.029;
    let x=.15*cos(angle),z=.15*sin(angle);
    let p=at(x,.065,z),v=at(x,.258,z);
    if(k%3!==1)B.tube(fitting,p,v,.0076,.0072,0x5b503d,9);
    B.tube(brass,add(p,0,.221,0),add(p,0,.228,0),.011,.01,0xc4a369,7,.65,true);
    B.tube(rubber,add(p,-.005,.229,0),add(p,.005,.229,0),.0019,.002,0x1b170e,4)
 }
 for(let s of signs){
    const x=.103*s;
    B.box(brass,at(x,.33,.002),.018,.053,.054,0x946435);
    B.tube(dies,at(x-s*.037,.348,0),at(x+s*.025,.348,0),.014,.013,0x918569,9,.87,true)
 }
 const handle=[];
 for(let j=0;j<=22;j++){
    let ang=Math.PI*j/22;
    handle.push(at(cos(ang)*.117,.347+.023*sin(ang),-.136*sin(ang)))
 }
 B.branch(brass,handle,.0078,.0077,0x9c7c53,9,1.7);
 // Raised shoulders and two service clips, partly oxidised underneath.
 let link=at(-.047,.248,.176);
 B.box(fitting,link,.054,.059,.012,0x775235);
 B.box(brass,add(link,.0,.002,.008),.033,.047,.013,0xcdad73);
 for(let k=0;k<4;k++){
    let p=add(link,.009*(k%2===1?-1:1),k<2?.017:-.014,.014);
    B.ell(dies,p,[.003,.003,.003],0x957456,5,4)
 }
 for(let i=0;i<44;i++){
    const a=R()*Math.PI;
    let p=at(.162*cos(a),.282+.009*R(),.162*sin(a));
    B.ell(dies,p,[.003,.002+R()*.003,.003],0x8c9177,5,3)
 }
}
function consoleDetails(B,v,origin){
 const pin=(p,ray,c)=>B.tube(dies,p,add(p,0,0,.014),ray,ray*.91,c,8,1.31,true);
 for(let s of signs){
   for(let n=0;n<8;n++){
     const a=.21+TAU*(n+.113)/8;
     let p=add(origin,.197*cos(a),.197*sin(a),.003);
     if(s<0)pin(p,.0068,0x6f6055);
     else B.tube(rubber,add(p,-.003,.001,.014),add(p,.004,-.001,.014),.0014,.0016,0x363326,4)
   }
   let t=V(s*.211,.231,-.107);
   const pipe=[add(t,0,0,-.114),add(t,.033*s,.036,-.114),add(t,.048*s,.031,-.096),add(t,.048*s,.031,.172),add(t,.029*s,.034,.184),add(t,0,0,.176)];
   B.branch(fitting,pipe,.009,.008,0x777964,8);
 }
 // The front panel is enamelled sheet with a spindle collar and engraved
 // detents around the gain knobs. Tick marks rotate with the case.
 for(let j=0;j<4;j++){
    let p=V(.238,.121-.087*j,.15);
    turnedRing(B,fitting,add(p,0,0,.007),.034,.004,0xb9a875,Z,24,5);
    for(let a=0;a<17;a++){
       let phi=-2.21+a*.278,rad=V(sin(phi),cos(phi),0);
       let q=add(p,0,0,-.015).addScaledVector(rad,.036);
       B.beam(opaque,q,q.clone().addScaledVector(rad,a%4===0?.012:.005),.0021,.0021,0xe3d1a3)
    }
    for(let k=0;k<18;k++){
       let n=TAU*k/18;
       let q=add(p,.0318*cos(n),.0318*sin(n),.009);
       B.tube(dies,q,add(q,0,0,.016),.0022,.0022,0x645e48,4)
    }
 }
 let labels=canvasMap(224,512,(c,w,h)=>{
   c.font='bold 38px Consolas';c.textAlign='center';c.fillStyle='#d9cda9';
   c.strokeStyle='#ddd6af';c.lineWidth=2;
   for(let [i,word] of ['GAIN','SEA','TUNE','BRILL'].entries()){
      c.fillText(word,91,75+128*i,161);
      c.beginPath();c.moveTo(191,63+i*128);c.lineTo(219,63+i*128);c.stroke()
   }
 });
 let notes=mk(new T.PlaneGeometry(.039,.331),new T.MeshPhongMaterial({map:labels,transparent:true,shininess:4,alphaTest:.081}),v,false,true);
 notes.position.set(.184,-.009,.133);
}
