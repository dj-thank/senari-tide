// Water beads refract only the scene pass. The HUD and reticle stay dry.
// Exposure responds to the actual position of the steel spans and the canyon.
const lensDamp={value:new T.Vector4(0,1,0,0)},canopyLight={value:new T.Vector3()};
function fitGlass(shader){
 shader.uniforms.humidity=lensDamp;shader.uniforms.layoutLight=canopyLight;
 shader.fragmentShader=`
 uniform vec4 humidity;
 uniform vec3 layoutLight;
 float patina(vec2 p){
   vec3 c=fract(p.xyx*vec3(.1013,.1097,.1671));c+=dot(c,c.yzx+36.37);
   return fract((c.x+c.y)*c.z);
 }
 vec4 condensate(vec2 coord,float aspect,float seed,float scale,float phase){
   vec2 cell=coord*vec2(aspect,1.)*scale;
   cell+=vec2(.102*seed,seed+.029*phase+.17*pow(max(0.,phase-.51),2.));
   vec2 id=floor(cell);float num=patina(id+seed);
   vec2 offset=vec2(patina(id+2.161),patina(id+6.82))-.5;
   vec2 dv=fract(cell)-.5-.71*offset;
   float size=(.035+.127*num*num)*(1.-.42*phase);
   dv.y*=.846+.144*sin(51.*num);
   dv.x+=.036*sin(8.*dv.y+12.*num)*dv.y;
   float w=dv.y*.38;
   vec2 d=dv/(size*max(.72,1.-w));float r2=dot(d,d);
   float rim=1.-smoothstep(.24,1.39,r2);
   float cover=rim*smoothstep(.669,.948,num);
   return vec4(d*cover*.0081,cover,(1.-smoothstep(.019,.39,length(d-vec2(-.316,.435))))*cover);
 }
 `+shader.fragmentShader;
 shader.fragmentShader=shader.fragmentShader.replace('vec3 base=texture2D(pic,q).rgb;',`
   vec2 focal=q;
   vec4 misting=vec4(0.);
   if(humidity.x>.01){
      float rel=q.x*2.-1.;
      float border=smoothstep(.23,.78,length(q-.5)*1.71);
      float windward=mix(.36,1.,smoothstep(-.23,.84,humidity.y*rel));
      float coverage=border*windward*humidity.x;
      if(coverage>.01){
        float ar=pixel.y/pixel.x;
        misting=coverage*(condensate(q,ar,humidity.z,10.3,humidity.w)+.72*condensate(q,ar,humidity.z-2.37,22.,humidity.w));
        focal+=misting.xy*vec2(1./ar,1.);
      }
   }
   vec3 base=texture2D(pic,focal).rgb;
 `).replace('float depth=zval(q)','float depth=zval(focal)').replace('vec2 p=q+dir','vec2 p=focal+dir').replace('texture2D(pic,q+stepV)','texture2D(pic,focal+stepV)');
 shader.fragmentShader=shader.fragmentShader.replace('float bright=luma(val);',`
   val=mix(val,val*vec3(.905,.967,.957)+vec3(.016,.022,.023),min(1.,misting.z));
   val+=vec3(.38,.403,.374)*misting.w;
   float bright=luma(val);
 `);
 if(v4.image)shader.fragmentShader=shader.fragmentShader
 .replace('val+=glow*.045;',`
   float close=1.-smoothstep(4.,25.,depth);
   float shadeBridge=layoutLight.x;
   float dapple=layoutLight.y;
   float fogLamp=layoutLight.z;
   float cool=shadeBridge*close;
   val*=mix(vec3(1.),vec3(.564,.658,.68),cool);
   val*=mix(vec3(1.),vec3(1.09,1.061,.987),dapple*(.19+.81*close));
   val+=glow*(.052+fogLamp*.066+.049*shadeBridge);
   val+=vec3(.027,.025,.016)*smoothstep(.44,.958,q.y)*dapple*(1.-close);
   val+=vec3(.003,.005,.006)*shadeBridge;
 `)
 .replace('val=val*1.02','val=val*1.008')
 .replace('val,.898)','val,.846)')
 .replace('val*=1.-.214','val*=1.-.245')
 .replace('vec3(.925,1.007,1.086)','vec3(.953,1.007,1.069)');
}
function advanceLens(time){
 let river=-cam.position.z,spray=0,dir=1,salt=0,phase=0;
 if(v4.wet&&state==='go'){
  for(let f of falls){
    let k=river+f.z;
    if(k<-7||k>19)continue;
    let weight=smooth((k+7)/6.1)*(1.-smooth((k-1.)/17.));
    if(weight>spray){spray=weight;dir=f.x-path(-f.z)>0?1:-1;salt=abs(f.z)*.191;phase=sat((k+7)/26)}
  }
 }
 if(v4.wet&&state==='go'&&(elapsedHit>0||cox.turns.length)){
   // A passing horn shears the bow wash across the windward edge for an
   // instant. Keep the sight clear, including on narrow touch displays.
   const turn=cox.turns.at(-1);
   const dodge=turn?.success&&!turn.repel&&turn.end>elapsedHit;
   const age=time-(dodge?turn.end:elapsedHit);
   if(age>=.024&&age<1.783){
     const v=(dodge?.924:1.221)*smooth((age-.024)/.096)*(1.-smooth((age-.17)/1.61));
     if(v>spray){
       dir=dodge?-turn.side:((hitSite?.x??.58)>.5?1:-1);
       spray=v;salt=2.46+.126*(dodge?turn.index:elapsedHit);phase=sat(age/1.78)
     }
   }
 }
 const steel=min(abs(river-39),abs(river-157),abs(river-271),abs(river-361));
 const pass=1-smooth((steel-.281)/4.5);
 let canopy=.392+.396*sin(river*.163)+.149*cos(river*.237);
 lensDamp.value.set(spray,dir,salt,phase);
 canopyLight.value.set(pass,sat(canopy),smooth((river-114)/51)*(1.-smooth((river-185)/44)))
}
