// Shape the direct report from the selected bank.
let receiverBus,gunMotion,burstTail=null,reportSerial=0;
const reports={},actionLog=[];
function buildReports(cx){
 const fs=44100;
 const take=key=>stems[key].getChannelData(0);
 const ramps={};
 function band(key,lo,hi){
    let name=key+'|'+lo+'|'+hi;if(ramps[name])return ramps[name];
    let data=take(key),a=1-Math.exp(-TAU*hi/fs),b=1-Math.exp(-TAU*lo/fs);
    let buffer=new Float32Array(min(data.length,Math.floor(.425*fs)));
    let low=0,high=0;
    for(let k=0;k<buffer.length;k++){
      low+=a*(data[k]-low);high+=b*(low-high);buffer[k]=low-high
    }
    return ramps[name]=buffer
 }
 function add(dst,src,ofs,delay,speed,amp,expAt,drop){
    let k=max(0,Math.round(delay*fs)),p=ofs*fs;
    for(let i=k;i<dst.length&&p<src.length-1;i++,p+=speed){
       let j=p|0,x=p-j,age=(i-k)/fs;
       dst[i]+=amp*min(1,age/.00031)*Math.exp(-max(0,age-expAt)/drop)*lerp(src[j],src[j+1],x)
    }
 }
 const spec=localRandom(77158);
 for(let v=0;v<18;v++){
   const first=v>=12,layer=v%3,base=['shot','shotB','shotC'][layer];
   let b=cx.createBuffer(1,Math.ceil((first?.203:.154)*fs),fs),x=b.getChannelData(0);
   const tone=.891+.114*spec()-(first?.047:0);
   // Pressure at the first few ms, attenuated aftershock, then reflections.
   add(x,band(base,134,16600),.00161+spec()*.0014,0,tone,.894,.004,.0085);
   add(x,band(base,1085,16781),.00186,.00004,tone,1.85,.006,.0084);
   add(x,band('snapB',875,15800),.02355+spec()*.0019,.00009,tone*1.068,1.927,.0031,.0078);
   add(x,band('snap',248,6940),.0137+spec()*.0018,.00033,tone*.933,.548,.004,.011);
   add(x,band('banktail',173,6420),.0031,.00034+spec()*.0014,tone*.986,.763,.007,.0096);
   // The heavier, low-pressure body follows the initial edge by a
   // few milliseconds. Leave air between it and the receiver opening.
   add(x,band('thud',58,246),.011,.00131,tone*.901,first?.634:.417,.009,.014);
   add(x,band('shotB',66,205),.0039,.00215,tone*.824,.336,.012,.0132);
   add(x,band('snapB',2781,15800),.0245,.000137,tone*1.089,.536,.00224,.0031);
   add(x,band('tail',423,5190),.087+spec()*.009,.00027,tone*.963,1.086,.003,.0062);
   add(x,band('tail',1430,13700),.058+spec()*.045,.00039,tone*1.107,.736,.006,.0076);
   let peak=0,sum=0;
   for(let j=0;j<x.length;j++){
     x[j]=Math.tanh(x[j]*1.863)*.939*(1.-smooth((j-x.length+627)/623));
     peak=max(peak,abs(x[j]));if(j<1764)sum+=x[j]*x[j]
   }
   let amp=min(.949/peak,(first?.322:.304)/sqrt(sum/1764));
   for(let j=0;j<x.length;j++)x[j]*=amp;
   reports['direct'+v]=b
 }
}
function gunMixer(){
 receiverBus=ac.createGain();receiverBus.gain.value=.93;
 const cut=filterLine('highpass',48,.728),chest=filterLine('peaking',147,.93),air=filterLine('peaking',4310,.745),woodBox=filterLine('peaking',334,.83);
 chest.gain.value=.671;air.gain.value=3.49;woodBox.gain.value=-1.79;
 receiverBus.connect(cut).connect(chest).connect(woodBox).connect(air).connect(outBus);
 gunMotion=ac.createGain();gunMotion.gain.value=1;gunMotion.connect(outBus)
}
function discharge(px){
 const now=ac.currentTime,step=1/12,first=t-beatAt>.205||lastRound===-1;
 const lag=first?0:rangeOf(lastDischarge+step-now,0,.012);
 lastDischarge=now+lag;
 let index=first?12+Math.floor(6*audioDie()):Math.floor(12*audioDie());
 if(index===reportSerial)index=first?12+(index-11)%6:(index+5)%12;
 reportSerial=index;
 const q=.939+.106*audioDie(),pos=.083+.173*px;
 const dry=first?.886:.81;
 const voice=voiceUntil>now?.914:1;
 // A very short direct shot remains on its own bus throughout a radio call.
 trigger('direct'+index,dry*voice*(.956+.088*audioDie()),pos,q,lag,17840,.239,.617,0,false,true);
 // Early report returns from far side of the channel. Push the previous
 // reflection down as the next round arrives instead of stacking long booms.
 if(burstTail){
   let prev=burstTail,when=now+lag;
   prev.gain.cancelScheduledValues(when);
   prev.gain.setTargetAtTime(.00001,when,.0141);
   try{prev.src.stop(when+.104)}catch{}
 }
 const facing=px<0?1:-1;
 let rb=.239+.047*audioDie()-.037*nearSteel;
 const openReach=.648+.352*sin(d*.256);
 // The two banks have different path lengths. A shaded return from
 // wet grass precedes a hard return from the disused rail embankment.
 const wall0=abs(6.64+.714*sin(d*.311)+.957*sin(d*.263+.33)-cox.x);
 const wall1=8.11+1.86*sin(d*.203)-.784*cos(d*.501)+cox.x;
 if(first||fireCount%2===1){
    trigger('direct'+index,.118+.06*nearSteel,.661,q*.899,lag+2*wall0/343,3670+3161*nearSteel,.107,.172);
    trigger('direct'+index,.104,-.808,q*.851,lag+2*wall1/343,2587,.106,.237)
 }
 if(first||longBurst%7===4)trigger('overBank',.143*openReach,facing*.731,.85+audioDie()*.099,lag+.084+.026*openReach,4302,1.38,.53,.102);
 const tail=trigger('banktail',rb,facing*(.346+.236*audioDie()),q*(.857+.113*audioDie()),lag+.016+.009*audioDie(),4832+2159*nearSteel,1.633,.824,.027);
 burstTail=tail?.envelope?{src:tail,gain:tail.envelope}:null;
 if(nearSteel>.062){
   if(first||fireCount%3===1)trigger('rattle',.147*nearSteel,-.42+px*.15,.88+.058*audioDie(),lag+.016,6390,.51,.485,.068);
   trigger('direct'+index,.216*nearSteel,-pos-.21,q*.984,lag+.0123,3220,.125,.01)
 }
 if(first||fireCount%5===1)trigger('tail' ,.121+.039*audioDie(),-.35+px*.33,.84+.15*audioDie(),lag+.071,8130,.368,.551,.13);
 if(first||fireCount%3===2)trigger('feed',.124,.32,.97+.081*audioDie(),lag+.036,8750,.109,.084,.088);
 trigger(alternate('slide',fireCount),first?.143:.106,.371+.125*px,1.05+audioDie()*.188,lag+.026,13100,.099,.133,.005);
 if(first||audioDie()<.295)trigger(alternate('brass',fireCount),.083+.05*audioDie(),.591+.31*audioDie(),.907+.193*audioDie(),.156+.099*audioDie(),10570,.314,.181,.002);
 if(fireCount%8===3&&abs(px)>.221)trigger('whip',.085,-Math.sign(px)*.8,.92+.12*audioDie(),.039,9280,.32,.313);
 if(debug&&actionLog.length<1200)actionLog.push([+t.toFixed(4),+(now+lag).toFixed(4),index,first?1:0,+nearSteel.toFixed(3)]);
 lastRound='direct'+index;roundX=px;longBurst=first?1:longBurst+1;
 fireCount++;beatAt=t;
}
function stopReport(){
 // The last pressure front has room to return from both banks. Along the
 // bridge the short metal reflection is heard before the far bank.
 const cover=nearSteel,s=rangeOf(-.67*roundX+.237*sin(d*.042),-.74,.74);
 const off=.5+.5*sin(d*.184+.17);
 const air=voiceUntil>ac.currentTime?.73:1;
 if(reportSerial>=0){
   trigger('direct'+reportSerial,(.11+.043*off)*air,s-.36,.891,.013+.051*off,2400+1090*cover,.155,.313,0);
   trigger('overBank',(.099+.097*off)*air,.47-1.1*s,.767+.118*off,.069+.091*off,2396,.875,.344,.216);
 }
 // The distant echo is exposed after release, keeping subsequent
 // engine/radio cues clear even after sustained fire.
 trigger('tail',(.093+.049*off)*air,-s*.71,.719+.056*off,.026+.072*off,3180,1.265,.533,.128);
 if(longBurst>=2){
    trigger('feed',.132,.273,.834,.039,6100,.144,.087,.061);
    trigger('brassB',.101,.758,.891,.213,9000,.385,.146,.017)
 }
 if(nearSteel>.19)trigger('rattle',nearSteel*.122,-.226,.878,.014,7350,.716,.628,.127);
 if(longBurst>=3)trigger('brass',.099,.76,1.051,.107,9950,.367,.16);
 lastRound=-1
}
