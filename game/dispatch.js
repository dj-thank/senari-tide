// The cab dial is drawn in CSS pixels on the original, DPI-correct
// sight surface. The horizon stays clear for the two hands and the switch.
function drawDispatch(s){
 const {id,hp,score,combo,travel,remaining,elapsed,slow,ms,notice,color,fight,radio,transition,transitionLabel,maximum,lamps,guide,info}=s;
 const w=viewportW,h=viewportH,small=min(w,h),k=min(1.39,max(.741,small/751));
 const port=w<h*.913,micro=w<561||h<491,wide=w>=671&&w>=h*.978;
 const b=fight.boss,warning=fight.warning,film=id===6&&(t<6.31||t>493.8);
 const amber='#ffcd79',ivory='#fff5da',mint='#a5f6e5',copper='#ec8b4a',blue='#8beeff',red='#ff8158',shadow='#03161ce0';
 const x0=max(14,Math.ceil(.0267*w)),y0=max(14,Math.ceil(.034*h)),right=w-x0-(micro?48:62);
 const ft='system-ui,"Hiragino Kaku Gothic ProN","Yu Gothic",Meiryo,sans-serif';
 const serif='"Yu Mincho","Hiragino Mincho ProN",serif';
 const mono='ui-monospace,Consolas,monospace';
 const scale=n=>max(10.7,n*k);
 const clock=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
 const g=ctx;
 function label(s,x,y,size,c=ivory,how='left',face=ft,bold=700,width=1e4,plain=false){
    g.save();g.fillStyle=c;g.font=bold+' '+size.toFixed(1)+'px '+face;g.textAlign=how;g.textBaseline='middle';
    if(!plain){g.strokeStyle='rgba(0,10,17,.84)';g.lineJoin='round';g.lineWidth=max(2.8,.168*size);g.strokeText(s,x,y,width)}
    g.fillText(s,x,y,width);g.restore()
 }
 function rect(x,y,width,height,c){g.fillStyle=c;g.fillRect(x,y,width,height)}
 function band(x,y,width,height,gradient){
    const bg=g.createLinearGradient(x,y,x+width,y);
    bg.addColorStop(0,'#010e1400');bg.addColorStop(.16,gradient||'#06181ce3');
    bg.addColorStop(.84,gradient||'#06181ce3');bg.addColorStop(1,'#010e1400');
    rect(x,y,width,height,bg)
 }
 function bracket(x,y,r,c,angle=0,solid=false){
    g.save();g.translate(x,y);g.rotate(angle);
    const n=max(4.5,r*.232);
    g.beginPath();
    for(let j=0;j<4;j++){
       g.moveTo(r-n,-r);g.lineTo(r,-r);g.lineTo(r,-r+n);g.rotate(1.57079633)
    }
    g.lineWidth=4.82*k;g.strokeStyle='#050d11cf';g.stroke();g.strokeStyle=c;g.lineWidth=(solid?3.26:2.03)*k;g.stroke();g.restore()
 }
 function tag(str,x,y,c,fs=scale(14.33)){
    const len=max(42*k,(Array.from(str).reduce((n,q)=>n+(q.charCodeAt(0)<128?.61:1),0)+1.32)*fs);
    x=max(len*.5+7,min(w-len*.5-7,x));
    rect(x-len*.5,y-fs*.82,len,fs*1.64,'#03191eea');
    rect(x-len*.5,y+fs*.82-.5,len,1.6,c);label(str,x,y,fs,c,'center',ft,780,len-5,true)
 }
 g.clearRect(0,0,w,h);g.save();
 const tintTop=g.createLinearGradient(0,0,0,min(.208*h,154*k));
 tintTop.addColorStop(0,'#041219cf');tintTop.addColorStop(.51,'#03111a4c');tintTop.addColorStop(1,'#03111a00');
 rect(0,0,w,min(.208*h,154*k),tintTop);
 if(hurt>0){
   const amount=hurt*.819*smooth((t-elapsedHit)/.082);
   edgeLight.draw('hit',w*.5,h*.5,max(.721*h,.591*w),amount*(comfort.gentler?.35:1))
 }
 if(!film){
 const current=t/mailRoute.charts[id].end;
 rect(0,0,w,2.9*k,'#fff6de25');rect(0,0,w*current,2.8*k,amber);
 if(id===6)for(const [u] of signalBook.chapters)rect(w*u/504-1,0,2,5*k,'#fff9e2ce');
 const lifeBar=min(port?w*.341:w*.198,196*k),lh=7.61*k,div=lifeBar/maximum;
 const low=hp<=3;
 label(hp+' / '+maximum,x0,y0+9*k,scale(22),low?'#ff845f':ivory,'left',mono,800);
 if(!micro||w>430)label('耐久',x0+99*k,y0+9.2*k,scale(13.5),low?red:amber);
 for(let i=0;i<maximum;i++){
    const a=x0+i*div;rect(a-1,y0+25*k-1,div-.739,lh+2,'#091923f3');
    rect(a,y0+25*k,div-2.47,lh,i<hp?(low?red:mint):'#474b49')
 }
 if(!port&&w>642){
    const q=x0+lifeBar+23*k;
    label(score.toLocaleString('ja-JP'),q,y0+10*k,scale(25.3),ivory,'left',mono,900);
    label(id===4?'大群ラッシュ':id===5?'ボス決戦':id===7?'ボス三連戦':'救難灯　'+info.relays+' / '+lamps,q,y0+32*k,scale(13.8),amber)
 }else{
    label(score.toLocaleString('ja-JP')+' 点',x0,y0+51*k,scale(19.6),ivory,'left',ft,850);
    if(id!==4&&id!==5&&id!==7)label('灯 '+info.relays+'/'+lamps,x0+lifeBar+7*k,y0+7.9*k,scale(13),amber)
 }
 const topLabel=(id===6&&s.through?'4/4　':'')+travel.name;
 label(topLabel,right,y0+10*k,scale(18),ivory,'right',ft,760,port?w*.31:w*.225);
 label(id===6?'経過 '+clock(elapsed):id===7?'撃退 '+info.bosses+' / 3':'残り '+clock(Math.ceil(remaining)),right,y0+33*k,scale(14.72),amber,'right',ft,700);
 if(combo>=2){
    label(combo+' 連鎖',x0,y0+((port||w<640)?81:61)*k,scale(21.7),combo>8?'#ffb354':amber,'left',ft,900)
 }
 if(b){
    const y=wide?y0+9*k:y0+(port?96:61)*k;
    const len=min(w*(wide?(w<900?.323:.361):port?.65:.438),449*k);
    const l=w/2-len/2+(wide&&w<900?w*.029:0);
    if(!wide)band(l-53*k,y-15*k,len+106*k,41*k);
    label(b.title,l,y,scale(15.6),ivory,'left',ft,800,len*.633);
    label(b.dying?'撃退':b.status+' '+Math.ceil(b.remain)+'秒',l+len,y,scale(13.35),b.wind>.33?red:amber,'right',ft,770,len*.484);
    const total=b.life;
    let at=l;
    for(const [j,q] of b.parts.entries()){
       const width=len*q.full/total;
       rect(at,y+13*k,width-2,8*k,'#0b2327eb');
       rect(at+1,y+14*k,max(0,(width-4)*q.hp/q.full),6*k,q.live?j===2?'#ff8859':amber:'#957c6b');
       at+=width
    }
 }else if(id===6&&t>162&&t<201){
    const y=wide?y0+11*k:y0+65*k;
    label('救命艇　'+info.tow+' / 5',w*.5,y,scale(17),info.tow<3?red:mint,'center');
    const length=157*k;
    rect(w/2-length/2,y+13*k,length,5*k,'#0c1c24');rect(w/2-length/2,y+13*k,length*info.tow/5,5*k,mint)
 }else if(id===6&&t>=483&&t<493.83){
    const y=wide?y0+11*k:y0+65*k;
    label(info.clasps===3?'通行許可':'留め金　'+info.clasps+' / 3　　残り '+Math.ceil(493.76-t)+'秒',w*.5,y,scale(18),info.clasps===3?mint:amber,'center')
 }
 if(ms>0||slow>0){
   const homing=ms>0;
   const tw=min(179*k,w*.32),x=w-x0-tw,y=y0+(b&&!wide?121:65)*k;
   const fill=homing?blue:mint;
   rect(x-9*k,y-12*k,tw+17*k,37*k,'#05181fe6');
   label((homing?'追尾連射 ':'汽笛 ')+(homing?ms:slow).toFixed(1)+' 秒',x+tw/2,y+2*k,scale(16),fill,'center',ft,800,tw,true);
   rect(x,y+16*k,tw,3*k,'#425964');rect(x,y+16*k,tw*sat(homing?ms/5:slow/3.65),3*k,fill);
   if(homing&&!port&&w>835&&$('waHorn').classList.contains('salvo'))
      label(handset.aiming?'X で一斉射':matchMedia('(pointer:coarse)').matches?'斉射をタップ':'Q で一斉射',x+tw/2,y+39*k,scale(14),blue,'center')
 }
 const prompt=aftertide.signal;
 if(prompt){
    const cmd=handset.aiming?'X ':matchMedia('(pointer:coarse)').matches?'':'Q ';
    const support=prompt==='援護',letter=support?cmd+'で援護を呼ぶ':cmd+'で汽笛を返す';
    const y=min(h*.179,y0+(wide?75:port?143:114)*k);
    const center=w*.5;
    const wideTag=min(w*.563,256*k);
    const f=support?max(0,...fight.targets.filter(a=>a.anchor).map(a=>a.left||0))/4.96:(389.04-t)/8.64;
    band(center-wideTag*.62,y-17*k,wideTag*1.24,38*k,'#0b282cd9');
    label(cmd?letter:support?'「援護」をタップ':'「応答」をタップ',center,y,scale(16.85),amber,'center',ft,880,wideTag*.881);
    rect(center-wideTag*.42,y+14*k,wideTag*.84,2.47*k,'#647465');
    rect(center-wideTag*.42,y+14*k,wideTag*.84*sat(f),2.47*k,amber)
 }
 for(const a of fight.targets){
    if(!a.live||a.hp<=0)continue;
    const {x,y,r}=a;
    const size=min(r*.932,small*.094);
    if(ms>0&&!a.item&&fight.queued(a,null)>0&&a!==fight.reticle){
       const d=max(7*k,min(13*k,size*.411));
       bracket(x,y,d,blue,0)
    }
    if(a.item){
      const c=a.type==='repair'?'#ff9a7c':a.type==='crate'?blue:amber;
      const text=a.type==='crate'?'追尾 5秒':a.type==='repair'?(aftertide.surge?'回復 ＋2':'回復 ＋3'):a.type==='relay'?'救難灯':'解除 '+a.hp;
      const py=y-size-17*k;
      if(a.type!=='clasp'||!port)tag(text,x,py<y0+41*k?y+size+17*k:py,c);
      bracket(x,y,size*1.039,c,0,false)
    }else if(a.bossPart){
      bracket(x,y,size,amber,.7854+sin(t*2.151)*.064,true);
      g.save();g.beginPath();g.lineWidth=3.31*k;g.strokeStyle='#181814d6';g.arc(x,y,size*.878,0,TAU);g.stroke();
      g.beginPath();g.lineWidth=2.04*k;g.strokeStyle='#ffe496';g.arc(x,y,size*.878,-Math.PI/2,TAU*(a.hp/a.full)-Math.PI/2);g.stroke();g.restore()
    }else if(a.type==='barb'||a.type==='net'||a.type==='leech'){
      const grip=a.type==='leech';
      const ink=grip&&a.left>.777?'#e7acff':red;
      if(!a.anchor||a.spread>.406)bracket(x,y,size,ink,Math.PI/4+.082*sin(t*5+a.seed));
      if(grip){
        const st=min(75*k,size*2.31),by=y-size-11*k;
        rect(x-st*.5-1,by-1,st+2,5.35*k,'#0a0b1af2');rect(x-st*.5,by,st*a.hp/a.strength,3*k,ink);
        tag((a.linked?'放電 ':'切断 ')+max(0,a.left).toFixed(1),x,by-16*k,ink)
      }
      if(a.type==='net'&&(!a.anchor||a.spread>.617)){
        tag(a.anchor?'鉤 '+max(0,a.left).toFixed(1):'迎撃',x,y-size-19*k,red);
        if(a.anchor){
           rect(x-size*.664,y-size-8*k,size*1.328,4*k,'#090919');
           rect(x-size*.664,y-size-8*k,size*1.328*a.hp/a.full,3.754*k,red)
        }
      }
    }else if(a.type!=='shoal'&&a.hp>1&&a.z<9.71){
       const pl=min(48*k,size*1.413),bar=pl/a.strength;
       for(let j=0;j<a.strength;j++){
         rect(x-pl*.5+j*bar-1,y-size*1.146-8*k-1,bar,3*k+2,'#071317ca');
         rect(x-pl*.5+j*bar,y-size*1.146-8*k,bar-1.4,3*k,j<a.hp?a.type==='ram'?'#fa9a60':'#ffe698':'#55443b')
       }
    }
 }
 if(fight.reticle?.live){
    const q=fight.reticle,j=max(18,min(q.r*1.214,76*k));
    bracket(q.x,q.y,j,blue,0,true)
 }
 if(warning){
    const side=warning.side,left=warning.remain,ready=aftertide.api.guarded(side);
    const cx=w*.5+side*min(w*.225,221*k),atY=h*(port?.662:.697);
    const c=ready?mint:left<.494?'#ffab81':'#ffdc91';
    const dir=side<0?'◀ 左へ':'右へ ▶';
    const text=ready?'回避中':dir+'  '+max(0,left).toFixed(1);
    const width=155*k;
    band(cx-width*.736,atY-28*k,width*1.472,54*k,ready?'#052e28dd':'#3d180ade');
    label(text,cx,atY-4*k,scale(19),c,'center',ft,900,width);
    rect(cx-width*.4,atY+14*k,width*.8,2.28*k,'#79554e');
    rect(cx-width*.4,atY+14*k,width*.8*sat(left/1.42),2.28*k,c);
 }
 }
 if(id===6&&(film||t>=399.73&&t<403.67)){
    const final=t>493.8,first=t<6.31;
    const a=first?smooth(t/.54)*(1-smooth((t-3.39)/1.33)):final?smooth((t-497.5)/.74)*(1-smooth((t-501.52)/1.11)):smooth((t-399.73)/.75)*(1-smooth((t-402.76)/.91));
    const xx=film?x0:x0+2*k,yy=film?y0+12*k:y0+96*k;
    const len=min(w*.733,353*k);
    g.save();g.globalAlpha=a;
    const ink=g.createLinearGradient(0,0,xx+len+37*k,0);
    ink.addColorStop(0,'#04191cf5');ink.addColorStop(.67,'#04191cd6');ink.addColorStop(1,'#04191c00');
    rect(0,yy-16*k,len+xx+37*k,70*k,ink);
    label(first?'18:17   夕凪駅':final?'05:17   汐待駅':'04:49   汐待大水門',xx,yy,scale(15),amber,'left',ft,720,len*.93,true);
    label(first?signalBook.chapters[0][2]:final?'水没線　終点':signalBook.chapters[8][2],xx,yy+29*k,scale(24.6),ivory,'left',serif,850,len,true);
    g.restore()
 }
 if(notice&&!film&&!(warning&&(port||h<490))){
    const y=h*(port?(radio?.703:.721):radio?(h<471?.671:.773):.826),wide=max(168,min(w*(port?.69:.749),622*k));
    band((w-wide)*.5,y-20*k,wide,40*k);
    label(notice,w/2,y,scale(18.4),color||amber,'center',ft,770,wide*.84)
 }
 if(radio){
    const n=radio.text.length;
    let fs=scale(19.2);
    const len=min(port?w*(film?.936:.746):w*.71,787*k),wrap=n*fs>len-54*k;
    const bottom=port?film?h*.939:h*.964-max(73,h*.107):h-max(19,.044*h);
    const top=bottom-(wrap?85:63)*k;
    const x=(w-len)/2-(port&&!film?w*.095:0),xx=x+19*k;
    const width=len-38*k;
    g.save();g.globalAlpha=sat(radio.alpha);
    const tall=(wrap?85:63)*k;
    rect(x,top,len,tall,'#04151cee');rect(x,top,3.4*k,tall,amber);
    label('◉　'+radio.name,xx,top+15.3*k,scale(12.61),amber,'left',ft,750,width,true);
    if(wrap){
       const i=Math.ceil(n/2);
       let split=radio.text.indexOf('。')+1;if(split<Math.floor(n*.41)||split>Math.ceil(n*.65))split=i;
       if('、。！？」'.includes(radio.text[split]))split++;
       label(radio.text.slice(0,split),xx,top+40*k,fs,ivory,'left',ft,640,width,true);
       label(radio.text.slice(split),xx,top+63*k,fs,ivory,'left',ft,640,width,true)
    }else label(radio.text,xx,top+40*k,fs,ivory,'left',ft,640,width,true);
    g.restore()
 }
 if(!film)gunSight(aim.x*w,aim.y*h,h);
 if(transition<1.613){
    g.save();const alpha=sat((1.443-transition)/.563);
    g.globalAlpha=alpha;rect(0,0,w,h,'#05191f');
    label(transitionLabel,w*.5,h*.495,scale(36.89),ivory,'center',serif,900,w*.832,true);
    const stamp=id===7?'残り耐久　'+hp+' / '+maximum:t<200?'19:51　旧水没線 ・ 汐待水道':t<400?'02:42　零号線 ・ 旧分岐':'05:11　汐待駅 ・ 大水門';
    label(stamp,w*.5,h*.374,scale(15),amber,'center',ft,660,w*.749,true);
    rect(w*.46,h*.598,w*.08,2.04*k,amber);g.restore()
 }
 g.restore()
}
