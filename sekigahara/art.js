// 作画ライブラリ: すべて「時刻 t の関数」として描くので、どこへシークしても同じ絵になる
const W=1280,H=720,TAU=Math.PI*2,INK='#1c141c';
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x, lerp=(a,b,p)=>a+(b-a)*p, ease=x=>{x=cl(x);return x*x*(3-2*x)};
const out=x=>1-Math.pow(1-cl(x),3), hs=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
const BRUSH='"Yuji Boku","Yu Mincho","Hiragino Mincho ProN",serif', MIN='"Shippori Mincho B1","Hiragino Mincho ProN","Yu Mincho",serif';
let CSSW=1280; const fs=(n,min=12)=>Math.max(n,min*1280/CSSW);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
function P(g,f,fill,stroke=INK,lw=2.5){g.beginPath();f(g);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.lineJoin=g.lineCap='round';g.stroke()}}
const poly=a=>g=>{a.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath()};
function line(g,a,w,col){g.beginPath();a.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.lineWidth=w;g.strokeStyle=col;g.lineCap=g.lineJoin='round';g.stroke()}
function limb(g,a,w,col){line(g,a,w+3.5,INK);line(g,a,w,col)}
function shade(c,k){const n=parseInt(c.slice(1),16),f=v=>Math.round(k<0?v*(1+k):v+(255-v)*k);return '#'+[n>>16,n>>8&255,n&255].map(v=>f(v).toString(16).padStart(2,'0')).join('')}

/* ---------- 諸将の旗 ---------- */
const ARMY={
 ishida:{n:'石田三成',a:'#40527e',f:'#f4f0e6',c:'#1c1a24',m:'大一大万大吉',side:0},
 shima:{n:'島左近',a:'#5c3b2e',f:'#f4f0e6',c:'#1c1a24',m:'大一大万大吉',side:0},
 ukita:{n:'宇喜多秀家',a:'#2f6b76',f:'#f4f0e6',c:'#1f4d63',m:'兒',side:0},
 konishi:{n:'小西行長',a:'#6a4a7a',f:'#f4f0e6',c:'#7a2c3c',m:'cross',side:0},
 otani:{n:'大谷吉継',a:'#555c66',f:'#22345c',c:'#f4f0e6',m:'feather',side:0},
 shimazu:{n:'島津義弘',a:'#3c3c44',f:'#f4f0e6',c:'#15141a',m:'juji',side:0},
 mori:{n:'毛利秀元',a:'#4b5f4a',f:'#f4f0e6',c:'#15141a',m:'mori',side:0},
 koba:{n:'小早川秀秋',a:'#8a2f3a',f:'#b42a30',c:'#f4f0e6',m:'kama',side:0},
 waki:{n:'脇坂ほか',a:'#6b6a45',f:'#8a2a55',c:'#f4f0e6',m:'ring',side:0},
 toku:{n:'徳川家康',a:'#4a3b2a',f:'#f4f0e6',c:'#2a2018',m:'aoi',side:1},
 ii:{n:'井伊直政',a:'#c8281e',f:'#c8281e',c:'#f2c84a',m:'井',side:1},
 fuku:{n:'福島正則',a:'#34343c',f:'#22222a',c:'#f4f0e6',m:'yama',side:1},
 kuro:{n:'黒田長政',a:'#26303c',f:'#f4f0e6',c:'#1c1a24',m:'dan',side:1},
 hoso:{n:'細川忠興',a:'#4a4450',f:'#f4f0e6',c:'#1c1a24',m:'kuyo',side:1},
 todo:{n:'藤堂高虎',a:'#54616e',f:'#1f3a63',c:'#f4f0e6',m:'mochi',side:1},
 honda:{n:'本多忠勝',a:'#26221f',f:'#f4f0e6',c:'#15141a',m:'本',side:1},
};
function mon(g,m,x,y,r,c,bg='#f4f0e6'){
 g.save();g.translate(x,y);g.fillStyle=g.strokeStyle=c;g.lineCap='butt';const dot=(a,b,q)=>{g.beginPath();g.arc(a,b,q,0,TAU);g.fill()};
 if(m==='juji'){g.lineWidth=r*.2;g.beginPath();g.arc(0,0,r*.86,0,TAU);g.stroke();g.fillRect(-r*.13,-r*.8,r*.26,r*1.6);g.fillRect(-r*.8,-r*.13,r*1.6,r*.26)}
 else if(m==='cross'){g.fillRect(-r*.16,-r,r*.32,r*2);g.fillRect(-r,-r*.16,r*2,r*.32);[[0,-1],[0,1],[1,0],[-1,0]].forEach(p=>dot(p[0]*r*.9,p[1]*r*.9,r*.25))}
 else if(m==='mori'){g.fillRect(-r*.8,-r*.9,r*1.6,r*.34);dot(0,-r*.1,r*.34);dot(-r*.45,r*.6,r*.34);dot(r*.45,r*.6,r*.34)}
 else if(m==='mochi'){[-1,0,1].forEach(i=>dot(0,i*r*.95,r*.42))}
 else if(m==='kuyo'){dot(0,0,r*.4);for(let i=0;i<8;i++)dot(Math.cos(i*TAU/8)*r*.78,Math.sin(i*TAU/8)*r*.78,r*.22)}
 else if(m==='ring'){g.lineWidth=r*.2;[-.38,.38].forEach(i=>{g.beginPath();g.arc(i*r,0,r*.6,0,TAU);g.stroke()})}
 else if(m==='kama'){[-1,1].forEach(s=>{g.save();g.scale(s,1);g.rotate(.6);g.fillRect(-r*.08,-r*.8,r*.16,r*1.8);g.beginPath();g.moveTo(0,-r*.85);g.quadraticCurveTo(r*.9,-r*.9,r*.95,-r*.1);g.quadraticCurveTo(r*.6,-r*.55,0,-r*.6);g.fill();g.restore()})}
 else if(m==='feather'){[-1,1].forEach(s=>{g.save();g.rotate(s*.6);g.beginPath();g.ellipse(0,-r*.1,r*.24,r*.95,0,0,TAU);g.fill();g.fillStyle=bg;for(let i=-2;i<3;i++)g.fillRect(-r*.24,i*r*.3-r*.1,r*.48,r*.07);g.restore();g.fillStyle=c})}
 else if(m==='yama'){g.lineWidth=r*.28;[-.5,.35].forEach(o=>{g.beginPath();[-1,-.5,0,.5,1].forEach((a,i)=>g[i?'lineTo':'moveTo'](a*r,o*r+(i%2?-.3:.3)*r));g.stroke()})}
 else if(m==='dan'){g.fillRect(-r,-r*.9,r*2,r*.8);g.fillRect(-r,r*.5,r*2,r*.8)}
 else if(m==='aoi'){g.lineWidth=r*.1;g.beginPath();g.arc(0,0,r*.94,0,TAU);g.stroke();for(let i=0;i<3;i++){g.save();g.rotate(i*TAU/3);g.beginPath();g.moveTo(0,-r*.08);g.bezierCurveTo(-r*.85,-r*.1,-r*.55,-r*.95,0,-r*.72);g.bezierCurveTo(r*.55,-r*.95,r*.85,-r*.1,0,-r*.08);g.fill();g.strokeStyle=bg;g.lineWidth=r*.05;for(const a of[-.35,0,.35]){g.beginPath();g.moveTo(0,-r*.15);g.lineTo(a*r,-r*.62);g.stroke()}g.restore()}}
 else{const ch=[...m],q=ch.length>1?r*.74:r*1.7;g.font=`${q}px ${BRUSH}`;g.textAlign='center';g.textBaseline='middle';ch.forEach((e,i)=>g.fillText(e,0,(i-(ch.length-1)/2)*q*.98))}
 g.restore()}
