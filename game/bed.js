// Opaque silt closes the channel all the way to the banks. Without it the
// transparent water mixes with the sky or the bottom cut of a cliff mesh.
const shoal=new T.ShaderMaterial({
 uniforms:{silt:{value:tex('brown_mud_leaves_01_diff')},chert:{value:tex('rock_pitted_mossy_diff')},wave:{value:waveSlope},seconds:breeze,river:tideHeight},
 side:T.DoubleSide,
 vertexShader:`
   varying vec3 site;varying float ridge;
   void main(){
     site=position;ridge=uv.x;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }
 `,
 fragmentShader:`
   uniform sampler2D silt,chert,wave;
   uniform float seconds,river;
   varying vec3 site;varying float ridge;
   void main(){
      vec2 p=site.xz;
      vec3 muck=texture2D(silt,p*.411).rgb;
      vec3 shale=texture2D(chert,p*vec2(1.07,1.39)+muck.rb*.12).rgb;
      float gravel=1.-smoothstep(1.08,1.74,abs(ridge)+.41*(muck.g-.18));
      vec3 ground=mix(muck,shale*vec3(.963,.88,.82),gravel);
      float depth=max(.0,river-site.y);
      float sun=exp(-depth*3.67);
      vec3 bounce=texture2D(wave,vec2(.27*p.x,.357*p.y)+seconds*vec2(.037,.024)).rgb;
      float flicker=pow(max(.0,1.-abs(bounce.r-bounce.g)*2.),3.5);
      float tie=abs(fract(-site.z*19./16.+.5)-.5);
      float shadow=gravel*(1.-smoothstep(.024,.27,tie));
      vec3 col=vec3(.011,.021,.017)+sun*ground*(.42+.48*flicker)*(.93-.68*shadow);
      gl_FragColor=vec4(col,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
   }
 `
});
// Shared with the toe solver. This is the continuous height field sampled
// by the bathymetry mesh, including the raised bed under the sleepers.
function bedDepth(r,w,offset){
  let m=smooth((abs(w)-1.28)/1.19);
  let y=-.565-.029*cos(w+3.3*r)-m*(.57+.21*sin(.77*w)+.176*sin(.55*r))+offset*.59*m;
  return m?min(-.557,y):y
}
function riverBedAt(x,z){
  let r=-z,v=x-path(r),off=0;
  for(let i=0;i<2;i++){
   const w=v-off;off=.094*sin(.83*r+3.*w)+.059*cos(.28*r-w)+.058*cos(2.38*r-1.24*w)
  }
  return bedDepth(r,v-off,off)
}
function channelFloor(){
 let rows=[-42,-13,-8.6,-6.1,-4.17,-2.63,-1.99,-1.64,-1.4,-1.21,-.78,0,.78,1.21,1.4,1.64,1.99,2.63,4.17,6.1,8.6,13,42];
 let bank=new T.BufferGeometry(),pts=[],uv=[],idx=[];
 for(let i=0;i<=741;i++){
    const r=-24+.625*i;
    for(let j=0;j<rows.length;j++){
      let w=rows[j];
      let offset=.094*sin(.83*r+3.*w)+.059*cos(.28*r-w)+.058*cos(2.38*r-1.24*w);
      let y=bedDepth(r,w,offset);
      let id=pts.length/3;
      pts.push(path(r)+w+offset,y,-r);uv.push(w,r);
      if(i&&j){
        let n=rows.length;
        idx.push(id-n-1,id-n,id,id-n-1,id,id-1)
      }
    }
 }
 bank.setAttribute('position',new T.Float32BufferAttribute(pts,3));
 bank.setAttribute('uv',new T.Float32BufferAttribute(uv,2));bank.setIndex(idx);
 bank.userData.indexRow=(rows.length-1)*6;
 return mk(bank,shoal,scene,false,false)
}
const riverFloor=channelFloor();
function bedReach(pos){
 // Limit the earth geometry to the area beneath this water patch, including
 // six metres behind the launch. Its upstream edge must never cross the fog.
 const g=riverFloor.geometry,k=g.userData.indexRow;
 const first=max(0,Math.floor((-pos.z+18.)*1.6));
 g.setDrawRange(first*k,116*k)
}
