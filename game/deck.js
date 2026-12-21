// 測量艇17号。水路図はゲームの地形関数から毎フレーム投影し、光点は敵の実座標を使う。
const fitting=metal(0xb7b9ad,44,{map:tex('rusty_metal_04_diff'),bumpMap:shellTex,bumpScale:.005,specular:0x95a3a2});
const lapis=metal(0x869c94,21,{map:shellTex,bumpMap:shellTex,bumpScale:.009,specular:0x506358});
const dies=metal(0xe7e2d3,56,{bumpMap:shellTex,bumpScale:.004,specular:0xb0bcb4});
salting(fitting,'railCap',.758);
salting(lapis,'enamel',.239);
salting(dies,'deckNickel',.693);
const rubber=mat(0x2a302e,null,{shininess:23,specular:0x292d2b});
const braidTex=canvasMap(256,512,(c,w,h)=>{
  const r=localRandom(2263);
  c.fillStyle='#725736';c.fillRect(0,0,w,h);
  for(let u=-1;u<9;u++)for(let n=-2;n<=18;n++){
    const x=32*u,y=n*32+(u%2)*3;
    let flip=(n+u)%2?1:-1;
    for(let pass=0;pass<2;pass++){
     let a=c.createLinearGradient(x-16,y-3,x+10,y+14);
     a.addColorStop(0,'#453929');a.addColorStop(.3,'#e1d5b4');a.addColorStop(1,'#8e8268');
     c.lineCap='round';c.lineWidth=pass?22:29;
     c.strokeStyle=pass?a:'#594937';
     c.beginPath();c.moveTo(x-flip*14,y-12);c.lineTo(x+flip*14,y+12);c.stroke()
    }
    for(let j=0;j<14;j++){
     const k=r()*16-8;c.lineWidth=.42+r()*.9;
     c.strokeStyle=u===3&&j===2?'#3f7082':r()>.5?'#30281f52':'#fff8dc68';
     c.beginPath();c.moveTo(x-flip*13+k,y-15-k*flip);c.lineTo(x+flip*13+k,y+12-k*flip);c.stroke()
    }
  }
});
braidTex.wrapS=braidTex.wrapT=T.RepeatWrapping;
const cord=mat(0xf0ead5,null,{map:braidTex,bumpMap:braidTex,bumpScale:.0027,shininess:6,specular:0x2e2820});
let scopeLamp,sendLed;
const deckFlash=new T.PointLight(0xffb26b,0,3.56,1.77);
deckFlash.position.set(.206,1.631,-1.456);scene.add(deckFlash);
const contacts=Array.from({length:12},()=>new T.Vector3(0,0,-2));
const sweepShader=new T.ShaderMaterial({
 uniforms:{tick:breeze,field:{value:new T.Vector3()},contacts:{value:contacts},fracture:{value:hullStrike.crazing},shock:hullStrike.alarm,gauze:envLens,sonar:{value:waveSlope}},
 vertexShader:`
 varying vec2 coord;varying vec3 view,drive;
 void main(){
  coord=uv;vec4 p=modelMatrix*vec4(position,1.);view=cameraPosition-p.xyz;
  drive=mat3(modelMatrix)*normal;
  gl_Position=projectionMatrix*viewMatrix*p;
 }
 `,fragmentShader:`
 uniform samplerCube gauze;uniform sampler2D sonar,fracture;uniform vec4 shock;
 uniform vec3 field,contacts[12];uniform float tick;
 varying vec2 coord;varying vec3 view,drive;
 float rim(vec2 p){return fract(52.982*fract(dot(floor(p),vec2(.06711056,.00583715))));}
 float river(float z){return 4.5*sin(z*.047)-5.3*sin(z*.022)+8.*sin(z*.0145)+1.3*sin(z*.11);}
 void main(){
   vec2 q=2.*coord-1.;float len=length(q);
   float grit=rim(vec2(floor(q.y*67.),floor(tick*51.)));
   vec2 gap=vec2(.0057,-.009);
   vec3 edgeChip=vec3(texture2D(fracture,coord-gap).a,texture2D(fracture,coord).a,texture2D(fracture,coord+gap).a)*shock.y;
   q.x+=shock.x*(grit-.51)*.31+.117*(edgeChip.x-edgeChip.z);
   float fuzz=rim(q*96.);
   vec2 p=q*(.973+.054*len*len);
   float radius=length(p);
   float bearing=atan(p.x,p.y);
   float trail=fract((tick*2.37-bearing)/6.2831853);
   float phosphor=.23+.86*pow(1.-trail,2.66);
   vec2 v=p*25.;
   float c=cos(field.z),s=sin(field.z);
   vec2 pt=field.xy+vec2(v.x*c+v.y*s,v.y*c-v.x*s);
   float cross0=pt.x-river(pt.y);
   float side=sign(cross0);
   vec3 flood=texture2D(sonar,pt*.189+vec2(.171,.5)).rgb;
   vec3 shoal=texture2D(sonar,vec2(pt.x*.094,pt.y*.071)+flood.rg*.04).rgb;
   float shape=.92*sin(pt.y*.158+1.72*side)+.54*sin(pt.y*.651+side*4.61);
   float edge=abs(cross0)-(7.927+shape+2.441*(shoal.b-.5)+.85*(flood.b-.5));
   float peak=1.-smoothstep(.05,.83,abs(edge)+.417*(flood.g-.5));
   float shore=1.-smoothstep(.15,1.978,abs(edge)+.81*(flood.r-.5));
   float clipper=smoothstep(.34,.78,.445*shoal.g+.37*flood.g+.419*fuzz);
   float buried=smoothstep(.12,3.24,edge)*(1.-smoothstep(4.86,17.,edge));
   float scattered=buried*smoothstep(.611,.763,.586*flood.b+.21*shoal.g+.267*fuzz);
   float wave=1.-smoothstep(.109,.459,abs(sin(.957*pt.y+side*pt.x*.63)));
   float fringe=buried*wave*smoothstep(.584,.889,shoal.b+.31*fuzz);
   float foam=peak*(.19+.711*clipper)+.447*shore*clipper+.33*fringe+.83*scattered;
   float echo=foam*phosphor;
   float rad=abs(fract(radius*4.+.5)-.5);
   float ring=1.-smoothstep(.009,.053,rad);
   float lines=1.-smoothstep(.004,.017,min(abs(p.x),abs(p.y)));
   float degree=1.-smoothstep(.073,.176,abs(fract(18.*bearing/3.14159+.5)-.5));
   float hatch=degree*smoothstep(.866,.91,radius);
   float hot=.0,track=.0;
   for(int i=0;i<12;i++){
     vec3 f=contacts[i];if(f.z<=0.)continue;
     vec2 dv=f.xy-v;
     float v1=exp(-dot(dv,dv)*.97);
     if(f.z>1.5)hot+=v1;
     else track+=v1;
   }
   float ray=exp(-trail*54.)*(1.-radius*.42);
   vec3 colour=vec3(.004,.017,.016)+.007*fuzz+vec3(.127,.843,.463)*(.116*ring+.068*lines+.192*hatch+.218*ray);
   colour+=mix(vec3(.207,.73,.279),vec3(.872,1.108,.276),smoothstep(.21,.846,foam))*echo;
   colour+=vec3(.107,.332,.156)*exp(-trail*23.)*smoothstep(.413,.726,shoal.r+.21*fuzz);
   colour*=.74+.213*phosphor;
   colour+=vec3(.75,1.86,.48)*track*(.8+.42*sin(8.*tick))+vec3(2.,.835,.167)*hot;
   colour+=vec3(.109,.986,.429)*(1.-smoothstep(.018,.051,radius));
   colour*=.918+.031*sin(coord.y*417.)+.037*rim(q*283.);
   colour*=1.-.79*smoothstep(.852,1.,radius);colour*=1.-.37*smoothstep(.39,.87,q.y+.13*q.x);
   vec3 n=normalize(normalize(drive)+vec3(q.x*.33,q.y*.43,0.));
   colour+=textureCube(gauze,reflect(-normalize(view),n),.94).rgb*(.029+.14*pow(radius,4.17));
   colour+=vec3(.051,.063,.054)*exp(-dot(q-vec2(-.43,.56),q-vec2(-.43,.56))*14.);
   if(shock.w>0.){
      float scan=.5+.5*sin(4.*tick+q.x*6.+q.y*2.23);
      float warn=(1.-smoothstep(.014,.065,abs(radius-.875)))*shock.z;
      colour*=1.-.81*shock.x*(.36+.64*grit);
      colour+=vec3(.73,.082,.012)*warn;
      colour*=1.-.653*edgeChip.x;
      colour+=vec3(.84,.94,.87)*(.297+.396*scan)*edgeChip.y;
      colour+=vec3(.29,.341,.37)*edgeChip.z;
      colour+=vec3(1.,.94,.83)*.224*shock.y*exp(-length(coord-vec2(.211,.682))*32.);
   }
   gl_FragColor=vec4(colour,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }
 `
});
function scanWaters(time,dist){
 if(!scopeLamp)return;
 let x=boat.position.x,y=-boat.position.z,dir=-boat.rotation.y;
 sweepShader.uniforms.field.value.set(x,y,dir);
 let n=0;
 for(let b of bugs)if(b.live&&n<11){
   let p=b.mesh.position,l=p.x-x,m=-p.z-y;
   contacts[n++].set(l*cos(dir)-m*sin(dir),m*cos(dir)+l*sin(dir),1)
 }
 for(let s of signals)if(!s.used&&s.live&&s.d-dist<25&&s.d>dist&&n<12){
   let l=s.p.x-x,m=-s.p.z-y;
   contacts[n++].set(l*cos(dir)-m*sin(dir),m*cos(dir)+l*sin(dir),2)
 }
 if(titan.visible&&n<12){
   let l=titan.position.x-x,m=-titan.position.z-y;
   contacts[n++].set(l*cos(dir)-m*sin(dir),m*cos(dir)+l*sin(dir),2)
 }
 while(n<12)contacts[n++].z=-1;
 const on=typeof ac!=='undefined'&&ac&&masterOn&&voiceUntil>ac.currentTime;
 sendLed.material.opacity=on?.73+.143*sin(28*time):.091;
 scopeLamp.material.opacity=.041+.063*smooth((level+.5)*2.)+.015*sin(time*2.);

}
function lineStock(B,points,r,shade=0xffffff){
 let spine=arcC(...points),L=spine.getLength(),steps=Math.ceil(L*27+points.length*1.22);
 const F=spine.computeFrenetFrames(steps,false),Q=B.get(cord),N=9;
 for(let j=0;j<=steps;j++){
   let v=j/steps,p=spine.getPointAt(v);
   for(let h=0;h<=N;h++){
      let a=TAU*h/N,w=r*(.977+.058*sin(a*3.-32.*L*v)),pt=p.clone().addScaledVector(F.normals[j],cos(a)*w).addScaledVector(F.binormals[j],sin(a)*w);
      const ix=Q.p.length/3;
      B.vert(Q,pt,tint(shade,.937+.082*cos(a*5.244-33.3*v)),h/N,v*L/(r*11.4));
      if(j*h)Q.i.push(ix-2-N,ix-1-N,ix,ix-2-N,ix,ix-1)
   }
 }
}