function nobori(g,x,y,h,id,t,i=0){const fr=((Math.floor((t*3+i*1.7)/TAU*10)%10)+10)%10,z=h>230?2:1,k='n'+id+fr+z;let c=SPR.get(k);if(!c){c=document.createElement('canvas');c.width=90*z;c.height=216*z;const q=c.getContext('2d');q.scale(z,z);noboriV(q,12,210,200,id,fr/10*TAU/3);SPR.set(k,c)}const r=h/200;g.drawImage(c,x-12*r,y-210*r,90*r,216*r)}
function noboriV(g,x,y,h,id,t,i=0){const A=ARMY[id],w=h*.25,sw=Math.sin(t*3+i*1.7)*w*.14;
 line(g,[[x,y],[x,y-h]],Math.max(2,h*.02),'#3a2a20');line(g,[[x,y-h],[x+w,y-h+2]],Math.max(1.5,h*.014),'#3a2a20');
 P(g,c=>{c.moveTo(x,y-h);c.lineTo(x+w,y-h);c.bezierCurveTo(x+w+sw,y-h*.75,x+w-sw,y-h*.5,x+w+sw*1.4,y-h*.26);c.lineTo(x+sw*.5,y-h*.25);c.bezierCurveTo(x-sw*.2,y-h*.5,x+sw*.3,y-h*.75,x,y-h)},A.f,INK,Math.max(1,h*.012));
 if(h>45)mon(g,A.m,x+w*.52,y-h*.63,(A.m.length>4&&A.m!=='feather'&&A.m!=='cross')&&A.m!=='kuyo'&&A.m!=='mochi'?w*.48:w*.36,A.c,A.f)}

/* ---------- 兵と馬 ---------- */
const ik=(ax,ay,bx,by,l,m,s)=>{let dx=bx-ax,dy=by-ay,d=Math.min(Math.hypot(dx,dy),l+m-.5)||1,a=Math.acos(cl((l*l+d*d-m*m)/(2*l*d),-1,1)),b=Math.atan2(dy,dx)+s*a;return[ax+Math.cos(b)*l,ay+Math.sin(b)*l]};
function weaponDraw(g,w,x,y,an,len=1){g.save();g.translate(x,y);g.rotate(an);
 if(w==='spear'){limb(g,[[-42*len,0],[82*len,0]],2,'#6b4428');P(g,poly([[82*len,-3],[101*len,0],[82*len,3]]),'#e8eef4',INK,1.5)}
 if(w==='sword'){limb(g,[[-7,0],[6,0]],3,'#2b2b3b');P(g,c=>{c.moveTo(8,-2.5);c.quadraticCurveTo(38,-5,58,-12);c.quadraticCurveTo(38,1,8,2)},'#eef4f8',INK,1.3);line(g,[[7,-5],[7,5]],2.5,'#caa23c')}
 if(w==='gun'){P(g,poly([[-22,1],[-20,9],[-8,5],[14,2],[14,-3],[-8,-3]]),'#7a4a28',INK,1.5);limb(g,[[-6,-3],[46,-3]],3,'#4a4f58')}
 if(w==='saihai'){limb(g,[[-4,0],[22,0]],2.5,'#8a2f2a');for(let i=0;i<5;i++)line(g,[[22,0],[36+i*2,10+i*3-5]],3,'#f4ead2')}
 g.restore()}
function upper(g,x,y,o){ // 腰(x,y)から上
 const A=ARMY[o.a],lean=o.lean||0,ph=o.ph||0;g.save();g.translate(x,y);g.rotate(lean);
 const sk='#edb58e';let h1,h2,an=0,wx,wy; const w=o.w;
 if(o.pose==='thrust'){const q=Math.sin(ph*TAU)*.5+.5;h1=[10+q*16,-22];h2=[-6+q*16,-17];an=-.04;wx=10+q*18;wy=-20}
 else if(o.pose==='slash'){const q=ease(ph<.35?ph/.35:1-(ph-.35)/.65);an=lerp(.7,-2.1,q);h1=[lerp(24,8,q),lerp(-14,-46,q)];h2=[h1[0]-4,h1[1]+3];wx=h1[0];wy=h1[1]}
 else if(o.pose==='aim'){h1=[24,-30];h2=[6,-26];wx=8;wy=-31;an=0}
 else if(o.pose==='up'){h1=[10,-56-Math.sin(ph*TAU)*5];h2=[-12,-14];wx=h1[0];wy=h1[1];an=-1.25}
 else if(o.pose==='stand'){h1=[16,-20];h2=[-4,-8];wx=17;wy=-22;an=-Math.PI/2+.03}
 else if(o.pose==='fall'){h1=[22,-50];h2=[-20,-48];wx=30;wy=-54;an=-1}
 else{h1=[14,-18];h2=[-8,-10];wx=8;wy=-15;an=w==='sword'?-.9:-.42}
 if(o.flag!==0){line(g,[[-10,-8],[-15,-86]],2,'#3a2a20');P(g,poly([[-15,-86],[-36,-83+Math.sin(ph*TAU)*3],[-34,-44+Math.sin(ph*TAU+1)*3],[-13,-47]]),A.f,INK,1.5);if(A.m.length<2||'juji cross mochi aoi kama'.includes(A.m))mon(g,A.m,-25,-65,7,A.c,A.f)}
 const e2=ik(-6,-32,h2[0],h2[1],15,15,1);limb(g,[[-6,-32],e2,h2],6.5,shade(A.a,-.35));
 // 草摺・胴
 P(g,poly([[-12,-4],[12,-4],[16,11],[5,13],[0,10],[-6,13],[-16,10]]),shade(A.a,-.25),INK,2);line(g,[[-13,3],[14,4]],1.2,'#d9b45a');
 P(g,c=>{c.moveTo(-11,-3);c.quadraticCurveTo(-15,-22,-9,-38);c.lineTo(8,-39);c.quadraticCurveTo(16,-22,11,-3);c.closePath()},A.a,INK,2);
 P(g,poly([[-11,-4],[-13,-20],[-9,-37],[-3,-37],[-5,-4]]),shade(A.a,-.35),null);line(g,[[-11,-11],[12,-11]],1,shade(A.a,.35));line(g,[[-12,-19],[13,-19]],1,shade(A.a,.35));line(g,[[-11,-27],[12,-27]],1,shade(A.a,.35));
 if(w&&o.pose!=='slash')weaponDraw(g,w,wx,wy,an);
 // 頭
 g.save();g.translate(2,-47);P(g,c=>c.ellipse(1,0,8,9.5,0,0,TAU),sk,INK,2);line(g,[[4,-2],[7,-1]],2,INK);if(o.pose==='thrust'||o.pose==='slash'||o.pose==='up')P(g,c=>c.ellipse(5,4.5,2.3,1.8,0,0,TAU),'#5a1c1c',null);
 if(o.hat==='kabuto'){P(g,poly([[-9,-4],[-15,8],[-3,9],[-4,-2]]),shade(A.a,-.2),INK,1.8);P(g,c=>{c.moveTo(-11,-2);c.bezierCurveTo(-11,-20,10,-20,12,-4);c.lineTo(15,-2);c.closePath()},shade(A.a,-.4),INK,2);P(g,c=>{c.moveTo(6,-10);c.quadraticCurveTo(16,-18,13,-28);c.quadraticCurveTo(6,-20,3,-12);c.closePath()},'#f0c648',INK,1.3)}
 else if(o.hat==='hood')P(g,c=>{c.moveTo(-15,20);c.bezierCurveTo(-14,-6,-12,-17,1,-16);c.bezierCurveTo(13,-15,12,0,10,16);c.closePath()},'#f6f3ee',INK,2);
 else if(o.hat==='none')P(g,c=>{c.moveTo(-9,2);c.bezierCurveTo(-11,-14,4,-14,7,-8);c.lineTo(-4,-9);c.lineTo(-12,-15);c.lineTo(-7,-8)},'#2a2428',INK,2);
 else{P(g,poly([[-16,-2],[1,-16],[18,-3],[1,-5]]),shade(A.a,-.45),INK,2);P(g,poly([[1,-15],[16,-4],[6,-6]]),shade(A.a,.05),null)}
 g.restore();
 const e1=ik(3,-32,h1[0],h1[1],16,16,1);limb(g,[[3,-32],e1],9,shade(A.a,.1));limb(g,[e1,h1],6.5,shade(A.a,-.15));P(g,c=>c.arc(h1[0],h1[1],3.6,0,TAU),sk,INK,1.5);
 if(w&&o.pose==='slash'){if(ph>.35&&ph<.75){g.globalAlpha=.75;P(g,c=>{c.arc(4,-34,74,-1.7,.5);c.arc(4,-30,56,.4,-1.5,true)},'#ffffff',null);g.globalAlpha=1}weaponDraw(g,w,wx,wy,an)}
 g.restore()}
