// カット(1ショット)の型。どれも (g, t, d) => 描画。t=カット内の秒, d=カットの長さ
const V={},clamp0=(v,a,b)=>cl(v,a,b);
const IDS=(t,i,k)=>hs(Math.floor(t)+i*k);
function curtain(g,id,t,y=90,night){const A=ARMY[id],c=night?'#8d93a8':'#efe9dc',d=shade(c,-.14),dk=night?'#1a2038':'#2b2838';
 for(const x of[40,360,920,1240]){line(g,[[x,y-46],[x,620]],15,INK);line(g,[[x,y-46],[x,620]],10,'#6b4a30')}
 P(g,q=>{q.moveTo(-20,y);for(let x=-20;x<=1300;x+=165)q.quadraticCurveTo(x+82,y+26+Math.sin(t+x)*3,x+165,y);q.lineTo(1310,640);q.lineTo(-20,640)},c,INK,4);
 for(let x=60;x<1300;x+=165)P(g,q=>{q.moveTo(x,y+12);q.lineTo(x+34,y+14);q.lineTo(x+40+Math.sin(t*1.1+x)*6,640);q.lineTo(x-12+Math.sin(t*1.1+x)*6,640)},d,null);
 g.fillStyle=dk;g.fillRect(-20,y+72,1340,22);g.fillRect(-20,y+104,1340,8);
 for(const x of[200,640,1080])mon(g,A.m,x,y+235,A.m.length>4&&!'feather cross mochi'.includes(A.m)?86:74,dk,c)}
function hall(g,t){ // 大垣城の広間
 const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,'#24161c');q.addColorStop(1,'#5a3424');g.fillStyle=q;g.fillRect(0,0,W,H);
 for(let i=0;i<4;i++){const x=70+i*300;P(g,c=>c.rect(x,90,250,360),'#c78d4e',INK,6);P(g,c=>c.rect(x,90,250,360),'rgba(70,24,30,.38)',null);for(let a=1;a<4;a++)line(g,[[x+a*62,90],[x+a*62,450]],3,'#4a281e');for(let a=1;a<6;a++)line(g,[[x,90+a*60],[x+250,90+a*60]],3,'#4a281e')}
 g.fillStyle='#2a171a';g.fillRect(0,50,W,42);g.fillRect(0,450,W,26);P(g,poly([[0,476],[W,476],[W,H],[0,H]]),'#8a6a3e',null);for(let i=-6;i<8;i++)line(g,[[640+i*120,476],[640+i*330,H]],4,'#4c3420');
 for(const x of[52,1228]){const z=g.createRadialGradient(x,360,0,x,360,270+Math.sin(t*9)*8);z.addColorStop(0,'rgba(255,196,96,.6)');z.addColorStop(1,'rgba(255,170,70,0)');g.fillStyle=z;g.fillRect(x-300,60,600,600);line(g,[[x,395],[x,610]],9,INK);P(g,c=>c.ellipse(x,392,24,8,0,0,TAU),'#2a2024',INK,3);P(g,c=>{const s=Math.sin(t*11+x)*4;c.moveTo(x-9,390);c.quadraticCurveTo(x-14,368,x+s,342);c.quadraticCurveTo(x+14,370,x+9,390)},'#ffd872',null)}}
function back(g,b,t,d,o={}){const [k,id]=(b||'field').split(':');
 if(k==='hall')return hall(g,t);
 if(k==='tent'||k==='ntent'||k==='ftent'){bg(g,k==='ntent'?'night':k==='ftent'?'fog':'day',{hz:420,pan:200});curtain(g,id,t,110,k==='ntent');g.fillStyle=k==='ntent'?'#1b2230':'#7a7048';g.fillRect(0,638,W,90);return}
 const m=k==='hill'?'noon':MOOD[k]?k:'day';g.save();g.translate(640,300);g.scale(1.25,1.25);g.translate(-640,-280);bg(g,m,{pan:(o.pan??300)+t*6,hz:400,sd:id?id.length:1});g.restore();
 if(id){for(let i=0;i<7;i++)nobori(g,60+i*190+hs(i)*50,560+hs(i+3)*60,330+hs(i+8)*80,id,t,i)}
 if(m==='fog')fog(g,t,.55,400);if(m==='rain')rain(g,t,.35);if(m==='war')smoke(g,t,640,620,1400,16,{c:1,a:.5,s:1.6})}
const mouth=(t,o)=>{const L=(o.l||'').length*.105+.3;return o.l&&t>.25&&t<Math.min(L,(o.d||9)-.6)?Math.abs(Math.sin(t*13.5)*.65+Math.sin(t*8.3)*.5):0};
function intro(g,t,nm,ti,right){const p=out(t/.5),x=right?1120:150;g.save();if(right)g.translate(0,CSSW<720?0:clamp0(62*1280/CSSW,62,118));g.globalAlpha=p;const z=nm.length>4?72:82,h=nm.length*z*1.04;
 P(g,poly([[x-62,70],[x+58,58],[x+66,96+h*p],[x-54,112+h*p]]),'rgba(150,24,30,.94)',null);bigText(g,nm,x,70+z*.72,z,{v:1,c:'#fff8ec'});
 const q=fs(25,11);g.font=`600 ${q}px ${MIN}`;const ls=ti.split('|');ls.forEach((s,i)=>{const xx=x+(right?-1:1)*(100+i*q*1.5);[...s].forEach((c,j)=>{const ro=/[ー（）()〜]/.test(c);g.save();g.translate(xx,86+j*q*1.1);if(ro)g.rotate(Math.PI/2);g.textAlign='center';g.textBaseline='middle';g.lineWidth=7;g.strokeStyle=INK;g.strokeText(c,0,0);g.fillStyle='#fff8ec';g.fillText(c,0,0);g.restore()})});g.restore()}
// 会話カット
V.talk=(id,o={})=>(g,t,d,sh)=>{const sk=o.shake?shake(t,o.shake):[0,0],z=1+ease(t/d)*.07;g.save();g.translate(640+sk[0],360+sk[1]);g.scale(z,z);g.translate(-640,-360);back(g,o.b,t,d);
 if(o.sp)hlines(g,t,.35,o.dir||1);const two=o.w;if(two)bust(g,CH[two],{x:o.dir<0?250:950,y:330,s:1.32,dir:o.dir<0?1:-1,t:t+2,ex:o.wex||'calm',helm:o.helm});
 bust(g,CH[id],{x:two?(o.dir<0?745:400):o.in?(o.dir<0?520:740):640,y:320,s:o.s||1.68,dir:o.dir||1,t,ex:o.ex,helm:o.helm,m:mouth(t,{...sh,d}),sweat:o.sweat});g.restore();
 if(o.fog)fog(g,t,o.fog,460);if(o.rain)rain(g,t,o.rain);if(o.emb)embers(g,t);if(o.in)intro(g,t,CH[id].n,o.in,o.dir<0)};
