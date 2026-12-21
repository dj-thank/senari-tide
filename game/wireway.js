// Supporting wire and contact strip meet the same bracket anchor used by the
// insulator mesh. Independently placed wires used to be detached at bends.
function catenaryJoint(d,k){
 const zig=(Math.round(d/span)%2===0?1:-1)*.123;
 const lean=.108*sin(d*.143)+.061*cos(d*.87);
 const rise=d===192||d===208?-.21:0;
 if(k===0)return here(d,zig,4.449+.042*cos(.086*d)+rise);
 if(k===1)return here(d,zig,5.897+.046*cos(.086*d)+rise);
 if(k===2)return add(here(d,-2.869+lean,6.335+rise),0,0,-.201);
 return add(here(d,-4.147+lean,5.86+rise),0,0,-.117)
}
function carryWire(B,d,foot,peak){
 const q=catenaryJoint(d,0),m=catenaryJoint(d,1),feeder=catenaryJoint(d,2),return0=catenaryJoint(d,3);
 const pole=y=>step(foot,peak,(y-foot.y)/(peak.y-foot.y));
 const rand=localRandom(617319+d*47325),vary=(a,b)=>lerp(a,b,rand());
 const joint=(a,b,r=.02,g=0x624b32)=>B.tube(flaked,a,b,r,r,g,6,.71,true);
 const band=(p,w=.27,thickness=.073)=>{
   let r=lerp(.233,.151,(p.y-foot.y)/(peak.y-foot.y))+.014;
   const c=0xa07358;
   B.tube(beamRust,add(p,0,-thickness*.5,0),add(p,0,thickness*.5,0),r,r,c,12,.894);
   const q=add(p,.152,0,.08);
   B.box(beamRust,q,w*.584,thickness*1.108,.098,c);
   joint(add(q,.033,0,-.114),add(q,.033,0,.101),.022,0xd29e65)
 };
 B.tube(slate,foot,peak,.233,.151,0xddd8c8,12,.627,true);
 B.tube(footing,add(foot,0,-.447,0),pole(.164),.401,.353,0xa29a8b,11,.831,true);
 for(let k=0;k<4;k++){
   let n=rad(TAU*(k+.36)/4,.291);
   let pt=pole(.158).add(n);
   joint(pt,add(pt,0,.086,0),.037,0x80593a)
 }
 B.tube(moss,pole(.158),pole(vary(.342,.489)),.248,.232,0x696b45,12,1.36);
 B.tube(beamRust,add(peak,0,-.101,0),peak,.161,.161,0x9e715b,12,1.218,true);
 const armBase=pole(m.y-.478),armEnd=add(m,.237,-.478,0),brace=pole(armBase.y-.906);
 // Flanged cantilever, triangular truss, anti-sway tubes and ears.
 for(let a of [armBase,brace,pole(4.44),pole(feeder.y-.357),pole(1.796)])band(a);
 let steel=0xc7a78a;
 B.beam(beamRust,armBase,armEnd,.113,.112,steel,Y,1.11);
 B.beam(beamRust,add(armBase,0,.05,0),add(armEnd,0,.05,0),.168,.029,0xebcca7,Y,1.649);
 B.beam(beamRust,brace,step(armBase,armEnd,.663),.079,.094,0xc79568,Y,1.31);
 if(mastOffset(d)>6){
    const eye=pole(peak.y-.185);
    let prev=armBase;
    for(let j=1;j<=8;j++){
       const p=step(armBase,armEnd,.118*j);
       if(j%2)p.y+=.587-.034*j;
       B.beam(beamRust,prev,p,.061,.066,0xb88855);
       if(j%2)B.beam(beamRust,p,step(armBase,armEnd,.118*j),.042,.038,0xd3a175);
       prev=p
    }
    B.tube(flaked,eye,step(armBase,armEnd,.832),.026,.026,wire,6);
    B.beam(beamRust,pole(3.78),step(armBase,armEnd,.454),.098,.089,0x9c7351)
 }
 B.beam(beamRust,pole(feeder.y-.357),add(feeder,.257,-.357,0),.119,.084,0xc89471,Y,1.41);
 B.beam(beamRust,step(armBase,armEnd,.236),add(feeder,0,-.357,0),.061,.059,0xac825b);
 B.tube(flaked,pole(peak.y-.317),add(armEnd,-.759,0,0),.019,.015,wire,5);
 function porcelain(head,drop,n,tint0){
   const col=tint(0xe1e4d6,tint0),bolt=add(head,0,-drop,0);
   joint(bolt,head,.032,0x454439);
   let neck=add(head,0,-.076,0);B.tube(opaque,add(bolt,0,.059,0),neck,.041,.045,col,8,.97,true);
   for(let j=0;j<n;j++){
     let p=step(bolt,head,.204+j*(.525/(n-1)));
     B.tube(opaque,p,add(p,0,.024,0),.093,.068,col,9,.82);
     B.tube(opaque,add(p,0,-.009,0),p,.044,.093,tint(0xa4a999,tint0),9,.96)
   }
   joint(add(head,0,0,-.058),add(head,0,0,.05),.039,0x766651)
 }
 porcelain(m,.478,5,.923);
 porcelain(feeder,.357,4,.782);
 const ear=step(armBase,armEnd,(return0.x-armBase.x)/(armEnd.x-armBase.x));
 B.beam(beamRust,ear,add(return0,0,armBase.y-return0.y,-.047),.098,.077,steel);
 porcelain(return0,return0.y-armBase.y,4,.638);
 const register=add(q,-.806,.148,.0),hinge=add(register,0,.527,0);
 joint(brace,hinge,.023,0xa37a5b);
 joint(hinge,register,.026,0x82755b);
 joint(step(armBase,armEnd,.743),register,.029);
 joint(register,step(q,m,.038),.022,0xa5836c);
 joint(q,add(q,0,.08,0),.031);
 joint(add(q,0,.034,-.092),add(q,0,.034,.092),.023,0xbc945e);
 joint(step(m,q,.021),q,.012,0x39372d);
 let pipe=add(armBase,.172,-.012,.116);
 B.tube(flaked,pipe,add(pipe,.05,-.041,.0),.036,.036,wire,5);
 for(let i=0;i<11;i++){
   let c=pole(1.633+i*.219),sgn=i%2?1:-1,bolt=add(c,sgn*.359,.019,.09);
   if(i===5&&d%64===0)continue;
   joint(c,bolt,.016,0xa97752);
   joint(add(bolt,0,-.017,0),add(bolt,0,.028,0),.019,0x945d33)
 }
 if(d%48===0||d===16||d===160){
   const body=pole(2.59),h=add(body,.061,0,.262);
   B.box(flaked,h,.256,.39,.137,0x928370,.96);
   B.box(galv,add(h,.004,0,.068),.226,.348,.028,0x706c60);
   for(let j=0;j<3;j++){let a=add(h,-.073,.098-.032*j,.09);B.beam(flaked,a,add(a,.108,0,0),.012,.014,0x534c3a)}
   let from=add(h,0,-.17,0),down=add(pole(1.15),.047,0,.221);
   B.branch(base,[from,add(from,.013,-.118,-.033),add(from,-.064,-.258,-.047),down,add(pole(-.48),.092,0,.246)],.024,.021,0x272821,5);
   let knot=add(h,-.1,.144,-.05);
   B.branch(flaked,[knot,add(knot,-.114,.285,0),add(armBase,-.107,-.286,.169),add(armBase,-.119,.04,.134)],.013,.014,0x4d4132,4)
 }
 if(d>=reach)return;
 B.tube(base,q,catenaryJoint(d+span,0),.0137,.0137,wire,5);
 for(let j=1;j<=3;j++){
    let a=catenaryJoint(d,j),b=catenaryJoint(d+span,j),sag=[0,.283,.391,.416][j]*vary(.879,1.279),last;
    const weak=(d===64||d===208)&&j===3;
    for(let k=0;k<=16;k++){
       const u=k/16,t=4*u*(1-u);
       const p=add(step(a,b,u),.031*t,-sag*t-(weak?1.059*t*t:0),0);
       if(last)B.tube(base,last,p,j===1?.013:.0106,j===1?.013:.0106,wire,5);
       if(j===1&&k%4===0&&k!==0&&k!==16){
          let h=step(q,catenaryJoint(d+span,0),u);
          B.tube(base,p,h,.0067,.0067,0x4f5045,4);
          joint(add(h,0,.014,-.047),add(h,0,.014,.047),.018,0x766045);
          joint(add(p,0,.0,-.041),add(p,0,.0,.041),.019,0x6a5848)
       }
       last=p
    }
 }
}