function legs(g,hx,hy,o){const A=ARMY[o.a],c1=shade(A.a,-.5),c2=shade(A.a,-.3);let f;const ph=o.ph||0;
 if(o.leg==='run'){const F=p=>{const a=p*TAU;return[hx-4+30*Math.cos(a),-Math.max(0,Math.sin(a))*26]};f=[F(ph+.5),F(ph)]}
 else if(o.leg==='walk'){const F=p=>{const a=p*TAU;return[hx+15*Math.cos(a),-Math.max(0,Math.sin(a))*8]};f=[F(ph+.5),F(ph)]}
 else if(o.leg==='kneel')f=[[hx-26,0],[hx+15,0]];
 else if(o.leg==='lunge')f=[[hx-22,0],[hx+20,0]];
 else f=[[hx-8,0],[hx+8,0]];
 f.forEach((q,i)=>{const k=ik(hx,hy,q[0],q[1],25,26,-1);limb(g,[[hx,hy],k],10,i?c2:c1);limb(g,[k,q],7,i?'#3b3440':'#2c2730');limb(g,[q,[q[0]+8,q[1]]],4,'#b09468')})}
function soldier(g,o){ // 足元 y=0, 右向き, 身長約105
 const run=o.leg==='run',hx=0,hy=o.leg==='kneel'?-30:-47-(run?Math.abs(Math.sin((o.ph||0)*TAU))*5:0);
 g.save();if(o.pose==='fall'){const q=ease(o.ph);g.rotate(-q*1.45);g.translate(0,-Math.sin(q*3.14)*12)}
 legs(g,hx,hy,o);upper(g,hx,hy,{...o,lean:run?.28:o.pose==='thrust'?.16:0});g.restore()}
function horse(g,o){ // 右向き, 鞍高約-120
 const ph=o.ph,A=ARMY[o.a],c=o.coat||'#5a3626',d=shade(c,-.35),b=o.still?0:Math.sin(ph*TAU)*7;
 const leg=(x,y,p,hind,col)=>{const a=p*TAU,fx=o.still?x+(hind?-4:4):x+48*Math.cos(a),fy=o.still?0:-Math.max(0,Math.sin(a))*36,k=ik(x,y+b,fx,fy,42,46,hind?1:-1);limb(g,[[x,y+b],k],hind?15:12,col);limb(g,[k,[fx,fy]],7,col);limb(g,[[fx,fy],[fx+6,fy]],6,'#1f1a1c')};
 leg(-52,-84,ph+.1,1,d);leg(50,-84,ph+.62,0,d);
 g.save();g.translate(0,b);
 P(g,q=>{q.moveTo(-70,-112);q.bezierCurveTo(-100,-118,-118,-90-b,-128,-64);q.bezierCurveTo(-104,-74,-96,-62,-88,-54);q.bezierCurveTo(-86,-80,-78,-88,-68,-92)},'#1f1a1c',INK,2);
 P(g,q=>{q.moveTo(-72,-98);q.bezierCurveTo(-78,-132,-40,-128,-10,-121);q.bezierCurveTo(15,-117,30,-122,46,-136);q.bezierCurveTo(60,-154,74,-174,90,-181);q.lineTo(93,-193);q.lineTo(102,-180);q.bezierCurveTo(116,-172,130,-154,139,-142);q.bezierCurveTo(141,-132,132,-126,123,-130);q.bezierCurveTo(110,-135,102,-141,96,-143);q.bezierCurveTo(90,-126,82,-104,66,-88);q.bezierCurveTo(54,-68,26,-66,0,-68);q.bezierCurveTo(-34,-64,-64,-66,-72,-98)},c,INK,3);
 P(g,q=>{q.moveTo(-68,-88);q.bezierCurveTo(-30,-84,30,-84,70,-96);q.bezierCurveTo(56,-68,26,-66,0,-68);q.bezierCurveTo(-34,-64,-60,-66,-68,-88)},d,null);
 P(g,q=>{q.moveTo(92,-184);q.bezierCurveTo(70,-182,50,-160,38,-132);q.bezierCurveTo(50,-136,56,-142,62,-150);q.bezierCurveTo(66,-154,78,-166,92,-176)},'#1f1a1c',INK,1.5);
 P(g,q=>q.arc(108,-163,3,0,TAU),'#15101a',null);line(g,[[118,-164],[112,-140]],2.5,'#c8402a');line(g,[[115,-148],[60,-136],[14,-134]],2,'#c8402a');
 line(g,[[64,-96],[30,-112]],4,'#c8402a');line(g,[[-70,-104],[-34,-114]],4,'#c8402a');
 P(g,poly([[-30,-124],[20,-121],[18,-92],[-26,-92]]),A.f,INK,2);P(g,q=>{q.moveTo(-32,-122);q.quadraticCurveTo(-4,-112,22,-124);q.lineTo(20,-130);q.quadraticCurveTo(-4,-120,-32,-130)},'#2a1c1c',INK,2);
 if(o.rider!==0){const off=o.riderOff||0;g.save();g.translate(-off*70,off*off*80-off*30);g.rotate(-off*1.4);upper(g,-4,-128,{a:o.a,pose:o.pose||'up',w:o.w||'spear',hat:'kabuto',ph:ph,lean:o.still?0:.22,flag:o.flag});limb(g,[[0,-128],[22,-110],[14,-84]],10,shade(A.a,-.3));limb(g,[[14,-84],[24,-83]],6,'#2a1c1c');g.restore()}
 g.restore();leg(-46,-84,ph,1,c);leg(56,-84,ph+.5,0,c)}
const SPR=new Map(),SS=1.5;
function spr(g,x,y,s,dir,o){ // キャッシュ済みスプライト
 const N=o.horse?10:8,fr=Math.floor((((o.ph||0)%1+1)%1)*N),k=[o.a,o.pose,o.leg,o.w,o.hat,o.horse?1:0,o.coat,o.flag,o.still?1:0,o.sil||'',fr].join();
 let c=SPR.get(k);const w=o.horse?330:260,h=o.horse?250:170,ox=o.horse?150:110,oy=h-22;
 if(!c){if(SPR.size>260)SPR.clear();c=document.createElement('canvas');c.width=w*SS;c.height=h*SS;const q=c.getContext('2d');q.scale(SS,SS);q.translate(ox,oy);(o.horse?horse:soldier)(q,{...o,ph:fr/N});if(o.sil){q.globalCompositeOperation='source-atop';q.fillStyle=o.sil;q.fillRect(-400,-400,900,900)}SPR.set(k,c)}
 g.save();g.translate(x,y);g.scale(dir*s,s);g.drawImage(c,-ox,-oy,w,h);g.restore()}

