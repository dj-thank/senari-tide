// Single linear-light camera pass. The reticle, captions and instruments on
// the HUD are composited separately and never blurred by the virtual lens.
const deckCam=new T.OrthographicCamera(-1,1,1,-1,0,1),exposed=new T.Scene();
const floatTarget=ren.capabilities.isWebGL2&&ren.extensions.has('EXT_color_buffer_float');
// Test the exact floating attachment. MAX_SAMPLES is an upper limit for
// the context, not a guarantee that a half-float target supports MSAA.
function sceneSamples(){
 if(!floatTarget||compactGPU)return 0;
 const gl=ren.getContext();
 const allowed=fmt=>Array.from(gl.getInternalformatParameter(gl.RENDERBUFFER,fmt,gl.SAMPLES)||[]);
 const depth=allowed(gl.DEPTH_COMPONENT24);
 return allowed(gl.RGBA16F).filter(n=>n<=2&&depth.includes(n)).sort((a,b)=>b-a)[0]||0
}
const filmSamples=sceneSamples();
const filmPlane=floatTarget?new T.WebGLRenderTarget(1,1,{
 type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false,
 depthBuffer:true,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),samples:bootLight?0:filmSamples}):null;
const emulsion=new T.ShaderMaterial({
 uniforms:{lensTaps:{value:9},lamplight:{value:new T.Vector4(.5,.5,0,0)},pic:{value:filmPlane?.texture},depthMap:{value:filmPlane?.depthTexture},pixel:{value:new T.Vector2()},stamp:breeze,lens:{value:14}},
 vertexShader:`varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`
 varying vec2 q;uniform sampler2D pic,depthMap;uniform vec2 pixel;
 uniform float stamp,lens,lensTaps;uniform vec4 lamplight;
 float zval(vec2 p){return 7.995/(195.-texture2D(depthMap,p).x*194.959);}
 float luma(vec3 x){return dot(x,vec3(.241,.683,.076));}

 void main(){
   vec3 base=texture2D(pic,q).rgb;
   float depth=zval(q);float raw=luma(base);
   float rad=clamp(2.2+79./max(depth,2.),3.7,16.);
   vec2 dir=vec2(.836,.549);
   float ao=.0;
   vec3 veil=vec3(0.),acc=base;float weight=1.;
   float distanceToFocus=abs(1./max(depth,.54)-1./lens);
   float defocus=clamp(distanceToFocus*.932,.0,.84);
   for(int k=0;k<9;k++){
     if(float(k)>=lensTaps)break;
     float a=(float(k)+.71)*(.9783/lensTaps);
     vec2 p=q+dir*pixel*(1.1+rad*a);
     float zf=zval(p);
     float delta=(depth-zf)/max(depth,1.);
     float mask=(1.-smoothstep(.023,.23,delta))*smoothstep(.012,.057,delta);
     ao+=mask*(1.4-.86*a);
     vec3 light=texture2D(pic,p).rgb;
     float lum=luma(light);
     veil+=min(light,vec3(3.8))*smoothstep(.32,1.24,lum);
     vec2 stepV=dir*pixel*mix(.68,1.76,a)*(.38+defocus);
     vec3 tap=texture2D(pic,q+stepV).rgb;
     float agree=1./(1.+abs(luma(tap)-raw)*mix(1.44,.723,defocus));
     float contrib=agree*(.21+defocus*.28)*(9./lensTaps);
     acc+=tap*contrib;weight+=contrib;
     dir=mat2(-.7374,.6755,-.6755,-.7374)*dir;
   }
   float shade=1.-.42*min(.43,ao/lensTaps)*(1.-smoothstep(6.,22.,depth));
   vec3 val=mix(base,acc/weight,clamp(.66+defocus,.0,1.))*shade;
   float bright=luma(val);
   vec3 glow=veil/lensTaps;
   val+=glow*.045;
   // Soft highlight shoulder, muted greens and a cool, open shadow toe.
   vec3 bal=mix(vec3(.925,1.007,1.086),vec3(1.056,1.008,.94),smoothstep(.028,.68,bright));
   val=mix(vec3(luma(val)),val,.898)*bal;
   val=val*1.02+vec3(.0031,.0044,.0049)*(1.-smoothstep(.026,.22,bright));
   val*=1.-.214*dot(q-.5,q-.5);
   // The beam narrows with distance. Foreground droplets, the launch
   // and distant clouds are outside its useful throw.
   if(lamplight.z>.01){
     vec2 location=(q-lamplight.xy)*vec2(lamplight.z,1.);
     float length2=dot(location,location);
     float fade=smoothstep(1.48,3.74,depth)*(1.-smoothstep(14.,35.,depth));
     float beam=exp(-length2*17.62)*fade;
     float corona=exp(-length2*5.2)*fade;
     float cold=smoothstep(1.8,8.4,depth);
     float warm=smoothstep(.037,.246,val.r-val.b*.9);
     float flare=smoothstep(.693,2.16,max(max(val.g,val.r),val.b));
     float lit=max(warm,flare);
     vec3 shadows=mix(val,vec3(luma(val)),.245)*mix(vec3(.686,.827,.908),vec3(.456,.654,.916),cold);
     val=mix(shadows,val,lit);
     val+=val*(beam*1.622+.404*corona)*vec3(1.16,.877,.488);
     val+=vec3(.019,.014,.009)*(beam+.19*corona);
     val+=glow*.147;
   }
   if(lamplight.w>.001){
     float edge=dot(q-.5,q-.5);
     vec3 tint=mix(val,vec3(luma(val)),.176)*vec3(.905,1.081,1.018)+glow*.05;
     val=mix(val,tint*(1.-edge*.364),lamplight.w);
   }
   gl_FragColor=vec4(val,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   vec2 f=gl_FragCoord.xy+vec2(fract(stamp)*439.33,stamp*40.);
   float grain=fract(52.982*fract(dot(f,vec2(.06711056,.00583715))))-.5;
   gl_FragColor.rgb+=grain*(.008+.006*smoothstep(.02,.17,bright));
 }
 `,
 depthWrite:false,depthTest:false
});
fitGlass(emulsion);shutterGlass(emulsion);
mk(new T.PlaneGeometry(2,2),emulsion,exposed,false,false).frustumCulled=false;
let focusDist=11,focusTime=0;
function finishFrame(t,world=scene){
 advanceLens(t);if(state!=='go')strokeFront.w=0;
 if(!floatTarget){ren.render(world,cam);return}
 let w=ren.domElement.width,h=ren.domElement.height;
 // On a constrained card the multisampled floating colour and depth
 // surfaces dominate the working set. Release the old target with its
 // original sample count before allocating a cheaper one. Leave the HUD
 // at full resolution and keep the post-process identical.
 // One precompiled shader for all modes. Preserve the blur radius and
 // energy at lower sample counts instead of recompiling on a switch.
 emulsion.uniforms.lensTaps.value=mobileBudget()?(ql<.68?4:5):9;
 const samples=ql<.8?0:filmSamples;
 const changed=filmPlane.width!==w||filmPlane.height!==h;
 if(changed||samples!==filmPlane.samples){
   if(changed)filmPlane.setSize(w,h);else filmPlane.dispose();
   filmPlane.samples=samples;
   emulsion.uniforms.pixel.value.set(1/w,1/h)
 }
 let nearest=aftertide.showing?aftertide.focus:expressLine.showing?pursuit.focus():11;
 for(let b of bugs)if(b.live&&b.mesh.visible&&!b.soaked)nearest=min(nearest,b.mesh.position.distanceTo(cam.position));
 for(let f of flyOff)if(f.mesh.visible&&f.mode===3&&t-f.when<.391)
    nearest=min(nearest,f.mesh.position.distanceTo(cam.position));
 focusDist=lerp(focusDist,max(.92,nearest-.403),min(1,abs(t-focusTime)*10.5));focusTime=t;
 emulsion.uniforms.lens.value=focusDist;
 ren.setRenderTarget(filmPlane);ren.render(world,cam);ren.setRenderTarget(null);
 ren.render(exposed,deckCam)
}
