// A drowned boat house street on the old levelling marks. The houses
// have complete eaves, weatherboards, submerged boathouse doors and lofts.
// No billboard textures for silhouettes or human figures.
function cityInTide(parent,lit){
 const root=group(parent),village=group(root),boathouse=[],far=[],pins=[];
 const R=localRandom(72738),mix=(a,b)=>lerp(a,b,R());
 const cladding=mat(0xf8f1e7,'weathered_planks_diff',{normalMap:tex('weathered_planks_nor_gl',true),normalScale:new T.Vector2(.357,.357)});
 const concrete=mat(0xe3dfd4,'dirty_concrete_Diffuse',{specular:0x545454,shininess:19});
 const copper=metal(0xf6f9ed,34,{map:tex('rusty_metal_04_diff')});
 const windowMat=metal(0xffffff,58,{specular:0x6f8a8b});
 const ripple=new T.MeshBasicMaterial({map:bloomMap,color:0xffb76b,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,opacity:.433});
 const tar=0x282426,post=0x5e3927,wall=0xe5d3b5,trim=0x3a3530,tile=0x425258,reed=0x78724b,shell=0xf3dec3;
 function enamel(text,background,ink,size=78){
   const map=canvasMap(1024,256,(g,w,h)=>{
     g.fillStyle=background;g.fillRect(0,0,w,h);g.strokeStyle=ink;g.strokeRect(18,18,w-36,h-36);
     g.fillStyle=ink;g.textAlign='center';g.font='900 '+size+'px "Yu Mincho",serif';g.textBaseline='middle';g.fillText(text,512,134,932);
     for(let i=0;i<130;i++){
       g.fillStyle=i%3?'#37251e40':'#fff7d525';g.fillRect(R()*w,R()*h,R()*28,3)
     }
   });
   return new T.MeshBasicMaterial({map,color:0xe4c790,side:T.DoubleSide})
 }
 const painted=[
    enamel('汐　待　漁　協','#193538','#e2d4ae',157),
    enamel('丸　正　商　店','#293447','#e9c859',142),
    enamel('朝 日 製 パ ン','#902b25','#fff0d5',145),
    enamel('ハ ト ヤ 旅 館','#eee1b3','#433529',145),
    enamel('汐 待 郵 便 局','#803221','#ead8ab',131)
 ];
 function lodge(j){
    const o=group(null),b=new Bucket(),red=j===2,restaurant=j===3;
    const width=red?4.92:mix(2.771,4.713),z=red?4.76:mix(3.766,5.156);
    const h=red?4.137:restaurant?5.381:mix(3.21,4.341);
    const cl=[0x454646,0x335155,0xb34227,0x333439,0x62676d,0x476059][j%6];
    const body=R()>.51?wall:0xb5b090;
    const offset=red?.25:R()*.5-.247;
    const ridge=V(width*offset,h+width*.575+.088,0);
    // The upper floor is carried on a timber sill above the old slip.
    b.box(concrete,V(0,-2.928,0),2*width+.14,4.49,z*2+.136,0x7f7463);
    b.box(cladding,V(0,(h+1.073)/2,0),2*width,h-1.073,2*z,body);
    b.box(cladding,V(0,-.11,0),2*width-.066,2.529,2*z-.281,post);
    for(let k=0;k<7;k++){
       const x=width*(2*k/6-1);
       b.box(cladding,V(x,1.462,z+.031),.147,h+1.014,.164,0x4f3727);
       for(const s of signs){
          const zp=z*(2*k/6-1);
          b.box(cladding,V(width*s,1.473,zp),.121,h+1.149,.168,post)
       }
    }
    for(const s of signs){
       b.box(cladding,V((width-.036)*s,.986,0),.211,.194,2*z+.39,0x6e422c);
       b.box(cladding,V(0,1.113,s*z),2*width+.343,.194,.327,0x604532);
       b.box(cladding,V(0,h-.061,s*z),2*width+.411,.242,.276,0x694834);
       const eave=V(s*(width+.613),h-.067,0),peak=add(ridge,-s*.12,0,0);
       b.quad(copper,add(eave,0,0,z+.693),add(eave,0,0,-z-.493),add(peak,0,0,-z-.496),add(peak,0,0,z+.685),cl,2.5,2.32);
       b.quad(cladding,V(-width,h,s*z),add(ridge,0,0,s*z),add(ridge,.053,0,s*z),V(width,h,s*z),0x9b6a4a,1,.609);
       for(let k=0;k<=14;k++){
          const q=lerp(-z-.463,z+.658,k/14);
          b.tube(windowMat,add(eave,0,.044,q),add(peak,0,.044,q),.063,.067,cl,5);
          if(k%3===0)b.tube(cladding,add(eave,-.08*s,-.046,q),add(eave,-.79*s,-.067,q),.091,.11,0x563b2a,4)
       }
       b.beam(windowMat,add(eave,0,0,z+.706),add(peak,0,0,z+.706),.238,.208,cl);
       b.beam(cladding,add(eave,0,-.109,z+.619),add(eave,0,-.109,-z-.566),.148,.173,tar);
       b.tube(copper,V(s*(width+.186),-1,z-.186),V(s*(width+.186),h,z-.186),.065,.065,0x5e5b49,6);
       // Recessed wooden lattice windows face the channel.
       for(let w=0;w<3;w++){
          const p=V(s*(width+.079),2.347+(restaurant?.671:0),(w-1)*z*.598);
          const size=z*.42,bright=R()>.38||red;
          b.box(windowMat,p,.069,1.916,size+.22,tar);
          b.box(bright?lit:windowMat,add(p,s*.047,0,0),.079,1.626,size,bright?tint(0xffc984,mix(.215,.774)):0x325366);
          for(let v=-2;v<=2;v++)b.box(cladding,add(p,s*.126,0,v*size/4),.064,1.86,.054,trim);
          for(let v=0;v<=1;v++)b.box(cladding,add(p,s*.141,-.399+.73*v,0),.053,.049,size+.11,trim);
          b.box(cladding,add(p,s*.218,-.919,0),.554,.093,size+.42,post)
       }
    }
    b.tube(windowMat,add(ridge,0,.093,-z-.554),add(ridge,0,.093,z+.846),.172,.156,cl,9);
    b.box(cladding,V(0,.244,z+.065),width*1.52,1.43,.122,tar);
    for(let i=-2;i<=2;i++){
      const p=V(.364*width*i,2.238,z+.086);
      b.box(windowMat,p,.311*width,1.945,.103,trim);
      b.box(i%2?lit:windowMat,add(p,0,0,.089),.283*width,1.686,.084,i%2?0x78442d:0x27302e);
      b.box(cladding,add(p,0,0,.161),.066,1.798,.072,trim)
    }
    // A half-height plank balcony, rusty nail heads and a wet shutter.
    b.box(cladding,V(0,1.064,z+.586),1.773*width,.171,1.196,post);
    for(const s of signs)b.box(cladding,V(.827*width*s,.289,z+.896),.158,3.466,.149,0x684533);
    b.box(cladding,V(0,1.886,z+.933),1.779*width,.102,.158,0x835336);
    if(j<5){
       const p=V(0,h-.227,z+.33),w=min(6.18,width*1.73);
       b.box(copper,p,w+.15,w*.25+.135,.227,0x816349);
       const label=mk(new T.PlaneGeometry(w,w*.25),painted[j],o,false,false);
       label.position.copy(add(p,0,0,.119))
    }
    if(j%3===0||red){
       const p=V(width*.52,h+1.556,-z*.26);
       b.box(concrete,p,.794,3.179,.798,0xaa6b4a);
       b.box(copper,add(p,0,1.648,0),1.079,.199,1.076,0x73594c);
       for(let j=0;j<6;j++)b.box(cladding,add(p,0,1.512-.162*j,0),.807,.035,.81,0x513427)
    }
    if(j%2===1){
       const top=add(ridge,1.207,2.286,z*.33);
       b.tube(windowMat,add(top,0,-3.031,0),top,.041,.025,0x413e36,5);
       for(let v=0;v<5;v++){
          const p=add(top,0,-v*.106,-.492+v*.233);
          b.tube(windowMat,add(p,-.571,0,0),add(p,.571,0,0),.022,.018,0xc8b891,4)
       }
    }
    b.build(o,false);return o
 }
 const templates=Array.from({length:9},(_,j)=>lodge(j));
 const landmark=(o,post,x,y=0,rot=0)=>{village.add(o);pins.push({o,post:signalBook.distance(post),x,y,rot})};
 landmark(templates[2].clone(),137.13,16.2,-1.08,-.653);
 landmark(templates[4].clone(),142.64,-19.8,-1.61,.82);
 for(let i=0;i<16;i++){
    const m=group(village),s=i%2?1:-1,idx=[0,1,3,5,6,7,8][i%7];
    const h=templates[idx].clone();m.add(h);h.rotation.y=-s*mix(.347,1.347);
    const next=templates[5+(i%4)].clone();m.add(next);
    next.rotation.y=h.rotation.y+.33;
    next.position.set(9.543*s,-.341,-4.996);next.scale.setScalar(.896);
    const q=20*i+mix(-2.81,2.81);
    boathouse.push({o:m,s,x:s*mix(15.22,24.117),q,y:mix(-4.291,-1.183),a:mix(-.142,.142)})
 }
 // A leaning, square watchtower with a suspended bell and a four-sided
 // tiled roof. It first appears between two floods, then beside the eel.
 function belfry(){
    const o=group(null),b=new Bucket(),w=2.84;
    b.box(concrete,V(0,-1.074,0),6.721,6.341,6.713,0x87715b);
    for(const s of signs)for(const k of signs){
       const a=V(w*s,.637,w*k),p=V(1.96*s,14.381,1.96*k);
       b.tube(copper,a,p,.341,.207,0xa64d35,9);
       for(let j=0;j<4;j++){
          const p0=step(a,p,j*.238),p1=step(a,p,(j+1)*.238);
          b.beam(copper,p0,V(-p1.x,p1.y,p1.z),.133,.136,0x854b34);
          b.beam(copper,p0,V(p1.x,p1.y,-p1.z),.141,.133,0xe7ad6b);
          b.ell(copper,p0,[.38,.246,.363],0x5e4937,8,5)
       }
    }
    for(let i=0;i<6;i++){
       const y=2.12+2.101*i;
       b.box(copper,V(0,y,0),6.67-.226*i,.232,6.67-.226*i,0x564136);
       for(const s of signs){
          for(let k=-3;k<=3;k++)
             b.tube(copper,V(s*(3.251-i*.113),y,.743*k),V(s*(3.251-i*.113),y+.892,.743*k),.042,.031,0xa95436,6);
          b.box(copper,V(s*(3.252-i*.113),y+.881,0),.076,.073,5.227,0xb27550)
       }
    }
    for(const s of signs){
       b.tube(copper,V(2.488*s,12.74,0),V(2.488*s,17.468,0),.183,.156,0x754937,8);
       for(const j of signs){
          b.tube(copper,V(s*2.161,12.55,j*2.161),V(s*2.161,17.262,j*2.161),.139,.135,0x6e4026,8)
       }
    }
    b.box(cladding,V(0,17.234,0),5.845,.301,5.843,trim);
    for(let i=0;i<4;i++){
       const a=.785398+i*TAU/4,c=a+TAU/4;
       const e=V(4.903*cos(a),17.135,4.903*sin(a)),f=V(4.903*cos(c),17.135,4.903*sin(c));
       b.quad(copper,e,f,V(.01,19.575,0),V(0,19.575,0),0x3c5a54,3.8,1.73);
       b.tube(copper,e,V(0,19.675,0),.154,.113,0xaf8c5b,8)
    }
    b.tube(copper,V(0,19.584,0),V(0,21.728,0),.143,.061,tile,8);
    b.ell(lit,V(0,21.839,0),[.219,.213,.213],0xff6a54,10,6);
    b.tube(copper,V(0,16.78,0),V(0,14.286,0),.724,1.478,0x56755f,26,1,true);
    b.tube(copper,V(0,14.418,0),V(0,14.139,0),1.403,1.636,0xb48243,26);
    b.ell(copper,V(0,14.012,0),[.348,.34,.349],0x272523,14,9);
    for(let j=0;j<4;j++){
       const a=14.669+.447*j;
       ring(b,copper,V(0,a,0),1.408-.128*j,.063,0x916e41,24)
    }
    b.tube(cladding,V(1.52,14.684,-2.637),V(1.52,14.684,1.979),.201,.201,post,9,1,true);
    b.build(o,false);shine(o,V(0,21.938,0),0xff6143,3.364,.947);return o
 }
 const bell=belfry();
 landmark(bell,205.572,-19.479,-3.71,.301);bell.rotation.z=-.173;
 landmark(bell.clone(),189.693,22.421,-7.807,-.44);
 // One moored trawler, crossed masts and a half-sunken bus stop give the
 // viewer human-scale depth cues even if they ignore the radio.
 const pier=group(null);
 {
    const b=new Bucket();
    for(let j=0;j<5;j++){
       const z=j*3.75-8;
       for(const s of signs){
          b.tube(cladding,V(s*1.433,-4,z),V(s*1.433,1.684+.316*cos(j),z),.179,.144,trim,10);
          ring(b,cladding,V(s*1.433,.602,z),.191,.034,0x806f51,10)
       }
       b.box(cladding,V(0,.246,z),3.261,.216,3.644,post);
       b.tube(copper,V(1.433,.201,z),V(1.433,1.171,z),.068,.049,tile,6)
    }
    b.tube(copper,V(1.438,1.157,-8.1),V(1.438,1.157,7.321),.043,.042,tile,6);
    for(let i=0;i<3;i++){
       const p=V(.737-.613*i,.906,-1.381+1.116*i);
       b.tube(copper,add(p,0,-.57,0),add(p,0,.571,0),.37,.37,i%2?0x576751:0x973525,14,1,true);
       ring(b,copper,add(p,0,.385,0),.373,.038,0x414c46,14)
    }
    b.tube(copper,V(.835,.124,-5.583),V(.835,6.929,-5.583),.093,.04,0x54432e,7);
    b.box(copper,V(.835,5.48,-5.583),1.49,1.106,.094,0xac5e32);
    b.tube(lit,V(.835,6.881,-5.558),V(.835,7.453,-5.558),.123,.123,0xffcc67,8,1,true);
    b.build(pier,false)
 }
 for(let j=0;j<15;j++){
    const p=pier.clone(),s=j%2?-1:1;
    landmark(p,123+j*5.334,s*(j%2?9.02:12.474),-1.09+R()*.821,.211*s);
    p.rotation.z=mix(-.21,.21)
 }
 const tender=group(village),boat=group(tender),boatLight=group(boat);
 const hull=metal(0xffffff,28,{normalMap:tex('rusty_metal_04_nor_gl',true),normalScale:new T.Vector2(.36,.36)});
 {
    const b=new Bucket();
    const rubber=0x242d34,signal=0xdb5421,cream=0xd4d6bc;
    b.box(hull,V(0,.194,0),2.401,.554,7.936,rubber);
    b.box(cladding,V(0,.471,0),2.265,.149,7.987,0x6b563c);
    for(const s of signs){
       const a=V(s*1.304,.489,4.041),q=V(s*1.304,.489,-3.336),
          nose=V(s*.893,.673,-4.066);
       b.tube(hull,a,q,.432,.414,signal,19,1,true);
       b.ell(hull,a,[.426,.431,.413],signal,18,11);
       b.tube(hull,q,nose,.413,.349,signal,19);
       b.tube(hull,nose,V(0,.765,-4.477),.353,.326,signal,19);
       b.tube(hull,V(s*1.714,.547,4.061),V(s*1.714,.547,-3.263),.059,.053,rubber,7);
       for(let j=0;j<9;j++){
          const p=V(s*1.306,.49,3.86-.823*j);
          ring(b,hull,p,.424,.031,j%4===0?cream:rubber,14,Z);
          b.box(hull,add(p,s*.318,.29,0),.151,.071,.241,rubber)
       }
       // Inverted U radio arch and a single blue rotating signal.
       b.tube(galv,V(s*1.022,.522,2.964),V(s*1.022,2.61,2.659),.051,.052,cream,7);
       b.box(galv,V(.573*s,.773,3.958),.774,.871,.771,0x354149);
       b.tube(galv,V(.563*s,-.283,4.101),V(.563*s,.786,4),.146,.211,0x2e3637,8);
       b.box(lit,V(.568*s,1.067,4.352),.297,.051,.029,0xfebb5b);
       b.box(galv,V(.88*s,.898,2.604),.143,.201,.414,0xefc884)
    }
    b.box(galv,V(0,2.619,2.654),2.249,.093,.164,cream);
    b.tube(galv,V(.766,2.65,2.626),V(.769,4.068,2.548),.027,.007,0x3f4441,5);
    b.box(hull,V(0,1.113,-2.871),1.148,1.302,.779,cream);
    b.box(windowMat,V(0,1.901,-3.173),1.178,.484,.067,0x304d60);
    b.box(lit,V(0,2.731,2.667),.434,.167,.25,0x53ace5);
    // Two ranks of eight evacuees, compressed profiles in weather hoods.
    const slicker=[0xb27422,0x355551,0x733b29,0xc29634,0x37596a];
    for(let i=0;i<8;i++){
       const z=2.541-.651*i;
       b.box(hull,V(0,.683,z),2.061,.184,.391,0x4c4837);
       for(const s of signs){
          const p=V((.596+R()*.136)*s,.968+R()*.104,z),c=slicker[Math.floor(R()*5)],v=.93+R()*.13;
          const slouch=new T.Euler(.13,s*.313,-s*.104);
          b.ell(cladding,p,[.278*v,.397*v,.244],c,9,7,slouch);
          b.ell(hull,add(p,0,.099,.132),[.269,.313,.192],0xe55722,10,6,slouch);
          b.box(lit,add(p,0,.17,.313),.299,.041,.037,0xdaba8b);
          b.ell(hull,add(p,0,.151,-.014),[.378,.113,.201],0xd26b2f,9,6);
          b.ell(cladding,add(p,.041*s,.486,-.041),[.163*v,.209,.178*v],c,11,7,slouch);
          b.ell(cladding,add(p,.041*s,.447,-.166),[.135,.143,.081],0x7f4d32,8,6);
          b.ell(hull,add(p,.041*s,.597,-.056),[.183,.085,.206],i%2?cream:0xe69b2e,10,5)
       }
    }
    b.build(boat,false);
    const blue=shine(boatLight,V(0,2.801,2.681),0x7abaff,2.771,.781);
    boatLight.userData.strobe=blue
 }
 // The stern throws two spreading wakes. Foam colour fades out toward
 // the train using vertex alpha, without filling the whole screen with fog.
 const foam=new T.BufferGeometry(),idx=[],pos=[],uv=[],rows=33;
 for(let i=0;i<=rows;i++){
    const f=i/rows;
    for(let j=0;j<2;j++){
       const x=1.202+f*3.261+j*(.418+1.084*f);
       pos.push(x,.069+j*.078,2.45+15.677*f);
       uv.push(j,f);
       const n=i*2+j;if(i&&j)idx.push(n-3,n-2,n,n-3,n,n-1)
    }
 }
 foam.setAttribute('position',new T.Float32BufferAttribute(pos,3));foam.setAttribute('uv',new T.Float32BufferAttribute(uv,2));foam.setIndex(idx);
 const wakeMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
   uniforms:{time:{value:0}},
   vertexShader:'varying vec2 u;uniform float time;void main(){u=uv;vec3 p=position;p.y+=.073*sin(uv.y*34.-time*7.);p.x+=.221*sin(uv.y*36.-time*6.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
   fragmentShader:'varying vec2 u;uniform float time;void main(){float p=fract(sin(dot(floor(vec2(u.x*24.,(u.y-time*.693)*143.)),vec2(61.473,3.617)))*45676.452);float q=1.-smoothstep(.031,.499,abs(u.x-.5));gl_FragColor=vec4(.823,.929,1.,(.19+.676*p)*q*(1.-u.y));}'});
 for(const s of signs){const f=mk(foam,wakeMat,tender,false,false);f.scale.x=s}
 const turbulent=group(village),clouds=group(turbulent);
 // Rain breaks up the path of each illuminated window on the water.
 const lightStrip=new T.PlaneGeometry(1,1);
 for(let j=0;j<12;j++){
    const p=mk(lightStrip,ripple,clouds,false,false);p.rotation.x=-Math.PI/2;
    far.push(p)
 }
 const constellations=[];
 for(let i=0;i<48;i++){
    const b=new Bucket(),s=i%2?1:-1;
    const p=V(s*(18.76+R()*48),0,-3-R()*150);
    b.box(lit,p,.253,.287,.341,0xffbe65);
    const g=group(village);
    b.build(g,false);g.position.y=.481+R()*2.146;
    constellations.push(g)
 }
 // Only static, authored events approach the rail. The wind and the water
 // change each frame, but the position of a shop is tied to one track mark.
 function move(r,u,water,menu){
    const live=r.id===6&&!menu&&r.u>114&&r.u<274;
    root.visible=live;if(!live)return;
    const q=r.d;
    const curve=z=>alignment.offset(r.d,z)*min(1,29/max(1,z));
    let bright=0;
    for(const a of boathouse){
       const z=(9824+a.q-q)%320-23;
       const i=(q+z)/16+6;
       const near=smooth((i-118)/6)*(1-smooth((i-199.6)/6.3));
       const low=r.tunnel(Math.floor(i)-6)||r.portal(Math.round(i)-6);
       const vacant=abs(i-137.13)<1.32&&a.s>0||abs(i-142.64)<1.11&&a.s<0;
       const visible=z>-18&&z<135&&near>.001&&!low&&!vacant;
       a.o.visible=visible;
       if(!visible)continue;
       const x=a.x+curve(z);
       a.o.position.set(x,a.y-7.12*(1-near),-z);
       a.o.rotation.z=a.a;
       if(bright<far.length){
          const p=far[bright++];p.visible=true;
          p.position.set(x-a.s*5.21,water+.136,-z+2.146);
          p.scale.set(2.779+.514*cos(u*4.29+x),10.218+2.917*sin(u*3.153+z),1)
       }
    }
    for(;bright<far.length;bright++)far[bright].visible=false;
    for(const a of pins){
       const z=a.post-q;
       a.o.visible=z<149&&z>-24&&!r.tunnel(Math.floor(a.post/16));if(!a.o.visible)continue;
       a.o.position.set(a.x+curve(z),a.y,-z);a.o.rotation.y=a.rot
    }
    for(const c of constellations)c.visible=r.u<206&&!r.dark;
    tender.visible=r.u>157.621&&r.u<206;
    if(tender.visible){
       const arrive=1-smooth((u-157.7)/7.304),leave=smooth((u-199.941)/5.567);
       const depth=14.111+max(0,1.18-aspect)*11.761+1.156*sin(1.34*u)+43.713*arrive+39.711*leave;
       tender.position.set(7.272+curve(depth)+.581*cos(.651*u)+leave*21.1,water+.148*sin(u*3.55),-depth);
       boat.rotation.x=.031*cos(2.441*u);boat.rotation.y=.038*sin(u*.919);boat.rotation.z=.061*sin(3.035*u);
       boatLight.userData.strobe.material.opacity=.173+.773*pow(max(0,sin(u*16.71)),2);
       wakeMat.uniforms.time.value=u;
       r.tow=add(tender.position,-.39,1.779,2.614)
    }
 }
 return {move}
}
