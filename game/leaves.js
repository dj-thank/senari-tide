// The wind is sampled in world space. Stems and tips move at different speeds.
const breeze={value:0},tideHeight={value:0};
let groveSeed=57191;
const noiseLeaf=()=>((groveSeed=Math.imul(groveSeed,1664525)+1013904223|0)>>>0)/4294967296,vr=(l,r)=>lerp(l,r,noiseLeaf());
function wetTrees(m,family,movement=0){
 m.customProgramCacheKey=()=>family;
 m.onBeforeCompile=s=>{
   s.uniforms.wTime=breeze;s.uniforms.datum=tideHeight;
   s.vertexShader='uniform float wTime; varying vec3 grovePosition;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vec3 anchor=(modelMatrix*vec4(position,1.)).xyz;grovePosition=anchor;
    float gust=sin(dot(anchor.xz,vec2(.41,.21))+wTime*1.43+.64*sin(wTime*.42+anchor.z*.58));
    float flutter=sin(anchor.x*4.19+anchor.y*3.8+wTime*4.1+anchor.z*2.36);
    transformed.xz+=vec2(.031,.013)*gust*`+movement.toFixed(3)+`;
    transformed.y+=.012*(.67*flutter+gust)*`+movement.toFixed(3)+`;
   `);
   let leaf=movement>0;
   if(leaf){s.uniforms.upperLight=solarLayers;s.uniforms.waxSlope={value:waveSlope}}
   s.fragmentShader=(leaf?solarShader+'uniform sampler2D waxSlope;\n':'')+'uniform float datum;varying vec3 grovePosition;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 p0=grovePosition;
    vec3 lightDirection=normalize(vec3(-.52,1.,-.61));
    vec3 normW=inverseTransformDirection(normal,viewMatrix);
    float align=max(0.,dot(lightDirection,normalize(p0-cameraPosition)));
    float rimLight=pow(align,6.);
    float border=1.-smoothstep(.0,.46,p0.y-datum);
    float mottled=.5+.5*sin(p0.x*.87+p0.z*.71+1.15*sin(p0.y*2.31+p0.z*1.91)+cos(3.49*p0.x+p0.z*3.06+.43*sin(p0.z*4.9)));
    float upper=smoothstep(.08,5.2,p0.y);
    float mottled2=sin(.45*p0.z+.59*p0.x+1.9*sin(.43*p0.y+p0.x*.24))*.5+.5;
    float air=.46+.24*mottled+.24*mottled2+.27*upper;
    outgoingLight*=air;
    `+(leaf?`
    float leafTrans=pow(max(0.,-dot(normW,lightDirection)),1.6);
    float vertical0=openSkyAt(p0);
    float porous=.38+.62*vertical0;
    float back=pow(max(.0,dot(normalize(p0-cameraPosition),lightDirection)),3.);
    vec3 hv=normalize(normalize(cameraPosition-p0)+lightDirection);
    vec3 roll0=texture2D(waxSlope,p0.xz*.629+p0.y*vec2(.513,-.84)).rgb-.5;
    vec3 wetN=normalize(normW+roll0*1.26);
    float wetSpec=pow(max(0.,dot(wetN,hv)),32.);
    float dried=smoothstep(.21,.81,.48+roll0.b+.51*roll0.g);
    float splitSky=pow(max(.0,reflect(normalize(p0-cameraPosition),wetN).y),5.7);
    float chlorophyll=clamp(.36*mottled+.228*mottled2+.42*upper+.31*leafTrans,.0,1.);
    vec3 ageTint=mix(vec3(.85,.971,1.03),vec3(1.172,1.087,.811),chlorophyll);
    float paleTip=smoothstep(.011,.27,diffuseColor.g);
    float crownAir=porous*(.37+.63*mottled2);
    outgoingLight*=ageTint*(.796+.19*porous);
    outgoingLight+=diffuseColor.rgb*(vec3(.23,.29,.114)*(.31+.69*upper)+vec3(1.04,.92,.43)*leafTrans*(.11+.99*rimLight)*(1.+.31*mottled))*(.41+mottled2*.727)*(.83+.28*crownAir);
    outgoingLight*=mix(vec3(.45,.55,.61),vec3(.93,1.00,.99),smoothstep(-.175,1.32,p0.y));
    outgoingLight+=vec3(.873,.934,.874)*wetSpec*(.041+.143*crownAir)*porous*(.09+.83*dried);
    outgoingLight+=vec3(.028,.046,.052)*splitSky*porous*(.13+.46*paleTip);
    outgoingLight+=diffuseColor.rgb*vec3(.657,.973,.187)*leafTrans*back*(.55+.67*vertical0);
    outgoingLight+=.031*vec3(.48,.69,.65)*pow(1.-abs(dot(normalize(vViewPosition),normal)),3.8)*(.42+.58*mottled);
    `:`
    float tideDamp=1.-smoothstep(-.33,.49,p0.y-datum+.094*sin(p0.z*14.32+p0.x*9.1));
    outgoingLight=mix(outgoingLight,outgoingLight*vec3(.28,.32,.26)+vec3(.002,.004,.003),tideDamp);
    outgoingLight+=vec3(.014,.025,.021)*tideDamp*pow(1.-abs(dot(normalize(vViewPosition),normal)),3.);
    `)+`
    outgoingLight*=1.-.48*border;
    #include <opaque_fragment>
   `);
 };
 return m
}
const leafSurface=(family,alb,alpha,nor,c,deflect)=>wetTrees(mat(c,alb,{alphaMap:tex(alpha,true),normalMap:tex(nor,true),normalScale:new T.Vector2(.44,.44),alphaTest:.395,shininess:11,specular:0x1e241c}),family,deflect);
const crown=leafSurface('grove','island_tree_01_leaves_diff','island_tree_01_leaves_alpha','island_tree_01_leaves_nor_gl',0xc2e2de,1.21);
const fern=leafSurface('filix','fern_02_diff_1k','fern_02_alpha','fern_02_nor_gl_1k',0xeefbe9,1.45);
const leaf=leafSurface('broad','calathea_orbifolia_01_diff_1k','calathea_orbifolia_01_alpha','calathea_orbifolia_01_nor_gl_1k',0xeef8eb,1.03);
const green=wetTrees(mat(0xa9c5b1,null,{shininess:11,specular:0x252c1d}),'reeds',.86);
const mature=wetTrees(mat(0xaea795,'island_tree_01_branches_diff',{normalMap:tex('island_tree_01_branches_nor_gl',true),normalScale:new T.Vector2(.87,.87),specular:0x292720,shininess:13}),'oldwood');
mature.userData.fineTwigs=true;
[cliff,trunk,bark,bank,moss,slate,wood,rust].forEach((m,i)=>wetTrees(m,'timber'+i));
const foliageRects=[[16,13,150,414],[166,14,345,403],[366,26,498,374],[526,47,671,357],[706,8,846,425],[12,635,191,1003],[218,582,363,1006],[420,602,593,1007]];
const fernRects=[[85,101,242,980],[314,20,477,809],[520,512,655,998],[716,106,878,942]];
const broadRects=[[27,9,439,458],[468,6,923,473],[22,502,448,963],[452,496,910,951]];
function leafUV(B,m,rect,a,b,c,d,low,hi,start=0,end=1,left=0,right=1){
 const u=rect[0]/1024,v=1-rect[3]/1024,w=(rect[2]-rect[0])/1024,h=(rect[3]-rect[1])/1024;
 B.quad(m,a,b,c,d,low,(right-left)*w,(end-start)*h,u+left*w,v+start*h,hi)
}
function stemLeaf(B,p,direction,r,width,shade,fold=false){
 const c=direction.clone().normalize(),end=p.clone().addScaledVector(c,r),off=V().crossVectors(c,V(vr(-.44,.44),1,vr(-.35,.35))).normalize().multiplyScalar(width);
 off.y+=width*vr(-.61,.61);
 const m=step(p,end,.486);m.y+=r*vr(.033,.169);let o=off.clone().multiplyScalar(vr(.74,1.06));o.y+=.27*width;
 const tag=foliageRects[Math.floor(noiseLeaf()*8)],bias=noiseLeaf();
 let baseCol=C(bias<.04?0xcab079:bias<.17?0x9de1d7:0xdafde9).multiplyScalar(shade);
 let col=baseCol.clone().multiplyScalar(vr(1.17,1.91));
 let a=p.clone().sub(o),b=p.clone().add(o),e=end.clone().add(off),f=end.clone().sub(off);
 // The alpha-tested atlas alone loses its petiole in the first two mip
 // levels. A small tapered sliver ties the leaf to the wood in silhouette.
 if(r>.305&&abs(p.x-path(-p.z))<11.26&&p.y>2.2){
    let axial=fold?step(p,m,.495):step(p,end,.227);
    let v=off.clone().normalize().multiplyScalar(Math.min(.023,r*.03));
    let Q=B.get(mature),i=Q.p.length/3,wood=C(0x978453);
    B.vert(Q,p.clone().sub(v),wood,0,0);B.vert(Q,p.clone().add(v),wood,.17,0);
    B.vert(Q,axial,wood,.08,.3);Q.i.push(i,i+1,i+2)
 }
 if(!fold||leanScenery&&r<.54)leafUV(B,crown,tag,a,b,e,f,baseCol,col);
 else{let h=m.clone().add(off),k=m.clone().sub(off);
   leafUV(B,crown,tag,a,b,h,k,baseCol,col,0,.49);
   leafUV(B,crown,tag,k,h,e,f,col,col,.49,1)}
}
function plume(B,start,tip,s,dark){
 const tangent=tip.clone().sub(start).normalize(),side=V().crossVectors(Y,tangent).normalize();
 const sideTint=sin(.71*start.x+1.76*tip.y+tip.z*2.857);
 const stem=step(start,tip,.6);stem.y+=(.072+.07*sideTint)*s;
 stem.addScaledVector(side,s*.057*sideTint);
 const overhang=Math.min(abs(start.x-path(-start.z)),abs(tip.x-path(-tip.z)))<10.9;
 if(overhang||dark||s>1.21){
    const thickness=overhang?.023:dark?.017:.014;
    B.branch(mature,[start,stem,tip],s*thickness,s*thickness*.49,dark?0xb8ab92:0x9f967c,overhang?5:3,1.02);
 }
 for(let j=0;j<7;j++){
   let t=(j+.187+.146*sin(j*5.827+sideTint*4.51))/7,p=t<.6?step(start,stem,t/.6):step(stem,tip,(t-.6)/.4);
   let r=vr(.284,.534)*(.93*s/(1.+.34*s))*(.864+.157*sin(sideTint*3.226+2.18*j));let v=vr(.48,1.2)*(1-.36*t);
   for(let k of signs){
     let q=tangent.clone().multiplyScalar(.32+.45*t).addScaledVector(side,k*v);q.y+=vr(-.61,.47);
     stemLeaf(B,p,q,r,r*vr(.166,.317),vr(.64,1.19)*(.58+.57*t),dark&&j%2===0)
   }
 }
}
function crownLayer(B,p,R,phase,slot){
 let a=phase,x=rad(a,vr(.68,1.03)*R,vr(-.24,.67)*R).add(p);
 // Let the broad leaves finish in a fine divided spray near the light.
 if((slot===0||slot===2)&&R>1.28) fringe(B,x,p,R,phase);
 plume(B,p,x,min(R,2.42),slot===0||slot===2);
 if(slot%2===0){
   const u=rad(a+.58,vr(.33,.74)*R,vr(-.49,.43)*R).add(p);
   const fork=step(p,x,.21);fork.y+=.124*min(R,2.42)*.35;
   plume(B,fork,u,.78*min(R,2.55),false);
 }
}
// Rebaked cross-section normals at the joints prevent flat butt-ended poles.
function timber(B,m,P,ra,rb,col,n=7,variation=.068){
 const path=new T.CatmullRomCurve3(P,false,'centripetal');
 const fine=leanScenery&&ra<.12;
 if(leanScenery)n=Math.min(n,fine?4:6);
 const steps=(P.length-1)*(leanScenery?(fine?1:2):ra>.15?3:2),Q=B.get(m),off=Q.p.length/3,origin=noiseLeaf()*54;
 let prev=null,d0=0,ax;
 for(let j=0;j<=steps;j++){
  let t=j/steps,k=path.getPoint(t),f=path.getTangent(t);
  if(prev)d0+=k.distanceTo(prev);prev=k;
  if(!j)ax=V().crossVectors(f,abs(f.x)>.89?Z:X).normalize();
  const up=V().crossVectors(f,ax).normalize();ax=V().crossVectors(up,f).normalize();
  let r=lerp(ra,rb,t)*(.958+.082*sin(t*15.29+origin));
  for(let i=0;i<=n;i++){
    let a=i*TAU/n,flute=1.+variation*sin(a*3+.64*t+origin)+.028*sin(4*a-7*t);
    let v=k.clone().addScaledVector(ax,r*cos(a)*flute).addScaledVector(up,r*sin(a)*flute);
    B.vert(Q,v,tint(col,.45+.55*smooth((k.y+.09)/.875)),i/n*max(.21,ra*4.1),origin*.02+d0*1.24);
    if(i*j){let z=off+j*(n+1)+i;Q.i.push(z-n-2,z-n-1,z,z-n-2,z,z-1)}
  }
 }
}
function bankside(B,baseD){
 for(let s of signs)for(let i=0;i<12;i++){
   let f=baseD+i*2.641+vr(0,2.37),offset=vr(7.19,9.32),p=here(f,s*offset,-.075);
   // Staggered heights and a dark hummock at the base of each understory plant.
   let r=vr(.43,1.48);B.ell(cliff,p,[r,r*vr(.48,.86),r*1.36],0x788462,9,6,new T.Euler(vr(-.3,.3),vr(0,4),.07),.19);
   for(let u=0;u<2;u++){
    let h=add(p,vr(-.43,.43),r*.47,vr(-.56,.56)),k=vr(.32,.99);
    blades(B,h,1.83*k,'hego',11);
    if(i%2===0)blades(B,h,1.51*k,'reed',13)
   }
   if(i%2===0){
    let q=add(p,s*vr(.4,1.4),vr(.5,1.4),vr(0,.51));
    timber(B,mature,[p,step(p,q,.33).add(V(.094,.317,.27)),q],.084,.03,0xb4b396,5);
    for(let z=0;z<5;z++)plume(B,q,q.clone().add(rad(TAU*z/5,vr(.61,1.75),vr(-.24,.88))),vr(.67,1.24),true)
   }
   if(i%3===0){
    let j=vr(3.81,7.3);
    let b=here(f,s*vr(6.71,9.4),j);
    let h=add(b,-s*vr(1.36,4.02),vr(.78,2.71),vr(-1.8,2.44));
    timber(B,mature,[add(p,s*2.89,.05,-.33),add(p,s*1.64,1.3,-.76),b,h],.224,.044,0xb0a994,7);
    for(let z=0;z<4;z++)crownLayer(B,h,vr(1.25,2.18),z*1.51,z);
    for(let j=0;j<7;j++){
      let p0=step(b,h,noiseLeaf()),len=vr(1.32,3.13),pos=p0;
      for(let k=1;k<=12;k++){
        let e=add(p0,.135*sin(.51*k+j),-len*k/12,.114*sin(.71*k+f));
        B.tube(mature,pos,e,.015,.011,0x675739,4);
        if(noiseLeaf()<.63)stemLeaf(B,e,rad(j+k,.72,-.91),vr(.071,.25),.054,.94);
        pos=e
      }
    }
   }
 }
}
// Sprays of small, distant leaves are packed together; the near leaves retain
// their midrib, normal map, serrated edge and independent tip movement.
const sprayAtlas=canvasMap(1536,1536,()=>{});
const sprays=wetTrees(mat(0xe4eed2,null,{map:sprayAtlas,alphaTest:.36,shininess:8,specular:0x161d16}),'canopySpray',1.14);
sprays.userData.cast=false;
async function clusterAtlas(){
 const paper=sprayAtlas.image,g=paper.getContext('2d');
 await Promise.all([crown.map,crown.alphaMap].map(tp=>tp.image.decode()));
 let n=1024,mask=D.createElement('canvas');mask.width=mask.height=n;
 let f=mask.getContext('2d',{willReadFrequently:true});f.drawImage(crown.alphaMap.image,0,0,n,n);
 let alpha=f.getImageData(0,0,n,n).data;f.drawImage(crown.map.image,0,0,n,n);let base=f.getImageData(0,0,n,n);
 for(let i=0;i<alpha.length;i+=4)base.data[i+3]=alpha[i+1];f.putImageData(base,0,0);
 let z=12831;function r(){return ((z=Math.imul(z,1103515245)+12345|0)>>>0)/4294967296}
 function twig(x,y,len,angle,thick){
   let dx=sin(angle),dy=-cos(angle),x1=x+dx*len,y1=y+dy*len;
   g.lineWidth=thick;g.strokeStyle='#423d2b';
   g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+dx*.64*len,y+dy*.56*len,x1,y1);g.stroke();
   let steps=5+Math.floor(r()*4);
   for(let j=0;j<steps;j++)for(let k of signs){
     let a=angle+k*(.189+.61*r()+.77*(1-j/steps)),c=.131+(.77*j+.092*r())/steps;
     let rect=foliageRects[Math.floor(r()*8)],w=11+r()*18,h=w*(1.72+r()*1.09);
     g.save();g.translate(x+dx*(c+.02*k)*len,y+dy*c*len);g.rotate(a);
     g.drawImage(mask,rect[0],rect[1],rect[2]-rect[0],rect[3]-rect[1],-w*.5,-h,w,h);
     g.restore()
   }
 }
 for(let j=0;j<9;j++){
   let x=j%3*512,y=Math.floor(j/3)*512;g.save();g.translate(x,y);
   // Older shoots spread horizontally. Each parent carries separate forks.
   // Open pockets in between let the trunks break the silhouette.
   const tilt=(r()-.5)*.61;
   g.beginPath();g.rect(2,2,508,508);g.clip();
   for(let i=0;i<6+(j%3);i++){
     let a=(r()-.5)*1.69+tilt,l=106+196*r();
     let len=min(l,181/max(.1,abs(sin(a))));
     const x=256+(r()-.5)*41,y=435+r()*29;
     twig(x,y,len,a,3+r()*3);
     for(let k=0;k<3;k++){
       let t=.26+.223*k+r()*.19,angle=a+(.49+r()*.82)*(k%2?1:-1)*((i%2)?1:-1);
       let p=x+sin(a)*len*t,q=y-cos(a)*len*t,scale=(.64+.49*r())*(1.14-.15*k);
       const room=sin(angle)<0?p-33:476-p;
       let size=min((77+r()*99)*scale,room/max(.1,abs(sin(angle))));
       if(size<35)continue;
       twig(p,q,size,angle,2+r())
     }
   }
   g.restore()
 }
 sprayAtlas.needsUpdate=true
}
function groveMass(B,start){
 let seed=start+2879;
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 for(let side of signs)for(let j=0;j<44;j++){
   let d=start+(j+r())*.725,h=j%4===0?1.2+r()*2.9:3.7+13*r(),margin=j%4===0?9.1+r()*2.7:10.2+r()*6.1;
   // Leave room in the low canopy above the six cascades.
   if(edition.fall&&h<10.2){
     let bank=side<0?[139,316]:[32,57,191,355];
     const gap=Math.min(...bank.map(q=>abs(q-d)));
     margin+=smooth((8.25-gap)/4.13)*5.56
   }
   let p=here(d,side*margin,h);
   let radius=1.116+2.62*r(),shade=vr(.84,1.51);
   for(let i=0;i<5;i++){
    let angle=i*2.4+r()*1.61,extent=radius*(.47+.47*r());
    let mid=rad(angle,extent,(r()-.31)*radius).add(p),w=rad(angle+1.57,radius*(.41+.38*r()),(r()-.5)*.65);
    let a=add(mid,0,.671*radius,0),b=step(p,mid,.04);b.y-=.26*radius;
    let u=Math.floor(r()*9),col=tint([0xa4d6bf,0xdce8be,0xa1d5d4,0xd3d6c1][j%4],shade*(.75+r()*.55));
    B.quad(sprays,b.clone().sub(w),b.clone().add(w),a.clone().add(w),a.clone().sub(w),tint(col,.49),.332,.332,(u%3)/3,Math.floor(u/3)/3,col)
   }
 }
}
