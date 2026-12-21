// 斑月. The warm ocellus is a physical patch on the upper wing, attached
// to its changing chord rather than projected beside the insect as it turns.
function makeBrocade(parent){
 const body=group(parent),neck=group(body),root=group(body),hind=group(root);
 // The plates in scripts/brocade.html are printed once, including their
 // alpha fringes. Continue its random stream for the down, eyes and feelers.
 const rng=localRandom(-1791656090),f=(a,b)=>lerp(a,b,rng()),U=(x,y,z)=>V(x,y,z);
 const vein=mat(0xc8bc91,'palm_tree_bark_diff',{shininess:12,specular:0x322015});
 const amber=mat(0xffedcc,'rusty_metal_04_diff',{shininess:27,specular:0x644a35,normalMap:tex('rusty_metal_04_nor_gl',true),normalScale:new T.Vector2(.224,.247)});
 const enamel=metal(0xffead9,54,{specular:0x704838,emissive:0x140702});
 const wool=mat(0xfaeccc,null,{shininess:5,specular:0x090807,emissive:0x110804});
 const film=metal(0x412519,86,{specular:0x88664c,emissive:0x040408});
 const crimson=mat(0xff8c44,null,{emissive:0x740a02,shininess:27,specular:0xd97c32});
 const scales=[tex('hangetsu_lower'),tex('hangetsu_upper')];
 for(const plate of scales){
   plate.wrapS=plate.wrapT=T.ClampToEdgeWrapping;
   plate.anisotropy=4
 }
 const pennants=[],eyes=[],legs=[],tips=[];
 const shell=new Bucket();
 const pigments=[0xe2ab60,0xd8a669,0x93542e,0x964c21,0x4b2216,0x652718];
 const down=(b,p,wide,h,colour,n=170)=>{
   for(let i=0;i<n;i++){
      const a=rng()*TAU,u=2*rng()-1,k=cos(Math.asin(u)),v=V(k*cos(a),k*sin(a),u);
      const base=add(p,v.x*wide[0]*.923,v.y*wide[1]*.924,v.z*wide[2]*.866);
      let e=base.clone().addScaledVector(v,h*f(.72,1.713));
      e.z-=h*.312;e.x+=f(-.37,.37)*h;e.y-=h*f(.17,.552);
      const rad=h*f(.059,.162),col=tint(colour,f(.37,1.46));
      b.quad(wool,add(base,-rad,0,0),add(base,rad,rad*.093,0),e,add(e,-rad*.176,0,0),col,1,1,0,0,tint(col,1.368));
      if(i%3===0)b.quad(wool,add(base,0,-rad,0),add(base,0,rad,.003),e,add(e,0,-rad*.16,0),col)
   }
 };
 function membrane(s,fore){
    const H=fore?1:0,holder=group(root),U=fore?48:42,VV=24;
    const vertices=(U+1)*(VV+1),geo=new T.BufferGeometry(),coords=new Float32Array(vertices*3),uv=new Float32Array(vertices*2),idx=[],tmp=V();
    const plate=new T.MeshPhongMaterial({map:scales[H],alphaTest:.45,emissiveMap:scales[H],emissive:0x6d412a,
        side:T.DoubleSide,shininess:11,specular:0x442416,bumpMap:scales[H],bumpScale:.0049});
    for(let j=0;j<=VV;j++)for(let i=0;i<=U;i++){
       const k=j*(U+1)+i;
       uv[k*2]=i/U;uv[k*2+1]=1.-j/VV;
       if(i*j){
         const a=k-U-2,c=k-U-1;
         if(s>0)idx.push(a,k-1,k,k,c,a);
         else idx.push(a,c,k,k,k-1,a)
       }
    }
    geo.setAttribute('position',new T.BufferAttribute(coords,3).setUsage(T.DynamicDrawUsage));
    geo.setAttribute('uv',new T.BufferAttribute(uv,2));geo.setIndex(idx);
    const skin=mk(geo,plate,holder,true,true);skin.frustumCulled=false;
    geo.boundingSphere=new T.Sphere(V(),4.9);
    holder.position.set(s*.176,fore?.11:-.156,fore?.014:-.416);
    const spot=group(holder),lamp=shine(spot,V(0,0,.051),0xff8933,.85,.43);
    if(fore){
       shell.ell(enamel,V(),[.129,.139,.025],0x693524,24,12);
       const r=new T.MeshBasicMaterial({color:0xff9c51});
       shell.ell(r,V(0,0,.038),[.085,.104,.023],0xfaffcc,18,10);
       shell.build(spot,false);lamp.userData.ruby=r;
       for(let i=-1;i<=1;i++){
          let a=1.58+i*.36;
          shell.tube(wool,V(.157*cos(a),.18*sin(a),.033),V(.16*cos(a+.25),.182*sin(a+.25),.041),.013,.012,0xf0e3ad,5)
       }
       shell.build(spot,false);eyes.push({spot,lamp,s})
    }else spot.visible=false;
    let lastAngle=2,lastTime=-1;
    // Shape at rest in (span, chord). The distal half lags the root. The
    // raised leading cell therefore twists before and after each downbeat.
    function update(time,beat,turn,tear,pulse,fold){
       if(lastTime===time&&turn===lastAngle)return;
       lastTime=time;lastAngle=turn;
       const pos=geo.attributes.position.array;
       const fray=fore?tear:0,stub=smooth(fray);
       const alpha=beat-(fore?0:.531);
       const q=(fore?.563:.339)*(1.-stub*.437);
       for(let i=0;i<=U;i++){
          const u=i/U,n=sin(Math.PI*u);
          const stretch=fore?(.073+.927*pow(max(0,n),.542)):.031+.969*pow(max(0,n),.491);
          const z=fore?-.366*u:-.234*u;
          const top=fore?.113+.62*sin(u*2.18)+.891*u+.108*sin(11.*u)-.37*smooth((u-.87)/.13):.061-.173*u+.27*n;
          const flap=q*sin(alpha-u*.921)+.026*cos(2*alpha+u*1.21)-turn*1.13;
          const edge=fore?3.12:2.246;
          // At a bottleneck sweep the leading cell aft at the shoulder. Keep
          // the length of the spars and the attachment of the ocellus.
          const yaw=lerp(flap-.061*u,-.737+flap*.243-.164*u,fold);
          const phi=fore?.66*stretch:1.52*stretch;
          for(let j=0;j<=VV;j++){
             const v=j/VV,h=sin(v*Math.PI);
             const ripple=.013*cos(52*v+u*3.07)+.009*sin(81*v-1.166*u);
             let l=u*edge*(1.-v*(fore?.157:.182))+(fore?.21:.143)*h*stretch;
             let y=top-(fore?1.514:1.824)*v*stretch+(.067*sin(u*36)+.043*sin(u*61))*v*v;
             const sprain=stub*smooth((u-.26)/.52),crinkle=stub*(.09*sin(v*53.6+1.73*u)+.056*sin(v*32.1));
             if(stub>0){
               l*=1.-sprain*(.686+crinkle);y-=(.613+v*.39+crinkle)*sprain;
               y+=sprain*.17*sin(v*10.+time*17)
             }
             const r=z+h*.218*phi+.213*v*cos(beat-u*.743)+ripple*stretch-.5*sprain;
             const index=(j*(U+1)+i)*3;
             pos[index]=s*(l*cos(yaw)-r*sin(yaw));
             pos[index+1]=y+.328*sin(alpha-.73*u)*u+.041*sin(beat*2.+u)*h;
             pos[index+2]=r*cos(yaw)+l*sin(yaw)
          }
       }
       geo.attributes.position.needsUpdate=true;geo.computeVertexNormals();
       if(fore){
         const index=(11*(U+1)+25)*3;
         spot.position.fromArray(pos,index);spot.position.z+=.063;
         spot.rotation.y=-s*.267*sin(alpha-.227);
         const active=pulse>0&&fray<.01;
         spot.visible=fray<.82&&pulse>0;
         lamp.userData.ruby.color.setHex(active?0xffcd55:0xb97a50);
         lamp.visible=active;
         lamp.scale.setScalar(.773+.183*sin(time*18)+pulse*.207);
         lamp.material.opacity=active?.77:0;
         plate.color.setScalar(1-.605*stub)
       }
    }
    pennants.push({holder,s,fore,update,skin})
 }
 for(let s of signs){membrane(s,false);membrane(s,true)}
 // Segmented abdomen, setae, thorax saddle, two plumose feelers and three
 // very different pairs of grasping limbs, with folded tarsi and spurs.
 shell.ell(amber,V(0,.035,-.168),[.36,.416,.682],0x713a1d,28,16);
 down(shell,V(0,.035,-.168),[.377,.43,.687],.146,0xb1692a,1892);
 for(let j=0;j<7;j++){
    const p=V(0,-.013-.057*j,-.619-.205*j),r=.322*(1.-j*.076);
    shell.ell(amber,p,[r,r*.89,.274],j%2?0x7b461a:0xe0aa52,20,10);
    ring(shell,wool,add(p,0,0,.084),r*.882,.021,j%2?0x341811:0xd08f3c,21,Z);
    for(let s of signs)shell.ell(enamel,add(p,s*r*.92,.017,.043),[.034,.072,.083],0x201716,8,6)
 }
 shell.build(root);
 neck.position.set(0,.081,.393);
 shell.ell(amber,V(),[.334,.286,.295],0x64351c,32,19);
 shell.ell(wool,V(0,.205,.024),[.303,.171,.221],0xc57e43,21,12);
 down(shell,V(0,.197,.023),[.315,.172,.241],.087,0xdfac66,1203);
 for(const s of signs){
    const p=V(.201*s,.056,.193),r=[.144,.158,.152];
    shell.ell(film,p,r,0x321a09,32,25);
     for(let j=0;j<26;j++)for(let i=0;i<22;i++){
       const a=.169*(i-10+j%2*.5),b=.139*(j-13);
       if(a*a+b*b>2.37)continue;
       const axis=V(s*sin(a+.58)*cos(b),sin(b),cos(a+.58)*cos(b));
       const v=add(p,r[0]*axis.x,r[1]*axis.y,r[2]*axis.z);
       shell.ell(film,v,[.0104,.0104,.0104],tint(0x746629,.693+.511*rng()),5,3)
    }
    shell.ell(enamel,add(p,-.026,.069,.135),[.029,.02,.011],0xfadb99,8,5);
    shell.build(neck);
    const ant=group(neck);ant.position.set(.171*s,.186,.166);
    const pos=u=>V(s*(u*.879-.141*sin(u*4.19)),.757*sin(u*2.5)+.097*u,.363*u+.101*sin(u*6.144));
    for(let j=0;j<41;j++){
       const u=j/41,a=pos(u),q=pos(u+.023);
       shell.tube(enamel,a,q,.019-.009*u,.018-.009*u,0xb97b35,7);
       if(j<3)continue;
       const n=(.028+.138*sin(Math.PI*u))*f(.863,1.172),z=q.clone().sub(a).normalize();
       for(let sign of signs){
           const e=V(z.y*sign*n,-z.x*sign*n,-.016).addScaledVector(z,n*.82);
           const b=a.clone().add(e);
           shell.tube(wool,a,b,.009,.002,j%2?0xd9a353:0xbd7f39,4)
       }
    }
    shell.build(ant,false);tips.push({ant,s});
    const mandible=group(neck);mandible.position.set(.134*s,-.097,.218);
    let blade=[V(0,0,0),V(.079*s,-.107,.135),V(.056*s,-.203,.308),V(-.014*s,-.187,.454),V(-.086*s,-.124,.568)];
    shell.branch(amber,blade,.091,.007,0xe3b999,15);
    shell.branch(enamel,blade.map(p=>add(p,-.017*s,.029,0)),.055,.006,0x941c0e,11);
    for(let j=1;j<=3;j++)shell.tube(enamel,blade[j],add(blade[j],-.105*s,.052,.048),.03,.002,0xc08b34,7);
    shell.build(mandible);tips.at(-1).mandible=mandible;
    for(let j=0;j<3;j++){
       let limb=group(root);limb.position.set(.172*s,-.182,.172-j*.332);
       const k=V(s*(.619-j*.123),-.116-j*.121,.516-.139*j);
       const e=V(.381*s,-.476-j*.093,.911-j*.275);
       const toe=V(.26*s,-.719-.123*j,1.098-j*.327);
       const tip=V(.201*s,-.615-j*.167,1.242-j*.374);
       shell.tube(amber,V(),k,.081,.047,0xad6431,13);
       shell.ell(enamel,k,[.073,.079,.075],0x6a3a1d,11,8);
       shell.tube(enamel,k,e,.048,.032,0xaf6732,12);
       for(let z=0;z<7;z++){
         let at=step(k,e,.224+z*.1);
         shell.tube(wool,at,add(at,-.072*s,-.082,.083),.016,.001,0xcca474,5)
       }
       shell.ell(amber,e,[.048,.046,.046],0x9c7044,9,6);
       shell.tube(amber,e,toe,.037,.029,0xd2a666,9);
       shell.tube(amber,toe,tip,.027,.009,0x9e693c,8);
       shell.tube(enamel,tip,add(tip,-s*.078,.064,.011),.012,.001,0xd9be83,8);
       shell.build(limb);legs.push({limb,j,s})
    }
 }
 shell.build(neck);
 const throat=group(neck);throat.position.set(0,-.133,.271);
 shell.ell(enamel,V(0,-.054,-.036),[.139,.175,.083],0x201012,24,14);
 for(let j=0;j<4;j++){
   const path=[];
   for(let i=0;i<=25;i++){
      const a=TAU*i/25,r=.128-j*.021;
      path.push(V(.781*r*cos(a),-.047+r*1.162*sin(a),.035+j*.005))
   }
   shell.branch(amber,path,.014,.014,j===2?0x832319:0x551a14,4);
 }
 for(let i=0;i<28;i++){
    const a=i*TAU/28,r=f(.057,.083),w=V(.104*cos(a),-.047+.149*sin(a),.033);
    shell.tube(enamel,w,V(.64*r*cos(a),-.044+r*1.33*sin(a),.078+r*.338),.015,.001,0xfacb7b,6)
 }
 for(let j=-2;j<=2;j++)shell.ell(crimson,V(.022*j,-.057,.036),[.013,.066-.012*abs(j),.017],0xf58a47,15,9);
 shell.build(throat);
 const ember=shine(throat,V(0,0,.125),0xff6f21,.681,.82);
 // Use the three span stations of the actual membrane to test the next
 // wingbeat against the clearance envelope. Close the hinge on the side
 // by the wall, retaining the lift of the opposite pair. No mesh scaling.
 const test=V(),joint=new T.Matrix4();
 function shelter(panel,fold){
   const {holder,s,skin}=panel;
   holder.rotation.y=0;
   if(!fold||!skin.visible)return;
   const pos=skin.geometry.attributes.position,step=panel.fore?49:43;
   const run=expressLine.distance;
   function outside(a){
      holder.rotation.y=s*a;holder.updateMatrix();
      joint.multiplyMatrices(holder.parent.matrixWorld,holder.matrix);
      let gap=-100;
      for(let row=0;row<=24;row+=4)for(let col=step-1;col>step*.49;col-=4){
         test.fromBufferAttribute(pos,row*step+col).applyMatrix4(joint);
         const high=smooth((test.y-3.48)/1.46);
         const line=alignment.centre(run,-test.z);
         const width=3.493-.323*high-1.276*smooth((1.789-test.y)/.561);
         gap=max(gap,s*(test.x-line)-width)
      }
      return gap
   }
   const spare=outside(0);
   if(spare<=-.187)return;
   let lo=0,hi=1.023;
   for(let i=0;i<6;i++){
      let mid=(lo+hi)*.5;
      if(outside(mid)>-.178)lo=mid;else hi=mid
   }
   holder.rotation.y=s*hi*smooth((spare+.187)/.166)
 }
 function wave(time,dips,fractured,pressure,open,hit=0,fold=0){
    const beat=TAU*time*(1.268)+sin(2.18*time)*.74+sin(time*5.16)*.136;
    const swing=.121*sin(beat+.39)+.033*cos(beat*2.45);
    root.rotation.x=-.128-.06*sin(beat)+dips*.578+.081*hit;
    root.rotation.z=fractured[0]*.186-fractured[1]*.186;
    root.position.y=neck.position.y=.068+.042*sin(beat-.69);
    neck.rotation.x=.042*sin(beat*1.09)+.163*dips-.197*hit;
    neck.rotation.y=-.053*cos(time*3.74);
    throat.scale.setScalar(1+open*.408+.123*hit);
    ember.visible=open>.5;ember.material.opacity=(.735+.106*sin(20*time))*open;
    crimson.emissive.setHex(open>.6?0xea2702:0x2b0402);
    for(let {ant,s,mandible} of tips){
       ant.rotation.z=s*(.061*cos(beat*.93+s)-.23*dips);
       ant.rotation.x=.112*sin(time*5.745+s)+dips*.38;
       mandible.rotation.z=s*(.037*sin(time*15.1)+.474*open);
       mandible.rotation.y=s*(.072+.31*open+hit*.21)
    }
    for(let {limb,j,s} of legs){
       limb.rotation.x=.257*sin(beat*.83+j+s*.33)-.36*dips+.11*j;
       limb.rotation.z=s*(.085*sin(beat*.64-j)+.101*j-.253+.41*dips)
    }
    for(let a of pennants){
        const i=a.s<0?0:1;
        a.update(time,beat+a.s*.071,dips*.63,fractured[i],pressure[i],fold)
    }
    body.updateWorldMatrix(true,false);root.updateWorldMatrix(false,false);
    for(let a of pennants)shelter(a,fold);
    body.updateMatrixWorld(true)
 }
 body.visible=false;
 return {body,wave,eyes,throat,neck}
}
