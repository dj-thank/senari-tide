// The drowned bell tower's inhabitant is an elongated shore animal.
// A moving spine is sampled once for the skin, fins, gill covers and
// glints. Arc frames follow the spine, so the tail does not shear apart.
function coilEel(parent,sea){
 const root=group(parent),head=group(root),b=new Bucket(),r=localRandom(438371);
 root.visible=false;
 const {dermis,pearl,enamel,glow,tar,joint}=sea;
 const indigo=0x17343b,green=0x286163,moto=0x8ca272,ochre=0xd78c36,pale=0xffdfae;
 const cheek=[],lights=[],sensors=[],jaws=group(head);
 jaws.position.set(0,-.364,.323);
 const rows=49,segments=26;
 const geo=new T.BufferGeometry(),pos=new Float32Array((1+segments)*(1+rows)*3),uv=[],colors=[],index=[],radius=[];
 for(let i=0;i<=rows;i++){
    const f=i/rows,size=(1.116+.331*sin(f*5.62))*(1-f**1.521)+.025;
    radius.push(size);
    for(let j=0;j<=segments;j++){
       const a=j/segments*TAU;
       let c=C(indigo).lerp(C(green),.5+.5*sin(2.131*i+cos(a)*2));
       const v=cos(a),u=sin(a);
       const mask=sin(i*3.664+u*2.7)*cos(i*.682+.181*u);
       c.lerp(C(moto),smooth((mask-.21)*2.896)*.986);
       c.lerp(C(pale),smooth((-v-.426)/.356)*.818);
       if(j%6===1&&i%3===1)c.lerp(C(0xff9a37),.638);
       c.multiplyScalar(.86+r()*.238);
       colors.push(c.r,c.g,c.b);uv.push(j/segments,i/rows*3);
       const k=i*(segments+1)+j;
       if(i&&j)index.push(k-segments-2,k-1,k,k-segments-2,k,k-segments-1)
    }
 }
 const attr=new T.BufferAttribute(pos,3);attr.setUsage(T.DynamicDrawUsage);
 geo.setAttribute('position',attr);geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(index);
 const flesh=dermis.clone();flesh.map=flesh.map.clone();flesh.map.wrapT=T.RepeatWrapping;flesh.map.needsUpdate=true;
 const eel=mk(geo,flesh,root,false,false);eel.frustumCulled=false;
 const fringe=new T.BufferGeometry(),border=new Float32Array(6*(rows+1)),frIndex=[],frCol=[];
 for(let i=0;i<=rows;i++){
    const a=i*2;
    frCol.push(.196,.401,.361,.788,.421+.163*cos(i),.147);
    if(i)frIndex.push(a-2,a,a+1,a-2,a+1,a-1)
 }
 const frPos=new T.BufferAttribute(border,3);frPos.setUsage(T.DynamicDrawUsage);
 fringe.setAttribute('position',frPos);fringe.setAttribute('color',new T.Float32BufferAttribute(frCol,3));fringe.setIndex(frIndex);
 const fin=mk(fringe,mat(0xffffff,null,{side:T.DoubleSide,shininess:26,specular:0x82755b}),root,false,false);
 fin.frustumCulled=false;
 const sideFins=[];
 for(const s of signs){
   const g=group(root);
   const strut=V(1.004*s,.078,-.133);
   for(let j=0;j<18;j++){
      const q=j/17,x=1.882+1.181*sin(q*3.353-.187),c=C(0x4f795c).lerp(C(0xca7938),q);
      const tip=V(s*x,.663-2.588*q+.714*sin(2*q),-.789-1.011*q+.256*sin(q*19.3));
      b.tube(enamel,strut,tip,.071,.017,j%3===0?ochre:pale,6);
      const next=q+1/17;
      const q2=V(s*(1.882+1.181*sin(next*3.353-.187)),.663-2.588*next+.714*sin(2*next),-.789-1.011*next+.256*sin(next*19.3));
      if(j<17)b.quad(pearl,strut,tip,q2,add(strut,0,-.067,0),c,.292,1,0,0,indigo)
   }
   b.build(g,false);sideFins.push({g,s})
 }
 const spine=Array.from({length:rows+1},()=>V()),F=V(),U=V(),R=V(),P=V();
 const dots=new T.InstancedMesh(new T.SphereGeometry(1,6,4),new T.MeshBasicMaterial({color:0xffb951,toneMapped:false}),48);
 dots.frustumCulled=false;root.add(dots);
 const matrix=new T.Matrix4(),width=V(),Q=new T.Quaternion();
 const inverse=new T.Matrix4(),centre=V();
 const bendLine=spine.map(()=>V());
 function undulate(u,thrust,hidden,trail){
    if(trail){root.updateMatrixWorld(true);inverse.copy(root.matrixWorld).invert()}
   for(let i=0;i<=rows;i++){
     const f=i/rows,coil=1-smooth((f-.575)/.364);
     const v=2.556*u-6.944*f;
     spine[i].set((3.937+thrust*1.71)*sin(v)*smooth(f/.219)+1.93*sin(10.4*f),
      -.37+.997*sin(f*9.371+u*1.392)*smooth(f/.214)+.784*coil+.92*f+hidden*2.117*f-
      (3.918+hidden)*smooth((f-.24)/.41)*smooth((abs((3.937+thrust*1.71)*sin(v)+1.93*sin(10.4*f))-1.613)/3.779),
      -.646-15.982*f+2.071*cos(v*.79)*smooth(f/.232))
      if(trail&&i>1){
         centre.copy(spine[i]).applyMatrix4(root.matrixWorld);
         const gap=abs(centre.x-alignment.centre(trail.d,centre.z)),w=sizeAt(i);
         const height=1.665+w;
         if(centre.y<height){
            centre.y=lerp(height,centre.y,smooth((gap-2.86-w)/1.581));
            spine[i].copy(centre).applyMatrix4(inverse)
         }
      }
   }
   // Distribute each bend across the adjoining vertebrae. Raise the
   // shoulder of the curve over the parapet; never pull the safe part down.
   if(trail){
      for(let j=0;j<4;j++){
        for(let i=1;i<rows;i++){
           const h=spine[i];
           const pose=bendLine[i].lerpVectors(spine[i-1],spine[i+1],.5).lerp(h,.467);
           if(pose.y<h.y)pose.y=h.y;
        }
        for(let i=1;i<rows;i++)spine[i].copy(bendLine[i])
      }
   }
   function sizeAt(i){return radius[i]*root.scale.x*1.056}
   dots.count=0;
   for(let i=0;i<=rows;i++){
     const mid=spine[i],size=radius[i];
     F.subVectors(spine[min(rows,i+1)],spine[max(0,i-1)]).normalize();
     R.crossVectors(F,Y).normalize();U.crossVectors(R,F).normalize();
     for(let j=0;j<=segments;j++){
       const a=j*TAU/segments;
       P.copy(mid).addScaledVector(U,size*cos(a)).addScaledVector(R,size*.97*sin(a));
       attr.setXYZ(i*(segments+1)+j,P.x,P.y,P.z)
     }
     P.copy(mid).addScaledVector(U,size*.94);
     frPos.setXYZ(2*i,P.x,P.y,P.z);
     P.addScaledVector(U,(.229+.413*pow(sin(i*1.727),2))*size).addScaledVector(F,.36*size);
     frPos.setXYZ(2*i+1,P.x,P.y,P.z);
     if(i>0&&i%2===0){
       for(const s of signs){
          P.copy(mid).addScaledVector(R,s*.966*size).addScaledVector(U,.235*size);
          dots.setMatrixAt(dots.count++,matrix.compose(P,Q,width.setScalar(.068*size)))
       }
     }
   }
   attr.needsUpdate=frPos.needsUpdate=dots.instanceMatrix.needsUpdate=true;geo.computeVertexNormals();fringe.computeVertexNormals()
 }
 // Broad-lipped, elongated face with an amber sensor fan at each cheek.
 b.ell(dermis,V(0,.284,.096),[1.29,1.127,1.645],green,39,23,new T.Euler(-.146,0,0),.23);
 b.ell(enamel,V(0,.318,1.154),[1.153,.621,1.254],0x536958,33,19);
 const throat=mat(0xffffff,null,{shininess:4,specular:0x100808});
 b.ell(throat,V(0,-.276,1.21),[1.052,.616,.673],0x210e13,28,14);
 // Overlapping gill folds and a broad, dark palate break up the shadow
 // without the wall of identical needle teeth seen in the early build.
 for(let i=0;i<9;i++){
    const a=i/8,z=1.796+.041*i,hh=.66-.63*a;
    const points=[],sizes=[],palette=[];
    for(let j=0;j<=14;j++){
       const s=j/7-1,w=s*(.742+.22*a);
       points.push(V(w,-.122-.235*s*s-.52*hh,z-.186*s*s-.196*hh));
       sizes.push(.041+.017*sin(s*3.14));palette.push(i%2?0x481b1c:0x301418)
    }
    joint(b,throat,points,sizes,palette,6)
 }
 b.ell(pearl,V(0,.159,1.544),[1.041,.214,.918],0xabad7c,35,11,null,.24);
 const upper=[],palette=[],gauge=[];
 for(let i=0;i<=30;i++){
    const q=i/15-1;
    upper.push(V(q*1.071,.116-.209*q*q,2.403-.626*q*q));
    gauge.push(.078+.033*q*q);palette.push(i%5?0xcdac70:0xb98d58)
 }
 joint(b,pearl,upper,gauge,palette,9);
 for(let i=0;i<11;i++){
    const q=i/5-1,y=.104-.17*q*q;
    const p=V(.971*q,y,2.377-.587*q*q);
    const major=i===1||i===9;
    fangArch(b,sea,p,add(p,-q*.072,major?-.368:-.141-.054*cos(i*1.953),major?.098:.009),major?.077:.053,0x9e7944,pale,1.32)
 }
 for(let i=0;i<157;i++){
    const a=r()*TAU,y=r()*.933;
    const h=sqrt(1-y*y),p=V(1.259*h*cos(a),.327+1.12*y,.144+1.647*h*sin(a));
    const w=.032+r()*.092;
    b.ell(dermis,p,[w,w*.71,w*1.11],i%6===0?ochre:i%2?indigo:moto,5,3)
 }
 for(const s of signs){
    const centre=V(s*.859,.629,1.393);
    tidalEye(b,sea,add(centre,.08*s,.071,.104),s,.31,.222,.341,'eel');
    // Interlocking cranial plates, two long swept crests and the shallow
    // sensory pits on the snout give the electric hunter a dragon profile.
    for(let k=0;k<3;k++){
       const c=V(s*(.398+.138*k),.831+.041*k,1.526-.241*k);
       const fin=[c,add(c,s*.31,.221,-.216),add(c,s*.669,.31,-.566),
          add(c,s*1.092,.587,-1.221),add(c,s*(1.286+.204*k),.72+.213*k,-1.974)];
       joint(b,enamel,fin,[.049,.138,[.222,.143],.114,.006],
          [indigo,green,k===1?0x326368:0x528781,0xad9760,0xf1cd90],11);
       if(k===1)for(let i=0;i<4;i++){
          const tip=step(fin[2],fin[3],(i+.29)/4);
          b.ell(pearl,add(tip,0,.071,.081),[.037,.028,.049],0xbca46e,6,4)
       }
    }
    for(let i=0;i<14;i++){
       const v=i/13,x=.221+.742*v;
       const o=V(s*x,.483-.132*v+.049*sin(11*v),2.331-.584*x*x);
       b.ell(dermis,o,[.043,.037,.071],i%5?0x728259:0xa7864d,8,4);
       b.ell(tar,add(o,0,.013,.064),[.023,.021,.012],0x182c2a,6,4)
    }
    joint(b,pearl,[V(.189*s,.761,1.767),V(.711*s,.97,1.337),V(1.047*s,1.093,1.076),V(1.425*s,1.139,.496),V(1.639*s,1.319,.016)],
       [.042,.202,.182,.093,.003],[moto,green,indigo,ochre,pale],12);
    for(let j=0;j<4;j++){
       const a=V(s*(.556+j*.072),.435,1.969-.201*j);
       b.tube(enamel,a,add(a,.109*s,.072,.397),.068,.021,indigo,8)
    }
    const g=group(head),v=new Bucket();
    g.position.set(s*.937,-.127,.636);
    const edge=[];
    for(let j=0;j<=14;j++){
       const a=j/14*2.881-.96,h=.973+.139*sin(11.184*j);
       const p=V(s*(.521+h*cos(a)),h*sin(a),-.631-.196*sin(2.74*a));
       v.tube(pearl,V(),p,.066,.011,j%2===0?ochre:green,6);
       if(j)v.quad(dermis,V(),edge.at(-1),p,V(0,-.099,0),0xca6531,.617,1,0,0,0x965233);
       edge.push(p)
    }
    v.ell(enamel,V(.597*s,.031,.035),[.666,.665,.536],0x326461,20,13);
    for(let j=0;j<7;j++){
       const a=(j/6-.5)*1.679;
       const centre=V(s*(.631+.628*cos(a)),.599*sin(a),.276);
       const end=add(centre,s*(.339+.226*cos(a)),.77*sin(a),-.351);
       joint(v,enamel,[centre,step(centre,end,.68),end],[.117,.078,.013],[indigo,0xba8546,0xf7d889],8)
    }
    v.build(g,false);cheek.push({g,s});lights.push(sea.lamp(g,V(s*.667,.061,.537),1.142));
    // Whiskers are anchored to the palate rather than a screen-space arc.
    const w=group(head);w.position.set(.781*s,.102,2.023);
    const nodes=[],width=[],cols=[];
    for(let j=0;j<=28;j++){
       const f=j/28;
       nodes.push(V(s*(2.038*f+.381*sin(f*3.312)),.524*sin(f*5.838)-.719*f,1.719*f-1.233*f*f));
       width.push(.062-.048*f);cols.push(j%3?ochre:pale)
    }
    joint(v,enamel,nodes,width,cols,7);v.ell(glow,nodes.at(-1),[.047,.039,.056],0xffd476,7,4);
    v.build(w,false);sensors.push({w,s})
 }
 b.build(head,false);
 b.ell(enamel,V(0,-.251,.982),[1.032,.394,1.203],0x617b5a,26,15);
 b.ell(pearl,V(0,-.168,1.343),[1.042,.231,1.004],0xd5c18e,29,16);
 for(let i=0;i<10;i++){
   const x=1.834*i/9-.917,p=V(x,-.124+.086*x*x,2.264-.482*x*x);
   fangArch(b,sea,p,add(p,-.074*x,(i===2||i===7)?.296:.184+.019*cos(7*i),.036),.065,0xa78152,pale,1.18)
 }
 for(const s of signs){
   joint(b,enamel,[V(0,-.354,2.259),V(.491*s,-.317,2.161),V(.893*s,-.286,1.942),V(1.06*s,-.131,1.533)],
     [.067,.086,.125,.031],[moto,green,green,ochre],10)
 }
 b.build(jaws,false);
 lights.push(sea.lamp(head,V(0,-.313,2.184),1.186));
 return {root,lights,spine,span:7.17,pose(u,drive,loss,dead,flash,fold=[],act=null){
    const open=loss[0]&&loss[1];
    const v=act?.hidden||0;
    head.rotation.set(.059*sin(u*3)-drive*.173-.12,.121*sin(u*2.448)+.093*(act?.lead||0),.13*sin(u*2.053)+.097*(act?.cant||0));
    jaws.rotation.x=.087+.079*sin(u*3.798)+.296*drive+(open?.323:0);
    lights[2].root.visible=open;
    for(let j=0;j<2;j++){
       const {g,s}=cheek[j];
       g.rotation.set(.106*cos(u*3.261),s*(.124*sin(u*3.84)+.336*drive+.786*(fold[j]||0)),s*(.252*sin(u*3.7)-.586*(fold[j]||0)));
       sensors[j].w.rotation.set(.197*sin(2.639*u+s),s*.095,s*(.283*sin(1.946*u)-.153*drive+.132));
       sideFins[j].g.rotation.set(.163*cos(u*4.114),s*(.296+.327*sin(u*2.637)+.24*drive),s*(.221*sin(u*3.411)-.087))
    }
    undulate(u,drive,v,act?.r);root.updateMatrixWorld(true);
    for(let j=0;j<3;j++)lights[j].move(u,loss[j],drive,flash[j])
 }}
}
