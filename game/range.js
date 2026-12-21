// The head, leg, tail, and thorax at both distances have the same local
// origins, rig, colour, and joint rotations. Change topology, never scale.
const flyRange=new WeakMap(),flightSections=new WeakMap();
class DistantSkin extends Bucket{
  constructor(){super();this.quick=true}
  ell(m,p,s,c=tw,N=12,H=8,rot=null,mottle=0){
    super.ell(m,p,s,mottle?tint(c,1+.5*mottle):c,Math.max(4,Math.ceil(N*.41)),Math.max(3,Math.ceil(H*.415)),rot,0)
  }
  tube(m,a,b,ra,rb=ra,c=tw,N=7,rep=1,cap=false){
    super.tube(m,a,b,ra,rb,c,Math.max(3,Math.ceil(N*.548)),rep,cap)
  }
}
function pairBugModels(kit){
  const saved=seed;
  const gather=o=>{let items=[];o.traverse(node=>{if(node.isMesh&&node.parent.name!=='wing')items.push(node)});return items};
  for(let index=0;index<kit.length;index++){
    const near=gather(kit[index]),far=gather(bugModel(index,true));
    if(near.length!==far.length)throw new Error('Mismatched field guide');
    near.forEach((o,i)=>{if(o.geometry.attributes.position.count>far[i].geometry.attributes.position.count)flyRange.set(o.geometry,far[i].geometry)})
  }
  seed=saved;
}
function bindRange(mesh){
  const pairs=[];
  mesh.traverse(o=>{if(o.isMesh&&flyRange.has(o.geometry))pairs.push([o,o.geometry,flyRange.get(o.geometry)])});
  mesh.userData.ranges=pairs;mesh.userData.far=false
}
function castRange(mesh,dist){
 const u=mesh.userData;
 const sparse=dist>mesh.scale.x*(u.far?7.41:8.02);
 if(sparse!==u.far){
  for(let pair of u.ranges)pair[0].geometry=pair[sparse?2:1];
  u.far=sparse
 }
}
function wingSection(geometry,taps){
 let choices=flightSections.get(geometry);
 if(!choices){
   choices={9:geometry};
   for(let n of [5,3,1]){
      let slim=new T.BufferGeometry();
      for(const [name,attr] of Object.entries(geometry.attributes))slim.setAttribute(name,attr);
      slim.setIndex(geometry.index);
      slim.setDrawRange(0,n*geometry.index.count/9);
      slim.boundingSphere=geometry.boundingSphere;
      choices[n]=slim
   }
   for(let g of Object.values(choices))flightSections.set(g,choices)
 }
 return choices[taps]
}