function outfitLaunch(B){
 const r=localRandom(662219),z=-2.745;
 moorLine(B);
 for(let s of signs){
   let c=V(s*.065,1.119,-2.885);
   B.tube(fitting,add(c,0,-.081,0),add(c,0,.026,0),.033,.031,0xb2ae8e,10,1,true);
   B.tube(dies,add(c,-.031,0,0),add(c,.041,0,0),.018,.012,0xb6ac9e,9,1,true);
   for(let j=0;j<11;j++){
    let q=j/15,x=s*(.065+1.46*sin(q*1.51)),k=-2.885+2.94*pow(q,1.615),p=V(x,.855-.154*q,k);
    B.ell(dies,add(p,.023*s,.009,.03),[.011,.009,.011],0x7b715e,7,5);
    if(j%3===0){
     B.tube(fitting,p,add(p,0,.076,0),.034,.026,0xc1ae93,8,1,true);
     B.tube(fitting,add(p,0,.236,0),add(p,0,.288,0),.024,.023,0x7f6650,8);
     B.ell(dies,add(p,-s*.019,.035,.01),[.012,.009,.011],0xe7daa8,8,5)
    }
    if(j>0&&j<10){
     let o=add(p,0,.265,.014);let tangent=V(s*cos(q*1.51)*2.21,-.154,4.749*pow(q,.615)).normalize();
     for(let f=0;f<8;f++){
        let a=o.clone().addScaledVector(tangent,(f-2.)*.018);
        B.ell(dies,add(a,s*(r()-.5)*.018,.004*(r()-.5),.002),[.002+.004*r(),.003+r()*.006,.004+.006*r()],0xb2b2a4,5,3)
     }
    }
   }
 }
 hullStrike.trace(B,2);
 // The masthead lamp has an annular glass lens, a ribbed cap and a protective cage.
 const lamp=V(.45,.784,-2.398);
 mooringGear(B,lamp);
 scopeLamp=shine(boat,add(lamp,0,.162,.126),0x90ffd3,.341,.148);
 const inst=group(boat),face=new Bucket();
 inst.position.set(-.636,1.108,-1.853);inst.scale.setScalar(.818);inst.rotation.set(-.266,.182,.024);surveyCradle(B,inst);hullStrike.seat(inst);
 // Rounded protective case, brackets and cable strain relief.
 face.box(lapis,V(0,0,-.051),.679,.427,.363,0xc5cdbe);
 face.box(lapis,V(0,0,-.055),.613,.491,.348,0xc6cdbd);
 for(let s of signs){
    face.box(fitting,V(s*.362,-.143,-.036),.038,.404,.093,0xb0a587);
    face.tube(dies,V(s*.329,-.023,-.036),V(s*.401,-.023,-.036),.069,.052,0x565c50,16,1,true);
    for(let v of signs){
       face.tube(lapis,V(s*.303,v*.211,-.225),V(s*.303,v*.211,.126),.035,.034,0xc5ccbf,11,1,true);
       face.tube(dies,V(s*.301,v*.199,.13),V(s*.301,v*.199,.156),.012,.012,0xa39377,6,1,true);
       face.box(rubber,V(s*.301,v*.199,.158),.013,.002,.002,0x2d382a)
    }
 }
 face.box(fitting,V(.006,-.364,-.062),.778,.041,.21,0x989b86);
 face.box(rubber,V(-.047,0,.129),.411,.408,.035,0x514c4b);
 for(let j=0;j<13;j++)face.box(rubber,V(-.24+j*.04,.248,-.07),.021,.015,.179,0x282b26);
 const origin=V(-.046,.014,.181);
 face.tube(rubber,add(origin,0,0,-.042),origin,.209,.199,0x282c29,48);
 for(let [z,r,w,c] of [[-.014,.205,.013,0x82755f],[.004,.188,.011,0x333930],[.008,.171,.006,0x8e958b]]){
    turnedRing(face,z===.004?rubber:dies,add(origin,0,0,z),r,w,c,Z,82,10)
 }
 const scope=mk(new T.CircleGeometry(.174,64),sweepShader,inst,false,false);scope.position.copy(add(origin,0,0,.006));
 for(let j=0;j<4;j++){
   let p=V(.238,.121-.087*j,.15);
   face.tube(rubber,add(p,0,0,-.033),add(p,0,0,.026),.034,.032,0x1d231d,17,1,true);
   face.tube(dies,add(p,0,0,.021),add(p,0,0,.036),.023,.022,j?0x69634d:0xa14f1a,15,1,true);
   face.beam(dies,add(p,0,-.003,.038),add(p,.013*cos(j),.017*sin(j),.038),.007,.004,0xfde5af)
 }
 for(let j=0;j<3;j++){
   let p=V(.201+.038*j,.183,.143);
   face.ell(dies,p,[.013,.013,.011],0x262a23,12,7);
   let led=ball(add(p,0,0,.009),.0087,j===0?0xf4943e:0x47745c,inst);
   if(j===0)sendLed=shine(inst,add(p,0,0,.024),0xff7133,.103,.092)
 }
 const nose=canvasMap(384,128,(g,w,h)=>{
   g.fillStyle='#273027';g.fillRect(0,0,w,h);
   g.strokeStyle='#9e9973';g.lineWidth=4;g.strokeRect(7,7,w-14,h-14);
   g.fillStyle='#efe3c6';g.textAlign='center';g.font='bold 51px monospace';g.fillText('SENARI 17',w/2,63,350);
   g.font='bold 31px "Yu Gothic"';g.fillText('島嶼測量局',w*.5,102)
   for(let i=0;i<400;i++){g.fillStyle='#08090766';g.fillRect(w*r(),h*r(),r()*8,r()*3)}
 });
 let badge=mk(new T.PlaneGeometry(.224,.073),new T.MeshPhongMaterial({map:nose,shininess:19}),inst,false,true);
 badge.rotation.x=-Math.PI/2;badge.position.set(.064,.252,.069);
 consoleDetails(face,inst,origin);
 face.build(inst,false);
 for(let j=0;j<3;j++){
    let p=V(-.374,.991-j*.042,-1.831);
    let wf=arcC(p,add(p,.074,-.041,-.058),add(p,.148,-.156-.027*j,.051),add(p,.167,-.185,.163),add(p,.131,-.213,.351));
    sliced(B,rubber,wf,u=>.012+j*.002,u=>C(j===1?0xa89b6c:0x766352),7,27,.962,0);
 }
}