function embers(g,t){for(let i=0;i<34;i++){const v=(t*(.14+hs(i)*.2)+hs(i+4))%1;g.globalAlpha=Math.sin(v*3.14);g.fillStyle=i%2?'#ffb454':'#ff7a3c';const x=hs(i*3)*W+Math.sin(t*2+i)*30+v*90;g.fillRect(x,H-v*H,3+hs(i)*4,3+hs(i)*3)}g.globalAlpha=1}
// 軍議
V.council=(ids,o={})=>(g,t,d,sh)=>{back(g,o.b||'hall',t,d);const n=ids.length,z=1+ease(t/d)*.05;g.save();g.translate(640,400);g.scale(z,z);g.translate(-640,-400);
 ids.forEach((e,i)=>{const [id,ex]=e.split('/');const mid=(n-1)/2,x=640+(i-mid)*(n>4?222:n>3?262:310),a=Math.abs(i-mid);bust(g,CH[id],{x,y:300-a*6+(a<1?-16:0),s:.86,dir:i<=mid-.1?1:i===mid?1:-1,t:t+i,ex,helm:o.helm,m:o.sp===id?mouth(t,{...sh,d}):0})});
 P(g,poly([[150,520],[1130,520],[1290,740],[-10,740]]),'#6a3d28',INK,5);P(g,poly([[300,536],[980,536],[1070,700],[210,700]]),'#e4d6b4',INK,3);
 line(g,[[330,600],[520,620],[700,590],[960,640]],4,'#9a8a62');line(g,[[520,620],[470,690]],4,'#9a8a62');for(const [x,y] of[[380,568],[840,566],[640,670]])P(g,q=>{q.moveTo(x-50,y+20);q.quadraticCurveTo(x,y-30,x+56,y+20)},'#a8b08a','#6a7050',2);
 for(let i=0;i<8;i++){const w=i<4;P(g,poly([[420+i*58+(w?0:60),614+hs(i)*34],[442+i*58+(w?0:60),614+hs(i)*34],[448+i*58+(w?0:60),640+hs(i)*34],[414+i*58+(w?0:60),640+hs(i)*34]]),w?'#3f74a8':'#c8342c',INK,2.5)}g.restore();if(o.rain)rain(g,t,o.rain)};
// 目元のカットイン
V.eyes=(list,o={})=>(g,t,d)=>{g.fillStyle=o.c||'#1c141c';g.fillRect(0,0,W,H);hlines(g,t,.22,1,o.hl||'255,235,200');const n=list.length,h=560/n;list.forEach((e,i)=>{const [id,ex]=e.split('/'),s=i%2?-1:1,p=out((t-i*.28)/.4),x=(1-p)*s*1400;g.save();g.translate(x,80+i*h);const sh=q=>{q.moveTo(-40,26);q.lineTo(1320,-10);q.lineTo(1320,h-28);q.lineTo(-40,h+6)};g.beginPath();sh(g);g.clip();g.fillStyle=shade(CH[id].ar,CH[id].ar[1]>'9'?-.3:.15);g.fillRect(-60,-60,1500,h+90);hlines(g,t+i,.3,-s);bust(g,CH[id],{x:640+s*(t*16-50),y:h*.46,s:n>2?2.3:3.1,dir:s,t:t+1,ex:ex||'angry'});g.restore();g.save();g.translate(x,80+i*h);P(g,sh,null,'#fff8ec',7);bigText(g,CH[id].n,s>0?1090:190,h*.62,Math.min(h*.26,74),{ol:INK});g.restore()})};
// 題字
V.slam=(txt,o={})=>(g,t,d)=>{if(o.b)back(g,o.b,t,d);else{g.fillStyle=o.bgc||'#8f161c';g.fillRect(0,0,W,H);speed(g,t,.1)}if(o.fog)fog(g,t,o.fog);if(o.b){g.fillStyle='rgba(20,10,20,.45)';g.fillRect(0,0,W,H)}
 const z=o.z||(txt.length>7?108:txt.length>4?150:200),p=cl(t/.28),s=lerp(2.2,1,out(p))+t*.008;g.save();g.translate(640,o.sub?310:350);g.scale(s,s);g.globalAlpha=p;bigText(g,txt,0,0,z,{ol:INK});g.restore();if(o.sub){g.globalAlpha=cl((t-.5)*2);const q=fs(34,13);g.font=`600 ${q}px ${MIN}`;g.textAlign='center';o.sub.split('|').forEach((l,i)=>{g.lineWidth=8;g.strokeStyle=INK;g.lineJoin='round';g.strokeText(l,640,460+i*q*1.5);g.fillStyle='#fff3dc';g.fillText(l,640,460+i*q*1.5)});g.globalAlpha=1}};
// 表題
V.title=()=>(g,t,d)=>{bg(g,'war',{pan:150+t*12,hz:330,sd:2});for(let i=0;i<15;i++){const r=i%3;nobori(g,-30+i*92,470+r*26,(210+hs(i)*70),i<8?['ishida','ukita','otani','shimazu'][i%4]:['toku','fuku','ii','kuro'][i%4],t,i)}smoke(g,t,640,560,1400,14,{c:1,a:.55,s:1.6});
 [['ukita',1,60,392,.95],['otani',1,420,420,.9],['naomasa',-1,860,420,.9],['tadakatsu',-1,1225,392,.95]].forEach(([c,k,x,y,s])=>bust(g,CH[c],{x:x-k*(1-out(t/1.2))*260,y,s,dir:k,t,ex:'angry'}));
 bust(g,CH.mitsunari,{x:225-(1-out(t/.9))*500,y:405,s:1.42,dir:1,t,ex:'angry'});bust(g,CH.ieyasu,{x:1050+(1-out(t/.9))*500,y:405,s:1.42,dir:-1,t,ex:'angry'});
 const q=g.createLinearGradient(0,380,0,H);q.addColorStop(0,'rgba(39,8,16,0)');q.addColorStop(1,'rgba(39,8,16,.85)');g.fillStyle=q;g.fillRect(0,0,W,H);embers(g,t);
 const p=cl((t-.3)/.3),s=lerp(2,1,out(p));if(p>0){g.save();g.translate(640,168);g.scale(s,s);g.globalAlpha=p;bigText(g,'関ヶ原',0,0,230,{ol:INK});g.restore();g.globalAlpha=1}};
