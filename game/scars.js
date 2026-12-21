// Only the plates of the alternate morph take a mark. A nick is placed on
// the triangle hit by the sight ray in the previous draw, in that moving
// half's local frame. It remains attached as the two valves open and when
// a different rig carries the departing animal.
const shellWear=(()=>{
 const probe=new T.Raycaster();
 let nick=null;
 function makeNick(mat){
   const g=group(null),r=localRandom(39061),B=new Bucket(),q=B.get(mat),n=15;
   const ring=[];
   for(let i=0;i<n;i++){
      let a=i*TAU/n+.086*r(),z=.0061+.0049*r();
      let x=cos(a),y=sin(a)*.758;
      ring.push([x,y,z])
   }
   const layer=(rx,h,tone)=>{
     for(let j=0;j<n;j++){
       const [x,y,z]=ring[j],p=V(rx*x*z,rx*y*z,h+(.00091*r()));
       const color=C(tone).multiplyScalar(.46+.67*r());
       B.vert(q,p,color,x*.27+.5,y*.22+.4)
     }
   };
   layer(.015,.0008,0x170c09);layer(.614,.00139,0x30180d);
   layer(1.05,.00418,0xffcf77);layer(1.446,-.0017,0x65381a);
   for(let i=1;i<4;i++)for(let j=0;j<n;j++){
     const a=(i-1)*n+j,b=(i-1)*n+(j+1)%n;
     q.i.push(a,a+n,b,b,a+n,b+n)
   }
   for(let i=0;i<5;i++){
     let [x,y,z]=ring[i*3];
     let p=V(x*z,y*z,.0031);
     let end=V(x*z*(1.74+1.218*r()),y*z*3.12,.00044);
     const m=step(p,end,.561);m.x+=.0021*(r()-.46);
     B.branch(mat,[p,m,end],.0015,.00015,i===1?0xb28a4d:0x2c160a,4)
   }
   nick=B.build(g,false)[0];nick.receiveShadow=false
 }
 function slot(part){
    const id=part.used++%9;
    if(!nick)makeNick(part.plate.children[0].material);
    if(!part.marks[id]){
       let m=part.marks[id]=nick.clone();
       part.plate.add(m)
    }
    const mark=part.marks[id];mark.visible=true;
    return mark
 }
 function strike(b,x,y){
   const rig=b.mesh.userData,parts=rig.scutes;
   if(!b.plated||!parts)return;
   probe.setFromCamera({x:x*2-1,y:1-y*2},cam);
   const faces=parts.map(k=>k.plate.children[0]);
   for(let item of faces)item.updateWorldMatrix(true,false);
   const hit=probe.intersectObjects(faces,false)[0];
   if(!hit||!hit.face)return;
   const owner=parts[faces.indexOf(hit.object)];
   const m=slot(owner),dir=hit.face.normal.clone();
   const forward=probe.ray.direction.clone().transformDirection(new T.Matrix4().copy(owner.plate.matrixWorld).invert());
   if(dir.dot(forward)>0)dir.negate();
   m.position.copy(hit.point).applyMatrix4(new T.Matrix4().copy(owner.plate.matrixWorld).invert()).addScaledVector(dir,.0009);
   m.quaternion.setFromUnitVectors(Z,dir);m.rotateZ(1.792*t+1.524*strikeN);
   const k=1.18+.26*cos(strikeN*2.773);
   m.scale.set(k,.458+k*.632,1);
   if(debug)recordEvent('chip',b.index,faces.indexOf(hit.object),owner.used);
   return hit.point
 }
 function inherit(from,dest){
    const parts=from.userData.scutes;
    if(!parts||from.userData.form!=='clamp')return;
    for(let i=0;i<2;i++)for(let m of parts[i].marks)if(m.visible){
       let c=slot(dest.userData.scutes[i]);
       c.position.copy(m.position);c.quaternion.copy(m.quaternion);c.scale.copy(m.scale)
    }
 }
 return {strike,inherit}
})();
