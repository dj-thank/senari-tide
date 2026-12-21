// Diffuse daylight can be seen through the flooded booking hall. Reflections
// vary pane by pane from the same probe used by the river and wet track.
const glazing=mat(0x9fbbb4,null,{transparent:true,depthWrite:false,opacity:.52,shininess:84,specular:0x737563});
glazing.onBeforeCompile=g=>{
 g.uniforms.salt={value:waveSlope};g.uniforms.woods=lineSky;g.uniforms.datum=tideHeight;
 g.vertexShader='varying vec3 pane;varying vec2 edgeUV;\n'+g.vertexShader.replace('#include <begin_vertex>','\n#include <begin_vertex>\npane=position;edgeUV=uv;');
 g.fragmentShader='varying vec3 pane;varying vec2 edgeUV;uniform sampler2D salt;uniform samplerCube woods;uniform float datum;\n'+g.fragmentShader.replace('#include <opaque_fragment>',`
    float shade=.37+.56*diffuseColor.r;
    vec2 mapP=vec2(pane.x*.817+pane.z*1.2,pane.y);
    vec3 dirt=texture2D(salt,mapP*vec2(.7,.21)).rgb;
    vec3 rough=texture2D(salt,mapP*vec2(1.31,2.28)+.032*dirt.rg).rgb;
    vec3 nW=inverseTransformDirection(normal,viewMatrix);
    vec3 N=normalize(nW+vec3(dirt.g*.018,dirt.r*.03+.024*shade,rough.g*.018)+vec3(.041,.013,.027)*(shade-.312));
    vec3 V=normalize(cameraPosition-pane);
    float fres=pow(max(0.,1.-abs(dot(nW,V))),3.);
    vec3 mirror=textureCube(woods,reflect(-V,N),.62).rgb;
    float drain=1.-smoothstep(.0,.1,min(min(edgeUV.x,1.-edgeUV.x),min(edgeUV.y,1.-edgeUV.y))+.085*rough.r);
    float streak=smoothstep(.43,.721,dirt.b*.69+rough.b*.283+.16*dirt.r+.071*drain);
    float algae=1.-smoothstep(.224,.84,pane.y-datum+.271*dirt.b);
    vec3 film=mix(vec3(.032,.074,.069),vec3(.157,.169,.149),streak);
    outgoingLight=mirror*(.21+.74*fres)*shade*vec3(.874,1.,.93)+film*(.312+.497*rough.g);
    outgoingLight=mix(outgoingLight,vec3(.011,.022,.018),algae*.86);
    diffuseColor.a=clamp(.186+.796*fres+.39*streak+.184*drain+.291*algae,0.,.93);
    #include <opaque_fragment>
 `)
};
glazing.userData.cast=false;
const clapboard=wetTrees(mat(0xdad8ca,'weathered_planks_diff',{
 normalMap:tex('weathered_planks_nor_gl',true),normalScale:new T.Vector2(.531,.69),specular:0x2e3333,shininess:17}),'shed');
const woodenWall=clapboard.onBeforeCompile;
clapboard.onBeforeCompile=g=>{
 woodenWall(g);
 g.uniforms.salt={value:waveSlope};
 g.fragmentShader='uniform sampler2D salt;\n'+g.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 uvR=vec2(p0.z*.856+p0.x,p0.y);
   vec3 ageWood=texture2D(salt,uvR*vec2(.89,.175)).rgb;
   vec3 pores=texture2D(salt,uvR*vec2(2.521,1.156)).rgb;
   float highLine=smoothstep(.157,.421,p0.y+.13*ageWood.b-.071*pores.b);
   float rainMark=smoothstep(.406,.793,ageWood.b*.743+.352*pores.b+.095*pores.r);
   vec3 cured=outgoingLight*vec3(1.258,1.073,.891);
   cured*=.863+.271*pores.b-.302*rainMark;
   cured+=vec3(.016,.019,.017)*pores.r;
   outgoingLight=mix(cured*.3+vec3(.003,.009,.003),cured,highLine);
   #include <opaque_fragment>
 `)
};
function bookingWindow(B,u,x,z,size,y,rows,columns,damage,rng){
 const hh=rows*.414,ww=size/columns,sign=Math.sign(x);
 const frame=(a,b,c,w,h,f,tone)=>B.box(clapboard,u(a,b,c),w,h,f,tone,1.76);
 for(let k=0;k<=columns;k++){
  let thick=k===0||k===columns?.091:k===columns/2?.071:.038;
  frame(x+sign*.031,y+hh*.5,z+k*ww,thick*1.51,hh,thick,0xffe4bd)
 }
 for(let j=0;j<=rows;j++){
  frame(x+sign*.017,y+j*.414,z+size*.5,j===0?.189:.082,j===0?.086:j===rows?.069:.033,size+.065,0xe8caa6);
  if(j===rows)continue;
  for(let k=0;k<columns;k++){
    let h=y+j*.414+.006,edge=z+k*ww+.008;
    let a=u(x,h,edge),b=u(x,h,edge+ww-.012),c=u(x,h+.402,edge+ww-.012),d=u(x,h+.402,edge);
    let r=rng();
    if(r>=damage){
       B.quad(glazing,a,b,c,d,tint(0xd9ded8,.411+rng()*.536))
    }else if(r<damage*.69){
       // A few irregular remaining shards, inset behind the wooden frame.
       let j=rng()>.5,p=j?a:c,q=j?b:d,r1=j?d:b;
       let c1=step(p,q,.51+.366*rng()),c2=step(p,r1,.256+.589*rng());
       let notch=step(p,step(c1,c2,.42),.41);
       B.quad(glazing,p,c1,notch,c2,0xe2cbb5)
    }
  }
 }
}