// 会戦の全景
V.field=(L,R,o={})=>(g,t,d)=>{const act=o.act||'melee',sk=o.calm?[0,0]:shake(t,5),m=o.b||'day';g.save();g.translate(sk[0],sk[1]);const z=1.02+ease(t/d)*(o.zoom??.1);g.translate(640,430);g.scale(z,z);g.translate(-640,-430);bg(g,m,{pan:(o.pan||200)+t*14,hz:330,sd:o.sd||2});
 const p=t/d,gap=act==='face'?430:act==='charge'?lerp(700,30,ease(t/(d*.55))):act==='volley'?330:26,push=(o.push||0)*p*240;const hit=act==='melee'||(act==='charge'&&t>d*.5);
 for(let r=0;r<6;r++){const u=r/5,y=356+Math.pow(u,1.5)*330,s=.42+u*1.05,sp=38+u*66;
  if(hit&&r%2)smoke(g,t,640+push,y,300,5,{c:m==='war'?1:0,a:.55,s:.5+u*.9,up:70});
  for(const sd of[-1,1]){const arr=sd<0?L:R,c=640+push+sd*gap*(.5+u*.75);for(let i=0;i<(700/sp)+7;i++){const k=i+r*31+(sd>0?400:0),a=arr[Math.floor(hs(k*1.3)*arr.length)],x=c+sd*(i*sp+hs(k)*sp*.5),yy=y+hs(k+5)*20;if(x<-90||x>1370)continue;
   if(i%5===3&&r<5)nobori(g,x,yy+4,(150+hs(k)*40)*s*1.25,a,t,k);
   if(act==='volley'&&r>=2&&i<2){const sl=(t*.42+hs(r)*.16+(sd>0?.5:0))%1;spr(g,x,yy,s,-sd,{a,pose:'aim',leg:'kneel',w:'gun',ph:0});if(sl<.07)flash(g,x-sd*56*s,yy-62*s,30*s,t);if(sl<.6)puff(g,x-sd*(60+sl*90)*s,yy-64*s-sl*40,(16+sl*60)*s,.8-sl*1.3);continue}
   const front=i<(r>3?2:3),run=act==='charge'&&t<d*.55&&!o.calm;const cyc=(t*.19+hs(k+9))%1;
   if(hit&&front&&cyc>.82){g.globalAlpha=cl((1-cyc)*9);spr(g,x,yy,s,-sd,{a,pose:'fall',leg:'stand',w:'spear',ph:cl((cyc-.82)*9,0,.99)});g.globalAlpha=1;continue}
   if(hit&&i===4&&hs(k+2)>.55&&r>0){spr(g,x,yy,s,-sd,{horse:1,a,ph:t*1.6+hs(k),pose:'up',w:'sword',coat:['#5a3626','#2c2426','#8a8078'][k%3]});continue}
   const sm=hs(k+3)>.78,w=hit&&front&&hs(k+6)>.5?'sword':'spear';spr(g,x,yy,s,-sd,{a,hat:sm?'kabuto':'',w,pose:hit&&front?(w==='sword'?'slash':'thrust'):run?'run':act==='face'||act==='volley'?'stand':i%3?'up':'run',leg:run?'run':hit&&front?'lunge':hit?'walk':'stand',ph:t*(run?1.9:1.15)+hs(k)})}}
  if(hit&&hs(Math.floor(t*7)+r)>.6)spark(g,640+push+(hs(Math.floor(t*7)*3+r)-.5)*130,y-60*s,26*s,t)}
 if(o.smoke)smoke(g,t,640,600,1300,Math.round(18*o.smoke),{c:m==='war'?1:0,a:.5,s:1.5});g.restore();
 if(o.fog)fog(g,t,o.fog,330);if(o.rain)rain(g,t,o.rain);if(m==='war')embers(g,t)};
function spark(g,x,y,r,t){P(g,c=>{for(let i=0;i<16;i++){const a=i*TAU/16,q=i%2?r*.18:r*(.7+hs(i+Math.floor(t*20))*1.1);c[i?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q)}},'#fffbe2',null)}
// 鉄砲隊の一斉射 o.at=発射時刻
V.guns=(a,o={})=>(g,t,d)=>{const at=o.at||[1.4,3.6],dir=o.dir||1,sk=at.some(q=>t>q&&t<q+.3)?shake(t,16):[0,0];g.save();g.translate(sk[0],sk[1]);far(g,o.b||'day',{pan:150,hz:330});
 if(dir<0){g.translate(W,0);g.scale(-1,1)}const last=Math.max(-9,...at.filter(q=>q<=t)),v=t-last;
 for(let i=0;i<4;i++)nobori(g,30+i*130,450-i*16,300,a,t,i);
 for(let r=0;r<5;r++){const s=1.15+r*.42,x=430+r*26-r*r*26,y=430+r*74,dd=v-r*.05,rc=dd>0&&dd<.25?(1-dd*4)*12:0;
  if(dd>=0&&dd<1.9){for(let j=0;j<6;j++){const q=cl(dd/1.9);puff(g,x+(62+q*230*(.4+hs(j+r)))*s,y-62*s+(hs(j*3+r)-.6)*q*150,(22+q*80)*s*.8,.85*(1-q))}}
  spr(g,x-rc,y,s*1.15,1,{a,pose:'aim',leg:'kneel',w:'gun',ph:0,hat:r===4&&o.lead?'kabuto':''});if(dd>=0&&dd<.13)flash(g,x+58*s*1.15,y-63*s*1.15,70*s,t)}
 g.restore();white(g,v>=0&&v<.18?(.18-v)*1.8:0);if(o.fog)fog(g,t,o.fog,360);if(o.rain)rain(g,t,o.rain)};
// 騎馬の突進(横移動)
V.ride=(a,o={})=>(g,t,d)=>{const dir=o.dir||1,sk=shake(t,7),n=o.n||7;g.save();g.translate(sk[0],sk[1]);if(dir<0){g.translate(W,0);g.scale(-1,1)}bg(g,o.b||'day',{pan:t*760,hz:330,sd:o.sd||3});
 smoke(g,t,300,660,900,14,{dx:-420,v:.5,a:.55,s:1.3,c:o.b==='war'?1:0,up:60});
 for(let i=0;i<n;i++){const u=i/(n-1||1),s=.8+u*1.3,y=440+u*250,x=640+Math.sin(i*2.4)*390+Math.sin(t*1.3+i)*26+(o.lead&&i===n-1?40-t*6:0);const A=o.mix?o.mix[i%o.mix.length]:a;const fl=o.fall&&o.fall[i]!=null?cl((t-o.fall[i])*1.5):0;
  spr(g,x-fl*240,y,s,1,{horse:1,a:A,ph:t*2.1+i*.17,w:i%2?'spear':'sword',pose:'up',coat:['#5a3626','#2c2426','#8a8078','#6b4128'][i%4]})}
 hlines(g,t,.34,1);g.restore();if(o.fog)fog(g,t,o.fog,360);if(o.rain)rain(g,t,o.rain)};
