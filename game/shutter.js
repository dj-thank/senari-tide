// Integrate a short exposure of the nearest tumbling animal. Only the depth
// interval occupied by that animal, inside a projected capsule around its body,
// contributes to the exposure. No colour history, no extra draw pass.
const emptyStroke=()=>new T.Vector4(0,0,0,0);
const strokeFront=emptyStroke(),strokeRear=emptyStroke(),motionFront=emptyStroke(),motionRear=emptyStroke();
const strandP=V();
const exposeFlies=()=>{
  let best=4.55;
  strokeFront.w=0;
  if(state!=='go'||!floatTarget||ql<.68)return;
  cam.updateMatrixWorld();
  for(let a of flyOff){
    let k=a.mesh,z=k.position;
    if(!k.visible||t<a.when||a.contact||t-a.when>.49||a.mode===2)continue;
    const dist=z.distanceTo(cam.position);
    if(dist>best||z.z>cam.position.z-.26)continue;
    const valid=a.seenTime>=a.when&&t>a.seenTime&&t-a.seenTime<.084;
    if(!a.lastNose){a.lastNose=emptyStroke();a.lastTip=emptyStroke()}
    let span=Math.max(.001,t-(a.seenTime||0)),shutter=.0037/span;
    const probe=(amount,was,c,vel)=>{
      strandP.set(0,.035*k.scale.y,amount*k.scale.z).applyQuaternion(k.quaternion).add(z).applyMatrix4(cam.matrixWorldInverse);
      let depth=-strandP.z;
      strandP.z=min(-.28,strandP.z);strandP.applyMatrix4(cam.projectionMatrix);
      let x=.5+.5*strandP.x,y=.5+.5*strandP.y;
      let dx=(x-was.x)*shutter,dy=(y-was.y)*shutter;
      let lim=min(1.,.0142/max(.00001,Math.hypot(dx*cam.aspect,dy)));
      vel.set(dx*lim,dy*lim,0,0);
      was.set(x,y,depth,1);
      c.set(x,y,depth,k.scale.y*.651/max(.45,depth))
    };
    probe(.47,a.lastNose,strokeFront,motionFront);probe(-1.03,a.lastTip,strokeRear,motionRear);
    a.seenTime=t;
    if(!valid||strokeFront.z<.28||strokeRear.z<.22){strokeFront.w=0;continue}
    best=dist;
  }
};
function shutterGlass(shader){
 shader.uniforms.fore={value:strokeFront};shader.uniforms.aft={value:strokeRear};
 shader.uniforms.foreVel={value:motionFront};shader.uniforms.aftVel={value:motionRear};
 shader.fragmentShader=`uniform vec4 fore,aft,foreVel,aftVel;
 `+shader.fragmentShader.replace('float bright=luma(val);',`
   if(fore.w>0. && q.y>.161 && depth<5.38){
     vec2 stretch=vec2(pixel.y/pixel.x,1.);
     vec2 axis=(aft.xy-fore.xy)*stretch;
     vec2 delta=(focal-fore.xy)*stretch;
     float along=clamp(dot(delta,axis)/max(.0000021,dot(axis,axis)),0.,1.);
     float radius=mix(fore.w,aft.w*.65,along);
     float rangeMix=smoothstep(.0,.08,length(axis));
     vec2 displacement=mix(foreVel.xy,aftVel.xy,rangeMix*along);
     float span=length(displacement/pixel);
     float area=1.-smoothstep(.32*radius,radius,length(delta-along*axis));
     float gate=1.-smoothstep(.24,.91,abs(depth-mix(fore.z,aft.z,along)));
     float gain=area*gate*smoothstep(.94,5.4,span)*smoothstep(.161,.227,q.y);
     if(gain>.025){
       float shift=.63*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.315;
       vec3 bundle=val;float accumulated=1.;
       for(int j=0;j<8;j++){
          float unit=(float(j)-3.5+shift)/7.5;
          vec2 here=focal+displacement*unit;
          float dz=abs(zval(here)-depth);
          float carry=1.-.795*smoothstep(.026,.38,dz);
          vec3 tap=texture2D(pic,here).rgb;
          bundle+=min(tap,vec3(1.74))*carry;
          accumulated+=carry;
       }
       val=mix(val,bundle/accumulated,gain*.77);
     }
   }
   float bright=luma(val);`);
}