/* ---------- 背景 ---------- */
const MOOD={
 night:{s:['#0e1838','#2c3c63'],r:['#24345a','#1a274a','#121c38'],g:['#1c2b3a','#0f1a28'],cl:'#31446c',tint:'#0a1230'},
 fog:{s:['#9fb0b8','#e2e6df'],r:['#b9c6c7','#9db0b2','#7f9797'],g:['#a3aa8c','#6f7a5e'],cl:'#eef1ec',tint:'#8fa3aa'},
 day:{s:['#4f93bd','#cfe6e4'],r:['#8fb3bd','#5f8f8d','#3f6e5c'],g:['#b9a557','#7c7a35'],cl:'#ffffff',tint:'#ffffff'},
 noon:{s:['#2f77b4','#bfe0e8'],r:['#7ba6bd','#4b8480','#33634e'],g:['#c4a84e','#846f2e'],cl:'#ffffff',tint:'#ffffff'},
 war:{s:['#8a4a3c','#edb67c'],r:['#b87a5c','#7f4a46','#532f38'],g:['#9c6c3c','#553322'],cl:'#f8d8a4',tint:'#a04020'},
 rain:{s:['#46535f','#93a0a3'],r:['#74838a','#56676c','#3e4f50'],g:['#6c7054','#3c4435'],cl:'#a7b2b5',tint:'#44525c'},
};
const BGC={};
function scenery(mood,hz=340,sd=1){const k=mood+hz+sd;if(BGC[k])return BGC[k];const M=MOOD[mood],L=[];
 const mk=f=>{const c=document.createElement('canvas');c.width=1600;c.height=H;f(c.getContext('2d'));L.push(c)};
 mk(g=>{const q=g.createLinearGradient(0,0,0,hz+40);q.addColorStop(0,M.s[0]);q.addColorStop(1,M.s[1]);g.fillStyle=q;g.fillRect(0,0,1600,H);
  if(mood==='night')for(let i=0;i<0;i++);
  for(let i=0;i<7;i++){const x=hs(i+sd)*1600,y=40+hs(i+9+sd)*hz*.6,s=.6+hs(i+4)*1.1;g.globalAlpha=mood==='fog'?.35:mood==='rain'||mood==='night'?.45:.9;[[M.cl,0],[shade(M.cl,-.12),14]].reverse().forEach(([c,o])=>{g.fillStyle=c;g.beginPath();[[-90,0,34],[-45,-22,46],[10,-34,56],[62,-12,42],[104,4,28]].forEach(([a,b,r])=>{g.moveTo(x+a*s+r*s,y+b*s+o*s);g.ellipse(x+a*s,y+b*s+o*s,r*s*1.2,r*s*.72,0,0,TAU)});g.fill()})}g.globalAlpha=1});
 [0,1,2].forEach(i=>mk(g=>{const base=hz+6+i*6,amp=[170,95,44][i];g.beginPath();g.moveTo(0,H);const Y=x=>{const u=x/1600;return base-amp*(.35+.34*Math.sin(u*(5+i*3)+sd*2+i*2)+.2*Math.sin(u*(13+i*9)+sd+i)+.07*Math.sin(u*(41+i*31)+i))};for(let x=0;x<=1600;x+=5)g.lineTo(x,Y(x)-(i===2?hs(x)*9:hs(x)*2));g.lineTo(1600,H);g.fillStyle=M.r[i];g.fill();
  g.globalAlpha=.25;g.fillStyle=shade(M.r[i],-.3);for(let n=0;n<26;n++){const x=hs(n*3+i)*1600,y=Y(x);g.beginPath();g.moveTo(x,y+2);g.lineTo(x+30+hs(n)*50,y+amp*.75);g.lineTo(x-12+hs(n+5)*20,y+amp*.6);g.fill()}g.globalAlpha=1;
  const f=g.createLinearGradient(0,base-amp*.5,0,base+20);f.addColorStop(0,M.s[1]+'00');f.addColorStop(1,M.s[1]+'aa');g.fillStyle=f;g.globalCompositeOperation='source-atop';g.fillRect(0,0,1600,H)}));
 mk(g=>{const q=g.createLinearGradient(0,hz,0,H);q.addColorStop(0,M.g[0]);q.addColorStop(1,M.g[1]);g.fillStyle=q;g.fillRect(0,hz,1600,H);for(let i=0;i<16;i++){g.globalAlpha=.16;g.fillStyle=i%2?shade(M.g[0],.3):shade(M.g[1],-.25);const y=hz+12+Math.pow(hs(i+70),1.5)*(H-hz);g.beginPath();g.ellipse(hs(i+30)*1600,y,180+hs(i)*240,5+(y-hz)*.06,0,0,TAU);g.fill()}g.globalAlpha=1;
  for(let i=0;i<520;i++){const d=Math.pow(hs(i+200),1.4),y=hz+6+d*(H-hz),x=hs(i*2.7)*1600,s=4+d*26;g.strokeStyle=i%3?shade(M.g[1],-.2):shade(M.g[0],.25);g.lineWidth=1+d*2;g.beginPath();for(const a of[-.4,0,.4]){g.moveTo(x,y);g.quadraticCurveTo(x+a*s*.4,y-s*.6,x+a*s,y-s)}g.stroke()}});
 return BGC[k]=L}
function bg(g,mood,o={}){const L=scenery(mood,o.hz,o.sd),pan=o.pan||0;[0,.1,.25,.5,1].forEach((k,i)=>{let x=-((pan*k)%1600+1600)%1600;g.drawImage(L[i],x,0);if(x+1600<W)g.drawImage(L[i],x+1600,0)})}
function far(g,mood,o={}){g.save();g.translate(640,360);g.scale(1.35,1.35);g.translate(-640,-330);bg(g,mood,o);g.restore()}

/* ---------- 効果 ---------- */
let PUFF;
function puff(g,x,y,r,a,warm){if(!PUFF)PUFF=['#f3eee6','#d6ba94','#8f8a92'].map(c=>{const q=document.createElement('canvas');q.width=q.height=160;const k=q.getContext('2d');[[shade(c,-.2),6],[c,0]].forEach(([col,o])=>{k.fillStyle=col;k.beginPath();for(let i=0;i<9;i++){const an=i*TAU/9,d=i%2?34:40;k.moveTo(80+Math.cos(an)*d+26,80+Math.sin(an)*d+o);k.arc(80+Math.cos(an)*d,80+Math.sin(an)*d+o,26+hs(i)*8,0,TAU)}k.moveTo(124,80);k.arc(80,80+o,44,0,TAU);k.fill()});return q});
 g.globalAlpha=cl(a);g.drawImage(PUFF[warm||0],x-r,y-r,r*2,r*2);g.globalAlpha=1}
