// Receding steelwork. Each interval is a rigid chord joining two samples
// of the same continuous centreline. Track joints and wheelsets share a clock.
function viaduct(world,cedar){
 const step=16,N=16,root=group(world),rnd=localRandom(74819);
 const bar=metal(0xd7d8cf,42,{map:tex('rusty_metal_04_diff'),normalMap:tex('rusty_metal_04_nor_gl',true),normalScale:new T.Vector2(.381,.474)});
 const rhead=metal(0xf1d5b0,74,{specular:0xfbd4a9});
 const stipple=mat(0xfff1dd,'dirty_concrete_Diffuse',{shininess:4});
 const tube=metal(0x908782,22),paint=0xc07a4c,tar=0x343333,roadColor=0x755c4a,post=0xa55638;
 const lit=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,fog:true});
 const cross=group(null),tie=group(null),arch=group(null),wall=group(null),tower=group(null);
 const B=new Bucket();
 function beam(m,a,z,w,h,c,up=Y){B.beam(m,a,z,w,h,c,up)}
 function block(m,x,y,z,w,h,l,c){B.box(m,V(x,y,z),w,h,l,c)}
 function seam(a,b,w,h,c,up=Y){beam(bar,a,b,w,h,c,up)}
 function bolt(p,r,axis=X,c=0xd49967){
    B.tube(bar,p,p.clone().addScaledVector(axis,r*.725),r,r,c,6,1,true)
 }
 // Outside walkway, guard rails and check rails of the metre-gauge line.
 block(bar,0,-.52,-8,4.91,.268,16,0x362b25);
 for(let side of signs){
    let s=side;
    block(bar,1.642*s,-1.07,-8,.189,1.37,16,roadColor);
    block(bar,1.642*s,-1.77,-8,.53,.167,16,paint);
    for(let y of [-.325,-.167])block(bar,1.857*s,y,-8,.226,.069,16,0xae7651);
    for(let x of [.813,.526]){
       block(bar,x*s,.022,-8,.138,.043,16,0x6e5135);
       block(bar,x*s,.085,-8,.054,.141,16,0x834f2d);
       block(rhead,x*s,.158,-8,.09,.039,16,x>.6?0xdbcfb5:0x927769)
    }
    for(let k=0;k<6;k++){
       const x=(1.399+.179*k)*s;
       block(wood,x,-.082,-8,.171,.098,16,tint(0xa2806b,.76+.27*rnd()))
    }
    for(let j=0;j<8;j++){
       block(bar,2.508*s,.572,-2*j,.076,1.48,.069,paint);
       seam(V(2.508*s,.039,-2*j-.015),V(2.508*s,.58,-2*j-.57),.043,.053,roadColor);
       if(j%2===0)block(bar,2.508*s,.537,-2*j,.176,.272,.116,roadColor)
    }
    for(let y of [.568,1.298])B.tube(bar,V(s*2.508,y,0),V(s*2.508,y,-16),.038,.038,0xe9bd75,6);
    block(bar,1.218*s,-.169,-8,.166,.325,16,0x5b4a3a);
    // Signal cable and its chipped porcelain clips.
    B.tube(tube,V(s*1.413,.044,0),V(s*1.413,.044,-16),.021,.021,0x614637,6);
    for(let j=0;j<8;j++)block(bar,1.41*s,.029,-.7-2*j,.11,.08,.07,0xaca47a)
 }
 for(let j=0;j<25;j++){
    const z=-.32-.64*j;
    block(wood,0,-.126,z,2.721,.232,.248,tint(0xbcaa91,rnd()*.49+.48));
    for(let s of signs){
       block(bar,.81*s,.004,z,.391,.034,.196,0x746052);
       B.tube(bar,V(.943*s,.019,z),V(.943*s,.084,z),.056,.046,0xa48a70,5,1,true);
       block(bar,.95*s,.05,z,.172,.035,.089,0x8a7661);
    }
 }
 for(let j=0;j<4;j++){
   const z=-j*4;
   block(bar,0,-.323,z,9.28,.268,.267,tar);
   for(let s of signs){
     seam(V(s*1.68,-1.74,z),V(s*4.37,-.48,z),.142,.141,paint);
     seam(V(s*1.68,-1.74,z),V(-s*1.68,-1.74,z-4),.102,.109,roadColor)
   }
 }
 B.build(tie,false);
 // Riveted through trusses with laced upper chords and four-bay bracing.
 for(let s of signs){
   const x=s*3.94;
   for(let y of [-.111,7.08]){
      block(bar,x,y,-8,.29,.368,16,post);
      block(bar,x,y+.23,-8,.528,.069,16,paint);
      block(bar,x,y-.231,-8,.528,.069,16,paint)
   }
   for(let j=0;j<4;j++){
      const low=j%2===0,z=-4*j;
      let a=V(x,low?.028:7.063,z),b=V(x,low?7.063:.028,z-4);
      seam(a,b,.227,.325,0xad5431,X);
      for(let i of signs)seam(add(a,.16*i,0,0),add(b,.16*i,0,0),.361,.051,post,X);
      block(bar,x,3.5,z,.192,7.117,.154,paint);
      for(let y of [.03,7.02]){
         block(bar,x-s*.184,y,z,.069,.76,.944,0x9d452e);
         for(let dz of [-.359,-.11,.11,.359])for(let dy of [-.227,.227]){
           bolt(V(x-s*.219,y+dy,z+dz),.034,V(-s,0,0))
         }
      }
      if(!low){
         seam(V(x,4.58,z),V(2.03*s,7.065,z),.171,.224,0x9d452e);
         seam(V(x,7.03,z),V(-x,7.03,z-8),.129,.111,0xc6663b)
      }
   }
   block(bar,x+s*.319,1.334,-8,.132,.178,16,tar)
 }
 for(let z of [-4,-12]){
    block(bar,0,7.08,z,8.149,.386,.277,post);
    block(bar,0,6.86,z,7.929,.058,.439,0xc8744a);
    for(let s of signs)for(let j=0;j<4;j++){
       const x=s*(2.43+j*.36);
       seam(V(x,6.989,z),V(x+s*.36,6.558,z),.072,.071,0xc4774c)
    }
 }
 B.build(cross,true);
 // A weathered pair of telegraph poles, slack wire, steps and insulators.
 for(let s of signs){
    const x=4.41*s;
    B.tube(wood,V(x,-.863,0),V(x,6.78,0),.174,.102,0x937356,12);
    block(bar,x,.45,0,.379,1.53,.36,tar);
    for(let y of [1.26,4.87,5.67,6.53]){
       B.tube(bar,V(x,y,0),V(x,y+.113,0),.174,.174,0x393632,10);
       if(y<4)continue;
       block(wood,x,y+.11,0,2.34,.14,.163,0x9b7350);
       for(let i of [-1,-.52,.52,1]){
          const px=x+i;
          B.tube(bar,V(px,y+.181,0),V(px,y+.491,0),.035,.033,0x79664d);
          for(let a of [.294,.373,.432])B.tube(rhead,V(px,y+a,0),V(px,y+a+.047,0),.077,.061,0xa2946e,8);

       }
       for(let t of signs)seam(V(x,y-.775,0),V(x-.813*t,y,.03),.045,.045,tar);
    }
    block(bar,x,1.69,0,.311,.682,.274,0x353637);
    B.tube(lit,V(x,1.733,.143),V(x,1.733,.15),.092,.092,tint(0xffac46,3.8),12,1,true);
 }
 // Girders support the outboard poles. A small diagonal strut braces
 // each insulator tree against the side of the permanent way.
 for(let s of signs){
    seam(V(3.231*s,-.341,0),V(4.41*s,1.24,0),.087,.082,0x834f2d);
    block(bar,s*4.41,-.218,0,.581,.173,.657,0x866246)
 }
 B.build(tower,false);
 // Span exact pairs of crossarms, including the lateral offset and yaw
 // of each end. The old rigid wires overran the last post at a portal.
 const conductor=new Bucket();
 for(const s of signs)for(const y of [5.31,6.11,6.97])for(const i of [-1,-.52,.52,1]){
    if(y>6.65&&abs(i)<.98)continue;
    const x=s*4.41+i;
    let a=V(x,y,0);
    for(let j=1;j<=10;j++){
       const u=j/10,belly=4*u*(1-u)*(.622-.092*i*s);
       const b=V(x,y-belly,-32*u);
       conductor.tube(tube,a,b,.014,.014,0x352f26,4);a=b
    }
 }
 const cable=group(root);
 const blank=conductor.build(group(null),false)[0].geometry;
 const linkGeo=blank.attributes.position.array;
 const spansOfWire=Array.from({length:Math.ceil(N/2)},()=>{
    const g=blank.clone(),mesh=mk(g,tube,cable,false,false);
    mesh.frustumCulled=false;g.attributes.position.setUsage(T.DynamicDrawUsage);
    return {mesh,positions:g.attributes.position}
 });
 function hang(previous,next,w){
    const a=previous.node.matrix.elements,b=next.node.matrix.elements;
    const v=w.positions.array;w.mesh.visible=true;
    for(let i=0;i<v.length;i+=3){
       const x=linkGeo[i],u=-linkGeo[i+2]/32;
       v[i]=lerp(a[12]+a[0]*x,b[12]+b[0]*x,u);
       v[i+2]=lerp(a[14]+a[2]*x,b[14]+b[2]*x,u);
    }
    w.positions.needsUpdate=true
 }
 // Curved stone lining, the portal coping and warm ceramic fixtures.
 function vault(a,z,r=4.181){return V(r*cos(a),3.39+r*sin(a),z)}
 for(let s of signs){
    block(stipple,s*4.51,1.484,-8,.67,3.834,16,0xc1a883);
    block(stipple,s*3.48,-.883,-8,2.546,.955,16,0x554532);
    for(let y of [1.141,1.4,2.631,2.732])
       B.tube(bar,V(4.049*s,y,0),V(4.049*s,y,-16),.051,.051,0x604434,7);
    block(bar,s*4.051,3.468,-8,.385,.21,16,0x674736);
    for(let j=0;j<4;j++){
       const z=-j*4;
       block(stipple,s*4.16,1.47,z,.327,3.9,.355,0xad9072);
       block(bar,s*3.981,1.912,z,.06,1.717,.075,0x393b39);
       if(j%2===0){
         block(bar,s*3.837,3.232,z,.422,.243,.843,0x402a1f);
         block(lit,s*3.803,3.062,z,.395,.137,.655,tint(0xff9c39,4.89))
       }
    }
 }
 const curves=26;
 for(let j=0;j<curves;j++){
    const a=Math.PI*j/curves,b=Math.PI*(j+1)/curves;
    B.quad(stipple,vault(a,0),vault(a,-16),vault(b,-16),vault(b,0),tint(0xc5ae98,rnd()*.211+.676),4.38,.185,0,j*.185);
    for(let z of [0,-4,-8,-12])beam(stipple,vault(a,z,4.135),vault(b,z,4.135),.415,.218,0xad8764,Z)
 }
 B.build(arch,false);
 const masonry=buildCutting(wall,stipple,bar,cedar);
 function solid(o){
    return o.isMesh&&(o.parent!==wall||masonry.has(o.material))
 }
 for(const form of [tie,cross,tower,arch,wall]){
    for(const part of form.children)if(solid(part))indexBanks(part)
 }
 const spans=[];
 for(let i=0;i<N;i++){
    let node=group(root);
    const rails=tie.clone(),web=cross.clone(),pole=tower.clone(),liner=arch.clone(),face=wall.clone();
    node.add(rails,web,pole,liner,face);
    spans.push({node,rails,web,pole,liner,face});
 }
 function load(distance,branch){
   const phase=distance/step;
   let current=Math.floor(phase);
   const along=distance-current*step,sea=branch===1;
   let previous=null,links=0;
   for(let i=0;i<N;i++){
     // The back of the headland extends beyond one 16 m slot. Mount
     // these two reaches in advance, while still completely behind the eye.
     let q=along+step*(i-3),id=current-i+3;
     let {node,web,pole,liner,face}=spans[(id%N+N)%N];
     const off=alignment.offset(distance,q),out=alignment.offset(distance,q+step)-off;
     node.position.set(off,0,-q);
     node.rotation.y=-Math.atan2(out,step);
     node.scale.z=Math.hypot(1,out/step);
     node.visible=q<191&&(q>-32||!sea&&(id===23||id===34));
     const tunnel=alignment.lining(id,branch);
     liner.visible=tunnel;face.visible=!sea&&(id===23||id===34);
     face.rotation.y=0; // Rescue-service portals may have faced the other way.
     web.visible=!tunnel&&alignment.truss(id,branch);
     pole.visible=!tunnel&&!web.visible&&id%2===0;
     if(finishAt&&state!=='intro'&&id*step>=finishAt*16.472+4.5){
       web.visible=pole.visible=false
     }
     if(!node.visible)continue;
     if(pole.visible){
        node.updateMatrix();
        if(previous&&previous.id-id===2)hang(previous,{node},spansOfWire[links++]);
        previous={node,id}
     }
     for(const par of [web,liner,pole]){
       if(par.visible)for(const c of par.children)c.castShadow=q<26.7&&par===web
     }
   }
   for(let i=links;i<spansOfWire.length;i++)spansOfWire[i].mesh.visible=false
 }
 // Use the exact chord and material of the live span. In particular, sky
 // between two crossed braces has no collision surface. The track moves
 // relative to the lens, so refresh transforms before the next render.
 function strike(v,exhaustive=false){
    let hit=null;
    const reach=-v.ray.direction.z;
    for(const {node,rails,web,pole,liner,face} of spans){
       if(!node.visible)continue;
       const q=-node.position.z;
       if(!face.visible&&(q-1.5>v.far*reach||q+17<v.near*reach))continue;
       for(const form of [rails,web,pole,liner,face]){
          if(!form.visible)continue;
          form.updateWorldMatrix(true,true);
          for(const part of form.children){
             const m=part.material;
             if(!part.visible||!part.isMesh||form===face&&!masonry.has(m))continue;
             const a=bankQuery(v,part,exhaustive)[0];if(!a)continue;
             const kind=m===wood?'timber':m===stipple||form===face&&m!==bar?'rock':'metal';
             hit={kind,p:a.point,dist:a.distance};
             v.far=a.distance
          }
       }
    }
    return hit
 }
 // For the front observation car a post at kilometre i advances toward
 // the camera. Both rails meet at the shared chord, even on a bend.
 function forward(route){
   const distance=route.d,base=Math.floor(distance/step);
   let previous=null,links=0;
   for(let j=-2;j<N-2;j++){
     const i=base+j,q=i*step-distance,part=spans[(i%N+N)%N];
     const {node,web,pole,liner,face}=part;
     const centre=alignment.offset(distance,q),next=alignment.offset(distance,q+step);
     node.position.set(centre,0,-q);
     node.rotation.y=-Math.atan2(next-centre,step);node.scale.z=Math.hypot(1,(next-centre)/step);
     node.visible=q<185&&q>-32;
     const inside=route.tunnel(i);
     liner.visible=inside;face.visible=route.portal(i);
     face.rotation.y=face.visible&&!inside?Math.PI:0;
     web.visible=!inside&&route.web(i);
     pole.visible=route.pole(i)&&!inside&&!web.visible&&!face.visible&&!route.tunnel(i-1);
     if(!node.visible)continue;
     if(pole.visible){
       node.updateMatrix();
       if(previous&&i-previous.id===2&&!route.web(i-1)&&!route.tunnel(i-1))hang(previous,{node},spansOfWire[links++]);
       previous={node,id:i}
     }
     for(const par of [web,liner,pole])if(par.visible)for(const c of par.children)c.castShadow=par===web&&q<25;
   }
   for(let j=links;j<spansOfWire.length;j++)spansOfWire[j].mesh.visible=false
 }
 return {load,strike,forward}
}
