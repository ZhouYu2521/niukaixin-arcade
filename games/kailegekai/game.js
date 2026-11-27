(() => {
  'use strict';
  const P = PackProgression, A = PackArt, B = PackBoss, BA = PackBossArt, $ = id => document.getElementById(id), fmt = P.format;
  const canvas = $('game'), ctx = canvas.getContext('2d',{...globalThis.KaikaRuntime?.canvas2D,alpha:false});
  const impactFeedback=globalThis.PackImpact?.create(canvas);
  const motionPreference=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let storageAvailable = true, combatDirty=false, toastTimer, bladeFeedbackTimer, soundVariant = 0, frameFault=false, canvasRecovery=null;
  const failedVisuals=new Set();
  function visual(name,action,recover){
    if(failedVisuals.has(name))return false;
    const started=globalThis.KaikaDiagnostics?.cost?performance.now():0;
    try{action();return true;}catch(error){
      failedVisuals.add(name);globalThis.KaikaDiagnostics?.report(name,error);
      try{recover?.();}catch(cleanupError){globalThis.KaikaDiagnostics?.report(name+'.cleanup',cleanupError);}
      return false;
    }finally{globalThis.KaikaDiagnostics?.cost?.(name,performance.now()-started);}
  }
  function resetDrawing(){
    // Resetting the bitmap also discards any clip/save stack left by a failed draw.
    canvas.width=canvas.width;ctx.setTransform(DPR,0,0,DPR,0,0);ctx.fillStyle='#233337';ctx.fillRect(0,0,W,H);
  }
  function readStored(key) {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : null; }
    catch { storageAvailable = false; return null; }
  }
  const storedSave=readStored(P.SAVE_KEY);
  if(storedSave&&!(storedSave.economyVersion>=2)){try{const key=P.SAVE_KEY+'.before-economy-2';if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(storedSave));}catch{}}
  const save = P.restore(storedSave, readStored(P.LEGACY_KEY));
  const blade = P.freshBlade(save.loadout&&globalThis.PackEffects?PackEffects.config(save.loadout).capacity:P.metrics(save).energyCapacity);
  if(save.started&&save.running&&!save.roundActive&&!save.runHarvest.completed)P.startRound(save);
  let challenge=null,normalSnapshot=null,challengeReceipt=null,bossSelectWasPlaying=false,helpPausedBoss=false;
  let arenaVisible=true;
  let state = save.runHarvest.completed&&!save.roundActive?'round-result':save.started ? (save.running ? 'playing' : 'paused') : 'ready';
  let W = 900, H = 430, DPR = 1, time = 0, lastFrame = 0, nextId = 0;
  let packs = [], particles = [], cuts = [], labels = [], trail = [], pointer = null, inside = new Set(), dragPointerId = null;
  let bladeAngle=-Math.PI*.29,bladeTargetAngle=bladeAngle,bladeAngularVelocity=0,bladeAimSample=null;
  let spawnIn = .3, energy = 0, frenzy = 0, combo = 0, lastCollect = -10, comboUntil = 0,comboMarkup="";
  let uiIn = 0, saveIn = 5, hiddenAt = null, externalChange = false, selectedSkill = 'time',tenPullReceipt=null;
  function combatTargets() {
    if(!challenge)return packs.filter(p=>p.hp>0);
    if(challenge.finished||challenge.warning>0)return [];
    Object.assign(challenge,{boss:true,type:2,x:challenge.position.x*W,y:challenge.position.y*H,w:W*.156,h:H*.27,angle:0});
    return [challenge];
  }
  const effects = globalThis.PackLoadout ? new PackEffects.Runtime(save.loadout,{
    blade, lowEnergy:flashBladeEnergy, infinite:()=>frenzy>0, visualTime:()=>time, hudInsets:()=>({top:challenge?128:78,bottom:64}), pointer:()=>pointer, reducedMotion:()=>motionPreference?.matches||false, active:()=>state==='playing'&&!document.hidden&&(!globalThis.PackPages||PackPages.current==='arena')&&!document.querySelector('dialog[open]'),
    targets:combatTargets, size:()=>({w:W,h:H,short:Math.min(W,H)}),
    baseDamage:()=>{const m=P.metrics(save);return m.damage*(frenzy>0?m.frenzyMultiplier:1);},
    combo:()=>time-lastCollect<2.5?combo:0, cleave:()=>P.metrics(save).cleaveRatio,
    inside:p=>p.boss?challenge?.insideBoss:inside.has(p.id),
    intersects, contact:bladeContact, trace:(p,impact)=>{if(!p.boss&&p.hp>0)PackSurface.scar(p,Math.atan2(impact.b.y-impact.a.y,impact.b.x-impact.a.x),impact,time);}, apply:applyDamagePack,
    settle:p=>{if(p.hp<=0){if(p.boss)finishChallenge();else if(!p.collected)collect(p);}},
    gold:(p,ratio)=>{if(p.boss)return 0;const earned=PackLoadout.credit(save,P.packSpec(save,p.type,p.tier,p.grade||1).reward*ratio*(p.goldMultiplier||1));globalThis.PackTreasure?.pop(earned,{x:p.x,y:p.y});return earned;},
    addTime:seconds=>{if(challenge&&!challenge.settled){challenge.remaining+=seconds;return seconds;}return !challenge?P.addRoundTime(save,seconds):0;},
    momentum:()=>registerManualHit(),combatChanged:()=>persist(),
    disarm:(a,b,width)=>{
      if(!challenge)return;
      for(const bomb of B.disarm(challenge,{x:a.x/W,y:a.y/H},{x:b.x/W,y:b.y/H},width/Math.min(W,H))){
        registerManualHit();addParticles({x:bomb.x*W,y:bomb.y*H,type:1},12);
      }
    }
  }) : null;
  const renderer = A.createRenderer(ctx, () => ({ W, H, state, time }));
  const ICONS = {
    blade: '<path d="m5 21 5-5m-3-3 4 4M9 13 21 2v8L12 18M4 18l3 3"/>',
    heavy: '<path d="M4 21 19 6l3-4-5 2L2 19l2 2ZM10 14l-4-4m6 6 4 4"/>',
    focus: '<circle cx="12" cy="12" r="7"/><path d="M12 1v7m0 8v7M1 12h7m8 0h7"/>',
    cleave: '<path d="m3 21 18-18M3 9c5-6 13-6 18 0M3 15c5-6 13-6 18 0"/>',
    burst: '<path d="m13 1-9 13h7l-1 9L21 9h-8l1-8Z"/>',
    supply: '<path d="M4 20h16M6 16l6-6 6 6M12 10v12M8 5l4-4 4 4"/>',
    coin: '<circle cx="12" cy="12" r="9"/><path d="M15 8h-5a2 2 0 0 0 0 4h4a2 2 0 0 1 0 4H9M12 5v14"/>',
    orbit: '<circle cx="12" cy="12" r="7"/><ellipse cx="12" cy="12" rx="12" ry="4" transform="rotate(-35 12 12)"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 0v4m0 16v4M0 12h4m16 0h4M3 3l3 3m12 12 3 3M3 21l3-3M18 6l3-3"/>'
  };
  const icon = name => '<svg viewBox="0 0 24 24" aria-hidden="true">'+ICONS[name]+'</svg>';

  function toast(message) {
    $('toast').textContent = message; $('toast').classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('show'), 3000);
  }
  function persist() {
    if (externalChange) return;
    const saveStarted=performance.now();
    effects?.captureBlade();
    save.savedAt = hiddenAt !== null && document.hidden ? hiddenAt : Date.now(); save.running = state === 'playing';
    try {
      localStorage.setItem(P.SAVE_KEY, JSON.stringify(save));
      storageAvailable = true; setText('saveStatus','');if(!$('saveStatus').hidden)$('saveStatus').hidden=true;
    } catch {
      if (storageAvailable) toast('保存失败，请保持页面打开');
      storageAvailable = false; $('saveStatus').textContent = '未保存'; $('saveStatus').hidden = false;
    }
    setText('storageFooter',storageAvailable ? '' : '保存失败，请保持页面打开');
    globalThis.KaikaDiagnostics?.cost?.('save.persist',performance.now()-saveStarted);
  }
  function sfx(name, db=-2, pitch=1) { visual('sound.effect',()=>{globalThis.KaikaFX?.Sound.play(name,db,pitch)?.catch(error=>globalThis.KaikaDiagnostics?.report('sound.effect',error));});visual('haptic.effect',()=>globalThis.PackHaptics?.effect(name)); }
  function hitSound(p) {
    const weapon=effects?.weapon()||'normal';
    sfx('pack_hit_'+(p.id%3+1),-4,1+(p.id%5-2)*.018);
    if(weapon==='snake')sfx('weapon_snake',-6);
  }
  document.addEventListener('kaika:sound',event=>{
    const enabled=event.detail.enabled,label=enabled?'关闭声音':'开启声音';
    $('soundBtn').setAttribute('aria-label',label);$('soundBtn').title=label;
    $('soundBtn').setAttribute('aria-pressed',String(enabled));
    $('soundBtn').innerHTML='<svg viewBox="0 0 24 24"><path d="M11 5 6 9H3v6h3l5 4V5ZM'+(enabled?'15 8c3 2 3 6 0 8m3-11c5 4 5 10 0 14':'16 9l5 6m0-6-5 6')+'"/></svg>';
  });
  $('soundBtn').onclick=()=>{
    const sound=globalThis.KaikaFX?.Sound;if(!sound)return;
    sound.set(!sound.enabled);if(sound.enabled)sfx('ui_toggle');
  };

  function resetPointer() { effects?.cancelGesture();dragPointerId=null;pointer = null;bladeAimSample=null;inside.clear();trail = [];if(challenge)challenge.insideBoss=false; }
  function aimBlade(position) {
    if(!bladeAimSample)bladeAimSample={x:position.x,y:position.y};
    const dx=position.x-bladeAimSample.x,dy=position.y-bladeAimSample.y;
    // Accumulate a few CSS pixels so individual touch samples cannot jitter the heading.
    if(Math.hypot(dx,dy)>=3){bladeTargetAngle=Math.atan2(dy,dx);bladeAimSample={x:position.x,y:position.y};}
    position.angle=bladeAngle;position.targetAngle=bladeTargetAngle;
  }
  function resize(options) {
    if(canvasRecovery?.lost&&!options?.restoring)return;
    visual('feedback.clear',()=>impactFeedback?.clear());
    const rect = canvas.getBoundingClientRect(), oldW = W, oldH = H;
    if(rect.width<=0||rect.height<=0)return;
    W = rect.width; H = rect.height; DPR = Math.min(devicePixelRatio || 1, globalThis.KaikaRuntime?.maxDPR||2);
    const width=Math.round(W*DPR),height=Math.round(H*DPR);
    if(canvas.width!==width)canvas.width=width;if(canvas.height!==height)canvas.height=height;
    ctx.setTransform(DPR,0,0,DPR,0,0);
    for (const p of packs) {
      p.x *= W/oldW; p.y *= H/oldH; p.vx *= W/oldW;
      p.vy *= Math.sqrt(H/oldH); p.gravity = H*.85;
    }
    effects?.resize(W/oldW,H/oldH);resetPointer();scheduleFrame();
  }
  new ResizeObserver(resize).observe($('arena'));
  function launch(p) {
    p.x = p.w + Math.random()*Math.max(1,W-p.w*2);
    p.y = H+p.h*.7; p.gravity=H*.85;
    const peak = H*(.35+Math.random()*.15);
    p.vy = -Math.sqrt(2*p.gravity*(p.y-peak));
    p.vx = (W*.5-p.x)*.16; p.angle = (Math.random()-.5)*.5; p.spin = (Math.random()-.5)*.45;
    inside.delete(p.id);
  }
  function renderPackEvent(id,event){
    const visible=event.remaining>0&&state==='playing'&&!challenge,banner=$(id+'Banner'),notice=$(id+'Notice');
    if(banner.hidden===visible)banner.hidden=!visible;
    const seconds=String(Math.ceil(event.remaining)),countdown=$(id+'Countdown');
    if(visible&&countdown.textContent!==seconds)countdown.textContent=seconds;
    const showNotice=visible&&event.noticeIn>0;if(notice.hidden===showNotice)notice.hidden=!showNotice;
  }
  const freshGoldEvent=()=>({remaining:0,checkIn:8,multiplier:1,coinWeights:[85,12,3],noticeIn:0});
  let goldEvent=freshGoldEvent();
  function renderGoldEvent(){renderPackEvent('goldEvent',goldEvent);}
  function gildPack(p){
    if(goldEvent.remaining<=0||p.hp<=0||p.boss)return;
    if((p.goldMultiplier||1)<=goldEvent.multiplier){p.goldMultiplier=goldEvent.multiplier;p.goldCoinWeights=[...goldEvent.coinWeights];}
    p.golden=true;
  }
  function updateGoldEvent(dt,random=Math.random){
    const m=P.metrics(save);if(m.goldEventChance<=0)return;
    let elapsed=dt;
    if(goldEvent.remaining<=0){
      goldEvent.checkIn-=dt;if(goldEvent.checkIn>1e-8)return;
      elapsed=Math.max(0,-goldEvent.checkIn);goldEvent.checkIn+=m.goldEventCheckInterval;if(random()>=m.goldEventChance)return;
      goldEvent.remaining=m.goldEventDuration;goldEvent.multiplier=m.goldEventMultiplier;goldEvent.coinWeights=[...m.goldEventCoinWeights];goldEvent.noticeIn=2.8;$('goldEventNoticeText').textContent='全场卡包变金，金币×'+goldEvent.multiplier+'，珠宝爆率提升。';packs.forEach(gildPack);
    }
    goldEvent.noticeIn=Math.max(0,goldEvent.noticeIn-elapsed);
    goldEvent.remaining=Math.max(0,goldEvent.remaining-Math.min(elapsed,goldEvent.remaining));
    if(goldEvent.remaining<1e-8){goldEvent.remaining=0;goldEvent.checkIn=m.goldEventCheckInterval;}
    renderGoldEvent();
  }
  const freshPackRain=()=>({remaining:0,checkIn:5,spawnIn:0,left:0,interval:0,emitted:0,noticeIn:0});
  let packRain=freshPackRain();
  function packLimit(m=P.metrics(save)){return (W<500?6:9)+m.packCapacityBonus+(packRain.remaining>0?(W<500?12:16):0);}
  function renderPackRain(){renderPackEvent('packRain',packRain);}
  function positionRainPack(p,index,random){
    const columns=W<500?5:6,margin=p.w*.6,space=Math.max(1,W-margin*2);
    p.rain=true;p.x=Math.max(p.w/2,Math.min(W-p.w/2,margin+space*(index%columns+.5+(random()-.5)*.3)/columns));
    p.y=-p.h*.6-Math.floor(index/columns)*p.h*.35;p.gravity=H*.25;p.vy=H*(.5+random()*.2);
    p.vx=(random()-.5)*W*.05;p.angle=(random()-.5)*.3;p.spin=(random()-.5)*.5;inside.delete(p.id);
  }
  function spawnRainPacks(wanted,random){
    const count=Math.max(0,Math.min(wanted,packLimit()-packs.length)),w=W<500?60:76;
    for(let i=0;i<count;i++){
      const grade=P.sampleGrade(save,random),spec=P.packSpec(save,save.region,save.tier,grade);
      const p={id:nextId++,type:spec.type,tier:spec.tier,grade,visualTier:grade-1,w,h:w*1.45,hp:spec.hp,maxHp:spec.hp,flash:0,lastHit:-10};
      positionRainPack(p,i,random);gildPack(p);packs.push(p);
    }
    return count;
  }
  function updatePackRain(dt,random=Math.random){
    const m=P.metrics(save);if(m.packRainChance<=0)return false;
    let elapsed=dt;
    if(packRain.remaining<=0){
      packRain.checkIn-=dt;if(packRain.checkIn>1e-8)return false;
      elapsed=Math.max(0,-packRain.checkIn);packRain.checkIn+=m.packRainCheckInterval;if(random()>=m.packRainChance)return false;
      packRain.remaining=m.packRainDuration;packRain.left=m.packRainBudget;packRain.spawnIn=0;packRain.interval=m.packRainDuration*8/m.packRainBudget;packRain.emitted=0;packRain.noticeIn=2.8;$('packRainNoticeText').textContent='大量卡包从天而降，持续 '+m.packRainDuration+' 秒。';
      for(const p of packs)if(p.hp<=0)globalThis.ReferencePackArt?.releaseBody?.(p);
      packs=packs.filter(p=>p.hp>0);packs.forEach((p,i)=>{positionRainPack(p,i,random);p.y=(i+.5)/packs.length*H-p.h;});
      renderPackRain();
    }
    elapsed=Math.min(elapsed,packRain.remaining);packRain.noticeIn=Math.max(0,packRain.noticeIn-elapsed);packRain.spawnIn-=elapsed;
    for(let waves=0;packRain.spawnIn<=0&&packRain.left>0&&waves<4;waves++){
      const added=spawnRainPacks(Math.min(8,packRain.left),random);packRain.left-=added;packRain.emitted+=added;packRain.spawnIn+=packRain.interval;
    }
    packRain.remaining=Math.max(0,packRain.remaining-elapsed);
    if(packRain.remaining<1e-8){packRain.remaining=0;packRain.left=0;packRain.checkIn=m.packRainCheckInterval;}
    renderPackRain();return true;
  }
  function spawn(random=Math.random) {
    if(challenge||state!=='playing'||!save.roundActive)return 0;
    const m=P.metrics(save),free=packLimit(m)-packs.length;if(free<=0)return 0;
    if(P.FEATURES.boss&&m.bossChance>0&&!save.roundBossSpawned&&random()<m.bossChance){save.roundBossSpawned=true;startChallenge('jester');return 0;}
    const count=Math.min(free,P.samplePackCount(save,random)),w=W<500?72:88;
    for(let i=0;i<count;i++){
      const grade=P.sampleGrade(save,random),spec=P.packSpec(save,save.region,save.tier,grade);
      const p={id:nextId++,type:spec.type,tier:spec.tier,grade,visualTier:grade-1,w,h:w*1.45,hp:spec.hp,maxHp:spec.hp,flash:0,lastHit:-10};
      launch(p);gildPack(p);
      if(count>1){
        const columns=Math.min(count,W<500?3:4),peak=p.y-p.vy*p.vy/(2*p.gravity);
        p.x=p.w+Math.max(1,W-p.w*2)*(i%columns+.5)/columns;
        p.y+=Math.floor(i/columns)*p.h*.25;p.vy=-Math.sqrt(2*p.gravity*(p.y-peak));p.vx=(W*.5-p.x)*.16;
      }
      packs.push(p);
    }
    return count;
  }
  function pointInPack(p,v) {
    if(globalThis.PackSurface)return !!bladeContact(p,v,v);
    const c=Math.cos(-p.angle),s=Math.sin(-p.angle),dx=v.x-p.x,dy=v.y-p.y,local=globalThis.PackSurface?PackSurface.local(p,v,time):{x:dx*c-dy*s,y:dx*s+dy*c};
    return Math.abs(local.x)<=p.w/2+P.metrics(save).bladeRange*Math.min(W,H)&&Math.abs(local.y)<=p.h/2+P.metrics(save).bladeRange*Math.min(W,H);
  }
  function intersects(p,a,b,width=0) {
    if(globalThis.PackSurface)return !!bladeContact(p,a,b,width);
    const c=Math.cos(-p.angle),s=Math.sin(-p.angle);
    const transform=v=>({x:(v.x-p.x)*c-(v.y-p.y)*s,y:(v.x-p.x)*s+(v.y-p.y)*c});
    const l=globalThis.PackSurface?PackSurface.local(p,a,time):transform(a),r=globalThis.PackSurface?PackSurface.local(p,b,time):transform(b),d={x:r.x-l.x,y:r.y-l.y};let near=0,far=1;
    for(const [origin,delta,extent] of [[l.x,d.x,p.w/2+P.metrics(save).bladeRange*Math.min(W,H)+width],[l.y,d.y,p.h/2+P.metrics(save).bladeRange*Math.min(W,H)+width]]) {
      if(Math.abs(delta)<1e-7){if(Math.abs(origin)>extent)return false;}
      else{let t1=(-extent-origin)/delta,t2=(extent-origin)/delta;if(t1>t2)[t1,t2]=[t2,t1];near=Math.max(near,t1);far=Math.min(far,t2);if(near>far)return false;}
    }
    return true;
  }
  function bladeContact(p,a,b,width=0){return PackSurface.contact(p,a,b,time,P.metrics(save).bladeRange*Math.min(W,H)+width);}
  function addParticles(p,count=8) {
    const color=P.PACKS[p.type].color;
    for(let i=0;i<count;i++) {
      const a=Math.random()*Math.PI*2,speed=40+Math.random()*(count>10?220:130);
      particles.push({x:p.x,y:p.y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed-45,life:.4+Math.random()*.4,max:.8,color,size:2+Math.random()*4});
    }
    if(particles.length>400)particles.splice(0,particles.length-400);
  }
  function registerManualHit() {
    const m=P.metrics(save);save.stats.hits++;save.runHarvest.hits=Math.min(1e12,(save.runHarvest.hits||0)+1);
    if(m.infiniteUnlocked&&frenzy<=0){energy=Math.min(m.energyRequired,energy+m.energyGain);effects?.activateBonus('energyGain');if(energy>=m.energyRequired){energy=0;frenzy=m.frenzyDuration;blade.energy=effects?effects.capacity():m.energyCapacity;blade.exhausted=false;sfx('frenzy_on');}}
  }
  function applyDamagePack(p, damage, options={}) {
    if(state!=='playing'||p.hp<=0||document.hidden)return false;
    const m=P.metrics(save),splash=!options.manual,angle=options.angle??-.6;
    let impact=options.impact;
    if(impact?.a&&impact?.b&&!p.boss){const contact=impact.contact||bladeContact(p,impact.a,impact.b,impact.width||0);if(!contact)return false;impact={...impact,contact};}
    else if(!p.boss&&globalThis.PackSurface){const l=Math.hypot(p.w,p.h),a={x:p.x-Math.cos(angle)*l,y:p.y-Math.sin(angle)*l},b={x:p.x+Math.cos(angle)*l,y:p.y+Math.sin(angle)*l};impact={a,b,contact:PackSurface.contact(p,a,b,time)};}
    const beforeHp=p.hp,contactPose=!p.boss&&globalThis.PackSurface?PackSurface.pose(p,time):null;
    if(p.boss){if(!B.damage(p,damage,m.executeRatio))return false;}
    else {p.hp=Math.max(0,p.hp-damage);if(p.hp>0&&m.executeRatio>0&&p.hp/p.maxHp<=m.executeRatio)p.hp=0;}
    if(impact)impact={...impact,damage:Math.max(0,beforeHp-p.hp),pose:contactPose};
    const slash=!['burn','poison','flame'].includes(options.kind);
    const feedback=time-(p.feedbackAt??-10)>=.08;
    if(feedback){p.flash=slash?.08:.04;p.feedbackAt=time;}
    if(slash&&!p.boss){const intensity=options.critical?1.2:options.manual?1:.65;if(globalThis.ReferencePackArt)ReferencePackArt.hit(p,impact?.damage??damage,angle,intensity,impact,time,feedback);else globalThis.PackSurface?.scar(p,angle,impact,time,intensity);}
    if(slash&&feedback){if(p.hp>0)addParticles(p,splash?4:7);if(p.boss)cuts.push({x:p.x,y:p.y,angle,life:.15,splash});}
    if(options.manual){p.lastHit=time;registerManualHit();hitSound(p);}
    if(options.manual&&beforeHp>p.hp)visual('hit.feedback',()=>impactFeedback?.hit({broken:p.hp<=0,critical:!!options.critical,weak:blade.exhausted&&frenzy<=0&&!(effects?.infinite>0),angle}));
    return true;
  }
  function damagePack(p, damage, splash = false, angle = -.6) {
    if(effects)return effects.hit(p,damage,{manual:!splash,proc:!splash,angle});
    if (state !== 'playing' || p.hp <= 0 || document.hidden) return false;
    const m = P.metrics(save);
    const beforeHp=p.hp;
    p.hp = Math.max(0, p.hp - damage); p.flash = .13;
    if(globalThis.ReferencePackArt)ReferencePackArt.hit(p,damage,angle);
    const executed = p.hp > 0 && m.executeRatio > 0 && p.hp / p.maxHp <= m.executeRatio;
    if (executed) p.hp = 0;
    addParticles(p, splash ? 4 : 7);
    cuts.push({ x:p.x, y:p.y, angle, life:.15, splash });
    labels.push({ x:p.x+12, y:p.y-10, text:executed?'斩尽！':'−'+fmt(damage), life:.55, color:splash?'#a9cce3':'#f4f8e8' });
    if (!splash) {
      p.lastHit = time; registerManualHit();
      hitSound(p);
      if(beforeHp>p.hp)impactFeedback?.hit({broken:p.hp<=0,weak:blade.exhausted&&frenzy<=0,angle});
    }
    if (p.hp <= 0) collect(p);
    return true;
  }
  function collect(p) {
    if(p.collected)return;p.collected=true;
    combo = time-lastCollect < 2.5 ? combo+1 : 1; lastCollect = time;
    save.lastLoadoutDrop=null;
    const beforeCards = [...save.cards], beforeExperience=save.cards.map((_,i)=>P.cardExperience(save,i)), before = save.totalCoins, reward = P.award(save,p.type,p.tier,1,combo>1,Math.random,p.grade||1,{goldMultiplier:p.goldMultiplier||1,coinWeights:p.goldCoinWeights});
    visual('pack.opening',()=>globalThis.ReferencePackArt?.opened(p));
    save.stats.bestCombo = Math.max(save.stats.bestCombo,combo);save.runHarvest.bestCombo=Math.max(save.runHarvest.bestCombo||0,combo);
    if (combo>1) comboUntil=time+1.2;
    visual('treasure.pop',()=>globalThis.PackTreasure?.pop(save.totalCoins-before,{x:p.x,y:p.y},{...save.lastLoadoutDrop,pack:true,grade:p.grade||1}),()=>globalThis.PackTreasure?.clear());
    sfx('pack_open_'+(p.id%3+1),-3,1+Math.min(8,combo)*.012);
    for (const r of P.REGIONS) if (before<r.threshold&&save.totalCoins>=r.threshold) toast(r.name+'已解锁');
    showAutomaticCards(beforeCards,beforeExperience);showLoadoutLoot();combatDirty=true;
    visual('card.pop',()=>globalThis.KaikaFX?.popDrops?.(save.lastLoadoutDrop,{x:p.x,y:p.y}),()=>globalThis.KaikaFX?.dropPops?.clear());
  }
  function onEquippedPointer(event) {
    if(event.isPrimary===false||event.type==='pointerdown'&&event.button!=null&&event.button!==0)return;
    if(event.pointerType!=='mouse'&&event.buttons===0&&!['pointerdown','pointerup'].includes(event.type))return;
    if(event.target!==canvas||state!=='playing'||document.hidden||document.querySelector('dialog[open]'))return;
    const weapon=effects.weapon(),dragWeapon=['reverse','silk'].includes(weapon),id=event.pointerId??1;
    if(dragPointerId!==null&&dragPointerId!==id)return;
    if(dragWeapon&&dragPointerId===id&&event.type==='pointermove'&&event.pointerType==='mouse'&&event.buttons===0){resetPointer();return;}
    if(dragWeapon&&event.type==='pointerdown'){
      if(dragPointerId!==null)return;
      resetPointer();if(!effects.beginGesture())return;dragPointerId=id;
    }
    const dragging=dragWeapon&&dragPointerId===id&&effects.gesture?.weapon===weapon;
    if(event.type==='pointerup'&&!dragging)return;
    const rect=canvas.getBoundingClientRect(),now=performance.now(),reversed=weapon==='reverse';
    const position={x:Math.max(0,Math.min(W,event.clientX-rect.left)),y:Math.max(0,Math.min(H,event.clientY-rect.top)),at:now};
    if(reversed){position.x=W-position.x;position.y=H-position.y;}
    aimBlade(position);
    if(!dragWeapon||dragging){trail.push({...position,life:.17});if(trail.length>32)trail.shift();}
    if(event.type==='pointerdown'&&!dragWeapon&&effects.click(position)){sfx('weapon_'+weapon,-3);renderBladeEnergy();}
    if(pointer&&Math.hypot(position.x-pointer.x,position.y-pointer.y)>0) {
      if(weapon==='normal'&&Math.hypot(position.x-pointer.x,position.y-pointer.y)>12)sfx('slash_'+(++soundVariant%3+1),-8);
      if(dragWeapon&&!dragging)effects.move(pointer,position,0,{previewOnly:true});
      else{
        const travel=P.bladeTravel(position.x-pointer.x,position.y-pointer.y,W,H),before=blade.energy,wasExhausted=blade.exhausted;
        const clickWeapon=['silk','jump','katana','finisher'].includes(weapon);
        const strength=clickWeapon?0:P.spendBlade(blade,travel*PackEffects.config(save.loadout).cost,frenzy>0||effects.infinite>0);
        if(strength>0&&strength<1)flashBladeEnergy();
        if(!wasExhausted&&blade.exhausted)effects.depleted(before);
        effects.move(pointer,position,strength,{payment:{before,exhausted:wasExhausted,amount:travel*PackEffects.config(save.loadout).cost*P.BLADE.costPerUnit,infinite:frenzy>0||effects.infinite>0}});
        renderBladeEnergy();
      }
    }
    inside=new Set(packs.filter(p=>p.hp>0&&pointInPack(p,position)).map(p=>p.id));
    if(challenge)challenge.insideBoss=B.containsBoss(challenge,{x:position.x/W,y:position.y/H});
    pointer=position;
    if(event.type==='pointerup'&&dragging){dragPointerId=null;if(effects.endGesture(position))sfx('weapon_'+weapon,-3);renderBladeEnergy();}
    if(event.cancelable&&event.pointerType!=='mouse')event.preventDefault();
  }
  function onPointer(event) {
    if(effects)return onEquippedPointer(event);
    if(event.pointerType!=='mouse'&&event.buttons===0&&event.type!=='pointerdown')return;
    if(event.target!==canvas||state!=='playing'||document.hidden)return;
    const rect=canvas.getBoundingClientRect(),now=performance.now();
    const position={x:event.clientX-rect.left,y:event.clientY-rect.top,at:now};
    aimBlade(position);
    trail.push({...position,life:.17});if(trail.length>32)trail.shift();
    if(pointer&&now-pointer.at<180&&Math.hypot(position.x-pointer.x,position.y-pointer.y)>0) {
      const travel = P.bladeTravel(position.x-pointer.x,position.y-pointer.y,W,H);
      const strength = P.spendBlade(blade,travel,frenzy>0);
      if(strength>0&&strength<1)flashBladeEnergy();
      if (strength > 0 && travel > .004) {
        const endpoint = position;
        const m = P.metrics(save), damage = m.damage * (frenzy>0 ? m.frenzyMultiplier : 1) * strength;
        if(challenge) {
          const result=B.slice(challenge,{x:pointer.x/W,y:pointer.y/H},{x:endpoint.x/W,y:endpoint.y/H},damage,m.executeRatio,{x:m.bladeRange*Math.min(W,H)/W,y:m.bladeRange*Math.min(W,H)/H});
          for(const bomb of result.disarmed){registerManualHit();addParticles({x:bomb.x*W,y:bomb.y*H,type:1},12);labels.push({x:bomb.x*W,y:bomb.y*H,text:'拆弹成功',life:.7,color:'#a9cce3'});sfx('ui_select');}
          if(result.hit){registerManualHit();cuts.push({x:challenge.position.x*W,y:challenge.position.y*H,angle:Math.atan2(endpoint.y-pointer.y,endpoint.x-pointer.x),life:.15,splash:false});labels.push({x:challenge.position.x*W,y:challenge.position.y*H,text:'−'+fmt(damage),life:.6,color:challenge.stage.color});sfx('slash_1',-5);}
          if(challenge.finished)finishChallenge();else renderChallenge();
        } else {
        const targets = packs.filter(pack=>pack.hp>0&&!inside.has(pack.id)&&time-pack.lastHit>.12&&intersects(pack,pointer,endpoint));
        const direct = new Set(targets.map(p=>p.id)), angle = Math.atan2(endpoint.y-pointer.y,endpoint.x-pointer.x);
        for (const pack of targets) {
          if (!damagePack(pack,damage,false,angle)) continue;
          if (m.cleaveRatio>0) for (const nearby of packs) {
            if (nearby.hp>0&&!direct.has(nearby.id)&&Math.hypot(nearby.x-pack.x,nearby.y-pack.y)<=140) damagePack(nearby,Math.max(1,Math.round(damage*m.cleaveRatio)),true,angle);
          }
        }
        }
      }
      renderBladeEnergy();
    }
    inside=new Set(packs.filter(p=>p.hp>0&&pointInPack(p,position)).map(p=>p.id));pointer=position;
    if(event.cancelable&&event.pointerType!=='mouse')event.preventDefault();
  }
  canvas.addEventListener('pointermove',onPointer,{passive:false});
  canvas.addEventListener('pointerdown',event=>{
    if(event.isPrimary===false||event.button!=null&&event.button!==0)return;
    if(dragPointerId!==null)return;
    if(event.pointerType!=='mouse')resetPointer();
    onPointer(event);
    if(event.pointerType!=='mouse'||dragPointerId===(event.pointerId??1))canvas.setPointerCapture?.(event.pointerId);
  },{passive:false});
  canvas.addEventListener('pointerleave',()=>{if(dragPointerId===null)resetPointer();});
  canvas.addEventListener('pointerup',event=>{
    if(dragPointerId!==null&&dragPointerId!==(event.pointerId??1))return;
    if(effects&&dragPointerId===(event.pointerId??1))onPointer(event);
    if(event.pointerType!=='mouse')resetPointer();
  });
  canvas.addEventListener('pointercancel',event=>{if(dragPointerId===null||dragPointerId===(event.pointerId??1))resetPointer();});
  canvas.addEventListener('lostpointercapture',event=>{if(dragPointerId===(event.pointerId??1))resetPointer();});
  window.addEventListener('blur',resetPointer);

  function syncStage() {
    if(state!=='playing')clearBladeEnergyFeedback();
    renderPackRain();renderGoldEvent();
    const ready=state==='ready',paused=state==='paused',ended=state==='round-result';
    $('idleCopy').hidden=!ready;$('idleBottom').hidden=!ready;$('pauseOverlay').hidden=!paused;
    $('pauseBtn').hidden=ready||ended||!!challenge?.finished;$('playingTip').hidden=ready||paused||ended||!!challenge;
    $('arena').classList.toggle('is-playing',state==='playing');
    $('quickUpgrades').hidden=state!=='playing';
    $('bossHud').hidden=!challenge||challenge.finished; $('exitBossBtn').hidden=!challenge; $('arena').classList.toggle('boss-mode',!!challenge);
    $('pauseTitle').textContent=externalChange?'存档已在另一窗口更新':challenge?'挑战已暂停':'工坊已暂停';
    $('resumeBtn').textContent=externalChange?'刷新并继续':'继续开工 ↗';
    if(typeof CustomEvent==='function')document.dispatchEvent?.(new CustomEvent('kaika:play-state'));
  }
  function start() { if(canvasRecovery?.lost)return;if(frameFault){location.reload();return;}if(externalChange)return;globalThis.PackHaptics?.stop();visual('feedback.clear',()=>impactFeedback?.clear());globalThis.PackRoundSummary?.hide();globalThis.KaikaFX?.dropPops?.clear();globalThis.PackTreasure?.clear();effects?.reset(true);Object.assign(blade,P.freshBlade(effects?effects.capacity():P.metrics(save).energyCapacity));state='playing';save.started=true;save.running=true;P.startRound(save);packs=[];packRain=freshPackRain();goldEvent=freshGoldEvent();energy=0;frenzy=0;spawnIn=.2;$('bossResult').hidden=true;resetPointer();syncStage();renderUI();persist();sfx('round_start');lastFrame=performance.now();scheduleFrame(); }
  function pause() { globalThis.PackHaptics?.stop();visual('feedback.clear',()=>impactFeedback?.clear());if(state!=='playing')return;state='paused';resetPointer();syncStage();persist();scheduleFrame(); }
  function resume() { if(canvasRecovery?.lost)return;if(externalChange||frameFault){location.reload();return;}if(state!=='paused')return;if(!challenge&&!save.roundActive)P.startRound(save);state='playing';resetPointer();syncStage();persist();lastFrame=performance.now();scheduleFrame(); }
  $('startBtn').onclick=start;$('pauseBtn').onclick=()=>state==='paused'?resume():pause();$('resumeBtn').onclick=resume;
  $('arenaNav').onclick=()=>{if(challenge){leaveChallenge();return;}if(state==='ready')$('startBtn').focus();else if(state==='paused')resume();canvas.scrollIntoView({behavior:'smooth',block:'center'});};

  function mountControls() {
    const nodeMarkup = P.SKILLS.map(skill=>'<button class="skill-node" id="node-'+skill.id+'" data-skill="'+skill.id+'" style="grid-row:'+(skill.row+1)+';grid-column:'+(skill.col+1)+'" title="'+skill.description+'"><span class="skill-icon">'+icon(skill.icon)+'</span><b>'+skill.name+'</b><small id="nodeLevel-'+skill.id+'">Lv.0</small></button>').join('');
    const edges = P.SKILLS.filter(skill=>skill.requires.length).map(skill=>{
      const parent=P.SKILLS.find(p=>p.id===skill.requires[0][0]),px=50+parent.col*100,x=50+skill.col*100,py=parent.row*82+64,y=skill.row*82;
      return '<path id="edge-'+skill.id+'" d="M'+px+' '+py+' V'+(py+9)+' H'+x+' V'+y+'"/>';
    }).join('');
    $('skillNodes').innerHTML='<svg class="skill-lines" viewBox="0 0 300 310" preserveAspectRatio="none" aria-hidden="true">'+edges+'</svg>'+nodeMarkup;
    $('regions').innerHTML=P.REGIONS.map((r,i)=>'<button class="region" id="region-'+i+'" data-region="'+i+'">'+A.packSVG(i)+'<div><b>'+r.name+'</b><small id="regionHint-'+i+'"></small></div></button>').join('');
  }
  function skillEffect(id, m) {
    const percent=n=>(n*100).toFixed(2).replace(/\.?0+$/,'')+'%';
    switch(id){
      case 'time':return (m.gameDuration%1?m.gameDuration.toFixed(1):fmt(m.gameDuration))+' 秒 / 局';
      case 'capacity':return fmt(m.energyCapacity)+' 点能量';
      case 'recharge':return fmt(m.rechargeRate)+' 点 / 秒';
      case 'infinite':return fmt(m.infiniteBaseDuration)+' 秒';
      case 'infiniteUnlock':return m.infiniteUnlocked?fmt(m.infiniteDuration)+' 秒 · 已解锁':'未解锁';
      case 'cardGain':return m.cardGainMaxCount<2?'未解锁多卡':percent(m.cardGainChance)+' · '+(m.cardGainMaxCount===2?'2':'2～'+m.cardGainMaxCount)+'张';
      case 'shinyUnlock':return m.shinyUnlocked?'已解锁 · '+percent(m.shinyChance):'未解锁';
      case 'shinyChance':return percent(m.shinyChance)+' 异色概率';
      case 'luck':return fmt(m.luck)+' 点幸运值';
      case 'experience':return '+'+Math.round((m.combatExperienceMultiplier-1)*100)+'% 战斗经验';
      case 'value':return (m.goldMultiplier<100?Number(m.goldMultiplier.toFixed(2)):fmt(m.goldMultiplier))+' 倍金币';
      case 'spirit':return '+'+Math.round((m.spiritMultiplier-1)*100)+'% 出卡率加成';
      case 'sharp':return fmt(m.damage)+' 伤害 / 刀';
      case 'range':return percent(m.bladeRange)+' 短边半径';
      case 'supply':return '每 '+m.spawnInterval.toFixed(2)+' 秒发包';
      case 'goldEvent':return m.goldEventChance?percent(m.goldEventChance)+' · 金币×'+m.goldEventMultiplier:'未解锁点金';
      case 'packRain':return m.packRainChance?percent(m.packRainChance)+' · '+fmt(m.packRainBudget)+'包/阵':'未解锁卡包雨';
      case 'packBurst':return m.packBurstMaxCount===1?'未解锁连发':percent(m.packBurstChance)+' · '+m.packBurstMaxCount+'包';
      case 'fallSlow':return '基础下落速度的 '+percent(m.fallSpeed);
      case 'boss':return percent(m.bossChance)+' 遇Boss概率';
      default:if(/^pack[2-5]$/.test(id))return percent(m.gradeProbabilities[Number(id.at(-1))-1])+' 出现概率';
    }
  }

  function renderTree() {
    const visibleSkills=P.SKILLS.filter(skill=>P.skillEnabled(skill.id));
    $('skillCount').textContent=visibleSkills.filter(skill=>save.skills[skill.id]>0).length+' / '+visibleSkills.length;
    for(const skill of P.SKILLS) {
      const level=save.skills[skill.id],allowed=P.unlocked(save,skill.id),node=$('node-'+skill.id);
      node.classList.toggle('learned',level>0); node.classList.toggle('locked',!allowed); node.classList.toggle('affordable',allowed&&(skill.repeatable||level<skill.max)&&save.coins>=P.cost(save,skill.id)); node.classList.toggle('selected',selectedSkill===skill.id);
      node.hidden=!P.skillEnabled(skill.id);node.disabled=externalChange||!P.skillEnabled(skill.id);
      node.setAttribute('aria-pressed',String(selectedSkill===skill.id));
      node.setAttribute('aria-label',skill.repeatable?skill.name+' · 已购 '+level+' 次 · 可重复购买'+(!allowed?' · 前置未满足':save.coins>=P.cost(save,skill.id)?' · 可购买':' · 金币不足'):skill.name+' Lv.'+level+' / '+skill.max+(level?' · 已学习':'')+(!allowed?' · 前置未满足':level>=skill.max?' · 已满级':save.coins>=P.cost(save,skill.id)?(level?' · 可升级':' · 可学习'):' · 金币不足'));
      $('nodeLevel-'+skill.id).textContent=skill.repeatable?'已购 '+level+' 次':'Lv.'+level+' / '+skill.max;$('nodeLevel-'+skill.id).dataset.level=String(level);$('nodeLevel-'+skill.id).dataset.price=fmt(P.cost(save,skill.id));
      if(skill.requires.length){$('edge-'+skill.id).classList.toggle('learned',level>0);$('edge-'+skill.id).classList.toggle('available',allowed);}
    }
    const skill=P.SKILLS.find(skill=>skill.id===selectedSkill),level=save.skills[skill.id],price=P.cost(save,skill.id),m=P.metrics(save);
    const future={...save,skills:{...save.skills,[skill.id]:Math.min(skill.max,level+1)}},allowed=P.unlocked(save,skill.id),maxed=!skill.repeatable&&level>=skill.max;
    $('selectedSkillName').textContent=skill.name;$('selectedSkillLevel').textContent=skill.repeatable?'已购 '+fmt(level)+' 次 · 可重复购买':'Lv.'+level+' / '+skill.max+' · '+(maxed?'已满级':level?'已学习':allowed?'未学习':'未解锁');$('selectedSkillLevel').classList.toggle('is-learned',level>0);
    const notes={hundredPull:'终局金币兑换，每次100张；价格为十连抽的10倍。',tenPull:'终局金币兑换，每次10张；品质随当前阶位与卡包天赋变化。',time:'每局最多180秒（含加时），时间升级下局生效',recharge:'停手 0.65 秒后充能',range:'范围按游戏区域短边计算',infiniteUnlock:'20 点刀势触发',cardGain:'成功出卡时判定，触发后张数随机',packBurst:'发包时判定，同屏容量随等级增加',packRain:'每5秒判定，持续4秒，数量受空位限制',goldEvent:'每8秒判定，持续6秒，高额珠宝档 '+m.goldEventCoinWeights[2]+'%',shinyChance:'每张获得的卡独立判定',experience:'战斗获得卡牌时生效',fallSlow:'仅减慢下落',boss:'每局最多 1 次'};
    $('selectedSkillDescription').textContent=notes[skill.id]||'';$('selectedSkillDescription').hidden=!notes[skill.id];
    $('selectedSkillEffect').innerHTML=skill.repeatable?'<span><small>每次购买</small><b>随机卡 ×'+skill.drawCount+'</b></span><span><small>购买次数</small><b>不限次数</b></span>':'<span><small>当前</small><b>'+skillEffect(skill.id,m)+'</b></span>'+(maxed?'':'<span><small>下一级</small><b>'+skillEffect(skill.id,P.metrics(future))+'</b></span>');
    $('selectedSkillRequirements').textContent=skill.requires.filter(([id,required])=>save.skills[id]<required).map(([id,required])=>'需要 '+P.SKILLS.find(s=>s.id===id).name+' Lv.'+required+'（当前 '+save.skills[id]+'）').join(' · ');
    $('selectedSkillRequirements').hidden=allowed;
    $('selectedSkillRequirements').classList.toggle('unmet',!allowed);
    $('learnSkill').disabled=externalChange||!!challenge||!allowed||maxed||save.coins<price;
    $('learnLabel').textContent=challenge?'挑战中':maxed?'已满级':!allowed?'未解锁':skill.repeatable?'购买':level?'升级':'学习';
    $('learnCost').textContent=maxed?'':fmt(price)+' 金币';
    $('learnCost').dataset.tenPullPrice=fmt(P.cost(save,'tenPull'));renderTenPullResult();
    $('skillBudget').hidden=true;
    $('quickSharp').disabled=externalChange||!!challenge||save.skills.sharp>=100||save.coins<P.cost(save,'sharp');
    $('quickSharpLabel').textContent='开锋 · Lv.'+save.skills.sharp;
    $('quickSharpCost').textContent=save.skills.sharp>=100?'已满级':fmt(P.cost(save,'sharp'))+' 金币 升级';
    globalThis.PackSkillMap?.refresh();
  }
  function renderTenPullResult(){
    const panel=$('tenPullResult');panel.hidden=!P.SKILLS.find(s=>s.id===selectedSkill)?.repeatable||!tenPullReceipt;
    if(panel.hidden)return;
    const loot=tenPullReceipt.loot||[],html='<b>本次获得 '+tenPullReceipt.received+' 张卡</b><ul class="ten-pull-loot">'+loot.map(v=>'<li><span><b>'+PackDeckRules.CARDS.find(c=>c.id===v.id).name+'</b><small>'+P.QUALITIES[v.quality].name+(v.shiny?' · 异色':'')+'</small></span><strong>×'+v.count+'</strong></li>').join('')+'</ul><p>已加入卡组'+(tenPullReceipt.coins?' · 兑换返还 '+fmt(tenPullReceipt.coins)+' 金币':'')+'</p>';
    if(panel.innerHTML!==html)panel.innerHTML=html;
  }
  function buy(id=selectedSkill) {
    if(externalChange||challenge||(globalThis.PackRoundSummary?.visible&&PackRoundSummary.phase!=='recap')||!P.purchase(save,id))return false;
    if(id==='supply')spawnIn=Math.min(spawnIn,P.metrics(save).spawnInterval);
    const skill=P.SKILLS.find(skill=>skill.id===id);if(skill.repeatable){tenPullReceipt=save.lastLoadoutDrop?{...save.lastLoadoutDrop,loot:save.lastLoadoutDrop.loot.map(v=>({...v}))}:null;}sfx('level_up',-3);
    if(skill.repeatable&&state==='playing'){state='paused';resetPointer();syncStage();}
    renderUI();renderEnergy();persist();if(skill.repeatable)globalThis.PackRoundSummary?.showPurchase();return true;
  }
  function selectSkill(id) {
    if(!P.skillEnabled(id)||!P.SKILLS.some(skill=>skill.id===id))return false;
    selectedSkill=id;renderTree();return true;
  }
  $('skillNodes').onclick=event=>{const node=event.target.closest('[data-skill]');if(node)selectSkill(node.dataset.skill);};
  $('learnSkill').onclick=()=>buy();
  function changeRegion(region) {
    if(externalChange||challenge||save.region===region||!P.setRegion(save,region))return false;
    packs=[];packRain=freshPackRain();goldEvent=freshGoldEvent();renderPackRain();renderGoldEvent();spawnIn=.2;resetPointer();renderUI();persist();sfx('ui_select');
    toast('已切换至'+P.REGIONS[region].name);return true;
  }
  $('regions').onclick=event=>{const b=event.target.closest('[data-region]');if(b)changeRegion(Number(b.dataset.region));};
  function changeTier(delta) {
    if(externalChange||challenge||!P.setTier(save,save.tier+delta))return false;
    packs=[];packRain=freshPackRain();goldEvent=freshGoldEvent();renderPackRain();renderGoldEvent();spawnIn=.2;resetPointer();renderUI();persist();
    toast('卡包切换至第 '+save.tier+' 阶');return true;
  }
  $('tierDown').onclick=()=>changeTier(-1);$('tierUp').onclick=()=>changeTier(1);
  $('quickSharp').onclick=()=>buy('sharp');$('quickTree').onclick=()=>{$('skillTree').scrollIntoView({behavior:'smooth',block:'start'});};

  function setText(id,value){const el=$(id),text=String(value);if(el.textContent!==text)el.textContent=text;}
  function renderUI() {
    globalThis.PackLoadout?.sync(save);
    const m=P.metrics(save),discovered=save.cards.filter(n=>n>0).length;
    if(combo>1&&time<=comboUntil){const markup=combo+' 连击<small>'+(save.skills.fortune?'连金收益 ×'+fmt(m.comboGold):'')+'</small>';if(markup!==comboMarkup){$('combo').innerHTML=markup;comboMarkup=markup;}if(!$('combo').classList.contains('show'))$('combo').classList.add('show');}
    setText('coins',fmt(save.coins));setText('totalCoins','累计赚取 '+fmt(save.totalCoins));
    setText('damage',fmt(effects?effects.damage():m.damage));setText('damageBonus',m.bonus.damage>1?'收藏加成 +'+Math.round((m.bonus.damage-1)*100)+'%':'');
    renderBladeEnergy();
    setText('openedPacks',fmt(save.stats.opened));setText('totalBadge',discovered+' / 6');setText('lifetimePacks',fmt(save.stats.collected));
    setText('cardHint',discovered?'已发现 '+discovered+' / 6 种收藏卡':'');
    setText('skillStatus','每局 '+m.gameDuration+' 秒 · 精灵卡 '+m.spiritChances.map(v=>(v*100).toFixed(2)+'%').join(' / '));
    setText('tierValue',save.tier);$('tierDown').disabled=save.tier<=1||externalChange||!!challenge;$('tierUp').disabled=save.tier>=P.maxTier(save)||externalChange||!!challenge;
    const nextTierAt=100*save.tier**2;
    setText('tierHint','每阶增加基础耐久18%、基础金币2%。'+(save.tier>=P.maxTier(save)&&save.tier<30?'累计赚取 '+fmt(nextTierAt)+' 金币解锁下一阶。':''));
    if(!globalThis.PackPages||PackPages.current==='skills')renderTree();
    for(let i=0;i<P.REGIONS.length;i++) {
      const unlocked=save.totalCoins>=P.REGIONS[i].threshold;
      $('region-'+i).disabled=!unlocked||externalChange||!!challenge;$('region-'+i).classList.toggle('active',save.region===i);
      $('region-'+i).setAttribute('aria-pressed',String(save.region===i));
      $('regionHint-'+i).textContent=save.region===i?'正在开工':unlocked?'点击前往':'累计 '+fmt(P.REGIONS[i].threshold)+' 金币';
    }
    setText('warehouseHint',discovered+' / 6 种收藏卡 · 已开启 '+fmt(save.stats.opened)+' 包');
    updateInventoryCounts();globalThis.PackPages?.renderHarvest?.();
  }
  function clearBladeEnergyFeedback(){clearTimeout(bladeFeedbackTimer);$('knifeEnergyTrack')?.classList.remove('is-warning');}
  function flashBladeEnergy(){
    const track=$('knifeEnergyTrack');if(!track||state!=='playing'||document.hidden||track.classList.contains('is-warning'))return;
    track.classList.add('is-warning');clearTimeout(bladeFeedbackTimer);bladeFeedbackTimer=setTimeout(()=>track.classList.remove('is-warning'),400);
  }
  function renderBladeEnergy() {
    const m=P.metrics(save),capacity=effects?effects.capacity():m.energyCapacity,rate=effects?PackEffects.config(save.loadout).recharge:m.rechargeRate,value=Math.ceil(blade.energy),infinite=Math.max(frenzy,effects?.infinite||0),charging=blade.idle>=P.BLADE.rechargeDelay&&blade.energy<capacity;
    setText('bladeEnergyValue',value+' / '+Math.round(capacity));
    $('bladeEnergyFill').style.width=blade.energy/capacity*100+'%';
    $('bladeEnergyTrack').setAttribute('aria-valuenow',String(value));$('bladeEnergyTrack').setAttribute('aria-valuemax',String(capacity));
    $('bladeEnergyTrack').classList.toggle('empty',blade.exhausted&&infinite<=0);$('arena').classList.toggle('blade-exhausted',blade.exhausted&&infinite<=0);
    setText('bladeEnergyHint',infinite>0?'无限能量 '+infinite.toFixed(1)+' 秒':charging?'每秒恢复 '+fmt(rate)+' 点':'停手后自动充能');
    setText('bladeEnergyStatus',infinite>0?'无限能量中 · 挥刀不耗能量':'刀刃能量 '+value+' / '+Math.round(capacity)+' · 恢复 '+fmt(rate)+' / 秒');
    const track=$('knifeEnergyTrack');if(track){
      const ratio=infinite>0?1:Math.max(0,Math.min(1,blade.energy/capacity));
      $('knifeEnergyFill').style.transform='scaleX('+ratio+')';
      track.setAttribute('aria-valuenow',String(infinite>0?Math.round(capacity):value));track.setAttribute('aria-valuemax',String(Math.round(capacity)));
      track.setAttribute('aria-valuetext',infinite>0?'无限能量':value+' / '+Math.round(capacity));
      track.classList.toggle('is-low',infinite<=0&&(blade.exhausted||ratio<.25));track.classList.toggle('is-infinite',infinite>0);track.classList.toggle('is-charging',infinite<=0&&charging);
      if(infinite>0)clearBladeEnergyFeedback();
    }
    renderMomentum(m);
  }
  function renderMomentum(m=P.metrics(save)){
    const row=$('knifeMomentum'),track=$('knifeMomentumTrack');if(!row||!track)return;
    const active=frenzy>0,max=active?Math.max(.001,m.infiniteDuration):m.energyRequired,value=active?frenzy:m.infiniteUnlocked?energy:0,ratio=Math.max(0,Math.min(1,value/max));
    $('knifeMomentumFill').style.transform='scaleX('+ratio+')';
    track.setAttribute('aria-label',active?'无限能量剩余时间':'无限能量刀势');track.setAttribute('aria-valuenow',String(Number(value.toFixed(2))));track.setAttribute('aria-valuemax',String(max));
    track.setAttribute('aria-valuetext',active?'无限能量剩余 '+frenzy.toFixed(1)+' 秒':m.infiniteUnlocked?fmt(energy)+' / '+fmt(max)+' 点刀势':'尚未解锁无限能量天赋');
    row.classList.toggle('is-active',active);row.classList.toggle('is-locked',!active&&!m.infiniteUnlocked);
  }
  function renderEnergy(){
    const m=P.metrics(save);setText('energyValue',frenzy>0?frenzy.toFixed(1)+'s':fmt(energy)+' / '+m.energyRequired);
    $('energyFill').style.width=(frenzy>0?frenzy/m.infiniteDuration*100:energy/m.energyRequired*100)+'%';
    setText('energyHint',!m.infiniteUnlocked?'未解锁无限能量':frenzy>0?'无限能量中！':'积满 '+m.energyRequired+' 点刀势，触发 '+fmt(m.infiniteDuration)+' 秒无限能量。');
    $('frenzyBanner').hidden=true;
    renderMomentum(m);
  }
  function updateInventoryCounts() {
    const counts=save.loadout?.discovered||save.cards;
    setText('collectionTotal',fmt(P.sum(counts))+' 张');
    setText('discoveredCount',counts.filter(n=>n>0).length+' / '+inventoryDefinitions().length);
    globalThis.PackPages?.refreshNewIndicators();
  }
  function showAutomaticCards(beforeCards,beforeExperience=beforeCards) {
    const count=save.cards.reduce((total,n,i)=>total+Math.max(0,n-beforeCards[i]),0);if(!count)return;
    $('recentDrop').hidden=false;
    $('recentDrop').textContent='获得卡牌 ×'+fmt(count)+' · 结算时揭晓';
  }
  let inventoryRenderKey='';
  function equippedInventory(){return !!(save.loadout&&globalThis.PackLoadout);}
  function inventoryDefinitions(){return equippedInventory()?PackDeckRules.CARDS:P.CARDS;}
  function inventoryEntry(index,shiny){return equippedInventory()?PackLoadout.collectionEntry(save,index,shiny):P.collectionEntry(save,index,shiny);}
  const inventoryKey=()=>JSON.stringify(equippedInventory()?[save.loadout.cards,save.loadout.cardXP,save.loadout.cardQualities,save.loadout.discovered,save.loadout.shinyDiscovered,save.loadout.seenQualities,save.loadout.collectionNew]:[save.cards,save.cardExperience,save.cardQualities,save.cardShinyCounts,save.newCards]);
  function renderInventory() {
    const key=inventoryKey();if(inventoryRenderKey===key){globalThis.PackPages?.filterCollection();updateInventoryCounts();return;}inventoryRenderKey=key;
    const b=equippedInventory()?PackLoadout.bonuses(save):P.bonuses(save);
    $('cardsSummary').innerHTML='<span>刀伤 +'+Math.round((b.damage-1)*100)+'%</span><span>金币 +'+Math.round((b.gold-1)*100)+'%</span><span>刀势积攒 +'+Math.round((b.energyGain-1)*100)+'%</span>';
    $('cardsGrid').innerHTML=inventoryDefinitions().flatMap((_,i)=>{
      const total=equippedInventory()?save.loadout.discovered[i]:save.cards[i],experience=equippedInventory()?save.loadout.cardXP[i]:P.cardExperience(save,i);
      return [false,true].map(shiny=>{const {quality:q,count,isNew}=inventoryEntry(i,shiny),quality=P.QUALITIES[q];
        return '<article data-card-index="'+i+'" data-quality="'+q+'" data-shiny="'+(shiny?'1':'0')+'" data-count="'+count+'" data-total-count="'+total+'" data-experience="'+experience+'" data-aggregate="1" data-new="'+(isNew?'1':'0')+'" class="collection-card '+(count?'':'unknown')+(isNew?' is-new':'')+'" style="--quality-color:'+quality.color+'"><div class="collection-art-slot">'+(isNew?'<span class="new-card-badge" aria-hidden="true">NEW</span>':'')+'</div></article>';
      });
    }).join('');
    globalThis.PackPages?.filterCollection();
    $('storageNote').textContent=storageAvailable?'':'保存失败，请保持页面打开';
    updateInventoryCounts();
  }
  function clearCollectionNew(target,index,quality,shiny){
    if(target.loadout&&globalThis.PackLoadout)return PackLoadout.markSeen(target,index,shiny);
    let changed=false;
    for(const q of quality===null?P.QUALITIES.map((_,q)=>q):[quality])if(P.markCardSeen(target,index,q,shiny))changed=true;
    return changed;
  }
  function acknowledgeCollectionCard(index,quality,shiny=false){
    const inventoryWasCurrent=inventoryRenderKey===inventoryKey();
    let changed=false;
    if(externalChange){
      // A stale page may acknowledge a card, but must never persist its old progress.
      try{
        const raw=localStorage.getItem(P.SAVE_KEY),latest=JSON.parse(raw);
        if(!latest||latest.version!==save.version||latest.skillSchema!==save.skillSchema||!Array.isArray(latest.cards)||latest.loadout?.version!==save.loadout?.version){toast('存档已更新，请刷新后查看');return false;}
        const latestChanged=clearCollectionNew(latest,index,quality,shiny);
        if(latestChanged){
          if(localStorage.getItem(P.SAVE_KEY)!==raw)return false;
          localStorage.setItem(P.SAVE_KEY,JSON.stringify(latest));
        }
        changed=clearCollectionNew(save,index,quality,shiny)||latestChanged;
      }catch{toast('已读标记保存失败，请刷新后重试');return false;}
    }else changed=clearCollectionNew(save,index,quality,shiny);
    if(!changed)return false;
    const article=$('cardsGrid').querySelector('[data-card-index="'+index+'"][data-shiny="'+(shiny?'1':'0')+'"]');
    if(article&&!inventoryEntry(index,shiny).isNew){article.dataset.new='0';article.classList.remove('is-new');article.querySelector('.new-card-badge')?.remove();}
    inventoryRenderKey=inventoryWasCurrent?inventoryKey():'';globalThis.PackPages?.refreshNewIndicators();if(!externalChange)persist();return true;
  }
  function showLoadoutLoot(){
    for(const id of save.lastLoadoutDrop?.effects||[])effects?.activate(id);
    const loot=save.lastLoadoutDrop?.loot;if(!loot?.length)return;
    const counts=P.QUALITIES.map((_,q)=>loot.reduce((n,v)=>n+(v.quality===q?v.count:0),0));
    $('recentDrop').hidden=false;$('recentDrop').textContent=counts.map((n,q)=>n?P.QUALITIES[q].name+' ×'+fmt(n):'').filter(Boolean).join('、')+' · 结算时揭晓';
  }
  globalThis.PackGame={
    refreshUI:renderUI,
    refreshBladeEnergy:renderBladeEnergy,
    get canvasState(){return{recovery:canvasRecovery?.status,attributes:ctx.getContextAttributes?.(),contextLost:ctx.isContextLost?.()};},get feedback(){return impactFeedback;},get save(){return save;},get effects(){return effects;},get state(){return state;},get packs(){return packs;},get packRain(){return {...packRain};},get goldEvent(){return {...goldEvent};},
    get blocked(){return externalChange||!!challenge;},
    pageChanged(visible){arenaVisible=!!visible;if(!visible){pause();globalThis.KaikaFX?.dropPops?.clear();globalThis.PackTreasure?.clear();globalThis.PackRoundSummary?.hide();}else{lastFrame=0;resize();scheduleFrame();if(state==='round-result')globalThis.PackRoundSummary?.show();}},
    startNextRound(){start();},
    buyCards(id){return P.SKILLS.find(s=>s.id===id)?.repeatable?buy(id):false;},
    markCardPurchaseViewed(receipt){if(!externalChange&&save.cardPurchase===receipt){receipt.presented=true;persist();}},
    dismissCardPurchase(){if(!externalChange&&save.cardPurchase){save.cardPurchase.dismissed=true;persist();}},
    markSettlementViewed(){if(state==='round-result'&&!externalChange){save.runHarvest.presented=true;persist();}},
    changeCard(action,id,value){if(externalChange||challenge||!globalThis.PackLoadout)return false;const result=PackLoadout.change(save,action,id,value);if(!result){toast('卡槽已满或卡牌不可用');return false;}effects?.reset();blade.energy=Math.min(blade.energy,effects?effects.capacity():P.metrics(save).energyCapacity);resetPointer();renderUI();renderEnergy();persist();return result;}
  };
  globalThis.PackCollection={get luck(){return P.metrics(save).luck;},isNew:(index,quality,shiny)=>equippedInventory()?inventoryEntry(index,shiny).isNew:P.isCardNew(save,index,quality,shiny),newEntries:()=>equippedInventory()?PackLoadout.newEntries(save):P.newCardEntries(save),acknowledge:acknowledgeCollectionCard};
  function openInventory() {
    if(challenge&&!challenge.finished){toast('先完成挑战或返回工坊，再查看图鉴。');return;}
    renderInventory();resetPointer();if(globalThis.PackPages)PackPages.show('collection');else $('collectionDialog').showModal();
  }
  for(const id of ['collectionNav','inventoryBtn','viewCollection'])$(id).onclick=openInventory;
  $('helpBtn').onclick=()=>{if(challenge&&state==='playing'){pause();helpPausedBoss=true;}$('helpDialog').showModal();resetPointer();};
  $('helpDialog').addEventListener('close',()=>{if(helpPausedBoss&&state==='paused'&&!externalChange)resume();helpPausedBoss=false;});
  $('gotIt').onclick=()=>$('helpDialog').close();
  document.querySelectorAll('.close-dialog').forEach(b=>b.onclick=()=>b.closest('dialog').close());
  for(const dialog of document.querySelectorAll('dialog'))dialog.addEventListener('click',e=>{const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();});
  document.addEventListener('keydown',e=>{
    if(document.querySelector('dialog[open]')||e.repeat)return;
    if((e.code==='Space'&&!e.target.closest('button,a,input'))||e.code==='Escape'){
      if(state==='playing'){e.preventDefault();pause();}else if(state==='paused'){e.preventDefault();resume();}
    }
  });
  document.addEventListener('visibilitychange',()=>{
    resetPointer();
    if(document.hidden){if(challenge&&state==='playing')pause();persist();hiddenAt=Date.now();}
    else {
      lastFrame=0;
      if(hiddenAt!==null&&!externalChange){if(state==='playing')P.rechargeBlade(blade,(Date.now()-hiddenAt)/1000,effects?effects.capacity():P.metrics(save).energyCapacity,effects?PackEffects.config(save.loadout).recharge:P.metrics(save).rechargeRate);persist();renderUI();}
      hiddenAt=null;scheduleFrame();
    }
  });
  window.addEventListener('pagehide',persist);
  window.addEventListener('storage',e=>{
    if(e.key===P.SAVE_KEY&&e.newValue&&!externalChange){externalChange=true;state='paused';resetPointer();syncStage();renderUI();toast('存档已在另一窗口更新，请刷新');}
  });

  function renderBossSelection() {
    $('bossStageGrid').innerHTML=B.STAGES.map(stage=>{
      const record=save.bosses[stage.id],factor=record?.wins? .5:1,coins=Math.round(stage.reward*factor*P.metrics(save).goldMultiplier),count=stage.packs.reduce((sum,n)=>sum+(n?Math.max(1,Math.ceil(n*factor)):0),0);
      return '<article class="boss-stage-card" style="--boss-color:'+stage.color+'"><div class="boss-card-art">'+BA.portrait(stage.id)+'</div><div class="boss-card-meta"><span>'+stage.tag+'</span><span>'+stage.duration+' 秒</span></div><h3>'+stage.name+'</h3><p>'+stage.description+'</p><div class="boss-card-stats"><span>耐久 '+fmt(stage.hp)+'</span><span>漏弹 −'+stage.penalty+' 秒</span></div><p class="boss-card-reward">'+(record?'再次通关':'首次通关')+'：'+coins+' 金币 · '+count+' 包（自动开卡）</p><small>'+(record?'已通关 '+record.wins+' 次 · 最佳剩余 '+Math.floor(record.bestRemaining)+' 秒':'尚未通关 · 随时可挑战')+'</small><button data-boss="'+stage.id+'">进入挑战 <span>↗</span></button></article>';
    }).join('');
  }
  function openBossSelect() {
    if(!P.FEATURES.boss)return false;
    if(externalChange)return;
    if(challenge){toast('请先返回工坊，再选择其他挑战。');return;}
    bossSelectWasPlaying=state==='playing';if(bossSelectWasPlaying)pause();renderBossSelection();$('bossSelectDialog').showModal();resetPointer();
  }
  function startChallenge(id) {
    if(!P.FEATURES.boss)return false;
    if(externalChange||(challenge&&!challenge.finished))return false;
    const run=B.create(id);if(!run)return false;
    if(!normalSnapshot)normalSnapshot={state:bossSelectWasPlaying?'playing':state,packs,particles,cuts,labels,energy,frenzy,combo,lastCollect,comboUntil,spawnIn,time,packRain:{...packRain},goldEvent:{...goldEvent},blade:{...blade}};
    if(effects){normalSnapshot.effectState={...effects};effects.reset();}challenge=run;challengeReceipt=null;state='playing';packs=[];packRain=freshPackRain();goldEvent=freshGoldEvent();particles=[];cuts=[];labels=[];energy=0;frenzy=0;combo=0;
    Object.assign(blade,P.freshBlade(effects?effects.capacity():P.metrics(save).energyCapacity));resetPointer();$('bossResult').hidden=true;
    $('bossSelectDialog').close();syncStage();renderUI();renderEnergy();renderChallenge();persist();
    canvas.scrollIntoView({behavior:'smooth',block:'center'});sfx('round_start');lastFrame=performance.now();scheduleFrame();return true;
  }
  function renderChallenge() {
    if(!challenge)return;
    $('bossName').textContent=challenge.stage.name+(challenge.rage?' · 狂暴':'');
    $('bossClock').textContent=Math.ceil(challenge.remaining);$('bossClock').classList.toggle('urgent',challenge.remaining<=15);
    $('bossHealthValue').textContent=fmt(challenge.hp)+' / '+fmt(challenge.maxHp);
    $('bossHealthFill').style.width=challenge.hp/challenge.maxHp*100+'%';
    $('bossScore').textContent='已拆 '+challenge.disarmed+' 枚 · 漏弹 '+challenge.escaped+' 枚';
    $('skillStatus').textContent='划中小丑造成伤害 · 划中炸弹直接拆除';
  }
  function finishChallenge() {
    if(!challenge||!challenge.finished||challenge.settled)return;
    const beforeCards=[...save.cards],beforeExperience=save.cards.map((_,i)=>P.cardExperience(save,i));
    challengeReceipt=B.reward(save,challenge);
    if(challengeReceipt)showAutomaticCards(beforeCards,beforeExperience);challenge.settled=true;state='result';resetPointer();
    $('bossResult').hidden=false;$('bossResultTitle').textContent=challenge.outcome==='won'?'挑战成功':'挑战失败';
    $('bossResultSubtitle').textContent=challenge.outcome==='won'?'':'';
    $('bossResultStats').textContent='拆弹 '+challenge.disarmed+' 枚 · 漏弹 '+challenge.escaped+' 枚 · 命中 '+challenge.hits+' 刀';
    $('bossResultReward').textContent=challengeReceipt?'+'+challengeReceipt.coins+' 金币 · +'+challengeReceipt.packs.reduce((a,b)=>a+b,0)+' 包':'无奖励';
    syncStage();renderUI();renderEnergy();persist();sfx(challengeReceipt?'reveal_done':'ui_danger');
    if(challengeReceipt?.drops?.length)globalThis.KaikaFX?.popDrops?.({loot:challengeReceipt.drops});
  }
  function leaveChallenge() {
    if(!challenge||!normalSnapshot)return false;
    const snapshot=normalSnapshot;challenge=null;normalSnapshot=null;challengeReceipt=null;
    state=snapshot.state;packs=snapshot.packs;particles=snapshot.particles;cuts=snapshot.cuts;labels=snapshot.labels;energy=snapshot.energy;frenzy=snapshot.frenzy;combo=snapshot.combo;lastCollect=snapshot.lastCollect;comboUntil=snapshot.comboUntil;spawnIn=snapshot.spawnIn;time=snapshot.time;packRain=snapshot.packRain||freshPackRain();goldEvent=snapshot.goldEvent||freshGoldEvent();
    if(effects&&snapshot.effectState)Object.assign(effects,snapshot.effectState);Object.assign(blade,snapshot.blade);resetPointer();$('bossResult').hidden=true;syncStage();renderUI();renderEnergy();persist();return true;
  }
  function stepEffects(dt) {
    const before=effects?.infinite||0;effects?.step(dt,pointer);
    if(before<=0&&effects?.infinite>0)visual('haptic.frenzy',()=>globalThis.PackHaptics?.play('frenzy'));
  }
  function updateChallenge(elapsed) {
    if(!challenge||challenge.finished)return;
    time+=elapsed;save.stats.seconds+=elapsed;save.runHarvest.seconds=Math.min(86400,(save.runHarvest.seconds||0)+elapsed);frenzy=Math.max(0,frenzy-elapsed);
    stepEffects(elapsed);if(challenge.finished){finishChallenge();return;}
    const escaped=challenge.escaped;B.step(challenge,elapsed);
    if(challenge.escaped>escaped){const penalty=(challenge.escaped-escaped)*challenge.stage.penalty;labels.push({x:W*.5,y:H*.62,text:'漏弹 −'+penalty+' 秒',life:1,color:'#efa589'});toast('炸弹掉出游戏区域，剩余时间 −'+penalty+' 秒');sfx('ui_danger');}
    if(challenge.finished){finishChallenge();return;}
    uiIn-=elapsed;saveIn-=elapsed;
    if(uiIn<=0){renderUI();renderEnergy();renderChallenge();uiIn=.1;}
    if(saveIn<=0){persist();saveIn=5;}
  }
  $('bossNav').onclick=openBossSelect;$('bossPortalBtn').onclick=openBossSelect;
  $('bossStageGrid').onclick=e=>{const button=e.target.closest('[data-boss]');if(button)startChallenge(button.dataset.boss);};
  $('bossSelectDialog').addEventListener('close',()=>{if(!challenge&&bossSelectWasPlaying&&state==='paused'&&!externalChange)resume();bossSelectWasPlaying=false;});
  $('exitBossBtn').onclick=leaveChallenge;$('backFromBoss').onclick=leaveChallenge;$('retryBoss').onclick=()=>{if(challenge)startChallenge(challenge.id);else start();};

  function update(dt) {
    time+=dt;save.stats.seconds+=dt;
    const m=P.metrics(save);
    frenzy=Math.max(0,frenzy-dt);
    stepEffects(dt);
    updateGoldEvent(dt);
    if(!updatePackRain(dt)){spawnIn-=dt;if(spawnIn<=0){spawn();spawnIn+=m.spawnInterval;}}
    for(const p of packs){
      // The fall-speed skill changes only vertical flight after the apex.
      const ascent=p.vy<0?(p.gravity>0?Math.min(dt,-p.vy/p.gravity):dt):0;
      const speed=effects?effects.speed(p):1,flight=(ascent+(dt-ascent)*m.fallSpeed)*speed;
      p.x+=p.vx*dt*speed;p.y+=p.vy*flight+.5*p.gravity*flight*flight;p.vy+=p.gravity*flight;
      p.angle+=p.spin*dt*speed;p.flash=Math.max(0,p.flash-dt);
      if(p.y>H+p.h&&p.vy>0&&p.hp>0){if(p.rain)p.hp=0;else launch(p);}
    }
    for(const p of packs)if(p.hp<=0)globalThis.ReferencePackArt?.releaseBody?.(p);
    packs=packs.filter(p=>p.hp>0);
    uiIn-=dt;saveIn-=dt;
    if(uiIn<=0){renderUI();renderEnergy();uiIn=.15;}
    if(saveIn<=0){persist();saveIn=5;}
  }
  function drawWorld() {
    ctx.fillStyle='#233337';ctx.fillRect(0,0,W,H);
    visual('draw.backdrop',()=>renderer.drawBackdrop(),resetDrawing);
    visual('draw.effects.background',()=>effects?.drawBackground(ctx),resetDrawing);
    if(challenge)visual('draw.boss',()=>BA.draw(ctx,challenge,W,H,time),resetDrawing);
    else if(!visual('draw.packs',()=>{for(const p of packs)renderer.drawPack(p);},resetDrawing)){
      for(const p of packs){ctx.fillStyle=P.PACKS[p.type].color;ctx.fillRect(p.x-p.w/2,p.y-p.h/2,p.w,p.h);}
    }
    visual('draw.effects',()=>effects?.draw(ctx),resetDrawing);
    for(const p of particles){ctx.globalAlpha=Math.max(0,p.life/p.max);ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,p.size,p.size*.65);}ctx.globalAlpha=1;
    for(const c of cuts){ctx.save();ctx.translate(c.x,c.y);ctx.rotate(c.angle);ctx.globalAlpha=c.life/.15;ctx.strokeStyle=c.splash?'#a9cce3':'#f8ffe9';ctx.lineWidth=c.splash?2:3;ctx.beginPath();ctx.moveTo(-60,0);ctx.lineTo(60,0);ctx.stroke();ctx.restore();}
    ctx.textAlign='center';
    for(const l of labels){ctx.globalAlpha=Math.min(1,l.life*3);ctx.fillStyle=l.color;ctx.font=(l.text.startsWith('−')?'600 18px':'500 13px')+' Inter, sans-serif';ctx.fillText(l.text,l.x,l.y);}ctx.globalAlpha=1;
  }
  function draw(dt) {
    // Smooth only the visual heading. The tip and hit path keep the actual input position.
    if(state==='playing'){
      const h=Math.min(dt,.05),omega=20,error=Math.atan2(Math.sin(bladeAngle-bladeTargetAngle),Math.cos(bladeAngle-bladeTargetAngle)),decay=Math.exp(-omega*h),drift=bladeAngularVelocity+omega*error;
      let nextError=(error+drift*h)*decay,nextVelocity=(bladeAngularVelocity-omega*drift*h)*decay;
      if(error===0||error*nextError<0){nextError=0;nextVelocity=0;}
      bladeAngle=Math.atan2(Math.sin(bladeTargetAngle+nextError),Math.cos(bladeTargetAngle+nextError));bladeAngularVelocity=nextVelocity;
    }
    if(pointer){pointer.angle=bladeAngle;pointer.targetAngle=bladeTargetAngle;}
    if(state!=='paused'){
      for(const p of particles){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=220*dt;}
      particles=particles.filter(p=>p.life>0);
      for(const l of labels){l.life-=dt;l.y-=38*dt;}labels=labels.filter(l=>l.life>0);
      for(const c of cuts)c.life-=dt;cuts=cuts.filter(c=>c.life>0);
      for(const p of trail)p.life-=dt;trail=trail.filter(p=>p.life>0);
    }
    if(time>comboUntil)$('combo').classList.remove('show');
    // drawWorld and the feedback compositor both paint an opaque full surface.
    // Avoid a redundant full-resolution clear; their fallback still covers blank backgrounds.
    ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
    ctx.setTransform(DPR,0,0,DPR,0,0);
    if(!impactFeedback||!visual('draw.feedback',()=>impactFeedback.render(ctx,drawWorld,W,H),resetDrawing))drawWorld();
    const identity=globalThis.KaikaIdentity,showBlade=!!(pointer&&state==='playing'&&identity?.drawCursor);
    const bladeLook=effects?effects.bladeVisual():{weapon:'normal',energy:blade.energy/P.metrics(save).energyCapacity,exhausted:blade.exhausted,infinite:frenzy>0,charging:blade.energy<P.metrics(save).energyCapacity&&blade.idle>=P.BLADE.rechargeDelay};
    canvas.classList.toggle('blade-pointer',showBlade);
    if(showBlade){
      visual('draw.cursor',()=>identity.drawCursor(ctx,trail,pointer,{...bladeLook,time},identity.get(bladeLook.weapon),motionPreference?.matches||false),resetDrawing);
    }else{
    const colors=identity?.bladeState?.(bladeLook)?.colors||{base:bladeLook.infinite?'#edb958':bladeLook.exhausted?'#886568':bladeLook.charging?'#5fb8d4':bladeLook.energy<.25?'#d38a3d':'#8edbd8',light:'#f2ffef',shadow:'#427d80'};
    if(trail.length>1){
      ctx.lineCap='round';ctx.lineJoin='round';
      for(let i=1;i<trail.length;i++){const a=trail[i-1],b=trail[i];ctx.globalAlpha=Math.max(0,b.life/.17);ctx.strokeStyle=colors.base;ctx.lineWidth=1+i/trail.length*4;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}
      ctx.globalAlpha=1;const p=trail.at(-1);ctx.fillStyle=colors.light;ctx.beginPath();ctx.arc(p.x,p.y,3,0,Math.PI*2);ctx.fill();
    }
    if(pointer&&state==='playing') {
      const radius=Math.max(6,P.metrics(save).bladeRange*Math.min(W,H));ctx.strokeStyle=colors.shadow;ctx.lineWidth=2;ctx.beginPath();ctx.arc(pointer.x,pointer.y,radius,0,Math.PI*2);ctx.stroke();
      ctx.strokeStyle=colors.base;ctx.beginPath();ctx.arc(pointer.x,pointer.y,radius,-Math.PI/2,-Math.PI/2+Math.PI*2*blade.energy/P.metrics(save).energyCapacity);ctx.stroke();
    }
    }
  }
  function finishRound(){
    if(challenge||save.roundActive||state==='round-result')return;visual('feedback.clear',()=>impactFeedback?.clear());state='round-result';visual('haptic.round-end',()=>globalThis.PackHaptics?.play('round-end'));packRain=freshPackRain();goldEvent=freshGoldEvent();save.runHarvest.completed=true;resetPointer();
    $('bossResult').hidden=!!globalThis.PackRoundSummary;$('bossResultTitle').textContent='本局结束';$('bossResultSubtitle').textContent='';$('bossResultStats').textContent='';$('bossResultReward').textContent='';globalThis.KaikaFX?.dropPops?.clear();globalThis.PackTreasure?.clear();syncStage();renderUI();persist();globalThis.PackRoundSummary?.show();
  }
  let framePending=false;
  function scheduleFrame(){if(!framePending){framePending=true;requestAnimationFrame(frame);}}
  function frame(stamp) {
    framePending=false;
    if(frameFault||canvasRecovery?.lost)return;
    if(!arenaVisible||document.hidden){lastFrame=0;globalThis.KaikaDiagnostics?.resetFrameClock?.();return;}
    globalThis.KaikaDiagnostics?.frame(stamp);
    const frameStarted=globalThis.KaikaDiagnostics?.cost?performance.now():0;
    if(globalThis.PackPages&&PackPages.current!=='arena'){lastFrame=0;return;}
    try{
    if(globalThis.KaikaRuntime?.safeCanvas&&lastFrame&&stamp-lastFrame<1000/KaikaRuntime.fps-.5){scheduleFrame();return;}
    const elapsed=Math.max(0,(stamp-(lastFrame||stamp))/1000),dt=Math.min(elapsed,.05);lastFrame=stamp;
    if(!document.hidden){
      if(state==='playing'){let left=elapsed;while(left>1e-8&&state==='playing'){
        const step=Math.min(.05,left,challenge?left:save.roundRemaining);if(step<=0){finishRound();break;}
        const m=P.metrics(save),capacity=effects?effects.capacity():m.energyCapacity,rate=effects?PackEffects.config(save.loadout).recharge:m.rechargeRate;
        const beforeRecharge=blade.energy;P.rechargeBlade(blade,step,capacity,rate);effects?.onBaseRecharge(blade.energy-beforeRecharge);
        if(challenge)updateChallenge(step);else{P.tickRound(save,step);update(step);if(!save.roundActive&&!challenge)finishRound();}left-=step;
      }}else if(state==='ready')time+=dt;if(combatDirty){combatDirty=false;renderUI();persist();uiIn=.15;saveIn=5;}draw(dt);
    }
    }catch(error){
      frameFault=true;state='paused';globalThis.KaikaDiagnostics?.report('game.frame',error);
      visual('frame.cleanup',()=>{resetPointer();globalThis.KaikaFX?.dropPops?.clear();globalThis.PackTreasure?.clear();syncStage();persist();toast('运行异常，已暂停并记录。请打开运行日志。');});
    }finally{globalThis.KaikaDiagnostics?.cost?.('game.frame',performance.now()-frameStarted);if(!frameFault&&state!=='paused')scheduleFrame();else globalThis.KaikaDiagnostics?.resetFrameClock?.();}
  }
  canvasRecovery=globalThis.PackCanvasRecovery?.create(canvas,ctx,{
    onLost(){
      visual('diagnostics.canvas-loss',()=>globalThis.KaikaDiagnostics?.captureCanvasLoss?.());lastFrame=0;globalThis.KaikaDiagnostics?.resetFrameClock?.();pause();resetPointer();persist();
      visual('canvas.cleanup',()=>{visual('feedback.clear',()=>impactFeedback?.clear());globalThis.KaikaFX?.dropPops?.clear();globalThis.PackTreasure?.clear();globalThis.ReferencePackArt?.clearOpenings();});
      document.dispatchEvent(new CustomEvent('kaika:canvas-state',{detail:{lost:true}}));
    },
    onRestored(){
      resize({restoring:true});ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.fillStyle='#233337';ctx.fillRect(0,0,W,H);lastFrame=0;globalThis.KaikaDiagnostics?.resetFrameClock?.();scheduleFrame();
      document.dispatchEvent(new CustomEvent('kaika:canvas-state',{detail:{lost:false}}));
    }
  });
  document.addEventListener('load',()=>{if(state==='paused')scheduleFrame();},true);
  document.fonts?.ready?.then(()=>{if(state==='paused')scheduleFrame();});
  mountControls();resize();syncStage();renderUI();renderEnergy();persist();
  if(save.balanceRefund>0)setTimeout(()=>toast('数值调整：超出新等级上限的投入 '+fmt(save.balanceRefund)+' 金币已返还，其余已学等级保留。'),450);
  if(save.respecRefund>0)setTimeout(()=>toast('技能树已更新，旧技能投入 '+fmt(save.respecRefund)+' 金币已返还，可重新分配。'),500);
  if(save.refundedCoins>0)setTimeout(()=>toast('自动飞刀已移除，返还 '+fmt(save.refundedCoins)+' 金币。原有升级已接入技能树。'),350);
  if(save.autoOpened.count>0){showAutomaticCards(save.cards.map((n,i)=>n-save.autoOpened.cards[i]));setTimeout(()=>toast('旧存档的 '+fmt(save.autoOpened.count)+' 包已自动开卡，加成已生效。'),700);}
  scheduleFrame();
})();
