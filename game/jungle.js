const tideBark=wetTrees(mat(0xe2ddcd,'island_tree_01_branches_diff',{normalMap:tex('island_tree_01_branches_nor_gl',true),normalScale:new T.Vector2(.88,.88),shininess:27,specular:0x454c47}),'tideline');
const mossDress=tideBark.onBeforeCompile;
tideBark.onBeforeCompile=g=>{
 mossDress(g);
 g.uniforms.saltwater={value:waveSlope};
 g.fragmentShader='uniform sampler2D saltwater;\n'+g.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 ta=texture2D(saltwater,p0.xz*.217+p0.y*vec2(.018,.163)).rgb;
    vec3 tb=texture2D(saltwater,(p0.xy+vec2(-.66,.36)*p0.z)*1.326).rgb;
    float stripe=smoothstep(.33,.726,.581*ta.b+.488*tb.b);
    float waterStain=smoothstep(.114,.48,p0.y+.166*(tb.b-.5));
    float greyFilm=smoothstep(.61,.744,tb.b*.683+.421*ta.b)*smoothstep(.107,.695,p0.y);
    float skyRim=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
    outgoingLight=outgoingLight*vec3(1.138,.996,.893)*(.99+.82*stripe)+vec3(.017,.018,.015)*waterStain*(.471+.76*stripe);
    outgoingLight+=vec3(.061,.064,.055)*greyFilm*max(.089,normW.y*.81+.257);
    outgoingLight+=vec3(.018,.027,.028)*skyRim*(.31+stripe*.634);
    #include <opaque_fragment>
 `)
};
// ヤエヤマヒルギの支柱根を観察。曲率をばらした親根、そこから水へ落ちる枝根、冠水した樹皮。
// Roots share the bank's indexed meshes. No per-root draw calls or billboard cards.
function estuaryGroves(B,start){
 const saved=groveSeed,environment=seed;
 groveSeed=0x4fe78a10^(start*267);
 function range(a,b){return vr(a,b)}
 function leafKnot(from,side,size){
   let radial=range(0,TAU);
   for(let j=0;j<6;j++){
    let p=radial+TAU*j/6;
    let h=range(.12,.71);
    stemLeaf(B,from,V(cos(p),h+.41*sin(p),sin(p)),size*range(.136,.321),size*range(.036,.087),range(.68,1.32),j%2===1)
   }
 }
 const barkTones=[0xb19e87,0x958370,0x756b5e,0x908b78,0x887157,0x776250,0xc3b394];
 const wetShade=()=>barkTones[Math.floor(noiseLeaf()*barkTones.length)];
 for(let s of signs)for(let j=0;j<4;j++){
    let station=start+2.3+j*8.01+range(-1.7,1.71);
    if((s<0?[139,316]:[32,57,191,355]).some(k=>abs(station-k)<5.61))continue;
    if((s===1?[16,230]:[113,327.8]).some(k=>abs(station-k)<4.56))continue;
    if(noiseLeaf()<.14)continue;
    let spread=range(.704,1.218),z=station,edge=range(6.38,8.38),root=here(z,s*edge,range(.707,1.814)),x=root.x;
    // Pioneer clumps send their props out on one side. Older stools 
    // develop a lower, tangled lattice. Keep the navigable channel open.
    let form=.5+.5*sin(z*.159+s*2.37+.24*cos(z*.76));
    const lean=.43*cos(z*.286+s*1.59);
    root.y=.253+root.y*(.276+form*.657);
    root.x+=s*.44*(1-form);
    root.z+=lean*.68;
    // The bridge was here first. Colonies expand along the faces of the
    // old wing walls and leave the upper part of the concrete unobstructed.
    for(const [b,skew] of [[39,-.083],[157,.171],[271,-.061],[361,.117]]){
       const relZ=root.z+b-(root.x-path(b))*skew;
       if(abs(relZ)<4.51){
          const dist=3.518+.22*abs(relZ);
          root.z+=Math.sign(relZ||1)*dist-relZ;
          root.x-=s*.569;
          spread*=.736+.0454*abs(relZ)
       }
    }
    spread*=.786+.214*form+.156*cos(.68*z);
    // An asymmetric trunk leans away from the bank towards daylight before branching.
    let heel=add(root,range(-.128,.136),.526*spread,.225),
        joint=add(root,-s*range(.29,.83),2.43*spread,.57),
        top=add(joint,s*range(-1.36,.58),range(2.45,4.54),range(-1.17,2.28));
    timber(B,tideBark,[root,heel,step(heel,joint,.47).add(V(-s*.349,0,.187)),joint,top],.168*spread,.069,wetShade(),7,.156);
    for(let b=0;b<3;b++){
     let splay=step(joint,top,range(.02,.76)),tip=add(splay,-s*range(.824,2.451),range(.64,1.943),range(-1.415,1.905));
     timber(B,tideBark,[splay,add(step(splay,tip,.49),.113,.021,-.228),tip],.079,.024,wetShade(),5);
     plume(B,splay,tip,range(.691,1.33),true);leafKnot(tip,s,1.35);
     if(b===1){
       let v=step(splay,tip,.554);
       for(let i=0;i<range(4,10);i++){
          let o=add(v,range(-.26,.26),.018,range(-.32,.32)),h=range(.61,2.08);
          let k=add(o,.076,-h*.41,.052),p=add(o,-.069,-h,.016);
          B.tube(mature,o,k,.014,.009,0x775c42,4);B.tube(mature,k,p,.009,.003,0x675542,4)
       }
     }
    }
    let n=7+Math.floor(5.3*form+noiseLeaf()*6);
    for(let k=0;k<n;k++){
      let angle=TAU*(k+range(-.47,.44))/n+lean,arcLen=spread*range(.83,2.636)*(.86+.17*cos(2*lean+2.4*angle)),
          ff=k%4===0?range(1.023,1.805):range(.006,.632),
          base=ff<.53?step(root,heel,ff/.53):step(heel,joint,(ff-.53)/1.46),
          offset=V(-s*cos(angle)*arcLen+lean*.54,0,sin(angle)*arcLen*(1.01+.389*form)+lean),
          tip=root.clone().add(offset);
      tip.y=range(-1.042,-.719);
      let width=(k%3===0?.117:.076)*range(.612,1.24);
      // Dense inner stilt roots reach the same moist bank. A smaller
      // number of outer runners break away at an angle and arch back in.
      let matureRoot=k%4===1||k%7===0;
      if(!matureRoot){
         tip.x=lerp(root.x,tip.x,.79);tip.z=lerp(root.z,tip.z,.81);
      }
      let elbow=step(base,tip,.32);elbow.y=base.y-range(-.14,.55)*(.57+form*.44);
      elbow.z+=.254*cos(2*angle);
      elbow.x+=.118*cos(angle*4.14+z);
      if(matureRoot)elbow.y+=.18*cos(angle*1.81);
      let wrist=step(base,tip,.791);wrist.y=range(.0,.439)+.178*form;
      wrist.x+=.179*sin(3.2*angle);wrist.z+=.161*cos(4.69*angle+.62*z);
      if(!matureRoot)wrist.y-=.128;
      let end=tip.clone().lerp(wrist,.271);end.y=range(-.312,.053);
      end.x+=.124*sin(1.93*angle);
      end.z+=.097*cos(9.44*angle);
      tip.x+=.186*cos(2.79*angle);
      let col=tint(wetShade(),.58+.38*form).multiply(C(0xffdfcd));
      timber(B,tideBark,[base,elbow,wrist,end,tip],width*(matureRoot?1.19:1.06),width*range(.289,.574),col,6,.148);
      // Branch points remain physically attached. The outer toe often arches back in.
      if(k%3!==0){
         let anch=noiseLeaf()>.526?elbow:wrist,sign=k%2?1:-1;
         let shoe=add(end,-s*range(.21,1.359),0,sign*range(.121,.923));shoe.y=-.671;
         let kn=step(anch,shoe,.527);kn.y=anch.y*range(.36,.86)+.087;kn.x-=s*range(.021,.166);
         let nad=step(kn,shoe,.473);nad.z+=sign*.093;nad.y+=.083;
         nad.x+=.091*sin(angle*3.63);
         timber(B,tideBark,[anch,kn,nad,shoe],width*.588,width*.239,wetShade(),5,.172);
         if(k%2){
           let p=add(kn,.045,-.28,.133);
           B.tube(mature,kn,p,.024,.021,col,5);
           B.tube(mature,p,add(p,.088,-.957,.137),.021,.007,col,5)
         }
      }
      if(k%3===1){
       let newtwig=add(wrist,s*range(-.318,.281),range(.32,.794),.21);
       timber(B,tideBark,[wrist,add(step(wrist,newtwig,.49),.069,.098,-.072),newtwig],.043,.008,wetShade(),5);
       leafKnot(newtwig,s,range(.74,1.12))
      }
      if(k%3===2){
       let p=step(end,wrist,.193),R=range(.032,.056);
       B.ell(mature,p,[R,.041,R],0xb4a583,6,4)
      }
    }
    // Small fringe colonies at the edge where the current exposes emerging roots.
    for(let k=0;k<17;k++){
      let v=add(root,-s*range(.386,2.23),0,range(-2.33,2.539));v.y=-.649;
      let z=range(.268,.921),p=add(v,range(-.124,.141),z,.16);
      let tone=wetShade(),branch=add(step(v,p,.66),s*.106,.053,.063*sin(z+k));
      B.branch(tideBark,[v,branch,p],.044,.013,tone,5,.9);
      if(k%4===2){
         let c=add(p,.11*s,.116,.134),f=add(c,.112*s,-.087,.17);
         let tip=add(f,.091*s,-.76,.23);
         B.branch(tideBark,[p,c,f,tip],.018,.007,tone,4);
      }
      if(k%7===2&&z>.731)leafKnot(p,s,.652)
    }
 }
 seed=environment;groveSeed=saved
}