// 徒歩の突撃・行軍
V.march=(a,o={})=>(g,t,d)=>{const dir=o.dir||1,run=o.run;g.save();if(run){const s=shake(t,6);g.translate(s[0],s[1])}if(dir<0){g.translate(W,0);g.scale(-1,1)}bg(g,o.b||'night',{pan:t*(run?420:46)+(o.pan||0),hz:330,sd:o.sd||4});if(o.fire)fires(g,t);
 for(let r=0;r<4;r++){const u=r/3,s=.66+u*.95,y=452+u*210,n=Math.ceil(11-u*4),sp=1560/n;if(run)smoke(g,t,640,y,1200,6,{dx:-260,v:.4,a:.4,up:40});for(let i=0;i<n;i++){const k=i+r*17,x=((i*sp+hs(k)*40+(run?Math.sin(t+k)*30:t*9))%1560)-120,A=Array.isArray(a)?a[k%a.length]:a;if(i%3===1)nobori(g,x-14,y,180*s,A,t,k);if(o.h&&k%7===2)spr(g,x,y,s,1,{horse:1,a:A,ph:run?t*2:t*.6,w:o.w||'spear',pose:'stand',still:!run});else spr(g,x,y,s,1,{a:A,leg:run?'run':'walk',pose:run?(k%3?'run':'up'):'stand',hat:k%5===0?'kabuto':'',w:k%4===3?'gun':'spear',ph:t*(run?2:.9)+hs(k)})}}
 if(run)hlines(g,t,.3,1);g.restore();if(o.b==='night'||!o.b){g.fillStyle='rgba(10,16,44,.38)';g.fillRect(0,0,W,H);if(o.fire)fires(g,t)}if(o.fog)fog(g,t,o.fog,360);if(o.rain)rain(g,t,o.rain)};
function fires(g,t){for(let i=0;i<9;i++){const x=720+i*56+hs(i)*20,y=226+hs(i+3)*38,z=g.createRadialGradient(x,y,0,x,y,34);z.addColorStop(0,`rgba(255,190,90,${.75+Math.sin(t*9+i)*.2})`);z.addColorStop(1,'rgba(255,130,40,0)');g.fillStyle=z;g.fillRect(x-40,y-40,80,80)}}
// 山を駆け下りる / 山上の陣
V.slope=(a,o={})=>(g,t,d)=>{const run=o.run,s0=run?shake(t,7):[0,0];g.save();g.translate(s0[0],s0[1]);bg(g,o.b||'noon',{pan:700,hz:430,sd:6});const col=MOOD[o.b||'noon'],Y=x=>250+(x<330?0:(x-330)*.44)+Math.sin(x*.012)*9;
 P(g,q=>{q.moveTo(-10,250);for(let x=0;x<=1290;x+=20)q.lineTo(x,Y(x));q.lineTo(1300,760);q.lineTo(-10,760)},shade(col.r[2],.08),INK,4);
 for(let r=0;r<5;r++){P(g,q=>{q.moveTo(-10,300+r*88);for(let x=0;x<=1290;x+=30)q.lineTo(x,Y(x)+46+r*88+Math.sin(x*.02+r)*8);q.lineTo(1300,900);q.lineTo(-10,900)},shade(col.r[2],r%2?.14:-.06),null);
  for(let i=0;i<13;i++){const k=i+r*19,x=run?((i*112+t*(190+r*26)+hs(k)*60)%1460)-90:i*104+hs(k)*40-20,y=Y(x)+6+r*88,s=.5+r*.19;if(run&&i%2)puff(g,x-40,y-8,34*s,.5);if(i%4===1)nobori(g,x-12,y+4,200*s,a,t,k);if(run&&k%8===5)spr(g,x,y,s,1,{horse:1,a,ph:t*2+hs(k),pose:'up',w:'sword'});else spr(g,x,y,s,1,{a,pose:run?(k%3?'run':'up'):'stand',leg:run?'run':'stand',ph:t*2+hs(k),hat:k%6===0?'kabuto':'',w:'spear'})}}
 if(run)hlines(g,t,.22,1);g.restore();if(o.fog)fog(g,t,o.fog,430);if(o.rain)rain(g,t,o.rain)};
// 一騎打ち風の激突
V.clash=(a,b,o={})=>(g,t,d)=>{const q=1.0,hit=t-q,slow=hit>0?q+hit*.25:t,sk=hit>0&&hit<.5?shake(t,24):[0,0];g.save();g.translate(sk[0],sk[1]);far(g,o.b||'war',{pan:400+slow*60});smoke(g,t,640,640,1200,12,{c:1,a:.5,s:1.4});
 const x=lerp(620,118,ease(cl(slow/q))),ho=o.horse;spr(g,640-x,ho?660:650,ho?2.3:3.1,1,ho?{horse:1,a,ph:slow*1.9,w:'spear',pose:'up'}:{a,leg:hit>0?'lunge':'run',pose:hit>0?'slash':'run',w:'sword',hat:'kabuto',ph:hit>0?cl(.3+hit*.3,0,.6):t*2});
 spr(g,640+x,ho?660:650,ho?2.3:3.1,-1,ho?{horse:1,a:b,ph:slow*1.9+.3,w:'sword',pose:'up',coat:'#2c2426'}:{a:b,leg:hit>0?'lunge':'run',pose:hit>0?'thrust':'run',w:'spear',hat:'kabuto',ph:hit>0?.25:t*2+.4});
 if(hit>0){speed(g,t,.55,640,400);spark(g,640,390,120+Math.sin(t*30)*20,t);for(let i=0;i<16;i++){const an=hs(i)*TAU,r=hit*(160+hs(i+3)*420);g.fillStyle='#ffd05a';g.globalAlpha=cl(1-hit*.6);g.fillRect(640+Math.cos(an)*r,390+Math.sin(an)*r+hit*hit*60,7,7)}g.globalAlpha=1}g.restore();white(g,hit>0?.5-hit*2.4:0);embers(g,t)};
// 大筒
V.cannon=(a,o={})=>(g,t,d)=>{const at=[1.3,4.2],v=t-Math.max(-9,...at.filter(q=>q<=t)),k=v>=0&&v<.4?(1-v/.4)*34:0,sk=v>=0&&v<.4?shake(t,26):[0,0];g.save();g.translate(sk[0],sk[1]);far(g,o.b||'day',{pan:900});for(let i=0;i<5;i++)nobori(g,40+i*100,500,380,a,t,i);spr(g,250,640,2,1,{a,pose:'stand',leg:'stand',w:'spear',ph:0});spr(g,360,664,2.1,1,{a,pose:'up',leg:'lunge',w:'saihai',hat:'kabuto',ph:t});
 g.save();g.translate(620-k,540);P(g,poly([[-130,60],[150,60],[180,110],[-170,110]]),'#6a4428',INK,5);for(const x of[-90,0,90])P(g,q=>q.ellipse(x,66,34,20,0,0,TAU),'#c8a868',INK,4);g.rotate(-.13);P(g,q=>{q.moveTo(-150,-34);q.lineTo(230,-22);q.lineTo(230,26);q.lineTo(-150,38);q.quadraticCurveTo(-178,0,-150,-34)},'#4c525c',INK,5);P(g,poly([[-150,-30],[230,-20],[230,-8],[-152,-14]]),'#7c8694',null);for(const x of[-110,0,110,214])P(g,q=>q.rect(x,-37,18,74),'#5f6672',INK,4);g.restore();
 if(v>=0&&v<2.6){const q=v/2.6;if(v<.18)flash(g,900,508,230,t);for(let i=0;i<14;i++)puff(g,880+q*(140+hs(i)*360),500+(hs(i*3)-.6)*q*360,50+q*150,.9*(1-q))}g.restore();white(g,v>=0&&v<.22?(.22-v)*2:0)};
