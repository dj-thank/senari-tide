// Isolated sprays beyond the main canopy silhouette, fixed in world space.
// Build with the same leaf atlas as the larger sprays. Each visible shoot
// comes from an actual fork, not the centre of a ball of leaves.
function fringe(B,x,parent,R,phase){
 const dir=x.clone().sub(parent).normalize(),lateral=V().crossVectors(dir,Y).normalize();
 let r=localRandom((x.x*370835+x.z*61475+x.y*3473)|0),f=(a,b)=>lerp(a,b,r());
 const height=x.y,near=abs(x.x-path(-x.z))<10.74;
 const branch=near||height>7;
 const clear=r()>.762,old=groveSeed;
 if(clear&&!near)return;
 const total=near?3:branch?2:1;
 const size=min(2.14,R)*f(.69,.93);
 const col=clear?0x918066:r()<.47?0xbeb595:0x99805d;
 const hue=clear?0xcb9157:r()>.34?0xbada82:0xe2e2a7;
 groveSeed=(x.y*876523+x.z*385341)|0;
 for(let j=0;j<total;j++){
   const s=j===2?0:j===0?-1:1;
   let end=x.clone().addScaledVector(dir,size*f(.18,.376)).addScaledVector(lateral,s*size*f(.156,.32));
   end.y+=size*f(-.13,.46);
   let mid=step(x,end,.576);mid.y+=size*f(-.045,.035);
   mid.addScaledVector(lateral,size*f(-.085,.087));
   B.branch(mature,[x,mid,end],.0114*size,.0037*size,col,3,.68);
   if(clear&&j%2===1)continue;
   let axis=end.clone().sub(mid).normalize();
   let n=near?9:6;
   let spiral=f(-3.1,3.1),width=f(.062,.117)*size;
   for(let k=0;k<n;k++){
     let u=(k+f(.26,.89))/n;
     let p=u>.53?step(mid,end,(u-.53)/.47):step(x,mid,u/.53);
     let theta=spiral+2.4*k;
     let v=axis.clone().multiplyScalar(.43+.23*u).addScaledVector(lateral,cos(theta));
     v.y+=.21+.612*sin(theta);
     let L=width*f(.61,1.161);
     if(near&&k%3===0)stemLeaf(B,p,v,L,L*.302,f(.91,1.73),true);
     else{
       let end=p.clone().addScaledVector(v.normalize(),L);
       let w=V().crossVectors(v,Y).normalize().multiplyScalar(L*f(.227,.343));
       w.y+=sin(theta)*.117*L;
       let pigment=tint(hue,f(.79,1.646));
       leafUV(B,crown,foliageRects[8*r()|0],p.clone().sub(w),p.clone().add(w),end.clone().add(w),end.clone().sub(w),tint(pigment,.676),pigment)
     }
   }
 }
 groveSeed=old
}
