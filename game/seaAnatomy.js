// Photophores, lenses, hooked dentition and shell relief are geometry.
// Build into the host's material buckets so hundreds of small scales do
// not translate into hundreds of draw calls.
function tidalEye(b,sea,base,s,rx,ry,rz,kind){
 const {dermis,enamel,tar,glow,pearl,joint}=sea;
 const hard=kind==='crown',blue=kind==='ray',r=localRandom(93711+(s+1)*17);
 const black=hard?0x13131a:0x0c1716;
 b.ell(tar,base,[rx,ry,rz],black,26,16);
 const forward=add(base,-s*.096*rx,.018*ry,.457*rz);
 const g=b.get(tar),at=g.p.length/3,n=56;
 const dark=C(0x0e1821),bronze=C(blue?0x71c7a6:hard?0xb86f25:0xd3a053),light=C(blue?0xd6faee:0xffcf65);
 const copper=C(hard?0x793119:0x3d4b24),coal=C(0x08090c),wet=C(0x374950);
 const pupil=hard?.61:blue?.482:.462;
 const verts=[.001,.128,.245,pupil-.026,pupil,pupil+.049,.621,.766,.853,.922,1];
 for(let j=0;j<verts.length;j++){
    for(let i=0;i<=n;i++){
       const a=i/n*TAU,f=verts[j],crust=smooth((f-pupil+.09)/(.884-pupil));
       const squint=blue?.519:hard?.73:.903;
       const dx=cos(a)*f*(blue?1:lerp(squint,1,crust)),dy=sin(a)*f*(blue?lerp(squint,1,crust):1);
       const eye=add(forward,rx*.856*dx,ry*.849*(dy+.087*s*dx),rz*(.789-.385*f*f-.085*dx*s));
       const fleck=sin(17*a+sin(a*3)*2.6)*.481+.384*cos(25*a+3.27)+.21*cos(9*a);
       const color=coal.clone();
       if(f>=pupil){
          color.copy(bronze).lerp(light,sat(.417+fleck*.49+(1-f)*.22)).lerp(copper,sat(.26+.27*fleck-.3*dy));
          color.lerp(dark,smooth((f-.799)/.201)).multiplyScalar(.826+.361*r()+.22*sin(6*a-f*3)+.116*fleck)
       }else color.lerp(wet,max(0,sin(a-.94)*.49*f));
       const rim=1-.74*smooth((dy+.21)/.953);
       color.multiplyScalar(rim*(.98+.098*sin(18*a)));
       b.vert(g,eye,color,i/n,f);
       const id=at+j*(n+1)+i;
       if(i&&j)g.i.push(id-n-2,id-1,id,id-n-2,id,id-n-1)
    }
 }
 // Polished corneal reflection. A crescent on the wet lower rim catches
 // the skylight, the upper edge stays in the shadow of the bony socket.
 b.ell(glow,add(forward,-.246*rx,.214*ry,.76*rz),[rx*.107,ry*.104,rz*.052],0xf6f2d4,9,6);
 b.ell(glow,add(forward,-.409*rx,.092*ry,.702*rz),[rx*.041,ry*.041,rz*.047],0x91c9ba,7,5);
 for(let side of [-1,1]){
    const crest=[],size=[],tint=[];
    for(let i=0;i<=16;i++){
       const u=i/16,a=(.025+u*.95)*Math.PI,k=sin(a);
       crest.push(add(base,rx*1.037*cos(a),side*ry*(.833*k-.067)-s*ry*.224*cos(a),rz*(.416+.484*k)));
       size.push(ry*(.048+pow(k,.54)*(side>0?.359:.136)));
       tint.push(side<0?(blue?0x345664:0x52352c):hard?i%5?0x5c7458:0xa49661:blue?0x172e3e:0x586e4d)
    }
    joint(b,side<0?dermis:enamel,crest,size,tint,9);
    if(side>0&&hard)for(let i=1;i<16;i+=2){
       const p=crest[i];
       b.ell(pearl,add(p,0,.049,.067),[.027,.016,.038],i%4===1?0xb88861:0xc4b785,7,4)
    }
 }
}
// Radial lenticules. A dark backing remains after an organ is struck out.
function signalLens(b,m){
 const q=b.get(m),k=q.p.length/3,n=52;
 const bands=[.002,.142,.29,.433,.536,.659,.713,.817,.889,.96,1];
 const amber=[0xfff6d0,0xfff4bb,0xffe995,0xffca4a,0xe97418,0xc55c0f,0xffc658,0xf27a19,0xc5510c,0x933514,0x653022];
 const ember=C(0xffbd44),core=C(0xfffcdf);
 for(let j=0;j<bands.length;j++){
    const f=bands[j];
    for(let i=0;i<=n;i++){
       const a=i/n*TAU,c=cos(a),s=sin(a);
       const groove=.54*sin(17*a+f*3.331)+.28*cos(9*a-3*f)+.19*cos(21*a);
       const depth=.33-.216*f*f-.035*f**5+.009*groove*f;
       const qx=.31*c*f*(1+.043*sin(5*a)),qy=.284*s*f*(1+.057*cos(7*a));
       const v=C(amber[j]).lerp(ember,max(0,groove)*.433);
       v.multiplyScalar(1+f*.31*groove);
       v.lerp(core,Math.pow(sat(1-abs(qx+.018)/.037),2)*(1-smooth((f-.312)/.368))*.755);
       b.vert(q,V(qx,qy,depth),v,i/n,f);
       const id=k+j*(n+1)+i;
       if(i&&j)q.i.push(id-n-2,id-1,id,id-n-2,id,id-n-1)
    }
 }
}
// Hooked translucent tips and gingival folds, also used for the inner jaws.
function fangArch(b,sea,p,q,rad,root,top,style=1){
 const {joint,pearl,dermis}=sea;
 const out=style*rad;
 const A=add(step(p,q,.27),.037*out,0,out*.46);
 const B=add(step(p,q,.68),-.219*out,0,out*.522);
 joint(b,pearl,[p,A,B,q],[rad,.785*rad,.453*rad,rad*.023],[root,0xbfa16e,top,0xfff2ce],8);
 b.ell(dermis,p,[rad*1.289,rad*.854,rad*1.34],0x75382d,8,5)
}
function shellStud(b,sea,p,n,v,c=0xc9a473){
 const tip=p.clone().addScaledVector(n,.786*v);
 b.tube(sea.enamel,p,tip,v,v*.617,c,7,1,true);
 b.tube(sea.dermis,tip,tip.clone().addScaledVector(n,.113*v),v*.438,v*.382,0x41352d,6,1,true)
}
function saltSpur(b,sea,p,u,width,c=0x775439){
 const end=p.clone().add(u),mid=step(p,end,.493);
 mid.z+=.391*width;mid.y+=.372*width;
 sea.joint(b,sea.enamel,[p,step(p,mid,.35),mid,step(mid,end,.63),end],
   [width*1.174,width,width*.719,width*.327,.002],[0x4a3931,c,0xb5935b,0xecd7a2,0x76512e],9)
}
