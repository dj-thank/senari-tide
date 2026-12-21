function blades(B,p,h,kind,n=9){
 let offset=rnd()*TAU;
 for(let i=0;i<n;i++){
  let a=offset+i*2.39996+between(-.24,.24),l=between(.74,1.36)*h,w=(kind=='hego'?.19:kind=='taro'?.31:kind=='adan'?.038:.047)*l,
      k=between(.23,.93),tangent=rad(a+Math.PI/2,w),tip=rad(a,l*k),rise=kind=='hego'?between(.05,.58):kind=='adan'?between(.38,1.1):between(.62,1.38),arch=kind=='hego'?.34:kind=='reed'?.06:.19,
      root=kind=='reed'?p.clone().add(rad(a,rnd()*.35)):p,cc=kind=='reed'||kind=='adan'?tint(pick([0x668134,0x71882e,0x8f9d3c,0x496430,0xb1ab57,0x3c5929]),between(.63,1.33)):tint(0xf2ffeb,between(.55,1.4)),
      M=kind=='hego'?fern:kind=='taro'?leaf:green,
      segments=kind=='reed'?2:kind=='adan'?4:5;
  const broad=M===leaf,isFern=M===fern;
  const rect=broad?broadRects[(noiseLeaf()*4)|0]:isFern?fernRects[(noiseLeaf()*4)|0]:null;
  let flip=vr(-.28,.28),perp=rad(a+Math.PI/2,1),length=vr(.79,1.09),sag=vr(.8,1.32);
  if(broad){tip.multiplyScalar(1.22);rise*=.885;arch=.268}
  if(isFern){tip.multiplyScalar(1.19);rise+=.048;arch=vr(.246,.339)}
  function point(q){let v=root.clone().addScaledVector(tip,q*length).addScaledVector(Y,l*(rise*q+arch*sin(Math.PI*q)-(isFern?.291:.262)*q*q*sag));
    v.addScaledVector(perp,l*(.044*sin(4.72*q+a)*q));return v}
  let from=broad?.394:0;
  if(from)B.tube(green,p,point(from+.1),.0104*l,.005*l,0x829141,5);
  let prev,divisions=3;
  const pigment=C(cc).multiplyScalar(rect?vr(.85,1.77):vr(.69,1.28));
  if(noiseLeaf()<.09)pigment.multiply(C(0xd5844a));
  // A joined lamina with a rolled edge and a drooping tip. With independent
  // quads the highlights jumped at every cross section on a moving boat.
  if(rect){
   const S=leanScenery?(broad?6:3):(broad?9:5),W=broad&&!leanScenery?4:2,Q=B.get(M);
   const widthU=(rect[2]-rect[0])/1024,heightV=(rect[3]-rect[1])/1024;
   const ratio=broad?.715:.502,steep=sin(3.*a+offset);
   for(let j=0;j<=S;j++){
     const t=j/S,loc=from+t*(1-from),center=point(loc);
     const axis=point(Math.min(loc+.002,1)).sub(point(Math.max(.0,loc-.002))).normalize();
     let roll=flip+(.11+.16*steep)*sin(6.31*t+a)+.25*t*t*steep;
     let lateral=perp.clone().addScaledVector(Y,roll).normalize();
     let normal=V().crossVectors(lateral,axis).normalize();
     if(normal.y<0)normal.multiplyScalar(-1);
     let activeW=w*ratio*(1.-.125*sin(4.42*t+.63*steep));
     let taper=smooth(t),sagTip=taper*t*t;
     center.y-=l*sagTip*(broad?.073+.076*sag:.041+.035*steep);
     center.addScaledVector(lateral,steep*l*.057*t*t);
     for(let k=0;k<=W;k++){
       let u=k/W,y=2*u-1,ix=Q.p.length/3;
       let curl=(broad?.23:.144)*y*y*(.65+.61*sin(t*4.6+a))+.032*abs(y)*sin(t*23.+2.*y+a);
       let lift=(broad?.066:.087)*(1.-abs(y))+.083*sin(t*4.13+steep);
       let pos=center.clone().addScaledVector(lateral,activeW*y).addScaledVector(normal,activeW*(lift-curl));
       let tinting=(.42+.73*t)*(.93+.18*(1.-abs(y))+.046*steep*y);
       B.vert(Q,pos,tint(pigment,tinting),rect[0]/1024+u*widthU,1-rect[3]/1024+t*heightV);
       if(j&&k)Q.i.push(ix-W-2,ix-W-1,ix,ix-W-2,ix,ix-1)
     }
   }
   continue
  }
  for(let j=0;j<=divisions;j++){
   let t=j/divisions,q=from+t*(1-from),mid=point(q),wt=broad?.776:isFern?.538:pow(1-t,.68)*.486,
   side=tangent.clone().multiplyScalar(wt),fold=flip+.24*sin(q*6.3+a);
   side.y=fold*side.length();
   let lo=mid.clone().sub(side),hi=mid.clone().add(side);
   let low=tint(pigment,.31+.77*t),high=tint(pigment,.48+.81*t);
   if(j)B.quad(M,prev[0],prev[1],hi,lo,low,1,1/divisions,0,(j-1)/divisions,high);prev=[lo,hi]
  }
 }
}
function clump(B,p,size){
 let a=rnd()*TAU;
 for(let i=0;i<5;i++){
 let k=a+1.22*i,c=rad(k,size*between(.1,.37),size*between(-.22,.22)).add(p),
    side=rad(k,size*between(.62,.97)),v=rad(k+Math.PI/2,size*between(-.48,.72),size*between(.38,.84));
 let u=c.clone().sub(side),w=c.clone().add(side),co=tint(pick([0xffffc6,0xb9d199,0xc7e5b2,0xebffd7,0x99b7a5]),between(.67,1.14));
 crownLayer(B,p,size,k,i)
 }
}
function mangrove(B,p,H,roots){
 let q=p.clone().add(rad(rnd()*TAU,H*.18,H*.55)),top=p.clone().add(rad(rnd()*TAU,H*.26,H));
 timber(B,mature,[add(p,0,-1.14,0),add(p,.18,.78,.23),step(p,q,.54).add(V(-.175,.18,-.26)),q,step(q,top,.36).add(V(.157,.1,.15)),top],H*.048,H*.012,0xb2b7a0,8,.163);
 let n=roots?6:4;
 for(let i=0;i<n;i++){
 let side=(i/n+rnd()*.08)*TAU,u=rad(side,H*between(.13,.43),H*between(-.19,.25)).add(top),v=step(q,u,.61);v.y-=H*.097;
 B.branch(trunk,[step(q,top,rnd()*.62),v,u],H*.028,.024,0xddcaba,5,.55);clump(B,u,H*between(.21,.43));
 if(roots){
  let foot=add(p,0,-.94,0).add(rad(side,H*between(.254,.47))),hi=step(p,q,between(.47,1)),knee=step(hi,foot,.63);knee.y+=H*.134;
  let mid=step(hi,knee,.5);mid.y+=.19;let bend=step(knee,foot,.47);bend.y+=.215;
  mid.x+=vr(-.36,.36);knee.y+=vr(-.7,.16);bend.z+=vr(-.24,.24);
  let sag=.5+.5*cos(.61*p.z+1.77*i),shade=.44+.41*sag;
  mid.y-=H*.075*sag;knee.y-=H*.138*sag;bend.y-=H*.057*sag;
  mid.z+=.23*sin(side-p.x);knee.x+=.22*sin(.8*p.z+i);
  timber(B,mature,[hi,mid,knee,bend,foot],H*(.012+.008*sag),.037,tint(0xa89e85,shade),7,.161);
  timber(B,mature,[mid,step(mid,add(foot,.33,0,-.47),.42).add(V(.2,.34,.04)),add(foot,.36,0,-.46)],.068,.023,0x94967c,5);
  if(i%2===0)timber(B,mature,[knee,add(bend,-.43,-.71,.36),add(foot,-.72,0,.49)],.047,.02,0x92957c,5);
 }
 }
}
function curtain(B,p,h){
 let prev=p,a=rnd()*TAU;
 for(let j=1;j<=9;j++){
  let x=add(p,.16*sin(j*.7+a),-h*j/9,.13*cos(j*.85+a));B.tube(trunk,prev,x,.025,.017,0x807c55,4);
  if(j%3&&rnd()>.18){let u=rad(j+a,.25,.03);
   stemLeaf(B,prev,u.add(V(.15,-.29,.065)),.32,.084,.87,true)}
  prev=x
 }
}
function ridge(B,x,d,h,r,color){
 let N=14,last,pts=[],uv=between(0,2);
 for(let i=0;i<=6;i++){
  let t=i/6;pts=[];
  for(let j=0;j<N;j++){let k=j*TAU/N,rad=r*(1-(edition.grove?.52:.34)*t*t+between(-.128,.092))*(i==6?.21:1);
   pts.push(V(x+rad*cos(k)+sin(t*4+d)*r*.19,-2+h*(edition.grove?.916:1)*t+r*between(-.13,.13),-d+rad*1.31*sin(k)));
  }
  if(i)for(let j=0;j<N;j++){
   let k=(j+1)%N,q=i===6||rnd()<.22?moss:cliff,c=tint(color,.36+t*.69+between(-.12,.17));
   B.quad(q,last[j],last[k],pts[k],pts[j],c,r*TAU/N/5.5,h/33,uv+j*TAU*r/N/5.5,(i-1)*h/33);
  }
  last=pts
 }
 clump(B,V(x,h-2,-d),r*.873);
 if(edition.grove)slope(B,x,d,h,r)
}
function landscape(B,lo,hi){
 for(let side of signs){
  let last=null;
  for(let d=lo;d<=hi;d+=2){
    let a=here(d,side*(8.92+1.18*cos(.155*d)), -.36+.27*sin(.45*d)),b=here(d,side*(12.28+cos(.24*d)),1.19+.66*sin(d*.46)),c=here(d,side*20,4.8+sin(d*.49)*1.5);
    if(last){B.quad(bank,last[0],a,b,last[1],0xaca083,.45,1,d*.225,0);B.quad(bank,last[1],b,c,last[2],0xacbe88,.45,1.6,d*.225,1)}
    last=[a,b,c];if(d===hi)break;
    let near=here(d+between(-.6,.7),side*(9.79+1.14*cos(.155*d)),.08);
    if(rnd()>.21)blades(B,near,between(.74,1.68),'reed',22);
    let c2=here(d,side*between(9.9,11.59),.32);
    if(rnd()>.26)blades(B,c2,between(1.1,2.7),pick(['adan','taro','adan']),15);
    if(rnd()>.71)B.ell(moss,near,[between(.5,1.6),between(.44,1.46),between(.6,1.24)],0xa4a990,8,5,null,.27);
    if((d-lo)%4===0){
     let q=here(d+.5,side*between(11.4,14.9),.39),u=add(q,between(-1.05,1.05),between(2.9,8.2),between(-1.8,1.8));
     let mid=step(q,u,.53);mid.z+=.316*cos(d*.625);mid.x+=.218*sin(.9*d);
     let back=groveSeed;timber(B,bole,[add(q,0,-1.27,0),q,mid,u],.224,.135,0xb8b3a4,7,.086);groveSeed=back;
     blades(B,u,between(2.3,4.45),'hego',12);
     let gap=[32,57,139,191,316,355].some(q=>abs(q-d)<7);
     if(rnd()>.39&&!gap)mangrove(B,here(d+between(-2,2),side*between(7.74,11.68),.09),between(3.65,9.8),true)
    }
    if((d-lo)%8===0){
      let x=path(d)+side*between(21.1,23.5),h=between(17,35)+7*cos(d*.052);if(newStand)h=hillHeight(h,d,side);ridge(B,x,d,h,between(6.4,10.3),0xbfc9ac);
      for(let j=0;j<5;j++){
       let v=here(d+between(-5,6),side*between(12.9,17),between(3.1,h*.85));
       clump(B,v,between(2,4.62));curtain(B,v,between(2.,min(9,v.y+.5)));
      }
      mangrove(B,here(d,side*between(13.9,17.1),1.46),between(10.4,15.4),false);
    }
  }
 }
}
