// A 1:1 print master of the last commuter's ticket. No server, account,
// export service or font download is involved in the souvenir.
function inkTicket(el,entry){
 const w=1440,h=493;el.width=w;el.height=h;
 const g=el.getContext('2d'),R=localRandom(174083);
 const paper='#eedfb7',ink='#183c3c',umber='#984528',scarlet='#b13926';
 const roman='Georgia, "Yu Mincho", serif',sanse='system-ui,"Yu Gothic",Meiryo,sans-serif',mono='Consolas, monospace';
 const text=(s,x,y,size,face=roman,weight=700,fill=ink,align='left',limit=1440)=>{
    g.fillStyle=fill;g.textAlign=align;g.textBaseline='middle';g.font=weight+' '+size+'px '+face;g.fillText(s,x,y,limit)
 };
 const line=(x,y,x1,y1,weight=2,c=ink)=>{
    g.strokeStyle=c;g.lineWidth=weight;g.beginPath();g.moveTo(x,y);g.lineTo(x1,y1);g.stroke()
 };
 const circle=(x,y,r,c,pen)=>{
    g.beginPath();g.arc(x,y,r,0,TAU);
    if(pen){g.lineWidth=pen;g.strokeStyle=c;g.stroke()}
    else{g.fillStyle=c;g.fill()}
 };
 g.fillStyle=paper;g.fillRect(0,0,w,h);
 const shade=g.createLinearGradient(0,0,w,h);
 for(const [f,c] of [[0,'#bb79343c'],[.21,'#fff7df61'],[.66,'#ffc3670d'],[1,'#8b573637']])shade.addColorStop(f,c);
 g.fillStyle=shade;g.fillRect(0,0,w,h);
 // Guilloche waves, rubbed ink and the straight border of a stiff card.
 g.lineWidth=1.27;g.strokeStyle='#5b776855';
 for(let i=0;i<70;i++){
   g.beginPath();
   for(let x=2;x<=w;x+=3.7){
      const y=8.62*i-57+17.35*sin(.0324*x+sin(i*.753))+.063*i*cos(.021*x);
      g.lineTo(x,y)
   }g.stroke()
 }
 g.strokeStyle=ink;g.lineWidth=6.7;g.strokeRect(20,20,1400,453);
 g.lineWidth=1.77;g.strokeRect(31,31,1378,431);
 for(let i=0;i<2;i++)line(1106+i*8,39,1106+i*8,454,1.64);
 g.fillStyle=ink;g.fillRect(43,42,1051,68);
 text('瀬   鳴   島   鉄   道',64,76,35,sanse,850,paper);
 text('水 没 線　／　臨 時 救 難 列 車',1066,76,30,sanse,730,paper,'right');
 text('汐　待',72,220,109,roman,800);
 text('夕　凪',695,220,109,roman,800);
 text('SHIOMACHI',229,309,32,mono,700,ink,'center');
 text('YŪNAGI',857,309,32,mono,700,ink,'center');
 line(448,228,628,228,7.6);line(594,205,628,228,7.6);line(592,254,628,228,7.6);
 text('ゆき',532,173,30,roman,700,ink,'center');
 text('大人 一名',531,303,31,sanse,830,ink,'center');
 line(58,350,1075,350,2.88);line(58,356,1075,356,1.46);
 text('救難灯',74,404,33,sanse,790);
 for(let i=0;i<9;i++){
    const x=216+i*45;
    circle(x,405,15,ink,2.6);
    if(i<entry.lights)circle(x,405,10.85,umber)
 }
 text('第 十 七 号',1058,405,40,roman,870,ink,'right');
 text('乗 務 控',1265,79,35,sanse,810,ink,'center');
 line(1145,119,1384,119,2.6);
 text(entry.mode||'激戦',1262,160,29,sanse,770,umber,'center',215);
 text(Number(entry.score).toLocaleString('ja-JP'),1263,219,47,mono,810,ink,'center',221);
 text('点',1263,266,25,roman,700,ink,'center');
 line(1145,298,1384,298,2.6);
 text(entry.clean?'無被弾':entry.lights===9?'全灯復旧':'全員帰還',1263,342,36,roman,800,ink,'center',232);
 text('Nº  0017',1266,413,38,mono,700,umber,'center');
 if(entry.cut){
    g.save();g.translate(988,302);g.rotate(-.213);
    g.globalCompositeOperation='multiply';g.globalAlpha=.864;
    circle(0,0,91,scarlet,8.66);circle(0,0,80,scarlet,2.53);
    text('入 鋏',0,1,48,roman,870,scarlet,'center');
    line(-71,-33,71,-33,3,scarlet);line(-71,33,71,33,3,scarlet);
    text('汐 待 駅',0,-53,19,sanse,770,scarlet,'center');
    text('05:17',0,55,23,mono,890,scarlet,'center');
    g.restore()
 }
 for(let i=0;i<11561;i++){
   g.fillStyle=i%4?'#36280f14':'#fff6d755';g.fillRect(R()*w,R()*h,R()*3.9+.38,R()*1.87+.7)
 }
 g.globalCompositeOperation='destination-out';
 for(let i=0;i<22;i++)circle(1110,22.73*i,3.9,'black');
 if(entry.cut){
    g.fillStyle='#000';g.beginPath();g.moveTo(-1,161);g.lineTo(33,161);g.lineTo(61,194);
    g.lineTo(34,229);g.lineTo(-1,229);g.closePath();g.fill()
 }
 g.globalCompositeOperation='source-over'
}
