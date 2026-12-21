// Tree ferns along the channel. The trunk is covered by the remains of
// older fronds, with a sheathing layer of roots close to the ground.
const bole=wetTrees(mat(0xd5c7b7,'island_tree_01_branches_diff',{
 normalMap:tex('island_tree_01_branches_nor_gl',true),normalScale:new T.Vector2(.94,.81),shininess:5,specular:0x11100d
}),'frondBase');
const skinBole=bole.onBeforeCompile;
bole.onBeforeCompile=shader=>{
 skinBole(shader);
 shader.uniforms.litter={value:waveSlope};
 shader.fragmentShader='uniform sampler2D litter;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 loc=vMapUv;
   vec3 coarse=texture2D(litter,vec2(1.67,1.92)*loc).rgb;
   vec3 fuzz=texture2D(litter,vec2(7.2,2.52)*loc).rgb;
   vec2 ring=vec2(loc.x*6.,loc.y*3.18);
   ring.y+=loc.x*.6+.083*coarse.b;
   ring.x+=.49*floor(ring.y);
   vec2 disk=fract(ring)-.5;
   disk.x*=1.+.336*disk.y;
   float d2=length(disk*vec2(1.04,.839))+.052*(fuzz.b-.516)+.076*(coarse.g-.53);
   float collar=1.-smoothstep(.324,.436,d2);
   float mark=1.-smoothstep(.255,.313,d2);
   vec3 bone=mix(vec3(.064,.044,.026),vec3(.34,.28,.197),fuzz.r*.63+coarse.b*.39);
   float cap=smoothstep(.46,2.32,p0.y+.57*coarse.b);
   float damp=smoothstep(.315,.802,.53*coarse.b+.41*fuzz.g+.14*mottled-.047);
   vec3 wood=outgoingLight*(.56+.64*fuzz.b);
   wood*=mix(vec3(.512,.525,.472),vec3(.459,.389,.361),cap);
   wood*=1.-.376*collar*cap;
   vec3 spot=outgoingLight*(.56+bone*4.28)*(.87+.53*disk.y)+.135*bone;
   vec3 moss=vec3(.119,.217,.072)*(fuzz.r+.16);
   wood=mix(wood,spot,mark*cap*(1.-.6*damp));
   wood=mix(wood,moss*mix(.35,.81,air),.47*damp);
   outgoingLight=wood;
   #include <opaque_fragment>
 `)
};
function treeFern(B,root,q,crownTip,span,n){
 const r=localRandom((root.z*91468+root.x*217491)|0),f=(a,b)=>lerp(a,b,r());
 let turn=Math.sign(q.x-root.x);
 let mid=step(root,q,.537);
 mid.x+=f(-.52,.43);mid.z+=f(-.56,.52);
 let edge=step(q,crownTip,.582);
 edge.y-=f(.0,.21);edge.z+=f(-.45,.36);
 let tip=add(crownTip,turn*f(-.52,.39),f(-.589,.67),f(-.81,.69));
 let origin=add(root,.041,-1.477,.034);
 let bend=step(mid,q,.63);bend.z+=f(-.21,.37);
 let trunk=[origin,root,mid,bend,q,edge,tip];
 let old=groveSeed;
 timber(B,bole,trunk,f(.246,.31),f(.112,.165),0xdad1b9,11,.073);
 let axis=new T.CatmullRomCurve3(trunk,false,'centripetal');
 // Fibrous mantle and climbing plants follow the upward curvature.
 for(let k=0;k<17;k++){
    let t=f(.116,.38),az=f(0,TAU),R=f(.82,1.02);
    let at=t=>axis.getPoint(t).add(rad(az+.54*sin(3.93*t+az)+.104*sin(17*t),R*(.297-.13*t)));
    let a=at(t);
    for(let j=0;j<8;j++){
       t+=f(.029,.047);let b=at(t);
       B.tube(mature,a,b,.016,.012,j%4===0?0x836343:0x624937,4);
       if(k%3===0 && r()<.58){
          let leaf=r()>.5?.987:-.987;
          stemLeaf(B,b,rad(az+leaf,.89,f(-.28,.86)),f(.11,.248),.062,f(1.08,2.09),true)
       }
       a=b
    }
 }
 const phase=rnd()*TAU;
 groveSeed=old;
 for(let i=0;i<n;i++){
   // Keep the same landscape random stream as the shorter fern clumps.
   let a=phase+i*2.39996+between(-.23,.23);
   const L=between(.749,1.09)*span*.862,reach=between(.74,1.084),angle=between(.69,.896);
   const cold=between(.73,1.277),tag=Math.floor(noiseLeaf()*4),turn=vr(-.191,.19);
   const spread=vr(.82,1.18),roll=vr(-.41,.38),loss=vr(.91,1.19),light=vr(.92,1.19),age=noiseLeaf();
   const h=i/n,senescent=i>=n-1 || (age<.104&&i>n*.46);
   const horizontal=reach*(senescent?.42:.702+.274*h);
   const up=angle*(senescent?.19:1.26-.89*h);
   const sag=senescent?1.07:loss*(.239+.386*h);
   const Yt=senescent?-.15:-.058*h;
   let fwd=rad(a,1),cross=rad(a+1.5707963,1);
   let trace=t=>{
     let dx=t*(.671+.329*sin(t*2.17)),dy=(up*t-sag*t*t+.173*sin(t*3.14159));
     let p=tip.clone().addScaledVector(fwd,L*dx*horizontal).addScaledVector(cross,L*(turn*t*t+.012*sin(t*6.75)));
     p.y+=L*dy+Yt;
     return p
   };
   let count=9+Math.floor(1.39*L),from=tip;
   let stalk=senescent?0xbd9251:i<3?0xb5a352:0x847337;
   let leafTint=tint(senescent?0xd6874d:i<4?0xe1fdb6:0xcce5a1,cold*light*(senescent?.78:1.327-.38*h));
   const baseSteps=4,cut=.258;
   for(let j=0;j<=count+baseSteps;j++){
     let t=j<=baseSteps?cut*j/baseSteps:cut+(1.-cut)*(j-baseSteps)/count;
     let p=trace(t);
     if(j>0)B.tube(mature,from,p,L*(.0082-.0074*t),L*(.00787-.00731*t),stalk,4);
     from=p;if(j<baseSteps||j===count+baseSteps)continue;
     let k=(j-baseSteps)/count;
     let radius=L*.149*pow(max(.022,sin((.21+.79*k)*Math.PI)),.671)*spread;
     for(let side of signs){
       if((senescent&&r()<.48)||r()<.086)continue;
       let c=trace(t+side*.103/count);
       let len=radius*f(.922,1.219);
       let frag=c.clone().addScaledVector(cross,len*side).addScaledVector(fwd,len*(.194+.451*k));
       frag.y+=len*(roll*side-.264+f(-.25,.249)-(senescent?.81:0));
       let ridge=add(step(c,frag,.47),.0,len*.14,.0);
       let width=L*(.0247-.0127*k)*f(.89,1.24);
       let upAxis=trace(t+.007).sub(trace(t-.007)).normalize().multiplyScalar(width);
       let rect=fernRects[(tag+(j%3===0?1:0))%4];
       let a=c.clone().sub(upAxis),b=c.clone().add(upAxis),m=ridge.clone().sub(upAxis),w=ridge.clone().add(upAxis);
       let low=tint(leafTint,.74),col=tint(leafTint,f(.91,1.36));
       leafUV(B,fern,rect,a,b,w,m,low,col,0,.49);
       leafUV(B,fern,rect,m,w,frag.clone().add(upAxis),frag.clone().sub(upAxis),col,tint(col,1.092),.49,1)
     }
   }
 }
 // Two tightly coiled fiddleheads sit inside the crown.
 for(let j=0;j<2;j++){
   const ang=phase+j*3.37,dir=rad(ang,1),h=f(.29,.66),p=tip.clone().addScaledVector(dir,.175);
   p.y+=h;
   B.tube(mature,tip,p,.042,.03,0xab8952,5);
   let old=p;
   for(let k=1;k<=10;k++){
     let theta=k*.5498,knot=.093*(1.-.073*k);
     let b=p.clone().addScaledVector(dir,knot*cos(theta)-.093);b.y+=knot*sin(theta);
     B.tube(mature,old,b,.028,.023,0xd5a75c,5);
     old=b
   }
 }
 return axis
}
