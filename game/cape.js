// The coast seen from the last carriage. Everything except the horizon is
// in metres, in the carriage's accelerating reference frame. Short stretches
// are recycled once, at the far end of the fog, behind the island silhouettes.
function estuaryCoast(world,celestial){
 const R=localRandom(50370),mixR=(a,b)=>lerp(a,b,R());
 const waterline=-14.2,span=V(0,0,0);
 const sunward=new T.Vector3(.318,.139,-1).normalize();
 const clock={value:0},swell={value:0},light={value:1};
 const ball=new T.SphereGeometry(156,48,24);
 let atlas=tex('industrial_sunset_puresky_4k');
 const change={value:new T.Vector4(0,0,0,0)};
 const uniforms={weather:change,skyline:{value:atlas},golden:{value:sunward},phase:clock,current:swell,shade:light};
 const air=`
   uniform sampler2D skyline;
   uniform vec4 weather;
   uniform vec3 golden;
   uniform float phase;
   uniform float current;
   uniform float shade;
   varying vec3 ray;
   vec3 skyPatina(vec3 view,float soften){
     vec3 v=normalize(view);
     float azimuth=atan(v.x,-v.z)*.15915494+.5512;
     float latitude=asin(clamp(v.y*.862,-.9999,.9999))*.318309886+.484;
     vec3 cl=texture2D(skyline,vec2(azimuth,latitude),soften).rgb;
     float height=smoothstep(.015,.71,v.y);
     vec3 heat=mix(vec3(2.16,.736,.363),vec3(.528,.693,1.039),height);
     float mist=pow(1.-smoothstep(.0,.64,abs(v.y)),4.);
     float glare=max(0.,dot(v,golden));
     vec3 lum=pow(max(vec3(.00008),cl),vec3(1.46))*heat;
     float peach=pow(glare,6.)*.43;
     lum+=vec3(1.,.422,.133)*(.24*mist+.043+peach*mist);
     float bright=pow(glare,67.)*.28+pow(glare,653.)*.6+pow(glare,5610.)*.743;
     lum+=vec3(2.18,1.01,.383)*bright;
     lum+=vec3(7.8,5.8,2.22)*smoothstep(.999937,.999971,glare);
     if(weather.w>.5){
       float bank=smoothstep(.0,.59,v.y);
       float m=max(.001,dot(cl,vec3(.22,.70,.08)));
       float rim=pow(1.-smoothstep(.0,.29,abs(v.y)),2.);
       vec3 teal=mix(vec3(.128,.286,.336),vec3(.018,.089,.17),bank);
       vec3 blue=teal*(.29+2.74*pow(m,.95))+.06*rim;
       vec3 moon=vec3(.32,.51,.68)*pow(glare,51.)+vec3(1.6,2.1,2.5)*smoothstep(.99981,.999934,glare);
       vec3 copper=mix(vec3(.53,.342,.202),vec3(.062,.122,.156),bank);
       vec3 late=mix(lum*.85,copper*(.4+cl*1.56),.41);
       late+=vec3(1.9,.62,.18)*bright;
       vec3 surf=mix(blue*vec3(.29,.53,.78)+moon*.65,late,1.-weather.x);
       vec3 day=mix(vec3(.55,.827,.922),vec3(.055,.245,.442),bank)*(.31+1.69*m);
       day+=vec3(1.96,1.32,.581)*pow(glare,10.)+vec3(3.64,2.31,1.22)*bright;
       surf=mix(surf,day,weather.y);
       surf=mix(surf,blue+vec3(.85,.54,.24)*pow(glare,3.4)+vec3(2.2,1.4,.55)*bright,weather.z);
       lum=surf;
     }
     return lum*shade;
   }`;
 const vert=`
   varying vec3 ray;
   void main(){
     vec4 p=modelMatrix*vec4(position,1.);
     ray=p.xyz-cameraPosition;
     gl_Position=projectionMatrix*viewMatrix*p;
   }`;
 const dome=mk(ball,new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,uniforms,vertexShader:vert,
   fragmentShader:air+`
     void main(){
       gl_FragColor=vec4(skyPatina(ray,.22),1.);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`
 }),world,false,false);
 dome.renderOrder=-14;
 const sea=mk(new T.PlaneGeometry(314,198),new T.ShaderMaterial({
   uniforms,vertexShader:vert,side:T.DoubleSide,
   fragmentShader:air+`
    float hash21(vec2 p){
      vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
      p3+=dot(p3,p3.yzx+33.33);
      return fract((p3.x+p3.y)*p3.z);
    }
    float noise(vec2 x){
      vec2 f=fract(x),a=floor(x);
      f=f*f*(3.-2.*f);
      return mix(mix(hash21(a),hash21(a+vec2(1.,0.)),f.x),
        mix(hash21(a+vec2(0.,1.)),hash21(a+vec2(1.)),f.x),f.y);
    }
    float chop(vec2 p){
      float a=noise(p*vec2(.18,.36)+vec2(.125,-.165)*phase);
      vec2 w=p+vec2(1.06,.831)*a;
      return .31*a+.267*noise(w*vec2(.417,1.11)-phase*.254)+
             .164*noise(w*vec2(1.237,2.987)+phase*.37)+.088*noise(w*vec2(2.014,6.12)-phase*.632);
    }
    void main(){
      vec3 p=ray+cameraPosition;
      float farSea=smoothstep(23.,149.,length(ray));
      vec2 uv=p.xz;uv.y+=current;
      float e=.038+.112*farSea;
      float h=chop(uv);
      vec2 g=vec2(h-chop(uv+vec2(e,0.)),h-chop(uv+vec2(0.,e)))/e;
      vec3 n=normalize(vec3(g.x*.64,1.,g.y*.56));
      vec3 v=normalize(ray),w=reflect(v,n);
      vec3 env=skyPatina(vec3(w.x,abs(w.y),w.z),3.08);
      vec3 deep=mix(vec3(.011,.034,.053),vec3(.034,.128,.147),h+.11*n.z);
      float fr=pow(1.-max(dot(-v,n),.0),3.1);
      vec3 c=mix(deep*shade,env,.055+fr*.63);
      float l=max(0.,dot(w,golden));
      c+=vec3(3.7,1.87,.583)*pow(l,510.)*shade;
      float inShade=1.-smoothstep(.0,1.8,abs(p.x+6.)-2.08);
      c*=1.-.55*inShade;
      vec3 mistTone=mix(vec3(.535,.376,.26),vec3(.116,.249,.319),max(weather.x,weather.z));
      mistTone=mix(mistTone,vec3(.54,.702,.762),weather.y);
      c=mix(c,mistTone,smoothstep(30.,154.,length(ray))*.92);
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
 }),world,false,false);
 sea.rotation.x=-Math.PI*.5;sea.position.set(0,waterline,-80);
 // Long, tilted ridges. Each crown follows the actual crest, leaving a
 // rough, broken edge against the sky, even in the silhouettes at the back.
 const rock=mat(0xc39e7c,'rock_moss_set_01_diff_1k',{normalMap:tex('rock_moss_set_01_nor_gl_1k',true),normalScale:new T.Vector2(.87,.9),shininess:4});
 const canopy=mat(0xc2ba86,'moss_wood_diff',{shininess:4,specular:0x0c1510});
 const spray=mat(0xffffff,'canopy',{alphaTest:.346,shininess:3,specular:0x1d1b0f});
 function cedar(b,p,h){
    const id=Math.floor(R()*24);
    const w=h*mixR(.47,.87),f=mixR(-.43,.37);
    const col=tint([0x647046,0x67785e,0xa2a979,0xb9ac54,0x5a6942][Math.floor(R()*5)],mixR(.77,1.126));
    const peak=add(p,f*h,h*.908,h*mixR(-.17,.17));
    const root=add(p,0,-h*.41,0);
    b.tube(canopy,root,step(p,peak,.69),.021*h,.005*h,0x6a5140,4);
    for(let j=0;j<2;j++){
       const k=j*1.47+f,across=V(cos(k),0,sin(k));
       const end=peak.clone().addScaledVector(across,j?.122*w:0);
       const left=root.clone().addScaledVector(across,-.51*w);
       const right=root.clone().addScaledVector(across,.51*w);
       const uv=[id%6/6+.0008,Math.floor(id/6)*.25+.0014];
       b.quad(spray,left,right,end.clone().addScaledVector(across,.506*w),end.clone().addScaledVector(across,-.506*w),
               tint(col,.481),.1649,.247,...uv,col)
    }
 }
 const mountain=new Bucket();
 function crag(b,x,y,z,r,H,L,near,col){
    const salt=R()*TAU,tilt=R()-.55,rag=R()*5.56,count=near?27:16;
    let last=null;
    for(let j=0;j<10;j++){
       const u=j/9,a=u*1.42+.15,ring=[];
       for(let k=0;k<=count;k++){
          const f=TAU*k/count,n=cos(f),m=sin(f);
          const edge=.137*cos(f*3.+rag)+.178*cos(f*4+salt)+.056*sin(f*12.7+salt+u);
          const rr=(1.+edge+(.021+.078*u)*(R()-.5))*pow(max(0,cos(a)),.784)*(j===9?0:1);
          let h=(1.-.084*sin(f*6.2+rag+u*.83))*sin(a-.26)+(R()-.5)*.09;
          if(j===9)h=.99;
          const p=V(x+rr*n*r+tilt*r*u,y+h*H,z+m*L*rr+cos(u*1.67)*L*.11);
          if(k===count)p.copy(ring[0]);
          ring.push(p);
          if(j&&k){
             const b0=last[k-1],b1=last[k],c0=ring[k-1];
             const uv=near?.152:.061;
             const cl=sin(rag+f*2.9)*.052+R()*.029;
             b.quad(rock,b0,c0,p,b1,tint(col,.51+u*.45+cl),H*uv*.192,L*uv*.324,j*.415,k*.125);
          }
          if(j<4||j>8||k>=count)continue;
          const ridge=cos(f*3.217+salt+j*.281);
          if(R()>.43+ridge*.26&&j<7)continue;
          const h0=mixR(1.54,4.48)*(near?1.:1.36);
          cedar(b,add(p,0,-.17,0),h0);
          if(near&&j>=6){
             cedar(b,add(p,mixR(-.792,.792),-.42,mixR(-.68,.88)),h0*mixR(.649,1.49))
          }
       }
       last=ring
    }
 }
 // Distant capes are off centre to leave a luminous channel on the horizon.
 for(let s of signs){
    for(let j=0;j<12;j++){
       const a=1.45*j/12+.12+R()*.056,r=109+R()*18;
       const x=s*r*sin(a),z=-cos(a)*r;
       const h=(14.+abs(sin(a*7.14+1.2*s))*12.+R()*13)*(s===1&&j<4?.319:1.);
       crag(mountain,x,waterline-.41,z,10+R()*18,h,15+R()*8,false,0xb6a698)
    }
 }
 const skyline=mountain.build(world,false);
 const near=[];
 for(let j=0;j<9;j++){
   const s=(j%2?1:-1),R0=R(),par=group(world),b=new Bucket();
   const step=R()*13;
   for(let k=0;k<3;k++){
      const h=20.2+R()*19.11;
      crag(b,s*(.74*step+R()*12),waterline-1.8,3.55-k*12,5.6+R()*8.41,h*(1.14-.263*k),7+R()*6,true,0xa9afa6)
   }
   b.build(par,false);
   near.push({s,par,ease:mixR(-.34,.36),offset:218*j/9+R()*6,id:j,stand:R0*8})
 }
 function set(k,detail,speed,low,pass){
    clock.value=k;swell.value=speed;light.value=1-.536*low;
    dome.position.copy(cam.position);
    // The lookout faces back down the line. Place each outcrop by its
    // fixed metre post and let it recede into mist. Changing the points
    // must not make an island slide sideways in a single frame.
    for(let n of near){
       let q=(speed+n.offset)%218-28;
       const sector=speed-q;
       const canyon=.092+smooth((sector-271)/85)*(1.-smooth((sector-541)/77))*.671;
       let close=smooth((sector-94)/51)*(1.-smooth((sector-330)/71));
       close=max(close,canyon,.36+.36*sin(sector*.02124+n.ease*1.175));
       const h=max(.37,.919-n.stand*.034+(n.s===1?-.21:0));
       let side=55.-35.*close+n.stand;
       side+=n.s===1?14.:0;
       // At this range the last stacks blend with the horizon haze.
       n.par.visible=q<188&&q>-27;
       n.par.position.set(n.s*side,-14.2*(1-h),-q);
       n.par.scale.set(1,h,1)
    }
 }
 // Keep a separate reflection for this side of the island. A first
 // departure by rail never builds the forest cubemap. A transfer from
 // the river must not leave the jungle reflected in the bronze or eyes.
 const coastProbe=new T.WebGLCubeRenderTarget(96,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
 const vault=new T.Scene(),gulf=new T.CubeCamera(.21,169,coastProbe);
 const doppel=dome.clone(),mirror=sea.clone();
 doppel.position.set(0,2,0);gulf.position.copy(doppel.position);
 vault.add(doppel,mirror);
 const charcoal=new T.MeshBasicMaterial({color:0x72504a,side:T.DoubleSide});
 for(const part of skyline){
    if(part.material===spray)continue;
    mk(part.geometry,charcoal,vault,false,false)
 }
 let skyReady=false;
 function reflectSky(){
    if(!skyReady){
       const shade=light.value,shadow=ren.shadowMap.needsUpdate;
       try{
          light.value=1;ren.shadowMap.needsUpdate=false;
          gulf.update(ren,vault);skyReady=true
       }finally{
          light.value=shade;ren.shadowMap.needsUpdate=shadow
       }
    }
    envLens.value=coastProbe.texture
 }
 function resetProbe(){skyReady=false;coastProbe.dispose()}
 return {set,sea,sunward,sky:atlas,cedar,reflectSky,resetProbe,climate:change.value}
}
