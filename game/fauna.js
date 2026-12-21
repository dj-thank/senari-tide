// 敵は全て架空の島の固有種。原型は立体のまま共有して個体ごとに関節を動かす。
const shellTex=canvasMap(512,512,(g,w,h)=>{
 g.fillStyle='#cac8b5';g.fillRect(0,0,w,h);
 for(let j=0;j<6060;j++){let x=rnd()*512,y=rnd()*512,size=pow(rnd(),9)*7+.2;
  g.fillStyle=pick(['#231d19b8','#5f4d39a8','#f3deb996','#462f1c68','#f6f6e990']);
  g.beginPath();g.ellipse(x,y,size*1.28,size*.91,0,0,TAU);g.fill()
 }
 for(let j=0;j<170;j++){g.strokeStyle='rgba(82,36,18,.18)';g.lineWidth=rnd()*1.8;let x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+11,y+23,x-1,y+116);g.stroke()}
 g.globalCompositeOperation='multiply';g.fillStyle='#ece3d3';g.fillRect(0,0,w,h)
});
shellTex.wrapS=shellTex.wrapT=T.RepeatWrapping;
const shellmat=mat(0xffffff,null,{map:shellTex,shininess:29,specular:0x54504a,bumpMap:shellTex,bumpScale:.017});
const spent=mat(0x372316,null,{map:shellTex});
const ruby=mat(0xff7e39,null,{emissive:0xff3a0a,shininess:23});
// 灯蛉. The division between the upper and lower eye is in local UV space.
// The dark pseudopupil is view dependent. Reflection is sampled from the actual riverbank.
const cuticle=canvasMap(768,384,(ctx,w,h)=>{
 ctx.fillStyle='#c7baa0';ctx.fillRect(0,0,w,h);
 let seed=16;let r=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
 for(let j=0;j<63000;j++){
   let a=r(),x=r()*w,y=r()*h,k=.36+pow(r(),12)*4;
   ctx.fillStyle=a<.41?'rgba(72,54,28,'+(.05+r()*.41)+')':a<.56?'#34241929':'#ffefc680';
   ctx.beginPath();ctx.ellipse(x,y,k,k*.72,.08,0,TAU);ctx.fill()
 }
 for(let j=0;j<2400;j++){
   let x=r()*w,y=r()*h;ctx.lineWidth=r()*1.2;ctx.strokeStyle=r()<.5?'#18080449':'#ffedac59';
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+3+r()*10,y+r()*2);ctx.stroke()
 }
});
cuticle.wrapS=cuticle.wrapT=T.RepeatWrapping;
const omm=canvasMap(1024,512,(g,w,h)=>{
 g.fillStyle='#50493a';g.fillRect(0,0,w,h);let u=1024/(v4.face?212:135),f=u*.8660254;
 for(let j=-1;j<h/f+1;j++)for(let i=-1;i<=(v4.face?215:135);i++){
   let x=(i+.5*(j&1))*u,y=j*f;
   let c=217+Math.floor(35*(.5+.5*sin(117.71*i+49.75*j)));g.fillStyle='rgb('+c+','+c+','+c+')';g.beginPath();
   for(let k=0;k<6;k++){let a=k*TAU/6+Math.PI/6;g.lineTo(x+u*(v4.face?.492:.51)*cos(a),y+u*(v4.face?.484:.51)*sin(a))}g.fill();
   g.fillStyle='#ffffffb0';g.fillRect(x-.89,y-.72,.89,.57)
 }
});
const specimen=mat(0xffffff,null,{map:cuticle,bumpMap:cuticle,bumpScale:.003,shininess:37,specular:0x37332d});
const carina=mat(0xffffff,null,{map:cuticle,bumpMap:cuticle,bumpScale:.007,shininess:18,specular:0x45403b});
const filaments=mat(0xfffcf1,null,{specular:0x554230,shininess:23});
const ocellus=mat(0x211d18,null,{specular:0xc0e1cf,shininess:100});
const insectSkin=mat(0xffffff,null,{map:omm,shininess:147,specular:0x28312b});
const arborealCube=new T.WebGLCubeRenderTarget(192,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,type:T.UnsignedByteType});
const envLens={value:arborealCube.texture},skyReturn={value:1};
function facet(f,mode){
 f.customProgramCacheKey=()=>mode;
 f.onBeforeCompile=s=>{
  s.uniforms.forest=envLens;s.uniforms.skyReturn=skyReturn;
  s.fragmentShader='uniform samplerCube forest;uniform float skyReturn;\n'+s.fragmentShader;
  if(mode==='eye'){
   s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`
    float breed=step(.65,vColor.g);
    float cell=clamp(diffuseColor.g,.076,1.);
    float r=vMapUv.y+.019*sin(34.*vMapUv.x)+.007*sin(90.*vMapUv.x)+.005*sin(99.*vMapUv.y+41.*vMapUv.x);
    vec3 dusk=mix(vec3(.48,.138,.026),vec3(.078,.214,.131),breed);
    vec3 dawn=mix(vec3(.115,.012,.008),vec3(.024,.055,.057),breed);
    vec3 mid=mix(vec3(.313,.231,.087),vec3(.17,.40,.176),breed);
    vec3 bottom=mix(vec3(.035,.024,.01),vec3(.006,.055,.041),breed);
    vec3 spectral=mix(bottom,mid,smoothstep(.13,.52,r));
    spectral=mix(spectral,dawn,smoothstep(.438,.548,r));
    spectral=mix(spectral,dusk,smoothstep(.584,.975,r));
    spectral*=.865+.085*sin(51.*vMapUv.x+8.*r)+.052*sin(vMapUv.x*335.+r*47.);
    diffuseColor.rgb=spectral*(.16+1.17*cell);
   `)
   .replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    vec3 vd=normalize(vViewPosition);
    float fres=clamp(dot(normal,vd),.001,1.);
    float pseudo=pow(max(dot(normal,normalize(vd+vec3(.08,-.144,.0))),0.),17.);
    diffuseColor.rgb*=1.-.89*pseudo;
    diffuseColor.rgb*=.52+.53*sqrt(fres);
   `);
  }
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 gaze=normalize(vViewPosition);
    vec3 reflectionDir=inverseTransformDirection(reflect(-gaze,normal),viewMatrix);
    vec3 jungleLight=textureCube(forest,reflectionDir,1.1).rgb;
    float grazing=1.-max(0.,dot(normal,gaze));
    float sheen=pow(grazing,3.);
    float topLight=smoothstep(-.23,.84,reflectionDir.y);
    outgoingLight+=jungleLight*skyReturn*${mode==='tibia'?'(.017+.148*sheen)':mode==='eye'?'(.077+.328*sheen)':'(.043+.267*sheen)'}*topLight*vec3(.9,1.,.98);
    outgoingLight+=diffuseColor.rgb*.096;
    outgoingLight+=vec3(.013,.011,.009)*sheen;
    #include <opaque_fragment>
   `)
   stackCuticle(s,mode)
 }
}
facet(insectSkin,'eye');if(v4.face)enamelEye(insectSkin);facet(specimen,'specimen');facet(carina,'thorax');facet(shellmat,'crab');facet(ocellus,'bead');
// Primary veins, corrugated cells, nodus, pterostigma, amber basal field.
const membrane=canvasMap(1536,384,(g,w,h)=>{
  let r=()=>rnd(),a=g.createLinearGradient(0,0,w,0);
  a.addColorStop(0,'#813915e3');a.addColorStop(.176,'#c9873244');a.addColorStop(.38,'#d6ba7820');a.addColorStop(.74,'#bdd0c520');a.addColorStop(1,'#c69a6038');g.fillStyle=a;g.fillRect(0,0,w,h);
  function vein(x,y,x1,y1,width,shade){
    g.strokeStyle=shade;g.lineWidth=width;g.beginPath();g.moveTo(x,y);g.lineTo(x1,y1);g.stroke()
  }
  let near=[],far=[];
  for(let i=0;i<=16;i++){
    let y=3+378*pow(i/16,1.47);
    for(let k=-1;k<=57;k++){
     let x=k*28+(i%2)*14+(r()-.5)*11;
     let b=sin(Math.PI*x/w)*sin(y*.0079);
     far[k]=[x,y+12*b*sin(.0051*x-i*.25)+(r()-.5)*min(10,2+i),.58+r()*.78];
    }
    if(i)for(let k=-1;k<56;k++){
      let [x,y,rw]=far[k],[q,z]=far[k+1],[u,v]=near[k];
      let major=[1,4,7,11,14].includes(i);
      vein(x,y,q,z,rw*(major?2.6:1.3),major?'#362718e0':'#291e12a0');
      if(k%2===0||i>6||r()<.56)vein(u,v,x,y,.75+rw*.61,'#241c119d');
      vein(u,v,u+5,v-1,.68,'#ffda8eab')
    }
    near=far;far=[]
  }
  g.fillStyle='#361307ec';g.beginPath();g.moveTo(1164,2);g.lineTo(1291,2);g.lineTo(1260,31);g.lineTo(1147,28);g.fill();
  vein(0,3,w,3,8,'#200f09ec');vein(0,380,w,380,3,'#361d12');vein(0,10,773,79,4,'#603d1b');vein(151,137,857,79,3,'#733719');vein(75,180,646,285,2.6,'#44270b')
});
function bugModel(index,quick=false){
 let g=group(null),b=quick?new DistantSkin():new Bucket(),fine=new Bucket(),near=group(g);near.name='setae';
 let ochre=index?0xd8ab5a:0xefaa4d,dorsal=index?0x254137:0x4d2414,edge=index?0xa57a41:0xc17938;
 const ink=0x201916,dark=0x342319,honey=0xb06123,copper=0xae6934;
 // One tapered, ribbed abdomen and the paired caudal appendages.
 let back=V(0,.014,-.26);
 for(let j=0;j<10;j++){
   let l=.196-.07*pow(j/9,4),r=.056+.040*Math.exp(-j*.54)+.024*pow(j/9,4),tip=add(back,0,.003+j*.002,-l);
   b.tube(specimen,back,tip,r,r*.856,dorsal,11,2.);
   b.tube(specimen,step(back,tip,.031),step(back,tip,.17),r*1.013,r*.993,edge,11);
   b.tube(specimen,back,step(back,tip,.07),r*1.038,r*1.044,ink,11);
   for(let s of signs)b.ell(specimen,add(step(back,tip,.51),r*.67*s,r*.547,0),[r*.28,r*.21,l*.335],j>6?ochre:edge,7,5);
   back=tip
 }
 for(let s of signs)b.branch(specimen,[add(back,s*.037,0,0),add(back,s*.042,.012,-.06),add(back,s*.029,.021,-.126)],.025,.006,ink);
 const tail=group(g);tail.name='abdomen';tail.position.set(0,.014,-.251);
 for(let piece of b.build(tail))piece.position.sub(tail.position);
 b.ell(carina,V(0,-.017,-.038),[.213,.205,.392],dorsal,21,14,null,.18);
 b.ell(specimen,V(0,.083,-.069),[.195,.154,.285],index?0x627652:0x925027,18,12);
 b.ell(carina,V(0,-.019,.209),[.156,.158,.19],dark,18,12);
 for(let s of signs){
  for(let j=0;j<4;j++){
   let z=.123-j*.092;
   let o=V(s*.155,.035,z);
   b.ell(carina,o,[.060,.16,.063],j===0?ochre:dorsal,9,8,new T.Euler(.36,s*.32,s*.26));
   b.branch(specimen,[add(o,s*.019,.111,.087),add(o,s*.059,.027,.033),add(o,s*.057,-.042,.007),add(o,s*.01,-.152,-.074)],.013,.005,j%2?ochre:copper,5)
  }
  if(edition.legs)for(let n=0;n<42;n++)rnd();
  else for(let j=0;j<3;j++){
    let z=.145-j*.181,root=V(s*.098,-.104,z);
    let knee=V(s*(.22+j*.105),-.252-j*.028,z+.102-j*.126);
    let pin=V(s*(.10+j*.112),-.415-.071*j,z+.374-.226*j);
    let toe=add(pin,-s*(.049+j*.013),-.055+.027*cos(j*2.8+s),.063);
    b.tube(specimen,root,knee,.032,.019,dark,8);b.tube(specimen,step(root,knee,.295),step(root,knee,.87),.030,.021,honey,8);
    b.ell(specimen,knee,[.024,.029,.026],ink,8,6);
    let lower=step(knee,pin,.73);lower.x+=s*.013;lower.z+=.013;
    b.tube(specimen,knee,lower,.016,.01,0x34241b,9);
    b.tube(specimen,lower,pin,.0105,.008,0x372019,7);
    for(let k=0;k<14;k++){
     let f=(k+.32)/14,q=f<.73?step(knee,lower,f/.73):step(lower,pin,(f-.73)/.27);
     fine.tube(filaments,q,add(q,-s*between(.021,.058),-.021,.039),.0021,.00022,0x41342a,3);
     if(k%2)fine.tube(filaments,q,add(q,s*.017,.017,.036),.0025,.00037,ink,3)
    }
    b.branch(specimen,[pin,step(pin,toe,.72),toe,add(toe,-s*.012,.025,.028)],.009,.0003,ink,6);
    b.ell(specimen,pin,[.011,.012,.018],0x6d4724,6,4)
  }
 }
 b.build(g);
 const neck=group(g);neck.name='head';neck.position.set(0,.024,.271);
 if(v4.face)insectHead(b,fine,index);
 else {
 // The forehead and clypeus overlap the two eyes as a single central mask.
 b.ell(carina,V(0,.026,.374),[.255,.176,.167],0x3d2614,21,16);
 for(let s of signs){
  let center=V(s*.133,.077,.453),rot=new T.Euler(.161,-s*.042,s*.327);
  b.ell(insectSkin,center,[.147,.196,.163],index?0x1aff21:0x65180c,37,27,rot);
  // A fine dark ridge along the rear edge of each compound eye.
  let last;for(let j=0;j<30;j++){
   let a=j*.102,r=V(s*.148*sin(a),.199*cos(a),-.011).applyEuler(rot).add(center);
   if(j)b.tube(specimen,last,r,.0055,.0055,0x492716,5);last=r
  }
 }
 const frons=index?0x96814b:0xc28b4a;
 b.ell(specimen,V(0,.132,.542),[.079,.060,.062],ink,20,12);
 // Rows run over the brow and the recessed suture of the clypeus.
 let profile=[
  [.158,.012,.047,ink],[.134,.051,.071,ink],[.108,.077,.090,0x5e3215],
  [.089,.115,.094,edge],[.067,.13,.109,frons],[.04,.13,.115,ochre],
  [.021,.128,.119,frons],[.012,.126,.11,0x9c622e],[.009,.124,.103,0x502a10],
  [.005,.125,.113,frons],[-.016,.128,.116,ochre],[-.052,.119,.113,frons],
  [-.071,.108,.105,honey],[-.078,.103,.098,0x422510],[-.086,.097,.101,0xa96f37],
  [-.108,.09,.099,0xa46b36],[-.128,.076,.091,0x5a3921],[-.152,.049,.068,ink],[-.155,.005,.026,ink]
 ];
 let head=b.get(specimen),N=36;
 for(let j=0;j<profile.length;j++){
  let [y,rx,rz,c]=profile[j];
  for(let m=0;m<=N;m++){
   let a=m*TAU/N,u=sin(a),v=cos(a),ix=head.p.length/3;
   let front=V(rx*u,y+(.014+.007*sin(j*.83))*u*u-.006*cos(4*a),.529+rz*v+.003*cos(5*a)+.003*cos(13*a+j*.55)+.0016*sin(27*a-1.4*j));
   b.vert(head,front,tint(c,(.8+.18*cos(2*a))*(1+.06*sin(m*3.6+j*2.3))),m/N,j*.041);
   if(m*j)head.i.push(ix-N-2,ix-N-1,ix,ix-N-2,ix,ix-1)
  }
 }
 b.ell(ocellus,V(0,.128,.606),[.014,.013,.012],tw,13,8);
 for(let s of signs){
  b.ell(ocellus,V(s*.043,.15,.593),[.011,.012,.011],tw,10,7);
  b.ell(carina,V(s*.049,-.135,.569),[.039,.036,.038],0x58361b,13,9,new T.Euler(0,s*.2,.4*s));
  b.ell(specimen,V(s*.074,.102,.592),[.012,.014,.017],ink,8,5);
  b.branch(specimen,[V(s*.074,.103,.594),V(s*.099,.144,.618),V(s*.134,.182,.652),V(s*.16,.203,.68)],.005,.00041,ink,6);
  for(let j=0;j<105;j++){
   let a=between(.012,1.62),p=V(s*.090*sin(a),-.12+.026*sin(a)+rnd()*.024,.528+.1*cos(a));
   fine.tube(filaments,p,add(p,s*between(.005,.029),between(-.034,-.011),between(.009,.034)),between(.0004,.00098),.00008,pick([0xc7a470,0xdebc80,0x472515]),3)
  }
  // Marginal bristles and the fine pile around the lower lip.
  for(let k=0;k<195;k++){
    let u=between(.12,2.58),a=rnd()*1.26,center=V(0,-.022,.523);
    let p=add(center,s*.141*sin(u)*cos(a),.135*cos(u)-.015,.108*sin(a));
    let q=add(p,s*between(.008,.033),.024*cos(u)-.009,between(.002,.019));
    fine.tube(filaments,p,q,.00058+rnd()*.00072,.000075,pick([0xcdb370,0x8f7248,0x5b3417]),3)
  }
 }
 }
 for(let part of b.build(neck))part.position.sub(neck.position);
 const pile=group(neck);pile.name='fringe';pile.position.copy(neck.position).negate();fine.build(pile,false);
 for(let s of signs){
  for(let j=0;j<172;j++){
   let h=between(-.16,.16),z=between(-.32,.13),x=.208*sqrt(max(.01,1-(h/.21)**2-(z/.398)**2)),p=V(s*x,h,z-.033);
   fine.tube(filaments,p,add(p,s*between(.012,.049),h*.156,-between(.007,.056)),.00131,.00017,pick([0x98662d,0xd0b078,0x553a2b]),3)
  }
 }
 b.build(g);fine.build(near,false);
 for(let s of signs)for(let back of [0,1]){
  let root=group(g);root.name='wing';root.position.set(s*.123,.162,back?-.098:.086);root.userData={s,back};
  // Shared geometry and per-animal exposure.
  mk(spanMesh(s,back),specimen,root,false,false)
 }
 return g
}
const models=[bugModel(0),bugModel(1)];
pairBugModels(models);
function insect(i,par){
 let b=models[i%2].clone();par.add(b);b.userData.variant=i%2;
 if(edition.legs)attachLegs(b);
 bindRange(b);
 b.userData.wings=b.children.filter(c=>c.name==='wing');b.userData.setae=b.children.find(c=>c.name==='setae');
 const a=b.userData;
 a.neck=b.getObjectByName('head');a.tail=b.getObjectByName('abdomen');a.pile=b.getObjectByName('fringe');
 a.silk=flightSilk();for(let w of a.wings)w.children[0].material=a.silk;
 a.hot=shine(a.neck,V(0,.111,.357),0xe78635,.31,.12);return b
}
function fly(b,t,seed){
 
 let dist=b.position.distanceTo(cam.position),near=dist<6.4;
 castRange(b,dist);
 b.userData.setae.visible=near;b.userData.pile.visible=near;
 if(edition.legs)flexLegs(b,t,seed,dist);
 wingDrive(b,t,seed,dist);insectPosture(b,t,seed,dist)
}
const swarm=group(),bugs=[];
for(let i=0;i<15;i++){let mesh=insect(i,swarm);mesh.visible=false;bugs.push({mesh,live:false,id:i,mark:V()})}
const titan=group(),legs=[],claws=[],marks=[];
function crust(){
 let B=new Bucket();
 const blood=0x623829,sand=0xd6b684,soot=0x2f231a,mott=0x925b35;
 B.ell(shellmat,V(0,0,0),[1.83,.972,1.36],0x614332,31,21,null,.48);
 B.ell(shellmat,V(0,.288,.324),[1.97,.68,1.29],0x73462b,34,18,null,.29);
 for(let j=0;j<16;j++){
   let a=j/15*Math.PI;
   B.tube(shellmat,V(cos(a)*1.81,.396,sin(a)*1.545),V(cos(a)*2.07,.608,sin(a)*1.75),.141,.003,0xb7753c,6);
 }
 for(let j=0;j<174;j++){
   let a=rnd()*TAU,k=rnd(),r=between(.023,.091);
   B.ell(shellmat,V(1.93*cos(a)*sin(k*1.47),.292+.688*cos(k*1.47),.322+1.26*sin(a)*sin(k*1.47)),[r,.74*r,r],pick([0xb38662,0x594929,0x452b1b,0xd8c385]),6,4)
 }
 for(let s of signs){
   B.ell(opaque,V(s*.543,.372,1.386),[.407,.221,.205],soot,16,9);
   B.tube(shellmat,V(s*.439,.41,1.45),V(s*.64,1.28,1.343),.133,.104,0xb38552,9);
   B.ell(ocellus,V(s*.635,1.286,1.346),[.151,.238,.136],0xccccaa,19,13);
   B.ell(shellmat,V(s*.616,1.135,1.335),[.14,.087,.146],0x826239,13,7);
   B.branch(shellmat,[V(s*.46,.53,1.476),V(s*.52,.83,1.464),V(s*.595,1.113,1.405)],.067,.023,0xd5b786,7);
   let prev;
   for(let i=0;i<46;i++){
    let f=i/45,p=V(s*(.068+1.822*f),.681+.093*cos(f*7.)-.049*sin(f*23),1.521-.711*pow(f,3.14));
    if(i)B.tube(shellmat,prev,p,.061,.064,i%3?0x825a36:0x937653,6);
    let w=.014+.025*(.5+.5*sin(i*431.));
    B.ell(shellmat,add(p,0,.044,.043),[w,.037,w],0xc29d64,6,4);
    prev=p
   }
   for(let i=0;i<7;i++){
    let u=i/6,root=V(s*(1.26+u*.69),.582-.08*u,1.11-u*.854);
    B.tube(shellmat,root,add(root,s*.253,.127,.156),.154,.001,0x9d7649,8);
    B.ell(shellmat,root,[.184,.16,.164],0x584632,8,5)
   }
   B.ell(shellmat,V(.39*s,-.134,1.23),[.59,.424,.337],0x481d10,15,10);
   for(let j=0;j<5;j++){
    let p=V(s*(.29+j*.111),-.057+j*.062,1.484);
    B.branch(shellmat,[p,add(p,s*.055,-.274,.224),add(p,-s*.18,-.521,.108)],.068,.017,0xb39267,7)
   }
   for(let j=0;j<4;j++){
    let g=group(titan);legs.push({g,s,j});g.position.set(1.17*s,-.163,.84-j*.54);
    let k=V(s*(1.49+.21*j),.71-.15*j,1.45-j*.964),mid=add(k,s*.93,-.79,.34),
        p=add(mid,s*.29,-2.32,.47);
    let b=new Bucket();
    b.tube(shellmat,V(),k,.278,.174,blood,10);b.ell(shellmat,k,[.237,.254,.246],sand,11,7);
    b.tube(shellmat,k,mid,.198,.127,mott,9);b.ell(opaque,mid,[.166,.151,.169],soot,9,7);let hinge=step(mid,p,.61);hinge.x+=s*.176;hinge.z+=.132;
    b.tube(shellmat,mid,hinge,.154,.091,sand,9);
    b.ell(shellmat,hinge,[.118,.134,.102],0x61402f,9,6);
    b.tube(shellmat,hinge,p,.09,.012,0x5a4633,9);
    for(let j=0;j<16;j++){
      let f=j/16,o=step(mid,hinge,f);
      b.tube(shellmat,o,add(o,-s*(.141+.133*f),-.081,.062*sin(j*2.11)),.018,.0008,0x603721,4);
      if(!(j%4))b.tube(shellmat,step(mid,hinge,f+.018),step(mid,hinge,f+.121),.166-.067*f,.163-.071*f,0xad8354,9)
    }
    for(let a=0;a<5;a++){
      let v=step(k,mid,a*.2);b.tube(shellmat,v,add(v,s*.28,.154,.049),.078,.003,0xb97835,6)
    }b.build(g)
   }
   let g=group(titan);g.position.set(1.23*s,-.192,1.128);g.scale.setScalar(s===1?1.12:.615);
   let b=new Bucket(),k=V(1.24*s,.147,1.076),q=V(s*1.61,.939,1.786);
   b.tube(shellmat,V(),k,.364,.261,0x8d3713,13);b.tube(shellmat,k,q,.31,.59,mott,14);b.ell(shellmat,k,[.353,.337,.325],sand,13,9);
   let section=b.get(shellmat);
   const slices=31;
   for(let v=0;v<=25;v++){
     let a=v*Math.PI/25,dr=sin(a),x=cos(a);
     for(let i=0;i<=slices;i++){
       let w=i*TAU/slices,u=dr*cos(w),h=dr*sin(w),ix=section.p.length/3;
       let radius=1.+.061*sin(7*w-1.4*a)+.02*sin(19*w+5.*a);
       let pos=add(q,x*s*1.033,.831*u*radius-.264*x+.1*u*x,.667*h*(.951+.081*x));
       let c=C(0x743620).lerp(C(0xb45b28),.48+.46*sin(w*2.4+a*1.89)).lerp(C(0xefd395),smooth(-.69*x-.37*u+.29));
       b.vert(section,pos,c,i/slices*2.2,v/25);
       if(v*i)section.i.push(ix-slices-2,ix-slices-1,ix,ix-slices-2,ix,ix-1)
     }
   }
   for(let i=0;i<46;i++){
    let u=i/45,x=(u*1.86-.93),pos=add(q,x*s,.716*sqrt(1.-x*x)-.223*x,.166);
    b.ell(shellmat,pos,[.036,.047,.048],i%3?0xd49f62:0x85542b,7,4)
   }
   b.branch(shellmat,new T.CatmullRomCurve3([q,add(q,-s*.812,.078,.15),add(q,-s*1.27,.336,.296),add(q,-s*1.38,.854,.266)]).getPoints(18),.416,.02,sand,13);
   for(let i=0;i<7;i++){let v=add(q,-s*(.59+i*.085),.278+i*.069,.14);b.tube(opaque,v,add(v,.028*s,.194,.02),.074,.015,0x7e4629,7)}
   let finger=group(g);finger.position.copy(add(q,0,.43,0));
   let n=new Bucket();n.branch(shellmat,new T.CatmullRomCurve3([V(),V(-.253*s,.786,.11),V(-.81*s,1.192,.184),V(-1.362*s,1.12,.218)]).getPoints(22),.359,.023,sand,16);
   n.build(finger);claws.push({g,finger,s});
   for(let i=0;i<50;i++){
     let a=rnd()*TAU,h=between(.13,.92),v=add(q,.94*h*sin(a),.754*h*cos(a),.642*sqrt(1-h*h)),r=rnd()*.045+.02;
     b.ell(shellmat,v,[r,r,r],pick([0xc58648,0xdba871,0x704020]),6,4)
   }
   b.build(g);vessel(g,add(q,.07*s,.069,.687),.298,s)
 }
 B.build(titan);vessel(titan,V(0,.177,1.629),.29,0);titan.visible=false
}
function vessel(p,v,r,s){
 let b=new Bucket();b.ell(ruby,v,[r,r*.89,r*.6],tw,17,11);ring(b,opaque,v,r,.028,0xffb74d,20,Z);let lit=b.build(p)[0];
 let a=shine(p,add(v,0,0,.239),0xff6720,1.92,.86);marks.push({par:p,v,r,s,hp:11,p:V(),glow:a,lit})
}
function rise(t,dist,y,age,hit=0){
 let d=dist+max(6.056,lerp(24.6,10.35,smooth(age/4.35))+1.17*sin(age*1.51)-3.71*hit);
 titan.position.copy(here(d,.816*sin(t*.847)*(1.-.87*hit),y-.6+2.17*smooth(age/2.65)+.154*sin(t*3.91)));
 titan.rotation.set(.052*sin(t*2.45),Math.atan2(cam.position.x-titan.position.x,cam.position.z-titan.position.z)+.083*sin(t*2.77),.081*sin(t*1.58));
 if(v4.boss)weighIn(t,age,y,hit);
 else for(let o of legs){let a=o.s+o.j*2.+t*4.13;o.g.rotation.set(.123*cos(a),.093*sin(a),.166*o.s*max(0,sin(a)))}
 for(let o of claws){o.g.rotation.set(-.26*hit+.12*sin(t*1.63+o.s),-.066*o.s*cos(t*2.75),o.s*(.107+.336*sin(t*1.87+o.s)+hit*.23));o.finger.rotation.z=-o.s*(.566+.415*sin(t*3.77))}
 if(v4.boss){
   animateClaws(t,age,hit);
   for(let a of claws){
     const u=smooth((age-.054*(a.s<0))/.836);
     a.g.rotation.z=lerp(-a.s*.298,a.g.rotation.z,u);
     a.g.rotation.x=lerp(.153,a.g.rotation.x,u)
   }
 }
 titan.updateMatrixWorld(true);for(let m of marks){m.p.copy(m.v).applyMatrix4(m.par.matrixWorld);m.glow.material.opacity=m.hp>0?(.88+.2*sin(t*5))*smooth((m.p.y-y+.046)/.31):0}
}
