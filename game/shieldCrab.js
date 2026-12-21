// A wave-cut shield. The underside of the lip overhangs the sensors, with
// a broad lobed crown behind it. The two halves of the breastplate slide
// aside when both attacking pincers have dropped.
function gateShell(b,sea){
 const {dermis,pearl,enamel,tar,joint}=sea,random=localRandom(7316);
 const shadow=0x132626,deep=0x133e43,seaGlass=0x3c7871,oxidised=0x32635e,brass=0xb69455,edge=0xe3c68c;
 const n=60;
 const courses=[
   [1.692,.071,1.182,0x1c3d3d],[1.986,.239,1.374,shadow],[2.173,.366,1.738,0x1a3c38],
   [2.363,.463,1.861,0x866a42],[2.389,.523,1.887,edge],[2.402,.576,1.821,0x6d8061],
   [2.424,.614,1.749,deep],[2.532,.832,1.459,seaGlass],[2.556,1.201,1.126,oxidised],
   [2.317,1.549,.622,0x38736b],[2.122,1.812,.021,0x45796b],[2.012,1.996,-.649,0x3c6b57],
   [1.838,2.056,-1.13,0x25403f],[1.902,1.868,-1.791,0x657d68],[1.717,1.539,-2.513,shadow],
   [1.361,1.013,-2.818,deep]
 ];
 function at(i,v){
   const [w,h,d]=courses[i],a=abs(v),front=1-smooth((i-3)/10);
   const row=(1-a*a),curl=smooth((a-.625)/.375);
   const crown=sin(a*8.129)*.058*row+.085*pow(cos(a*11.24),6)*row*smooth((i-4)/3);
   const highCI=.162*sin(a*Math.PI)+.247*curl+.145*a;
   const rise=i>1?max(0,(h-.62))*.578*a*a:0;
   const y=h+highCI*front+crown-rise;
   const z=d-(.588+front*.562)*a**1.771+.163*pow(a,5)*sin(.42*i)
         -.079*sin(7.13*a)*row*front;
   return V(w*v,y,z)
 }
 const q=b.get(enamel),idx=q.p.length/3;
 for(let j=0;j<courses.length;j++)for(let i=0;i<=n;i++){
    const v=i/n*2-1,a=abs(v),p=at(j,v);
    const flute=abs(sin(11.24*a)),c=C(courses[j][3]);
    if(j>5)c.multiplyScalar(.76+.386*flute+.156*cos(a*56.31+j*.556));
    b.vert(q,p,c.multiplyScalar(.941+random()*.115),v*.494+.5,j/(courses.length-1));
    const k=idx+j*(n+1)+i;
    if(j&&i)q.i.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
 }
 b.ell(dermis,V(0,-.044,.257),[1.75,.938,1.255],0x234342,36,19);
 b.ell(enamel,V(0,-.619,.331),[1.357,.582,1.147],0x996541,31,13);
 // A keel formed by nested arches, chipped at one side.
 for(const s of signs){
    const ring=[],width=[],col=[];
    for(let j=0;j<=26;j++){
       const v=j/26;
       ring.push(at(4,v*s));
       width.push(.027+.019*sin(v*Math.PI));col.push(j%8?brass:edge)
    }
    joint(b,pearl,ring,width,col,8);
    for(let j=0;j<4;j++){
       const from=at(7+j,s*.96);
       const d=V(s*(.362+.182*sin(j)+.128*(j===1&&s<0)),.264+.375*(1-j*.221),-.452-.118*j);
       saltSpur(b,sea,from,d,.189-.012*j,oxidised)
    }
    // Brass fault lines follow the crown back towards the shoulders.
    for(let i=0;i<4;i++){
       const points=[],colors=[],sizes=[];
       for(let k=0;k<=7;k++){
          const f=k/7,v=.029+i*.148+(.37-.053*i)*f;
          const p=at(6+k,s*v);
          p.z+=.031*(1-f);p.y+=.038*f;
          points.push(p);colors.push(k<2?seaGlass:k<5?0x929a6c:0x4a7867);
          sizes.push(.012+.035*sqrt(sin(f*Math.PI)))
       }
       joint(b,dermis,points,sizes,colors,7)
    }
    for(let i=0;i<38;i++){
       const v=.153+random()*.76,j=6+Math.floor(random()*6);
       const p=at(j,s*v),a=.014+pow(random(),3)*.049;
       b.ell(dermis,p,[a*1.38,a,a],i%4===1?0x95ad88:0x52756b,6,4)
    }
    const eye=V(s*1.08,.369,1.297);
    const arch=[V(.26*s,.261,1.531),V(.717*s,.174,1.597),V(1.119*s,.098,1.532),V(1.446*s,.168,1.305),V(1.943*s,.548,.662)];
    joint(b,dermis,arch,[.194,.171,.19,.241,.172],[shadow,deep,deep,0x315b56,oxidised],12);
    // Dark, horizontal composite lenses behind the projecting rim. No
    // painted whites. A narrow amber band catches the low platform sun.
    const tilt=new T.Euler(0,-s*.182,s*.21);
    b.ell(tar,eye,[.473,.207,.316],0x07141a,28,15,tilt);
    b.ell(enamel,add(eye,0,.009,.234),[.289,.086,.113],0x995d24,20,9,tilt);
    b.ell(tar,add(eye,.018*s,.015,.278),[.249,.071,.084],0x0b191c,22,11,tilt);
    b.ell(sea.glow,add(eye,-s*.036,.006,.356),[.167,.023,.011],0xf2ab52,15,6,tilt);
    b.ell(pearl,add(eye,-.129,.051,.341),[.041,.021,.013],0xb8dfd4,7,4);
    for(let j=0;j<4;j++){
       const row=[V(s*.661,-.073-j*.169,1.237),V(s*1.116,-.186-j*.17,1.212),
         V(s*1.604,-.088-j*.172,1.004),V(s*1.935,.211-j*.134,.433)];
       joint(b,enamel,row,[.218,.174,.154,.012],[0x2a5757,0x3e6b60,j%2?oxidised:0x737e56,brass],10)
    }
 }
 // Raised chevron casting a shadow into the central notch.
 joint(b,enamel,[V(0,.399,1.877),V(0,.841,1.669),V(0,1.401,1.03),V(0,1.971,.047),V(0,2.117,-.636)],
    [[.104,.061],[.254,.193],[.217,.186],[.166,.101],.038],[edge,seaGlass,0x427f78,0x8b9965,brass],12);
 b.ell(dermis,V(0,-.299,1.258),[.733,.614,.224],0x1f3433,28,12);
 // A flat, gold-trimmed sternum behind the lower edge of the shutters.
 for(let j=0;j<3;j++){
    const v=-.81-.105*j,z=1.46-.146*j;
    joint(b,enamel,[V(-1.021+.071*j,v+.161,z-.372),V(-.694,v,z-.048),V(0,v-.125,z+.147),
      V(.694,v,z-.048),V(1.021-.071*j,v+.161,z-.372)],
      [.077,.106,.115,.106,.077],[deep,oxidised,j===1?brass:seaGlass,oxidised,deep],9)
 }
}
function breastplate(head,sea,s){
 const node=group(head),b=new Bucket(),{enamel,pearl,dermis,joint}=sea;
 node.position.set(1.252*s,-.327,1.114);
 const q=b.get(enamel),n=13;
 const cuts=[
    [-.768,.616,.056,.869,0x764630],[-.708,.674,.124,.921,0xb98d52],[-.649,.711,.15,.98,0xcaa66b],
    [-.617,.787,.26,.992,0x3d5c54],[-.486,.929,.362,1.07,0x427068],[-.236,1.071,.553,1.179,0x335751],
    [-.103,1.134,.636,1.249,0x789374],[-.031,1.151,.661,1.228,0x344f48],
    [.091,1.176,.671,1.216,0x49796d],[.273,1.189,.713,1.226,0x315952],
    [.338,1.188,.732,1.227,0xa78c4b],[.385,1.191,.746,1.227,0xe1c78b],
    [.433,1.193,.699,1.224,0x527967],[.509,.963,.592,1.196,0x234039]
 ];
 function panel(j,f){
    const [h,w,z,inset]=cuts[j];
    const arch=sin(f*Math.PI);
    return V(-s*(inset-w*f),h+.132*f+.079*arch,z+.116*arch-.464*f*f)
 }
 for(let j=0;j<cuts.length;j++){
    for(let i=0;i<=n;i++){
       const f=i/n,p=panel(j,f),c=C(cuts[j][4]).multiplyScalar(.708+.514*sin(f*2.31+.386)+.093*sin(21*f+1.581*j));
       b.vert(q,p,c,f,j/cuts.length);const v=j*(n+1)+i;
       if(i&&j)q.i.push(v-n-2,v-n-1,v,v-n-2,v,v-1)
    }
    if(j){
       for(const u of [0,1]){
          const a=panel(j,u),d=panel(j-1,u);
          b.quad(dermis,a,d,add(d,0,0,-.31),add(a,0,0,-.31),0x284642)
       }
    }
 }
 for(let j of [3,7,11]){
    const pts=[];for(let i=0;i<=9;i++)pts.push(panel(j,.011+.968*i/9));
    b.branch(pearl,pts,.031,.011,j===7?0x657764:0xb8a06d,8)
 }
 for(let i=0;i<6;i++){
    const p=panel(5,.208+.121*i);
    b.ell(pearl,add(p,0,.019,.001),[.031,.028,.027],0xbda574,8,5)
 }
 b.build(node,false);
 return {node,s}
}
