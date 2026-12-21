// Procedural skin under raking light. The pale countershading and the
// photophores are separate from the hit lamps on both creatures.
function pelagicMaterials(){
 const random=localRandom(75111);
 const skin=canvasMap(512,512,(g,w,h)=>{
   g.fillStyle='#d8d9d6';g.fillRect(0,0,w,h);
   for(let i=0;i<2100;i++){
     const x=random()*w,y=random()*h,r=random()**4*47+1;
     const grad=g.createRadialGradient(x,y,0,x,y,r),v=random()>.57?'47,51,51':'255,255,251';
     grad.addColorStop(0,'rgba('+v+',.18)');grad.addColorStop(1,'rgba('+v+',0)');
     g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2)
   }
   for(let k=0;k<29000;k++){
     g.fillStyle=k%3?'rgba(255,249,238,.37)':'rgba(15,33,24,.26)';
     g.fillRect(random()*w,random()*h,1+random()*1.7,random()*1.5+.55)
   }
   for(let i=0;i<180;i++){
     const x=random()*w,y=random()*h,r=random()**4*6+.5;
     g.strokeStyle=i%3?'#2730254f':'#fff6c85f';g.lineWidth=.4+random();
     g.beginPath();g.ellipse(x,y,r*1.4,r,random()*3.14,0,TAU);g.stroke()
   }
 },false);
 const dermis=mat(0xffffff,null,{map:skin,bumpMap:skin,bumpScale:.013,shininess:44,specular:0x476367});
 const enamel=mat(0xffffff,null,{map:skin,bumpMap:skin,bumpScale:.0069,shininess:95,specular:0x6c8685});
 const pearl=mat(0xffffff,null,{map:skin,bumpMap:skin,bumpScale:.011,shininess:27,specular:0x77664f});
 const glow=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false});
 const tar=metal(0xffffff,156,{specular:0xbed4e4});
 function lamp(parent,centre,scale=1){
   const root=group(parent),rim=new Bucket();
   root.position.copy(centre);root.scale.setScalar(scale);
   rim.ell(enamel,V(0,0,-.077),[.484,.446,.241],0x291d18,20,12);
   // A consistent, smooth four-ring silhouette identifies shootable parts
   // on all three species, even on a small screen.
   for(let j=0;j<4;j++)ring(rim,j===1?pearl:enamel,V(0,0,.033+j*.032),.434-.041*j,j===1?.029:.047,[0x274f50,0xd4ac6e,0x795338,0xb4874d][j],33,Z);
   rim.ell(tar,V(0,0,.006),[.337,.324,.158],0x2f160c,22,9);
   rim.build(root,false);
   const dot=group(root);
   signalLens(rim,glow);
   rim.build(dot,false);const flare=shine(dot,V(0,0,.292),0xff861e,2,.76);
   const p=V();
   return {root,dot,p,move(time,broken,pulse,flash=0){
     dot.visible=!broken;
     const wave=.5+.5*sin(7*time);
     dot.scale.setScalar(.95+.075*wave+flash*.19);
     flare.scale.setScalar(1.6+.44*wave+1.1*pulse+1.67*flash);
     flare.material.opacity=.321+.137*wave+.171*pulse;
     p.set(0,0,.211).applyMatrix4(root.matrixWorld);return p
   }}
 }
 function joint(b,m,pts,width,cols,n=14){
    const q=b.get(m),base=q.p.length/3;
    let lastX=null;
    for(let j=0;j<pts.length;j++){
      const f=pts[min(j+1,pts.length-1)].clone().sub(pts[max(0,j-1)]).normalize();
      const u=lastX?lastX.addScaledVector(f,-f.dot(lastX)).normalize():V().crossVectors(f,abs(f.y)>.93?Z:Y).normalize();
      const v=V().crossVectors(f,u).normalize();lastX=u;
      const [rx,ry]=Array.isArray(width[j])?width[j]:[width[j],width[j]];
      for(let k=0;k<=n;k++){
        const w=k*TAU/n,p=pts[j].clone().addScaledVector(u,rx*cos(w)).addScaledVector(v,ry*sin(w));
        const i=base+j*(n+1)+k;
        b.vert(q,p,C(cols[j%cols.length]),k/n,j/(pts.length-1));
        if(j&&k)q.i.push(i-n-2,i-n-1,i,i-n-2,i,i-1)
      }
    }
 }
 return {skin,dermis,enamel,pearl,glow,tar,lamp,joint}
}
function fogRay(parent,sea){
 const root=group(parent),b=new Bucket(),r=localRandom(7672);
 const {dermis:m,enamel,glow,tar,pearl,joint}=sea;
 const ink=0x122939,blue=0x245369,teal=0x408593,ivory=0xe7dcc0,lip=0x698986;
 root.visible=false;
 // Each fin is a closed, continuous airfoil. A travelling wave runs from
 // shoulder to tip, with a phase lag along its scalloped trailing edge.
 const fins=[];
 function wing(side){
   const rows=38,arcs=28,pts=[],col=[],uv=[],idx=[],attrs=[];
   for(let i=0;i<=rows;i++){
     const a=i/rows,section=pow(max(.00001,1-a**1.32),.79),k=sin(a*Math.PI);
     const half=1.982*section+.011,middle=-.09-.32*k-1.411*a**2.7;
     for(let j=0;j<=arcs;j++){
       const v=j/arcs,angle=TAU*v,cs=cos(angle),sn=sin(angle);
       const along=(1-cs)*.5,tip=pow(a,1.63);
       const x=side*(.56+5.16*a+.76*k*(1-along)-.12*along*(1-tip));
       const z=middle+half*cs+.056*sin(38*a+.4)*pow(along,8);
       const y=.571*sn*section*(1-.48*along)+.286*k+.18*(1-a)*cs+.082*a+.052*sin(38*a+.48)*pow(along,5);
       pts.push(x,y,z);uv.push(a*1.37,v*2.18);attrs.push([tip,a,along]);
       const underside=sn<0;
       let c=C(underside?0xc8caba:blue);
       if(underside){
         const dart=along-.338-.411*a+.133*sin(a*4.38);
         const border=smooth((a-.534+.166*sin(4.24*along)+.042*cos(14*along))/.42);
         c.lerp(C(0x718a86),pow(abs(cs),4)).lerp(C(ink),border)
          .lerp(C(0x274854),smooth((.105-abs(dart))/.093)*smooth((a-.155)/.19)*.57)
          .lerp(C(0xd8e5d6),smooth((.056-abs(dart-.117))/.054)*.68)
       }
       else{
         c.lerp(C(ink),sat(.42*(1+cos(10*a+along*4))+.29*along));
         const streak=sin(56*a+4*along+sin(a*6)*7);
         c.lerp(C(teal),sat(streak**8*.45+(.62+sin(a*29)*.26)*pow(1-along,3)));
         c.lerp(C(ivory),smooth((.081-abs(along-.23-sin(a*4.26)*.116))/.11)*(1-smooth((a-.19)/.345)))
       }
       if(j===0||j===arcs)c.lerp(C(0xc4e6ce),.42);
       c.multiplyScalar(.89+r()*.229);col.push(c.r,c.g,c.b);
       const o=i*(arcs+1)+j;
       if(i&&j){const q=o-arcs-1;
         if(side>0)idx.push(q-1,o-1,o,q-1,o,q);else idx.push(o,o-1,q-1,q,o,q-1)
       }
     }
   }
   const geo=new T.BufferGeometry(),raw=new Float32Array(pts),attr=new T.Float32BufferAttribute(pts,3);
   attr.setUsage(T.DynamicDrawUsage);geo.setAttribute('position',attr);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setIndex(idx);geo.computeVertexNormals();
   const mesh=mk(geo,m,root,false,true);mesh.frustumCulled=false;
   // Pale sensor pits follow the leading edge and ride on the skin.
   const pores=new Bucket(),nodes=[];
   for(let j=0;j<110;j++){
     const i=4+Math.floor(r()*31),l=j<38?2:Math.floor(2+r()*9);
     const h=i*(arcs+1)+l,k=h*3;
     const size=.015+.041*r()*(1-i/55),p=V(pts[k],pts[k+1],pts[k+2]);
     p.y+=.011;
     pores.ell(j<38?glow:pearl,p,[size*1.28,size*.62,size],j<38?0x98d7cb:j%2?0xc2cdb0:0x79a89f,5,3);
     nodes.push({h,p,size})
   }
   const specks=pores.build(root,false).map(obj=>{
     const a=obj.geometry.getAttribute('position');obj.frustumCulled=false;
     return {a,initial:a.array.slice(),order:obj.material===glow?nodes.slice(0,38):nodes.slice(38)}
   });
   return (time,burst,crash)=>{
     const beat=time*2.49+.42*side+burst*.71,amp=1.85+.514*burst;
     for(let i=0;i<attrs.length;i++){
       const [tip,a,s]=attrs[i],off=i*3;
       const bend=amp*sin(beat-1.713*a-.813*s)-crash*(2.1+.8*side);
       attr.array[off]=raw[off]-side*.164*tip*bend*bend;
       attr.array[off+1]=raw[off+1]+.13*a+tip*bend+.143*sin(beat+.67-2*a)*a;
       attr.array[off+2]=raw[off+2]+.386*tip*cos(beat-.96*a)-burst*.91*tip
     }
     attr.needsUpdate=true;geo.computeVertexNormals();
     for(const {a,initial,order} of specks){
        for(let j=0;j<order.length;j++){
          const k=3*order[j].h;
          const x=attr.array[k]-raw[k],y=attr.array[k+1]-raw[k+1],z=attr.array[k+2]-raw[k+2];
          for(let h=j*72;h<(j+1)*72;h+=3){a.array[h]=initial[h]+x;a.array[h+1]=initial[h+1]+y;a.array[h+2]=initial[h+2]+z}
        }
        a.needsUpdate=true
     }
   }
 }
 fins.push(wing(-1),wing(1));
 // Furled cephalic fins flank a smooth blue-black mouth.
 const lower=group(root);
 b.ell(pearl,V(0,-.324,.53),[1.286,.402,1.574],ivory,38,18);
 b.ell(m,V(0,.024,.13),[1.466,.706,2.128],blue,46,26,null,.19);
 b.ell(m,V(0,.188,.729),[1.532,.51,1.573],ink,34,21);
 b.ell(m,V(0,.035,-1.199),[.741,.477,1.692],ink,28,16);
 b.ell(m,V(0,.02,2.039),[.957,.289,.285],0x071621,36,19);
 // Round upper lip, pigmented seam and a pale highlight below. No
 // exposed row of teeth. The hinged lower plate hides the third light.
 for(const edge of [0,1]){
    const pts=[],width=[],colors=[];
    for(let j=-18;j<=18;j++){
       const f=j/18,k=1-f*f;
       pts.push(V(.953*f,.022+(.21-.067*edge)*k+.016*cos(5*f),2.126+.208*k-.025*edge));
       width.push([.086*k+.027,edge?.023:.089*k+.023]);
       colors.push(edge?0x659795:abs(f)>.65?0x234655:0x193a4d)
    }
    joint(b,edge?pearl:enamel,pts,width,colors,11)
 }
 for(const s of signs){
   b.ell(m,V(s*.96,.055,1.354),[.693,.529,.906],0x143141,23,19);
   const socket=V(s*1.15,.176,1.846);
   tidalEye(b,sea,socket,s,.284,.238,.313,'ray');
   // One continuous scroll per fin. The inside is pale and the rim
   // rolls back to a dark leading edge instead of a pair of tusks.
   const q=b.get(m),start=q.p.length/3,cols=18;
   for(let j=0;j<=21;j++){
      const u=j/21,k=sin(Math.PI*u),w=.282+.119*k-.102*u;
      for(let l=0;l<=cols;l++){
         const f=l/cols,a=(1.28+.26*u)*Math.PI*f+.84-.81*u;
         const p=V(s*(1.114+.183*k+.058*u+w*cos(a)),
            -.061-.109*k+.285*u*u+.872*w*sin(a),
            1.526+1.488*u-.158*(f-.35)**2-.247*u**4*f);
         const c=C(ink).lerp(C(teal),.43+.42*sin(a-.872))
            .lerp(C(ivory),smooth((f-.572)/.341)*(.66+.29*u))
            .lerp(C(0x779f96),smooth((u-.881)/.119)*.78);
         b.vert(q,p,c,f,u);const i=start+j*(cols+1)+l;
         if(j&&l){
            if(s>0)q.i.push(i-cols-2,i-cols-1,i,i-cols-2,i,i-1);
            else q.i.push(i,i-cols-1,i-cols-2,i-1,i,i-cols-2)
         }
      }
   }
   for(let j=0;j<5;j++){
     const p=V(s*(.46+.089*j),-.644+.048*j,1.018-.23*j);
     b.ell(m,p,[.328,.032,.14],0x242325,16,7,new T.Euler(.09,-.495*s,.225*s));
     b.ell(pearl,add(p,0,-.011,-.071),[.349,.042,.098],ivory,15,6,new T.Euler(.078,-.443*s,.249*s))
   }
   for(let j=0;j<60;j++){
     const x=.89*r(),z=(r()*2.63)-.847;
     const y=.045+.687*sqrt(max(0,1-(x/1.462)**2-(z/2.18)**2));
     b.ell(pearl,V(s*x,y,z+.13),[.039,.023,.056],j%2?ivory:0x79b7b0,5,3)
   }
   // The lamp sits in the leading edge, clear of the furled fins.
   b.ell(m,V(2.194*s,.305,1.326),[.512,.435,.423],blue,25,13);
   // Triangular dorsal ridge.
   const a=V(s*.027,.275,-.48),c=V(0,1.372,-1.956),d=V(s*.076,.144,-2.296);
   b.quad(m,a,V(s*.048,1.03,-1.479),c,d,blue,1,1,0,0,ink);
   b.branch(enamel,[a,V(s*.048,1.03,-1.479),c],.058,.009,teal)
 }
 b.build(root,false);
 lower.position.set(0,-.102,1.13);
 b.ell(pearl,V(0,-.076,.914),[.931,.144,.479],ivory,28,13);
 b.ell(m,V(0,.02,.93),[.891,.102,.405],lip,22,11);
 b.build(lower,false);
 let stem=root;
 const spine=[];
 for(let j=0;j<13;j++){
   const g=group(stem),a=.19*(1-j/13)**1.6+.026,z=.392;
   g.position.set(0,j===0?-.012:0,j===0?-2.38:-z);
   b.tube(enamel,V(),V(0,0,-z-.047),a,.85*a,j<3?ink:blue,9);
   if(j>8)b.tube(pearl,V(0,.02,0),V(0,.172,-.27),.042,.001,ivory,6);
   b.build(g,false);stem=g;spine.push(g)
 }
 const lights=[sea.lamp(root,V(-2.268,.371,1.628),.93),sea.lamp(root,V(2.268,.371,1.628),.93),sea.lamp(root,V(0,.037,2.317),.931)];
 return {root,lights,span:11.67,pose(u,drive,loss,dead,flash,fold,act){
   for(const run of fins)run(u,drive,dead);
   for(const [i,o] of spine.entries()){
      const sweep=act?.special?smooth((act.special.spin-.184)/.29)*(1-smooth((act.special.spin-.778)/.195)):0;
      o.rotation.y=.166*sin(4.74*u-.32*i)*(1-sweep)+.308*sweep;o.rotation.x=.099*cos(2.94*u-.394*i)
   }
   const open=loss[0]&&loss[1];
   lower.rotation.x=.102+.323*Number(open)+.073*sin(u*6.259)+drive*.18;
   lights[2].root.visible=open;
   root.updateMatrixWorld(true);
   for(let j=0;j<lights.length;j++)lights[j].move(u,loss[j],drive,flash[j])
 }}
}
