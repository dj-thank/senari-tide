// 夕凪駅の当直。The guard is on the platform after firing has ceased.
// Local +Z faces the train. Both heels remain planted on the wet coping.
// Cloth is cut in horizontal, offset sections with creases at the knees,
// elbows, waist and collar. A separate shoulder, elbow and wrist carry the lamp.
function makeAttendant(station,stationmaster=false){
 const root=group(station),coat=group(root),head=group(coat),lamp=group(root);
 root.name=stationmaster?'汐待駅 原田駅長':'夕凪駅 当直';
 root.position.set(3.938,.781,-6.204);root.rotation.y=-.764;
 coat.position.set(0,.892,0);head.position.set(0,.618,.024);
 const b=new Bucket(),fabric=mat(0xffffff,null,{shininess:12,specular:0x181c22});
 const buttons=metal(0xf6db97,36,{specular:0xc89c56});
 const leather=metal(0xf8eee4,35,{specular:0x4e413a});
 const trim=0xe4bf72,wool=stationmaster?0xbb6c29:0x243041,slateBlue=stationmaster?0xd69d46:0x303e4a,pants=0x202938;
 const ink=0x1d2025,skin=0xcf8d62,knit=0xf8efdb;
 // Each row is height, half width/depth, centre depth, lateral shift.
 function cut(rows,c,n=16,matl=fabric,wrinkle=.01){
    const geom=b.get(matl),k=geom.p.length/3;
    for(let j=0;j<rows.length;j++){
       const [h,w,d,z=0,x=0]=rows[j];
       for(let i=0;i<=n;i++){
          const f=i/n,a=f*TAU;
          const fold=sin(5*a+.444*j)*wrinkle+sin(7*a-1.403*j)*.62*wrinkle;
          const p=V(x+w*sin(a)*(1+fold),h+d*.384*fold,z+d*cos(a)*(1+fold));
          b.vert(geom,p,tint(c,(.78+.216*cos(a-1.331))*(1+fold*1.34)),f,h);
          const id=k+j*(n+1)+i;
          if(i&&j)geom.i.push(id-n-2,id-n-1,id,id-n-2,id,id-1)
       }
    }
 }
 function span(m,pts,wide,colour){
    const path=pts.map(([x,y,z])=>V(x,y,z));
    for(let i=1;i<path.length;i++)b.beam(m,path[i-1],path[i],wide,.006,colour,Z)
 }
 const oval=(p,s,c,m=fabric,n=12,rot=null)=>b.ell(m,V(...p),s,c,n,8,rot);
 const turn=(x,y=0,z=0)=>new T.Euler(x,y,z);
 for(const s of signs){
    const x=s*(s<0?.143:.096),z=s<0?.121:-.082;
    // Staggered stance, small heel, a toe cap and folded trouser cuffs.
    const foot=group(root);foot.position.set(x,0,z);foot.rotation.y=s*.147;
    oval([0,.019,.059],[.062,.019,.149],0x171619,leather);
    oval([0,.058,.065],[.061,.049,.143],0x312c2c,leather);
    oval([0,.087,.006],[.059,.084,.087],ink,leather);
    b.box(leather,V(0,.016,-.042),.089,.032,.086,ink);
    b.build(foot,false);
    cut([[.088,.058,.082,z+.021,x],[.113,.076,.101,z+.02,x],[.151,.075,.073,z,x-.011*s],
         [.182,.081,.081,z+.016,x],[.242,.073,.076,z*.85,x],[.352,.091,.084,z*.676-.013,x*.94],
         [.446,.077,.079,z*.632+.022,x*.89],[.483,.079,.093,z*.68+.033,x*.866],
         [.533,.087,.085,z*.54+.01,x*.89],[.575,.081,.088,z*.417+.02,x*.863],
         [.699,.097,.105,z*.229,x*.789],[.855,.109,.121,-.012,s*.085],[.984,.1,.11,0,s*.08]],pants,18,fabric,.052);
    // Flush the cuff into station space before the opposite boot is built.
    b.build(root,false)
 }
 // Fitted service jacket, separate lapels and a leather strap.
 cut([[-.158,.173,.116,-.009],[-.133,.183,.126,-.013],[-.043,.176,.119],
      [.089,.154,.105],[.102,.161,.112],[.117,.169,.11],[.147,.163,.108],[.162,.169,.111],[.277,.173,.125,.002],[.403,.19,.129,.005],
      [.486,.208,.111],[.549,.18,.089],[.57,.075,.081],[.568,0,0]],wool,22,fabric,.032);
 b.tube(fabric,V(0,.496,.012),V(0,.723,.029),.074,.06,skin,15);
 cut([[.496,.079,.081,.014],[.554,.083,.078,.02],[.582,.07,.072,.021]],0xcbbda4);
 b.quad(fabric,V(-.085,.552,.072),V(.085,.552,.072),V(.006,.331,.136),V(-.009,.331,.136),knit);
 b.quad(fabric,V(-.021,.513,.11),V(.021,.513,.11),V(.028,.337,.142),V(-.022,.337,.142),0x6e3035);
 oval([0,.518,.113],[.026,.029,.012],0x6f2730);
 for(let s of signs){
    b.quad(fabric,V(s*.013,.546,.117),V(s*.077,.564,.084),V(s*.069,.499,.111),V(s*.041,.463,.136),0xdfd3b8);
    span(fabric,[[s*.119,.497,.106],[s*.1,.46,.129],[s*.032,.344,.15],[s*.01,.307,.144]],.005,0x55606c)
 }
 b.box(fabric,V(.119,.308,.11),.089,.012,.013,0x435366);
 b.box(fabric,V(.104,.339,.117),.066,.03,.009,ink);
 b.box(buttons,V(.105,.339,.124),.051,.007,.002,trim);
 for(const s of signs){
    b.quad(fabric,V(s*.064,.56,.077),V(s*.134,.505,.104),V(s*.119,.449,.123),V(s*.012,.338,.147),slateBlue);
    b.quad(fabric,V(s*.144,.431,.111),V(s*.098,.457,.134),V(-s*.007,.298,.144),V(s*.008,.276,.131),0x354452);
    b.box(fabric,V(s*.111,.062,.086),.093,.036,.018,slateBlue);
    b.box(fabric,V(s*.166,.531,.02),.066,.024,.095,0x182231);
    oval([s*.144,.547,.04],[.009,.005,.01],trim,buttons)
 }
 for(let j=0;j<5;j++)oval([.007,.287-.073*j,.132-.015*sin(.722*j)],[.011,.011,.006],trim,buttons);
 b.box(buttons,V(-.105,.343,.116),.079,.021,.011,0xf5e4c2);
 span(leather,[[-.184,.526,.046],[-.124,.414,.115],[-.038,.247,.158],[.098,.091,.123],[.16,.015,.078]],.028,0x5b3425);
 b.box(leather,V(.185,-.041,.022),.082,.191,.191,0x50382a);
 b.box(leather,V(.19,-.021,.097),.084,.106,.073,0x704733);
 b.box(buttons,V(.206,-.039,.137),.026,.029,.007,trim);
 b.build(coat,false);
 // Forehead in the shade of the visor, cheeks lit from platform left.
 // The sockets, cheekbone, jaw and bridge share a continuous surface.
 const profile=[
  [-.003,.031,.051,.04],[.009,.049,.062,.037],[.024,.061,.076,.028],
  [.043,.071,.089,.021],[.054,.073,.093,.018],[.067,.076,.095,.015],
  [.079,.079,.097,.013],[.088,.081,.098,.011],[.099,.081,.097,.01],
  [.106,.082,.098,.01],[.115,.082,.101,.01],[.124,.082,.103,.009],
  [.137,.084,.103,.005],[.158,.086,.1],[.194,.08,.09,-.008],
  [.222,.049,.051,-.01],[.228,0,0,-.009]];
 const skinMesh=b.get(fabric),n=36,first=skinMesh.p.length/3;
 for(let j=0;j<profile.length;j++){
    const [h,w,d,oz=0]=profile[j];
    for(let i=0;i<=n;i++){
       const a=i*TAU/n,x=sin(a)*w,front=max(0,cos(a)),ax=abs(x);
       const bump=(at,r)=>Math.exp(-r*r*at*at);
       const cheek=front*bump(ax-.043,47)*bump(h-.078,59);
       const orbit=front*bump(ax-.035,54)*bump(h-.101,106);
       const nose=front*bump(ax,109)*bump(h-.081,38);
       const muzzle=front*bump(ax,36)*bump(h-.045,73);
       const side=cos(a-1.44),visor=front*smooth((h-.072+.2*x)/.043);
       const col=tint(0xcd916b,(.659+.24*side+.112*cheek)*(1-.661*visor-.266*orbit)*(1-.38*(1.-smooth(h/.027))));
       col.g*=1-.085*cheek;col.b*=1-.066*cheek;
       const z=oz+cos(a)*d+.0096*cheek-.0058*orbit+.0216*nose+.003*muzzle;
       b.vert(skinMesh,V(x,h,z),col,i/n,h);
       const k=first+j*(n+1)+i;
       if(j&&i)skinMesh.i.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
    }
 }
 oval([0,.14,-.033],[.088,.1,.094],stationmaster?0x787369:0x28211e);
 for(const s of signs){
    oval([.083*s,.088,.004],[.014,.031,.022],0xa66548);
    oval([.094*s,.091,.009],[.005,.021,.012],0x71402f);
    oval([.079*s,.129,.02],[.012,.04,.037],stationmaster?0xadaba3:0x302722);
    const r=turn(0,s*.466,s*.046);
    oval([.033*s,.1,.095],[.015,.004,.004],0x9a7561,fabric,12,r);
    oval([.032*s,.1,.098],[.005,.004,.002],0x221a1a);
    oval([.033*s,.104,.098],[.017,.0024,.003],0x352420,fabric,12,r);
    oval([s*.035,.116,.102],[.022,.004,.005],0x36211a,fabric,12,turn(0,s*.41,-s*.166));
    oval([.009*s,.071,.12],[.008,.006,.007],0xa66e4b);
    oval([.008*s,.067,.123],[.004,.002,.004],0x502d23);
    oval([.01*s,.043,.111],[.014,.002,.002],0x563126,fabric,12,turn(.07,s*.206,s*.161));
    // Fine gold wire frames, behind the brim and returned to the ear.
    ring(b,buttons,V(.034*s,.099,.116),.021,.0015,0xac885c,17,Z);
    b.tube(buttons,V(.055*s,.102,.116),V(.088*s,.103,.009),.0014,.0016,trim,5)
 }
 b.tube(buttons,V(-.013,.102,.118),V(.013,.102,.118),.0016,.0016,trim,6);
 oval([0,.077,.125],[.011,.012,.008],0xb57955);
 oval([0,.038,.11],[.014,.003,.003],0xb37058);
 cut([[.14,.091,.111],[.147,.096,.123],[.184,.1,.123],[.203,.119,.141,.017],
      [.234,.12,.138,.025],[.246,.09,.112,.029],[.253,.019,.023,.033],[.254,0,0]],wool,20);
 cut([[.153,.101,.123,.008],[.183,.103,.126,.006]],0x8d3324,18);
 cut([[.149,.102,.124,.009],[.155,.101,.124,.009]],0xf1cc7b,18,buttons);
 oval([0,.142,.115],[.102,.011,.081],ink,leather,24,turn(.19));
 oval([0,.185,.142],[.026,.023,.006],trim,buttons);
 b.build(head,false);
 const arms=[];
 for(const s of signs){
   const arm=group(coat),elbow=group(arm),palm=group(elbow);
   arm.position.set(.206*s,.465,0);
   elbow.position.set(.014*s,-.303,.011);
   palm.position.set(0,-.299,.01);
   // A single cloth surface through the elbow. Blend in a band either
   // side of the pivot so the raised arm cannot open a seam in the sleeve.
   cut([[-.569,.049,.052,.011,.014*s],[-.542,.047,.053,.011,.014*s],
        [-.498,.05,.051,.011,.014*s],[-.453,.053,.056,.01,.012*s],
        [-.397,.062,.058,.014,.014*s],[-.37,.061,.059,.011,.014*s],
        [-.352,.054,.06,.013,.014*s],[-.335,.066,.063,.007,.015*s],
        [-.321,.059,.055,.007,.015*s],[-.303,.064,.066,.004,.017*s],
        [-.288,.057,.057,.008,.018*s],[-.269,.064,.069,.011,.022*s],
        [-.233,.061,.065,.016,.015*s],[-.116,.075,.084,0,.004*s],
        [-.069,.069,.081,.003,.004*s],[-.054,.076,.083,.002,.006*s],
        [-.017,.077,.084],[.032,.065,.079,0,-.008*s],
        [.058,.042,.063,0,-.021*s],[.066,.006,.009,0,-.035*s]],wool,18,fabric,.04);
   const sleeve=b.build(arm,false)[0],geo=sleeve.geometry,vertices=geo.attributes.position;
   const pattern=vertices.array.slice(),point=V();
   sleeve.frustumCulled=false;
   let previous=Infinity;
   function press(){
      const angle=elbow.rotation.x;
      if(abs(angle-previous)<.0001)return;
      previous=angle;
      for(let i=0;i<vertices.count;i++){
         const j=3*i,x=pattern[j],y=pattern[j+1],z=pattern[j+2],w=smooth((-.234-y)/.134);
         if(!w)break;
         point.set(x,y,z).sub(elbow.position).applyQuaternion(elbow.quaternion).add(elbow.position);
         vertices.setXYZ(i,lerp(x,point.x,w),lerp(y,point.y,w),lerp(z,point.z,w))
      }
      vertices.needsUpdate=true;geo.computeVertexNormals()
   }
   cut([[-.267,.051,.055],[-.259,.051,.055]],ink,18);
   for(const y of [-.224,-.207])cut([[y,.053,.055],[y+.007,.053,.055]],trim,20,buttons);
   for(const y of [-.183,-.157])oval([s*.052,y,.008],[.004,.008,.008],trim,buttons,8);
   b.tube(fabric,V(0,-.29,0),V(0,-.245,0),.04,.044,knit,14);
   b.build(elbow,false);
   if(s===1){
      oval([0,0,.002],[.043,.059,.043],knit);
      for(let i=0;i<4;i++)oval([-.009+i*.011,-.029+i*.017,.034],[.032,.011,.017],knit);
      oval([-.038,.002,.009],[.017,.043,.022],knit,fabric,12,turn(.57))
   }else{
      oval([0,-.016,.005],[.029,.061,.047],knit);
      for(let i=0;i<4;i++){
         const l=[.07,.081,.075,.056][i],z=.031-.021*i;
         oval([-.004,-.057-l*.3,z],[.012,l*.394,.013],knit,fabric,10,turn((i-1.37)*.076,0,.217));
         oval([.012,-.058-l*.76,z],[.011,l*.343,.011],tint(knit,.72),fabric,10,turn(.043,0,.731))
      }
      oval([.017,-.027,.043],[.015,.037,.016],knit,fabric,10,turn(.216,.027,.264))
   }
   b.build(palm,false);arms.push({arm,elbow,palm,press})
 }
 // Round, hooded signal lens. The stirrup follows the hand, the bottom
 // of the housing responds to gravity with a small damped swing.
 const brass=0xd1ae70;
 const cel= new T.MeshBasicMaterial({color:0xffe3ab});
 for(const s of signs){
    b.tube(leather,V(.07*s,0,0),V(.07*s,-.143,0),.008,.009,0x282a2c,7);
    b.tube(buttons,V(.068*s,-.131,0),V(.092*s,-.131,0),.015,.016,trim,8,1,true)
 }
 b.tube(leather,V(-.074,0,0),V(.074,0,0),.011,.011,ink,10);
 b.tube(leather,V(0,-.142,-.068),V(0,-.142,.064),.085,.081,ink,22,1,true);
 b.tube(buttons,V(0,-.142,.049),V(0,-.142,.08),.087,.082,brass,19,1,true);
 b.tube(cel,V(0,-.142,.08),V(0,-.142,.084),.069,.067,0xffffff,20,1,true);
 ring(b,buttons,V(0,-.142,.084),.073,.004,trim,22,Z);
 b.build(lamp,false);
 const halo=shine(lamp,V(0,-.142,.128),0xffbe68,.584,.861);
 const dir=V(),rest=arms[0],lift=arms[1];
 // The cedar nameplate fetched from the flooded house. Its cord hangs from
 // the wrist in world space instead of inheriting the angle of the elbow.
 const family=stationmaster?group(root):null;
 if(family){
    family.name='原田家の表札';
    for(const side of signs){
       b.tube(leather,V(0,-.028,.033),V(side*.097,-.174,.03),.006,.006,0xe7c688,7);
       b.tube(buttons,V(side*.097,-.176,.03),V(side*.097,-.176,.063),.007,.007,trim,9,1,true)
    }
    b.box(wood,V(0,-.247,.03),.325,.173,.039,0x8c4f25);
    b.build(family,false);
    const oldCedar=canvasMap(480,240,(g,w,h)=>{
       const tone=g.createLinearGradient(0,0,w,70);
       tone.addColorStop(0,'#be8e56');tone.addColorStop(.48,'#f3d594');tone.addColorStop(1,'#c4995b');
       g.fillStyle=tone;g.fillRect(0,0,w,h);g.strokeStyle='#63351936';
       for(let j=0;j<51;j++){
         g.beginPath();g.moveTo(0,5*j);g.bezierCurveTo(179,j*5-6,312,5*j+8*sin(j*.44),w,5*j);g.stroke()
       }
       g.strokeStyle='#774a30';g.lineWidth=5;g.strokeRect(6,6,w-12,h-12);
       g.fillStyle='#27190e';g.font='900 161px "Yu Mincho",serif';g.textAlign='center';g.textBaseline='middle';
       g.fillText('原 田',w*.5,h*.515)
    });
    const paper=mk(new T.PlaneGeometry(.302,.151),new T.MeshBasicMaterial({map:oldCedar,color:0xffeac6}),family,false,false);
    paper.position.set(0,-.247,.051)
 }
 const shade=canvasMap(128,96,(g,w,h)=>{
    const a=g.createRadialGradient(64,48,0,64,48,48);
    a.addColorStop(0,'#150e0de8');a.addColorStop(.35,'#150c08b1');a.addColorStop(1,'#1e181000');
    g.fillStyle=a;g.fillRect(0,0,w,h)
 });
 const shadow=mk(new T.PlaneGeometry(1.074,.71),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}),root,false,false);
 shadow.rotation.x=-Math.PI*.5;shadow.position.set(.012,.004,.04);
 const gentle=window.tidePort.motion;
 function move(u){
    const raise=smooth((u-3.536)/1.061),ack=smooth((u-4.574)/.386),bow=ack-smooth((u-4.96)/.47);
    const pulse=sin(3.67*u),f=gentle.matches?.12:1;
    const nod=stationmaster?smooth((u-6.72)/.39)*(1.-smooth((u-7.15)/.59)):0;
    // The station hand follows the back of the departing observation
    // car. Eyes turn before the shoulders, then a small dip of the cap.
    const look=Math.atan2(cam.position.x-root.position.x,cam.position.z-station.position.z-root.position.z)-root.rotation.y;
    const greet=smooth((u-3.674)/1.105);
    coat.rotation.set(.046+.101*bow*f+.009*pulse,-.523+.672*greet,.028-.039*raise);
    coat.position.x=.017*sin(3*u)*f-.031*greet+.027*bow;
    head.rotation.set(.067+.257*bow*f-.058*raise+.185*nod*f,
       max(-.646,min(.673,look-coat.rotation.y))+.032*sin(1.62*u),-.046+.037*raise);
    rest.arm.rotation.set(.21-.157*raise+.033*pulse,.092,-.148+.042*greet);
    rest.elbow.rotation.x=-.208-.143*bow-.134*greet;
    rest.palm.rotation.set(-.117+.048*bow,-.61-.18*greet,.064-.135*greet);
    lift.arm.rotation.set(-.092-1.248*raise-.04*f*bow,.16,.27+.234*raise);
    lift.elbow.rotation.x=-.262-.855*raise;
    lift.palm.rotation.x=.291+.277*raise;
    if(family){
       const offer=smooth((u-4.866)/1.115);
       rest.arm.rotation.x-=.377*offer;
       rest.elbow.rotation.x-=1.042*offer;
       rest.arm.rotation.z-=.086*offer
    }
    if(family)coat.rotation.x+=.081*nod*f;
    rest.press();lift.press();
    if(family){
       rest.palm.getWorldPosition(dir);family.position.copy(root.worldToLocal(dir));
       family.rotation.set(-.061+.063*f*sin(u*4.61),look-.032,.086*f*sin(4.41*u-.717))
    }
    lift.palm.getWorldPosition(dir);lamp.position.copy(root.worldToLocal(dir));
    lamp.rotation.set(-.126+.441*sin(9*u+.1)*f*raise*(1.-smooth((u-4.2)/1.248)),
       max(-.485,min(.27,look*.815)),-.074*bow*f);
    halo.material.opacity=.55+.38*raise+.021*sin(u*29)
 }
 return {move}
}
