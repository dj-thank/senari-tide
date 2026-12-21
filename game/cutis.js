// A local slope atlas for the wax layer, pits and abrasion on hard cuticle.
// RG = two derivatives of the same height field. B = sclerotisation / wear.
// A = clear wax retained on the crown. All random sources are isolated from
// the level generator. The texture wraps exactly, including the edge pits.
const waxFilm=(()=>{
 const n=512,n2=n*n,data=new Uint8Array(n2*4),r=localRandom(714831);
 const heights=new Float32Array(n2),wear=new Float32Array(n2),clarity=new Float32Array(n2);
 const id=(x,y)=>(x&511)+((y&511)<<9);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   let k=id(x,y),u=x*TAU/n,v=y*TAU/n;
   const wav=.48*sin(4*u+3*v)+.334*cos(3*v-5*u+.574*sin(3*u-4*v))+.139*sin(17*v+11*u);
   const ridge=sin(31*v+5.*sin(u)+1.86*sin(3.*u+4.*v)+.126*sin(23*u+v));
   const brush=.35*cos(113*v+4.01*wav+10*u)+.165*cos(69*v+5*wav+3*u);
   heights[k]=.014*(r()-.5)+.043*wav+.057*ridge+.023*brush+.013*sin(41*v+1.52*sin(3*u)+2*u);
   clarity[k]=.688+.174*wav+.073*ridge+.048*brush+.08*(r()-.5);
   wear[k]=.605+.097*wav+.054*ridge+.137*(r()-.5)
 }
 const pit=(x,y,dx,dy,angle,sign)=>{
   const sx=cos(angle),sy=sin(angle),rx=Math.ceil(dx+dy),ry=Math.ceil(abs(sy)*dx+dy);
   for(let j=-ry;j<=ry;j++)for(let i=-rx;i<=rx;i++){
     const k=id(x+i,y+j),u=(i*sx+j*sy)/dx,v=(j*sx-i*sy)/dy,l=u*u+v*v;
     if(l>1)continue;
     const q=(1-l);
     heights[k]-=sign*q*q*(.423-l);
     wear[k]-=q*(sign>0?.53:.139);
     clarity[k]=min(.983,max(.052,clarity[k]-.587*q+.24*smooth((l-.49)/.24)*q))
   }
 };
 for(let j=0;j<4327;j++){
   const a=r()*n|0,b=r()*n|0,g=.76+2.5*r()**2.2;
   pit(a,b,g*(1.+r()*.57),g*.86,r()*TAU,r()<.9?1:-.41)
 }
 for(let i=0;i<520;i++){
   const phi=(r()-.5)*.59+.071;
   pit(r()*n|0,r()*n|0,2.623+r()**2*20,.48+.791*r(),phi,.432+.21*r())
 }
 const encode=x=>Math.round(255*sat(x));
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const j=id(x,y);
    data[j*4]=encode(.5+1.68*(heights[id(x+1,y)]-heights[id(x-1,y)]));
    data[j*4+1]=encode(.5+1.68*(heights[id(x,y+1)]-heights[id(x,y-1)]));
    data[j*4+2]=encode(wear[j]);data[j*4+3]=encode(clarity[j])
 }
 const sheet=new T.DataTexture(data,n,n,T.RGBAFormat);
 sheet.wrapS=sheet.wrapT=T.RepeatWrapping;
 sheet.generateMipmaps=true;sheet.minFilter=T.LinearMipmapLinearFilter;sheet.magFilter=T.LinearFilter;
 sheet.anisotropy=4;sheet.colorSpace=T.NoColorSpace;sheet.needsUpdate=true;
 return {value:sheet}
})();

function stackCuticle(shader,mode){
 if(!['wax','blade','thorax','specimen','tibia'].includes(mode))return;
 const scale=mode==='blade'?1.32:mode==='tibia'?.954:mode==='thorax'?.728:1.0;
 const gloss=mode==='wax'?1.16:mode==='tibia'?.731:mode==='blade'?1.04:.827;
 shader.uniforms.roughWax=waxFilm;
 shader.vertexShader='varying vec3 fragmentShell;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\nfragmentShell=position;');
 shader.fragmentShader='varying vec3 fragmentShell;uniform sampler2D roughWax;\n'+shader.fragmentShader;
 shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    vec3 tissueN=normalize(normal);
    vec2 localSurface=vec2(fragmentShell.x+.744*fragmentShell.z,fragmentShell.y-.369*fragmentShell.z);
    localSurface*=${scale.toFixed(3)};
    vec4 sealWax=texture2D(roughWax,localSurface*vec2(1.67,2.01));
    vec4 exposedWax=texture2D(roughWax,mat2(.82,-.58,.58,.82)*localSurface*vec2(.546,.819)+vec2(.41,.63));
    vec2 slopes=(sealWax.rg-.5)*.164+(exposedWax.rg-.5)*.229;
    float relief=smoothstep(.213,.831,sealWax.a*.65+exposedWax.a*.52);
    float burrow=smoothstep(.109,.618,exposedWax.b*.46+sealWax.b*.54);
    // Resolve the local direction of the grain on each curved piece.
    // Regularise the derivatives where the face turns tangent to the ray.
    vec3 bandX=dFdx(-vViewPosition),bandY=dFdy(-vViewPosition);
    vec3 waxT=cross(bandY,normal),waxB=cross(normal,bandX);
    vec2 gradX=dFdx(localSurface),gradY=dFdy(localSurface);
    vec3 T0=waxT*gradX.x+waxB*gradY.x;
    vec3 T1=waxT*gradX.y+waxB*gradY.y;
    T0*=inversesqrt(max(dot(T0,T0),.000000000000015));
    T1*=inversesqrt(max(dot(T1,T1),.000000000000015));
    normal=normalize(tissueN+sign(dot(bandX,waxT))*(T0*slopes.x+T1*slopes.y));
    float filmWear=(.46+.54*burrow)*(.83+.16*exposedWax.b);
    float coat=${gloss.toFixed(3)}*filmWear*relief;
    diffuseColor.rgb*=filmWear*(.782+.374*sealWax.b);
    specularStrength*=.29+.756*coat;
 `).replace('vec3 jungleLight=textureCube(forest,reflectionDir,1.1).rgb;',`
    float polish=1.-smoothstep(.429,.921,coat);
    vec3 jungleLight=textureCube(forest,reflectionDir,.16+2.08*polish).rgb;
    vec3 waxPin=textureCube(forest,normalize(reflectionDir+.029*inverseTransformDirection(T1,viewMatrix)),.09).rgb*skyReturn;
    float skyHole=smoothstep(.206,.664,dot(waxPin,vec3(.264,.636,.1)));
    float normSlope=length(fwidth(tissueN));
    float bend=smoothstep(.014,.20,normSlope)*(1.-smoothstep(.19,1.1,normSlope));
    float gumLight=smoothstep(.021,.294,max(vColor.r,vColor.g));
    float streak=(.075+.875*skyHole)*coat*(.169+.83*gumLight);
    float razor=pow(max(0.,1.-abs(dot(tissueN,normalize(vViewPosition)))),2.493);
    // Restrain sky in recessed material. Polished edges receive a narrower,
    // more coloured image of the actual opening between the trees.
    jungleLight*=.084+.633*coat;
    outgoingLight*=.781+.161*filmWear;
    outgoingLight+=(.024+(.411*razor+.068*bend))*waxPin*streak*vec3(1.,.982,.93);
    outgoingLight+=vec3(.024,.010,.003)*exposedWax.a*(1.-burrow)*gumLight;
 `)
}
