// A few taller trees break through the bank. Their grey limbs branch above
// the dark lower layer and support small secondary crowns. Sizes in metres.
function emergent(B,side,d,bankH){
 const r=localRandom(d*636103+15717+(side===1?0:7922353)),f=(a,b)=>lerp(a,b,r());
 if(r()>.715)return;
 let gap=Math.min(...(side===1?[32,57,191,355]:[139,316]).map(v=>abs(v-d)));
 let inset=gap<6.8?4.1:0;
 const start=d+f(-2.8,3.76),root=here(start,side*f(11.53,14.35),-.77);
 let winter=r()<.117,tall=bankH*f(.563,.876),y=max(8.22,tall);
 let z=start+f(-1.86,1.78),inc=side*f(7.92+inset,12.17+inset);
 let top=here(z,inc,y),heel=step(root,top,.306);heel.x+=.527*side;heel.z+=f(-.62,.64);
 let knee=step(root,top,.573);knee.z+=f(-.712,.353);knee.x+=side*f(-.219,.653);
 let kink=step(knee,top,.34);kink.x-=side*f(.17,.78);kink.z-=.356;
 let saved=groveSeed;
 groveSeed=(d*63819-76142)|0;
 const tintBark=winter?0xd5caba:r()>.5?0xb6ab8d:0x958066;
 let width=f(.131,.266);
 timber(B,tideBark,[root,heel,knee,kink,top],width,.053,tintBark,7,.16);
 const node=(t,a,b,q)=>t.clone().addScaledVector(a,b).addScaledVector(Y,q);
 // Four different silhouettes with open, crossed or drooping forks.
 const family=[0,1,2,4][r()*4|0],pigment=[0xc4d3a8,0xb0dbaf,0xede6bd,0x9cbd92,0xe6cf88][r()*5|0];
 const rot=f(.11,TAU);
 for(let i=0;i<5;i++){
   const a=rot+i*2.39996;
   let forward=rad(a,1),lateral=rad(a+1.57,1);
   let from=i===0?knee:i===1?kink:i===4?top:step(kink,top,f(.17,.89));
   const len=f(1.64,4.23)*(i===4?.722:1.);
   let high=from.y>8.15;
   // Larger limbs climb towards the clear air above the catenary.
   if(!high)forward.x*=.54;
   let b=node(from,forward,len*.572,len*f(.09,.519)).addScaledVector(lateral,.62*f(-.74,.913));
   let v=node(b,forward,len*.416,len*f(.165,.67));
   if(i===4)v.y+=1.3;
   let mid=step(from,b,.63);mid.z+=.187;mid.y-=.194;
   const atEnd=f(.019,.041);
   timber(B,tideBark,[from,mid,b,v],width*f(.28,.53),atEnd,tintBark,5,.077);
   for(let j=0;j<4;j++){
     let sub=j===3?v:step(b,v,j/3);
     let dir=rad(a+f(.45,1.66)*(j%2?1:-1),1);
     let l=f(.641,1.462);
     let aim=node(sub,dir,l,l*f(-.09,.781));
     let joint=step(sub,aim,.52).addScaledVector(lateral,j%2?.142:-.17);joint.y-=.108;
     B.branch(mature,[sub,joint,aim],atEnd*1.03,.013,tintBark,4,.96);
     if(j===2||winter||i===1){
       const len=f(.59,1.571);
       let p=node(joint,lateral,len*.38,len*.53);
       let q=node(p,dir,len*.37,len*.46);
       B.branch(mature,[joint,p,q],.024,.009,tintBark,4,.78);
       let extra=node(p,lateral,len*-.23,len*f(.18,.54));
       B.tube(mature,p,extra,.016,.007,tintBark,3);
       if(j%2===0)fringe(B,q,p,f(1.42,1.85),a)
     }
     if(r()<(winter?.714:.096))continue;
     let spread=f(.919,2.13)*(i===4?.842:1.);
     const sz=f(.62,1.38)*spread,brightness=f(.92,2.04)*(high?1.12:.83);
     const tile=(r()*4|0)*6+(r()<.77?family:3);
     let u=(tile%6)/6+.0009,v0=(tile/6|0)/4+.0009;
     const a0=a+j*.78,axis=rad(a0,1),out=rad(a0+1.57,1);
     const colour=tint(pigment,brightness);
     const base=aim.clone().addScaledVector(dir,-.197);
     const hi=node(aim,dir,spread*.218,sz);
     registerCrown(base,hi,spread*2,sz,a0,family);
     const w=spread*.75;
     for(let k of signs){
       const foot=base.clone().addScaledVector(axis,k*w);
       const end=hi.clone().addScaledVector(axis,k*w);
       foot.addScaledVector(out,-.19*w);end.addScaledVector(out,-.453*w);
       end.y+=f(-.196,.226);
       let p=k<0?[foot,base,hi,end]:[base,foot,end,hi];
       B.quad(highForest,...p,tint(colour,.449),.08245,.2476,u+(k<0?0:.08245),v0,tint(colour,1.29))
     }
   }
 }
 groveSeed=saved
}
