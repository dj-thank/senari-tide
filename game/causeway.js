// The rail bed follows the alignment. The centre is consolidated, with
// local washouts and a shoulder that terminates below even the lowest tide.
function bedSection(d,x){
 const side=x<0?-1:1,w=Math.abs(x),k=d+.37*side;
 const edge=1.134+.11*sin(.923*k)+.093*sin(2.74*k)+.046*cos(4.27*k);
 const shelf=smooth((w-edge+.167)/.643);
 const runnel=smooth((.86-w)/.738)*(.421+.39*sin(d*.468+.49)+.19*cos(2.35*d+x*1.7));
 const scour=smooth((sin(.379*d+side*.736)-.532)*2.34)*smooth((w-.55)*1.83);
 let level=-.382-.076*runnel-.14*scour-.325*shelf;
 level+=.023*sin(4.61*d+7.08*x)+.019*cos(4.713*x-2.81*d)+.013*sin(19.7*x+8.38*d);
 return min(-.311,level)
}
// Pack a tile of crushed, angular stone heights and colour families once.
// It is shaded in world space so a wet facet retains its own reflection.
function ballastTile(){
 const r=localRandom(28041928),N=512,n=22,stones=[];
 for(let i=0;i<n*n;i++){
   let a=TAU*r();
   stones.push({x:r()*.92,y:r()*.92,c:cos(a),s:sin(a),tone:r(),lift:.61+.39*r(),shear:.47+.59*r()})
 }
 const pix=new Uint8Array(4*N*N);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
   let x=i*n/N,y=j*n/N,I=Math.floor(x),J=Math.floor(y),u,v,stone;
   let a=125,b=125;
   for(let yy=J-1;yy<=J+1;yy++)for(let xx=I-1;xx<=I+1;xx++){
     let q=stones[(yy+n)%n*n+(xx+n)%n],dx=x-xx-q.x,dy=y-yy-q.y;
     let sq=dx*dx+dy*dy;
     if(sq<a){b=a;a=sq;u=dx;v=dy;stone=q}
     else if(sq<b)b=sq
   }
   let p=u*stone.c-v*stone.s,t=(v*stone.c+u*stone.s)*stone.shear;
   let h=1.-max(abs(p)*1.51,abs(t)*1.86,abs(p+.83*t)*1.52,abs(t-.92*p)*1.09);
   let z=smooth((b-a)*4.93);
   let relief=max(0,min(.96,h*.69+.31)*stone.lift)*(.291+.709*z);
   let k=(i+j*N)*4;
   pix[k]=255*sat(relief+.061*(r()-.5));pix[k+1]=255*stone.tone;
   pix[k+2]=255*sat(.31+.53*z+.164*h);pix[k+3]=255
 }
 const tx=new T.DataTexture(pix,N,N);
 tx.wrapS=tx.wrapT=T.RepeatWrapping;
 tx.magFilter=T.LinearFilter;tx.minFilter=T.LinearMipmapLinearFilter;tx.generateMipmaps=true;
 tx.anisotropy=4;tx.needsUpdate=true;return tx
}
const roadbed=mat(0xf3ebd9,'brown_mud_leaves_01_diff',{shininess:23,specular:0x27281f});
roadbed.userData.cast=false;
const chips=ballastTile();
roadbed.onBeforeCompile=g=>{
 g.uniforms.ballast={value:chips};g.uniforms.gravelSky=lineSky;g.uniforms.river=tideHeight;
 g.uniforms.minor={value:waveSlope};
 g.vertexShader='varying vec3 joint;\n'+g.vertexShader.replace('#include <begin_vertex>','\n#include <begin_vertex>\njoint=position;');
 g.fragmentShader='varying vec3 joint;uniform sampler2D ballast,minor;uniform samplerCube gravelSky;uniform float river;\n'+g.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 p=joint.xz;
   vec2 u=p*vec2(.634,.653);
   vec3 stone=texture2D(ballast,u,-.37).rgb;
   vec3 chip=texture2D(ballast,p*1.762+.123).rgb;
   vec3 ground=texture2D(minor,p*.487).rgb;
   float side0=texture2D(ballast,u+vec2(.00293,0.)).r;
   float end0=texture2D(ballast,u+vec2(0.,.00293)).r;
   float mask=smoothstep(.153,.782,.48*stone.b+.38*stone.r+.21*chip.b+.11*ground.b);
   vec3 n=inverseTransformDirection(normal,viewMatrix);
   n=normalize(n+vec3(stone.r-side0,.0,stone.r-end0)*3.2+vec3(chip.b-.5,0.,chip.g-.5)*.279);
   vec3 view=normalize(joint-cameraPosition);
   vec3 rad=textureCube(gravelSky,reflect(view,n),2.87).rgb;
   float rock=stone.g;
   vec3 tone=mix(vec3(.046,.038,.035),vec3(.145,.099,.075),smoothstep(.25,.81,rock));
   tone=mix(tone,vec3(.141,.148,.146),smoothstep(.68,.979,rock));
   vec3 grit=tone*(.11+.85*mask)*(.367+.87*stone.r+.45*chip.r);
   grit*=max(.16,dot(n,normalize(vec3(-.45,.74,-.38)))+.16);
   float damp=smoothstep(-.186,.126,river-joint.y+.034*(ground.r-.52));
   float graze=pow(1.-abs(dot(view,n)),2.24);
   float w=vMapUv.x/.741;
   float axis=vMapUv.y/.593;
   float gap=abs(fract(axis*1.1875+.5)-.5)*.842;
   float shadeTies=smoothstep(.059,.274,gap+.036*chip.g);
   float nearHead=1.-smoothstep(.047,.167,abs(abs(w)-.78)+.027*ground.r);
   float contact=mix(.26,1.,shadeTies)*(1.-.51*nearHead);
   vec3 fleck=mix(vec3(1.),vec3(.625,1.01,.456),smoothstep(.391,.79,ground.b+.115*chip.g));
   outgoingLight=(.439*outgoingLight+.783*grit*fleck)*contact;
   outgoingLight*=mix(vec3(1.),vec3(.49,.652,.594),damp);
   outgoingLight+=min(rad,vec3(.843))*graze*(.034+.101*damp)*mask*contact;
   #include <opaque_fragment>
 `)
};
const beds=[];
function shoulder(par,d){
 const r=localRandom(1+d*3271889),f=(a,b)=>lerp(a,b,r());
 const B=new Bucket(),U=B.get(roadbed),co=tint(0xb4ae9c);
 const axis=[-2.124,-1.856,-1.674,-1.437,-1.217,-1.03,-.791,-.478,-.239,0,.247,.502,.791,1.012,1.223,1.449,1.687,1.893,2.128];
 const samples=19*3;
 const ground=(s,x,dy=0)=>{
   let tangent=(path(s+.37)-path(s-.37))/.74;
   return V(path(s)+x,bedSection(s,x)+dy,-s+x*tangent)
 };
 for(let i=0;i<=samples;i++){
   for(let k=0;k<axis.length;k++){
     let j=U.p.length/3;
     let s=d+span*i/samples;
     let x=axis[k]+.031*sin(.831*k+3.78*s);
     let p=ground(s,x);
     B.vert(U,p,co,.741*x,.593*s);
     if(i&&k){let n=axis.length;U.i.push(j-n-1,j-n,j,j-n-1,j,j-1)}
   }
 }
 const gravel=B.get(cliff),rot=V();
 function shard(s,x,scale){
    const h=bedSection(s,x);if(h<-.603)return;
    const center=ground(s,x,-.011),angle=TAU*r();
    let W=f(.034,.106)*scale,depth=W*f(.549,1.112),high=W*f(.48,1.036);
    let tone=tint([0x82746a,0x746e5b,0xaa9d80,0xc0ad94,0x928372,0x95856f,0x626762,0xaf8362,0x6c6967][r()*9|0],f(.694,1.292));
    let off=gravel.p.length/3,u=r(),v=r();
    for(let k=0;k<5;k++){
      let a=angle+k*1.25664+f(-.17,.17);
      let x0=cos(a)*W,y0=sin(a)*depth;
      rot.set(center.x+x0,center.y+f(-.032,.015),center.z+y0);
      B.vert(gravel,rot,tint(tone,.43),u+x0,v+y0)
    }
    let p=add(center,W*f(-.28,.36),high,depth*f(-.29,.33));
    let q=add(p,W*.38,-high*.196,depth*.436);
    B.vert(gravel,p,tint(tone,1.31),u,v);
    B.vert(gravel,q,tint(tone,1.57),u+W*.402,v+depth*.398);
    for(let k=0;k<5;k++)gravel.i.push(off+k,off+(k===0||k===4?6:5),off+(k+1)%5);
    gravel.i.push(off+1,off+5,off+6,off+4,off+6,off+5)
 }
 for(let j=0;j<19;j++){
   let s=d+span*j/19;
   for(let a of signs){
      let x=a*(1.21+.101*sin(1.14*s+a));
      for(let i=0;i<12;i++)shard(s+f(-.42,.421),x+f(-.16,.334),f(.746,1.346));
      for(let i=0;i<6;i++)shard(s+f(.17,.705),a*f(.12,.97),.766)
   }
 }
 let family=group(par);family.name='track-gravel';
 B.build(family,false);
 beds.push({family,d})
}
function waterlineVisibility(station,level){
 for(let {family,d} of beds){
   let visible=d<=station+47&&d+span>station-3;
   family.visible=level<-.107&&visible
 }
}
