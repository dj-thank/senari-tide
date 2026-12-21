function platformRoof(B,u,terminal,L,zSpan,r){
 const col=terminal?0x766e5f:0xa77b58,cover=terminal?slate:beamRust;
 for(let i=0;i<=5;i++){
    const z=-L+zSpan*i;
    const a=u(3.3,-.436,z),p=u(3.3,2.509,z);
    B.beam(clapboard,a,p,.131,.14,0xb39f83);
    B.beam(clapboard,add(p,0,-.417,0),add(p,0,-.037,i===5?-.361:.361),.082,.097,0xa2927a);
    if(i!==0&&i!==5)B.beam(clapboard,add(p,0,-.413,0),add(p,0,-.037,-.359),.082,.097,0xa2927a);
    B.beam(clapboard,u(2.011,2.794,z),u(3.421,2.429,z),.079,.116,0xb59e81);
    B.tube(footing,add(a,0,-.163,0),add(a,0,.514,0),.144,.132,0xbab69c,8,1.1,true);
    B.tube(beamRust,add(a,0,.53,0),add(a,0,.81,0),.108,.102,0x866153,8,.981,true)
 }
 for(let j=0;j<60;j++){
    const z=-5.785+j*.194;
    const loss=(!terminal&&(j===25||j===26));
    if(loss)continue;
    const a=u(2.031,2.917,z),b=u(3.599,2.51+.024*sin(z*.82),z);
    B.beam(cover,a,b,.198,.045,tint(col,.813+r()*.412),Y,1.316);
    B.tube(cover,add(a,0,.026,0),add(b,0,.026,0),.035,.037,col,6,.912,true);
    if(j%3===1)B.beam(clapboard,add(a,0,-.121,0),add(b,0,-.121,0),.074,.091,0xa79074)
 }
 B.beam(clapboard,u(3.304,2.416,-5.73),u(3.304,2.416,5.777),.13,.174,0xa0876f,Y,1.818);
 B.tube(beamRust,u(3.585,2.46,-5.85),u(3.585,2.46,5.863),.062,.067,0x7d8175,9,1.063,true);
 const from=u(3.57,2.435,5.19),elbow=u(3.415,2.094,5.194);
 B.branch(beamRust,[from,add(from,0,-.14,0),elbow,u(3.415,.571,5.231),u(3.449,.327,5.261),u(3.624,.271,5.274)],.054,.047,0x69624e,7,1.047);
}
function stationProps(B,u,d,first,terminal,r){
 const old=seed,kept=groveSeed;seed=(116013+d*619)|0;groveSeed=seed^4614551;
 const awake=d===230||terminal,rest=d===113,wooden=(a,b,w,h,c)=>B.beam(clapboard,a,b,w,h,c,Y,1.237);
 const edge=first||terminal?3.474:2.404;
 // Low slatted passenger bench, life buoy and flood-height staff.
 for(let z of [terminal?3.64:-3.34]){
    for(let n=0;n<4;n++){
       const x=2.396+n*.128;
       wooden(u(x,.423,z-1.014),u(x,.423,z+1.016),.113,.064,0xcda985)
    }
    for(let s of signs){
       const a=u(2.429,.423,z+.804*s),b=u(2.785,.423,z+.804*s);
       wooden(add(a,0,-.613,0),add(a,0,.487,0),.059,.062,0x977054);
       wooden(add(b,0,-.612,0),b,.059,.061,0x987653);
       wooden(add(a,0,-.053,0),add(b,0,-.053,0),.076,.089,0x7c5e43)
    }
    for(let j=0;j<2;j++)wooden(u(2.473,.704+j*.135,z-1.052),u(2.473,.704+j*.135,z+1.052),.056,.099,0xe1c9ad)
 }
 const pole=u(edge,-.585,-3.171),v=u(edge,1.988,-3.171);
 B.beam(clapboard,pole,v,.224,.113,0xa28c6c,Y,1.55);
 const board=u(edge+.074,.086,-3.171),up=u(edge+.074,1.971,-3.171);
 B.beam(slate,board,up,.194,.027,0xc9c2a4,Y,1.227);
 for(let n=0;n<19;n++){
    let y=.121+.099*n;
    let a=u(edge+.092,y,-3.171),b=u(edge+.099,y,-3.171);
    B.beam(base,add(a,0,0,-.088),add(b,0,0,n%5===0?.084:n%2===0?.024:-.018),.01,n%5===0?.041:.024,n>=10?0x722d17:0x17221e)
 }
 for(let y of [.496,1.759]){
   B.beam(flaked,u(edge-.291,y,-3.179),u(edge,y,-3.179),.052,.046,0x604731);
   B.tube(flaked,u(edge+.087,y,-3.104),u(edge+.104,y,-3.104),.015,.013,0x514131,6,.857,true)
 }
 if(rest||first){
   const x=edge+.173;
   let prev=null,j0=u(x,1.252,-3.012);
   for(let k=0;k<=32;k++){
      let n=TAU*k/32,p=add(j0,0,.3*cos(n),.306*sin(n));
      if(prev)B.tube(opaque,prev,p,.063,.063,(k+1)%8<2?0xada68c:0x9d4723,7,.873);
      prev=p
   }
   B.tube(flaked,u(2.084,1.626,-3.01),add(j0,0,.401,0),.019,.021,0xa89877,6);
   let rope=add(j0,0,.401,0);
   for(let dir of signs)B.tube(wood,rope,add(j0,0,.286,dir*.127),.013,.013,0xad9d7d,4)
 }
 if(awake){
   for(let i of [0,1]){
      let x=2.724,z=-2.785+i*5.678;
      let q=u(x,2.282,z);
      B.tube(flaked,add(q,0,.019,0),add(q,0,.498,0),.022,.023,0x6b563f,6);
      B.tube(beamRust,q,add(q,0,.116,0),.22,.091,0x866d47,11,2,true);
      B.tube(opaque,add(q,0,-.083,0),q,.123,.094,0xfadd9f,9,1,true)
   }
 }
 for(let j=0;j<18;j++){
   const z=-5.484+10.934*r(),p=u(edge-r()*.414,.021,z);
   blades(B,p,.24+r()*.42,j%2===1?'adan':'hego',7);
   if(j%4===2)blades(B,u(edge+(first||terminal?.055:.289),first||terminal?2.536:2.715,z),.257+r()*.414,'hego',8)
 }
 seed=old;groveSeed=kept
}
