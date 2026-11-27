/* Reference reveal/evolution/settlement timelines, independent of save/economy. */
(() => {
  'use strict';
  const C=KaikaFXConfig, TAU=Math.PI*2, clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
  const lerp=(a,b,k)=>a+(b-a)*k, smooth=k=>k*k*(3-2*k), out=k=>1-(1-k)**3;
  const scriptURL=document.currentScript.src, soundBase=new URL('sounds/',scriptURL),soundVersion='coin-collect-2';
  let enabled=true;try{enabled=localStorage.getItem('kaika.fx.sound')!=='0';}catch{}
  const soundGroup=name=>name.startsWith('slash_')?'swish':name.startsWith('pack_hit_')?'impact':name.startsWith('weapon_')?'hit':name.startsWith('pack_open_')?'open':name.startsWith('coin_burst')?'coinBurst':name==='coin_fly'?'coinFlight':name.startsWith('coin_')?'coin':/^flip_r|^reveal_ding/.test(name)?'reveal':name.startsWith('charge_')?'charge':/^ui_|^card_|^info_/.test(name)?'ui':'notice';
  const soundLimits={swish:{gap:100,voices:2,priority:1},impact:{gap:65,voices:3,priority:1},hit:{gap:70,voices:3,priority:2},open:{gap:90,voices:3,priority:2},coinBurst:{gap:180,voices:2,priority:3},coinFlight:{gap:200,voices:1,priority:2},coin:{gap:80,voices:3,priority:5},ui:{gap:35,voices:3,priority:2},reveal:{gap:80,voices:3,priority:4},charge:{gap:70,voices:2,priority:3},notice:{gap:120,voices:2,priority:10}};
  const preloadNames=new Set(['coin_burst','coin_burst_big','coin_fly',...Array.from({length:5},(_,i)=>'coin_'+(i+1)+'_one'),'launch_enter','round_start','frenzy_on','time_up','ui_tap','ui_hover','ui_main','ui_deny','ui_toggle','card_fly','card_land','charge_step','charge_drone','reveal_ding','evo_big','level_up',...Array.from({length:3},(_,i)=>'slash_'+(i+1)),...Array.from({length:3},(_,i)=>'pack_hit_'+(i+1)),...Array.from({length:3},(_,i)=>'pack_open_'+(i+1)),...Array.from({length:6},(_,i)=>'flip_r'+i),...['reverse','silk','jump','katana','finisher','snake'].map(w=>'weapon_'+w)]);
  const Sound={enabled,context:null,master:null,buffers:new Map(),pending:new Map(),active:new Map(),recent:new Map(),nameEpoch:new Map(),epoch:0,serial:0,maxVoices:16,
    set(on){this.enabled=!!on;try{localStorage.setItem('kaika.fx.sound',on?'1':'0');}catch{}if(on){this.unlock();this.preload();}else this.stopAll();document.dispatchEvent(new CustomEvent('kaika:sound',{detail:{enabled:this.enabled}}));},
    unlock(){
      if(!this.enabled||document.hidden)return;
      try{
        if(!this.context){
          const ctx=new (window.AudioContext||window.webkitAudioContext)();this.context=ctx;
          const master=ctx.createGain(),compressor=ctx.createDynamicsCompressor();master.gain.value=.7;
          compressor.threshold.value=-14;compressor.knee.value=16;compressor.ratio.value=6;compressor.attack.value=.003;compressor.release.value=.12;
          master.connect(compressor);compressor.connect(ctx.destination);this.master=master;
        }
        if(this.context.state==='suspended'||this.context.state==='interrupted')return this.context.resume().catch(()=>{});
      }catch{}
    },
    async load(name){
      if(!/^[a-z][a-z0-9_]*$/.test(name))return null;
      if(this.buffers.has(name))return this.buffers.get(name);
      if(!this.context)return null;
      if(!this.pending.has(name)){
        const url=new URL(name+'.wav',soundBase);url.searchParams.set('v',soundVersion);
        const request=fetch(url).then(r=>{if(!r.ok)throw Error(name);return r.arrayBuffer();}).then(b=>this.context.decodeAudioData(b)).then(b=>{this.buffers.set(name,b);return b;}).catch(()=>null).finally(()=>this.pending.delete(name));
        this.pending.set(name,request);
      }
      return this.pending.get(name);
    },
    async play(name,db=-2,pitch=1){
      if(!this.enabled||document.hidden||!Number.isFinite(db)||!Number.isFinite(pitch))return false;
      const resumed=this.unlock(),ctx=this.context;if(!ctx||!this.master)return false;
      const stamp=performance.now(),epoch=this.epoch,nameEpoch=this.nameEpoch.get(name)||0,group=soundGroup(name),limit=soundLimits[group],key=group==='reveal'?name:group;
      if(stamp-(this.recent.get(key)??-Infinity)<limit.gap)return false;
      // Reserve before awaiting decoding so a cold-cache burst cannot all pass the gate.
      this.recent.set(key,stamp);
      const b=await this.load(name);
      if(resumed)await resumed;
      if(!b||!this.enabled||document.hidden||epoch!==this.epoch||nameEpoch!==(this.nameEpoch.get(name)||0)||performance.now()-stamp>250||ctx.state!=='running')return false;
      const priority=group==='reveal'?4+Number(name.match(/^flip_r([0-5])$/)?.[1]||0):name==='weapon_finisher'?6:limit.priority;
      const siblings=[...this.active.values()].filter(v=>v.group===group).sort((a,b)=>a.priority-b.priority);
      if(siblings.length>=limit.voices){if(siblings[0].priority>priority)return false;this.retire(siblings[0]);}
      if(this.active.size>=this.maxVoices){
        const victim=[...this.active.values()].sort((a,b)=>a.priority-b.priority).find(v=>v.priority<=priority);
        if(!victim)return false;this.retire(victim);
      }
      const src=ctx.createBufferSource(),gain=ctx.createGain(),id=++this.serial;
      src.buffer=b;src.playbackRate.value=clamp(pitch,.65,1.5);gain.gain.value=clamp(10**(db/20),0,1);
      const voice={id,name,group,priority,src,gain};
      src.connect(gain);gain.connect(this.master);
      src.onended=()=>{this.active.delete(id);src.disconnect();gain.disconnect();};
      this.active.set(id,voice);
      try{src.start();return true;}catch{this.active.delete(id);src.disconnect();gain.disconnect();return false;}
    },
    retire(voice){
      this.active.delete(voice.id);
      try{const now=this.context.currentTime;voice.gain.gain.cancelScheduledValues(now);voice.gain.gain.setValueAtTime(voice.gain.gain.value,now);voice.gain.gain.linearRampToValueAtTime(0,now+.008);voice.src.stop(now+.009);}catch{}
    },
    stop(name){this.nameEpoch.set(name,(this.nameEpoch.get(name)||0)+1);for(const v of [...this.active.values()])if(v.name===name)this.retire(v);},
    stopAll(){this.epoch++;this.recent.clear();for(const v of [...this.active.values()])this.retire(v);},
    preload(){
      this.unlock();if(!this.context||!this.enabled||document.hidden)return;
      for(const n of preloadNames){if(this.buffers.has(n)){preloadNames.delete(n);continue;}if(!this.pending.has(n))this.load(n).then(buffer=>{if(buffer)preloadNames.delete(n);});}
    }
  };
  document.addEventListener('pointerdown',()=>Sound.preload(),{capture:true});
  document.addEventListener('keydown',()=>Sound.preload(),{capture:true});
  document.addEventListener('touchend',()=>Sound.preload(),{capture:true,passive:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){Sound.stopAll();Sound.context?.suspend().catch(()=>{});}});
  addEventListener('pagehide',()=>Sound.stopAll());
  class Stage {
    constructor(parent=null){
      this.embedded=!!parent;this.dialog=document.createElement(parent?'div':'dialog');this.dialog.className='kk-stage'+(parent?' kk-embedded-stage':'');this.dialog.setAttribute('aria-label','卡牌演出');
      this.dialog.innerHTML='<canvas class="kk-stage-back" aria-hidden="true"></canvas><div class="kk-stage-content"><h2 class="kk-stage-title"></h2><div class="kk-stage-card"></div><p class="kk-stage-result" aria-live="polite"></p><div class="kk-stage-actions"><button class="kk-primary kk-stage-confirm" hidden>收下</button><button class="kk-stage-skip">加速演出</button></div></div><canvas class="kk-stage-front" aria-hidden="true"></canvas><button class="kk-stage-close" aria-label="关闭演出">×</button>';
      (parent||document.body).append(this.dialog);this.back=this.dialog.querySelector('.kk-stage-back');this.front=this.dialog.querySelector('.kk-stage-front');this.bc=this.back.getContext('2d',globalThis.KaikaRuntime?.canvas2D);this.fc=this.front.getContext('2d',globalThis.KaikaRuntime?.canvas2D);this.holder=this.dialog.querySelector('.kk-stage-card');this.title=this.dialog.querySelector('.kk-stage-title');this.result=this.dialog.querySelector('.kk-stage-result');this.confirm=this.dialog.querySelector('.kk-stage-confirm');this.skip=this.dialog.querySelector('.kk-stage-skip');
      this.abort=new AbortController();const opt={signal:this.abort.signal};for(const c of [this.back,this.front])c.addEventListener('contextrestored',()=>{this.staticFrame=null;const d=Math.min(devicePixelRatio||1,globalThis.KaikaRuntime?.maxDPR||2);c.getContext('2d',globalThis.KaikaRuntime?.canvas2D).setTransform(d,0,0,d,0,0);},opt);this.confirm.addEventListener('click',()=>this.finish(),opt);this.skip.addEventListener('click',()=>{this.fast=true;this.skip.textContent='加速中';},opt);this.dialog.querySelector('.kk-stage-close').addEventListener('click',()=>this.finish(),opt);this.dialog.addEventListener('cancel',e=>{e.preventDefault();this.finish();},opt);
      this.parts=[];this.rings=[];this.dim=0;this.rays=0;this.leak=0;this.flash=0;this.shake=0;this.time=0;this.rarity=0;this.fast=false;this.cancelled=false;this.running=false;this.raf=0;
      document.addEventListener('kaika:viewport',()=>{if(this.card&&!this.cancelled)this.resize();},opt);
    }
    open(model){this.rarity=clamp(model.rarity||0,0,5);this.card=new KaikaCard(this.holder,{...model,materialTime:undefined,interactive:false,ambient:false});if(!this.embedded)this.dialog.showModal();this.resize();if(!this.embedded)this.dialog.querySelector('.kk-stage-close').focus({preventScroll:true});this.last=performance.now();this.loop(this.last);}
    resize(){this.staticFrame=null;const r=this.dialog.getBoundingClientRect();this.width=r.width;this.height=r.height;const d=Math.min(devicePixelRatio||1,globalThis.KaikaRuntime?.maxDPR||2);for(const c of [this.front,this.back]){c.width=Math.round(r.width*d);c.height=Math.round(r.height*d);c.getContext('2d',globalThis.KaikaRuntime?.canvas2D).setTransform(d,0,0,d,0,0);}this.zoom=this.holder.clientWidth/552;}
    center(){const a=this.holder.getBoundingClientRect(),b=this.dialog.getBoundingClientRect();return{x:a.left-b.left+a.width/2,y:a.top-b.top+a.height/2};}
    loop(now){if(this.cancelled)return;let dt=Math.min(.05,Math.max(0,(now-this.last)/1000));this.last=now;if(document.hidden)dt=0;this.time+=dt;this.update(dt);this.draw();this.raf=requestAnimationFrame(t=>this.loop(t));}
    update(dt){for(const p of this.parts){p.t+=dt;const drag=.06**dt;p.vx*=drag;p.vy*=drag;p.vy+=(p.gravity??420)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;}this.parts=this.parts.filter(p=>p.t<p.life);for(const r of this.rings)r.k+=dt*r.speed;this.rings=this.rings.filter(r=>r.k<1);this.flash=Math.max(0,this.flash-dt*3.2);this.shake*=.004**dt;const a=this.shake*this.zoom;if(a>.1)this.holder.style.translate=`${Math.round((Math.random()*2-1)*a)}px ${Math.round((Math.random()*2-1)*a)}px`;else this.holder.style.translate='';}
    poly(i=0){return `hsl(${(this.time*.25+i)*360%360} 55% 75%)`;}
    sparks(n,color,speed=380,edge=true){const c=this.center(),z=this.zoom;for(let i=0;i<n;i++){const a=Math.random()*TAU,v=speed*(.45+Math.random()*.55)*z;this.parts.push({x:c.x+(edge?Math.cos(a)*552*.42*z:0),y:c.y+(edge?Math.sin(a)*756*.42*z:0),vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,life:.35+Math.random()*.4,size:(Math.random()<.7?2:3)*3*z,color:this.rarity===5?this.poly(i/n):color});}}
    draw(){const still=this.rays<=.01&&!this.rings.length&&!this.parts.length&&this.flash<=0,key=still?`${this.width}:${this.height}:${this.dim}`:null;if(still&&this.staticFrame===key)return;this.staticFrame=key;const w=this.width,h=this.height,b=this.bc,f=this.fc,c=this.center(),r=this.rarity,z=this.zoom;for(const ctx of [b,f])ctx.clearRect(0,0,w,h);b.fillStyle=`rgba(5,8,13,${this.dim})`;b.fillRect(0,0,w,h);
      if(this.rays>.01){const n=10+2*r;for(let i=0;i<n;i++){const a=this.time*(.35+.05*r)+TAU*i/n,wide=.09+.04*this.leak,rad=Math.max(w,h);b.fillStyle=r===5?this.poly(i/n):C.colors[r];b.globalAlpha=this.rays*(i%2===0?.32:.16);b.beginPath();b.moveTo(c.x,c.y);b.lineTo(c.x+Math.cos(a-wide)*rad,c.y+Math.sin(a-wide)*rad);b.lineTo(c.x+Math.cos(a+wide)*rad,c.y+Math.sin(a+wide)*rad);b.fill();}b.globalAlpha=1;}
      for(const ring of this.rings){if(ring.k<0)continue;f.globalAlpha=(1-ring.k)*.9;f.strokeStyle=ring.color;f.lineWidth=Math.max(1,6*z*(1-ring.k));f.beginPath();f.arc(c.x,c.y,lerp(30,550,ring.k)*z,0,TAU);f.stroke();}f.globalAlpha=1;
      for(const p of this.parts){f.globalAlpha=(1-p.t/p.life);f.fillStyle=p.color;const size=Math.max(1,Math.round(p.size));f.fillRect(Math.round(p.x/Math.max(1,3*z))*Math.max(1,3*z),Math.round(p.y/Math.max(1,3*z))*Math.max(1,3*z),size,size);}f.globalAlpha=1;
      if(this.flash>0){f.fillStyle=this.flashColor||'#fff';f.globalAlpha=this.flash;f.fillRect(0,0,w,h);f.globalAlpha=1;}
    }
    async anim(seconds,fn){if(this.cancelled)throw new DOMException('Closed','AbortError');const duration=seconds;let start=performance.now();return new Promise((resolve,reject)=>{let elapsed=0,last=start;const frame=now=>{if(this.cancelled){reject(new DOMException('Closed','AbortError'));return;}if(!document.hidden)elapsed+=Math.max(0,now-last)/1000*(this.fast?1/.3:1);last=now;const k=duration<=0?1:Math.min(1,elapsed/duration);fn(k);if(k>=1)resolve();else requestAnimationFrame(frame);};frame(start);});}
    wait(seconds){return this.anim(seconds,()=>{});}
    impact(){const r=this.rarity,p=C.reveal;globalThis.PackHaptics?.play('reveal',{quality:r});this.flash=p.flash[r]*(this.fast?.5:1);this.flashColor=r===5?this.poly():'#fff';if(r>=1)this.rings.push({k:0,color:C.colors[r],speed:2.6});if(r>=4&&!this.fast)this.rings.push({k:-.18,color:C.palette.gold,speed:2});if(r===5&&!this.fast)for(let i=0;i<4;i++)this.rings.push({k:-.08*(i+1),color:this.poly(i/4),speed:1.8});this.shake=p.shake[r]*(this.fast?.4:1);this.sparks(this.fast?Math.floor(p.sparks[r]/3):p.sparks[r],C.colors[r],380+70*r);if(r>=2)this.sparks(6+4*r,'#ffffe6',520+60*r);Sound.stop('charge_drone');Sound.play('flip_r'+r,this.fast?-4:0);}
    async reveal(){const r=this.rarity,p=C.reveal,s=this.card.state;this.title.textContent=this.embedded?'翻开卡牌':'撕开卡包';s.faceDown=true;s.flip=Math.PI;s.info=0;
      await this.wait(p.pre[r]);Sound.play('card_fly',-3);await this.anim(.29,k=>{const q=out(k);s.y=(1-q)*-p.drop[r];s.rotation=(1-q)*-.12;s.sx=s.sy=lerp(.88,1,q);});Sound.play('card_land',-2);
      if(r>=1){let tick=0;if(r>=3)Sound.play('charge_drone',-2+1.5*(r-3),.92+.06*(r-3));await this.anim(p.charge[r],k=>{const q=smooth(k),wave=.5-.5*Math.cos(k*p.pulses[r]*TAU);this.leak=clamp(k**1.3*(.55+.45*wave));this.rays=this.leak*(r<3?.5:1);this.dim=q*(r<3?0:.25+.08*(r-3));s.y=-q*(10+4*r);s.rotation=-.035*q*Math.min(r,3);s.sx=s.sy=1+.04*q;const at=Math.floor(k*p.pulses[r]+.5);if(at>tick&&at<=p.pulses[r]){tick=at;Sound.play('charge_step',-6+1.5*at,C.pitch[Math.min(at-1+Math.max(0,4-p.pulses[r]),5)]*(.94+.03*r));this.sparks(4+2*at+r,C.colors[r],200+40*at);}});}
      await this.anim(.07+.01*r,k=>{s.sx=lerp(1.04,1.1,k);s.sy=lerp(1.04,.9,k);this.leak=lerp(this.leak,1,k);});
      const fd=p.flip[r],rot=s.rotation,xs=s.sx,ys=s.sy,y=s.y;s.faceDown=false;await this.anim(fd*.45,k=>{let q=k*k;s.flip=Math.PI*(1-.5*q);s.rotation=lerp(rot,0,q);s.sx=lerp(xs,1.08,q);s.sy=lerp(ys,1.08,q);s.y=lerp(y,-8,q);});
      s.flip=Math.PI*.42;this.impact();await this.wait(p.stop[r]);this.card.juice(.25,.08);await this.anim(fd*.55,k=>{let q=out(k);s.flip=Math.PI*.42*(1-q);s.sx=s.sy=lerp(1.08,1.12,q);s.y=lerp(-8,0,q);});s.flip=0;
      await this.anim(.26,k=>{s.sx=s.sy=1+.12*(1-k)*Math.cos(k*Math.PI*2.5);s.y=-3*(1-k);this.leak=lerp(this.leak,0,k);this.rays=lerp(this.rays,r>=3?.28:0,k);this.dim=lerp(this.dim,r>=3?.12:0,k);});s.sx=s.sy=1;s.y=0;this.card.juice(.08+.02*r,.02);Sound.play('reveal_ding',-3+.6*r,1+.03*r);
      await this.wait(p.infoAt[r]);this.title.textContent=C.names[r]+' · '+this.card.model.name;await this.anim(.22,k=>{s.info=k;this.result.style.opacity=Math.min(1,k*2);});this.result.textContent=this.card.model.description;Sound.play('info_tick',-2,1.15);
    }
    async evolve(){const e=C.evolution,s=this.card.state,old={...this.card.model};const target=this.next||{...old,level:old.level+1,stage:(old.stage||0)+1};this.title.textContent='正在进化';this.result.textContent='';Sound.play('charge_drone',-4);let tick=0;
      await this.wait(.1);await this.anim(e.charge,k=>{const q=smooth(k);this.leak=clamp(k*1.1);this.rays=Math.max(this.rays,k*.9);this.dim=Math.max(this.dim,q*.45);s.y=-14*q;s.sx=s.sy=1+.05*q;this.shake=1+6*k*k;const at=Math.floor(k*3+.001);if(at>tick&&at<=3){tick=at;Sound.play('charge_step',-6+2*at,C.pitch[at+1]);this.sparks(4+3*at,e.gold,220+60*at);}});
      await this.anim(.1,k=>{s.silhouette=k;});s.silhouette=1;this.flash=.3;Sound.play('evo_big',0);
      let elapsed=0,next=e.gaps[0],i=0,newForm=false;await this.anim(e.alternate,k=>{elapsed=k*e.alternate;if(elapsed>=next&&i<e.gaps.length){i++;next+=e.gaps[i]||1;newForm=!newForm;const stage=newForm?target.stage:old.stage,art=globalThis.PackCardArt&&old.familyId?PackCardArt.visual(old.familyId,stage,old.rarity,!!old.shiny):{};this.card.set({...art,stage});this.card.juice(.05,.02);this.sparks(3,newForm?e.gold:'#fff',320);}s.sx=s.sy=1.05+.05*k;this.shake=3+5*k;this.leak=1;this.rays=.9+.1*k;});
      this.card.set(target);s.silhouette=1;globalThis.PackHaptics?.play('evolve');Sound.stop('charge_drone');this.flash=.8;this.flashColor='#fff2b3';this.shake=9;this.rings.push({k:0,color:'#ffc165',speed:2.4},{k:-.12,color:'#fff2b3',speed:2},{k:-.26,color:e.gold,speed:1.7});this.sparks(34,e.gold,600);this.sparks(18,C.palette.orange,440);this.sparks(10,'#fff',720);this.card.juice(.25,.08);
      await this.anim(e.settle,k=>{s.sx=s.sy=1.1-.1*k+.12*Math.sin(k*Math.PI*3)*(1-k);s.y=lerp(-14,0,k*k);s.silhouette=1-k;this.leak=1-k;});s.silhouette=0;s.sx=s.sy=1;s.y=0;
      this.title.textContent='进化！';this.result.textContent=`Lv.${old.level} → Lv.${target.level}　·　形态 ${old.stage||0} → ${target.stage}`;await this.anim(e.numberRoll,k=>{this.result.textContent=`Lv.${Math.round(lerp(old.level,target.level,1-(1-k)**2))}　·　${target.effect||'技能强化'}`;});Sound.play('reveal_ding',-2,1.25);this.card.juice(.1,.03);this.rays=.6;this.dim=.55;
    }
    async inspect(){this.dialog.querySelector('.kk-stage-close').hidden=true;this.card.model.interactive=true;this.card.model.ambient=this.card.model.materialTime===undefined;this.title.hidden=true;this.result.textContent=this.inspectNote??this.card.model.description;this.result.hidden=!this.result.textContent;this.dim=.12;globalThis.PackCardDetails?.mount(this);}
    async upgrade(){const s=this.card.state,old={...this.card.model},next=this.next||{level:old.level+1};this.title.textContent='升级！';this.rarity=this.card.model.rarity;await this.anim(.5,k=>{this.card.set({level:Math.round(lerp(old.level,next.level,out(k))),progress:k});if(Math.floor(k*8)!==this.lastStep){this.lastStep=Math.floor(k*8);Sound.play('info_tick',-7,1+.7*k);}});this.card.set(next);this.card.juice(.12,.03);this.sparks(22,C.palette.gold,420);Sound.play('reveal_ding',-2,1.12);this.result.textContent=`Lv.${old.level} → Lv.${next.level}，加成提升`;
    }
    async collect(){const s=this.card.state;this.title.textContent='收入图鉴';Sound.play('card_fly',-2,1.15);await this.anim(.34,k=>{let q=smooth(k);s.x=lerp(0,210,q);s.y=lerp(0,-180,q)-Math.sin(k*Math.PI)*90;s.sx=s.sy=lerp(1,.15,q);s.rotation=.2*Math.sin(k*Math.PI);s.opacity=1-q;});this.result.textContent='已收入图鉴';Sound.play('card_land',-2);}
    async sell(){const s=this.card.state;this.title.textContent='出售卡牌';await this.anim(.08,k=>{s.sx=1+.08*k;s.sy=1-.08*k;});Sound.play('ui_danger',-2);this.sparks(30,C.palette.gold,500,false);await this.anim(.2,k=>{s.sx=s.sy=1-.9*out(k);s.rotation=.3*k;s.opacity=1-k;});this.result.textContent='卡牌转为金币';Sound.play('coin_many',-3);}
    async feed(){const s=this.card.state;this.title.textContent='经验融合';Sound.play('card_fly',-2);await this.anim(.26,k=>{s.sx=s.sy=1-.85*smooth(k);s.rotation=.25*Math.sin(k*Math.PI);this.rays=k*.5;});this.sparks(35,C.palette.gold,480,false);this.flash=.35;Sound.play('info_tick',-2,1.3);this.card.set({level:this.card.model.level+1,stage:this.card.model.stage});s.sx=s.sy=1;this.card.juice(.25,.06);this.result.textContent='经验已注入';}
    async settle(){this.title.textContent='本局收获';this.result.textContent='卡牌归拢中';const s=this.card.state;for(let i=0;i<6;i++){Sound.play('card_fly',-8+i*.4,1.3-i*.025);await this.anim(.24,k=>{const q=1-(1-k)**2;s.x=(1-q)*(i%2?200:-200);s.y=lerp(-160,0,q)-Math.sin(q*Math.PI)*120;s.sx=s.sy=lerp(.08,1,q);s.rotation=(1-q)*.5*(i%2?1:-1);});this.card.juice(.035+.005*i,.01);Sound.play('card_land',-8+i*.4,1.3-i*.025);}this.result.textContent='卡牌已归拢，可逐张翻开';Sound.play('reveal_done',-2);}
    finish(){if(this.cancelled)return;this.cancelled=true;Sound.stop('charge_drone');cancelAnimationFrame(this.raf);this.card?.destroy();for(const c of [this.front,this.back])c.width=c.height=0;this.parts=[];this.rings=[];this.abort.abort();if(this.dialog.open)this.dialog.close();this.dialog.remove();this.resolve?.();}
  }
  let active=null;const queue=[];let draining=false;
  async function play(kind,model,options={}){if(active)return false;const stage=new Stage();active=stage;stage.fast=!!options.fast||matchMedia('(prefers-reduced-motion: reduce)').matches;stage.next=options.next;stage.inspectNote=options.note;stage.dialog.dataset.kind=kind;stage.open(model);stage.running=true;const completion=new Promise(resolve=>stage.resolve=resolve);
    try{await stage[kind]();if(stage.cancelled)return false;stage.running=false;stage.confirm.hidden=false;stage.skip.hidden=true;stage.confirm.textContent=options.confirm||'收下';stage.confirm.focus({preventScroll:true});if(options.auto)await stage.wait(options.auto).then(()=>stage.finish());await completion;return true;}catch(e){if(e.name!=='AbortError'){console.error('KaikaFX:',e);stage.finish();throw e;}return false;}finally{if(!stage.cancelled)stage.finish();active=null;}}
  async function drain(){if(draining)return;draining=true;try{while(queue.length){if(active){await new Promise(r=>setTimeout(r,100));continue;}const item=queue.shift();await play(item.kind,item.model,item.options);}}finally{draining=false;}}
  function createEmbedded(parent,model){if(active)return null;const stage=new Stage(parent),finish=stage.finish.bind(stage);active=stage;stage.finish=()=>{finish();if(active===stage)active=null;};stage.open(model);return stage;}
  const API={config:C,Sound,Card:KaikaCard,play,createEmbedded,enqueue(items){for(const x of items)queue.push(x);drain().catch(console.error);},cancel(){queue.length=0;active?.finish();},get active(){return active;},get pending(){return queue.length;}};
  window.KaikaFX=API;
})();