function smoke(g,t,x,y,w,n,o={}){for(let i=0;i<n;i++){const v=(t*(o.v||.16)+hs(i+x))%1,px=x+(hs(i*3+1)-.5)*w+v*(o.dx||60),py=y-v*(o.up||120)+hs(i+7)*26;puff(g,px,py,(18+v*64)*(o.s||1),Math.sin(v*3.14)*(o.a||.6),o.c||0)}}
function fog(g,t,a,y=300){if(a<=0)return;const q=g.createLinearGradient(0,y-220,0,H);q.addColorStop(0,'rgba(232,238,236,0)');q.addColorStop(.45,`rgba(232,238,236,${a*.85})`);q.addColorStop(1,`rgba(226,233,231,${a*.6})`);g.fillStyle=q;g.fillRect(0,0,W,H);for(let i=0;i<12;i++){const r=180+hs(i)*160,x=((hs(i+2)*1900+t*(14+i*3))%1900)-300,yy=y+hs(i+5)*300-60;const z=g.createRadialGradient(x,yy,0,x,yy,r);z.addColorStop(0,`rgba(240,245,243,${a*.55})`);z.addColorStop(1,'rgba(240,245,243,0)');g.fillStyle=z;g.fillRect(x-r,yy-r,r*2,r*2)}}
function rain(g,t,a=.5){if(a<=0)return;g.strokeStyle=`rgba(205,222,240,${a})`;g.lineWidth=1.6;g.beginPath();for(let i=0;i<150;i++){const v=1.3+hs(i)*.9,y=((t*v*.95+hs(i*3))%1)*860-70,x=((hs(i*7)*1500-y*.22)+1500)%1500-60;g.moveTo(x,y);g.lineTo(x-9,y+40*v*.8)}g.stroke()}
function speed(g,t,a=.6,cx=640,cy=360,col='255,255,255'){const k=Math.floor(t*12);g.fillStyle=`rgba(${col},${a})`;g.beginPath();for(let i=0;i<64;i++){const an=(i+hs(i+k))*TAU/64,r=330+hs(i*3+k)*200,w=.006+hs(i+k*2)*.012;g.moveTo(cx+Math.cos(an)*r*1.25,cy+Math.sin(an)*r*.8);g.lineTo(cx+Math.cos(an-w)*1100,cy+Math.sin(an-w)*1100);g.lineTo(cx+Math.cos(an+w)*1100,cy+Math.sin(an+w)*1100)}g.fill()}
function hlines(g,t,a=.5,dir=1,col='255,255,255'){g.fillStyle=`rgba(${col},${a})`;for(let i=0;i<34;i++){const l=180+hs(i)*500,x=((hs(i*3)*2000-dir*t*(1900+hs(i)*1500))%2000+2000)%2000-400;g.fillRect(x,hs(i*5)*H,l,1+hs(i+2)*4)}}
function flash(g,x,y,r,t){const k=Math.floor(t*24);P(g,c=>{for(let i=0;i<18;i++){const a=i*TAU/18,q=i%2?r*.35:r*(.7+hs(i+k)*.5);c[i?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath()},'#ffb02e',null);P(g,c=>c.arc(x,y,r*.4,0,TAU),'#fff6d8',null)}
const shake=(t,a)=>calm?[0,0]:[(hs(Math.floor(t*24))-.5)*a,(hs(Math.floor(t*24)+50)-.5)*a];
function white(g,a,c='255,250,240'){if(a>0){g.fillStyle=`rgba(${c},${Math.min(a,calm?.1:.5)})`;g.fillRect(0,0,W,H)}}
function bigText(g,s,x,y,z,o={}){g.save();g.translate(x,y);if(o.rot)g.rotate(o.rot);g.font=`${z}px ${o.font||BRUSH}`;g.textAlign=o.al||'center';g.textBaseline='middle';const ch=o.v?[...s]:[s];ch.forEach((c,i)=>{const yy=o.v?i*z*1.04:0;if(o.ol){g.strokeStyle=o.ol;g.lineWidth=z*.14;g.lineJoin='round';g.strokeText(c,0,yy)}g.fillStyle=o.c||'#fff';g.fillText(c,0,yy)});g.restore()}

/* ---------- 人物(胸像) ---------- */
// 兜・陣羽織は伝来品や伝承の特徴に寄せ、顔立ちは創作
const CH={
 mitsunari:{n:'石田三成',hair:'#2a1f2c',eye:'#5a78c8',skin:'#f6d0ae',ar:'#33425f',lace:'#8fa8d8',jin:'#e9e3d4',trim:'#33425f',crest:'midare',hs:'mage',brow:5,open:15},
 sakon:{n:'島左近',hair:'#3a3234',eye:'#8a5a2c',skin:'#dfa67c',ar:'#5b2f22',lace:'#b5793c',jin:'#6fb3b8',trim:'#2f5f68',crest:'shutensho',hs:'mage',brow:9,open:11,age:.7,beard:'full',scar:1,f:1.06},
 ukita:{n:'宇喜多秀家',hair:'#3a2622',eye:'#3c9a92',skin:'#f8d6b6',ar:'#1f5660',lace:'#e0b84a',jin:'#2f8a8a',trim:'#e0b84a',crest:'kuwagata',hs:'pony',brow:6,open:17},
 konishi:{n:'小西行長',hair:'#3a2a30',eye:'#8a6aa8',skin:'#eec49c',ar:'#51386a',lace:'#c8a8d8',crest:'cross',hs:'mage',brow:6,open:13,beard:'mus',age:.3},
 otani:{n:'大谷吉継',hood:1,eye:'#a9c4cc',skin:'#e6c6aa',hair:'#4a4450',ar:'#c9ccd2',lace:'#3a4250',jin:'#f4f1ea',trim:'#20222e',brow:5,open:12},
 yoshihiro:{n:'島津義弘',hair:'#e4e2e0',eye:'#6a5a3c',skin:'#d39a72',ar:'#26262c',lace:'#8a2f2a',jin:'#3c3c48',trim:'#f4f0e6',crest:'fox',hs:'mage',brow:10,open:10,age:1,beard:'long',f:1.05},
 toyohisa:{n:'島津豊久',hair:'#1f1c26',eye:'#c8502c',skin:'#e6ae82',ar:'#2f2f3a',lace:'#c8402a',crest:'kuwagata',hs:'pony',brow:9,open:16},
 ieyasu:{n:'徳川家康',hair:'#6a6260',eye:'#5a4428',skin:'#ecbe96',ar:'#241f1c',lace:'#c89a3c',jin:'#d8b455',trim:'#3a2a18',crest:'shida',hs:'mage',brow:8,open:10,age:.8,beard:'mus',f:1.24},
 tadakatsu:{n:'本多忠勝',hair:'#2a2428',eye:'#6a4a2c',skin:'#d79e74',ar:'#1e1c1e',lace:'#3c3a3c',crest:'antler',hs:'mage',brow:11,open:10,age:.7,beard:'full',beads:1,f:1.1},
 naomasa:{n:'井伊直政',hair:'#3a1f1c',eye:'#d8462c',skin:'#f2c49c',ar:'#c2261c',lace:'#8a1610',crest:'tensho',hs:'pony',brow:7,open:14},
 tadayoshi:{n:'松平忠吉',hair:'#4a2f22',eye:'#3c8a5c',skin:'#f9d8ba',ar:'#e9e2d2',lace:'#c8402a',crest:'kuwagata',hs:'pony',brow:5,open:18},
 masanori:{n:'福島正則',hair:'#1f1a1c',eye:'#a8481c',skin:'#d89c70',ar:'#232227',lace:'#c89a3c',crest:'buffalo',hs:'mage',brow:12,open:12,age:.4,beard:'full',f:1.12},
 nagamasa:{n:'黒田長政',hair:'#2a2428',eye:'#4a6a8a',skin:'#ecc098',ar:'#1f2530',lace:'#8a98a8',crest:'ichinotani',hs:'mage',brow:8,open:12,beard:'goat'},
 saizo:{n:'可児才蔵',hair:'#3a2a26',eye:'#7a6a2c',skin:'#d49a6e',ar:'#3c3a34',lace:'#6a8a3c',crest:'sasa',hs:'mage',brow:10,open:11,age:.6,beard:'goat'},
 takatora:{n:'藤堂高虎',hair:'#2a2428',eye:'#3c5a8a',skin:'#dba67c',ar:'#26354f',lace:'#8aa8c8',crest:'tokan',hs:'mage',brow:9,open:11,age:.5,beard:'goat',f:1.08},
 hideaki:{n:'小早川秀秋',hair:'#5a3a30',eye:'#a86a8a',skin:'#fbdcc4',ar:'#6a2430',lace:'#e0b84a',jin:'#c0262c',trim:'#f4e6c8',crest:'kuwagata',hs:'pony',brow:4,open:19},
 hiroie:{n:'吉川広家',hair:'#2a2a30',eye:'#5a7a5a',skin:'#e6ba92',ar:'#38493a',lace:'#b8c8a8',crest:'kuwagata',hs:'mage',brow:6,open:10,beard:'mus',age:.3},
 hidemoto:{n:'毛利秀元',hair:'#33262a',eye:'#4a7a4a',skin:'#f4cca8',ar:'#47604a',lace:'#e0d8b0',crest:'kuwagata',hs:'pony',brow:7,open:16},
 tamehiro:{n:'平塚為広',hair:'#2a2428',eye:'#7a5a3c',skin:'#d49a6e',ar:'#3a3f4c',lace:'#a83c2c',crest:'kuwagata',hs:'mage',brow:11,open:11,age:.6,beard:'full',f:1.1},
 gosuke:{n:'湯浅五助',hair:'#2a2428',eye:'#5a4a3c',skin:'#dfae86',ar:'#4a4f5a',lace:'#c8ccd2',hs:'mage',brow:7,open:12,age:.3},
 matsuno:{n:'松野主馬',hair:'#2a2428',eye:'#5a6a3c',skin:'#dca47a',ar:'#5a3a3c',lace:'#c8a868',crest:'kuwagata',hs:'mage',brow:9,open:12,age:.4,beard:'goat'},
 messenger:{n:'使番',hair:'#2a2428',eye:'#4a4a5a',skin:'#e6b48c',ar:'#4a4038',lace:'#b8a888',hs:'mage',brow:7,open:14},
};
function crestBack(g,c,t){const gold='#efc24a',gd='#b07c1c';const horn=(s,pts,col)=>{g.save();g.scale(s,1);P(g,pts,col,INK,3);g.restore()};
 if(c.crest==='midare'){for(const s of[-1,1])horn(s,q=>{q.moveTo(50,-92);q.bezierCurveTo(108,-120,118,-190,104,-262);q.bezierCurveTo(146,-190,138,-100,74,-62)},s<0?gd:gold)}
 if(c.crest==='tensho'){for(const s of[-1,1])horn(s,q=>{q.moveTo(18,-96);q.bezierCurveTo(70,-130,92,-190,78,-286);q.bezierCurveTo(132,-200,112,-96,40,-62)},s<0?gd:gold)}
 if(c.crest==='buffalo'){for(const s of[-1,1])horn(s,q=>{q.moveTo(58,-96);q.bezierCurveTo(150,-96,176,-170,132,-262);q.bezierCurveTo(220,-190,200,-50,66,-54)},s<0?'#2c2730':'#4a4450')}
 if(c.crest==='antler'){for(const s of[-1,1]){g.save();g.scale(s,1);for(const [w,col] of[[19,INK],[13,s<0?'#4a3626':'#6a4e34']]){line(g,[[52,-98],[104,-140],[124,-204],[116,-272]],w,col);line(g,[[106,-144],[156,-178],[168,-226]],w*.8,col);line(g,[[122,-204],[86,-240]],w*.7,col)}g.restore()}}
 if(c.crest==='tokan'){for(const s of[-1,1])horn(s,q=>{q.moveTo(56,-110);q.lineTo(228,-176);q.quadraticCurveTo(252,-150,232,-122);q.lineTo(64,-70)},s<0?'#1c1a22':'#34303c')}
 if(c.crest==='fox')for(const s of[-1,1])horn(s,q=>{q.moveTo(30,-120);q.lineTo(74,-206);q.lineTo(84,-84)},'#8f969e');
 if(c.crest==='sasa'){for(let i=0;i<9;i++){const a=-2.5+i*.22+Math.sin(t*2+i)*.03;g.save();g.translate(-60,-60);g.rotate(a);line(g,[[0,0],[150,0]],4,'#4a5a24');P(g,q=>{q.moveTo(96,0);q.quadraticCurveTo(150,-18,214,0);q.quadraticCurveTo(150,14,96,0)},i%2?'#7ea038':'#5c8030',INK,2);g.restore()}}}
function crestFront(g,c){const gold='#f2c84e',gd='#b57f1e';
 if(c.crest==='kuwagata'){for(const s of[-1,1]){g.save();g.translate(14,-82);g.scale(s*(s>0?.82:1),1);P(g,q=>{q.moveTo(4,0);q.bezierCurveTo(50,-20,70,-62,62,-128);q.lineTo(80,-104);q.lineTo(92,-126);q.bezierCurveTo(98,-60,70,-4,6,18)},s<0?gd:gold,INK,3);g.restore()}P(g,q=>q.arc(14,-74,14,0,TAU),gold,INK,3)}
 if(c.crest==='shutensho'){for(const s of[-1,1]){g.save();g.translate(14,-80);g.scale(s*(s>0?.85:1),1);P(g,q=>{q.moveTo(0,6);q.bezierCurveTo(34,-10,52,-50,46,-140);q.bezierCurveTo(84,-50,58,10,0,26)},s<0?'#a3241a':'#dc3c28',INK,3);g.restore()}}
 if(c.crest==='cross'){P(g,poly([[8,-142],[22,-142],[22,-112],[46,-112],[46,-98],[22,-98],[22,-62],[8,-62],[8,-98],[-16,-98],[-16,-112],[8,-112]]),gold,INK,3)}
 if(c.crest==='ichinotani')P(g,q=>{q.moveTo(-58,-112);q.bezierCurveTo(-96,-190,-92,-238,-30,-286);q.quadraticCurveTo(20,-262,66,-282);q.bezierCurveTo(50,-220,70,-170,74,-104);q.quadraticCurveTo(10,-134,-58,-112)},'#c6ccd2',INK,3.5),P(g,q=>{q.moveTo(-58,-112);q.bezierCurveTo(-96,-190,-92,-238,-30,-286);q.bezierCurveTo(-46,-220,-40,-170,-28,-122)},'#8b949e',null);
 if(c.crest==='shida'){g.save();g.translate(14,-74);for(let i=-5;i<=5;i++){g.save();g.rotate(i*.27);P(g,q=>{q.moveTo(0,0);q.quadraticCurveTo(-9,-46,0,-88+Math.abs(i)*3);q.quadraticCurveTo(9,-46,0,0)},i<0?gd:gold,INK,2.2);g.restore()}P(g,q=>q.arc(0,-4,16,0,TAU),'#8a5a1c',INK,2.5);g.restore()}
 if(c.crest==='tokan')P(g,q=>{q.moveTo(-30,-130);q.bezierCurveTo(-34,-210,36,-214,44,-128)},'#34303c',INK,3.5);
 if(c.crest==='antler')P(g,q=>{q.moveTo(-8,-82);q.quadraticCurveTo(14,-130,38,-82);q.quadraticCurveTo(14,-62,-8,-82)},gold,INK,3);}
function armorBody(g,c,t){
 // 袖・胴・陣羽織
 const ar=c.ar,la=c.lace;
 P(g,q=>{q.moveTo(-120,178);q.quadraticCurveTo(-60,128,0,126);q.quadraticCurveTo(70,128,118,176);q.lineTo(132,470);q.lineTo(-136,470);q.closePath()},ar,INK,4);
 for(let y=196;y<460;y+=34){P(g,poly([[-122,y],[124,y],[124,y+22],[-122,y+22]]),shade(ar,-.18),null);for(let x=-112;x<124;x+=16)line(g,[[x,y+3],[x,y+20]],5,x<-20?shade(la,-.3):la);line(g,[[-124,y+28],[126,y+28]],2.5,INK)}
 P(g,poly([[-130,180],[-60,140],[-34,470],[-136,470]]),'rgba(20,10,30,.35)',null);
 // 襟と喉輪
 P(g,q=>{q.moveTo(-64,138);q.quadraticCurveTo(0,190,66,134);q.lineTo(58,172);q.quadraticCurveTo(0,232,-62,178)},shade(ar,-.3),INK,3);line(g,[[-56,164],[0,204],[56,160]],4,'#d9ae4a');
 for(const s of[-1,1]){g.save();g.translate(s*138,172);g.rotate(s*-.12);P(g,q=>q.roundRect(-52,-26,104,228,10),ar,INK,4);for(let i=0;i<6;i++){const y=-16+i*36;P(g,q=>q.rect(-48,y,96,24),s<0?shade(ar,-.3):shade(ar,.06),null);for(let x=-40;x<46;x+=13)line(g,[[x,y+3],[x,y+21]],5,s<0?shade(la,-.35):la);line(g,[[-52,y+29],[52,y+29]],2.5,INK)}line(g,[[-46,-20],[46,-20]],5,'#d9ae4a');g.restore()}
 if(c.jin){for(const s of[-1,1]){P(g,q=>{q.moveTo(s*52,122);q.bezierCurveTo(s*118,128,s*170,150,s*196,186);q.lineTo(s*214,470);q.lineTo(s*52,470);q.quadraticCurveTo(s*86,280,s*30,150)},s<0?shade(c.jin,-.22):c.jin,INK,4);P(g,q=>{q.moveTo(s*52,122);q.lineTo(s*74,128);q.quadraticCurveTo(s*118,280,s*88,470);q.lineTo(s*52,470);q.quadraticCurveTo(s*86,280,s*30,150)},s<0?shade(c.trim,-.15):c.trim,INK,3)}
  if(c.hood)for(const [x,y,r,s] of[[146,230,-.3,1],[-150,300,.4,1],[160,380,.2,.9],[-140,190,-.2,.7]])butterfly(g,x,y,s*.5,r,0,'#23232f')}
 if(c.beads)for(let i=0;i<15;i++){const u=i/14;P(g,q=>q.arc(lerp(-120,112,u),170+Math.sin(u*3.14)*190,13,0,TAU),'#d9a032',INK,3)}}
function butterfly(g,x,y,s,r,flap,c){g.save();g.translate(x,y);g.rotate(r);g.scale(s*(1-.75*Math.abs(Math.sin(flap))),s);for(const k of[-1,1]){g.save();g.scale(k,1);P(g,q=>{q.moveTo(0,0);q.bezierCurveTo(10,-50,70,-56,64,-14);q.bezierCurveTo(58,10,20,10,0,4);q.bezierCurveTo(20,10,52,26,32,44);q.bezierCurveTo(14,52,2,26,0,8)},c,null);g.restore()}g.restore()}
function eye(g,x,y,dir,w,o,c,ex){g.save();g.translate(x,y);g.scale(dir*w,1);const ang=ex==='angry'||ex==='shout',O=o*(ang?.8:ex==='shock'?1.25:ex==='sad'?.82:1);
 const up=q=>{q.moveTo(-23,6);q.bezierCurveTo(-14,-O+(ang?7:0),10,-O-3,25,-5)},shape=q=>{up(q);q.bezierCurveTo(18,O*.62+4,-8,O*.62+7,-23,6)};
 if(O>3){P(g,shape,'#fdfaf6',null);g.save();g.beginPath();shape(g);g.clip();const ir=ex==='shock'?8:11.5,lx=dir*3/w*.8;
  const q=g.createLinearGradient(0,-O,0,O);q.addColorStop(0,shade(c.eye,-.6));q.addColorStop(.55,c.eye);q.addColorStop(1,shade(c.eye,.45));g.beginPath();g.ellipse(lx,0,ir,ir*1.22,0,0,TAU);g.fillStyle=q;g.fill();g.lineWidth=2;g.strokeStyle=INK;g.stroke();
  P(g,k=>k.ellipse(lx,0,ir*.42,ir*.55,0,0,TAU),c.hood?shade(c.eye,-.35):'#130e16',null);P(g,k=>k.ellipse(lx+dir*4,-5,3.6,4.4,0,0,TAU),'#fff',null);P(g,k=>k.ellipse(lx-dir*4,5,1.8,2,0,0,TAU),'#ffffffcc',null);
  g.fillStyle='rgba(60,40,80,.28)';g.fillRect(-30,-O-8,60,O*.55+6);g.restore();line(g,[[14,O*.55+2],[22,0]],2,INK)}
 P(g,q=>{q.moveTo(-24,7);q.bezierCurveTo(-14,-O+(ang?7:0),10,-O-3,31,-8);q.bezierCurveTo(14,-O-10,-14,-O-5+(ang?6:0),-24,7)},INK,INK,1);line(g,[[-12,-O-6+(ang?4:0)],[8,-O-9],[20,-O-5]],1.6,'rgba(90,50,50,.6)');
 const by=-O-17,iy={angry:11,shout:12,sad:-9,shock:-8,smirk:3}[ex]||2,ty={angry:-3,shout:-4,sad:7,shock:-6}[ex]||0,b=c.brow;
 P(g,q=>{q.moveTo(-23,by+iy+3);q.quadraticCurveTo(4,by-b*.6+iy*.1,33,by+ty+3);q.quadraticCurveTo(6,by+b*.5+iy*.35,-22,by+iy+b)},c.hair,INK,1.6);g.restore()}
function bust(g,c,o={}){const s=o.s||1.7,t=o.t||0,ex=o.ex||'calm',dir=o.dir||1,helm=o.helm!==false&&c.crest,m=o.m||0;
 const bt=(t+c.brow*.7)%3.7,bl=bt<.12?.12:1,f=c.f||1,sk=c.skin,sh=shade(sk,-.24),wv=Math.sin(t*2.2)*6;
 g.save();g.translate(o.x??640,(o.y??300)+Math.sin(t*1.7)*2);g.scale(dir*s,s);
 if(c.hood){ // 白布で顔を覆う
  P(g,q=>{q.moveTo(-70,-40);q.bezierCurveTo(-130,60,-120+wv,160,-150+wv,250);q.lineTo(120+wv*.4,250);q.bezierCurveTo(100,160,96,60,74,-30)},'#cfd0d6',INK,4);if(!o.ho)armorBody(g,c,t);
  P(g,q=>{q.moveTo(-88,40);q.bezierCurveTo(-112,-60,-84,-142,0,-146);q.bezierCurveTo(76,-144,96,-70,82,20);q.bezierCurveTo(86,90,60,140,24,168);q.quadraticCurveTo(-60,176,-96,138);q.quadraticCurveTo(-82,90,-88,40)},'#f6f3ee',INK,4);
  P(g,q=>{q.moveTo(-88,40);q.bezierCurveTo(-112,-60,-84,-142,-20,-145);q.bezierCurveTo(-72,-90,-66,40,-30,168);q.quadraticCurveTo(-60,176,-96,138);q.quadraticCurveTo(-82,90,-88,40)},'#c6c8d2',null);
  P(g,q=>{q.moveTo(-54,-20);q.quadraticCurveTo(10,-46,68,-26);q.quadraticCurveTo(74,6,62,24);q.quadraticCurveTo(10,40,-52,26);q.quadraticCurveTo(-62,0,-54,-20)},sh,INK,3);P(g,q=>{q.moveTo(-50,0);q.lineTo(66,-4);q.quadraticCurveTo(68,10,62,22);q.quadraticCurveTo(10,36,-50,24)},sk,null);
  eye(g,-10,6,-1,1,c.open*bl,c,ex);eye(g,46,4,1,.76,c.open*bl,c,ex);
  for(const a of[[[-52,30],[20,62],[66,34]],[[-60,70],[10,98],[64,66]],[[-70,108],[0,138],[48,112]]])line(g,a,2.5,'#9a9cab');line(g,[[-60,-70],[0,-96],[60,-74]],2.5,'#a8aab6');P(g,q=>{q.moveTo(-88,-52);q.quadraticCurveTo(0,-84,84,-58);q.lineTo(84,-42);q.quadraticCurveTo(0,-66,-90,-34)},'#e2e1e4',INK,2.5);
  g.restore();return}
 if(helm&&c.crest==='midare')for(let i=0;i<13;i++){const a=i/12;P(g,q=>{const x=lerp(-100,86,a);q.moveTo(x-14,-90);q.bezierCurveTo(x-30+wv,0,x*1.25-26+wv,90,x*1.35+wv*1.6,170+hs(i)*50);q.bezierCurveTo(x*1.2+20,80,x+22,0,x+16,-90)},i%2?'#a3401f':'#7f2c18',INK,2)}
 if(!helm&&c.hs==='pony')P(g,q=>{q.moveTo(-40,-130);q.bezierCurveTo(-150,-170,-170+wv,-20,-142+wv*2,120);q.bezierCurveTo(-130+wv,60,-110,20,-76,0)},shade(c.hair,-.2),INK,3.5);
 if(helm)crestBack(g,c,t);
 if(!o.ho)armorBody(g,c,t);
 if(helm)for(let i=3;i>=0;i--){const y=-34+i*30,w=92+i*13;P(g,q=>{q.moveTo(-w+8,y-8);q.lineTo(w-22,y-8);q.lineTo(w-10,y+32);q.quadraticCurveTo(0,y+50,-w,y+34)},shade(c.ar,-.35),INK,3);for(let x=-w+12;x<w-20;x+=14)line(g,[[x,y+10],[x,y+30]],5,x<0?shade(c.lace,-.35):c.lace)}
 P(g,q=>{q.moveTo(-42,60);q.lineTo(-46,150);q.quadraticCurveTo(0,186,48,148);q.lineTo(40,70)},sh,INK,3.5);
 const face=q=>{q.moveTo(-66,-60);q.bezierCurveTo(-74*f,-10,-71*f,28,-60*f,54);q.quadraticCurveTo(-36*f,96,12,109);q.quadraticCurveTo(36,109,47*f,86);q.bezierCurveTo(60*f,62,68*f,44,67*f,22);q.quadraticCurveTo(64,4,61,-6);q.bezierCurveTo(69,-30,66,-60,58,-80);q.bezierCurveTo(30,-132,-50,-132,-66,-60)};
 if(!helm||1)P(g,q=>q.ellipse(-70*f,12,13,23,-.15,0,TAU),sk,INK,3);
 P(g,face,sk,INK,4);g.save();g.beginPath();face(g);g.clip();
 P(g,q=>{q.moveTo(-90,-130);q.lineTo(-44,-60);q.bezierCurveTo(-60,0,-46,40,-34,70);q.quadraticCurveTo(0,98,40,104);q.lineTo(20,130);q.lineTo(-100,120)},sh,null);
 if(helm)P(g,q=>{q.moveTo(-90,-130);q.lineTo(90,-130);q.lineTo(90,-34);q.quadraticCurveTo(10,-8,-90,-22)},sh,null);
 if(ex==='shock'){P(g,q=>q.rect(-90,-130,200,105),'rgba(60,70,130,.3)',null);for(let i=0;i<9;i++)line(g,[[-20+i*9,-60],[-20+i*9,-34+i%3*6]],1.6,'rgba(40,40,90,.5)')}
 if(['ukita','hideaki','tadayoshi','toyohisa','naomasa'].some(k=>CH[k]===c)){g.fillStyle='rgba(235,110,90,.2)';g.beginPath();g.ellipse(-24,38,16,7,0,0,TAU);g.ellipse(50,36,10,6,0,0,TAU);g.fill()}g.restore();
 eye(g,-14,8,-1,1,c.open*bl,c,ex);eye(g,43,6,1,.74,c.open*bl,c,ex);
 P(g,q=>{q.moveTo(24,16);q.quadraticCurveTo(34,34,40,44);q.quadraticCurveTo(34,52,24,49)},null,shade(sk,-.5),2.6);P(g,poly([[26,50],[40,45],[32,56]]),sh,null);
 if(c.age>.25){const a=`rgba(90,45,40,${.25+c.age*.45})`;line(g,[[8,48],[-4,62],[-6,74]],2.4,a);line(g,[[48,46],[54,58],[52,68]],2.2,a);line(g,[[-34,28],[-18,33],[0,30]],2,a);if(c.age>.6){line(g,[[-30,-58],[10,-64],[46,-60]],2.2,a);line(g,[[-46,6],[-56,0]],2,a);line(g,[[-46,12],[-58,13]],2,a)}}
 if(c.scar)line(g,[[-40,30],[-22,58]],3.5,'#a85a48');
 const hr=c.hair,my=72;
 if(c.beard==='full'){P(g,q=>{q.moveTo(-60*f,46);q.bezierCurveTo(-50,70,-20,62,0,60);q.quadraticCurveTo(24,52,48,60);q.lineTo(60*f,52);q.bezierCurveTo(62,90,40,126,16,132);q.bezierCurveTo(-20,126,-58,96,-60*f,46)},hr,INK,3);P(g,q=>q.ellipse(22,76,24,11,0,0,TAU),sk,null)}
 if(c.beard==='long')P(g,q=>{q.moveTo(-50*f,62);q.bezierCurveTo(-30,76,0,90,20,90);q.quadraticCurveTo(40,88,54,64);q.bezierCurveTo(60,110,44,170+wv*.5,18+wv,214);q.bezierCurveTo(-10,170,-46,120,-50*f,62)},hr,INK,3),line(g,[[10,110],[16,170]],2.5,shade(hr,-.25)),line(g,[[30,110],[26,160]],2.5,shade(hr,-.25));
 if(c.beard==='goat')P(g,q=>{q.moveTo(4,96);q.quadraticCurveTo(24,90,42,95);q.quadraticCurveTo(38,128,22,136);q.quadraticCurveTo(6,124,4,96)},hr,INK,2.5);
 // 口
 if(m>.05){const w=ex==='shout'?25:17,h=(ex==='shout'?27:13)*m;P(g,q=>{q.moveTo(22-w,my-2);q.quadraticCurveTo(22,my-5,22+w*.85,my-3);q.quadraticCurveTo(22+w*.6,my+h*1.5,22,my+h*1.5);q.quadraticCurveTo(22-w*.8,my+h*1.5,22-w,my-2)},'#5e1620',INK,2.6);if(h>9){P(g,q=>q.ellipse(22,my+h*1.25,w*.5,h*.4,0,0,TAU),'#d4605a',null);P(g,poly([[22-w*.7,my-2],[22+w*.6,my-2],[22+w*.5,my+4],[22-w*.6,my+4]]),'#fff',null)}}
 else{const k={angry:-5,shout:-5,sad:-5,shock:-3,smirk:7}[ex]||1;P(g,q=>{q.moveTo(4,my+(ex==='smirk'?1:0));q.quadraticCurveTo(22,my+k,40,my-(ex==='smirk'?6:0))},null,shade(sk,-.68),3.2)}
 if(['mus','full','long'].includes(c.beard))for(const q0 of[-1,1])P(g,q=>{q.moveTo(24,58);q.quadraticCurveTo(24+q0*16,56,24+q0*(q0<0?30:23),76);q.quadraticCurveTo(24+q0*12,66,24,66)},hr,INK,2);
 if(ex==='shock'||o.sweat)P(g,q=>{const y=((t*.35)%1)*50-26;q.moveTo(-50,y);q.quadraticCurveTo(-60,y+18,-50,y+21);q.quadraticCurveTo(-41,y+18,-50,y)},'#dff2fb',INK,1.6);
 if(helm){
  const H1=shade(c.ar,-.12);
  for(const k of[-1,1])P(g,q=>{const x=k<0?-84:76;q.moveTo(x,-54);q.lineTo(x+k*44,-84);q.quadraticCurveTo(x+k*60,-52,x+k*44,-16);q.lineTo(x,4)},k<0?shade(c.lace,-.3):c.lace,INK,3.5);
  if(c.crest==='shida')P(g,q=>{q.moveTo(-96,-40);q.bezierCurveTo(-140,-130,-70,-178,0,-160);q.bezierCurveTo(80,-182,126,-118,88,-44)},H1,INK,4),P(g,q=>{q.moveTo(20,-150);q.bezierCurveTo(70,-166,104,-124,86,-80);q.bezierCurveTo(70,-130,50,-140,20,-150)},shade(c.ar,.25),null);
  else{P(g,q=>{q.moveTo(-90,-40);q.bezierCurveTo(-94,-130,-50,-168,0,-168);q.bezierCurveTo(54,-168,88,-120,82,-44)},H1,INK,4);P(g,q=>{q.moveTo(-90,-40);q.bezierCurveTo(-94,-130,-50,-168,-14,-167);q.bezierCurveTo(-60,-130,-62,-80,-50,-44)},shade(c.ar,-.45),null);
   for(const x of[-46,-16,44,66])P(g,q=>{q.moveTo(4,-166);q.quadraticCurveTo(x*1.1,-130,x,-50)},null,shade(c.ar,-.6),2.4);P(g,q=>{q.moveTo(24,-154);q.quadraticCurveTo(50,-136,58,-96);q.quadraticCurveTo(40,-130,24,-154)},shade(c.ar,.42),null)}
  if(c.crest==='midare')for(let i=0;i<9;i++)P(g,q=>{const x=-78+i*18;q.moveTo(-6,-166);q.bezierCurveTo(x*1.1,-160,x*1.3,-100,x*1.15,-58+hs(i)*22);q.quadraticCurveTo(x*.8,-110,4,-160)},i%2?'#b84c26':'#93361c',INK,2);
  P(g,q=>{q.moveTo(-92,-46);q.quadraticCurveTo(10,-82,86,-48);q.quadraticCurveTo(96,-30,84,-24);q.quadraticCurveTo(16,-50,-92,-18)},shade(c.ar,-.3),INK,3.5);line(g,[[-88,-24],[-30,-40],[20,-43],[80,-28]],3,'#d9ae4a');
  crestFront(g,c);
  for(const k of[-1,1]){const x=(k<0?-84:76)+k*30;P(g,q=>q.arc(x,-42,9,0,TAU),k<0?'#b57f1e':'#f2c84e',INK,2.2)}
  for(const a of[[[-78,0],[-52,70],[10,122]],[[70,0],[62,70],[22,122]]])P(g,q=>{q.moveTo(...a[0]);q.quadraticCurveTo(...a[1],...a[2])},null,INK,10),P(g,q=>{q.moveTo(...a[0]);q.quadraticCurveTo(...a[1],...a[2])},null,'#e6dcc8',6);P(g,q=>q.ellipse(16,126,10,8,0,0,TAU),'#e6dcc8',INK,2.5)
 }else if(c.hs==='mage'){
  P(g,q=>{q.moveTo(-84,20);q.bezierCurveTo(-98,-70,-70,-120,-30,-126);q.bezierCurveTo(-52,-90,-44,-50,-58,-28);q.quadraticCurveTo(-62,0,-72,14)},hr,INK,3.5);P(g,q=>{q.moveTo(66,-4);q.bezierCurveTo(78,-60,62,-100,40,-116);q.bezierCurveTo(54,-90,52,-50,62,-26)},hr,INK,3);
  P(g,q=>{q.moveTo(-34,-122);q.quadraticCurveTo(4,-138,42,-114);q.quadraticCurveTo(46,-92,44,-76);q.quadraticCurveTo(0,-96,-44,-74)},shade(sk,-.12),null);
  P(g,q=>{q.moveTo(-60,-112);q.bezierCurveTo(-70,-160,-20,-176,22,-152);q.quadraticCurveTo(32,-142,20,-136);q.bezierCurveTo(-10,-150,-30,-140,-34,-116)},hr,INK,3.5);line(g,[[-50,-142],[-34,-124]],6,'#f0e6d0')
 }else{
  P(g,q=>{q.moveTo(-86,30);q.bezierCurveTo(-112,-90,-60,-150,0,-148);q.bezierCurveTo(66,-148,90,-90,74,16);q.lineTo(62,-30);q.lineTo(52,-2);q.lineTo(40,-52);q.lineTo(22,-16);q.lineTo(8,-60);q.lineTo(-18,-18);q.lineTo(-34,-58);q.lineTo(-52,2);q.lineTo(-64,-16);q.lineTo(-72,50)},hr,INK,3.5);P(g,q=>{q.moveTo(-50,-108);q.quadraticCurveTo(0,-134,52,-104);q.quadraticCurveTo(0,-120,-46,-94)},shade(hr,.35),null);line(g,[[-58,-134],[-44,-116]],9,c.lace)}
 g.restore()}