// 狼煙
V.signal=(id,o={})=>(g,t,d)=>{const m=o.b||'day';bg(g,m,{pan:900,hz:470,sd:7});P(g,q=>{q.moveTo(180,760);q.bezierCurveTo(380,520,470,392,640,382);q.bezierCurveTo(810,392,930,540,1120,760)},shade(MOOD[m].r[2],-.12),INK,5);P(g,q=>{q.moveTo(180,760);q.bezierCurveTo(380,520,470,392,620,382);q.bezierCurveTo(560,520,520,620,500,760)},shade(MOOD[m].r[2],-.35),null);for(let i=0;i<5;i++)nobori(g,500+i*58,410+Math.abs(i-2)*16,150,id,t,i);
 for(let i=0;i<26;i++){const v=(t*.13+i/26)%1;if(v*5>t*1.6)continue;puff(g,690+v*v*260+Math.sin(v*9+t)*18+(hs(i)-.5)*(26+v*120),372-v*430+(hs(i+40)-.5)*40,(20+v*85)*(.7+hs(i+9)*.7),.9*(1-v*.8),o.c??2)}spr(g,650,402,.9,1,{a:id,pose:'up',leg:'stand',w:'saihai',hat:'kabuto',ph:t});if(o.fog)fog(g,t,o.fog,520)};
// 大垣城・夜
V.castle=(o={})=>(g,t,d)=>{const m=o.b||'night';g.save();const z=1.12-ease(t/d)*.1;g.translate(640,400);g.scale(z,z);g.translate(-640,-400);bg(g,m,{pan:100,hz:520,sd:5});const nt=m==='night',wl=nt?'#9aa4bc':'#f4f0e6',rf=nt?'#1c2540':'#3c4a5c';
 P(g,poly([[380,600],[430,470],[850,470],[900,600]]),nt?'#3a445c':'#8a8a84',INK,5);for(let i=0;i<40;i++)P(g,q=>q.ellipse(405+hs(i)*470,486+hs(i+9)*104,17,10,0,0,TAU),null,'rgba(20,20,40,.4)',2);
 [[400,470,88],[330,382,78],[256,304,68],[186,236,64]].forEach(([w,y,h],i)=>{P(g,q=>q.rect(640-w/2,y-h,w,h),wl,INK,4);P(g,q=>q.rect(640-w/2,y-h,w*.3,h),shade(wl,-.25),null);for(let k=0;k<5-i;k++){const x=640-w/2+w*(k+.75)/(5.5-i);P(g,q=>q.rect(x-8,y-h*.66,18,30),nt?'#ffc968':'#2c2a34',INK,3)}P(g,q=>{q.moveTo(640-w/2-40,y-h+14);q.quadraticCurveTo(640-w/2+6,y-h-4,640-w/2+28,y-h-28);q.lineTo(640+w/2-28,y-h-28);q.quadraticCurveTo(640+w/2-6,y-h-4,640+w/2+40,y-h+14)},rf,INK,4)});
 P(g,poly([[550,150],[640,92],[730,150]]),rf,INK,4);for(let i=0;i<9;i++)nobori(g,120+i*130+(i>3?40:0),650,210,i%3?'ishida':'ukita',t,i);g.restore();if(o.rain)rain(g,t,o.rain)};
// 家康の金扇馬印
V.fan=(o={})=>(g,t,d)=>{far(g,o.b||'day',{pan:500,hz:380});for(let i=0;i<9;i++)nobori(g,30+i*145,640,400,'toku',t,i);const p=out(t/1.1),y=lerp(520,300,p);line(g,[[640,720],[640,y]],15,INK);line(g,[[640,720],[640,y]],9,'#8a2f2a');g.save();g.translate(640,y+20);g.rotate(Math.sin(t*1.4)*.03);for(let i=0;i<10;i++){const a=-Math.PI+.28+i*.258;P(g,q=>{q.moveTo(0,0);q.arc(0,0,240*p+4,a,a+.262);q.closePath()},i%2?'#f2c84e':'#d9a52e',INK,3)}P(g,q=>q.arc(0,-130*p,58*p,0,TAU),'#c8281e',INK,3);P(g,q=>q.arc(0,0,20,0,TAU),'#8a5a1c',INK,3);g.restore();for(let i=0;i<12;i++)spr(g,40+i*112,700,1.25,1,{a:'toku',pose:'up',leg:'stand',w:'spear',hat:i%3?'':'kabuto',ph:t+hs(i)});if(o.fog)fog(g,t,o.fog)};
// 杭瀬川の伏兵
V.river=(o={})=>(g,t,d)=>{const s=shake(t,4);g.save();g.translate(...s);bg(g,'day',{pan:600,hz:330,sd:8});P(g,q=>{q.moveTo(-10,470);q.bezierCurveTo(300,430,900,520,1300,450);q.lineTo(1300,590);q.bezierCurveTo(900,650,300,570,-10,620)},'#3f86a8',INK,4);for(let i=0;i<24;i++){const x=(hs(i)*1400+t*50)%1400-60,y=490+hs(i+4)*90;line(g,[[x,y],[x+50,y-4]],4,'#a8dce4')}
 const ph=t/d;for(let i=0;i<9;i++){const x=900-ph*500+i*62;spr(g,x,505+i%3*16,1.05,-1,{a:'hoso',leg:'run',pose:i%2?'run':'up',ph:t*2+hs(i),hat:i%4?'':'kabuto',w:'spear'})}for(let i=0;i<7;i++)spr(g,520-ph*300+i*46-160,640+i%2*16,1.3,-1,{a:'shima',leg:'run',pose:'run',ph:t*2+hs(i+20),w:'spear',hat:i===0?'kabuto':''});
 if(t>d*.45)for(let i=0;i<7;i++){const x=70+i*26,y=560+i*24,v=(t*.6+hs(i)*.2)%1;spr(g,x,y,1.3,1,{a:'ukita',pose:'aim',leg:'kneel',w:'gun',ph:0});if(v<.1)flash(g,x+75,y-82,44,t);puff(g,x+80+v*120,y-82-v*30,20+v*60,.8-v)}for(let i=0;i<26;i++){const x=i*24-30,h=90+hs(i)*60;P(g,q=>{q.moveTo(x-22,730);q.quadraticCurveTo(x-10,730-h,x+Math.sin(t*2+i)*8,720-h*1.15);q.quadraticCurveTo(x+16,730-h*.5,x+24,730)},i%2?'#4f6a3a':'#67803f',INK,2.5)}g.restore()};
