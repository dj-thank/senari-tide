// Every strike has a visible preparation, one resolution and a recovery.
// Breaking a weapon during its wind-up cancels that specific strike.
function bossHunt(parent,sea,models,arena,at,mark,alertCrew,jets,wash){
 let acts=[],index=0,stage=null,model=null,onset=0,life=0,assist=false;
 let wonAt=-1,failure='',final=false,out=false,story=false,phase=0,steps=0,action=null;
 let refrain=null,played=false,series=0,rush=false,surge=false,exposedAt=0;
 let posture=null,recoil=null;
 let chain=0,pending=0,shield=0,weak=[],lastTime=0,radar=null,revive=0,expiry=0,shotNumber=0;
 const cells=[],sparks=[],current=ionLinks(parent);
 const inView=V(),setback=V();
 // The end of a swipe depends on the actual posed wrist, not just the
 // creature's centre. If a lamp would cross the sight aperture, shorten
 // the final bit of the lunge along the optical axis. All three sockets
 // and the entire mesh move together. No screen-space target clamping.
 function frameLunge(p,model,scale,fold,age,hidden,death){
    const tan=Math.tan(cam.fov*Math.PI/360)/cam.zoom;
    const radius=scale*(stage.kind==='ray'?.438:.552);
    let back=0;
    for(let i=0;i<3;i++){
       if(i===2&&!phase||fold[i]>=1)continue;
       inView.copy(model.lights[i].p).applyMatrix4(cam.matrixWorldInverse);
       const dz=Math.max((Math.abs(inView.x)+radius)/(.92*aspect*tan),
          (Math.abs(inView.y)+radius)/(.82*tan))+inView.z;
       // Smooth knee in the last 60 cm of travel. A disabled limb
       // relinquishes the constraint over the full retraction animation.
       const distance=dz<-.3?0:dz>.3?dz:(dz+.3)**2/1.2;
       back=Math.max(back,distance*(1-smooth(fold[i])))
    }
    back*=smooth((age-1.06)/.78)*(1-smooth((hidden-.16)/.327))*(1-smooth(death/.38));
    if(back<.0001)return;
    cam.getWorldDirection(setback).multiplyScalar(back);
    p.add(setback);model.root.position.copy(p);model.root.updateMatrixWorld(true);
    for(const lamp of model.lights)lamp.p.add(setback)
 }
 const tasks={
    ray:[['dive',1,2.13],['fan',-1,2.04],['bank',-1,1.89],['talon',1,1.95],['fan',1,1.81],['dive',-1,1.98]],
    eel:[['breach',-1,2.41],['net',1,1.93],['dive',1,1.96],['fan',-1,1.96],['breach',1,2.31],['talon',1,1.61]],
    crown:[['claw',1,1.96],['claw',-1,2.03],['fan',1,1.91],['pin',-1,1.86],['scoop',1,2.11],['fan',-1,1.93]]
 };
 const bare={
   ray:[['fan',1,1.54],['bank',-1,1.68],['dive',1,1.67],['net',1,1.78],['bank',1,1.84],['dive',-1,1.54]],
   eel:[['breach',1,2.04],['net',-1,1.6],['fan',1,1.55],['breach',-1,1.91],['talon',-1,1.64],['bank',-1,1.54]],
   crown:[['scoop',-1,1.93],['net',1,1.66],['fan',1,1.53],['dive',1,1.51],['talon',-1,1.64],['scoop',1,1.77]]
 };
 const moves={
    dive:'体当たり',fan:'扇状の刺針',bank:'翼の薙ぎ払い',talon:'狙い撃ち',net:'電気の網',
    breach:'水面から急襲',claw:'鋏の振り下ろし',pin:'挟み込み',scoop:'押し潰し'
 };
 const orb=group(null);
 {
   const b=new Bucket();
   b.ell(sea.enamel,V(),[.243,.225,.402],0x842828,14,10);
   b.ell(sea.glow,V(0,0,.319),[.146,.136,.196],0xff6634,14,9);
   b.ell(sea.glow,V(0,0,.445),[.094,.089,.087],0xffec79,11,8);
   for(let i=0;i<5;i++){
      const a=TAU*i/5,p=V(cos(a)*.131,sin(a)*.131,.131);
      b.tube(sea.pearl,p,V(.384*cos(a),.384*sin(a),-.486),.094,.001,0xf59836,8)
   }
   b.build(orb,false);shine(orb,V(0,0,.472),0xfe4734,1.492,.951)
 }
 for(let j=0;j<14;j++){const g=orb.clone(true);parent.add(g);g.visible=false;cells.push(g)}
 function reset(){
    for(const g of cells)g.visible=false;
    for(const g of Object.values(models))if(g)g.root.visible=false;
    wash.reset();current.reset();sparks.length=0;weak=[];
    posture=recoil=model=radar=stage=action=null;failure='';index=phase=steps=0;wonAt=-1;final=out=false;
    refrain=null;played=false;series=0;
    onset=life=chain=pending=shield=expiry=shotNumber=revive=0
 }
 function begin(n,now,easy){
    reset();acts=signalBook.scene(n);
    story=n===6;rush=n===7;assist=easy;surge=aftertide.surge;
    while(index<acts.length&&acts[index].until<=now+.00001)index++;
    lastTime=now
 }
 function fail(text){if(!failure)failure=text}
 function open(desc,api){
    posture=recoil=null;stage=desc;model=models[desc.kind];model.root.visible=true;
    weak=desc.hp.map((hp,i)=>{
       const full=Math.round(hp*(assist?.698:surge?(i===2?1.317:1.35):(i===2?1.133:1.18)));
       return {p:V(),hp:full,full,hitAt:-10,broken:-10,live:false,bossPart:true,type:['left','right','core'][i],index:i,item:false}
    });
    played=false;refrain=null;phase=chain=steps=0;pending=desc.time+2.528;shield=desc.time+1.87;
    life=weak.reduce((total,a)=>total+a.hp,0);onset=desc.time;wonAt=-1;expiry=desc.until;
    api.notify(desc.title+'　／　'+(desc.kind==='ray'?'翼の灯を撃て':desc.kind==='eel'?'頬の蓄電器を撃て':'鋏の灯を壊せ'),2.698);
    if(ac){
      trigger('bridgeB',.448,-.285,.631,0,3360,3.23,.92);
      trigger('pincer',.411,.21,.573,.16,9170,1.42,.89);
      if(desc.kind==='ray')trigger('train',.526,.02,.691,.289,4120,2.539,.87);
      if(desc.kind==='eel')trigger('splashB',.591,-.615,.717,.413,8360,2.369,.891)
    }
 }
 function choose(t0){
    const list=(phase?bare:tasks)[stage.kind];
    let [name,side,wind]=list[chain++%list.length];
    if(stage.kind==='crown'&&(name==='claw'||name==='pin')&&weak[side>0?1:0].hp<=0)side=-side;
    if(name==='pin'&&weak.some((a,k)=>k<2&&a.hp<=0))name='claw';
    const fast=phase&&weak[2].hp<.39*weak[2].full;
    if(fast)wind*=.94;
    if(assist)wind*=1.15;
    if(surge)wind*=.86;
    const salvo=name==='fan'||name==='net'||name==='talon';
    const delay=wind+(assist?1.46:surge?.631:fast?.718:phase?.92:1.031)+(salvo?.446:0);
    const part=side>0?1:0;
    action={name,side,when:t0+wind,start:t0,wind,done:false,delay,part,salvo,fast,pressure:0};
    steps++;pending=t0+delay;
    if(ac){
      const key=name==='claw'||name==='pin'?'hookClack':name==='breach'?'splashC':name==='scoop'?'wash':salvo?'stridor':'wingsB';
      trigger(key,.326,side*.56,fast?1.169:.916,.026,10130,wind*.749,.564)
    }
 }
 function volley(api,act){
    const wave=++series;
    const all=act.name==='shackle'?3:act.name==='fan'?surge?6:phase?5:4:act.name==='net'?2:1;
    const side=act.side;
    for(let j=0;j<all;j++){
       const o=cells.find(g=>!g.visible);if(!o)break;
       o.visible=true;
       const edge=all===1?.5:j/(all-1),offset=.33*(edge*2-1);
       const anchor=act.name==='shackle',type=anchor||act.name==='net'?'net':'barb',net=type==='net';
       const p=weak[phase?2:j%2].p.clone(),hp=anchor?(assist?5:surge?12:9):net||all===1?surge?4:3:1;
       sparks.push({o,origin:p.clone(),p,type,live:true,item:false,seed:shotNumber++*15.64,
         hp,full:hp,wave,anchor,order:j,roll:act.roll||false,time:t,hitAt:-2,side:all<=1?-side:edge<.5?1:-1,delay:.115*j,
         tx:all===1?.5-.283*side:.5+offset,ty:net?.459:.342+.19*abs(offset)*2,
         span:anchor?4.961-.115*j:(surge?.888:1)*(all===1?2.537:net?3.194:2.914)+(assist?.706:0)+(j%2)*.276})
    }
    api.info.barrages++;
    if(ac)trigger('whip',.419,.283*side,.817,0,10540,.877,.61)
 }
 // Each animal has a single, hand-timed change of behaviour at low
 // health. Never start one if it would run into the stage time limit.
 function releasePose(){
    recoil=posture&&posture.wind+posture.thrust>.008?{...posture,at:t}:null;
    action=null
 }
 function refrainStart(api){
    if(played||!stage||wonAt>=0||weak[2].hp<=0)return;
    played=true;
    if(expiry-t<7.51)return;
    const kind=stage.kind,ray=kind==='ray',eel=kind==='eel';
    const span=ray?2.671:eel?3.408:5.932;
    releasePose();pending=t+span+.47;shield=t+span;
    refrain={kind,start:t,span,bells:0};
    api.info.furies++;api.info.lastFury=t;
    api.notify(ray?'宙返り　／　渦を巻く刺針を撃て！':eel?'誘導放電　／　電気の網は片端を撃て！':'引きずり込み　／　赤い鉤を三つ壊せ！',2.316,'#ffbe8e');
    if(ac){
       trigger(ray?'wingsB':eel?'splashB':'rope',.417,.063,.699,0,9030,span*.781,.827);
       trigger(ray?'train':eel?'stridor':'bridge',.44,-.117,.756,.033,4310,span*.478,.644)
    }
 }
 function refrainStep(api){
    if(!refrain)return;
    const a=refrain,age=t-a.start,j=a.kind,r=j==='ray',e=j==='eel',f=sat(age/a.span);
    if(!a.bells&&age>(r?.346:e?.481:.56)){
       volley(api,{name:r?'fan':e?'net':'shackle',side:e?-1:1,roll:r});a.bells=1
    }
    if(a.bells===1&&e&&age>2.378){
       volley(api,{name:'net',side:1});a.bells++
    }
    const locked=j==='crown'&&a.bells&&sparks.some(v=>v.anchor&&v.live);
    const cut=j==='crown'&&a.bells&&!locked&&age<5.485;
    if(f>=1||cut){
       if(cut){api.info.cancels++;api.award(720,false);api.notify('拘束を解除　＋720',1.243,'#aff6ff')}
       refrain=null;shield=t+.088;pending=t+.71;return
    }
    return {kind:j,f,age,spin:r?smooth((f-.079)/.861):0,emerge:e?smooth((f-.105)/.263)*(1-smooth((f-.461)/.284)):0,
       drag:j==='crown'?smooth(f*3.388):0,
       name:r?'旋回の嵐':e?'誘導放電':'引きずり込み'}
 }
 function blast(api){
    let catches=0;
    for(const s of sparks.slice()){
       if(!s.live||t-s.time-s.delay<.028)continue;
       const before=s.hp;
       hit(s,true,api);if(s.hp<before)catches++
    }
    return catches
 }
 function advance(api){
    current.start();
    for(let j=sparks.length-1;j>=0;j--){
       const a=sparks[j],o=a.o;
       const age=t-a.time-a.delay,net=a.type==='net';
       if(!a.live){sparks.splice(j,1);continue}
       if(age<0){o.position.copy(a.origin);o.scale.setScalar(.019);continue}
       const f=sat(age/a.span),arrive=smooth(f/.27),reach=smooth((f-.58)/.42);a.spread=arrive;
       const depth=lerp(6.293+sin(a.seed+t*1.69)*.339,1.44,reach);
       const q=arena(lerp(a.tx,.5-a.side*.113,reach)+.043*sin(t*3+a.seed),
            lerp(a.ty,.524,reach)+.055*cos(t*2.4+a.seed),depth);
       if(a.roll){
          const polar=(.14+a.order*.365)*Math.PI+4.93*f;
          const radius=.309+.058*cos(age*4.082+a.seed);
          q.copy(arena(.5+radius*cos(polar)*(1-.421*reach),.412+.703*radius*sin(polar)*(1-.519*reach),depth))
       }else if(a.anchor){
          const bay=a.order-1,lean=.023*cos(t*3.119+a.order);
          q.copy(arena(.5+bay*.29+lean,.31+.243*abs(bay)+.038*sin(age*2.341+a.order),5.02-.795*f));
       }
       a.p.lerpVectors(a.origin,q,arrive);o.position.copy(a.p);
       const scale=(net?1.539:1.027)*(.123+.877*smooth(age/.311))*min(1,max(.59,aspect));
       o.scale.setScalar(scale);o.rotation.set(.139*sin(a.seed+t*8),-.22*a.side,t*4.7+a.seed);
       if(f>.063)mark(a,.361*scale,net?.059:.041);
       if(a.anchor){
          a.left=max(0,a.span-age);
          current.spark(a.p,weak[2].p,0xff6f3f,t,.78,a.seed,.21);
          if(f>.194){
             const end=at(.5+(a.order-1)*.397,a.order===1?1.174:.844,1.314);
             current.spark(a.p,end,0xffc584,t,.657*smooth((f-.194)/.163),a.seed+.5,.112)
          }
       }else if(net&&a.order===0){
          const twin=sparks.find(s=>s.wave===a.wave&&s.order===1&&s.live);
          if(twin)for(let k=0;k<2;k++)current.spark(a.p,twin.p,k?0x82a5ff:0x7fe8fe,t,.911,4.7*k,.237+.28*k)
       }
       if(f>=1){
          jets.burst(a.p,.352,true);
          if(a.anchor)api.take(-a.side,assist?1:4);
          else if(!api.dodge(a.side))api.take(-a.side,net&&!assist?2:1);
          a.live=false;o.visible=false
       }
    }
    current.finish()
 }
 function hit(a,rocket,api){
    const bite=rocket?3:1;
    if(a.type==='net'||a.type==='barb'){
       a.hp=max(0,a.hp-bite);
       if(!a.hp){
         a.live=a.o.visible=false;api.award(a.anchor?255:135,false);api.info.intercepts++;
         if(a.anchor)api.info.anchors++;
         if(a.type==='net'&&!a.anchor){
            const twin=sparks.find(s=>s!==a&&s.wave===a.wave&&s.live);
            if(twin){
               twin.live=twin.o.visible=false;api.info.intercepts++;api.award(190,false);
               jets.burst(twin.p,.447,false)
            }
         }
         jets.burst(a.p,.439,true);
         if(ac)trigger('snapB',.196,.48*a.side,1.194,.008,8200,.341,.413)
       }return
    }
    if(!a.bossPart||!a.live||wonAt>=0)return;
    // A direct shot and a missile can arrive in one simulation frame.
    // Apply only the remaining damage. Knockout triggers once.
    const total=min(a.hp,bite);
    a.hp-=total;api.award(17*total,false);api.info.weakHits+=total;
    if(action&&!action.done&&(!action.salvo||action.name==='net')&&(phase||action.part===a.index))action.pressure+=total;
    if(a.hp){
       if(a.index===2&&a.hp<=.594*a.full)refrainStart(api);
       return
    }
    a.live=false;a.broken=t;
    jets.burst(a.p,1.639,true);
    if(ac){
       trigger('shell',.414,(a.index-1)*.418,.724,0,9300,.878,.872);
       trigger('bridgeB',.39,(1-a.index)*.51,1.024,.081,4250,1.36,.943)
    }
    if(a.index===2){
       wonAt=t;releasePose();
       for(const s of sparks){s.o.visible=s.live=false}
       api.info.bosses++;api.award(stage.bonus);
       api.notify(stage.title+'　撃退　＋'+stage.bonus.toLocaleString('ja-JP'),2.162,'#fff0aa');
       if(ac){
          trigger('splashC',.667,.272,.612,.264,6010,2.596,1.134);
          trigger('bridge',.527,-.28,.618,.093,3750,2.886,.963)
       }
       handset.buzz('rail');
       return
    }
    api.award(540,false);api.info.breaks++;
    const both=weak[0].hp===0&&weak[1].hp===0;
    const canceled=action&&!action.done&&(action.part===a.index||action.name==='pin');
    if(canceled||both){pending=t+(both?1.062:.787);releasePose();if(canceled)api.info.cancels++}
    if(!assist&&!both&&sparks.length<=2)volley(api,{name:'fan',side:a.index?1:-1})
    api.notify(both?'装甲を破壊　／　中央の灯を撃て！':(a.index?'右':'左')+'の灯を破壊'+(canceled?'　攻撃を阻止！':''),1.769);
    if(both){
       phase=1;chain=0;shield=t+.577;exposedAt=shield;
       if(ac)trigger('pincer',.469,.024,.627,.019,8371,1.54,.783)
    }
 }
 function settleAction(api,drive){
   if(!action||action.done)return;
   const a=action,left=a.when-t;
   if(!a.salvo&&left<1.44&&left>0)alertCrew(-a.side,left,moves[a.name],true);
   if(a.pressure>=(assist?16:stage.kind==='ray'?33:38)&&left>.089){
      a.done=true;a.interrupted=t;api.info.cancels++;
      api.notify('攻撃を中断させた　＋260',1.041,'#93f9dc');api.award(260,false);
      jets.burst(weak[phase?2:a.part].p,1.047,true);return
   }
   if(left>0)return;
   a.done=true;
   if(a.salvo){volley(api,a);return}
   if(api.dodge(-a.side)){
     if(ac)trigger('whip',.38,a.side*.672,.791,.071,5347,.63,.653)
   }else{
     const cost=assist?1:(a.name==='pin'||a.name==='scoop'?3:2);
     api.take(a.side,cost);
     if(ac)trigger('metalB',.43,.681*a.side,.657,.059,6300,.579,.656)
   }
 }
 function move(dt,r,api){
    if(failure)return radar;
    const desc=acts[index];
    if(!stage&&desc&&t>=desc.time)open(desc,api);
    if(!stage)return null;
    if(wonAt<0&&t>=stage.until){fail('未撃退　／　時間切れ');return radar}
    if(wonAt>=0&&t-wonAt>2.63){
       model.root.visible=false;wash.reset();current.reset();
       const tooth=stage.until;
       index++;stage=model=action=radar=null;weak=[];
       if(story||rush&&index<acts.length){
          if(t<tooth-.01)revive=tooth;
          wonAt=-1;
          return null
       }
       final=out=true;return null
    }
    const age=t-onset,death=wonAt<0?0:smooth((t-wonAt)/2.4);
    const kind=stage.kind,ray=kind==='ray',eel=kind==='eel';
    const special=refrainStep(api);
    if(!special&&age>=1.96&&t>=pending&&wonAt<0)choose(t);
    if(recoil&&(t>recoil.at+.417||action))recoil=null;
    const remnant=recoil?1-smooth((t-recoil.at)/.417):0;
    const a=action,move=a?.name||recoil?.move||'',side=a?.side||recoil?.side||1,l=a?a.when-t:5;
    // The shortest enraged follow-up arrives after 0.63 s. Finish each
    // recoil before the side is swapped; otherwise the old arm teleports.
    const recovery=a?min(.923,max(.392,a.delay-a.wind-.121)):.923;
    const w=a?(1-smooth((-l-.098)/recovery))*smooth((.879-l)/.879):0;
    const thrust=recoil?recoil.thrust*remnant:a?.interrupted?w*(1-smooth((t-a.interrupted)/.29)):w;
    const wind=recoil?recoil.wind*remnant:a?smooth((t-a.start)/.561)*(1-smooth((.591-l)/.637))*(a.interrupted?1-smooth((t-a.interrupted)/.35):1):0;
    const firing=a?.salvo||recoil?.salvo;
    posture={move,side,thrust,wind,salvo:firing};
    const lift=smooth(age/2.627);
    const hidden=move==='breach'?wind:special?.emerge||0;
    const sweep=move==='bank'?thrust:0;
    const jaw=move==='scoop'||move==='pin';
    const shallow=move==='claw'||jaw;
    const fling=(!firing?thrust:0)+(special?.drag||0)*.659;
    const rise=(1-lift);
    // A broadside is led by the shoulders. The faster crossing is bookended
    // by a readable roll and a moment at full extension. Angular speed
    // decreases on the recovery beat and during the grapple, not at random.
    const lane=age*(ray?1.522:eel?1.834:1.637)*(surge?1.126:1)+
       (ray?.422:eel?1.717:2.539)+.181*sin(age*.839);
    const effort=(assist?.087:surge?1.153:1)*smooth((age-1.87)/1.16)*
       (1-.52*thrust)*(1-.74*death)*(1-.69*hidden)*(1-(special?.588*smooth(special.f/.18)*(1-smooth((special.f-.796)/.204)):0));
    const jink=effort*Math.tanh(1.637*sin(lane));
    const lead=effort*cos(lane)*(.66+.34*cos(lane*2));
    const cant=effort*sin(lane+.578+.123*sin(lane));
    // Actors are never materialised at the reticle. Distant silhouette,
    // shoulder movement and a travelling crest precede the strike.
    let z=(ray?11.657:eel?11.692:12.491)+cos(t*.813)*.949+sin(age*.648)*.7;
    z+=rise*32+wind*1.383+death*8.356;
    z-=fling*(ray?4.342:eel?3.81:3.412);
    const span=min(1.177,max(.364,aspect*(ray?.919:1.026)));
    let x=.5+(.103+.027*phase*smooth((t-exposedAt+.57)/.476))*sin(age*.921+.85)*(.63+.37*lift);
    let y=.383+.047*sin(age*1.378)+.032*cos(age*.738);
    x+=side*(.097*wind-.112*sweep-.059*fling)*(ray?1:.694);
    y+=.32*hidden+.242*fling*(ray?.561:.339)-wind*.062;
    if(eel){x+=.078*sin(age*1.302);y+=.063*cos(age*1.124)}
    x+=(ray?.104:eel?.094:.133)*jink;
    x=.5+alignment.coast(x-.5,(eel?.201:.174)+phase*(eel?.063:.09)*smooth((t-exposedAt+.57)/.476),.076);
    y+=(ray?.042:eel?.023:.018)*lead;
    const p=arena(x,y,z),scale=span*(ray?1.042:eel?1.128:1.195);
    if(ray){
       p.x+=rise*7.869;p.y+=rise*6.678;
       if(special)p.y+=sin(special.spin*Math.PI)*2.712*span;
       p.y=max(p.y,1.936+1.374*scale+1.692*abs(sweep))
    }
    else if(eel){
       const slide=max(rise,hidden);
       const steer=rise>hidden?-1:side;
       p.x=lerp(p.x,alignment.centre(r.d,-z)+steer*(6.361+span*1.231),smooth((slide-.143)*2.035));
       p.y=lerp(max(p.y,2.412+scale*1.609),-1.701,smooth((slide-.613)/.341));
       if(special)p.y+=1.837*sin(Math.PI*smooth((special.f-.524)/.421))*span
    }
    else{
       const line=alignment.centre(r.d,-z);
       const across=smooth(rise*2.426),out=smooth((rise-.523)/.429);
       // Emerge outside the parapet first, then swing across the deck.
       p.x=lerp(line+alignment.coast(p.x-line,(1.071+(assist?0:.486)+.583*smooth((t-exposedAt)/.55)*phase)*span,.782),line-5.62-4.8*span,across);
       p.y=2.186+1.693*span+.384*wind-.293*fling+.115*cos(t*2.867)-out*7.359
    }
    const o=model.root;
    p.y=max((eel?-1.86:1.013)-rise*4.176,p.y);
    if(death>0){
      p.y+=sin(min(1,death*1.974)*Math.PI)*1.362;
      p.x-=smooth(death*2.816)*(9.31+scale*3.46);
      p.y-=smooth((death-.468)/.521)*10.87
    }
    o.position.copy(p);
    o.rotation.set((ray?.161:.092)+.068*sin(age*2.571)-.127*wind+.106*fling+.701*death,
      -Math.atan2(p.x-cam.position.x,z)+.211*sin(age*1.267)+side*(.172*sweep+.052*wind),
      (ray?.247:.082)*cos(age*1.538)+side*(.458*sweep-.18*wind)+death*(ray?2.7:1.211),'YXZ');
    if(special?.spin)o.rotation.x+=special.spin*TAU;
    o.rotation.z-=(ray?.222:eel?.086:.077)*cant;
    o.rotation.y+=(ray?.101:eel?.138:.112)*lead;
    o.scale.setScalar(scale);
    const loss=weak.map(q=>q.hp<=0),flash=weak.map(q=>1-smooth((t-q.hitAt)/.156));
    const fold=weak.map(q=>q.hp<=0?smooth((t-q.broken)/.701):0);
    // The struck limb retracts on the same clock as its light extinguishes.
    const now=.96*t+(phase?.207*max(0,t-exposedAt):0.);
    model.pose(now,thrust*.743+wind*.44,loss,death,flash,fold,{name:move,side,wind,thrust,hidden,age,phase,r,special,jink,lead,cant});
    frameLunge(p,model,scale,fold,age,hidden,death);
    wash.move(model,kind,r,t,rise,hidden,thrust,death,0);
    let shown=0;
    for(let i=0;i<3;i++){
       const q=weak[i];q.p.copy(model.lights[i].p);
       q.live=wonAt<0&&q.hp>0&&(i===2?phase===1:phase===0)&&t>=shield&&hidden<(eel?.16:.543);
       if(q.live){
          q.live=mark(q,scale*(i===2?.648:ray?.538:.685),assist?.062:.05);if(q.live)shown++
       }
    }
    if(wonAt<0)settleAction(api,thrust);
    if(wonAt>=0&&death<.885&&t-lastTime>.153){
       lastTime=t;
       const spark=weak[Math.floor((t-wonAt)*6)%3];
       jets.burst(spark.p,.893+sin(t*19)*.216,true)
    }
    advance(api);
    const status=wonAt>0?'撃退':special?special.name:t<shield?'接近中':hidden>.16?'潜行中':a&&!a.done?moves[a.name]:phase?'中央を狙え':'両端を狙え';
    radar={kind,title:stage.title,parts:weak,phase,life,hp:weak.reduce((n,q)=>n+q.hp,0),
       status,attack:special?special.name:move,side,wind,thrust,remain:expiry-t,ready:!!shown,dying:wonAt>0,pressure:a?.pressure||0,
       finish:stage.until,age,unfold:hidden,centre:point(p),radius:projectedRadius(p,(ray?2.22:2.282)*scale),p};
    return radar
 }
 function deflect(x,y){
    if(!radar||radar.dying||radar.age<1.52||radar.unfold>.65)return null;
    const centre=radar.centre;
    if(Math.hypot(x-centre.x,(y-centre.y)*1.18)>radar.radius)return null;
    const real=radar.p.clone().project(cam);
    return V(2*x/viewportW-1,1-2*y/viewportH,real.z).unproject(cam)
 }
 function tip(){
    return phase?'狙うのは中央の光。赤い弾を撃ち落とし、相手が身を引いたら回避に備えて。':'金色の灯を左右とも壊すと中央の弱点が開きます。突進は矢印の方向へ回避。'
 }
 return {begin,reset,move,hit,blast,tip,deflect,fail,get down(){return final||wonAt>0},get gone(){return out},get failure(){return failure},
   get barrier(){return shield},get strikes(){return steps},skip(){const z=revive;revive=0;return z}}
}
