// The outer slopes continue behind the near stand. Crown clusters are attached
// to the world and remain in place for the view from the water and the mirror.
const highForest=newStand?cloudForest():edition.grove?makeCrownMat():null;
function makeCrownMat(){
 let r=localRandom(1729413),f=(a,b)=>lerp(a,b,r());
 const atlas=canvasMap(1024,1024,g=>{
  for(let j=0;j<16;j++){
   g.save();g.translate((j%4)*256+128,Math.floor(j/4)*256+131);g.beginPath();g.rect(-126,-129,252,252);g.clip();
   const width=f(.84,1.06),top=f(.71,.96),lean=f(-.28,.32);
   function daub(x,y,w,h,v){
    const a=max(12,min(252,v))|0;
    g.fillStyle='rgb('+a+','+a+','+a+')';g.beginPath();g.ellipse(x,y,w,h,lean*.5+sin(x+1.5*y)*.92,0,TAU);g.fill()
   }
   let bunch=[];
   for(let h=0;h<97;h++){
    let theta=TAU*r(),a=sqrt(r()),x=93*width*a*cos(theta),y=91*top*a*sin(theta)-sqrt(max(0,1.-a*a))*10;
    let size=f(.48,1.21)*(1.19-.49*a);
    bunch.push({x:x+lean*y,y,size,light:f(.72,1.32)})
   }
   for(let {x,y,size} of bunch)daub(x,y+10,21*size,17*size,57-y*.19);
   bunch.sort((a,b)=>b.y-a.y);
   for(let {x,y,size,light} of bunch){
    let v=light*(114-.49*y-.092*x);
    daub(x,y,21*size,15*size,v*.58);
    for(let i=0;i<29;i++){
     let a=TAU*r(),d=sqrt(r()),px=x+size*d*27*cos(a),py=y+size*d*22*sin(a),b=light*(99-.53*y-.08*x)+.68*(y-py);
     daub(px,py,6*size,5.3*size,b*f(.53,1.07));
     for(let t=0;t<7;t++)daub(px+f(-11,11)*size,py-f(-6,14)*size,f(.85,3.13)*size,f(.64,1.55)*size,b*f(.78,1.43))
    }
   }
   g.restore()
  }
 });
 atlas.anisotropy=2;
 let m=new T.MeshBasicMaterial({map:atlas,vertexColors:true,side:T.DoubleSide,alphaTest:.47});
 m.userData.cast=false;return m
}
function slope(B,x,d,h,radius){
 if(newStand)return canopyBand(B,x,d,h,radius);
 const r=localRandom((d*71+x*6237)|0),f=(a,b)=>lerp(a,b,r()),side=x>path(d)?1:-1;
 const arr=[0x6d863f,0x546644,0x859d58,0x627446,0x759562,0x6e884a,0x586445,0x8a9655,0x608262];
 function tree(p,w,h,rot,bright){
  let tile=Math.floor(r()*16),u=V(cos(rot),0,-sin(rot)),axis=V(f(-.31,.32),1,f(-.19,.18)),q=p.clone().addScaledVector(u,-w*.5);
  let col=tint(arr[Math.floor(r()*arr.length)],bright);
  B.quad(highForest,q,q.clone().addScaledVector(u,w),q.clone().addScaledVector(u,w).addScaledVector(axis,h),q.clone().addScaledVector(axis,h),col,.248,.248,tile%4*.25+.001,Math.floor(tile/4)*.25+.001,tint(col,1.86))
 }
 for(let row=0;row<6;row++)for(let j=0;j<6;j++){
   let t=(row+r()*.65)/6,dx=radius*(.97-.51*t*t+f(.04,.31));
   let y=4.6+(h-7.1)*t+f(-2.04,1.16),z=-d+(j+r()-3)*1.82;
   let p=V(path(-z)+side*max(14.98+f(-.86,1.02),side*(x-path(-z))-dx),y,z);
   let w=f(3.15,5.89),l=w*f(.81,1.29);
   tree(p,w,l,-side*f(.22,1.05),f(1.02,1.64)*(.63+t*.75));
   if(j%2)tree(add(p,-side*f(.11,.69),f(-1.9,1.11),.34),w*.77,l*.83,f(-.69,.69),f(.97,1.76))
 }
 for(let k=0;k<21;k++){
   let a=TAU*r(),rad=sqrt(r())*radius*.77,w=f(3.37,6.45);
   let p=V(x+rad*cos(a),h-3.9-rad*.39+f(-.9,.62),-d+rad*sin(a));
   tree(p,w,w*f(.72,1.22),f(-1.17,1.17),f(1.12,2.33))
 }
}
if(edition.grove){
 let r=localRandom(97723),data=new Uint8Array(256*256);
 for(let j=0;j<data.length;j++)data[j]=r()*256;
 const cloud=new T.DataTexture(data,256,256,T.RedFormat);
 cloud.minFilter=cloud.magFilter=T.LinearFilter;cloud.wrapS=cloud.wrapT=T.RepeatWrapping;cloud.needsUpdate=true;
 sky.material.uniforms.backcountry={value:cloud};sky.material.uniforms.valley={value:fog.color};
 sky.material.fragmentShader=`
 varying vec3 d;
 uniform sampler2D backcountry;
 uniform vec3 valley;
 float noiseR(vec2 x){return texture2D(backcountry,x/256.).r;}
 float fft(vec2 p){
    return .50*noiseR(p)+.273*noiseR(2.07*p.yx)+.14*noiseR(4.21*p)+.087*noiseR(p.yx*8.48);
 }
 float crest(float h,float a){
   vec2 q=vec2(h,a);
   return .165*fft(q*5.7)+.053*fft(q*16.3)+.024*noiseR(q*87.)+.011*noiseR(q*318.);
 }
 void main(){
   vec3 v=normalize(d);
   float h=atan(v.x,-v.z),y=v.y;
   float sun=pow(max(0.,dot(v,normalize(vec3(-.33,.502,-.926)))),13.);
   vec2 p=vec2(h,y);
   float clouds=fft(p*vec2(5.3,9.4)+4.)+.127*fft(p*vec2(44.,91.));
   vec3 skyC=mix(vec3(.725,.832,.85),vec3(.125,.26,.36),smoothstep(.117,.735,y));
   vec3 c=mix(skyC,vec3(.92,.965,.968),smoothstep(.38,.78,clouds));
   c+=vec3(.794,.704,.46)*sun;
   float farHill=.144+crest(h,13.54)+.041*cos(8.5*h+1.);
   float midHill=.056+crest(h,35.86)+.046*sin(h*10.1-.45);
   float nearHill=-.032+crest(h,4.693)+.024*cos(18.2*h-.16);
   float leaf=fft(p*vec2(52.,82.))-.5;
   float light=.157*leaf+.143*(fft(p*173.)-.49)+.2*(fft(p*15.3)-.51);
   vec3 air=mix(valley,vec3(.74,.828,.787),.42);
   vec3 farC=mix(air,vec3(.211,.324,.326)+light,.52)+.116*sun;
   c=mix(c,farC,1.-smoothstep(farHill-.003,farHill,y));
   vec3 midC=mix(air,vec3(.083,.182,.153)+light,.654)+.084*sun;
   c=mix(c,midC,1.-smoothstep(midHill-.002,midHill+.001,y));
   vec3 closeC=mix(air,vec3(.047,.114,.075)+vec3(.83,1.,.78)*light,.806);
   c=mix(c,closeC,1.-smoothstep(nearHill-.002,nearHill+.001,y));
   c=mix(c,valley,.79*(1.-smoothstep(.032,.142,y)));
   gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`;
}