// 吉継の最期
V.grave=(o={})=>(g,t,d)=>{bg(g,'war',{pan:300,hz:480,sd:9});P(g,q=>q.arc(880,360,110,0,TAU),'#ffe6b0',null);P(g,q=>{q.moveTo(-10,590);q.quadraticCurveTo(500,500,1300,600);q.lineTo(1300,730);q.lineTo(-10,730)},'#2c1a26',null);P(g,q=>{q.moveTo(240,560);q.bezierCurveTo(260,420,210,300,300,120);q.lineTo(330,120);q.bezierCurveTo(280,300,320,420,340,560)},'#2c1a26',null);for(let i=0;i<30;i++)P(g,q=>q.ellipse(300+(hs(i)-.5)*560,110+(hs(i+8)-.5)*220,50,24,hs(i)*3,0,TAU),i%3?'#6a1f2a':'#8f2c2c',null);
 if(!o.empty){spr(g,640,560,1.7,1,{a:'otani',pose:'stand',leg:'kneel',w:'',flag:0,hat:'hood',sil:'#2c1a26'});spr(g,810,566,1.5,-1,{a:'otani',pose:'stand',leg:'kneel',w:'',flag:0,hat:'none',sil:'#2c1a26'})}
 for(let i=0;i<16;i++){const v=(t*.05+hs(i))%1,x=300+v*800+Math.sin(t*.8+i)*60,y=610-v*520-hs(i+3)*80;g.globalAlpha=cl(Math.sin(v*3.14)*1.6);butterfly(g,x,y,.34+hs(i)*.3,Math.sin(t+i)*.5,t*7+i,i%3?'#1c141c':'#f6f0e6');g.globalAlpha=1}for(let i=0;i<20;i++){const v=(t*.11+hs(i+40))%1;g.save();g.translate(hs(i*5)*W+v*120,v*H);g.rotate(t+i);P(g,q=>q.ellipse(0,0,10,5,0,0,TAU),'#b83a2c',null);g.restore()}};
// 戦場跡
V.after=(o={})=>(g,t,d)=>{bg(g,'rain',{pan:200+t*10,hz:330,sd:2});for(let i=0;i<9;i++){const x=80+hs(i*4)*1120,y=420+i*32,s=.6+i*.12;g.save();g.translate(x,y);g.rotate((hs(i+2)-.5)*1.7);nobori(g,0,0,190*s,['ishida','ukita','otani','konishi','shimazu'][i%5],t*.3,i);g.restore();line(g,[[x+50,y+20],[x+80+hs(i)*50,y-70*s]],4,INK)}for(let i=0;i<6;i++){const x=(t*60+i*210)%1500-100,y=120+hs(i)*130,f=Math.sin(t*7+i)*14;P(g,q=>{q.moveTo(x-28,y-f);q.quadraticCurveTo(x-10,y-8,x,y);q.quadraticCurveTo(x+10,y-8,x+28,y-f);q.quadraticCurveTo(x+8,y+4,x,y+8);q.quadraticCurveTo(x-8,y+4,x-28,y-f)},'#1a1820',null)}fog(g,t,.3,380);rain(g,t,.5)};
// 捨て奸: 座して撃つ殿
V.sute=(o={})=>(g,t,d)=>{const at=[1.2,3.1,5],v=t-Math.max(-9,...at.filter(q=>q<=t)),s=v>=0&&v<.3?shake(t,14):[0,0];g.save();g.translate(...s);far(g,'rain',{pan:1100});for(let i=0;i<6;i++){const q=(t*.24+i*.17)%1;spr(g,1380-q*560,470+i*9,.85+q*.3,-1,{horse:1,a:i%2?'ii':'honda',ph:t*2+i*.2,pose:'up',w:'sword'})}for(let i=0;i<5;i++){const x=170+i*92,y=560+hs(i)*90,z=1.5+hs(i+2)*.35,dd=v-hs(i)*.16;spr(g,x,y,z,1,{a:'shimazu',pose:'aim',leg:'kneel',w:'gun',ph:0,hat:i===2?'kabuto':''});if(dd>0&&dd<.12)flash(g,x+56*z,y-62*z,80,t);if(dd>0&&dd<1.8)for(let j=0;j<5;j++)puff(g,x+70*z+dd*(70+hs(j)*120),y-62*z-dd*30+(hs(j+5)-.5)*70*dd,30+dd*50,.85*(1-dd/1.8))}g.restore();rain(g,t,.45)};

/* ---------- 布陣図 ---------- */
// 関ヶ原盆地(北が上)。位置は『日本戦史 関原役』系の通説布陣を模式化
const U={ // x,y,陣営,兵力,表示名,優先度
 ishida:[330,150,0,6000,'石田三成',1],shima:[372,178,0,1000,'島・蒲生',0],shimazu:[388,232,0,1500,'島津義弘',1],konishi:[345,290,0,4000,'小西行長',1],ukita:[330,368,0,17000,'宇喜多秀家',1],otani:[208,440,0,2100,'大谷吉継',1],hira:[292,452,0,900,'平塚・戸田',0],waki:[352,520,0,4290,'脇坂・朽木・小川・赤座',0],koba:[300,620,0,15600,'小早川秀秋',1],
 kuro:[528,130,1,5400,'黒田長政',1],hoso:[500,182,1,5000,'細川忠興',0],kato:[520,226,1,6000,'加藤・田中',0],tsutsui:[490,268,1,2850,'筒井定次',0],ii:[520,318,1,6600,'井伊・松平忠吉',1],todo:[452,440,1,5500,'藤堂・京極',0],fuku:[470,388,1,6000,'福島正則',1],tera:[585,275,1,4900,'織田有楽・古田ほか',0],honda:[640,440,1,500,'本多忠勝',1],toku:[775,392,1,30000,'徳川家康',1],
 asano:[915,385,1,8600,'山内・浅野',0],ikeda:[1040,390,1,4560,'池田輝政',0],kikk:[955,508,0,3000,'吉川広家',1],mori:[1010,560,0,15000,'毛利秀元',1],anko:[1090,578,0,1800,'安国寺',0],natsu:[1130,530,0,1500,'長束',0],chos:[1160,630,0,6600,'長宗我部',0]};
const ST=[{},
 {ii:{x:425,y:322},fuku:{x:408,y:380},todo:{x:330,y:425}}, //1 開戦
 {kuro:{x:432,y:148},hoso:{x:440,y:190},kato:{x:452,y:226},tsutsui:{x:432,y:275},tera:{x:470,y:300}}, //2 全線
 {toku:{x:590,y:235},honda:{x:520,y:350}}, //3 家康前進
 {koba:{x:262,y:500,side:1},otani:{hp:.7}}, //4 小早川
 {waki:{x:272,y:462,side:1},hira:{hp:0},otani:{hp:0},koba:{x:240,y:440}}, //5 大谷壊滅
 {koba:{x:290,y:400},waki:{x:300,y:430},ukita:{hp:0,x:220,y:330},konishi:{hp:0,x:230,y:250},fuku:{x:360,y:360}}, //6
 {ishida:{hp:0,x:220,y:80},shima:{hp:0},kuro:{x:360,y:150},toku:{x:520,y:230},ii:{x:455,y:300}}, //7
 {shimazu:{x:610,y:600,hp:.25},ii:{x:560,y:520},honda:{x:600,y:470}}]; //8
