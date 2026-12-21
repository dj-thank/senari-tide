// 黒鉄. +Z faces the bow. The upper and lower jaw have a common hinge
// behind the eyes. All hit locations below are attached to moving bones.
function buildEstuaryHunter(){
 const root=group(),pelvis=group(root),throat=group(root),head=group(throat),chin=group(throat);
 const R=localRandom(0x573c0),U=(a,b)=>a+(b-a)*R(),roll=q=>q[(R()*q.length)|0];
 const hide=[0x565842,0x52533c,0x656049,0x434937,0x464b38,0x767458,0x6e7052];
 const plate=[0x3b3e2c,0x232a1c,0x4c503b,0x343622,0x51513a,0x454734];
 const beige=[0xb09a70,0xbaa577,0xa49269,0x917b52,0xc4ac7d];
 const E=(a,b,c)=>new T.Euler(a,b,c);
 const scales=canvasMap(384,384,(g,n)=>{
   g.fillStyle='#525450';g.fillRect(0,0,n,n);
   // Offset rows of worn scutes with a raised, chipped edge.
   for(let i=-1;i<25;i++)for(let j=-1;j<24;j++){
      const x=i*16+(j%2)*7.8+U(-1.3,1.3),y=j*16+U(-1.4,1.4);
      const a=U(7.1,8.8),w=U(6.8,8.5),b=U(164,238);
      g.beginPath();g.moveTo(x-a,y-3);g.quadraticCurveTo(x-a+.3,y-w,x,y-w);g.quadraticCurveTo(x+a,y-w+U(-1,3),x+a,y);
      g.lineTo(x+a-.9,y+w*.7);g.quadraticCurveTo(x+.7,y+w*1.27,x-a+.36,y+w*.87);g.closePath();
      const c=g.createRadialGradient(x+.3,y+2,.71,x,y,9.44);
      for(const [u,z] of [[0,.87],[.66,1],[.91,.72],[1,.48]]){
         const t=Math.round(b*z);c.addColorStop(u,'rgb('+t+','+t+','+t+')')
      }
      g.fillStyle=c;g.fill();g.strokeStyle='rgba(41,44,27,.63)';g.lineWidth=.9;g.stroke();
      for(let k=0;k<9;k++){
        g.fillStyle=k===1?'#3336':'#fff4';g.fillRect(x+U(-6,6),y+U(-6,6),U(.4,1.8),U(.7,2.2))
      }
   }
 });
 scales.wrapS=scales.wrapT=T.RepeatWrapping;
 const skin=mat(0xffffff,null,{map:scales,bumpMap:scales,bumpScale:.022,shininess:74,specular:0x424833});
 const crest=mat(0xffffff,null,{map:scales,shininess:56,specular:0x474c3f});
 const wetSkin=mat(0xffffff,null,{shininess:88,specular:0xbcc4b0});
 // Recessed gum tissue. The fibres on the palate are attached to the
 // jaw, so fine highlights travel with the skin when it opens.
 const fibres=canvasMap(384,384,(g,n)=>{
    g.fillStyle='#cdac96';g.fillRect(0,0,n,n);
    for(let i=0;i<740;i++){
       const x=U(0,n),y=U(0,n),rad=U(1.3,28);
       const k=g.createRadialGradient(x,y,.5,x,y,rad);
       k.addColorStop(0,i%3?'#58232a49':'#ffe9bf63');k.addColorStop(1,'#9d433400');
       g.fillStyle=k;g.fillRect(x-rad,y-rad,2*rad,2*rad)
    }
    for(let j=0;j<221;j++){
       const x=U(-21,n),y=U(-34,n);
       g.beginPath();g.moveTo(x,y);
       const l=U(7,88);
       g.bezierCurveTo(x+U(-18,22),y+.45*l,x+U(-8,11),y+.57*l,x+U(-5,32),y+l);
       g.strokeStyle=j%3?'#6933384a':'#fff9c943';g.lineWidth=U(.48,2.1);g.stroke()
    }
    for(let j=0;j<11900;j++){
       g.fillStyle=j%2?'#ffeecc38':'#622c2f2e';
       g.fillRect(R()*n,R()*n,U(.63,2.34),U(.52,2.62))
    }
 });
 fibres.wrapS=fibres.wrapT=T.RepeatWrapping;
 const mouth=mat(0xf2e3dc,null,{map:fibres,bumpMap:fibres,bumpScale:.047,shininess:76,specular:0x633c35});
 const enamel=mat(0xeee7d7,null,{shininess:72,specular:0x9a998b});
 function stain(m,region){
   m.customProgramCacheKey=()=>'estuary.'+region;
   m.onBeforeCompile=o=>{
     o.vertexShader='varying vec3 tissue;\n'+o.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntissue=position;');
     o.fragmentShader='varying vec3 tissue;\n'+o.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 p1=tissue;
      float vein=.52+.13*sin(69.*p1.z+8.*sin(p1.x*19.)+7.*cos(p1.y*22.))+.18*sin(p1.x*44.+p1.z*11.31)+.1*sin(p1.z*164.+p1.x*44.);
      float pores=.5+.5*sin(p1.z*316.+4.*sin(p1.y*225.))*cos(p1.x*308.+2.*sin(p1.y*163.));
      float tone=smoothstep(.21,3.23,p1.z);
      ${region==='mouth'?`
      float cavity=.381+.459*tone+.169*smoothstep(.396,.677,abs(p1.x));
      float capillary=smoothstep(.976,.998,sin(p1.z*24.+4.*sin(10.*p1.x+2.*p1.z)+sin(31.*p1.x)+p1.y*9.));
      diffuseColor.rgb*=1.-.23*capillary;
      diffuseColor.rgb*=mix(vec3(.62,.28,.32),vec3(1.36,1.03,.91),vein)*cavity*(.87+.29*pores);
      `:region==='ivory'?`
      float dull=.54+.46*vein;
      float groove=.5+.5*sin(265.*p1.z+145.*p1.x+6.*sin(11.*p1.y));
      diffuseColor.rgb*=mix(vec3(.57,.513,.41),vec3(1.19,1.12,1.044),tone*.58+.21*vein+.143*pores)*(.91+.133*groove*dull);
      `:`
      float b=.5+.5*sin(7.22*p1.z+6.633*p1.x+1.734*sin(p1.z*6.23)+2.*sin(11.*p1.y));
      diffuseColor.rgb*=mix(vec3(.554,.653,.43),vec3(1.17,1.12,1.07),smoothstep(.0,.623,vein*.739+b*.243));
      float poreMask=smoothstep(.29,.971,vein+pores*.143);
      diffuseColor.rgb*=.833+.32*pores+.17*poreMask;
      `}`)
   }
 }
 stain(mouth,'mouth');stain(enamel,'ivory');stain(skin,'hide');stain(crest,'crest');
 const eyeMat=mat(0xffffff,null,{shininess:118,specular:0xe5ebd2,emissive:0x351800});
 const ember=mat(0xe2ac8c,null,{map:fibres,bumpMap:fibres,bumpScale:.022,shininess:66,emissive:0xad2b09,specular:0xc7805b});
 // Ring lofts retain the changing width of snout, jaw pits and limb sockets.
 // Each row stores depth, half-width, vertical centre and half-height.
 function loft(B,m,rows,shade,n=24,power=1,scale=1){
   let q=B.get(m),i0=q.p.length/3;
   const curve=x=>Math.sign(x)*pow(abs(x),power);
   let v=0;
   for(let j=0;j<rows.length;j++){
     const [z,w,y,h]=rows[j];if(j)v+=abs(z-rows[j-1][0]);
     for(let k=0;k<=n;k++){
       const a=k*TAU/n,dx=curve(cos(a)),dy=curve(sin(a));
       const u=.999+.018*sin(5*a+1.13*j)+.009*sin(17*a-.67*j);
       const p=V(w*dx*u,y+h*dy*u,z);
       const lip=m===skin?smooth((z-3.03)/.312):0;
       B.vert(q,p,tint(shade(dx,dy,z,j),U(.864,1.13)),(k/n*2.14-dx*.16*lip)*scale,(v*.633-lip*dy*.193)*scale);
       if(j*k){
          const b=i0+j*(n+1)+k;
          q.i.push(b-n-2,b-n-1,b,b-n-2,b,b-1);
          if(j===rows.length-1&&z>3&&k>1&&k<n)q.i.push(b-k,b-1,b)
       }
     }
   }
 }
 // Smoothed crowns in a shared enamel mesh. The base is stained near
 // the gum. The worn cutting edge curls behind the root as the jaw shuts.
 const dental=localRandom(0x71e574);
 function tooth(b,root,tip,width,s,old=false){
   const q=b.get(enamel),j0=q.p.length/3,N=10;
   const axis=tip.clone().sub(root).normalize();
   const right=V().crossVectors(axis,Z).normalize(),rear=V().crossVectors(axis,right);
   const hue=beige[Math.floor(dental()*beige.length)];
   const r0=.17*dental()+.924,worn=old?.148:.012+.049*dental();
   const bend=.072+.173*dental(),off=dental()*6.283;
   const profile=[[0,.754,.48],[.131,1.043,.74],[.284,.974,.86],[.51,.684,1],[.77,.42,1.068],[.92,.219,1.083],[1,worn,1.096]];
   for(const [j,[u,r,m]] of profile.entries()){
      const p=step(root,tip,u),e=sin(Math.PI*u);
      p.z+=width*e*(bend+.211);p.x+=width*e*.178*s;
      const color=C(hue).lerp(C(0xfff0d0),smooth((u-.043)/.797)*.887);
      for(let k=0;k<N;k++){
         const a=k*TAU/N;
         const f=width*r*r0*(1+.034*cos(a*3+off)+.033*sin(6*a+1.635*u));
         const v=p.clone().addScaledVector(right,f*cos(a)).addScaledVector(rear,.832*f*sin(a));
         const t=m*(.924+.089*cos(a*2+off)+.064*dental());
         b.vert(q,v,tint(color,t),k/N,u);
         if(j>0){
            const f=j0+j*N+k,g=j0+j*N+(k+1)%N;
            q.i.push(f-N,g-N,g,f-N,g,f)
         }
      }
   }
 }
 const ridge=(B,p,w,h,l,q,axis=0)=>{
    const a=B.get(crest),f=a.p.length/3;
    const base=[[-1,0,-.54],[-.61,-.18,-1],[.66,-.24,-1],[1,0,-.42],[.87,0,.84],[0,.046,1],[-.881,0,.71]];
    for(let j=0;j<2;j++)for(const [x,y,z] of base){
       const k=j?.64:1,mv=V(x*w*k,h*(.377*j+y),z*l*k).applyAxisAngle(Z,axis);
       B.vert(a,p.clone().add(mv),tint(q,j?1:.48),.36+.19*x,.38+z*.22)
    }
    for(const z of [-.447,.446]){
       B.vert(a,p.clone().add(V(0,h*(z<0?1:.745),l*z).applyAxisAngle(Z,axis)),tint(q,1.46),.19,.56+z*.31)
    }
    for(let j=0;j<7;j++){
       const b=(j+1)%7;
       a.i.push(f+j,f+j+7,f+b,f+j+7,f+b+7,f+b,f+j+7,f+(j<3||j===6?14:15),f+b+7)
    }
    a.i.push(f+10,f+14,f+15,f+13,f+15,f+14)
 };
 const shade=(x,y,z)=>y<-.54?0x988760:y<-.21?0x717158:(cos(7*z+4*x)>.28?0x6b6b4c:0x48513a);
 const B=new Bucket();
 loft(B,skin,[[-4.18,.06,0,.02],[-3.881,.748,-.14,.53],[-3.57,.93,-.121,.712],[-3.03,1.104,-.116,.798],[-2.56,1.227,-.142,.932],[-1.94,1.252,-.081,.937],[-1.43,1.186,-.031,.942],[-1.11,1.147,.017,.848],[-.53,.996,.024,.753],[-.14,.904,.05,.71],[.37,.85,.06,.663],[.83,.073,0,.12]],shade,34,.968,1.34);
 for(let i=0;i<13;i++)for(let j=-4;j<=4;j++){
    const k=abs(j),s=Math.sign(j),a=k*.284,z=.09-i*.304;
    const w=.871+.37*sin(i*.267),h=.728+.225*sin(i*.25);
    const p=V(w*s*sin(a),h*cos(a)-.073-i*.007,z+.043*cos(j*2.233));
    ridge(B,p,.157+.023*cos(j),(.11+.145*(k===2||k===3)+.025*sin(i))*U(.77,1.28),.191,roll(plate),-s*a);
 }
 for(let s of signs)for(let j=0;j<19;j++){
    B.ell(crest,V(s*(1.154+.086*sin(.23*j)),.01+.049*cos(3*j),-1.12-j*.101),[.072,.14,.123],roll(hide),5,4)
 }
 B.build(pelvis);const joints=[],paws=[];
 let last=pelvis;
 for(let i=0;i<9;i++){
   const joint=group(last);joint.position.z=i?-.632:-3.49;
   const b=new Bucket(),w=.83-.083*i,f=.568-.051*i;
   loft(b,skin,[[-.82,w*.74,-.12,f*.83],[-.53,w*.927,-.1,f],[-.192,w,-.106,f*1.057],[.19,w*1.03,-.11,f]],shade,14,.972,.83);
   for(let j=0;j<3;j++)for(let s of i<4?signs:[0]){
     const k=s*.485;
     ridge(b,V(w*k,f*(s?.857:1)-.145,-.653+.256*j),min(.183,w*.51),(.275-.012*i)*U(.87,1.23),.224,roll(plate),-k*.69);
   }
   b.build(joint);joints.push(joint);last=joint
 }
 for(let s of signs)for(let i of [0,1]){
   const knee=group(pelvis),b=new Bucket();knee.position.set(.822*s,-.226,-.77-2.12*i);
   b.ell(skin,V(.38*s,-.092,0),[.644,.395,.381],0x696549,14,9,E(0,.32*s,-.25*s));
   b.ell(skin,V(.84*s,-.34,-.351),[.271,.226,.706],0x606445,14,7,E(-.439,-.044*s,0));
   for(let k=0;k<4;k++){
      const p=V((.966+.12*k)*s,-.68,-.752+.084*k),e=add(p,(.244+.05*k)*s,-.02,-.467+.11*k);
      b.tube(skin,V(.84*s,-.56,-.762),p,.138,.073,0x6a7150);b.tube(skin,p,e,.075,.038,0x999266);
      b.tube(enamel,e,add(e,.088*s,-.019,-.141),.042,.004,0x383623)
   }
   b.build(knee);paws.push({knee,s,i})
 }
 const cranium=new Bucket(),mandible=new Bucket(),gorge=new Bucket();
 throat.position.set(0,.098,.016);
 // Deep eye sockets, a narrow bridge, living scallops on the outer lip.
 const upper=[[-.771,.16,.08,.25],[-.506,.844,.124,.501],[-.168,1.02,.13,.593],[.226,1.054,.18,.62],[.42,1.024,.238,.575],[.594,.943,.265,.51],[.846,.854,.307,.415],[1.11,.798,.286,.352],[1.354,.73,.242,.335],[1.584,.677,.224,.326],[1.767,.634,.176,.297],[1.981,.674,.152,.343],[2.113,.691,.162,.353],[2.345,.579,.21,.309],[2.562,.54,.244,.254],[2.761,.564,.195,.267],[2.932,.653,.155,.314],[3.135,.656,.17,.332],[3.289,.539,.189,.272],[3.405,.361,.16,.219],[3.475,.039,.124,.142]];
 const lower=upper.map(([z,w,y,h],i)=>[z-.036,w*(i<3?.942:.913),y-h-(i<4?.14:.182),i<4?.319:.189+.068*sin(i*.367)]);
 const snoutColor=(x,y,z,i)=>y<-.48?0xb89e73:y<-.108?0x8b815f:(x*2+sin(4*z)>1.31?0x605f45:0x424938);
 loft(cranium,skin,upper,snoutColor,42,.731,1.217);
 loft(mandible,skin,lower,(x,y,z)=>y<-.37?0xbda880:0xd0b680,34,.753,1.147);
 for(const s of signs){
    cranium.ell(skin,V(.663*s,.636,.527),[.397,.426,.624],0x57533d,18,12,E(.263,.068*s,s*.172));
    cranium.ell(crest,V(.735*s,.788,.766),[.297,.289,.374],0x1b2114,16,12);
    cranium.ell(wetSkin,V(.775*s,.797,.894),[.231,.208,.221],0x121509,19,12);
    const pupil=V(.858*s,.813,1.016);
    cranium.ell(eyeMat,pupil,[.149,.132,.089],0xc49332,20,12,E(0,s*.481,.164*s));
    cranium.ell(wetSkin,add(pupil,.032*s,.011,.072),[.033,.118,.037],0x050802,11,11,E(0,s*.47,.085*s));
    cranium.ell(wetSkin,add(pupil,.017*s,.059,.094),[.028,.024,.019],0xe6f9f1,8,6);
    for(let i=0;i<15;i++){
       const u=i/14,x=.461+.573*u,z=.697+.278*sin(u*2.621),y=.974+.116*sin(u*Math.PI)-.13*u;
       cranium.ell(skin,V(s*x,y,z),[.098,.079+.047*(1-u),.181],roll(plate),8,6,E(.26,.243*s,.34*s))
    }
    for(let i=0;i<12;i++){
       const z=.936+.176*i,u=i/11;
       ridge(cranium,V(s*(.52-.255*u),.694-.335*u+.049*cos(u*TAU),z),.096,.087*U(.54,1.52),.14,roll(plate),-.32*s)
    }
    cranium.ell(skin,V(.284*s,.438,3.068),[.232,.161,.281],0x42442b,17,9);
    cranium.ell(wetSkin,V(.295*s,.549,3.158),[.104,.06,.145],0x090b03,12,9,E(.52,0,0));
    for(let j=0;j<8;j++)for(let k=0;k<8;k++){
       const x=s*(.15+.105*j),z=-.15+.148*k;
       const y=.795-.073*abs(x)+.041*cos(z*3.812);
       if(k<6||j<3)ridge(cranium,V(x,y,z),.085,U(.025,.132),.116,roll(hide),-.28*x)
    }
 }

 function cross(rows,z){
   const j=max(1,rows.findIndex(row=>row[0]>=z));
   const a=rows[j-1],b=rows[j],u=sat((z-a[0])/(b[0]-a[0]));
   return a.map((k,i)=>lerp(k,b[i],u))
 }
 // Each tooth has a dark alveolus, an ivory base, a curved edge and a chipped tip.
 for(const down of [0,1]){
   const dir=down?1:-1,b=down?mandible:cranium,forms=down?lower:upper;
   const rows=forms.slice(3).map(([z,w,y,h])=>[z,w*.887,y+dir*h*.855,.068]);
   loft(b,mouth,rows,(_x,y,z)=>z>2.24?0xaf7560:down?0xb46452:0x975547,24,.81);
   for(let s of signs){
      let prev=null;
      for(let j=0;j<=55;j++){
         const z=.173+j*.0573-(down?.033:0),[,w,y,h]=cross(forms,z);
         const root=V(s*w*.929,y+dir*h*.59,z);
         if(prev)b.tube(mouth,prev,root,.047,.047,0x936352,6);
         prev=root;
         for(let k=0;k<2;k++){
            const l=k?.82:.526;
            b.ell(crest,V(s*w*(.985-.192*l*l),y+h*(.118-l)*dir,z+U(-.061,.047)),[.029,.013+R()*.021,.014+.023*R()],roll(hide),6,3)
         }
      }
      let j=0;
      for(let z=.558+(down?.101:0);z<3.333;z+=U(.137,.181),j++){
         const [,w,y,h]=cross(forms,z),long=down?(j===9||j===15):(j===4||j===9||j===14);
         const l=long?U(.426,.529):U(.131,.329),r=l*.181+.017;
         const a=V(s*w*(down?.987:.868),y+dir*h*.632,z);
         const tip=add(a,s*(down?.051:-.066),dir*l,U(-.096,-.019));
         const worn=(j+(down?3:0)+2*s)%13===0;
         if(worn)tip.lerp(a,.31);
         b.ell(mouth,a,[r*1.327,.066,r*1.257],0x824437,12,7);
         tooth(b,a,tip,r,s,worn);
      }
      for(let n=0;n<3;n++){
         const a=V(s*(.073+.143*n+U(-.012,.011)),(down?-.189:.028)+U(-.024,.021),3.37-.051*n-(down?.043:0));
         const h=(down?.256:.228)*U(.77,1.18)*(n===2?1.47:1);
         const q=add(a,-s*U(.005,.061),dir*h,U(-.087,-.018));
         b.ell(mouth,a,[.092,.075,.091],0x9e5545,9,7);
         tooth(b,a,q,U(.049,.071),s,n===1&&s<0)
      }
   }
 }
 // Transverse palate ridges, tongue mound and the coloured gular organ.
 for(let i=0;i<16;i++){
   const z=.711+i*.149+U(-.037,.033),[,w,y,h]=cross(upper,z);
   const r=U(.009,.018),pts=[];
   const skew=U(-.05,.05),angle=U(-.061,.061),k=U(.66,.923);
   for(let j=0;j<=13;j++){
      const x=2*j/13-1,n=k*x,v=z+.088*(1-x*x)+n*angle+.019*sin(9*n+i);
      pts.push(V(w*n+skew,y-h*(1.-.184*n*n)-.019+.008*sin(j*.910+i),v))
   }
   cranium.branch(mouth,pts,r,r*.72,i%2?0xac6d55:0x965044,6)
 }
 // The jaw hinges are fleshy folds instead of a rectangular black cut.
 for(const s of signs){
   for(let i=0;i<6;i++){
      const a=i/5,sx=.517+.149*a;
      gorge.ell(mouth,V(s*sx,.179-.365*a,.734+.067*sin(a*3.4)),
         [.16-.062*a,.167,.312-a*.049],i%2?0xa86251:0x803d36,10,9,E(-.282+.651*a,.079*s,s*.451))
   }
 }
 mandible.ell(mouth,V(0,-.183,1.694),[.521,.195,1.336],0xb46654,22,12,E(-.057,0,0));
 for(let j=0;j<12;j++){
    const u=j/11,z=.78+2*u,h=-.183+.206*sqrt(1-((z-1.694)/1.338)**2)+.047*(z-1.69);
    for(const s of signs){
      const b=.198+.119*sin(u*Math.PI);
      mandible.branch(mouth,[V(.023*s,h-.021,z),V(s*.201,h-.042,z-.041),V(s*b,h-.094,z-.12)],.027,.011,0x88432f,6)
    }
 }
 gorge.ell(mouth,V(0,-.002,.273),[.896,.521,.477],0x481e15,25,14);
 for(let j=0;j<12;j++){
   const a=TAU*j/12;
   gorge.ell(mouth,V(.508*cos(a),.273*sin(a),.605),[.187,.154,.187],j%2?0x793127:0x922f19,11,9)
 }
 const node=V(0,-.014,.933);
 // The gular valve is soft tissue. An asymmetric rim and recessed
 // breathing slit stay red against the dark palate at rest.
 gorge.ell(mouth,V(0,-.012,.733),[.394,.289,.134],0xa6503b,26,14);
 gorge.ell(ember,V(0,-.024,.792),[.291,.147,.139],0xb44221,29,17,E(.061,.04,-.089));
 for(let i=0;i<24;i++){
    const a=TAU*i/24,u=.877+.095*cos(3*a+.51)+.041*sin(7*a);
    const x=u*.327*cos(a),y=u*.201*sin(a)-.016;
    gorge.ell(mouth,V(x,y,.817+.032*sin(2*a+.761)),[.123,.057+.023*cos(3*a),.079],i%3?0xbc6150:0x9e513c,11,7,E(-.33*cos(a),.1,a+1.51))
 }
 gorge.ell(mouth,V(0,-.037,.909),[.181,.035,.027],0x4c120f,18,7,E(.08,.001,-.146));
 const saliva=mat(0xf0dfbd,null,{shininess:122,specular:0xc9dcff,transparent:true,opacity:.562,depthWrite:false});
 const strings=[];
 for(let s of signs)for(let j=0;j<5;j++){
    const z=.772+.5*j-.133*R(),[,x,y,h]=cross(upper,z),[,w,v,b]=cross(lower,z);
    const high=V(s*x*.884,y-h*.77,z),low=V(s*w*.96,v+b*.728,z-.12);
    const mesh=mk(new T.CylinderGeometry(.008,.0057,1,4),saliva,throat,false,false);
    strings.push({high,low,mesh,n:R()*.24})
 }
 const light=shine(throat,node,0xff6525,1.73,.629);
 const spark=shine(throat,add(node,.003,.043,.068),0xffce6f,.627,.823);
 cranium.build(head);mandible.build(chin);gorge.build(throat);
 root.visible=false;
 // Each joint has a fixed length and a limited turn. Steer from its
 // actual pivot rather than warping vertices or scaling the tail at a bank.
 function follow(joint,reach,sign,angle,wag){
    const m=joint.parent.matrixWorld.elements,z=m[14]+m[10]*joint.position.z;
    const x=m[12]+m[8]*joint.position.z,dx=path(-z+reach*sign)-x,dz=-reach*sign;
    const aim=Math.atan2(-dx*m[0]-dz*m[2],-dx*m[8]-dz*m[10]);
    joint.rotation.y=alignment.coast(aim+wag,angle,angle*.533);
    joint.updateWorldMatrix(false,false)
 }
 function pose(time,gape,heave,vigor,bite,active,sign=0){
   const crawl=time*(1.22+vigor*.063),phase=crawl*4.813;
   head.rotation.x=-.062-.403*gape-.043*heave+.074*bite;
   chin.rotation.x=.013+.501*gape+.065*heave+.044*bite;
   throat.rotation.y=.048*sin(phase*.583)*(1-.72*gape);
   pelvis.rotation.y=.148*sin(phase)*(.64+.42*vigor);
   pelvis.rotation.x=-.232*heave+.039*sin(crawl*6.5);
   if(sign){
      root.updateWorldMatrix(true,false);
      follow(pelvis,4.814,sign,.692,.117*sin(phase))
   }
   for(let i=0;i<joints.length;i++){
      const joint=joints[i];
      joint.rotation.y=(.161+.015*i)*sin(phase-.488*(i+1));
      joint.rotation.x=.043*cos(phase*.54-i*.55);
      if(sign)follow(joint,2.792,sign,.332,joint.rotation.y*1.175)
   }
   for(const {knee,s,i} of paws){
      knee.rotation.y=.42*s+.214*sin(phase+2.481*i)*s;
      knee.rotation.z=-.177*s+.113*cos(phase+1.37*i);
      knee.rotation.x=.681+.193*heave
   }
   root.updateMatrixWorld(true);
   light.visible=spark.visible=active;
   light.material.opacity=.292+.079*sin(time*12.13)+.181*bite;
   spark.scale.setScalar(.706+.38*bite+.059*cos(time*19.73));
   ember.emissive.setHex(bite>.42?0xcb4c16:active?0x8b2408:0x200404);
   ember.emissiveIntensity=active?.87+.22*sin(time*8.43):.21;
   for(const {mesh,high,low,n} of strings){
      mesh.visible=gape>.124&&gape<.788+n;
      if(!mesh.visible)continue;
      const a=high.clone().applyMatrix4(head.matrix),b=low.clone().applyMatrix4(chin.matrix);
      mesh.position.copy(step(a,b,.5));mesh.scale.y=a.distanceTo(b);
      mesh.quaternion.setFromUnitVectors(Y,b.sub(a).normalize())
   }
 }
 return {root,head,chin,pose,
    target:()=>node.clone().applyMatrix4(throat.matrixWorld),
    nose:()=>V(0,.375,3.134).applyMatrix4(head.matrixWorld),
    flank:s=>V(s*.94,.05,-.012).applyMatrix4(root.matrixWorld),
    tip:()=>V(0,-.159,-.48).applyMatrix4(last.matrixWorld)}
}
