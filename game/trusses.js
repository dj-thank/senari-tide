// Four crossings built in different periods. All dimensions share the same
// narrow-gauge deck and the required clearance over the island's return line.
function bridge(B,d){
 const kind=[39,157,271,361].indexOf(d);
 const p=here(d),stamp=localRandom(141733*d+3743),f=(u,v)=>lerp(u,v,stamp());
 const skew=[-.083,.171,-.061,.117][kind];
 const pt=(x,y,z)=>add(p,x-z*skew,y,z+x*skew);
 const hue=[0xca8356,0x96735b,0xc77b4f,0x927264][kind];
 const spanX=kind===1?8.11:kind===2?8.54:8.73;
 const y0=7.846,stepX=3.2;
 const crest=x=>kind===1?11.81-.0376*min(70,x*x):kind===0?11.09:kind===2?9.08:11.31-.141*max(0,abs(x)-4.9);
 const faded=tint(hue,.68);
 const edge=tint(hue,1.13);
 const line=(u,v,w,h,col=hue)=>B.beam(beamRust,u,v,w,h,col,Y,.914);
 const flange=(a,b,dy,wd,thick,col=hue)=>line(add(a,0,dy,0),add(b,0,dy,0),wd,thick,col);
 function girder(a,b,width,height,rib,tone){
   line(a,b,rib,height,tone);
   flange(a,b,height*.49,width,rib,edge);flange(a,b,-height*.49,width,rib,faded)
 }
 function plate(x,y,z,sex){
   const H=sex>0?.511:.438,dir=Math.sign(z),W=sex>0?.47:.379,k=sex;
   const positions=[[-W,0],[-W,.205],[-.169,H],[.173,H],[W,.205],[W,0]];
   const verts=positions.map(([a,b])=>pt(x+a,y+b*k,z+.174*dir));
   const Q=B.get(beamRust),i=Q.p.length/3,c=tint(hue,f(.717,1.23));
   for(let j=0;j<6;j++)B.vert(Q,verts[j],c,.21+positions[j][0]*1.17,.52+positions[j][1]);
   for(let j=1;j<5;j++)Q.i.push(i,i+j,i+j+1);
   for(let s of signs)for(let j=0;j<3;j++){
     const bolt=pt(x+s*(.336-.109*j),y+k*(.118+j*.134),z+.178*dir);
     B.tube(flaked,bolt,add(bolt,0,0,.031*dir),.037,.031,0x995734,6,1,true)
   }
 }
 for(let s of signs)bridgeShoe(B,d,pt,s,s*spanX);
 for(let j of signs){
   const z=1.445*j;
   const long=pt(-16,y0,z),end=pt(16,y0,z);
   girder(long,end,.456,.386,.066,hue);
   for(let k=0;k<10;k++){
     const x=-16+k*stepX,w=x+stepX,low=pt(x,y0,z),high=pt(x,crest(x),z),next=pt(w,crest(w),z);
     if(kind===2){
       // A deep plate girder with regularly braced webs replaces a high truss.
       girder(pt(x,y0+.6,z),pt(w,y0+.6,z),.445,1.261,.085,tint(hue,f(.63,1.29)));
       for(let l=0;l<4;l++){
         const a=x+l*.8;
         line(pt(a,y0+.079,z+j*.062),pt(a,crest(a),z+j*.062),.093,.135);
         for(let b=0;b<5;b++){
           let peg=pt(a+.027,y0+.24+.181*b,z+j*.153);
           B.tube(beamRust,peg,add(peg,0,0,.03*j),.024,.023,0xbd7041,4,1,true)
         }
       }
     }else{
       girder(high,next,.408,.267,.063,edge);
       line(low,high,.178,.185);
       line(add(low,.063,0,j*.097),add(high,.063,0,j*.097),.057,.073,tint(hue,1.562));
       let flip=kind===1?x<0:k%2===0;
       let a=flip?low:high,b=flip?next:pt(w,y0,z);
       // Paired angle sections, with lacing visible in silhouette.
       const axis=b.clone().sub(a).normalize(),offset=V(-axis.y,axis.x,0).multiplyScalar(kind===1?.144:.091);
       for(let s of signs){
          let piece=offset.clone().multiplyScalar(s);
          line(a.clone().add(piece),b.clone().add(piece),.133,.068,edge)
       }
       for(let t=1;t<10;t++){
         if(kind!==1&&t%2===1)continue;
         let a0=step(a,b,t/11).addScaledVector(offset,t%2?1:-1);
         let b0=step(a,b,(t+1)/11).addScaledVector(offset,t%2?-1:1);
         line(a0,b0,.043,.038,tint(hue,1.1))
       }
       if(k!==0&&kind!==3){
          // The lateral top ties and bottom sway braces keep the trusses paired.
          line(high,pt(x,crest(x),0),.092,.113);
          line(high,pt(w,crest(w),-z),.063,.067,faded)
       }
       if(abs(x)<13){plate(x,y0,z,1);plate(x,crest(x),z,-1)}
     }
     // Keep the original overgrowth random stream for the other districts.
     if(rnd()<.69){
       const root=pt(x,kind===2?9.101:y0+.196,z+.137*j);
       clump(B,root,f(.71,1.52));
       for(let t=0;t<5;t++){
         let tip=add(root,between(-1,1),0,0);
         let h=between(.64,3.6);
         curtain(B,tip,abs(x)<3?min(h,1.032):h)
       }
     }
   }
   for(let h of [.0,.475,.862]){
      // The handrail was lost in two places during the collapse.
      for(let n=0;n<12;n++){
        let x=-12+n*2;
        if(kind===2&&j<0||kind===3&&n>=5&&n<=7)continue;
        let y=(kind===2?9.23:8.23)+h,post=pt(x,y,j*1.853);
        B.tube(beamRust,post,pt(x+2,y,j*1.853),.032,.032,0xbc8661,5,.89);
        if(!h)line(post,add(post,0,.926,0),.073,.067,0x9e6b4a)
      }
   }
   // Longitudinal stringers directly under each rail.
   girder(pt(-16,7.613,j*.716),pt(16,7.613,j*.716),.264,.336,.053,faded);
   line(pt(-16,8.164,j*.717),pt(16,8.164,j*.717),.068,.148,0x927457)
 }
 for(let k=0;k<10;k++){
   let x=-16+k*stepX;
   line(pt(x,7.528,-1.785),pt(x,7.528,1.785),.224,.312,faded);
   line(pt(x,7.397,-1.347),pt(x+stepX,7.397,1.347),.092,.091,faded);
   line(pt(x,7.414,1.347),pt(x+stepX,7.414,-1.347),.092,.091,faded)
 }
 for(let j=0;j<64;j++){
   let x=-16+j*.5;
   if(kind===3&&j>30&&j<33)continue;
   B.beam(wood,pt(x,7.986,-1.585),pt(x,7.986,1.568),.278,.229,tint(0xb59778,f(.564,1.16)),Y,.726);
   if(j%3===0)line(pt(x,7.968,-2.),pt(x,7.968,2.),.105,.114)
 }
 // Remnant conduit left by the pumping crews, bracketed until the last
 // bay where it sags under its own weight. Curves shown from beneath.
 if(kind===0||kind===2){
   let prev;
   for(let k=0;k<=66;k++){
      let x=-15.84+k*.48,h=kind===0?.19:.136;
      let p=pt(x,7.674-.131*abs(sin(x*1.17))-(kind===2?.29*smooth((x-3)/6):0),1.953);
      if(prev)B.tube(beamRust,prev,p,h*.5,h*.5,kind===2?0xb58c5d:0x776552,7,.89);
      if(k%6===3)line(p,pt(x,7.953,1.445),.052,.083);
      prev=p
   }
 }
}
