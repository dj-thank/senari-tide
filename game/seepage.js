// The splash zone above mean river level. Fern crowns root in a crack,
// not at the end of a solid column. Dead outer fronds hang below new growth.
function seepGarden(B,rows,strike,across,out,d){
 const r=localRandom(82471*d+12872),mix=(a,b)=>a+(b-a)*r();
 let n=rows.length;
 function rosette(p,R,lean){
   let az=TAU*r(),count=6+(r()*5|0),tint0=[0xd8e3ab,0xc0d5a6,0xccdfbe,0xf0df9e,0xc6e2d3,0x95c18d][r()*6|0];
   for(let j=0;j<count;j++){
     let radial=(.25+j)/count,brown=radial>.79&&r()<.34;
     let len=R*(.56+.57*radial)*mix(.77,1.15),a=az+2.4*j+mix(-.31,.31);
     let f=out.clone().multiplyScalar(.44+.38*cos(a)).addScaledVector(across,.88*sin(a)+lean).normalize();
     let u=V().crossVectors(f,Y).normalize(),spin=mix(-.82,.86);
     let k=.39+.56*radial,h=brown?-.82:1.-radial*1.62,arc=.22+.137*radial;
     let open=mix(.68,1.29),wet=brown?.57:mix(.77,1.38);
     let cc=C(brown?0xc58345:tint0).multiplyScalar(wet*(1.59-.89*radial));
     let rect=fernRects[(4*r())|0],last=null,div=R>.58?7:5;
     let width=.113*len*open,curve=mix(-.19,.19)*len;
     for(let b=0;b<=div;b++){
       let q=b/div,roll=spin+.317*sin(4.9*q+a),z=k*(q+.189*sin(2.99*q));
       let c=p.clone().addScaledVector(f,z*len).addScaledVector(u,q*q*curve);
       c.y+=len*(h*q+arc*sin(3.04*q)-.151*q*q*q);
       let side=u.clone().multiplyScalar(width*cos(roll)).addScaledVector(Y,sin(roll)*width);
       let m=c.clone().sub(side),w=c.clone().add(side),col=tint(cc,.36+.789*q);
       if(last)leafUV(B,fern,rect,last.m,last.w,w,m,last.col,col,(b-1)/div,q);
       last={w,m,col}
     }
   }
 }
 function strand(p,l){
   const a=TAU*r(),N=Math.floor(7+l*6),bias=mix(-.31,.28);
   let prev=p;
   for(let j=1;j<=N;j++){
     let q=j/N,v=p.clone().addScaledVector(across,bias*q+.086*sin(q*6.3+a));
     v.addScaledVector(out,.144*q+.064*sin(q*8.81+a));v.y-=q*l;
     B.tube(mature,prev,v,.0075,.0058,0x867b4c,3);
     if(r()>.144){
       let side=(j%2?1:-1)*mix(.33,.82),length=mix(.083,.198)*(1.14-.39*q);
       let dir=out.clone().multiplyScalar(mix(.21,.65)).addScaledVector(across,side);dir.y=mix(-.69,.71);
       stemLeaf(B,prev,dir,length,.34*length,mix(.73,1.52),false)
     }
     prev=v
   }
 }
 // The abandoned platform was cut through a jointed bank. Only the two wet
 // gullies are connected from terrace to terrace. Banks in between have shed
 // their outer skin in large plates and are slowly being taken over by roots.
 if(d===316){
   const rng=localRandom(989815),choose=(a,b)=>a+(b-a)*rng();
   function face(j,u,w,h,front,tilt,shape,spin,tone,plants){
     let bed=strike(j,u).addScaledVector(out,front);
     bed.y-=.24*h;
     scree(B,bed,shape,w,h,.33+.44*h,across,out,spin,tilt,tone);
     const shelf=bed.clone().addScaledVector(out,.19);
     shelf.y+=h*.54;
     for(let k=0;k<3;k++){
       const a=choose(-.82,.86)*w,p=add(shelf,0,tilt*a+choose(-.11,.14),0).addScaledVector(across,a);
       scree(B,p,6+(6*rng()|0),w*choose(.12,.49),choose(.06,.146),choose(.168,.32),across,out,choose(.1,2.8),tilt+choose(-.125,.224),0x918b78);
     }
     if(!plants)return;
     let p=shelf.clone().addScaledVector(out,.17+.19*h);
     rosette(p,plants,choose(-.29,.37));
     const tip=p.clone().addScaledVector(across,.17);
     for(let k=0;k<3;k++){
       let offset=choose(-.185,.175);
       strand(tip.clone().addScaledVector(out,.12).addScaledVector(across,offset),choose(.57,1.49)*plants)
     }
   }
   face(1,-3.29,1.09,.58,.42,.23,2,1.41,0xa8a67d,.76);
   face(2,-2.46,.63,.67,.21,-.17,3,1.78,0xbab5a0,.0);
   face(2,-3.05,1.03,.31,.36,.12,4,2.12,0x8d877b,.52);
   face(3,-.47,.49,.28,.15,-.184,2,-.58,0x8c8873,.58);
   face(4,-.38,.46,.382,.063,.192,1,.28,0xaba899,.49);
   face(4,-2.65,.77,.93,.15,-.13,0,2.18,0x9f9c85,.64);
   face(5,-3.1,.85,.64,.43,.36,3,.98,0x808170,.83);
   face(6,-.42,.51,.21,.12,.06,1,1.35,0xb1ab92,0);
   face(7,-2.98,.89,.67,.57,.32,5,.66,0x918580,.72);
   face(8,2.71,.86,.54,.32,.24,2,.11,0x81786a,.48);
   face(6,2.17,.46,.31,.43,-.11,0,1.1,0x908979,.33);
   face(5,2.98,.66,.39,.22,.05,3,.67,0x969471,.45);
 }
 for(let i=0;i<n-1;i++){
   let a=rows[i],dy=a.y-rows[i+1].y;
   const clear=(u,b)=>Math.abs(u-b.x)-.56*b.w>.08&&Math.abs(u-b.l)-.54*b.k>.09;
   const split=Math.abs(a.x-a.l)-.53*(a.w+a.k);
   const inner=.5*(a.x+a.l)+Math.sign(a.l-a.x)*.24*(a.w-a.k);
   let sites=[];
   if(split>.338&&r()<.87)sites.push(inner);
   for(let sign of signs){
     if(r()>.563&&dy<1.)continue;
     let edge=sign>0?max(a.x+.5*a.w,a.l+.5*a.k):Math.min(a.x-.5*a.w,a.l-.5*a.k);
     sites.push(edge+sign*mix(.193,.849));
     if(dy>.98&&r()<.84)sites.push(sign*mix(2.19,3.39))
   }
   for(let u of sites){
     if(!clear(u,a))continue;
     let center=u===inner,extent=mix(.35,.79)*(center?.952:1.);
     const p=strike(i,u).addScaledVector(out,mix(.117,.253));p.y+=.031;
     let anchor=add(p,0,-.132,0);
     scree(B,anchor,6+(6*r()|0),extent*mix(.76,1.49),mix(.115,.204),mix(.164,.286),across,out,TAU*r(),mix(-.23,.25),0xb8bc93);
     rosette(p,extent,mix(-.45,.43));
     if(r()>.39)rosette(p.clone().addScaledVector(across,.467*extent),extent*.647,mix(-.6,.7));
     if(clear(u,rows[i+1])&&dy>.45&&r()<.7){
       for(let j=0;j<4;j++)strand(anchor.clone().addScaledVector(out,.171).addScaledVector(across,mix(-.18,.18)),Math.min(dy,.81+.83*r())*mix(.48,1.31))
     }
   }
 }
}