const SS2=ST.map((_,n)=>{const r={};for(const k in U){r[k]={x:U[k][0],y:U[k][1],side:U[k][2],hp:1};for(let i=0;i<=n;i++)Object.assign(r[k],ST[i][k])}return r});
let MAPC;
function mapBase(){if(MAPC)return MAPC;const c=document.createElement('canvas');c.width=1280*1.5;c.height=720*1.5;const g=c.getContext('2d');g.scale(1.5,1.5);const q=g.createLinearGradient(0,0,1280,720);q.addColorStop(0,'#b9b27a');q.addColorStop(1,'#a59a5e');g.fillStyle=q;g.fillRect(0,0,W,H);
 for(let i=0;i<150;i++){g.fillStyle=i%2?'rgba(120,130,60,.14)':'rgba(214,202,130,.2)';g.save();g.translate(hs(i)*W,hs(i+50)*H);g.rotate((hs(i+9)-.5)*.5);g.fillRect(-34,-12,70,24);g.restore()}
 const hill=(x,y,w,h,s)=>{P(g,k=>{k.moveTo(x-w,y+h*.42);k.bezierCurveTo(x-w*.72,y-h*.2,x-w*.3,y-h*.9,x,y-h);k.bezierCurveTo(x+w*.3,y-h*.85,x+w*.66,y-h*.1,x+w,y+h*.42);k.quadraticCurveTo(x,y+h*.72,x-w,y+h*.42)},'#5f8256','#33482f',2);P(g,k=>{k.moveTo(x,y-h);k.bezierCurveTo(x+w*.3,y-h*.85,x+w*.66,y-h*.1,x+w,y+h*.42);k.quadraticCurveTo(x+w*.5,y+h*.62,x+w*.12,y+h*.6);k.bezierCurveTo(x+w*.22,y,x-w*.06,y-h*.4,x,y-h)},'#446448',null);for(let i=0;i<w/7;i++){const a=hs(i+s),b=hs(i*3+s);const px=x+(a-.5)*w*1.3,py=y+h*.45-b*h*(.9-Math.abs(a-.5)*1.5);P(g,k=>{k.moveTo(px-5,py+5);k.lineTo(px,py-7);k.lineTo(px+5,py+5)},i%3?'#39573c':'#6f9460',null)}};
 [[60,70,150,80],[250,40,170,70],[470,30,170,60],[700,34,190,64],[930,50,190,80],[1170,70,170,90],[40,200,110,80],[50,330,100,80],[60,470,110,90],[90,600,130,100],[700,690,150,70],[540,700,120,56]].forEach((a,i)=>hill(...a,i*40));
 line(g,[[150,160],[168,260],[160,350],[190,440],[262,560],[420,680],[440,730]],11,'#3d7590');line(g,[[150,160],[168,260],[160,350],[190,440],[262,560],[420,680],[440,730]],6,'#74b4c8');
 const road=(a,w)=>{line(g,a,w+4,'#6f5c38');line(g,a,w,'#ead9a6')};road([[1290,410],[1060,420],[880,400],[700,402],[560,404],[440,412],[330,430],[200,470],[110,520],[-10,540]],8);road([[505,404],[450,300],[400,190],[300,100],[210,-10]],6);road([[520,404],[560,500],[620,620],[660,730]],6);
 hill(300,135,76,62,11);hill(285,300,52,44,31);hill(262,372,58,44,51);hill(298,630,150,92,71);hill(1040,570,240,120,91);hill(770,400,58,34,13);hill(590,110,54,40,17);hill(190,425,60,36,19);
 return MAPC=c}
const PLACE=[['笹尾山',292,112],['天満山',228,338],['松尾山',245,686],['南宮山',1185,486],['桃配山',790,446],['丸山',608,76],['中山道',935,436],['北国街道',418,96],['伊勢街道',668,646],['至 垂井・大垣',1180,378],['藤川',128,300]];
function unit(g,k,u,t,o){if(u.hp<=.01)return;const d=U[k],c=u.side?'#cf2e26':'#2f6fb0',n=Math.max(2,Math.round(Math.sqrt(d[3]*Math.max(u.hp,.2))/13)),w=cl(n*8+8,24,98),h=cl(n*4.4+8,17,52),b=o.fight?shake(t+u.x,2):[0,0];g.save();g.translate(u.x+b[0],u.y+b[1]);g.globalAlpha=cl(u.hp*1.6);P(g,q=>q.roundRect(-w/2+3,-h/2+5,w,h,5),'rgba(30,20,20,.35)',null);P(g,q=>q.roundRect(-w/2,-h/2,w,h,5),c,INK,2.5);g.fillStyle=u.side?'#ffb8a4':'#b4dcf6';for(let x=-w/2+6;x<w/2-3;x+=8)for(let y=-h/2+6;y<h/2-3;y+=8)g.fillRect(x,y+Math.sin(t*5+x+y)*.8,4,4);line(g,[[0,-h/2],[0,-h/2-24]],2.5,INK);P(g,poly([[0,-h/2-25],[19,-h/2-19],[0,-h/2-12]]),u.side?'#ffe2d6':'#e2f2ff',INK,2);g.restore()}
V.map=(a,b,o={})=>(g,t,d)=>{const p=ease((t-.9)/(d*.62)),[x0,y0,z0]=o.from||[640,360,1],[x1,y1,z1]=o.to||o.from||[640,360,1.03],q=ease(t/d);const z=lerp(z0,z1,q),cx=cl(lerp(x0,x1,q),640/z,1280-640/z),cy=cl(lerp(y0,y1,q),360/z,720-360/z);g.save();g.translate(640,360);g.scale(z,z);g.translate(-cx,-cy);g.drawImage(mapBase(),0,0,W,H);
 const small=CSSW<700,lab=(s,x,y,n,c,ol)=>{g.font=`700 ${n}px ${MIN}`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=n*.28;g.strokeStyle=ol;g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y)};
 if(!small||z>1.4)PLACE.forEach(e=>lab(e[0],e[1],e[2],Math.max(15/Math.sqrt(z),fs(14,9)/z),'#2c2a1c','rgba(238,228,180,.85)'));
 const A=SS2[a],B=SS2[b],pos={};for(const k in U){const m=A[k],n=B[k];pos[k]={x:lerp(m.x,n.x,p),y:lerp(m.y,n.y,p),side:p>.25?n.side:m.side,hp:lerp(m.hp,n.hp,p)}}
 for(const k in U){const m=A[k],n=B[k];if(Math.hypot(n.x-m.x,n.y-m.y)>20&&n.hp>.05&&p>.02){const e=p*(1-.0),x=lerp(m.x,n.x,e),y=lerp(m.y,n.y,e),an=Math.atan2(n.y-m.y,n.x-m.x);g.save();g.globalAlpha=.8;g.translate(m.x,m.y);g.rotate(an);const l=Math.hypot(x-m.x,y-m.y);P(g,poly([[0,-5],[l,-9],[l,-18],[l+28,0],[l,18],[l,9],[0,5]]),n.side?'#ff7c5c':'#62b4ee',INK,2);g.restore()}}
 const fight=b>0&&b<8;for(const k in U)unit(g,k,pos[k],t,{fight:fight&&pos[k].x<640});
 if(fight)for(let i=0;i<14;i++){const v=(t*.5+hs(i))%1;puff(g,360+hs(i*3)*90,150+hs(i*7)*(b>3?330:270)-v*30,8+v*20,.75*(1-v))}
 if(o.smokeAt)for(let i=0;i<14;i++){const v=(t*.16+i/14)%1;puff(g,o.smokeAt[0]+v*50,o.smokeAt[1]-v*110,6+v*22,.9*(1-v),2)}
 const nn=Math.max(17/Math.sqrt(z),fs(17,10)/z);for(const k in U){const u=pos[k];if(u.hp<.25&&!(k==='shimazu'&&b===8))continue;if((small&&!(U[k][5]&&(!o.only||o.only.includes(k))))||(o.only&&!o.only.includes(k)))continue;const s=o.num&&!small?`${U[k][4]} ${U[k][3].toLocaleString()}`:U[k][4];const lx=u.side&&u.x<560&&k!=='koba'&&k!=='waki'?1:0;g.save();lab(s,u.x+(lx?nn*2.2:0),u.y+(cl(Math.sqrt(U[k][3])/13*4.4+8,17,52)/2)+nn*.75,nn,'#fff',u.side?'#7c1410':'#143c68');g.restore()}
 g.restore();if(o.fog)fog(g,t,o.fog*(1-q*.5),300);
 if(!o.nl){const n=fs(20,11);g.font=`700 ${n}px ${MIN}`;g.textAlign='left';g.textBaseline='middle';[['#2f6fb0','西軍'],['#cf2e26','東軍']].forEach((e,i)=>{const x=18+i*n*4.4;P(g,q=>q.rect(x-6,28,n*4,n*1.7),'rgba(28,20,28,.8)',null);P(g,q=>q.rect(x+4,28+n*.45,n*.8,n*.8),e[0],'#fff',2);g.fillStyle='#fff';g.fillText(e[1],x+n*1.3,28+n*.87)})}};
