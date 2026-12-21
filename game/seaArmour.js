// Each leg consists of three shells. The collar, annular membranes and
// backward spines are in the shared instance geometry. The animation maps
// the ends onto the actual knee and toe instead of stretching the joints.
function swimmingLeg(){
 const b=new Bucket(),q=b.get(0),r=localRandom(7383),N=16;
 const sections=[
    [-.501,.55,.411],[-.472,.75,.483],[-.45,.724,.286],
    [-.437,.938,1.74],[-.406,1.042,.946],[-.369,.964,.645],
    [-.318,1.167,1.13],[-.192,1.139,1.06],[-.136,1.086,.757],
    [-.078,1.02,.927],[.08,.934,.707],[.162,.964,.981],[.222,.891,.811],
    [.319,.842,.676],[.346,.904,.937],[.385,.804,1.644],
    [.39,.676,.284],[.42,.693,.589],[.436,.557,.271],[.474,.583,.554],[.5,.491,.372]
 ];
 for(const [j,[h,rr,s]] of sections.entries()){
    for(let i=0;i<=N;i++){
       const a=i/N*TAU,groove=sin(a*4+h*2.1),ripple=.899+.137*groove+.057*cos(a*6);
       const u=rr*ripple,scale=1-4*h*h;
       const p=V(u*cos(a)+.355*scale,h+.017*scale*sin(a*2),u*sin(a)*.961+.095*scale);
       const c=C(i%7===3?0xffd18d:0xeed7b8);
       c.multiplyScalar((s+.17*groove)*(.813+.28*r())*(i%4===2?1.86:1.086));
       b.vert(q,p,c,i/N,h+.5);
       const k=j*(N+1)+i;
       if(i&&j)q.i.push(k-N-2,k-1,k,k-N-2,k,k-N-1)
    }
 }
 for(let k=0;k<12;k++){
   const a=(k%3)*2.09+.22*sin(k*8),h=-.297+.0545*k;
   const radius=.554-h*.319;
   const p=V(cos(a)*radius+.251,h,.948*sin(a)*radius);
   const tip=add(p,cos(a)*(1.064+r()*.814),-.055-.047*r(),sin(a)*(1.073+r()*.872));
   // The vertices share an axis but the local Y is noticeably longer.
   const start=q.p.length/3;
   for(let i=0;i<=6;i++){
     const phase=i*TAU/6;
     b.vert(q,add(p,.244*sin(a)*cos(phase),.026*sin(phase),-.244*cos(a)*cos(phase)),C(0xd8ba7d),0,i/6);
     b.vert(q,tip,C(0xffebb3).multiplyScalar(3.24),1,i/6);
     if(i){const x=start+2*i;q.i.push(x-2,x,x+1)}
   }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(q.p,3));
 g.setAttribute('color',new T.Float32BufferAttribute(q.c,3));
 g.setIndex(q.i);g.computeVertexNormals();g.computeBoundingSphere();return g
}
// Worn ridges on the thick outer claw.
function crownClaw(b,sea,s){
 const {dermis,enamel,pearl,joint}=sea,r=localRandom(3916+s);
 for(let j=0;j<4;j++){
   const pts=[],size=[],color=[];
   for(let k=0;k<=12;k++){
      const u=k/12,v=(u-.56)*2.261+.251*j;
      const p=V(s*(.148+.681*cos(v)),.107+.601*sin(v),.58-.061*j+.059*sin(u*3.54+j));
      pts.push(p);size.push(.029+.063*sin(Math.PI*u));color.push(k%4===1?0xebbc78:j%2?0x803726:0xa54b31);
      if(k%3===1){
         const d=V(s*cos(v)*.833,sin(v),.2).normalize();
         if(j===1)saltSpur(b,sea,p,d.clone().multiplyScalar(.283+sin(3.46*u)*.114),.106,0x912f20);
         else if(j<3)shellStud(b,sea,p,d,.045+r()*.052,k%2?0xf1be73:0xd98749)
      }
   }
   joint(b,dermis,pts,size,color,7)
 }
 // The series of pale grinding teeth is offset from the joint spurs.
 for(let k=0;k<7;k++){
    const p=V(s*(.811-.231*(k/6)**2+.012*sin(.769*k)),.571+.143*k,.706+.014*k);
    b.ell(pearl,p,[.117-.006*k,.062,.092],k%2?0xcd9b6a:0xb4673c,10,6,new T.Euler(0,0,-s*.544))
 }
 for(let k=0;k<45;k++){
   const t=TAU*r(),v=.811+.057*r();
   const p=V(s*(.146+.76*v*cos(t)),.131+.652*v*sin(t),.529+.041*r());
   b.ell(enamel,p,[.032,.041,.042],k%4===1?0xe1ad6a:0x893624,7,4)
 }
}
