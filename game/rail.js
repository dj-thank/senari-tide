// Flooded industrial railway, copied from no existing layout.
const span=16, reach=400, signalDs=[48,126,206,278];const brown=0x8e6f44,wire=0x242a23,bone=0xe1dac4;
const sleeper=mat(0xb5ac93,'weathered_planks_diff',{normalMap:tex('weathered_planks_nor_gl',true),normalScale:new T.Vector2(1.27,1.16),specular:0x4c5754,shininess:47});
const flaked=mat(0xafa697,'rusty_metal_04_diff',{specular:0x5f6360,shininess:37,normalMap:tex('rusty_metal_04_nor_gl',true),normalScale:new T.Vector2(.96,.96)});
const runningHead=metal(0x909994,44,{map:tex('dirty_concrete_Diffuse'),specular:0x647478});
// At the turn basin use long cantilevers from the towpath. Leave
// space below the wire for the ferry, the animal and its walking legs.
const mastOffset=d=>d===320||d===336?7.676:4.75;
function support(B,d,par){
 const p=here(d,-mastOffset(d),-.55),top=add(p,between(-.59,.39),between(6.7,7.43),between(-.26,.36));
 carryWire(B,d,p,top);
 if(d>=reach)return;
 const brine=localRandom(519063+d*677);
 shoulder(par,d);
 // A weathered head, narrow web, foot, and paired clips follow the centreline.
 for(let j=0;j<8;j++)for(let dir of signs){
   let f=d+j*span/8,p=here(f,.78*dir,-.207),q=here(f+span/8,.78*dir,-.207);
   B.beam(flaked,p,q,.063,.132,0xcbb7a1,Y,1.51);
   B.beam(flaked,add(p,0,-.069,0),add(q,0,-.069,0),.155,.038,0xbda48a,Y,1.87);
   mileage(B,p,q,f,dir)
 }
 for(let i=0;i<19;i++){
   let n=d+i*span/19,k=here(n,0,-.411+.014*sin(n*14)),axis=V(1,.009*cos(n*31),.5*(path(n+1)-path(n-1))+.026*cos(n*39));
   let a=k.clone().addScaledVector(axis,-1.27+.091*sin(n*36)),b=k.clone().addScaledVector(axis,1.25+.082*cos(n*13));
   let timber=B.get(sleeper),from=timber.p.length/3;
   let cross=b.clone().sub(a).normalize(),grain=Math.floor(brine()*9),origin=brine();
   let width=.226+.037*brine();
   oldTimber(B,a,b,width,i,n);
   washLine(B,k,a,b,n,cross);
   // One plank per tie. The scanned grain is vertical in the source sheet.
   for(let j=from;j<timber.p.length/3;j++){
     let x=timber.p[j*3]-a.x,z=timber.p[j*3+2]-a.z;
     let along=x*cross.x+z*cross.z,across=-x*cross.z+z*cross.x;
     let y=(timber.p[j*3+1]-k.y);
     timber.uv[j*2]=(grain+.5)/9+across*.343+.051*y;
     timber.uv[j*2+1]=origin+.284*along+y*.05;
   }
   if(brine()<.36){
      // Chips, hairline checks and the occasional blade of river grass
      // broken off against the outer shoulder of a sleeper.
      let dir=brine()>.5?1:-1,end=(dir<0?a:b).clone();end.y+=.102;
      let p=end.clone().addScaledVector(cross,dir*.007);p.z+=.112*(brine()-.5);
      let v=p.clone().addScaledVector(cross,-dir*(.10+.273*brine()));
      B.tube(base,p,v,.014,.001,0x151714,3);
      if(brine()<.24){
        let m=end.clone().addScaledVector(cross,-.15*dir);
        let q=m.clone().addScaledVector(cross,-.114*dir);
        q.z+=.026;q.y+=.009;
        B.ell(moss,m,[.081,.029,.058],0x9c9044,6,4);
        B.ell(moss,q,[.116,.017,.038],0x958637,6,4)
      }
   }
   for(let u of signs){
    let p=k.clone().addScaledVector(axis,.78*u/axis.lengthSq());p.y=-.302;
    B.beam(flaked,p.clone().addScaledVector(cross,-.177),p.clone().addScaledVector(cross,.177),.216,.049,0xcea078,Y,2.15);
    for(let s of signs){
      let head=p.clone().addScaledVector(cross,s*.117);head.y+=.03;
      B.box(runningHead,head,.073,.03,.093,0xb4946a);
      let catch0=add(head,0,.019,0),foot=add(head,0,.021,0).addScaledVector(cross,-s*.081);
      let arch=add(step(catch0,foot,.58),.0,.029,.0);
      B.branch(flaked,[catch0,arch,foot],.016,.012,0xf48d49,4,2.5);
      if(i%3!==1)B.tube(flaked,head,add(head,0,.047,0),.033,.032,0xd29652,6,.5,true)
    }
   }
 }
}
function riverSection(d){
   let par=group(world),B=new Bucket();B.packed=leanScenery;segments.push({par,start:d,end:d+32});landscape(B,d,d+32);
   for(let i=0;i<2;i++)support(B,d+i*span,par);
   for(let [s,r] of [[16,1],[113,-1],[230,1],[327.8,-1]])if(s>=d&&s<d+32)building(B,s,par,r);
   for(let s of [39,157,271,361])if(s>=d&&s<d+32)bridge(B,s);
   for(let s of [13,...signalDs,342])if(s>=d&&s<d+32)signalFrame(B,par,s,signalDs.includes(s));
   for(let s of [32,57,139,191,316,355])if(s>=d&&s<d+32)waterfall(par,s,s===139||s===316?-1:1);
   for(let s of [5,21,61,82,110,135,169,184,220,248,257,276,306,338,374])if(s>=d&&s<d+32)detail(par,B,s);
   for(let s of [17,43,77,107,142,201,209,236,259,281,315,334,389])if(s>=d&&s<d+32)godray(par,s);
   let envSeed=seed;let originalGrove=groveSeed;groveMass(B,d);groveSeed=originalGrove;B.build(par);
   let back=group(par);back.name='edge';segments.at(-1).bank=back;
   bankside(B,d);quietReaches(B,d);if(v4.cove)estuaryGroves(B,d);B.build(back);seed=envSeed;driftwood(par,d)
}
