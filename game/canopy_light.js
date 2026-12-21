// Sun visibility for the upper valley. The folded crowns are too far away
// for the moving shadow camera. Integrate optical thickness through their
// actual locations in sun space. Two height samples reconstruct soft shadows
// without a second shadow pass or a camera-dependent screen-space mask.
const solarLayers={value:null},treeMass=[];
function registerCrown(p,q,width,height,yaw,species){
 const main=step(p,q,.705),core=width*(species===5?.206:species===3?.258:.31);
 const phase=p.x*.743-p.z*2.82+height*.57;
 const density=species===5?.106:species===3?.123:.189;
 const u=cos(yaw),v=-sin(yaw);
 for(let j=-1;j<=1;j++){
    let offset=j*.228*width;
    let alt=main.y+height*(j===0?.077:.117*cos(phase+3.12*j));
    let x=main.x+offset*u+.104*width*sin(phase+j);
    let z=main.z+offset*v-.105*width*cos(.73*phase+2.14*j);
    treeMass.push([48+x+.5641*alt,48-z-.5385*alt,alt*.5,core*(j?.77:1.),density*(j?.74:1.)])
 }
}
function shadeUpperValley(){
 const W=128,H=512,S=W*H,n=20;
 let occlusion=new Float32Array(S*n);
 for(let [u,v,h,w,k] of treeMass){
   let layer=Math.floor(h),part=h-layer;
   let j=Math.max(0,Math.min(n-2,layer)),r=w+.47;
   for(let y=max(0,Math.floor(v-r));y<=Math.min(H-1,v+r);y++)for(let x=max(0,Math.floor(u-r));x<=Math.min(W-1,u+r);x++){
      let weight=max(0,1.-((x-u)**2+(y-v)**2)/(r*r));
      let amount=k*weight*(1.74-.74*weight);
      let ix=j*S+y*W+x;
      occlusion[ix]+=(1-part)*amount;occlusion[ix+S]+=part*amount
   }
 }
 treeMass.length=0;
 const data=new Uint8Array(n*S);
 for(let i=0;i<S;i++){
    let cover=0,x=i%W,y=i/W|0;
    for(let j=n-1;j>=0;j--){
       let offset=(j%5)*W+(j/5|0)*H*5*W;
       data[offset+5*W*y+x]=Math.round(255*Math.exp(-cover*.784));
       cover+=occlusion[i+j*S]
    }
 }
 const map=new T.DataTexture(data,5*W,4*H,ren.capabilities.isWebGL2?T.RedFormat:T.LuminanceFormat);
 map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true;solarLayers.value=map
}
const solarShader=`
 uniform sampler2D upperLight;
 float throughLayer(float layer,vec2 q){
   return texture2D(upperLight,(vec2(mod(layer,5.),floor(layer*.2))+q)*vec2(.2,.25)).r;
 }
 float openSkyAt(vec3 p){
   vec2 uv=(vec2(48.5+p.x,48.5-p.z)+vec2(.5641,-.5385)*p.y)/vec2(128.,512.);
   uv=clamp(uv,vec2(.004,.001),vec2(.996,.999));
   float h=clamp(.5*p.y,0.,18.999);
   float layer=floor(h);
   return mix(throughLayer(layer,uv),throughLayer(layer+1.,uv),fract(h));
 }
`;