// 広域図(大垣〜関ヶ原)
const R={og:[1120,470],ak:[960,262],ku:[1030,330],ta:[720,330],ng:[690,500],se:[330,380],mt:[300,520],mk:[560,640],sw:[70,470],ib:[200,120],kr:[800,560]};
V.region=(o={})=>(g,t,d)=>{const c='#b3ad74';g.fillStyle=c;g.fillRect(0,0,W,H);for(let i=0;i<90;i++){g.fillStyle=i%2?'rgba(214,202,130,.25)':'rgba(110,130,70,.16)';g.fillRect(hs(i)*W,hs(i+30)*H,90,30)}
 const hill=(x,y,w,h)=>{P(g,q=>{q.moveTo(x-w,y+h*.4);q.bezierCurveTo(x-w*.6,y-h*.3,x-w*.3,y-h,x,y-h);q.bezierCurveTo(x+w*.3,y-h,x+w*.6,y-h*.2,x+w,y+h*.4);q.quadraticCurveTo(x,y+h*.7,x-w,y+h*.4)},'#5f8256','#33482f',3);P(g,q=>{q.moveTo(x,y-h);q.bezierCurveTo(x+w*.3,y-h,x+w*.6,y-h*.2,x+w,y+h*.4);q.quadraticCurveTo(x+w*.5,y+h*.6,x,y+h*.55);q.bezierCurveTo(x+w*.2,y,x-w*.1,y-h*.3,x,y-h)},'#446448',null)};
 [[200,140,230,130],[440,110,200,90],[650,90,200,90],[60,330,140,90],[110,640,190,110],[690,495,170,92],[820,590,80,46],[300,520,80,54],[470,690,170,50]].forEach(a=>hill(...a));
 line(g,[[1060,-10],[1040,200],[1030,340],[1060,520],[1050,730]],20,'#3d7590');line(g,[[1060,-10],[1040,200],[1030,340],[1060,520],[1050,730]],13,'#74b4c8');
 const rd=a=>{line(g,a,12,'#6f5c38');line(g,a,8,'#ead9a6')};rd([[1290,240],R.ak,R.ta,[520,362],R.se,[170,430],R.sw]);rd([R.ak,R.og]);rd([R.og,[960,560],[840,655],R.mk,[430,520],R.se]);
 const path=(a,p,c)=>{const L=[];let T=0;for(let i=1;i<a.length;i++){const l=Math.hypot(a[i][0]-a[i-1][0],a[i][1]-a[i-1][1]);L.push(l);T+=l}let r=T*p,pt=[a[0]],e=a[0];for(let i=0;i<L.length&&r>0;i++){const k=Math.min(1,r/L[i]);e=[lerp(a[i][0],a[i+1][0],k),lerp(a[i][1],a[i+1][1],k)];pt.push(e);r-=L[i]}line(g,pt,19,INK);line(g,pt,13,c);P(g,q=>q.arc(e[0],e[1],19+Math.sin(t*6)*2,0,TAU),c,INK,4)};
 if(o.w)path([R.og,[960,560],[840,655],R.mk,[430,520],R.se],ease((t-.6)/(d-1.8)),'#3f8fd6');if(o.e)path([R.ak,R.ta,[520,362],[430,372]],ease((t-.6)/(d-1.6)),'#e0392e');
 const lab=(s,p,c,dy=-30)=>{const n=fs(26,11);g.font=`700 ${n}px ${MIN}`;g.textAlign='center';g.textBaseline='middle';g.lineWidth=n*.3;g.lineJoin='round';g.strokeStyle='#fff6dc';g.strokeText(s,p[0],p[1]+dy);g.fillStyle=c||'#2c2a1c';g.fillText(s,p[0],p[1]+dy)};
 for(const [p,c] of[[R.og,'#2f6fb0'],[R.ak,'#cf2e26'],[R.ta,'#f4ecd0'],[R.se,'#f4ecd0'],[R.sw,'#2f6fb0']])P(g,q=>q.rect(p[0]-13,p[1]-13,26,26),c,INK,4);
 lab('大垣城（西軍）',[1120,470],'#174a80',42);lab('赤坂（東軍）',R.ak,'#951c16',-40);lab('垂井',R.ta);lab('関ヶ原',R.se,'#2c2a1c',-38);lab('南宮山',R.ng,'#1c2c1c',-10);lab('松尾山',R.mt,'#1c2c1c',14);lab('佐和山城',[112,470],'#174a80',42);lab('伊吹山',R.ib,'#1c2c1c',0);if(CSSW>700){lab('杭瀬川',[1100,140]);lab('牧田',R.mk,'#2c2a1c',34);lab('中山道',[610,300]);lab('栗原山',[850,590],'#1c2c1c',0)}if(o.night){g.fillStyle='rgba(18,26,70,.42)';g.fillRect(0,0,W,H);rain(g,t,.35)}};
