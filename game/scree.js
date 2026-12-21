// Original CC0 rock meshes from Poly Haven, simplified in Blender to two
// densities. Stretched along the local bedding without distorting their UVs.
const torrentRock=wetTrees(mat(0xafaead,'rock_moss_set_01_diff_1k',{
 normalMap:tex('rock_moss_set_01_nor_gl_1k',true),normalScale:new T.Vector2(.94,.94),specular:0x202320,shininess:14
}),'scree');
const screeShapes=(()=>{
 const seq=/*SIZES*/;
 let words=new Int16Array(Uint8Array.from(atob('/*STONES*/'),v=>v.charCodeAt(0)).buffer),n=0;
 return seq.map(([nv,ni])=>{
   let verts=words.subarray(n,n+5*nv);n+=nv*5;
   let idx=words.subarray(n,n+ni);n+=ni;
   return {verts,idx}
 })
})();
function scree(B,p,id,w,h,depth,ax,out,ang,roll,tone=0xe2e5d3){
 // The second bank consists of the same six rocks with simplified topology.
 if(leanScenery&&id<6&&Math.max(w,h,depth)<1.48)id+=6;
 const {verts,idx}=screeShapes[id],q=B.get(torrentRock),offset=q.p.length/3;
 for(let i=0;i<verts.length;i+=5){
   const a=verts[i]/32767,c=verts[i+2]/32767,b=verts[i+1]/32767;
   const x=w*(cos(ang)*a+sin(ang)*c),z=depth*(cos(ang)*c-sin(ang)*a);
   const v=add(p,0,b*h+x*roll+.092*z,0).addScaledVector(ax,x).addScaledVector(out,z);
   B.vert(q,v,tint(tone,.27+.78*smooth(.54+b*.63)+.049*c),verts[i+3]/32767,verts[i+4]/32767)
 }
 const invert=ax.x*out.z-ax.z*out.x<0;
 for(let i=0;i<idx.length;i+=3)q.i.push(offset+idx[i],offset+idx[i+(invert?2:1)],offset+idx[i+(invert?1:2)])
}
// Pooled water cools the exposed fracture planes. Micro roughness and yellow
// moss follow the same patch across UV boundaries of neighbouring fragments.
function stainBank(material,mossGain){
 const wetPass=material.onBeforeCompile;
 material.onBeforeCompile=shader=>{
   wetPass(shader);
   shader.uniforms.fissures={value:tex('mossy_rock_diff')};
   shader.uniforms.siltNoise={value:waveSlope};shader.uniforms.rockProbe=lineSky;
   shader.fragmentShader='uniform sampler2D fissures,siltNoise;uniform samplerCube rockProbe;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec2 lateral0=vec2(.574*p0.z+.81*p0.x,.912*p0.y+.21*p0.x-.13*p0.z);
     vec3 earth=texture2D(fissures,lateral0*.433+vec2(.007,.092)).rgb;
     vec3 relief=texture2D(siltNoise,lateral0*.287+earth.rg*.12).rgb;
     vec3 scrape=texture2D(siltNoise,lateral0*vec2(1.29,2.82)).rgb;
     vec3 slime=texture2D(fissures,p0.xz*.613+p0.y*vec2(.17,.57)).rgb;
     float slope0=smoothstep(-.33,.82,normW.y);
     float wetLine0=smoothstep(.093,1.18,p0.y-datum+relief.b*.58+scrape.b*.14);
     float stain=smoothstep(.36,.716,.78*relief.b+.21*scrape.r+.09*slime.g+.204*slope0-.16);
     float organic=clamp(stain*wetLine0*`+mossGain.toFixed(3)+`,0.,.88);
     vec3 natural=mix(vec3(.947,.836,.726),vec3(.79,1.138,.448),organic);
     float reflectance=.68+.92*earth.g+.38*scrape.b;
     float ao0=mix(.67,1.13,slope0)*(.871+.24*relief.b);
     float sheen=pow(max(.0,1.-abs(dot(normal,normalize(vViewPosition)))),3.3);
     vec3 underlay=vec3(.025,.036,.032)*(.49+.61*relief.g);
     float lod0=dot(outgoingLight,vec3(.218,.712,.07));
     vec3 rock=outgoingLight/(1.+3.72*lod0);
     rock*=natural*ao0*reflectance*1.187;
     rock+=vec3(.47,.63,.17)*slime.g*organic*(.18+.17*scrape.g+.24*slope0);
     rock+=underlay*(.14+.33*smoothstep(.26,.69,earth.g+scrape.b*.51))*wetLine0;
     rock+=vec3(.051,.062,.063)*sheen*(1.-organic)*(.36+.81*scrape.g);
     // Water drains across several beds along the same seam. Narrow soot-dark
     // streaks join the beds but break up around dry protruding corners.
     vec2 runoff=vec2(.664*p0.x+.748*p0.z,p0.y);
     runoff.x+=.073*relief.r+.041*scrape.b+.164*sin(1.82*p0.y+.97*p0.x);
     vec3 cracks=texture2D(siltNoise,runoff*vec2(.62,.071)+.030*earth.gb).rgb;
     vec3 pockets=texture2D(fissures,vec2(.416*p0.x-.772*p0.z,.57*p0.y)+.048*cracks.rg).rgb;
     float seep=smoothstep(.36,.784,.52*cracks.r+.36*cracks.g+.28*relief.b-.04);
     float waterMark=seep*(.95-.71*slope0);
     vec3 crust=mix(vec3(.64,.597,.506),vec3(.72,.815,.671),organic);
     float sediment=clamp(.18+.35*scrape.r+.29*relief.b+.48*pockets.g,.168,1.);
     rock*=mix(.71,1.23,sediment)*mix(vec3(1.),vec3(.457,.557,.61),waterMark);
     rock=mix(rock,pockets*crust*.29+rock*.64,.4*wetLine0*(1.-waterMark));
     rock+=vec3(.014,.019,.021)*waterMark*sheen;
     // Along-strike bands of iron and the wet sheen of an exposed ledge.
     float layer=.5+.5*sin(19.43*p0.y+1.683*p0.z-2.447*p0.x+1.81*relief.g+1.45*scrape.g);
     float oxide=smoothstep(.31,.89,layer*.21+.45*relief.g+.21*scrape.g+.34*earth.g);
     float seam=1.-smoothstep(.03,.173,layer);
     float saltMask=(1.-organic)*(.44+.56*seep);
     rock*=1.-.39*seam*saltMask;
     rock=mix(rock,rock*vec3(1.81,.949,.615),clamp(oxide*saltMask,0.,1.));
     vec3 viewRay=normalize(p0-cameraPosition);
     vec3 skyStone=textureCube(rockProbe,reflect(viewRay,normW),1.71).rgb;
     float catchLight=smoothstep(.37,.77,.36*scrape.g+.31*cracks.b+.489*relief.b);
     float mineral=(.01+.074*sheen+.023*seep+.027*slope0);
     rock+=min(skyStone,vec3(1.42))*min(1.,saltMask+.124)*min(1.,catchLight+.156)*min(.23,mineral);
     outgoingLight=rock;
     #include <opaque_fragment>
   `);
 }
}
stainBank(torrentRock,1.43);
stainBank(basalt,.73);
stainBank(mossCap,1.66);
// Couple the dark stain and the wet meniscus to the six actual spillways.
// Only cliff rock is assigned this variant. The dry river-bank stones retain
// the original stone material and do not need these vertex attributes.
const spillMats=new Map();
function drippingLedge(m){
 if(spillMats.has(m))return spillMats.get(m);
 const material=m.clone(),wetKey=m.customProgramCacheKey();
 material.customProgramCacheKey=()=>'cascade-film-'+wetKey;
 material.onBeforeCompile=program=>{
   m.onBeforeCompile(program);
   program.uniforms.cliffTime=breeze;
   program.vertexShader='attribute vec2 rivulet;varying vec2 lipMask;\n'+program.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlipMask=rivulet;');
   program.fragmentShader='varying vec2 lipMask;uniform float cliffTime;\n'+program.fragmentShader.replace('#include <opaque_fragment>',`
     vec2 down=vec2(.887*runoff.x+.105*p0.z,.38*p0.y+.17*cliffTime);
     vec3 drip=texture2D(siltNoise,down+.13*scrape.rb+.057*earth.rg).rgb;
     float channel=smoothstep(.11,.84,lipMask.x+.48*(relief.g-.518)+.229*(drip.r-.417));
     float streaking=smoothstep(.367,.721,.41*cracks.b+.37*drip.b+.25*relief.r+.148*scrape.b);
     float reach=clamp(channel*(.643+.371*streaking)+.503*lipMask.y*streaking,.0,1.);
     // Fissures retain air. Thin water on the outer corner reflects sky.
     vec3 fineN=normalize(normW+.264*(drip-.5)+.18*(scrape.bgr-.5));
     vec3 wetMirror=reflect(viewRay,fineN);
     float crest=smoothstep(-.149,.489,wetMirror.y);
     vec3 mirrorCliff=min(vec3(1.72),textureCube(rockProbe,wetMirror,1.07).rgb);
     float sparkle=pow(max(.0,dot(wetMirror,vec3(-.361,.764,-.527))),29.);
     float breakage=smoothstep(.26,.797,.39*drip.g+.24*scrape.r+.37*relief.g+.114*earth.r);
     float lip=clamp(.058+.729*lipMask.y+.29*sheen,.0,1.);
     outgoingLight*=mix(vec3(1.),vec3(.46,.463,.489),reach);
     outgoingLight+=reach*lip*(mirrorCliff*crest*(.047+.349*breakage)+vec3(.538,.623,.666)*sparkle*breakage);
     #include <opaque_fragment>
   `)
 };
 spillMats.set(m,material);return material
}
function stampSpray(mesh,rows,strike,across,out){
 if(mesh.material!==basalt&&mesh.material!==mossCap&&mesh.material!==torrentRock)return;
 const g=mesh.geometry,pos=g.attributes.position;
 const wet=new Uint8Array(pos.count*2),track=[];
 // Sample each fork in world space, including the inclined side channel.
 for(let k=0;k<2;k++){
   const path=rows.map((row,j)=>{
     let u=k?row.l:row.x,p=strike(j,u),w=k?row.k:row.w;
     return {x:p.x,z:p.z,y:p.y,w:w*.52}
   });
   track.push(path)
 }
 for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
   let near=0,rim=0;
   for(let path of track){
     for(let j=0;j<path.length-1;j++){
       const a=path[j],b=path[j+1];
       if(y>a.y+.93||y<b.y-.78)continue;
       const h=sat((a.y-y)/max(.13,a.y-b.y)),px=x-lerp(a.x,b.x,h),pz=z-lerp(a.z,b.z,h);
       const u=px*across.x+pz*across.z,d=px*out.x+pz*out.z,L=lerp(a.w,b.w,h);
       const spread=smooth((L+1.13-abs(u))/1.114);
       const damp=spread*smooth((1.68-abs(d+.081))/1.36);
       near=max(near,damp);rim=max(rim,damp*smooth((.378-abs(y-a.y))/.31));
     }
   }
   wet[i*2]=Math.round(255*near);wet[i*2+1]=Math.round(255*rim)
 }
 g.setAttribute('rivulet',new T.Uint8BufferAttribute(wet,2,true));mesh.material=drippingLedge(mesh.material)
}
