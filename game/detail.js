// Breaks in the canopy and texture changes follow inlets and sun.
const trailMist=[];
const vein=mat(0xffffff,null,{shininess:20,specular:0x6f7b50});
function detail(par,B,d){
 let c=here(d,0,0);
 for(let s of signs){
   let p=here(d+1.37,s*(6.87+rnd()*1.4),-.59);
   for(let j=0;j<4;j++){
     let f=p.clone().add(V(.36*j,.12*rnd(),.67*j));
     B.ell(cliff,f,[1.3,.94+1.17*rnd(),1.9],0x757d74,9,6,new T.Euler(.14,rnd(),-.13),.46)
   }
   blades(B,add(p,.81,1.09,0),2.78,'taro',16);blades(B,add(p,.36,1.87,1.66),2.34,'adan',22);
   blades(B,add(p,0,1.63,.19),1.57,'hego',11);
   blades(B,add(p,-.16,.79,2.17),2.4,'hego',9);
   blades(B,add(p,-s*.42,.85,2.83),1.65,'reed',31);
   let root=here(d,s*9.41,.48),q=here(d+1,s*7.74,6.31),z=here(d+2,s*5.94,7.91);
   let axis=treeFern(B,root,q,z,between(3.5,5.61),14);
   let prevSeed=groveSeed;
   for(let j=0;j<14;j++){
     let h=.232+.627*rnd(),size=.18+1.61*rnd();
     if(j%3===0 || j>10)continue;
     let mid=axis.getPoint(h);let last=mid;
     for(let k=1;k<=7;k++){
       let step0=k/7;
       let v=add(mid,-s*(.183+.156*sin(k*.318+j*.71)),-size*step0,.284*sin(k*.53+j));
       B.tube(mature,last,v,.018,.012,0x77613e,4);last=v;
       if(noiseLeaf()<.536)stemLeaf(B,v,rad(j+k*.67,.87,-.24),vr(.107,.27),.066,vr(.68,1.42))
     }
   }
   groveSeed=prevSeed;
 }
}
function godray(par,d){
 let center=here(d,0,0);
 const t=canvasMap(256,512,(g,w,h)=>{
  let grad=g.createLinearGradient(0,0,0,h);grad.addColorStop(0,'rgba(255,245,183,.42)');grad.addColorStop(.61,'rgba(255,246,182,.16)');grad.addColorStop(1,'rgba(255,248,218,0)');
  g.fillStyle=grad;for(let i=0;i<168;i++){g.globalAlpha=between(.13,.61);let x=1+254*(rnd()+rnd())*.5;g.fillRect(x,0,rnd()*5,512)}
 });
 let m=new T.MeshBasicMaterial({map:t,opacity:.054,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false});
 let B=new Bucket();for(let j=0;j<3;j++){
  let a=add(center,-12+5.6*j,18,j*1.5),b=add(a,11,-19.5,7);
  B.quad(m,add(b,-3.3,0,0),add(b,3.3,0,0),add(a,1.81,0,0),add(a,-1.81,0,0))
 }B.build(par,false);
 let s=shine(par,add(center,-6.3,9.78,1.5),0xffefb0,23,.218);s.material.fog=false;trailMist.push(s)
}
function moteCloud(){
 let pos=[];
 for(let i=0;i<3700;i++)pos.push(between(-14,14),between(.25,13),between(-355,2));
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));let m=new T.PointsMaterial({size:.056,map:bloomMap,transparent:true,opacity:.76,blending:T.AdditiveBlending,depthWrite:false,color:0xffeda3});
 const o=new T.Points(g,m);scene.add(o);return o
}
const motes=moteCloud();
const fill=new T.DirectionalLight(0xffe5b6,1.42);fill.position.set(4.43,8.38,5.61);scene.add(fill);
const guide=new T.PointLight(0xfff1d6,6.6,4.59,1.3);scene.add(guide);
const birdMist=new T.PointLight(0xffe4c2,86,16,1.52);scene.add(birdMist);
function weather(t,d){
 motes.position.set(sin(t*.56)*.76,cos(t*1.04)*.23,sin(t*.76));
 guide.position.copy(cam.position).add(V(-1.3,.79,-.9));birdMist.position.copy(here(d+12,-3.76,6.325));
 let dusk=smooth((d-121)/33)*(1-smooth((d-187)/45)),rush=smooth((d-272)/36);
 let j=min(1,dusk+.61*rush);
 fog.color.copy(C(0xa0b4b1)).lerp(C(0x668a99),j);
 fog.density=(ql<.68?.019:.01195)+.0068*j;sun.intensity=3.93-j*1.87;fill.intensity=1.21-j*.48;hemi.intensity=1.50-j*.36;
 fill.color.copy(C(0xe9f1fc)).lerp(C(0x87bfd7),j);ren.toneMappingExposure=1.11-.09*j
}
