// 効果音・環境音・音楽はすべて合成(音源ファイルなし)
const AU={ctx:null,on:true,vol:.8,amb:{},mood:'',next:0,step:0,
 init(){if(this.ctx)return this.ctx.resume();const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=this.ctx=new C();c.resume?.();const cp=c.createDynamicsCompressor();cp.threshold.value=-16;cp.ratio.value=5;this.out=c.createGain();this.out.gain.value=this.on?this.vol:0;this.out.connect(cp).connect(c.destination);
  this.mus=c.createGain();this.mus.gain.value=.5;this.mus.connect(this.out);const rv=c.createConvolver(),n=c.sampleRate*1.8,b=c.createBuffer(2,n,c.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3)}rv.buffer=b;this.rev=c.createGain();this.rev.gain.value=.28;this.rev.connect(rv).connect(this.out);this.mus.connect(this.rev);
  const nb=this.nb=c.createBuffer(1,c.sampleRate*3,c.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const loop=(type,f,q,rate=1)=>{const s=c.createBufferSource();s.buffer=nb;s.loop=true;s.playbackRate.value=rate;const fl=c.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=c.createGain();g.gain.value=0;s.connect(fl).connect(g).connect(this.out);s.start();return g};
  this.amb={rain:loop('highpass',2400,.4),wind:loop('bandpass',320,.9,.6),roar:loop('bandpass',640,1.1,.5)}},
 noise(t,dur,type,f0,f1,v,to){const c=this.ctx,s=c.createBufferSource();s.buffer=this.nb;const fl=c.createBiquadFilter();fl.type=type;fl.frequency.setValueAtTime(f0,t);fl.frequency.exponentialRampToValueAtTime(f1,t+dur);const g=c.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(fl).connect(g);g.connect(to||this.out);g.connect(this.rev);s.start(t,Math.random()*2,dur)},
 tone(t,dur,type,f0,f1,v,to,at=.004){const c=this.ctx,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0008,t+dur);o.connect(g).connect(to||this.out);o.start(t);o.stop(t+dur+.05)},
 taiko(t,v=.8,f=78,to){this.tone(t,.55,'sine',f*1.7,f*.6,v,to);this.noise(t,.07,'lowpass',900,200,v*.5,to)},
 pluck(t,f,v=.2){this.tone(t,1.5,'triangle',f,f*.997,v,this.mus);this.tone(t,.35,'sawtooth',f*2.003,f*2,v*.22,this.mus)},
 fx(n){if(!this.ctx||!this.on)return;const t=this.ctx.currentTime+.01,R=Math.random;
  if(n==='gun'){this.noise(t,.28,'lowpass',5200,260,1);this.tone(t,.2,'sine',170,50,.7)}
  if(n==='volley')for(let i=0;i<11;i++){const q=t+R()*.34;this.noise(q,.2+R()*.12,'lowpass',3600+R()*2400,300,.34);this.tone(q,.16,'sine',150,48,.22)}
  if(n==='cannon'){this.noise(t,1.5,'lowpass',2400,60,1.2);this.tone(t,1.1,'sine',110,26,1.1)}
  if(n==='slam'){this.taiko(t,1,70);this.noise(t,.5,'lowpass',1400,90,.5)}
  if(n==='taiko'){this.taiko(t,.85,84);this.taiko(t+.2,.5,96)}
  if(n==='clash')for(const f of[2130,3170,4460,5890])this.tone(t+R()*.03,.5+R()*.4,'square',f*(1+R()*.03),f,.035),this.noise(t,.06,'highpass',4200,3000,.1);
  if(n==='slash')this.noise(t,.2,'bandpass',900,5200,.9);
  if(n==='thud'){this.noise(t,.16,'lowpass',1500,120,.9);this.tone(t,.22,'sine',120,42,.9);this.noise(t+.03,.12,'bandpass',3000,1500,.22)}
  if(n==='wood')for(let i=0;i<6;i++){const q=t+R()*.09;this.tone(q,.09,'triangle',420+R()*420,260,.3);this.noise(q,.05,'bandpass',1700+R()*900,900,.5)}
  if(n==='click'){this.noise(t,.04,'highpass',2600,1800,.5);this.tone(t,.05,'square',1500,700,.06)}
  if(n==='whistle')this.tone(t,.5,'sine',2100,520,.09);
  if(n==='arrows')for(let i=0;i<14;i++){const q=t+R()*.7;this.noise(q,.11,'bandpass',4200,1500,.16);this.noise(q+.11,.05,'lowpass',900,200,.3)}
  if(n==='rumble'){this.noise(t,3,'lowpass',150,70,.9)}
  if(n==='hoof')for(let i=0;i<12;i++)this.noise(t+i*.11+(i%3)*.018,.07,'bandpass',260+R()*160,120,.75);
  if(n==='thunder')this.noise(t,2.6,'lowpass',420,45,1);
  if(n==='bell')for(const [f,v] of[[131,.35],[196.5,.16],[329,.1],[472,.05]])this.tone(t,5,'sine',f,f*.998,v,null,.01);
  if(n==='shout')for(let i=0;i<9;i++){const c=this.ctx,o=c.createOscillator(),g=c.createGain(),q=t+R()*.25,f=130+R()*130,b=c.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(f*.85,q);o.frequency.linearRampToValueAtTime(f*1.3,q+.35);o.frequency.linearRampToValueAtTime(f,q+1.5);b.type='bandpass';b.frequency.value=720+R()*340;b.Q.value=2.4;g.gain.setValueAtTime(0,q);g.gain.linearRampToValueAtTime(.085,q+.2);g.gain.linearRampToValueAtTime(0,q+1.6);o.connect(b).connect(g);g.connect(this.out);g.connect(this.rev);o.start(q);o.stop(q+1.7)}
  if(n==='horn'){const c=this.ctx,b=c.createBiquadFilter(),g=c.createGain();b.type='lowpass';b.frequency.value=900;b.Q.value=3;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.2,t+.25);g.gain.setValueAtTime(.2,t+1.7);g.gain.linearRampToValueAtTime(0,t+2.5);for(const k of[1,1.006,2.01]){const o=c.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(196*k,t);o.frequency.setValueAtTime(196*k,t+.6);o.frequency.linearRampToValueAtTime(294*k,t+.85);o.frequency.setValueAtTime(294*k,t+1.8);o.frequency.linearRampToValueAtTime(262*k,t+2.5);o.connect(b);o.start(t);o.stop(t+2.6)}b.connect(g);g.connect(this.out);g.connect(this.rev)}},
 // 陰旋法による簡易な伴奏
 music(mood){const c=this.ctx;if(!c)return;if(this.next<c.currentTime)this.next=c.currentTime+.05;const S=[0,1,5,7,8,12,13,17,19,20],F=n=>146.83*Math.pow(2,S[(n+10)%10]/12);
  const spd={calm:.42,tense:.3,battle:.175,sad:.5,hero:.23}[mood]||.4;while(this.next<c.currentTime+.25){const t=this.next,i=this.step++,b=i%16,r=hs(Math.floor(i/16)*3+b);
   if(mood==='calm'||mood==='sad'){if([0,3,6,8,11,14].includes(b)&&r>.2)this.pluck(t,F(Math.floor(r*9)),.17);if(b===0)this.tone(t,7,'sine',73.4,73.4,.13,this.mus,1.6);if(mood==='sad'&&b%8===0)this.tone(t,3.6,'triangle',F(5+Math.floor(r*4)),F(4+Math.floor(r*4)),.1,this.mus,.7)}
   if(mood==='tense'){if(b===0||b===3)this.taiko(t,.4,58,this.mus);if(b%4===2&&r>.3)this.pluck(t,F(Math.floor(r*5)),.13);if(b===0)this.tone(t,4.6,'sawtooth',73.4,77,.035,this.mus,1.5)}
   if(mood==='battle'||mood==='hero'){const acc=[1,0,.4,.5,.9,0,.5,.3,1,0,.5,.5,.8,.4,.7,.5][b];if(acc)this.taiko(t,acc*.55,b%4?104:66,this.mus);if(b%2===0&&r>.25)this.pluck(t,F(Math.floor(r*8))*(mood==='hero'?2:1),.15);if(b===0)this.tone(t,2.6,'sawtooth',F([0,2,3,1][Math.floor(i/16)%4])/2,F([0,2,3,1][Math.floor(i/16)%4])/2,.07,this.mus,.1)}
   this.next+=spd}},
 tick(sh,play){if(!this.ctx)return;const t=this.ctx.currentTime;for(const k in this.amb){const v=play&&sh.a?(sh.a[k]||0):0;this.amb[k].gain.setTargetAtTime(v*({rain:.1,wind:.35,roar:.3}[k])*(k==='roar'?.75+.25*Math.sin(t*2.1):1),t,.35)}if(play)this.music(sh.m)},
 set(on){this.on=on;if(this.ctx)this.out.gain.setTargetAtTime(on?this.vol:0,this.ctx.currentTime,.05)}};
