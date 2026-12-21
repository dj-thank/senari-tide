// Two-aspect semaphore replacement on the fictional tidal line. The target
// stays on the same optical axis and at the same range as the older signal.
const nameBoards=(()=>{
 const r=localRandom(195254);
 let atlas=canvasMap(1152,384,(g,W,H)=>{
   const words=['出 発','潮 １','潮 ２','潮 ３','潮 ４','終 点'];
   for(let i=0;i<6;i++){
     let x=i%3*384,y=(i/3|0)*192;
     g.save();g.translate(x,y);g.beginPath();g.rect(0,0,384,192);g.clip();
     g.fillStyle='#cdcdbf';g.fillRect(0,0,384,192);
     g.lineWidth=5;g.strokeStyle='#484735';g.strokeRect(7,7,370,178);
     g.fillStyle='#191e1a';g.font='900 136px "Yu Gothic",Meiryo,sans-serif';
     g.textAlign='center';g.textBaseline='middle';g.fillText(words[i],192,106,316);
     for(let j=0;j<2500;j++){
       let side=r()<.5?r()**3:1-r()**3;
       g.fillStyle=j%3?'rgba(109,71,42,.23)':'rgba(240,230,209,.19)';
       g.fillRect(r()*384,192*side,1+r()*4,1+r()*6)
     }
     g.restore()
   }
 });
 atlas.minFilter=T.LinearMipmapLinearFilter;
 return mat(0xffffff,null,{map:atlas,shininess:16,specular:0x2d302a})
})();
const airlights=[];
const signalDome=new T.SphereGeometry(.215,40,13,0,TAU,0,Math.PI/2).rotateX(Math.PI*.5).scale(1,1,.329);
function signalGlass(p,col,par){
 const m=new T.MeshBasicMaterial({color:col,toneMapped:false});
 m.customProgramCacheKey=()=>'refractor';
 m.onBeforeCompile=s=>{
   s.vertexShader='varying vec2 facePos;\n'+s.vertexShader.replace('#include <begin_vertex>','\n#include <begin_vertex>\nfacePos=position.xy/.215;');
   s.fragmentShader='varying vec2 facePos;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
     float radius=length(facePos);
     float angle=radius*76.;
     float regular=1.-smoothstep(.81,5.68,fwidth(angle));
     float flutes=cos(91.31*facePos.x+.59*cos(19.*facePos.y));
     float ring=.09*sin(angle+1.05)+.053*sin(angle*1.98)+.077*flutes;
     float centre=.553+.668*exp(-7.6*radius*radius)+ring*regular;
     float falloff=1.-.66*smoothstep(.67,1.,radius);
     float lit=smoothstep(.279,.63,max(diffuseColor.r,diffuseColor.g));
     vec3 vitreous=diffuseColor.rgb*centre*falloff*mix(.76,1.59,lit);
     float fleck=exp(-dot(facePos+vec2(.342,-.321),facePos+vec2(.342,-.321))*35.);
     float skyShine=.19*fleck+.071*smoothstep(.931,1.,sin(angle))*smoothstep(.07,.84,-facePos.y)*regular;
     float dawn=pow(max(0.,1.-radius),7.);
     outgoingLight=vitreous+skyShine*vec3(.76,.834,.84)+lit*dawn*vec3(.37,.33,.22);
     #include <opaque_fragment>
   `)
 };
 const lens=mk(signalDome,m,par,false,false);lens.position.copy(p);return lens
}
function signalFrame(B,par,d,special){
 let q=here(d,3.79,2.76),at=(x,y,z)=>add(q,x,y,z),idx=d===342?5:signalDs.indexOf(d)+1;
 const rr=localRandom(1234+d),casing=0x363a35;
 let post=at(.744,-3.65,-.214),high=at(.744,1.233,-.214);
 B.tube(slate,post,high,.17,.117,0xebe3cd,13,.625,true);
 B.tube(moss,post,at(.744,-2.25,-.214),.196,.158,0x7c7648,12,.8);
 for(let k of [-2.28,-1.413,-.775,.732,1.061]){
   let r=k<-.96?.167:.144;
   B.tube(flaked,at(.744,k,-.214),at(.744,k+.08,-.214),r,r*.99,0x694834,13,.67);
   B.box(galv,at(.744,k+.04,-.064),.128,.092,.039,0x5c5e54);
   B.tube(galv,at(.744,k+.04,-.056),at(.744,k+.04,.012),.034,.032,0x8b8272,6,.5,true)
 }
 for(let y of [-.79,.777]){
   B.box(flaked,at(.376,y,-.206),.727,.092,.123,0x74776e);
   B.beam(galv,at(.716,y,-.17),at(0,y*.64,-.174),.047,.048,0x484339)
 }
 // A rolled black target board with a broad curved rim. Maintenance access
 // is from the side. The pole and cradle stay visible around the silhouette.
 B.box(opaque,at(0,0,-.058),.591,1.36,.385,0x42463f);
 const contour=[];
 for(let k of [1,-1])for(let j=0;j<=22;j++){
   let a=j*Math.PI/22;
   contour.push([k*.467*cos(a),k*(.387+.467*sin(a))])
 }
 for(let i=0;i<contour.length;i++){
   let [x,y]=contour[i],[u,v]=contour[(i+1)%contour.length];
   let a=at(x,y,.156),b=at(u,v,.156);
   let Q=B.get(flaked),id=Q.p.length/3,paint=C(0x454640);
   for(let p of [at(0,0,.156),a,b])B.vert(Q,p,paint,(p.x-q.x)*.75,(p.y-q.y)*.75);
   Q.i.push(id,id+1,id+2);
   B.quad(flaked,a,b,at(u,v,.103),at(x,y,.103),0x514e46,.26,.074);
   B.tube(galv,a,b,.009,.009,i%8?0x525249:0x7a684c,4)
 }
 for(let s of signs){
   let y=s*.31,o=(x,v,z)=>at(x,v+y,z);
   B.tube(flaked,o(0,0,.15),o(0,0,.257),.309,.286,0x4f504b,35,1.35,false);
   B.tube(opaque,o(0,0,.253),o(0,0,.324),.267,.247,0x111716,36,1,true);
   ring(B,galv,o(0,0,.326),.231,.016,0x635e51,34,Z);
   ring(B,flaked,o(0,0,.285),.267,.023,casing,34,Z);
   for(let n=0;n<8;n++){
     let a=(n+.5)*TAU/8,x=.287*sin(a),z=.287*cos(a);
     B.tube(galv,o(x,z,.19),o(x,z,.271),.019,.016,0x756d5b,6,.5,true)
   }
   // Arched shroud with a rolled hem, longest at the top of the glass.
   let last;
   for(let i=0;i<=26;i++){
     const a=(i/26-.5)*3.52;
     let x=sin(a),v=cos(a),rho=.253-.013*v;
     let A=o(.285*x,.286*v,.217),P=o(rho*x,.262*v,.476+.204*v);
     if(last){
       B.quad(flaked,last.A,A,P,last.P,tint(0x444642,.69+.54*v),.09,.474,i*.09,0);
       B.tube(galv,last.P,P,.009,.009,rr()>.77?0x755236:0x454c43,4)
     }
     last={A,P}
   }
 }
 B.branch(base,[at(.764,.88,-.365),at(.59,.84,-.31),at(.32,.516,-.29),at(.203,-1.23,-.257),at(.488,-1.62,-.226),at(.595,-1.56,-.162),at(.617,-2.87,-.128)],.021,.013,0x262821,5);
 for(let x of [.824,1.159])B.box(rust,at(x,-1.17,-.359),.029,4.46,.042,0xd9b698);
 for(let j=0;j<19;j++)B.tube(galv,at(.811,1.066-j*.247,-.36),at(1.178,1.066-j*.247,-.36),.015,.015,0x5b5749,5);
 B.tube(rust,at(0,-.768,.037),at(0,-1.178,.037),.046,.047,0xbca880,7);
 const id=idx;
 B.box(flaked,at(0,-1.016,.116),.564,.288,.046,0x7e6c51);
 B.quad(nameBoards,at(-.274,-1.151,.14),at(.274,-1.151,.14),at(.274,-.881,.14),at(-.274,-.881,.14),0xf4eff0,.326,.485,id%3/3+.0035,1.-((id/3|0)+1)*.5+.007);
 for(let s of signs)B.tube(galv,at(.235*s,-1.012,.132),at(.235*s,-1.012,.162),.013,.013,0x504639,6,.5,true);
 const p=at(0,-.31,.351),lens=signalGlass(p,0xff5440,par),glow=shine(par,add(p,-.034,0,.108),0xff361b,1.63,.56);
 const idle=signalGlass(add(p,0,.62,0),0x172321,par);
 let lamp={d,p,lens,idle,glow,used:!special,special};airlights.push(lamp);
 if(special)signals.push(lamp);
 else{lens.material.color.setHex(0x44291e);idle.material.color.setHex(0x70fdab);glow.position.y+=.62;glow.material.color.setHex(0x2eff86);glow.material.opacity=.351}
}
// Put the halo just in front of the rim, along the actual line of sight.
// The lit glass still depth-tests normally. The reflected view has a different
// eye position and therefore needs its own projection to avoid a clipped disc.
function seatHalos(eye){
 for(let lamp of airlights){
   const lens=lamp.used?lamp.idle:lamp.lens,halo=lamp.glow;
   const v=eye.position.clone().sub(lens.position),dist=v.length();
   if(dist<.1||lamp.live===false){halo.material.opacity=0;continue}
   v.multiplyScalar(1./dist);
   const front=smooth((v.z-.11)/.716);
   const far=smooth((dist-5.1)/10.5);
   halo.position.copy(lens.position).addScaledVector(v,min(.984,.413/max(.326,v.z)));
   halo.material.opacity=front*(lamp.special?(lamp.used?.272+.41*far:.438+.381*far):.239+.327*far);
   halo.scale.setScalar((lamp.used?1.51:1.78)+.89*far)
 }
}
