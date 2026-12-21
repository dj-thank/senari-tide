// Two separate stations, a tide post, and a line shop. Tall lamps, office
// windows, and shelter along the platform still rise above the high water.
function building(B,d,par,dir=-1){
 const first=d===16,terminal=d>310,post=d===113,shop=d===230;
 const r=localRandom(70601+(d*14717|0)),f=(a,b)=>lerp(a,b,r());
 const p=here(d,dir*(terminal?9.42:first?8.76:9.12),0);
 // The river-facing wall is +X in the station's local frame.
 const w=2.096,L=5.304,zSpan=L*2/5,dx=terminal?-.087:first?.039:shop?-.062:.08;
 function u(x,y,z){return add(p,-dir*x+dx*z,y,z+dir*dx*x)}
 const plank=(x,y,z,w,h,l,c=0xb99778,m=clapboard,sc=1.731)=>B.box(m,u(x,y,z),w,h,l,c,sc);
 const rod=(a,b,w,h,c=0xc9ac8e,m=clapboard)=>B.beam(m,a,b,w,h,c,Y,1.434);
 const pat=first?0xc7ad96:terminal?0xbcb2a0:post?0x98917a:0x817b6f;
 const eave=shop?2.713:post?2.678:3.223,rise=shop?.627:post?.739:1.193;
 // Continuous foundations and bracketed posts. Flood water reaches the
 // middle of the lowest siding, covering the top step and waiting-room floor.
 B.beam(footing,u(.113,-.306,-L-.092),u(.113,-.306,L+.092),4.783,.634,0x978e7d,Y,.61);
 B.beam(footing,u(2.894,-.452,-L-.379),u(2.894,-.452,L+.397),1.377,.667,0xa2917b,Y,.751);
 for(let i=0;i<=5;i++){
   let z=-L+i*zSpan;
   for(let s of signs){
     rod(u(s*w,-.162,z),u(s*w,eave+.201,z),.163,.171,tint(0xddba91,f(.64,1.19)));
     rod(u(s*w,eave-.537,z),u(s*2.564,eave-.014,z),.093,.098,0xb49573);
   }
   rod(u(-2.59,eave-.053,z),u(2.72,eave-.053,z),.131,.174,0xa78a66);
   rod(u(0,eave,z),u(0,eave+rise,z),.106,.113,0xa79988);
   if(i===5)continue;
   let c=z+zSpan*.5;
   const entry=(i===(terminal?2:shop?0:3)),boarded=post&&i===1||shop&&i>=3;
   // Tongued lower boards and a shadow gap above each change of material.
   for(let s of signs){
     let x=s*(w-.044),lower=.564+(post?.067:.0),rows=post||shop?4:5;
     if(!entry||s<0){
       for(let k=0;k<4;k++){
         let y=k*.156-.046;
         rod(u(x+s*.039,y,z+.051),u(x+s*.039,y,z+zSpan-.051),.093,.153,tint(pat,f(.626,1.286)))
       }
       if(!boarded){
         bookingWindow(B,u,x,c-(zSpan-.163)/2,zSpan-.163,lower,rows,s>0?6:4,terminal?.073:first?.219:post?.29:.47,r)
       }else{
         for(let k=0;k<11;k++){
           let a=u(x+s*f(0,.026),.474,z+.185+k*.1762);
           rod(a,add(a,.004,1.997,f(-.064,.064)),.172,.072,tint(pat,f(.69,1.01)))
         }
         rod(u(x+s*.112,.717,z+.127),u(x+s*.13,2.037,z+zSpan-.096),.086,.158,0xaa7a59)
       }
     }
     const cap=lower+.414*rows;
     rod(u(x,cap,z),u(x,cap,z+zSpan),.171,.123,0xb6a07d);
     rod(u(x-.018*s,(eave+cap)*.5,z+.063),u(x-.018*s,(eave+cap)*.5,z+zSpan-.063),.084,eave-cap-.043,
        post?0x8e9c84:shop?0x7d7160:0xe3debd,post||shop?clapboard:slate);
     rod(u(x,eave-.199,z),u(x,eave-.199,z+zSpan),.212,.192,0xa48262)
   }
   if(entry){
      // A half-open door and a second displaced jamb recede into the hall.
      const edge=z+.137,tip=z+.857;
      rod(u(1.98,1.199,edge),u(1.829,1.199,tip),.073,2.397,0x6e6254);
      bookingWindow(B,u,1.851,edge,.673,.889,3,2,.157,r);
      B.tube(galv,u(1.993,1.084,tip-.076),u(2.023,1.263,tip-.076),.019,.021,0xb28a56,7);
   }
   if(i===4||i===2){
     const xx=(i===4?.586:-1.117);
     rod(u(xx,.787,z+.082),u(xx,.787,z+zSpan-.131),.776,.081,0xa9845c);
     rod(u(xx,.333,z+.082),u(xx,.333,z+zSpan-.131),.748,.835,0x614f43);
     for(let j=0;j<3;j++){
        let q=u(xx+.153,1.08,z+.317+j*.401);
        B.box(clapboard,q,.347,.551,.369,tint(0x788574,.681+.417*r()))
     }
   }
 }
 // Gable sheathing and louvers make the roof thickness readable in silhouette.
 for(let side of signs){
    let z=side*L;
    if(side<0){rod(u(-w,1.354,z),u(w,1.354,z),.093,2.958,0x856d5b)}
    else{
      for(let k=-2;k<=2;k++){
        let x=.782*k;
        plank(x,.429,z,.742,.968,.113,0x94745a);
        plank(x,1.507,z,.724,1.346,.074,0x314442,slate);
        for(let j of [-1,0,1]){
           plank(x+.358*j,1.51,z+.039,.047,1.331,.066,0xdbc7ac);
           plank(x,1.51+.392*j,z+.039,.726,.038,.057)
        }
      }
      rod(u(-w,2.199,z),u(w,2.199,z),.108,.134,0x8b7058)
    }
    for(let k=0;k<14;k++){
       let y=2.238+.142*k,bw=min(w,(eave+rise-y)*2.665/rise);
       if(bw>.163)rod(u(-bw,y,z),u(bw,y,z),.083,.131,tint(pat,f(.69,1.096)))
    }
    for(let k=0;k<5;k++)rod(u(-.413,eave+.193+.064*k,z+side*.096),u(.413,eave+.193+.064*k,z+side*.096),.112,.051,0x685849)
 }
 // The village uses sheet iron, the main terminus has dark replacement tiles.
 for(let s of signs){
    const near=s>0?2.745:2.647,ridge=eave+rise;
    let tone=terminal?0x817e75:shop?0x62716d:post?0xaf7958:0xb68968;
    let cover=terminal?slate:beamRust;
    for(let k=0;k<64;k++){
       let z=-5.851+k*.184,variation=sin(z*.761+d)*.042;
       let x=s*(near+f(-.029,.031)),y=eave+variation;
       let lost=(post&&k>=30&&k<=33)||(shop&&k===44);
       if(!lost){
          let a=u(0,ridge,z),b=u(x,y,z);
          B.beam(cover,a,b,.189,.048,tint(tone,f(.669,1.166)),Y,1.149);
          if(terminal||k%3===2){
            B.tube(cover,add(a,0,.035,0),add(b,0,.035,0),terminal?.046:.027,terminal?.046:.027,tint(tone,1.077),6,1.073,true)
          }
       }
       if(k%3===1)rod(u(0,ridge-.096,z),u(x,y-.102,z),.068,.108,0x997556)
    }
    if(terminal)for(let j=1;j<11;j++){
       let x=s*near*j/11,y=ridge-rise*j/11+.023;
       rod(u(x,y,-5.829),u(x,y,5.812),.038,.035,0x4d4742,slate)
    }
    rod(u(s*near,eave-.057,-5.911),u(s*near,eave-.057,5.84),.126,.133,0x816849);
    rod(u(0,ridge+.033,5.851),u(s*near,eave+.036,5.851),.092,.187,0xcdbb9e);
 }
 B.tube(terminal?slate:beamRust,u(0,eave+rise+.059,-5.971),u(0,eave+rise+.059,5.991),.093,.097,0x9b8667,8,.861,true);
 const awning=first||terminal;
 if(awning)platformRoof(B,u,terminal,L,zSpan,r);
 const label=first?'小 浦 駅':post?'検 潮 所':shop?'保 線 区':'雨 代 駅';
 // Keep the district random stream intact when replacing the old canopy.
 for(let j=0;j<192;j++)rnd();
 const signZ=first?-.408:terminal?-.158:post?2.57:.69;
 const sx=awning?3.495:2.248,sy=awning?2.046:1.917,wid=awning?2.14:1.936;
 const plaque=u(sx,sy,signZ);
 const sign=drawLetter(B,par,label,plaque,wid,.485,'#1f2722',terminal?'#b8b694':first?'#bcb393':'#a8a390');
 sign.rotation.y=-dir*Math.PI/2+Math.atan(dx);
 sign.rotation.z=post?.037:first?-.008:.004;
 sign.material.bumpMap=tex('weathered_planks_rough',true);sign.material.bumpScale=.017;
 sign.material.color.setHex(0xd7d1c1);
 const sa=u(sx-.071,sy,signZ-wid*.519),sb=u(sx-.071,sy,signZ+wid*.519);
 B.beam(clapboard,sa,sb,.114,.557,0x726150,Y,1.621);
 for(let k of signs){
   let z=signZ+k*.34*wid;
   const top=u(sx-.068,sy+.254,z);
   if(awning)rod(top,u(3.338,2.443,z),.035,.044,0x7f6b4b,flaked);
   for(let j of signs){
      let h=u(sx+.002,sy+j*.179,signZ+k*wid*.453);
      B.tube(flaked,h,add(h,-.013*dir,0,0),.018,.017,0xb29e75,6,.89,true)
   }
 }
 for(let i=0;i<15;i++){
   let z=rnd()*11-5.5;
   if(abs(z-signZ)<wid*.621)z+=(z<signZ?-1:1)*(1.22+f(.19,.361));
   let v=u(awning?3.407:2.668,awning?2.448:eave+.039,z);
   curtain(B,v,between(.38,2.24)*(i%3===2?1.:.516))
 }
 stationProps(B,u,d,first,terminal,r)
}
