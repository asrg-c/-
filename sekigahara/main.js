{
const $=i=>document.getElementById(i),cv=$('cv'),stage=$('stage');let g=cv.getContext('2d'),T=0,play=false,last=0,rate=1,cur=-1,dirty=true,started=false,low=1,slow=0;
const mmss=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
function size(){const r=stage.getBoundingClientRect();CSSW=r.width||1280;const q=Math.min(1.5,Math.max(.75,CSSW*Math.min(devicePixelRatio||1,2)/W))*low;cv.width=Math.round(W*q);cv.height=Math.round(H*q);dirty=true}
const ro=new ResizeObserver(size);ro.observe(stage);
const at=t=>{let a=0,b=SHOTS.length-1;while(a<b){const m=(a+b+1)>>1;SHOTS[m].at<=t?a=m:b=m-1}return a};
function draw(){const i=at(T),s=SHOTS[i],t=T-s.at,q=cv.width/W;g.setTransform(q,0,0,q,0,0);g.globalAlpha=1;g.fillStyle=INK;g.fillRect(0,0,W,H);g.save();g.beginPath();g.rect(0,0,W,H);g.clip();try{s.v(g,t,s.d,s)}catch(e){console.error(e)}g.restore();
 // 場面の切れ目は暗転、カットの切れ目は短いつなぎ
 const S=SCENES[s.sc],f=Math.max(1-(T-S.at)/.7,1-(S.end-T)/.7);if(f>0){g.fillStyle=`rgba(20,10,16,${cl(f)})`;g.fillRect(0,0,W,H)}
 if(i!==cur){cur=i;const side=Object.values(ARMY).concat([]).find(a=>a.n===s.s),E=['徳川家康','福島正則','井伊直政','松平忠吉','可児才蔵','黒田長政','本多忠勝'].includes(s.s);
  $('who').textContent=s.s||'';$('who').className=E?'e':'w';$('line').textContent=s.l?`「${s.l}」`:s.n||'';$('line').className=s.l?'':'na';$('sub').hidden=!(s.l||s.n);$('kind').textContent=s.k?KIND[s.k]:'';$('kind').className='k'+(s.k||0);
  $('clock').textContent=S.c;$('place').textContent=S.p;$('scn').textContent=S.t;document.querySelectorAll('#chap button').forEach((b,j)=>{b.setAttribute('aria-current',j===s.sc);if(j===s.sc&&play){const p=b.parentNode;p.scrollTo({left:b.offsetLeft-p.clientWidth/2+b.clientWidth/2,behavior:'smooth'})}})}
 $('seek').value=T;$('seek').style.setProperty('--p',T/TOTAL*100+'%');$('time').textContent=mmss(T)+' / '+mmss(TOTAL)}
function frame(n){requestAnimationFrame(frame);const dt=Math.min(.1,(n-last)/1000||0);last=n;const s=SHOTS[at(T)];if(play){slow=dt>.045&&dt<.1?slow+1:Math.max(0,slow-.5);if(slow>40&&low>.55){low-=.2;slow=0;size()}const a=T;T=Math.min(TOTAL-.01,T+dt*rate);for(const q of SHOTS)if(q.fx&&q.at<=T&&q.at+q.d>=a)for(const [o,f] of q.fx)if(q.at+o>=a&&q.at+o<T)AU.fx(f);if(T>=TOTAL-.02)setPlay(false);dirty=true}AU.tick(s,play&&AU.on);if(dirty){dirty=false;draw()}}
function setPlay(v){if(v){if(T>=TOTAL-.05)T=0;AU.init();if(!started){started=true;T=0;stage.classList.add('on')}}play=v;cur=-1;dirty=true;$('pp').textContent=v?'一時停止':'再生';$('pp').setAttribute('aria-pressed',v)}
const go=t=>{T=cl(t,0,TOTAL-.02);cur=-1;dirty=true;if(!started){started=true;stage.classList.add('on')}};
const shot=d=>{const i=at(T);go(SHOTS[cl(d<0&&T-SHOTS[i].at>1.5?i:i+d,0,SHOTS.length-1)].at+.001)};
$('chap').innerHTML=SCENES.map((S,i)=>`<button id="ch-${S.id}" type="button"><b>${S.t}</b><span>${S.c}</span></button>`).join('');
$('chap').onclick=e=>{const b=e.target.closest('button');if(b){go(SCENES[[...b.parentNode.children].indexOf(b)].at+.01);setPlay(true)}};
$('seek').max=TOTAL;$('seek').oninput=e=>go(+e.target.value);$('start').onclick=()=>setPlay(true);$('pp').onclick=()=>setPlay(!play);cv.onclick=()=>setPlay(!play);$('prev').onclick=()=>shot(-1);$('nextc').onclick=()=>shot(1);
$('rate').onchange=e=>rate=+e.target.value;$('snd').onclick=()=>{AU.set(!AU.on);$('snd').textContent=AU.on?'音あり':'音なし';$('snd').setAttribute('aria-pressed',AU.on)};
$('full').onclick=()=>{const t=$('theater');try{if(document.fullscreenElement)document.exitFullscreen();else (t.requestFullscreen?.()||Promise.reject()).catch(()=>{$('full').hidden=true})}catch{$('full').hidden=true}};
document.addEventListener('keydown',e=>{if(/INPUT|SELECT|BUTTON|SUMMARY|A/.test(e.target.tagName)&&e.key===' ')return;if(e.target.tagName==='SELECT'||e.target.tagName==='INPUT')return;if(e.key===' '){e.preventDefault();setPlay(!play)}if(e.key==='ArrowRight'){e.preventDefault();shot(1)}if(e.key==='ArrowLeft'){e.preventDefault();shot(-1)}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&play)setPlay(false)});
// 陣立て
const ORD=[['w','西軍',[['総大将','毛利輝元（大坂城にあり、戦場には不在）',0],['事実上の主導','石田三成',6000,'笹尾山。島左近・蒲生頼郷が前備え'],['主力','宇喜多秀家',17000,'天満山。先手は明石全登'],['','小西行長',4000,'天満山の北'],['独立した備え','島津義弘・豊久',1500,'小池村。積極的には戦わず'],['南の支え','大谷吉継・平塚為広・戸田勝成ほか',5000,'山中村。吉勝・木下頼継らを含む'],['寝返り','小早川秀秋',15600,'松尾山'],['寝返り','脇坂・朽木・小川・赤座',4290,'松尾山の麓'],['不戦','毛利秀元・吉川広家ほか',27900,'南宮山。安国寺・長束・長宗我部を含む']]],
['e','東軍',[['総大将','徳川家康',30000,'桃配山から陣場野へ'],['先鋒','福島正則',6000,'宇喜多隊に対する'],['軍監・目付','井伊直政・松平忠吉',6600,'最初に仕掛けたとされる'],['軍監・目付','本多忠勝',500,'遊軍として各所を支える'],['右翼','黒田長政・竹中重門',5400,'丸山。石田隊に対する'],['右翼','細川・加藤・田中・筒井',13850,'石田・島津隊に対する'],['左翼','藤堂高虎・京極高知',5490,'大谷隊に対する'],['後詰','織田有楽・寺沢・生駒・金森・古田',6840,'中央から加勢'],['南宮山の抑え','池田・浅野・山内・有馬',14000,'毛利勢に備える']]]];
$('ord').innerHTML=ORD.map(([c,n,a])=>`<section class="${c}"><h3>${n}</h3>${a.map(([r,m,k,x])=>`<div class="u"><div class="t"><b>${m}</b><span>${r}</span></div>${k?`<div class="b"><i style="width:${k/300}%"></i><em>約${k.toLocaleString()}</em></div><p>${x}</p>`:''}</div>`).join('')}</section>`).join('');
// 筆文字はキャンバスで使う字をまとめて先に読み込む
const all=[...new Set(JSON.stringify(SCENES.map(S=>S.s.map(q=>q[1])))+document.body.textContent+V_TEXT())].join('');
function V_TEXT(){return Object.values(CH).map(c=>c.n).join('')+Object.values(U).map(u=>u[4]).join('')+Object.values(ARMY).map(a=>a.m).join('')+STORY_TEXT}
if(document.fonts){Promise.all([document.fonts.load('40px "Yuji Boku"',all),document.fonts.load('600 30px "Shippori Mincho B1"',all),document.fonts.load('700 30px "Shippori Mincho B1"',all)]).then(()=>{SPR.clear();HK.clear();dirty=true},()=>{})}
window.__go=go;window.__n=SHOTS.length;
const boot=d=>{size();if(d&&d.t>1){go(d.t)}else{T=3;dirty=true}requestAnimationFrame(frame)};
window.claude?.hot?.snapshot?.(()=>({t:started?T:0}));if(window.claude?.hot?.ready)window.claude.hot.ready(boot);else boot(window.claude?.hot?.data);
}
