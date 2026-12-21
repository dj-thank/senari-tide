// Cut-stone footing, shuttered concrete and small iron saddles. Water-darkened
// tide bands, leaching cement and streaks from the edges of the bearing plates.
const footing=wetTrees(mat(0xe8dfcb,'dirty_concrete_Diffuse',{
 bumpMap:tex('dirty_concrete_Diffuse'),bumpScale:.032,shininess:9,specular:0x27292a
}),'pier');
const rollPier=footing.onBeforeCompile;
footing.onBeforeCompile=g=>{
 rollPier(g);g.uniforms.traces={value:waveSlope};
 g.uniforms.mortar={value:tex('rock_pitted_mossy_diff')};
 g.fragmentShader='uniform sampler2D traces,mortar;\n'+g.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 coords=vec2((p0.x+.742*p0.z),p0.y);
   vec3 coarse=texture2D(traces,coords*vec2(.254,.0837)).rgb;
   vec3 fine=texture2D(traces,coords*vec2(1.39,.667)).rgb;
   vec3 gravel=texture2D(mortar,coords*.628+coarse.rg*.174).rgb;
   vec3 pores=texture2D(traces,coords*vec2(3.41,2.92)+.081*coarse.gr).rgb;
   float height0=p0.y+.155*coarse.r+.031*fine.r+.085*pores.b;
   float washed=smoothstep(.67,1.47,height0+.338*coarse.b);
   float dry=smoothstep(.017,.424,height0-datum-.052);
   float drip=texture2D(traces,vec2(coords.x*1.819,.036*coords.y)+.017*coarse.gr).b;
   float ironDrip=texture2D(traces,vec2(coords.x*.894,.0619*coords.y)+.037*coarse.rg).b;
   float run=smoothstep(.604,.798,.52*drip+.42*ironDrip+.211*gravel.g+.163*fine.b);
   float lime=smoothstep(.297,.869,.49*coarse.b+.38*fine.b+.382*gravel.g+.181*pores.g);
   float mossPatch=smoothstep(.53,.893,.49*(1.-washed)+.612*coarse.b+.189*fine.b+.382*gravel.g+.165*ironDrip);
   float seep=smoothstep(.23,.56,ironDrip)*smoothstep(.52,.672,drip+.23*pores.b);
   float faceSky=mix(.613,1.,smoothstep(.094,.69,abs(normW.z)));
   float crownShadow=mix(1.,.274,smoothstep(5.461,7.251,height0-.779*coarse.g));
   vec3 stone=outgoingLight*vec3(.641,.698,.682)*(.614+.471*lime+.177*pores.b+.291*gravel.g);
   stone*=1.-.36*seep;
   stone=mix(stone,stone*vec3(1.027,.589,.311)+vec3(.01,.004,.002),run*washed);
   stone=mix(stone,stone*vec3(.314,.454,.252)+gravel*vec3(.119,.148,.092),mossPatch*.869);
   stone*=mix(vec3(.198,.247,.219),vec3(1.),smoothstep(.69,1.122,height0+.166*drip));
   stone*=.437+.563*dry;
   stone+=vec3(.017,.024,.021)*smoothstep(.412,.816,fine.b+.34*pores.r)*(.24+.76*lime);
   // Shutter board casting seams and hood shadows. Some bridge piers
   // preserve a stone-block plinth below the later concrete extension.
   float castY=abs(fract((height0-.148*coarse.r-.026*fine.r-.081*pores.b)/.786+.182)-.5);
   float seam=1.-smoothstep(.003,.019+fwidth(p0.y)*.5,castY);
   stone*=1.-seam*mix(.19,.42,drip)*washed;
   outgoingLight=stone*crownShadow*faceSky;
   #include <opaque_fragment>
 `)
};
const beamRust=mat(0xf3e7db,'rusty_metal_04_diff',{
 normalMap:tex('rusty_metal_04_nor_gl',true),normalScale:new T.Vector2(.789,.811),specular:0x494435,shininess:17
});
beamRust.onBeforeCompile=g=>{
 g.uniforms.scab={value:waveSlope};
 g.vertexShader='varying vec3 spanLoc;\n'+g.vertexShader.replace('#include <begin_vertex>','\n#include <begin_vertex>\nspanLoc=position;');
 g.fragmentShader='uniform sampler2D scab;varying vec3 spanLoc;\n'+g.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 w=vec2(spanLoc.x+.59*spanLoc.z,spanLoc.y+.17*spanLoc.z);
   vec3 a0=texture2D(scab,w*vec2(.39,.84)).rgb;
   vec3 b0=texture2D(scab,w*vec2(2.48,1.89)+a0.gr*.297).rgb;
   vec3 nW=inverseTransformDirection(normal,viewMatrix);
   float paint=smoothstep(.344,.763,.717*a0.b+.362*b0.b+.102*b0.g);
   float dust=smoothstep(.173,.94,nW.y+.173*a0.r);
   float est=smoothstep(.47,.871,b0.r*.54+.53*a0.g);
   vec3 rust=outgoingLight*vec3(1.197,.913,.763)*(.58+.78*b0.r+.21*a0.b);
   vec3 dull=outgoingLight*vec3(.677,.732,.634)+vec3(.027,.026,.021)*a0.b;
   outgoingLight=mix(rust,dull,paint*.926);
   outgoingLight+=vec3(.063,.039,.012)*est*(.34+.663*dust)+vec3(.021,.025,.014)*dust;
   #include <opaque_fragment>
 `)
};
function bridgeShoe(B,d,pt,side,x){
 const random=localRandom(53901*d+87383+side),f=(u,v)=>lerp(u,v,random());
 const face=d===157?0xa49e91:0xb3afa6,base0=0x8d887d;
 B.box(footing,pt(x,-.071,0),2.593,1.723,5.114,base0,.587);
 B.box(footing,pt(x,.78,0),2.814,.281,5.353,0xb5a894,.677);
 const cap=[[-.021,1.188,2.313],[1.137,1.104,2.221],[6.389,.786,1.964],[6.952,.802,2.011],[7.137,1.055,2.097],[7.424,1.056,2.1]];
 let prev;
 for(let [y,w,h] of cap){
   const slack=min(1,max(0,y/7.));
   let s=x+side*.077*slack;
   const a=.117+(d===157?.084:0);
   const row=[[w-a,h],[-w+a,h],[-w,h-a],[-w,-h+a],[-w+a,-h],[w-a,-h],[w,-h+a],[w,h-a]].map(([a,b])=>pt(s+a,y,b));
   if(prev)for(let k=0;k<row.length;k++){
     let j=(k+1)%row.length,L=prev[k].distanceTo(prev[j]),H=row[k].distanceTo(prev[k]);
     B.quad(footing,prev[k],prev[j],row[j],row[k],tint(face,k%2?.718:1.),L*.393,H*.436,k*.434,prev[k].y*.436)
   }
   prev=row
 }
 B.box(footing,pt(x,7.371,0),2.286,.199,4.403,0xc5bfb1,.69);
 for(let j of signs){
   const z=1.445*j;
   B.box(beamRust,pt(x,7.509,z),.89,.099,.684,0x796a5e,1.66);
   B.box(beamRust,pt(x,7.579,z),.54,.179,.473,0xa56540,1.748);
   B.box(beamRust,pt(x,7.657,z),.906,.097,.575,0xb8784a,1.14);
   for(let m of signs){
      let bolt=pt(x+.319*m,7.551,z+.242);
      B.tube(flaked,bolt,add(bolt,.0,.068,.0),.042,.043,0xa47659,6,2.,true)
   }
 }
 // The return wall slopes into the bank and disappears under the leaf litter.
 for(let j of signs){
   let p=pt(x+side*.46,2.963,1.71*j),q=pt(x+side*4.55,1.462,3.54*j);
   B.beam(footing,p,q,.577,4.896,0xbbb099,Y,.37);
   B.beam(moss,add(p,0,2.573,0),add(q,0,2.573,0),.75,.127,0xbcb084,Y,.63)
 }
 // Rust from the form ties in the narrower, chamfered web.
 for(let k=0;k<6;k++){
    let y=1.219+k*.786;
    const z=2.221-.04894*(y-1.137);
    for(let l of signs){
       let pin=pt(x+.488*l+.011*y*side,y,z+.004);
       B.tube(base,pin,add(pin,0,0,.007),.026,.022,0x413832,7,1.,true);
       let tail=f(.052,.353);
       B.tube(beamRust,pin,add(pin,.004,-tail,tail*.0491),.012,.002,0xa77147,3)
    }
 }
 const keep=groveSeed,keepSeed=seed;
 groveSeed=(d*25437+side*17)|0;seed=(d*35315+side*17389)|0;
 for(let j=0;j<8;j++){
   let p=pt(x+side*f(-.93,.928),j%3===0?.898:7.445,f(.03,2.201));
   blades(B,p,f(.36,.92),'hego',7);
   if(j%2===0)curtain(B,p,f(.817,2.931))
 }
 // Ferns, roots and creepers take hold in the cracks just above flood tide.
 for(let j=0;j<21;j++){
   let s=f(-1.12,.987),z=f(1.92,2.643);
   let p=pt(x+s, .903, z);
   blades(B,p,f(.127,.51)*(1+.134*cos(d)),j%3===0?'taro':'hego',6);
   if(j%4===0)curtain(B,p,f(.199,.671));
   if(j%2===0){
     let q=pt(x+s,7.388,f(2.073,2.332));
     curtain(B,q,f(.437,3.197));
     blades(B,q,f(.36,.79),'hego',7)
   }
 }
 for(let j=0;j<4;j++){
   let offset=j*1.31+.573,y=5.342-.397*offset,z=1.8+.455*offset;
   let p=pt(x+offset*side,y,z);
   clump(B,p,f(.59,.989));
   for(let k=0;k<4;k++)curtain(B,add(p,f(-.479,.241),f(-.07,.067),f(.063,.334)),f(1.42,3.97))
 }
 for(let j=0;j<16;j++){
   let p=pt(x+side*(j%3===0?f(-.986,.981):f(-1.08,2.23)),j%3===0?.887:f(-.48,.176),j%3===0?f(2.131,2.393):f(1.39,2.982));
   scree(B,p,6+(random()*6|0),f(.211,.549),f(.126,.474),f(.278,.574),X,Z,f(-1.11,1.618),f(-.193,.196),0x968974)
 }
 seed=keepSeed;groveSeed=keep
}
