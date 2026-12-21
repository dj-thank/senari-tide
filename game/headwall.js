// 黒磯隧道. The ends are the only places where the land meets the aerial
// line. Return walls run down to a wave-cut rock shelf below the ballast.
// The crown has its own voussoirs and a lime-streaked band of English bond.
function buildCutting(wall,stipple,bar,cedar){
 const B=new Bucket(),random=localRandom(118726),rnd=(a,b)=>lerp(a,b,random());
 const course=canvasMap(1024,512,g=>{
    g.fillStyle='#4c4339';g.fillRect(0,0,1024,512);
    for(let j=0;j<28;j++){
       const w=1024/(j%2?12:23),h=512/28;
       for(let i=-1;i<=1024/w;i++){
          const x=(i+(j%2?.52:0))*w,y=j*h;
          const n=rnd(.745,1.12),s=rnd(-9,9);
          g.fillStyle='rgb('+[141*n+s,92*n,71*n-s*.4].map(Math.round)+')';
          g.fillRect(x+1,y+.87,w-1.94,h-1.84);
          g.fillStyle='rgba(241,220,171,.21)';g.fillRect(x+1,y+1,w-2,rnd(.56,1.93));
          g.fillStyle='rgba(36,19,12,.3)';g.fillRect(x+1,y+h-2.31,w-2,rnd(.4,1.52));
          for(let l=0;l<39;l++){
            g.fillStyle=random()>.49?'rgba(26,21,20,.127)':'rgba(255,231,182,.116)';
            g.fillRect(x+w*random(),y+h*random(),rnd(.67,4.13),rnd(.41,2.31))
          }
       }
    }
    for(let i=0;i<174;i++){
       const x=random()*1024,y=random()*512,width=2+random()**3*35;
       const white=random()>.72;
       const gradient=g.createLinearGradient(x,y,x+4,y+rnd(32,186));
       gradient.addColorStop(0,white?'#ffe9b33a':'#0b2e1d4c');gradient.addColorStop(1,'#18301900');
       g.fillStyle=gradient;g.fillRect(x,y,width,192)
    }
 });
 course.wrapS=course.wrapT=T.RepeatWrapping;
 const brick=mat(0xffffff,null,{map:course,bumpMap:course,bumpScale:.046,specular:0x1f1d17,shininess:8});
 const box=(m,x,y,z,w,h,l,col,rep=.25)=>B.box(m,V(x,y,z),w,h,l,col,rep);
 const crown=(a,r,z)=>V(r*cos(a),3.39+r*sin(a),z);
 function apron(a,b,c,d,col){
    // UVs refer to the wall, so the brick courses flow past the arch.
    const geom=B.get(brick),n=geom.p.length/3;
    for(let p of [a,b,c,d])B.vert(geom,p,C(col),p.x*.168,p.y*.369);
    geom.i.push(n,n+1,n+2,n,n+2,n+3)
 }
 const courseCount=43;
 for(let i=0;i<courseCount;i++){
    const a=Math.PI*i/courseCount,b=Math.PI*(i+1)/courseCount;
    B.quad(stipple,crown(a,4.09,-.056),crown(b,4.09,-.056),crown(b,4.98,-.056),crown(a,4.98,-.056),0x342d25,.336,.21);
    const pa=crown(a,4.79,0),pb=crown(b,4.79,0);
    apron(pa,pb,V(pb.x,10.11,0),V(pa.x,10.11,0),tint(0xd4b596,rnd(.72,1.02)));
    for(const [r1,r2,deep,tone] of [[4.117,4.886,.366,0xe2ccb3],[4.88,5.03,.201,0xa99578]]){
      const key=i===21&&r1<4.5,nose=key?.619:deep+rnd(-.028,.041);
      const l=crown(a+.0016,r1,nose),h=crown(a+.0016,r2+(key?.279:0),nose),m=crown(b-.0016,r2+(key?.279:0),nose),q=crown(b-.0016,r1,nose);
      B.quad(stipple,l,h,m,q,tint(tone,rnd(.762,1.18)),.214,.143,.114*i,i%5*.13);
      B.quad(stipple,q,l,crown(a,r1,-.36),crown(b,r1,-.36),0x806656,.134,.34,.144*i);
      B.quad(stipple,m,h,crown(a,r2,-.061),crown(b,r2,-.061),0x92806c,.118,.26);
      B.quad(stipple,l,crown(a,r1,-.088),crown(a,r2,-.088),h,0x5b4d3e,.248,.37)
    }
 }
 for(const s of signs){
   const x=4.785*s;
   apron(V(x,-1.62,0),V(s*11.37,-1.62,0),V(s*11.37,10.11,0),V(x,10.11,0),0xc7ad93);
   for(let j=0;j<9;j++){
     box(stipple,s*4.573,j*.513-.97,.057,.896,.508,.741,tint(0xbdac90,rnd(.67,1.15)));
   }
   box(stipple,s*4.68,3.33,.16,1.267,.419,.864,0x998979);
   box(brick,s*6.537,4.63,.15,1.738,11.34,.91,0xe5c4ac,.217);
   for(const [y,w,h,z] of [[.189,2.01,.618,1.32],[8.97,1.897,.295,1.239],[10.416,1.91,.172,1.14],[10.69,2.103,.37,1.266]]){
     box(stipple,s*6.537,y,.137,w,h,z,0xb0987f);
     box(moss,s*6.537,y+h*.5+.027,.161,w*.962,.096,z*.916,0x7b8039)
   }
   box(stipple,7.711*s,-1.866,-.931,7.19,2.7,2.267,0x625041);
   // Slant the training wall into the approach cut. Carry the signalling wire
   // into a porcelain bracket instead of terminating it in open air.
   for(let j=0;j<4;j++){
      const a=V(s*(7.72+1.12*j),1.16-.387*j,.061+3.579*j),b=add(a,1.12*s,-.387,3.581);
      B.beam(stipple,a,b,1.46,11.247-1.011*j,0x968473,Y,.194);
      B.beam(moss,add(a,0,5.617-.505*j,0),add(b,0,5.617-.505*j,0),1.689,.416,0x868357,Y,.29);
      if(j<3)for(let n of [0,1]){
         const ax=V((j?6.723+1.12*j:4.191)*s,2.217+.269*n+.224*j,3.58*j+.32);
         const bx=V((6.723+1.12*(j+1))*s,ax.y+.224,ax.z+3.58);
         if(j===2)B.tube(bar,bx,add(bx,.927*s,.107,0),.076,.048,0x554837,8);
         const mid=step(ax,bx,.5);mid.y-=.189;
         B.branch(bar,[ax,mid,bx],.029,.029,0x2e302a,6);
         B.tube(stipple,ax,add(ax,(j?.562:.325)*s,0,0),.073,.076,0xd7d4ca,7)
      }
   }
 }
 box(brick,0,-2.239,-.368,16.3,2.866,2.311,0xbfab89);
 for(let [y,h,w] of [[8.858,.17,1],[9.03,.215,.84],[10.029,.196,1.181],[10.224,.261,1.424]]){
    box(stipple,0,y,.005,21.138,h,w,0xd2c0a5)
 }
 for(let j=-19;j<=19;j++)box(brick,.282*j,8.719,.132,.19,.163,.386,0xac9573);
 const enamel=canvasMap(512,142,g=>{
   g.fillStyle='#362e22';g.fillRect(0,0,512,142);
   g.lineWidth=4;g.strokeStyle='#ae915c';g.strokeRect(7,7,498,128);
   g.font='bold 86px "Yu Mincho",serif';g.fillStyle='#dabd7f';g.textAlign='center';g.textBaseline='middle';g.fillText('黒 磯 隧 道',256,76)
 });
 const slab=mk(new T.PlaneGeometry(2.783,.789),new T.MeshBasicMaterial({map:enamel,color:0xe9c096}),wall,false,false);
 slab.position.set(0,9.535,.459);
 box(stipple,0,9.535,.165,3.021,.944,.554,0xe5d7c2);
 // Real topography rather than a cap in midair. At the mouth the talus
 // slopes down from behind the coping on both banks to the intertidal zone.
 const stone=mat(0xd4bea1,'rock_moss_set_01_diff_1k',{normalMap:tex('rock_moss_set_01_nor_gl_1k',true),normalScale:new T.Vector2(.973,1.13)});
 function ridge(s){
    const grid=[];
    const N=36,P=21;
    for(let i=0;i<=N;i++){
       grid.push([]);
       for(let j=0;j<=P;j++){
          const a=i/N,u=j/P,q=1.-u;
          const h=-18.1+u*(40.86+10.01*sin(a*3.19+s*1.31)+.84*cos(a*17.4)+5.53*sin(a*6.94+1.58));
          const x=6.996+a*55.17+q*q*9.44+u*(.471+1.462*cos(2.944+s+6.41*a))+.316*sin(q*14.54);
          const z=6.266+19.46*a+7.3*sin(a*14.535+u*3.242+2.263*s)+6.73*sin(a*4.6+s)+3.148*cos(a*26.8+u*8.17)-17.73*u;
          const v=V(s*max(i?7.782:6.765,x+rnd(-.582,.582)),h+rnd(-.82,.82),min(z+rnd(-1.032,1.142),-1.56+141.*a));
          if(!i){v.x=6.83*s;v.z=-1.14}
          grid[i].push(v);
          if(i&&j){
            const A=grid[i-1][j-1],B0=grid[i][j-1],C0=grid[i-1][j];
            const tone=tint(0x9e9b7e,rnd(.72,1.07)*(.47+.67*u));
            B.quad(stone,A,B0,v,C0,tone,.482,.505,.482*i,.505*j);
          }
          if(j>=P-1||i>1&&j>P*.43&&random()<.233){
             const h0=j===P?rnd(2.44,6.06):rnd(.698,2.148);
             cedar(B,v,h0);
             if(j===P)cedar(B,add(v,s*.81,-.768,.25),h0*.761)
          }
       }
    }
 }
 for(let s of signs)ridge(s);
 // Bedrock over, never across, the bore. A lip of seedling trees
 // catches the direct light at the skyline.
 const bluff=[];
 for(let i=0;i<=28;i++){
    const x=(i-14)*.762;
    const h=15.15+sin(.229*x)*2.41+cos(.399*x)*1.122+random()*1.36;
    const v=V(x,h,-1.69-random()*3.03);
    bluff.push(v);
    if(i)B.quad(stone,V(x-.762,9.11,-.686),V(x,9.11,-.686),v,bluff[i-1],0x938762,.265,1.412,.265*i,.125);
    cedar(B,v,rnd(1.622,4.696));
    if(i%2)cedar(B,V(x,10.29,-.21),rnd(.561,1.51))
 }
 // Substructure and riprap protect the abutment all the way to the water.
 box(stone,0,-9.47,-1.678,23.43,15.69,4.71,0x716454,.15);
 for(let s of signs){
   for(let i=0;i<49;i++){
      const w=rnd(.81,4.306),f=V(s*(5.32+rnd(.1,15.17)),rnd(-15.5,-6.86),rnd(.06,7.27));
      B.ell(stone,f,[w,rnd(1.666,4.722),w*1.441],tint(0x8b856d,rnd(.471,.947)),8,5)
   }
   // Blackened weeps and short fern sprays from the gaps in the mortar.
   for(let i=0;i<15;i++){
      const h=rnd(6.6,10.54),x=s*rnd(5.379,7.26);
      const head=V(x,h,.672);
      const tail=add(head,.084*s,-rnd(.36,2.153),.138);
      B.tube(moss,head,tail,.028,.001,0x757836,5);
      for(let j=0;j<9;j++){
         const tap=step(head,tail,rnd(0,.93)),sgn=j%2?1:-1,l=rnd(.068,.269);
         B.quad(moss,tap,add(tap,l*.42*sgn,.081,.075),add(tap,l*sgn,-.093,.173),add(tap,.075*sgn,-.026,.047),tint(0x718233,rnd(.648,1.053)),.136,.069)
      }
   }
 }
 B.build(wall,false);
 return new Set([stipple,bar,brick,stone])
}
