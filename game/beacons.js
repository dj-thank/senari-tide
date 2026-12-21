// The switch lever is part of the coach. Its two enamel signs swing up
// on a joint so the player can set a route without interrupting the chase.
function makeBeacons(world){
 const cartridges=[],panels=[],plumes=[];
 const metalRim=metal(0xefbb74,54,{map:tex('rusty_metal_04_diff')});
 const redHot=new T.MeshBasicMaterial({color:0xff6531,fog:false}),hotWhite=new T.MeshBasicMaterial({color:0xffeb98,fog:false});
 const pulp=mat(0x66332a,'palm_tree_bark_diff',{shininess:31,specular:0x642913});
 const embers=mat(0xff7926,null,{emissive:0xfb2a04,shininess:51,specular:0xffcf71});
 const flare=group(world),B=new Bucket();
 function badge(id,s){
    const canvas=canvasMap(768,416,g=>{
       let col=id?'#78ffe3':'#ffc571',dark=id?'#0b3830':'#4c2114';
       g.fillStyle=dark;g.fillRect(0,0,768,416);
       for(let i=0;i<2;i++){
          const r=9+i*13;
          g.strokeStyle=col;g.lineWidth=i?3:8;g.beginPath();g.roundRect(r,r,768-2*r,416-2*r,17);g.stroke()
       }
       g.save();g.translate(384,78);g.strokeStyle=col;g.lineWidth=8;
       if(!id){
         g.beginPath();g.moveTo(-108,24);g.lineTo(-72,-27);g.lineTo(-36,24);g.lineTo(0,-27);g.lineTo(36,24);g.lineTo(72,-27);g.lineTo(108,24);g.closePath();g.stroke();
         g.fillStyle=col;g.fillRect(-73,-30,145,8)
       }else{
         g.beginPath();g.arc(0,12,44,Math.PI,TAU);g.lineTo(44,28);g.moveTo(-44,12);g.lineTo(-44,28);g.moveTo(-78,29);g.lineTo(78,29);g.stroke();
         g.lineWidth=3;g.beginPath();g.arc(0,13,56,Math.PI,TAU);g.stroke()
       }
       g.restore();g.textAlign='center';g.textBaseline='middle';
       g.font='900 106px "Yu Gothic",Meiryo,sans-serif';g.fillStyle='#fff3dc';g.fillText(id?'トンネル':'大 鉄 橋',384,197);
       g.font='bold 74px "Yu Gothic",Meiryo,sans-serif';g.fillStyle=col;g.fillText(id?'耐久 ＋2':'炸裂弾 ＋10',384,328);
       for(let x of [47,718])for(let y of [52,366]){
          g.fillStyle='#aa9a69';g.beginPath();g.arc(x,y,9,0,TAU);g.fill();
          g.fillStyle='#4a3522';g.fillRect(x-8,y-1,16,3)
       }
    });
    const group0=group(world),ink=new T.MeshBasicMaterial({map:canvas,fog:false,toneMapped:false});
    const enamel=mk(new T.PlaneGeometry(1,.542),ink,group0,false,false);enamel.position.z=.038;
    B.box(metalRim,V(),1.046,.594,.071,0xc4914a);
    for(let w of [-.326,.326]){
       B.tube(metalRim,V(w,-.239,0),V(w,-.571,-.317),.055,.029,0x43352b);
       B.tube(metalRim,V(w,-.571,-.317),V(w,-2.77,-.314),.034,.024,0xa47d57)
    }
    B.build(group0,false);group0.visible=false;panels.push({id,s,g:group0,p:V()})
 }
 badge(0,-1);badge(1,1);
 const lamp=shine(flare,V(),0xff4927,1.32,1.);
 const ghost=shine(flare,V(),0xff2309,1.74,.58);
 B.tube(metalRim,V(0,-.29,0),V(0,.184,0),.122,.128,0x85614b,18,1,true);
 B.tube(redHot,V(0,-.099,0),V(0,.173,0),.13,.13,0xff6612,14);
 B.ell(hotWhite,V(0,.18,0),[.113,.154,.113],0xffeee9,13,9);
 for(let s of signs)B.tube(metalRim,V(s*.121,.149,0),V(s*.213,-.424,0),.031,.019,0xdc8a57);
 B.build(flare,false);flare.visible=false;
 for(let i=0;i<14;i++){
    const s=shine(world,V(),i%2?0xff7937:0xe93713,.31,.52);s.visible=false;plumes.push(s)
 }
 for(let j=0;j<3;j++){
    let par=group(world),iris=group(par);
    B.ell(pulp,V(),[.192,.194,.287],0xe1a069,12,10);
    B.ell(embers,V(0,0,.194),[.13,.13,.142],0xffb922,15,11);
    for(let i=0;i<9;i++){
       const az=i*TAU/9,x=cos(az),y=sin(az);
       B.branch(pulp,[V(.107*x,.107*y,.257),V(.217*x,.216*y,.006),V(.259*x,.259*y,-.26),V(.361*x,.361*y,-.558)],.04,.006,0xff994d,7)
    }
    B.build(iris,false);
    const hot=shine(par,V(0,0,.24),0xff932d,.876,.93);par.visible=false;
    cartridges.push({par,iris,hot,active:false,v:V(),to:V(),from:V(),start:-10})
 }
 function reset(){
    for(const b of panels)b.g.visible=false;
    for(const b of cartridges){b.par.visible=b.active=false}
    flare.visible=false;for(let s of plumes)s.visible=false
 }
 function junction(t0){
    const a=smooth((t0-.05)/.413)*(1.-smooth((t0-3.64)/.39));
    const small=aspect<.94,h=Math.tan(cam.fov*Math.PI/360)*1.032;
    const w=small?aspect*.812:.513;
    for(const b of panels){
       b.g.visible=a>.01;
       if(!b.g.visible)continue;
       const y=lerp(-1.371,small?-.024:-.148,a);
       const z=1.904;
       b.g.position.set(b.s*(small?.459*aspect:.344)*h*z,y*h*z,-z);
       b.g.position.applyMatrix4(cam.matrixWorld);
       b.g.quaternion.copy(cam.quaternion);b.g.rotateX(-(1.-a)*.839);b.g.rotateY(-.135*b.s);
       b.g.rotateZ(b.s*.018*sin(3.214*t0));
       b.g.scale.setScalar(h*z*w);
       b.g.updateMatrixWorld(true);b.p.copy(b.g.position)
    }
    return a
 }
 function track(age,s){
    const active=age>0&&age<3.72;
    if(!(flare.visible=active)){
       for(const q of plumes)q.visible=false;
       return null
    }
    const width=Math.tan(cam.fov*Math.PI/360),narrow=min(.64,aspect*.625);
    const f=(u,p)=>{
       const q=max(0,u)/3.72,z=3.87+6.213*q;
       // Keep the burning casing between the girders, even at the apex.
       const x=min(2.329,(.91+.184*sin(4.48*q))*narrow*z*width);
       const y=lerp(-.437,.356,smooth(q/.284))+.219*sin(Math.PI*q)-.386*q;
       p.set(s*x,2.29+y*width*z,-z)
    };
    f(age,flare.position);flare.rotation.z=-s*.14+sin(age*3.27)*.13;
    flare.rotation.y=age*4.;flare.scale.setScalar(.839+age*.171);
    lamp.material.opacity=.973+.12*cos(47.1*age);ghost.material.opacity=.42+.11*cos(16.96*age);
    ghost.position.z=.03;
    plumes.forEach((q,i)=>{
       const u=age-.041*(i+1);
       q.visible=u>0;
       f(u,q.position);q.position.x+=sin(17*age-i)*.043;q.position.y+=i*.012;
       q.scale.setScalar(.304+i*.041);q.material.opacity=.54*(1.-i/14)
    });
    return flare.position
 }
 return {reset,junction,track,panels,flare,cartridges}
}
