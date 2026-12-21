// Common coordinates for moving rolling stock, flying animals and the line.
// q is distance behind the carriage. Match the bent track at the two ends
// of an actual 16 m section, not a parabola sampled at the insect's centre.
const alignment=(()=>{
 const step=16;
 function offset(distance,q){
    return q*q*(sin((distance-q*.4)*.0084)*.00083+cos(distance*.00361)*.000476)
 }
 function centre(distance,q){
    const z=distance-step*Math.ceil((distance-q)/step);
    return lerp(offset(distance,z),offset(distance,z+step),(q-z)/step)
 }
 function truss(i,branch){
    return (i>=5&&i<12)||(i>=39&&i<47)||(branch===1&&i>=28&&i<34)||i>=51&&i%29>=8&&i%29<15
 }
 function lining(i,branch){return branch!==1&&i>=24&&i<35}
 // Leave room to start banking before the first brace, then recover
 // after the abdomen clears the last post. The train moves under the actor.
 function throat(d,branch){
    let k=0;
    for(let i=Math.floor(d/step)-1;i<=Math.ceil(d/step)+1;i++){
       if(!truss(i,branch)&&!lining(i,branch))continue;
       const gap=max(0,(i-1)*step-d,d-i*step);
       k=max(k,1.-smooth((gap-2.6)/12.7))
    }
    return k
 }
 // A rounded limit has zero slope at the extremum. Do not clamp a whole
 // formation to an identical flat line when it flies into a restricted cut.
 function coast(x,bound,soft=.58){
    const a=abs(x),e=bound-min(soft,bound*.84);
    return a<e?x:Math.sign(x)*(e+(bound-e)*Math.tanh((a-e)/(bound-e)))
 }
 function settle(p,x,y,z,branch,strong){
    const run=expressLine.distance;
    const pinch=throat(run-z,branch);
    const rim=(strong?1.587:1.936)-.211*pinch;
    const bank=coast(x,rim,.6);
    p.set(centre(run,z)+bank,lerp(y,2.838,smooth((abs(bank)-.38)/1.23)*.788),-z);
    return pinch
 }
 return {centre,offset,truss,lining,throat,coast,settle}
})();

// The return wire zigzags between poles. Route the two banks underneath it
// before crossing. On approach, anticipate the signal's backing and ladder,
// the low braces above the water, and the skew of the overhead bridge.
const riverPassage=(()=>{
 const posts=[13,...signalDs,342],crossings=[39,157,271,361];
 const near=(dx,a,b)=>1-smooth((abs(dx)-a)/(b-a));
 function pilot(p,s,scale,perch,free=1){
    const z=-p.z,x=path(z),dx=p.x-x;
    let width=4.84,limit=6.4;
    const span=min(2.684,scale*1.884);
    if(dx<.31){
       const f=16*Math.round(z/16);
       const w=near(z-f,span+.58,span+3.316);
       width=lerp(4.05,max(.588,x-path(f)+4.083-span),w)
    }else for(const f of posts){
       const k=near(z-f,span+.67,span+3.432);
       if(k>0)width=min(width,lerp(4.73,max(.476,path(f)-x+3.11-span),k))
    }
    for(const f of crossings){
       const k=near(z-f,3.72,8.16);
       if(k>0)limit=min(limit,lerp(6.4,5.006-.827*scale,k))
    }
    const low=near(z-16*Math.round(z/16),1.527,5.752);
    limit=min(limit,lerp(4.142,3.634,low)-.375*scale);
    const u=perch?smooth(free/.382):1;
    p.x=lerp(p.x,x+alignment.coast(dx,width,.713),u);
    if(p.y>limit-.55)p.y=lerp(p.y,limit-.55+.55*Math.tanh((p.y-limit+.55)/.55),u);
    return p
 }
 // A nymph breaks the surface beside the sleepers. Choose its submerged
 // hold once, before the first ripple, and clear the nearest pier along
 // the bank. A folded pair of wings fits here, an open pair does not.
 function hatch(p,s,scale){
    let z=-p.z;
    const x=abs(p.x-path(z)),gap=2.164+.855*scale;
    const keep=f=>{if(abs(z-f)<gap)z=f+(z>=f?gap:-gap)};
    if(s<0)keep(16*Math.round(z/16));
    else for(const f of posts)keep(f);
    return p.set(path(z)+s*(2.432+.19*scale+.087*x),p.y,-z)
 }
 return {pilot,hatch}
})();
