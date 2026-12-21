// Paired rescue floats. A single live round pops the selected latch and
// both halves go under. All four sets use the same two scene objects.
const stores=(()=>{
 const docks=[76,152,229,309],cut=[35,98,185,309];
 const racks=[],tone=[0xff9e23,0x53ebc2];
 const shell=mat(0xffffff,'rusty_metal_04_diff',{shininess:31,specular:0x646254});
 const rubber=mat(0x27241d,null,{shininess:28,specular:0x414943});
 let index=0,claimed=-1,lastStock='',offer=false,belt=0,guard=0,shown=-1,hitGuard=-10;
 let count=0,blasts=0,saves=0,chain=0,glints=[];
 const location=()=>rapidsRun?cut:docks;
 for(const i of [0,1]){
    let hull=group(),lid=group(hull),p=V(0,.864,.237),b=new Bucket(),c=tone[i];
    const ink=new T.MeshBasicMaterial({color:c,side:T.DoubleSide,vertexColors:true,toneMapped:false});
    const lamp=shine(lid,add(p,0,0,.05),c,1.76,.39);
    const flare=shine(lid,V(0,1.594,0),c,.64,.8);
    b.tube(rubber,V(0,-.281,0),V(0,.185,0),.588,.68,0xffffff,24,1,true);
    b.tube(shell,V(0,.198,0),V(0,.349,0),.645,.494,i?0x70ccc4:0xf2b853,26,2,true);
    b.tube(galv,V(0,.14,0),V(0,.937,0),.184,.111,0x56412c,13);
    for(let j=0;j<12;j++){
       const a=j*TAU/12,pt=rad(a,.584,.197);
       b.tube(galv,pt,add(pt,0,.047,0),.027,.026,0x57472c,6);
       if(j%3===0){
         b.beam(opaque,rad(a,.688,-.08),rad(a,.688,.16),.139,.034,0xc4bc94,rad(a,.46));
         b.beam(ink,rad(a,.698,.064),rad(a,.698,.116),.139,.029,0x897e62,rad(a,.46))
       }
    }
    b.build(hull);
    b.tube(shell,V(0,.864,-.156),V(0,.864,.162),.489,.514,0xb9945f,24,1.8,true);
    b.tube(galv,V(0,.864,.161),V(0,.864,.221),.449,.45,0x0f211e,28,1,true);
    ring(b,ink,p,.397,.024,0xfff8df,22,Z);
    for(const s of signs){
       b.tube(galv,V(.424*s,.26,0),V(.52*s,1.18,0),.038,.042,0x6d522e);
       b.tube(shell,V(.52*s,1.18,0),V(.21*s,1.497,0),.047,.047,0x937546)
    }
    b.tube(ink,V(-.175,1.511,0),V(.175,1.511,0),.051,.052,0xffffff,8,1,true);
    if(!i){
       for(const s of [-1,0,1]){
          const x=.162*s;
          b.tube(ink,add(p,x,-.149,0),add(p,x,.073,0),.045,.045,0xffffdb,9);
          b.tube(ink,add(p,x,.083,0),add(p,x,.183,0),.044,.005,0xffffdb,9);
          b.tube(ink,add(p,x,-.212,0),add(p,x,-.174,0),.053,.053,0xffffdb,9)
       }
    }else{
       for(const s of signs){
          const a=add(p,s*.191,.149,0),v=add(p,s*.148,-.124,0);
          b.branch(ink,[add(p,0,.221,0),a,v,add(p,0,-.243,0)],.031,.028,0xffffff,9)
       }
       b.tube(ink,add(p,0,.124,0),add(p,0,-.085,0),.04,.043);
       b.tube(ink,add(p,-.099,.024,0),add(p,.099,.024,0),.038,.041)
    }
    b.build(lid);hull.visible=false;
    racks.push({i,hull,lid,lamp,flare,tag:i?'guard':'blast',icon:p,world:V(),range:9999})
 }
 function reset(){
   for(const r of racks)r.hull.visible=false;
   belt=guard=index=count=blasts=saves=chain=0;hitGuard=claimed=shown=-11;
   offer=false;glints.length=0;lastStock='';$('reserve').hidden=true
 }
 function move(){
    if(mooring.active||finishAt||index>=4){
       for(const r of racks)r.hull.visible=false;offer=false;return
    }
    const at=location()[index],range=at-d;
    if(range<2.168){
       index++;claimed=-11;offer=false;for(const r of racks)r.hull.visible=false;
       return
    }
    if(range>47)return;
    const dunk=claimed>=0?smooth((t-claimed-.144)/.521):smooth((6.122-range)/3.792);
    const up=smooth((47-range)/9.135);
    offer=claimed<0&&range<26.45&&range>5.522;
    if(offer&&shown!==index){
       shown=index;
       if(!count&&!cox.test&&!cox.grip&&(index===0||index===1))textLabel('補給ブイ　／　どちらか一つを撃て',1.67);
       if(ac)trigger('bell',.226,.15,1.59,0,7910,.417,.27,.086)
    }
    for(const r of racks){
       const {hull,lid,icon,i}=r,side=i*2-1,age=t*2.31+i*1.53;
       hull.visible=dunk<1;
       if(!hull.visible)continue;
       // On narrow glass the two floats drift inwards together, remaining
       // far enough apart for two thumbs at the near end of the reach.
       const tight=sat((1.-aspect)/.69);
       const dx=cam.position.x+((path(d+14)-path(d))/14)*range;
       const axis=lerp(path(at),dx,.34+.64*tight);
       const x=axis+side*(lerp(3.23,min(2.55,range*.209),tight)+.105*sin(age*.8));
       hull.position.set(x,level+.042*sin(age*1.747)-3.219*(1.-up)-dunk*2.384,-at);
       hull.rotation.set(.056*sin(age),Math.atan2(cam.position.x-x,range),.073*cos(age*1.25)+dunk*.54*side,'YXZ');
       lid.rotation.x=.046+.053*cos(age)+(claimed>=0&&dunk>0?dunk*.78:0);
       r.flare.material.opacity=.69+.22*sin(age*2.64);
       r.lamp.material.opacity=.32+.077*sin(age+3*i);
       hull.updateWorldMatrix(true,true);
       r.world.copy(icon).applyMatrix4(lid.matrixWorld);
       r.range=range
    }
 }
 function targets(out){
   if(!offer||mooring.active||finishAt||claimed>=0)return;
   for(const r of racks)if(r.hull.visible&&(r.i?guard<2:belt<16)){
     out.push({pick:r,p:r.world.clone(),r:max(17,min(viewportW*.067,viewportH*.043),projectedRadius(r.world,.78))})
   }
 }
 function mark(a,h,threat){
   const r=a.pick,i=r.i,x=a.x,y=a.y;
   if(x<11||x>viewportW-11||y<.13*h||y>.811*h)return;
   const small=viewportW<566||h<401;
   const radius=min(a.r,h*.107),ink=i?'#78ffdc':'#ffca71';
   halo(x,y,radius,ink,.913,'signal');
   const tooClose=threat&&Math.hypot(x-threat.x,y-threat.y)<radius+threat.r+27;
   if(tooClose||r.range<6.52||h<465&&cox.test&&r.range<10)return;
   const msg=i?'装甲 ＋1':'炸裂弾 ＋'+min(8,16-belt);
   smallLabel(small?(i?'装甲':'炸裂弾'):msg,x,y+radius+min(21,h*.023+9),h,ink,small?.926:1.022)
 }
 function stock(a){
    const r=a.pick;if(!offer||claimed>=0)return;
    offer=false;claimed=t;count++;
    if(!r.i)belt=min(16,belt+8);else guard=min(2,guard+1);
    addMark(4,1+r.i,40+index);
    const label=r.i?'装甲を装着　／　次の一撃を防ぐ':'炸裂弾を装填　／　命中で周囲を巻き込む';
    if(!cox.test&&!cox.grip)textLabel(label,1.614);
    if(ac){
       trigger('metalB',.394,r.i?.42:-.423,1.196,.003,11400,.291,.32,.019);
       trigger('feed',.373,0,1.29,.07,10540,.496,.46,.075);
       trigger('bell',.269,0,r.i?1.068:1.372,.188,9800,.693,.49,.09)
    }
    for(const a of racks){
       const p=a.world.clone();p.y=level;
       impactEvent({kind:'water',p,bulk:.64},t,.986)
    }
    witness.breakLight(a.p,false);whistle.feed(17);recordEvent('pickup',index,r.i,belt)
 }
 function guardHit(side,severity,index){
    if(!guard)return false;
    guard--;saves++;hitGuard=t;shake=max(shake,.329);
    addMark(2,severity,index);recordEvent('armour',index,severity,guard);
    textLabel('装甲で防いだ　／　耐久はそのまま',1.148);handset.buzz('whistle');
    if(ac){
       trigger('metalB',.511,side*.61,.744,0,9740,.447,.476,.026,true);
       trigger('brassB',.447,-side*.427,1.043,.127,9560,.396,.32)
    }
    return true
 }
 function reload(n){belt=min(16,belt+n)}
 function lastMoment(){reload(4)}
 function charge(a){
    if(!belt||a.block||a.frayed||(!a.m&&!a.jaw&&!a.b&&!a.runner&&!a.wing&&!a.core))return false;
    belt--;blasts++;addMark(5,1,50);
    if(glints.length>15)glints.shift();
    glints.push({p:a.p.clone(),at:t,seed:blasts*1.361});
    const p=a.p.clone(),k=a.x/viewportW*2-1;
    impactEvent({kind:'metal',p,bulk:.767},t,1.246);
    if(ac){
      trigger('thud',.362,k*.713,.831,0,5890,.217,.326,.037);
      trigger('slam',.204,k*.266,1.32,.046,9700,.259,.31,.01)
    }
    let drop=0;
    for(const b of bugs){
       if(!b.live||a.b===b||b.plated||b.ram||b.dormant||b.soaked||b.remaining<.045||!b.exposed||b.range>25.43||b.eye.distanceToSquared(p)>4.764**2)continue;
       witness.breakLight(b.eye,true);retireFly(b,2);flatCredit(100,b.index);
       recordEvent('sweep',b.index,b.range);drop++
    }
    if(drop){
       whistle.feed(9*drop);chain+=drop;
       fxTape.push({kind:2,x:a.x,y:a.y-47,life:.595,born:t,str:'巻き込み　'+drop+' 体'})
    }
    shake=max(shake,.103);
    return true
 }
 function display(){
   const k=belt+','+guard;
   if(k===lastStock)return;lastStock=k;
   const box=$('reserve');box.hidden=!belt&&!guard;
   $('rShell').hidden=!belt;$('rShell').textContent='炸裂弾　'+belt;
   $('rGuard').hidden=!guard;$('rGuard').textContent='装甲　'+guard
 }
 function sparks(w,h){
   const guardAge=t-hitGuard;
   if(guardAge<.493){
     edgeLight.draw('guard',w*.5,h*.48,max(.62*w,.612*h),.734*(1.-guardAge/.494))
   }
   if(!glints.length)return;
   ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
   for(let j=glints.length-1;j>=0;j--){
     const a=glints[j],u=(t-a.at)/.296;
     if(u>1){glints.splice(j,1);continue}
     const p=point(a.p);if(!p.ok)continue;
     const r=min(h*.112,max(22,projectedRadius(a.p,.939)));
     ctx.globalAlpha=.734*(1.-u)**2;
     edgeLight.draw('shell',p.x,p.y,r,1);
     ctx.lineWidth=1.686;
     for(let i=0;i<15;i++){
       const o=a.seed+2.4*i,z=r*(.466+.491*sin(i*41.+a.seed)+1.44*u),v=u*u*r*.316;
       ctx.strokeStyle=i%2?'#ffa251':'#fff1a2';
       ctx.beginPath();ctx.moveTo(p.x+cos(o)*z*.691,p.y+sin(o)*z*.691+v);ctx.lineTo(p.x+cos(o)*z,p.y+sin(o)*z+v);ctx.stroke()
     }
   }ctx.restore()
 }
 return {reset,move,targets,mark,stock,guardHit,lastMoment,reload,charge,display,sparks,
   get gear(){return {belt,guard,count,blasts,saves,chain}}}
})();
