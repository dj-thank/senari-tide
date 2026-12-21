// The boulders are rotated samples from six separately scanned rocks.
// Their shallow side rests on its own bench and their thick end hangs
// over the lip of the next drop. Dimensions are local half extents.
function fracturedLips(B,d,rows,strike,across,out,bias){
 const a=localRandom(72921*d+73529),rand=(u,v)=>lerp(u,v,a()),last=rows.length-1;
 const schema={
  32:[[2,.34,.71,.222],[3,-.74,.46,.18],[6,.414,.52,.233],[7,-.53,.68,.246],[8,-.16,.49,.231],[9,.451,.89,.42]],
  57:[[2,-.26,.41,.245],[3,.37,.59,.23],[4,.371,.41,.282],[6,-.386,.77,.26],[7,.142,.31,.19],[8,.327,.572,.318]],
  139:[[1,-.38,.63,.28],[2,.51,.43,.3],[4,-.413,.76,.223],[5,.164,.57,.213],[6,-.43,.75,.34]],
  191:[[2,.37,.69,.235],[3,-.35,.51,.238],[4,.51,.55,.241],[5,.21,.43,.191],[6,-.574,.52,.33],[8,-.17,.35,.165],[9,-.47,.85,.36]],
  316:[[1,.37,.66,.19],[2,-.51,.575,.21],[3,.556,.348,.266],[4,-.469,.405,.217],[5,.433,.365,.207],[6,-.406,.408,.217],[7,.46,.675,.416],[8,-.477,.463,.301],[9,.48,1.167,.49]],
  355:[[1,.33,.763,.24],[3,-.41,.456,.156],[4,-.412,.76,.272],[6,.367,.578,.28],[7,-.53,.92,.28]]
 };
 for(let [j,f,w,h] of schema[d]){
   let L=rows[j],u=L.x+L.w*f,c=strike(j,u),base=j===last;
   const yaw=rand(-.67,.61),tip=bias+rand(-.135,.125),z=w*rand(.62,.97);
   // At the station, leave a few irregular teeth in the fast channel.
   if(d===316&&j>1&&j<9){c.addScaledVector(out,-.17);c.y-=.036}
   c.y-=h*(base?.574:.47);c.addScaledVector(out,base?.418:-.076);
   scree(B,c,Math.floor(6*a()),w,h,z,across,out,yaw,tip,base?0xbead91:0xcbbaa1);
   if(base&&d===57){
     // The tilted slab needs a foot in the turbid pool below the spray.
     const foot=c.clone().addScaledVector(across,.091).addScaledVector(out,.09);
     foot.y=-.24;
     scree(B,foot,5,.487,.337,.472,across,out,.45,.13,0xab987c);
     const other=foot.clone().addScaledVector(across,.432).addScaledVector(out,.019);
     scree(B,other,7,.384,.314,.589,across,out,.62,.37,0xb69f87)
   }
   for(let i=0;i<4;i++){
     let frac=rand(-.84,.84),v=c.clone().addScaledVector(across,w*frac).addScaledVector(out,z*rand(.074,.71));
     v.y+=h*rand(-.083,.286)+tip*w*frac;
     scree(B,v,6+Math.floor(6*a()),w*rand(.196,.66),h*rand(.188,.52),z*rand(.29,.696),across,out,rand(-1.1,1.61),tip+rand(-.23,.19),i!==1?0xc7b396:0x817b5c)
   }
 }
 if(d===316){
   // A buckled plate at mid-height catches the left stream. At the
   // bottom the water curves around the same seam in the fractured bed.
   for(let [j,u,dx,dy,w,h,z,roll,id] of [
     [2,1.58,.12,-.51,.54,.43,.57,.372,1],
     [2,1.51,.03,-.87,.69,.29,.63,.279,4],
     [2,-.45,.026,-.119,.57,.316,.453,.236,5],
     [2,-.61,.048,-.482,.782,.27,.68,.317,3],
     [3,-1.95,.081,-.213,.72,.51,.58,.176,2],
     [7,.23,.251,-.307,.71,.54,.72,.284,4],
     [8,-1.62,.129,-.079,.474,.319,.529,.342,2],
     [8,-1.733,.211,-.402,.481,.342,.67,.304,5],
     [9,-1.44,.412,.019,.517,.451,.394,.39,0]
   ]){
     const block=strike(j,u).addScaledVector(out,dx); block.y+=dy;
     scree(B,block,id,w,h,z,across,out,.215*j+u*.34,roll,0xaa9e84)
   }
 }
 // Accumulate tumbling blocks in the quieter side of the apron, not in
 // the shooting lane. Moss grows above the repeatedly submerged band.
 for(let s of signs){
   const start=strike(last,s*2.09).addScaledVector(out,.39);
   for(let j=0;j<19;j++){
     const W=rand(.18,.78),D=rand(.227,.88),k=rand(-.6,.8);
     let p=start.clone().addScaledVector(across,s*(k+rand(-.53,1.02))).addScaledVector(out,rand(-.33,.99));
     p.y=rand(-.285,.04)+.18*k-(d===57||d===316?.128:0);
     scree(B,p,(j<4?0:6)+Math.floor(a()*6),W,W*rand(.46,1.08),D,across,out,rand(-3.,3.),rand(-.36,.41),j%3===2?0xb19576:0xb9b894)
   }
 }
}
