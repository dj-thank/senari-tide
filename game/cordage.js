// Three twisted strands follow one common set of transported frames. The
// occasional tracer yarn is woven into the outer turn rather than printed.
const spunFibre=canvasMap(128,512,(g,w,h)=>{
 const u=localRandom(814871);
 g.fillStyle='#cec1a9';g.fillRect(0,0,w,h);
 for(let i=0;i<1108;i++){
    let x=u()*w,y=u()*h,length=u()*89+4;
    g.strokeStyle=u()<.533?'#4c37153e':'#fffcea54';g.lineWidth=.42+u()*2.;
    for(let k=0;k<2;k++){
      let base=y-h*k;g.beginPath();g.moveTo(x,base);g.bezierCurveTo(x+4,base+.34*length,x+3,base+.66*length,x+11,base+length);g.stroke()
    }
 }
});
spunFibre.wrapS=spunFibre.wrapT=T.RepeatWrapping;
const tow=mat(0xfffbf6,null,{map:spunFibre,bumpMap:spunFibre,bumpScale:.0012,specular:0x1a140e,shininess:7});
function laidLine(B,pathPts,r,tone){
 const trail=arcC(...pathPts),L=trail.getLength(),count=Math.ceil(L*119);
 const axis=trail.computeFrenetFrames(count,false),Q=B.get(tow),rand=localRandom(8371921);
 const strands=3,N=9;
 for(let strand=0;strand<strands;strand++){
   for(let j=0;j<=count;j++){
      const v=j/count,s=L*v,theta=s*TAU/(r*7.99)+TAU*strand/strands;
      const n=axis.normals[j],b=axis.binormals[j],t=axis.tangents[j];
      let dir=n.clone().multiplyScalar(cos(theta)).addScaledVector(b,sin(theta));
      let side=b.clone().multiplyScalar(cos(theta)).addScaledVector(n,-sin(theta));
      let crest=r*(.476+.033*sin(44*s+.013*strand)+.016*sin(167*s-strand)),
          p=trail.getPointAt(v).addScaledVector(dir,crest);
      let age=.754+.036*rand()+.084*strand+.095*cos(9.6*s);
      for(let k=0;k<=N;k++){
        const a=TAU*k/N,bias=r*.529*age**.24;
        let pos=p.clone().addScaledVector(dir,cos(a)*bias).addScaledVector(side,sin(a)*bias).addScaledVector(t,-sin(a)*bias*.4);
        const squash=sat((pos.y-.698)/.07);
        const between=1.-.37*Math.exp(-((Math.abs(pos.x)-.089)**2/.00033+((pos.y-.827)**2)/.0029+((pos.z+2.558)**2)/.0067));
        let colour=tint(tone,(.789+.286*cos(a))*age*between*(.496+.541*squash));
        if(strand===2&&k===1&&s>.8)colour.lerp(C(0x317b76),.453);
        const i=Q.p.length/3;
        B.vert(Q,pos,colour,k/N,s/.164);
        if(j*k)Q.i.push(i-N-2,i,i-1,i-N-2,i-N-1,i)
      }
      if(rand()<.246){
         let p0=p.clone().addScaledVector(dir,r*.489);
         let end=p0.clone().addScaledVector(t,r*(.23+rand()*.689)).addScaledVector(side,r*(.21+.481*rand())).addScaledVector(dir,r*rand()*.553);
         B.tube(tow,p0,end,.00112,.00027,0xb5a57c,3,.971)
      }
   }
 }
}
