// Distant canopy. Fixed, folded branch groups share a single texture containing
// 24 depth-shaded crowns with open forks and small sprigs. No camera-facing
// rotations; mirrors see the same branch angle, wind phase and light gaps.
const newStand=edition.grove&&study.get('grove')!=='4';
function cloudForest(){
 let atlas=tex('canopy');atlas.wrapS=atlas.wrapT=T.ClampToEdgeWrapping;
 atlas.minFilter=T.LinearMipmapLinearFilter;atlas.anisotropy=4;
 const m=new T.ShaderMaterial({
   uniforms:{upperLight:solarLayers,canopy:{value:atlas},valley:{value:fog.color},thicketClock:breeze},
   side:T.DoubleSide,vertexColors:true,
   vertexShader:`
    #include <clipping_planes_pars_vertex>
    uniform float thicketClock;
    varying vec3 crownColour;varying vec2 tile;varying vec3 wp;
    void main(){
      tile=uv;crownColour=color;wp=position;
      float gust=sin(.682*wp.x-.31*wp.z+1.8*thicketClock+.71*cos(wp.x*.17+wp.y*.29));
      float tip=fract(uv.y*4.);
      vec3 p=wp+vec3(.059,.024,-.018)*gust*tip*tip;
      vec4 mvPosition=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*mvPosition;
      #include <clipping_planes_vertex>
    }`,
   fragmentShader:solarShader+`
    #include <clipping_planes_pars_fragment>
    uniform sampler2D canopy;
    uniform vec3 valley;
    varying vec3 crownColour;varying vec2 tile;varying vec3 wp;
    void main(){
      #include <clipping_planes_fragment>
      float z=length(wp-cameraPosition);
      float remote=smoothstep(19.,65.,z);
      // Let very distant foliage blend into the tone of its branch while
      // retaining the larger openings, which still move with parallax.
      vec4 t=texture2D(canopy,tile,-.17+.866*remote);
      if(t.a<.284+.104*smoothstep(16.,61.,z))discard;
      vec4 groupTone=texture2D(canopy,tile,1.586+.27*remote);
      t.rgb=mix(t.rgb,groupTone.rgb,.39*remote*smoothstep(.102,.517,groupTone.a));
      float frond=fract(tile.y*4.);
      float windward=smoothstep(.35,.928,frond);
      float lichen=.5+.5*sin(wp.x*.817+wp.z*.661+1.9*sin(wp.z*.257+wp.y*.36));
      float damp=smoothstep(.01,.73,lichen);
      float density=.5+.5*sin(wp.y*.884+wp.x*.43+wp.z*.772+.623*sin(wp.z*1.121+wp.y*1.31));
      float thicket=smoothstep(.061,.98,.58*density+.29*lichen+.31*windward);
      float sun=.54+.46*sin(wp.z*.41+wp.y*.62+wp.x*.21+.63*sin(wp.y*.98+wp.x*.69));
      float pocket=.5+.5*cos(wp.x*.93-wp.z*.203+wp.y*.77);
      float upper=smoothstep(3.,21.,wp.y);
      float sunlit=openSkyAt(wp);
      vec3 direct=mix(vec3(.53,.667,.77),vec3(1.32,1.218,.921),sunlit);
      direct*=mix(vec3(.805,.934,.99),vec3(1.16,1.097,.939),damp);
      direct*=mix(.846,1.13,thicket);
      vec3 c=t.rgb*crownColour*(.501+.23*sun+.29*upper+.19*pocket)*direct;
      float dusk=clamp((.434-valley.g)*2.8,.0,.86);
      c*=mix(vec3(1.13,.93,.88),vec3(.53,.672,.82),dusk);
      float backlit=pow(max(0.,dot(normalize(wp-cameraPosition),normalize(vec3(-22.,39.,-21.)))),4.);
      float edge=(1.-t.a)*(.017+.067*upper)*(.47+.63*sunlit+.88*backlit);
      float branchLight=smoothstep(.038,.284,t.g)*sunlit;
      c+=vec3(.067,.078,.031)*windward*branchLight*(.17+.45*thicket+.79*backlit);
      c+=vec3(.041,.048,.051)*smoothstep(.174,.276,t.g)*sunlit*sunlit;
      c+=edge*vec3(.21,.26,.13);
      float thick=mix(.0094,.0149,dusk)*(1.024+.172*(1.-upper)-.069*thicket);
      // The wet air pools in the hollows. Keep a clean side-lit ridge.
      float airDepth=mix(1.,1.153+.064*(1.-upper)-.044*sunlit,remote);
      float haze=1.-exp(-z*z*thick*thick*airDepth*airDepth);
      vec3 air=valley*mix(vec3(.697,.815,.859),vec3(1.,1.,1.),smoothstep(25.,72.,z));
      gl_FragColor=vec4(mix(c,air,haze),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
 });
 m.userData.cast=false;return m
}
function strandTree(B,r,p,W,H,yaw,brightness,species,slant){
 const ix=(r()*4|0)*6+species,f=(a,b)=>lerp(a,b,r());
 let tones=[0xc7dfa8,0xbed4bd,0xe8e6c5,0xbbcea8,0xf9e993,0xb4d2c3,0xf7e2bd,0xc4e3bf];
 const col=tint(tones[r()*tones.length|0],brightness);
 let u=V(cos(yaw),0,-sin(yaw)),v=V(sin(yaw),0,cos(yaw));
 let tip=add(p,slant*H,H,f(-.108,.18)*H);
 registerCrown(p,tip,W,H,yaw,species);
 let X=(ix%6)/6+.00057,Y=(ix/6|0)*.25+.00086;
 let du=1/6-.00114,dv=.25-.00172;
 // Three non-coplanar folds let the outer branches sit behind the centre
 // of the crown, particularly obvious as the boat rounds the bend.
 let depth=W*f(.11,.23),twist=f(-.14,.14);
 const pts=(t,w,slope)=>[add(t,0,0,0).addScaledVector(u,-w*.5).addScaledVector(v,-depth*slope),
                         t,add(t,0,twist*W*.29,0).addScaledVector(u,w*.5).addScaledVector(v,-depth*(1.14-slope*.32))];
 const root=add(p,Math.sign(p.x-path(-p.z))*3.58,-2.94,0);
 const lo=pts(root,W,.54),fork=pts(step(p,tip,.345),W,.67),hi=pts(tip,W,1.);
 let top=tint(col,1.13),base=tint(col,.47);
 for(let j=0;j<2;j++){
   const shoulder=tint(col,.693);
   B.quad(highForest,lo[j],lo[j+1],fork[j+1],fork[j],base,du*.5,dv*.345,X+j*.5*du,Y,shoulder);
   B.quad(highForest,fork[j],fork[j+1],hi[j+1],hi[j],shoulder,du*.5,dv*.655,X+j*.5*du,Y+dv*.345,top)
 }
}
function hillHeight(h,d,side){
 const ridges=18.4+3.64*cos(d*.048-.72*side)+3.36*sin(.107*d+side*2.63)+2.33*cos(.029*d+2.5);
 return .271*h+.729*ridges
}
function canopyBand(B,x,d,h,radius){
 const side=x>path(d)?1:-1,r=localRandom((d*71+x*6237)|0),f=(a,b)=>lerp(a,b,r());
 emergent(B,side,d,h);
 let families=[0,2,2,4,4,0,1,1,3,0,5,4,2];
 const sample=()=>families[r()*families.length|0];
 // Interlocking shelves of shade over the bank, plus individual taller stems.
 for(let j=0;j<8;j++){
   let t=(j+f(-.4,.33))/8;
   let z=-d+f(-.61,.61),w0=radius*(1.05-.54*t*t);
   for(let k=0;k<7;k++){
     let rootZ=z+(k+r()-3.5)*1.59,stack=sin(.37*rootZ+side*1.31)*.67;
     let y=2.14+(h-4.83)*t+f(-1.44,.84)+stack;
     let inner=path(-rootZ)+side*(13.47+.92*stack+f(-.78,.56));
     let edge=x-side*(w0+f(-.91,2.82));
     let p=V(side*max(side*inner,side*edge),y,rootZ);
     let w=f(4.1,7.2),height=w*f(.82,1.38);
     let rot=-side*f(.18,1.07);
     strandTree(B,r,p,w,height,rot,(.79+.98*t)*f(.71,1.36),sample(),f(-.21,.14)*side);
     if((k+j)%3===0){
       let pp=add(p,-side*f(.14,1.64),f(-.23,.87),f(.2,.94));
       strandTree(B,r,pp,w*.67,height*.75,f(-.31,.31),f(.71,1.84),sample(),f(-.18,.16))
     }
   }
 }
 for(let j=0;j<22;j++){
   let a=TAU*r(),rho=sqrt(r())*radius*.85,w=f(3.3,7.49);
   let p=V(x+rho*cos(a),h-4.82-.21*rho+f(-1.29,.63),-d+rho*sin(a));
   strandTree(B,r,p,w,w*f(.81,1.33),f(-1.03,1.21),f(1.29,2.63),sample(),f(-.15,.16))
 }
 // Fringe stems project their side branches against the sky.
 for(let j=0;j<12;j++){
    let base=f(.31,.88),z=-d+f(-5,5),hgt=h*base;
    let p=V(x-side*radius*f(.69,1.19),hgt-3.68,z);
    let size=f(1.86,4.52);
    strandTree(B,r,p,size,size*f(1.09,1.86),f(-.91,.69),f(.88,1.75),r()<.57?5:3,f(-.19,.21))
 }
}
