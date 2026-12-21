// A continuous, short-lived condensation trail through the positions
// actually flown, including re-locks. One dynamic mesh for all rounds.
// A cool shaded edge is visible against the overcast as well as in tunnels.
function rocketHaze(parent){
 const count=23,points=30,lanes=5,limit=count*points*lanes;
 const stream=new T.BufferGeometry(),quad=new Uint16Array(count*(points-1)*24);
 const xyz=new T.BufferAttribute(new Float32Array(limit*3),3),tone=new T.BufferAttribute(new Float32Array(limit*4),4);
 xyz.setUsage(T.DynamicDrawUsage);tone.setUsage(T.DynamicDrawUsage);
 const pairs=new T.BufferAttribute(quad,1);pairs.setUsage(T.DynamicDrawUsage);
 stream.setAttribute('position',xyz);stream.setAttribute('color',tone);stream.setIndex(pairs);
 const surface=new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false,toneMapped:false,fog:false});
 surface.forceSinglePass=true;
 const mesh=new T.Mesh(stream,surface);parent.add(mesh);mesh.frustumCulled=false;mesh.visible=false;
 const trails=Array.from({length:count},()=>({path:Array.from({length:points},()=>({at:-30,p:V()})),n:0,cur:0,last:-20}));
 let next=0;
 const dir=V(),toEye=V(),normal=V(),prior=V(),q=V(),hot=C(0xffce76),cold=C(0x8beaff),
       pearl=C(0xffedd0),mist=C(0xb4cbd5),ash=C(0x33434c),sky=C(0x154969),line=C(0xffffff);
 function pin(m,now,p){
    const g=m.trail,j=g.cur,a=g.path[j];
    a.at=now;a.p.copy(p);g.last=now;g.cur=(j+1)%points;g.n=min(points,g.n+1)
 }
 function begin(m,now){
    const g=m.trail=trails[next];next=(next+1)%count;
    g.n=g.cur=0;g.last=now;g.count=++sequence;
    g.extra=!!m.fan;g.support=m.support;
    pin(m,now,m.origin)
 }
 let sequence=0;
 function draw(now){
    let i=0,drawn=0;
    for(const g of trails){
       const life=g.support?.351:g.extra?.269:.173;
       if(g.n<2||now-g.last>=life)continue;
       const last=g.cur+points-1;
       let used=0;
       for(let a=0;a<g.n;a++){
          const j=(last-a)%points,u=g.path[j],age=now-u.at;
          if(age>life)break;
          const next=a===g.n-1?u.p:g.path[(j+points-1)%points].p;
          const prev=a===0?u.p:g.path[(j+1)%points].p;
          dir.subVectors(prev,next);toEye.subVectors(cam.position,u.p);
          normal.crossVectors(dir,toEye);
          if(normal.lengthSq()<.000001)normal.copy(used?prior:X);
          normal.normalize();
          if(used&&normal.dot(prior)<0)normal.multiplyScalar(-1);
          prior.copy(normal);
          const f=sat(age/life),chill=smooth((f-.091)/.56),w=sin(u.at*66+g.count*3.47);
          const width=(g.support?.081:g.extra?.058:.044)*(1+f*1.688+.109*w)*min(1,toEye.length()*.262);
          const alpha=(comfort.gentler?.41:.877)*(g.extra?1:.771)*(1-smooth((f-.073)/.883));
          q.copy(u.p);q.x+=w*age*.095;q.y+=age*(.153-.074*w);
          line.copy(g.extra?cold:hot).lerp(pearl,.271).lerp(mist,chill);
          const edge=g.extra?sky:ash;
          for(let s=-2;s<=2;s++){
             const d=s*width*(abs(s)===2?.643:.476);
             xyz.setXYZ(i,q.x+normal.x*d,q.y+normal.y*d,q.z+normal.z*d);
             const c=s===0?line:edge;
             tone.setXYZW(i++,c.r,c.g,c.b,abs(s)===2?0:alpha*(s===0?1:.537))
          }
          if(used){
             for(let h=0;h<4;h++){
                const v=i-lanes+h;
                quad[drawn++]=v;quad[drawn++]=v-5;quad[drawn++]=v-4;
                quad[drawn++]=v;quad[drawn++]=v-4;quad[drawn++]=v+1
             }
          }
          used++
       }
    }
    mesh.visible=drawn>0;stream.setDrawRange(0,drawn);
    if(drawn){xyz.needsUpdate=tone.needsUpdate=pairs.needsUpdate=true}
 }
 function reset(){mesh.visible=false;next=sequence=0;for(const g of trails)g.n=0}
 return {begin,pin,draw,reset}
}
