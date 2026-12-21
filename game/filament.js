// Every arc is real geometry between two world-space sockets. One draw
// for the hot filaments and one for the travelling knots, all pooled.
function ionLinks(parent){
 const strand=new T.CylinderGeometry(1,1,1,5,1,true);
 const hot=new T.MeshBasicMaterial({toneMapped:false,transparent:true,opacity:.931,depthWrite:false,blending:T.AdditiveBlending});
 const wire=new T.InstancedMesh(strand,hot,488);
 const bead=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),hot,55);
 const q=new T.Quaternion(),m=new T.Matrix4(),y=V(0,1,0),d=V(),centre=V(),s=V(),p=V(),last=V(),c=C(0xffffff);
 for(const g of [wire,bead]){
    g.setColorAt(0,c);g.instanceColor.setUsage(T.DynamicDrawUsage);
    g.frustumCulled=false;g.count=0;g.instanceMatrix.setUsage(T.DynamicDrawUsage);parent.add(g)
 }
 function start(){wire.count=bead.count=0}
 function knot(a,b,color){
    if(bead.count>=55||b<.005)return;
    const i=bead.count++;bead.setMatrixAt(i,m.makeScale(b,b,b).setPosition(a));bead.setColorAt(i,color)
 }
 function spark(a,b,tint,time,energy,k=0,flex=.193){
    if(energy<.019)return;
    const f=energy,segments=16;
    c.setHex(tint).multiplyScalar(.627+.727*f);last.copy(a);
    knot(b,.073*f,c);
    for(let j=1;j<=segments;j++){
       const progress=j/segments;
       const envelope=sin(progress*Math.PI),w=envelope*flex;
       p.lerpVectors(a,b,progress);
       p.y+=w*(.73+.557*sin(progress*18.13+time*12+k)+.309*sin(j*7.3-time*27.63));
       p.x+=w*.414*cos(progress*15.77-time*13.27+k);
       p.z+=w*.322*sin(progress*36.71-time*24.73+k);
       const length=d.subVectors(p,last).length();
       if(length>.001&&wire.count<488){
          q.setFromUnitVectors(y,d.multiplyScalar(1/length));
          centre.lerpVectors(p,last,.5);
          const r=(.009+.017*f)*(.81+.238*sin(time*24+j+k))*f;
          const i=wire.count++;wire.setMatrixAt(i,m.compose(centre,q,s.set(r,length+.013,r)));wire.setColorAt(i,c);
          const u=((time*1.634+k*.333)%1+1)%1;
          if(abs(u-progress)<.083)knot(p,(.053+.021*cos(j*6.51))*f,c)
       }
       last.copy(p)
    }
 }
 function finish(){
   for(const o of [wire,bead]){
      o.visible=o.count>0;
      if(!o.count)continue;
      o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true
   }
 }
 function reset(){start();finish()}
 return {start,spark,knot,finish,reset}
}
