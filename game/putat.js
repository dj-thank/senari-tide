// A small sheltered stand of Barringtonia. The flower racemes follow the
// branch tips to the river. Buds are crowded at the lower end of each stem.
function quietReaches(B,start){
 const stock=[[82,1,3.79,3.94],[87,1,4.57,4.77],[99,-1,3.66,4.09],[106,-1,4.27,4.82],[242,-1,3.34,4.22],[247,-1,4.16,4.71]];
 const cached=groveSeed;
 for(let [d,side,H,edge] of stock){
  if(d<start||d>=start+32)continue;
  const r=localRandom(63392*d+6559),pick=(a,b)=>a+(b-a)*r();
  groveSeed=214681*d;
  function shoots(p,y){
    // Radial terminal leaf rosette, a paler new whorl inside the old one.
    let a=r()*6;
    for(let j=0;j<11;j++){
      let h=a+j*2.42,z=pick(.237,.422)*(1.-j*.027);
      let tip=rad(h,1.,-.42+.092*j+.31*r());
      stemLeaf(B,p,tip,z,z*pick(.17,.27),.87+.056*j,true)
    }
  }
  function tassel(p,length){
    const a=r()*TAU,w=pick(.012,.043),bend=pick(-.062,.062);
    const n=Math.floor(11+r()*10),pale=r()>.58;
    let stem=p;
    const shade=pale?0xf5e5c0:0xe8afab;
    for(let i=1;i<=n;i++){
      let f=i/n,h=a+2.51*i,z=length*f;
      let off=add(p,w*sin(7.4*f+a)+bend*f,-z,w*cos(5.7*f+a));
      B.tube(mature,stem,off,.0059,.0042,0xb3a16e,4);stem=off;
      if(i<2||r()<.24)continue;
      const root=add(off,.019*cos(h),-.01,.017*sin(h));
      B.tube(mature,off,root,.0037,.0029,0xb99969,3);
      if(f>.76||r()<.38){
        let size=.0113+r()*.0064;
        B.ell(base,root,[size,size*1.32,size],i%3?0xa79970:0xd2c288,5,3);continue
      }
      let axis=V(cos(h),pick(-.68,.22),sin(h)).normalize(),u=V().crossVectors(axis,Y).normalize(),v=V().crossVectors(axis,u);
      let hyp=add(root,0,-.006,0).addScaledVector(axis,.013),Q=B.get(base);
      B.ell(base,hyp,[.021,.017,.021],pale?0xf5ede0:0xeac7bc,6,3);
      for(let n=0;n<27;n++){
        const a=2.4*n+f,rho=pick(.021,.049),dir=V().addScaledVector(u,cos(a)*rho).addScaledVector(v,sin(a)*rho);
        let tip=hyp.clone().add(dir).addScaledVector(axis,pick(.009,.045));tip.y-=.012;
        let bend=step(hyp,tip,.49);bend.y+=.006;
        let tangent=V().crossVectors(dir,axis).normalize();
        let rear=hyp.clone().addScaledVector(tangent,.0035),edge=bend.clone().addScaledVector(tangent,.0017),ix=Q.p.length/3;
        let inner=tint(pale?0xf2e2bd:0xad5262,.77),outer=tint(shade,pick(.91,1.47));
        for(let [q,c] of [[hyp,inner],[rear,inner],[bend,outer],[edge,outer],[tip,outer]])B.vert(Q,q,c,0,0);
        Q.i.push(ix,ix+1,ix+3,ix,ix+3,ix+2,ix+2,ix+3,ix+4)
      }
    }
  }
  let baseP=here(d-1.37,side*8.62,-.66),knee=here(d-.83,side*7.84,1.97);
  let mid=here(d,side*(edge+1.97),H-.47),end=here(d+.63,side*edge,H);
  timber(B,mature,[baseP,knee,add(mid,side*.53,-.317,.65),mid,add(step(mid,end,.52),.01,.21,-.183),end],.207,.035,0x827965,8,.206);
  for(let j=0;j<8;j++){
    let a=step(mid,end,j/7),p=add(a,-side*pick(.26,.94),pick(.04,.514),pick(-1.47,1.52)),elbow=step(a,p,.58);
    elbow.y+=.146;
    B.branch(mature,[a,elbow,p],.051,.013,0x978365,5);
    shoots(p);shoots(elbow);
    if(j%3===2)tassel(elbow,pick(.52,.73));
    if(j%4!==1)tassel(p,pick(.631,.986))
  }
  for(let j=0;j<8;j++){
    let p=add(end,pick(-.6,.9),pick(.17,.946),pick(-.97,.93));
    let along=step(end,p,.52);along.z+=.079;
    B.branch(mature,[end,along,p],.026,.008,0x918563,5);shoots(along);shoots(p)
  }
 }
 groveSeed=cached
}
