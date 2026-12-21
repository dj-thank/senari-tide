// Cross-grain clefts, worn arrises and rotten sleeper ends. The upper face
// at each rail seat remains level. Only the thinner outer end has sagged.
function oldTimber(B,a,b,width,id,station){
 const r=localRandom(298639+(station*319731|0)),f=(lo,hi)=>lerp(lo,hi,r());
 const X=b.clone().sub(a).normalize(),z=V(-X.z,0,X.x);
 const W=width*.5,E=f(.013,.038),F=f(.012,.035);
 const coat=tint([0xe2c7ac,0xe8d0b5,0xacb4a2,0xc3ae93,0xac956b][r()*5|0],f(.84,1.36));
 const profile=[[-W*.91,-.104],[-W,.039],[-W+E,.087],[-W+E+.023,.1],[W-F,.098],[W,.086-F*.529],[W,-.076],[W-.026,-.106]];
 const frost=f(.042,.146),sag0=f(.003,.045),sag1=f(.001,.031);
 let last;
 for(let t of [0,.047,.19,.49,.82,.958,1.]){
    const knot=step(a,b,t),chipped=t<.073||t>.91,outer=t===0||t===1;
    knot.y-=t<.073?sag0*(1.-t/.073):t>.91?sag1*(t-.91)/.09:0;
    knot.y+=f(-.005,.005);
    knot.addScaledVector(z,f(-.008,.009));
    const ring=profile.map(([u,h],m)=>{
      let p=knot.clone().addScaledVector(z,u*f(.86,1.1));
      p.y+=h+f(-.006,.006)-(chipped&&h>0?f(.0,.019):.0);
      if(outer)p.addScaledVector(X,(t===1?-1:1)*r()*r()*frost);
      return p
    });
    if(last) for(let k=0;k<profile.length;k++){
      const j=(k+1)%profile.length;
      let light=(k===0||k===5?.784:k===1||k===4?1.037:k>4?.437:1.069);
      let tone=tint(coat,light*f(.84,1.16));
      B.quad(sleeper,last[k],last[j],ring[j],ring[k],tint(tone,chipped?.773:1.),1.,.167,.0,.0,tone)
    }
    if(outer){
      for(let k=0;k<profile.length;k++){
        let j=(k+1)%profile.length,q=B.get(sleeper),index=q.p.length/3;
        let tone=tint(coat,.514+.254*r());
        B.vert(q,ring[k],tone,0,0);B.vert(q,ring[j],tone,0,1);B.vert(q,knot,tint(tone,.688),1,1);
        q.i.push(index,index+1,index+2)
      }
    }
    last=ring
 }
}
// Little pockets of ochre litter and wood stranded in the sleepers. Fold
// each leaf along its midrib, and give it a pointed end and a separate stalk.
function stranded(B,p,x,L,heading,hue){
 let u=rad(heading,1),side=rad(heading+Math.PI*.5,.294*L);
 side.y=L*x*.098;
 let end=p.clone().addScaledVector(u,L);end.y+=L*.046;
 let c=step(p,end,.53);c.y+=L*.046;
 let tip=step(p,end,.37),k=c.clone().sub(side),m=c.clone().add(side);
 let q=B.get(base),i=q.p.length/3;
 let tone=C(hue);
 for(let [a,b] of [[p,.642],[k,1.026],[tip,1.1],[m,.772],[end,1.183]])B.vert(q,a,tint(tone,b),0,0);
 q.i.push(i,i+1,i+2,i,i+2,i+3,i+1,i+4,i+2,i+2,i+4,i+3);
 if(L>.127)B.tube(base,p,end,.0021,.00061,0x825e32,3)
}
function washLine(B,k,a,b,n,cross){
 let r=localRandom(2143177+(n*73119|0)),f=(u,v)=>lerp(u,v,r());
 let axis=V(-cross.z,0,cross.x);
 for(let s of signs){
   const c=step(k,s<0?a:b,1);
   if(r()<.77){
     let t=f(-.072,.072),len=f(.09,.462);
     let p=c.clone().addScaledVector(axis,t);p.y+=.073;
     let tip=p.clone().addScaledVector(cross,-len*s);tip.y+=.028;
     let m=step(p,tip,.41);m.y+=.018;
     B.branch(base,[p,m,tip],.008,.002,0x372d22,3);
   }
   if(r()<.451){
     let center=c.clone().addScaledVector(cross,s*f(-.33,-.021));center.y+=.094;
     let w=f(.067,.14);
     for(let j=0;j<5;j++){
        let lump=center.clone().addScaledVector(cross,s*w*f(-.93,.841)).addScaledVector(axis,f(-.075,.074));
        B.ell(moss,lump,[w*f(.42,1.02),f(.012,.039),w*f(.29,.67)],j%2?0xacc136:0x95a960,5,3)
     }
   }
   const m=r()<.49?Math.ceil(r()*5):0;
   for(let j=0;j<m;j++){
     let p=k.clone().addScaledVector(cross,f(.018,1.148)*s).addScaledVector(axis,f(-.066,.068));p.y+=f(.097,.103);
     stranded(B,p,s,f(.063,.157),f(-3.,3.),[0x8e6233,0x986626,0xb9762d,0x758336,0x91572e,0x887334,0xaf6432,0xb5944d][r()*8|0])
   }
   if(r()<.13){
     let at=c.clone().addScaledVector(cross,-s*f(.004,.148)).addScaledVector(axis,.09);
     at.y-=.035;
     for(let i=0;i<4;i++){
       let tip=add(at,f(-.116,.127),f(.108,.36),f(-.216,.224));
       let mid=step(at,tip,.58);mid.y+=.061;
       B.branch(base,[at,mid,tip],.011,.001,r()>.26?0x7d9736:0xb19641,3)
     }
   }
 }
}
function mileage(B,start,end,station,dir){
 let run=end.clone().sub(start),W=V(-run.z,0,run.x).normalize();
 let shape=[[-.043,-.012],[-.048,.009],[-.036,.021],[-.027,.027],[.024,.026],[.04,.021],[.046,.011],[.043,-.014]];
 let prev;
 for(let t of [0,.25,.5,.75,1]){
   let s=station+2*t,pos=here(s,.78*dir,-.127);
   let ring=shape.map(([u,h])=>{
     let p=pos.clone().addScaledVector(W,u);
     p.y+=h+.0018*sin(s*8+dir);return p
   });
   if(prev){
     for(let j=0;j<shape.length;j++){
       let k=(j+1)%shape.length;
       let head=j>=2&&j<=4;
       let col=tint([0x955d36,0xd17b3d,0xbc7649,0xd9cfc2,0xb4855a,0xba6533,0xc1733b,0x723b26][j],.813+.232*cos(3.03*s+dir+.241*j));
       B.quad(head?runningHead:flaked,prev[j],prev[k],ring[k],ring[j],col,.031,.79,.036*j,(s-.5)*1.58)
     }
   }
   prev=ring
 }
}
