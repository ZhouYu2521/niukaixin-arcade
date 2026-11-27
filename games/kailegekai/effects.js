/* Collectible mechanics and deterministic combat simulation. No DOM or wall-clock timers. */
(() => {
  'use strict';
  const definitions = [
    ['hitGold','拾金甲','收益',1],
    ['rare','慧眼识珍','收益',2],
    ['openingGold','金色封蜡','收益',1],
    ['pokemon','宝可梦之友','收益',2],
    ['triple','三锋螳','刀法',2],
    ['hitEnergy','汲能','能量',1],
    ['idleRecharge','蓄电蜥','能量',1],
    ['idleDamage','守株待包','刀法',1],
    ['laser','皮卡丘·雷光','周期',2,'pokemon'],
    ['randomSlash','追斩','刀法',2],
    ['mirror','镜像之痕','刀法',2],
    ['idleHaste','寂静节拍','周期',1],
    ['flame','喷火龙·吐息','周期',2,'pokemon'],
    ['daggers','四角飞刃','周期',2],
    ['critRate','会心','伤害',1],
    ['critDamage','致命锋芒','伤害',2],
    ['slow','呆呆王·迟缓','周期',1,'pokemon'],
    ['freeze','急冻鸟·极寒','周期',3,'pokemon'],
    ['emptySlash','最后一刀','能量',3],
    ['smallBattery','轻量刀柄','能量',1],
    ['comboDamage','乘胜追击','伤害',1],
    ['burn','余烬','状态',1],
    ['killTime','争分夺秒','收益',2],
    ['infinite','无尽蓄势','能量',3],
    ['overdrive','重负锋刃','伤害',2],
    ['bossDamage','破王','伤害',2],
    ['shadow','迟到的影子','刀法',3],
    ['poison','阿柏怪·剧毒','状态',2,'pokemon'],
    ['frostRing','霜晶海豹','周期',2,'pokemon'],
    ['wide','宽刃','刀法',1],
    ['longTrail','长虹','刀法',3],
    ['reverse','反方向的刀','刀型',2,'weapon'],
    ['silk','白丝刀','刀型',2,'weapon'],
    ['jump','跳刀','刀型',2,'weapon'],
    ['katana','武士刀','刀型',2,'weapon'],
    ['finisher','必杀之刃','刀型',3,'weapon'],
    ['marks','三相印记','状态',2],
    ['snake','贪吃蛇','刀型',3,'weapon']
  ];
  const TRIGGER_MARKS=1,TRIGGER_CHASE=2;
  const QUALITY_NAMES=Object.freeze(['普通','罕见','稀有','史诗','传说','远古']);
  // Quality and training share a bounded budget; multi-axis effects split it.
  const QUALITY_POWER=Object.freeze([1,1.08,1.18,1.32,1.5,1.75]);
  const GROWTH=Object.freeze({levelPower:.015,maxLevel:27,evolutionAt:Object.freeze([3,9,27])});
  function cleanCombatState(raw){
    const remaining=(value,max)=>Number.isFinite(value)?Math.max(0,Math.min(max,value)):0;
    return {finisherCooldown:remaining(raw?.finisherCooldown,4),emptySlashCooldown:remaining(raw?.emptySlashCooldown,1),emptySlashArmed:raw?.emptySlashArmed!==false,bladeEnergy:Number.isFinite(raw?.bladeEnergy)?Math.max(0,raw.bladeEnergy):null,bladeExhausted:raw?.bladeExhausted===true,bladeIdle:remaining(raw?.bladeIdle,86400)};
  }
  const stageOf=lv=>GROWTH.evolutionAt.filter(n=>lv>=n).length;
  const NATIVE_QUALITY=[1,2,1,2,3,2,2,1,3,3,3,2,2,3,2,3,3,4,4,1,3,2,3,4,3,4,4,3,4,2,4,4,4,4,4,5,3,5];
  const qualityOf=card=>Math.max(0,Math.min(5,Math.floor(Number(card?.quality??card?.visualRarity??0)||0)));
  const statsCache=new Map();
  function cardStats(cardOrId,lv=1,quality){
    const c=typeof cardOrId==='string'?cardsById.get(cardOrId):cardOrId;
    if(!c)return null;
    const level=Math.max(1,Math.min(GROWTH.maxLevel,Math.floor(Number(lv)||1))),q=quality==null?qualityOf(c):Math.max(0,Math.min(5,Math.floor(Number(quality)||0))),key=c.id+':'+level+':'+q;
    if(statsCache.has(key))return statsCache.get(key);
    const stage=stageOf(level),power=QUALITY_POWER[q]+GROWTH.levelPower*(level-1),root=Math.sqrt(power);
    const values={
      hitGold:{goldShare:.18*power},rare:{weight:1+.8*power},openingGold:{chance:.25*root,goldShare:.7*root},pokemon:{weight:1+.6*power},
      triple:{bladeDamage:.3*power},hitEnergy:{energy:power},idleRecharge:{energyPerSecond:12*power},idleDamage:{damage:1.8*power,interval:.5},laser:{damage:.8*power,interval:4},randomSlash:{chance:.25*root,damage:.8*root},mirror:{bladeDamage:.7*power},idleHaste:{clock:1+.25*power},flame:{damage:1.5*power,burnDamage:.08*power,interval:3},daggers:{damage:.9*power,interval:5},critRate:{chance:.25*power},critDamage:{critical:1.5+1.22*power},slow:{slow:.5*root,duration:2.5*root,interval:8},freeze:{duration:1.1*root,interval:9.5},emptySlash:{damage:3*power,rearmRatio:.3,cooldown:1},smallBattery:{capacity:60,recharge:25+25*power},comboDamage:{perCombo:.012*power,cap:2*power},burn:{damage:.08*power,interval:.5,stackPower:.5},killTime:{seconds:.5*power},infinite:{charge:6/root,duration:2.5*root},overdrive:{damage:1+.45*power,cost:1.6},bossDamage:{damage:1+.45*power,normalDamage:1+.2*power},shadow:{damage:.35*power,delay:2},poison:{damage:.08*power,interval:1,stackPower:.5},frostRing:{duration:.94*root,radius:.22*root,interval:4},wide:{width:.025*power},longTrail:{perLength:.08*power,cap:2*power},reverse:{damage:1+.6*power},silk:{damage:3*root,cost:15},jump:{damage:2*root,cost:12},katana:{damage:root,cap:3,cost:10},finisher:{cost:85/power**.05,damage:8*root,cooldown:4},marks:{damage:.45*power,radius:.18},snake:{appleCurve:10,perApple:.015*power,energyPerApple:2*power,recharge:6*power,tailPerApple:.08*power,damage:.5*power,interval:.25}
    };
    const result=Object.freeze({id:c.id,quality:q,qualityName:QUALITY_NAMES[q],level,stage,power,...(c.step?{bonus:c.step*power}:values[c.id])});statsCache.set(key,result);return result;
  }
  const parameters=(s,id)=>{const i=(cardIndices.get(id)??-1)+6;return cardStats(id,Math.max(1,level(s,id)),s.cardQualities?.[i]);};
  const rounded=n=>String(Number(n.toFixed(2))),pct=n=>rounded(n*100)+'%';
  function describe(cardOrId,lv=1,quality){
    const c=typeof cardOrId==='string'?cardsById.get(cardOrId):cardOrId,v=cardStats(c,lv,quality);if(!v)return '';
    if(c.step)return c.description+' +'+pct(v.bonus);
    const text={
      hitGold:()=>`伤害卡包时，按削去耐久比例获得该包${pct(v.goldShare)}的金币。`,rare:()=>`开包时，稀有及以上品质的抽取权重提高${pct(v.weight-1)}。`,openingGold:()=>`每包有${pct(v.chance)}概率额外获得该包${pct(v.goldShare)}的金币。`,pokemon:()=>`棱光鳐、火鼻兽等6种宝可梦卡的抽取权重提高${pct(v.weight-1)}。`,triple:()=>`挥刀产生三道痕；两道附刃各造成${pct(v.bladeDamage)}刀伤。`,hitEnergy:()=>`每次有效伤害恢复${rounded(v.energy)}点能量。`,idleRecharge:()=>`静止0.35秒后，每秒额外回能${rounded(v.energyPerSecond)}。`,idleDamage:()=>`刀静止0.35秒后，每${v.interval}秒对刀尖周围造成${pct(v.damage)}刀伤。`,laser:()=>`每${v.interval}秒从刀的位置向八方发射激光，各造成${pct(v.damage)}刀伤。`,randomSlash:()=>`造成伤害时有${pct(v.chance)}概率追斩随机卡包，造成该次基础伤害的${pct(v.damage)}。`,mirror:()=>`中心对称刀痕额外造成${pct(v.bladeDamage)}刀伤。`,idleHaste:()=>`刀静止0.35秒后，周期技能以${rounded(v.clock)}倍频率发动。`,flame:()=>`每${v.interval}秒沿刀移动方向喷火，造成${pct(v.damage)}刀伤并附加灼烧。`,daggers:()=>`每${v.interval}秒从屏幕四角朝刀的位置发射贯穿飞刀，各造成${pct(v.damage)}刀伤。`,critRate:()=>`暴击率增加${rounded(v.chance*100)}个百分点（基础10%）。`,critDamage:()=>`暴击伤害倍率提升至${pct(v.critical)}。`,slow:()=>`每${v.interval}秒全屏卡包减速${pct(v.slow)}，持续${rounded(v.duration)}秒；Boss计时不变。`,freeze:()=>`每${v.interval}秒全屏冰冻${rounded(v.duration)}秒；不影响Boss计时。`,emptySlash:()=>`能量由正数耗尽时，全屏斩击造成${pct(v.damage)}刀伤；再次发动需恢复至30%能量，且间隔至少1秒。`,smallBattery:()=>`能量上限降低40%，每秒回能×${rounded(v.recharge/25)}；与能量天赋一起计算。`,comboDamage:()=>`每连击增加${pct(v.perCombo)}伤害，最多增加${pct(v.cap)}。`,burn:()=>`攻击附加灼烧，每0.5秒造成${pct(v.damage)}刀伤×√灼烧层数，并减一层。`,killTime:()=>`击破卡包，当前局剩余时间 +${rounded(v.seconds)}秒，每局累计最多加30秒。`,infinite:()=>`静止0.35秒后蓄力${rounded(v.charge)}秒，进入${rounded(v.duration)}秒无限能量。`,overdrive:()=>`伤害提高${pct(v.damage-1)}，能量消耗提高60%。`,bossDamage:()=>`对普通卡包伤害提高${pct(v.normalDamage-1)}，对Boss伤害提高${pct(v.damage-1)}。`,shadow:()=>`延后${v.delay}秒重放玩家刀路和点击攻击，造成原攻击基础伤害的${pct(v.damage)}。`,poison:()=>`攻击附加毒，每秒造成${pct(v.damage)}刀伤×√毒层数，层数逐秒增长。`,frostRing:()=>`每${v.interval}秒冰冻周围${pct(v.radius)}屏幕短边内卡包${rounded(v.duration)}秒。`,wide:()=>`刀口判定半径增加屏幕短边的${pct(v.width)}。`,longTrail:()=>`移动留下的刀痕持续保留；碰到旧刀痕时重置。拖尾越长伤害越高，最多提高${pct(v.cap)}。`,reverse:()=>`上下左右翻转；按住拖动按距离耗能，松手沿刀路对每包结算一次伤害，伤害提高${pct(v.damage-1)}。`,silk:()=>`按住拖动缠绕穿过的包；松手统一消耗15能量，造成${pct(v.damage)}刀伤并留下丝痕。`,jump:()=>`点击消耗12能量，从屏幕左右两侧交替朝鼠标发射贯穿飞刀，造成${pct(v.damage)}刀伤。`,katana:()=>`滑动不造成伤害；点击消耗10能量，在鼠标处斩击。点击间隔越长伤害越高，最高${pct(v.damage*v.cap)}刀伤。`,finisher:()=>`点击消耗${rounded(v.cost)}能量；能量充足时秒杀普通卡包，对Boss造成${pct(v.damage)}刀伤。每次攻击后冷却${v.cooldown}秒，无限能量不跳过冷却。`,marks:()=>`每三次命中触发短边${pct(v.radius)}半径爆炸，造成${pct(v.damage)}本次基础伤害。`,snake:()=>`拖尾每${v.interval}秒造成${pct(v.damage)}刀伤。移动吃苹果可回能，提高能量上限、刀伤和拖尾持续时间。`
    };
    return text[c.id]?.()||c.description;
  }
  const CARDS = definitions.map(([effect,name,group,rarity,kind],i)=>({id:effect,effect,name:globalThis.KaikaIdentity?.get(effect).name||name,effectName:name,familyId:globalThis.KaikaIdentity?.get(effect).familyId||null,group,rarity,quality:NATIVE_QUALITY[i],description:'',kind:kind||'passive',type:i%3,symbol:kind==='weapon'?'blade':group==='收益'?'coin':group==='能量'?'focus':group==='状态'?'sun':'cleave',step:0}));
  const cardsById=new Map(CARDS.map(c=>[c.id,c])),cardIndices=new Map(CARDS.map((c,i)=>[c.id,i]));
  // Public summaries and UI text use the same parameter table as combat.
  CARDS.forEach(c=>{c.description=describe(c,1,c.quality);});
  const level = (s,id) => { const i=(cardIndices.get(id)??-1)+6;return i<6||!Number.isSafeInteger(s.cards?.[i])||s.cards[i]<=0?0:s.cardXP?Math.min(27,1+Math.floor((s.cardXP[i]||0)/100)):Math.min(27,s.cards[i]); };
  const activeLevel=(s,id)=>((s.equipped||[]).includes(id)||s.weapon===id)?level(s,id):0;
  const config = s => {
    const has=id=>activeLevel(s,id)>0,smallBattery=has('smallBattery'),overdrive=has('overdrive')?parameters(s,'overdrive'):null;
    return { capacity:(s.baseCapacity||100)*(smallBattery?.6:1),recharge:(s.baseRecharge||25)*(smallBattery?parameters(s,'smallBattery').recharge/25:1),cost:overdrive?overdrive.cost:1,damage:overdrive?overdrive.damage:1,critRate:.1+(has('critRate')?parameters(s,'critRate').chance:0),critMultiplier:has('critDamage')?parameters(s,'critDamage').critical:1.5,width:has('wide')?parameters(s,'wide').width:0 };
  };
  const distanceToSegment=(p,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/l)):0;return Math.hypot(p.x-a.x-dx*t,p.y-a.y-dy*t);};
  function segmentsCross(a,b,c,d) {
    const cross=(p,q,r)=>(q.x-p.x)*(r.y-p.y)-(q.y-p.y)*(r.x-p.x);
    return Math.max(Math.min(a.x,b.x),Math.min(c.x,d.x))<=Math.min(Math.max(a.x,b.x),Math.max(c.x,d.x))+1e-8&&Math.max(Math.min(a.y,b.y),Math.min(c.y,d.y))<=Math.min(Math.max(a.y,b.y),Math.max(c.y,d.y))+1e-8&&cross(a,b,c)*cross(a,b,d)<=0&&cross(c,d,a)*cross(c,d,b)<=0;
  }
  let nextContactEpoch=0;
  class Runtime {
    constructor(save,host,random=Math.random) { this.save=save;this.host=host;this.random=random;this.reset();this.restoreBlade(); }
    reset(newRound=false) { this.combat=newRound?this.save.combatState=cleanCombatState():this.save.combatState||(this.save.combatState=cleanCombatState());this.contactEpoch=++nextContactEpoch;this.gesture=null;this.age=0;this.idle=0;this.charge=0;this.infinite=0;this.clock={};this.shadows=[];this.projectiles=[];this.visuals=[];this.vfx=[];this.visibleParticles=[];this.impacts=[];this.impactTimes=new WeakMap();this.snow=[];this.snowEmitters=new WeakMap();this.snowSerial=0;this.flash=null;this.path=[];this.silk=[];this.silkMarks=new WeakMap();this.marked=new Set();this.apples=0;this.apple=null;this.lastClick=-10;this.side=0;this.lastDirection=null;this.fxSeed=0x7f4a7c15;this.statusBoxes=[];this.castVisuals=[];this.petWatermarks=[];this.petQueue=[];this.petCooldown=new Map();this.lastChargeFx=-1; }
    stats(id) { return parameters(this.save,id); }
    captureBlade(){const b=this.host.blade;this.combat.bladeEnergy=Math.max(0,Math.min(this.capacity(),b.energy));this.combat.bladeExhausted=b.exhausted;this.combat.bladeIdle=b.idle;}
    restoreBlade(){const s=this.combat,b=this.host.blade;if(!Number.isFinite(s.bladeEnergy))return;b.energy=Math.min(this.capacity(),Math.max(0,s.bladeEnergy));b.exhausted=b.energy===0||s.bladeExhausted===true;b.idle=s.bladeIdle||0;if(b.energy>=Math.min(30,this.capacity()))b.exhausted=false;}
    has(id) { return activeLevel(this.save,id)>0; }
    owns(id) { return level(this.save,id)>0; }
    weapon() { return this.save.weapon&&this.owns(this.save.weapon)?this.save.weapon:'normal'; }
    resize(sx,sy) {
      if(this.gesture)this.cancelGesture();
      const point=p=>{p.x*=sx;p.y*=sy;};
      this.vfx.forEach(v=>{v.x*=sx;v.y*=sy;v.vx*=sx;v.vy*=sy;if(v.to)point(v.to);if(v.anchor){v.anchor.lastX*=sx;v.anchor.lastY*=sy;}});this.castVisuals.forEach(point);this.impacts.forEach(point);this.snow.forEach(v=>{point(v);v.vx*=sx;v.vy*=sy;v.size*=Math.min(sx,sy);});
      this.path.forEach(point);this.silk.forEach(path=>path.forEach(point));
      const size=this.host.size(),oldShort=Math.min(size.w/sx,size.h/sy),ringScale=oldShort>0?size.short/oldShort:1;
      for(const p of this.marked)for(const mark of this.silkMarks.get(p)?.values()||[])mark.width*=ringScale;
      this.visuals.forEach(v=>{point(v.a);if(v.ring)v.b.x=['slow','freeze'].includes(v.profile?.effectId)?this.globalRadius(v.a,v.profile.effectId==='slow'?.72:1):v.b.x*ringScale;else{point(v.b);v.halfWidth=(v.halfWidth||0)*ringScale;}});
      this.shadows.forEach(s=>{for(const mark of s.contacts||[])mark.width*=ringScale;s.paths?.forEach(path=>path.forEach(point));if(s.projectile){point(s.projectile);s.projectile.vx*=sx;s.projectile.vy*=sy;}});
      this.projectiles.forEach(s=>{point(s);s.vx*=sx;s.vy*=sy;});if(this.apple)point(this.apple);
      if(this.lastDirection)point(this.lastDirection);
    }
    appleGrowth() { return 10*Math.log1p(this.apples/10); }
    capacity() { return config(this.save).capacity+(this.weapon()==='snake'?this.appleGrowth()*this.stats('snake').energyPerApple:0); }
    damage() {
      // Bonuses to the same attribute add; attacks and delayed echoes keep their own coefficients.
      let bonus=config(this.save).damage-1;
      if(this.weapon()==='reverse')bonus+=this.stats('reverse').damage-1;
      if(this.weapon()==='snake')bonus+=this.appleGrowth()*this.stats('snake').perApple;
      if(this.has('comboDamage'))bonus+=Math.min(this.stats('comboDamage').cap,this.host.combo()*this.stats('comboDamage').perCombo);
      if(this.has('longTrail'))bonus+=Math.min(this.stats('longTrail').cap,this.path.reduce((sum,p,i)=>i&&!p.break?sum+Math.hypot(p.x-this.path[i-1].x,p.y-this.path[i-1].y)/Math.max(1,this.host.size().short):sum,0)*this.stats('longTrail').perLength);
      return this.host.baseDamage()*(1+bonus);
    }
    surfaceTime() { return this.host.visualTime?.()??this.age; }
    trailAt(point){const end=this.path.at(-1);return !!point&&this.path.length>1&&!end.break&&Math.hypot(end.x-point.x,end.y-point.y)<.5;}
    bladeIdentity(){return this.weapon()!=='normal'?this.weapon():this.has('wide')?'wide':'normal';}
    bladeVisual(){
      const b=this.host.blade,weapon=this.weapon(),cfg=config(this.save),clickWeapon=['silk','jump','katana','finisher'].includes(weapon);
      const rules=globalThis.PackDeckRules,art=globalThis.PackCardArt,index=rules?.CARDS.findIndex(c=>c.id===weapon)??-1,paletteId=index>=0&&(this.save.cardAppearance?.[index]&1)?art?.loadoutModel(this.save,index)?.paletteId:null;
      return {weapon:this.bladeIdentity(),paletteId,hasTrail:this.trailAt(this.host.pointer?.()),energy:b.energy/this.capacity(),exhausted:b.exhausted||(clickWeapon&&b.energy+1e-8<this.stats(weapon).cost*cfg.cost),infinite:this.infinite>0||!!this.host.infinite?.(),charging:b.energy<this.capacity()&&(b.idle>=(globalThis.PackProgression?.BLADE.rechargeDelay??.65)||(this.has('idleRecharge')&&this.idle>=.35))};
    }
    bladeProfile(profile,options={}){
      const state=globalThis.KaikaIdentity?.bladeState?.({...this.bladeVisual(),...options});return state?{...profile,colors:state.colors}:profile;
    }
    weaponReady(){return this.weapon()!=='finisher'||this.combat.finisherCooldown<=1e-8;}
    fullStrike(){if(!this.weaponReady())return false;const weapon=this.weapon(),b=this.host.blade;if(this.infinite>0||this.host.infinite?.())return true;return !b.exhausted&&(!['silk','jump','katana','finisher'].includes(weapon)||b.energy+1e-8>=this.stats(weapon).cost*config(this.save).cost);}
    weaponCharge(){return this.weapon()==='katana'?Math.min(1,Math.max(0,(this.age-this.lastClick)/Math.max(.01,this.stats('katana').cap-1))):0;}
    jumpOrigin(side=this.side){const {w,h}=this.host.size(),inward=side%2?-1:1;return globalThis.KaikaIdentity?.dockPoint?.(inward>0?7:w-7,h*.5,inward)||{x:inward>0?43:w-43,y:h*.5};}
    captureContact(p,a,b,width=0){
      if(!(p.w>0&&p.h>0))return null;
      if(this.host.contact)return this.host.contact(p,a,b,width);
      if(globalThis.PackSurface?.contact)return PackSurface.contact(p,a,b,this.surfaceTime(),width);
      const S=globalThis.PackSurface,local=v=>S?S.local(p,v,this.surfaceTime()):{x:v.x-p.x,y:v.y-p.y},start=local(a),end=local(b),clipped=S?(S.clip(start,end,p.w,p.h)||[start,end]):[start,end];
      return clipped?{a:{x:clipped[0].x/p.w,y:clipped[0].y/p.h},b:{x:clipped[1].x/p.w,y:clipped[1].y/p.h}}:null;
    }
    contactPath(p,mark){if(!mark)return null;const world=v=>globalThis.PackSurface?PackSurface.world(p,{x:v.x*p.w,y:v.y*p.h},this.surfaceTime()):{x:p.x+v.x*p.w,y:p.y+v.y*p.h};return[world(mark.a),world(mark.b)];}
    mergeContact(p,previous,next){
      if(!previous)return next;const a=previous.mark,b=next.mark;if(!a||!b)return next;
      const dx=(a.b.x-a.a.x)*p.w,dy=(a.b.y-a.a.y)*p.h,len=Math.hypot(dx,dy),nx=(b.b.x-b.a.x)*p.w,ny=(b.b.y-b.a.y)*p.h,newLen=Math.hypot(nx,ny);
      const best=(previous.damage??0)>(next.damage??0)?{...previous}:{...next};
      if(len<.05)return {...best,mark:b};
      const project=v=>((v.x-a.a.x)*p.w*dx+(v.y-a.a.y)*p.h*dy)/len,off=v=>Math.abs((v.x-a.a.x)*p.w*dy-(v.y-a.a.y)*p.h*dx)/len;
      const lo=Math.min(project(b.a),project(b.b)),hi=Math.max(project(b.a),project(b.b));
      if(off(b.a)<=2.5&&off(b.b)<=2.5&&lo<=len+3&&hi>=-3){const start=Math.min(0,lo),end=Math.max(len,hi);return {...best,mark:{...a,a:{x:a.a.x+dx/len*start/p.w,y:a.a.y+dy/len*start/p.h},b:{x:a.a.x+dx/len*end/p.w,y:a.a.y+dy/len*end/p.h}}};}
      return {...best,mark:newLen>len?b:a};
    }
    contactPoint(p,impact){
      const S=globalThis.PackSurface;if(!S||!impact?.a||!impact?.b)return{x:p.x,y:p.y};
      const a=S.local(p,impact.a,this.surfaceTime()),b=S.local(p,impact.b,this.surfaceTime()),cut=S.clip(a,b,p.w*.94,p.h*.94);
      if(cut)return S.world(p,{x:(cut[0].x+cut[1].x)/2,y:(cut[0].y+cut[1].y)/2},this.surfaceTime());
      const dx=b.x-a.x,dy=b.y-a.y,q=Math.max(0,Math.min(1,-(a.x*dx+a.y*dy)/(dx*dx+dy*dy||1))),x=Math.max(-p.w*.47,Math.min(p.w*.47,a.x+dx*q)),y=Math.max(-p.h*(p.boss?.47:.364),Math.min(p.h*.47,a.y+dy*q));
      return S.world(p,{x,y},this.surfaceTime());
    }
    globalRadius(point,sy=1){const {w,h}=this.host.size();return Math.max(Math.hypot(point.x,point.y/sy),Math.hypot(w-point.x,point.y/sy),Math.hypot(point.x,(h-point.y)/sy),Math.hypot(w-point.x,(h-point.y)/sy));}
    visualRandom() {
      let x=this.fxSeed;x^=x<<13;x^=x>>>17;x^=x<<5;this.fxSeed=x>>>0;return this.fxSeed/4294967296;
    }
    visualIdentity(kind,effectId) {
      const id=effectId||({fire:'burn',ice:'frostRing',poison:'poison',gold:'hitGold',shadow:'shadow',spark:'idleRecharge',laser:'laser',flame:'flame',silk:'silk',dagger:'daggers'}[kind])||this.bladeIdentity();
      return globalThis.KaikaIdentity?.get(id)||null;
    }
    activate(effectId) {
      const legacy=/^legacy-[0-5]$/.test(effectId||'')&&(this.save.equipped||[]).includes(effectId)&&globalThis.PackDeckRules?.owns(this.save,effectId);
      if(!this.host.active()||(!this.has(effectId)&&!legacy))return;
      if(this.petWatermarks.some(v=>v.effectId===effectId)||(this.petCooldown.get(effectId)??-1)>this.age)return;
      const v={effectId,life:2,max:2};
      // Show the current event immediately; never replay an old trigger later.
      if(this.petWatermarks.length>=3)this.petWatermarks.shift();this.petWatermarks.push(v);
      this.petCooldown.set(effectId,this.age+2.5);
    }
    activateBonus(attribute){for(const c of globalThis.PackDeckRules?.CARDS||[])if(c.step&&c.effect===attribute&&(this.save.equipped||[]).includes(c.id))this.activate(c.id);}
    onBaseRecharge(amount){if(amount>0&&this.has('smallBattery'))this.activate('smallBattery');}
    cast(effectId,point) {
      this.activate(effectId);
      const level=PackEffects.level(this.save,effectId),stage=Math.min(2,Math.max(0,stageOf(level)-1));
      this.castVisuals.push({effectId,stage,x:point.x,y:point.y,life:.65,max:.65});if(this.castVisuals.length>8)this.castVisuals.shift();
    }
    emit(kind,point,count=12,radius=30,effectId) {
      const palettes={fire:['#fe7860','#f3b958','#fff0c5'],ice:['#408b9f','#7ec4db','#e6faf4'],poison:['#70934c','#a9c978','#e2e9ae'],gold:['#ae793f','#f3b958','#fff0c5'],shadow:['#7a678c','#ba9dc8','#ede0e9'],spark:['#408b9f','#a4dad8','#fff0c5']};
      const profile=this.visualIdentity(kind,effectId),colors=profile?[profile.colors.base,profile.colors.accent,profile.colors.light]:palettes[kind]||palettes.gold;
      for(let i=0;i<count;i++){
        const angle=this.visualRandom()*Math.PI*2,speed=radius*(.5+this.visualRandom()*2),life=.35+this.visualRandom()*.35;
        const coin=['hitGold','openingGold'].includes(profile?.effectId);
        const v={x:point.x,y:point.y-(coin?Math.max(8,(point.h||0)*.37):0),vx:Math.cos(angle)*speed*(coin?1.25:1),vy:Math.sin(angle)*speed*(coin?1.25:1)-(kind==='fire'?40:coin?20:0),kind,life,max:life,size:2+Math.floor(this.visualRandom()*2)*2,color:colors[i%colors.length],profile,rotation:this.visualRandom()*6.28,spin:(this.visualRandom()-.5)*3,glyphSize:(coin?10:6)+this.visualRandom()*(coin?4:kind==='fire'?9:6)};
        if(effectId==='idleRecharge'){const r=22+i*4;v.x+=Math.cos(angle)*r;v.y+=Math.sin(angle)*r;v.vx=-Math.cos(angle)*speed;v.vy=-Math.sin(angle)*speed;v.to={x:point.x,y:point.y};}
        this.vfx.push(v);
      }
      if(globalThis.PackSurface&&point.w>0&&point.h>0&&point.hp>0&&['fire','poison'].includes(kind)&&(!effectId||['burn','flame','freeze','frostRing','poison'].includes(effectId)))for(const [i,v]of this.vfx.slice(-count).entries()){
        const x=kind==='fire'?-.29:kind==='poison'?.29:(i%2?-.4:.4),y=kind==='ice'?-.26+(i%3)*.3:.34,root=PackSurface.world(point,{x:x*point.w,y:y*point.h},this.surfaceTime());
        v.x=root.x;v.y=root.y;v.anchor={target:point,x,y,lastX:root.x,lastY:root.y};
      }
      if(this.vfx.length>500)this.vfx.splice(0,this.vfx.length-500);
    }
    pulse(center,radius,color,effectId='frostRing') {this.visuals.push({a:{x:center.x,y:center.y},b:{x:radius,y:0},color,life:.5,max:.5,ring:true,profile:this.visualIdentity('',effectId)});if(this.visuals.length>180)this.visuals.shift();}
    addVisual(a,b,color='#c5d9db',life=.25,kind='slash',effectId,strength=1,halfWidth=0,weaponFx=null) { this.visuals.push({a:{x:a.x,y:a.y},b:{x:b.x,y:b.y},color,life,max:life,kind,strength,halfWidth,weaponFx,blade:['slash','silk','dagger'].includes(kind)&&['normal','wide','reverse','silk','jump','katana','finisher','snake','triple','mirror'].includes(effectId),profile:this.visualIdentity(kind,effectId)});if(this.visuals.length>180)this.visuals.shift(); }
    spend(amount) {
      const b=this.host.blade,c=this.capacity();b.energy=Math.min(c,b.energy);this.observeEmptyCharge(b.energy);
      if(this.infinite>0||this.host.infinite?.())return 1;
      amount*=config(this.save).cost;
      const strength=(b.exhausted||b.energy+1e-8<amount) ? .1 : 1;
      if(strength<1)this.host.lowEnergy?.();
      const before=b.energy;b.energy=Math.max(0,b.energy-amount);b.idle=0;
      if(b.energy<=1e-8){b.energy=0;b.exhausted=true;this.depleted(before);}
      return strength;
    }
    observeEmptyCharge(energy=this.host.blade.energy){if(this.has('emptySlash')&&energy+1e-8>=this.capacity()*this.stats('emptySlash').rearmRatio)this.combat.emptySlashArmed=true;}
    depleted(before) { this.observeEmptyCharge(before);if(before>0&&this.has('emptySlash')&&this.combat.emptySlashArmed&&this.combat.emptySlashCooldown<=1e-8) { this.combat.emptySlashArmed=false;this.combat.emptySlashCooldown=this.stats('emptySlash').cooldown;this.activate('emptySlash'); const {w,h}=this.host.size(),angle=Math.atan2(-h,w);for(const p of [...this.host.targets()])this.hit(p,this.damage()*this.stats('emptySlash').damage,{proc:false,kind:'emptySlash',angle});this.addVisual({x:0,y:h},{x:w,y:0},'#f3b958',.5,'slash','emptySlash');this.emit('gold',{x:w/2,y:h/2},36,160,'emptySlash');this.flash={color:'#fff0c5',life:.2,max:.2,effectId:'emptySlash'};this.host.combatChanged?.(); } }
    hit(p,base,options={}) {
      if(!p||p.hp<=0||!this.host.active()||!Number.isFinite(base)||base<=0)return false;
      const triggerMask=(options.triggerMask||0)|(options.kind==='marks'?TRIGGER_MARKS:0)|(options.kind==='randomSlash'?TRIGGER_CHASE:0);
      const proc=options.proc!==false,criticalRoll=proc?this.random():1,critical=proc&&criticalRoll<config(this.save).critRate;
      const impact=options.impact,wideUsed=this.has('wide')&&impact?.a&&impact?.b&&impact.width>0&&!this.host.intersects(p,impact.a,impact.b,Math.max(0,impact.width-this.host.size().short*this.stats('wide').width));
      let damage=base*(critical?config(this.save).critMultiplier:1)*(this.has('bossDamage')?(p.boss?this.stats('bossDamage').damage:this.stats('bossDamage').normalDamage):1);
      if(options.execute&&!p.boss)damage=Math.max(damage,p.hp);
      const before=p.hp,watchContact=options.manual||['laser','dagger','randomSlash','emptySlash'].includes(options.kind),previousScar=watchContact&&p.foilScars?.length?JSON.stringify(p.foilScars.at(-1)):null;
      if(!this.host.apply(p,damage,{...options,critical}))return false;
      const actual=before-p.hp;
      if(actual>0){
        if(this.has('overdrive'))this.activate('overdrive');
        if(this.has('bossDamage'))this.activate('bossDamage');
        if(this.host.combo()>0&&this.has('comboDamage'))this.activate('comboDamage');
        if(wideUsed)this.activate('wide');
        if(this.has('longTrail')&&this.path.some((v,i)=>i&&!v.break&&Math.hypot(v.x-this.path[i-1].x,v.y-this.path[i-1].y)>0))this.activate('longTrail');
        this.activateBonus('damage');if(options.sourceEffect)this.activate(options.sourceEffect);
        if(critical&&criticalRoll>=.1&&this.has('critRate'))this.activate('critRate');
        if(critical&&this.has('critDamage'))this.activate('critDamage');
      }
      if(actual>0&&watchContact&&(p.hp>0||p.boss)&&this.age-(this.impactTimes.get(p)??-10)>.065){
        const cut=p.foilScars?.at(-1),fresh=cut&&JSON.stringify(cut)!==previousScar,point=fresh&&globalThis.PackSurface?PackSurface.world(p,{x:(cut.a.x+cut.b.x)*p.w/2,y:(cut.a.y+cut.b.y)*p.h/2},this.surfaceTime()):this.contactPoint(p,options.impact);
        this.impacts.push({...point,angle:options.angle??-.6,critical,life:.17,max:.17});if(this.impacts.length>48)this.impacts.shift();this.impactTimes.set(p,this.age);
      }
      if(actual>0&&this.has('hitEnergy')){const b=this.host.blade,before=b.energy;b.energy=Math.min(this.capacity(),b.energy+this.stats('hitEnergy').energy);if(b.energy>before){this.activate('hitEnergy');this.emit('spark',p,2,18,'hitEnergy');const point=this.host.pointer?.();for(const v of this.vfx.slice(-2)){v.followPointer=true;if(point)v.to={x:point.x,y:point.y};}}if(b.energy>=Math.min(30,this.capacity()))b.exhausted=false;}
      if(actual>0&&this.has('hitGold')){const earned=this.host.gold(p,actual/Math.max(1,p.maxHp)*this.stats('hitGold').goldShare);if(earned>0){this.activate('hitGold');this.activateBonus('gold');this.emit('gold',p,3,26,'hitGold');}}
      if(p.hp<=0&&this.has('killTime')){const added=this.host.addTime(this.stats('killTime').seconds);if(added>0){this.activate('killTime');this.emit('gold',p,4,26,'killTime');}}
      if(critical&&(p.hp>0||p.boss)){this.emit('gold',p,10,60,this.has('critDamage')?'critDamage':'critRate');}
      if(actual>0&&options.kind!=='burn'&&options.kind!=='poison'){
        const status=this.status(p);
        if(p.hp>0&&(this.has('burn')||options.burn)){status.burn++;this.activate(this.has('burn')?'burn':'flame');}
        if(p.hp>0&&this.has('poison')){status.poison++;this.activate('poison');}
      }
      // Every real damage event counts. Propagating its ancestry prevents explosions
      // and chases from recursively retriggering themselves through each other.
      if(actual>0&&!(triggerMask&TRIGGER_MARKS)&&this.has('marks')){
        const status=this.status(p);status.marks++;
        if(status.marks>=3){status.marks=0;this.activate('marks');this.area(p,this.host.size().short*this.stats('marks').radius,base*this.stats('marks').damage,{proc:false,kind:'marks',triggerMask:triggerMask|TRIGGER_MARKS});this.emit('fire',p,18,90,'marks');this.pulse(p,this.host.size().short*this.stats('marks').radius,'#fe7860','marks');}
      }
      if(actual>0&&!(triggerMask&TRIGGER_CHASE)&&this.has('randomSlash')&&this.random()<this.stats('randomSlash').chance){const targets=this.host.targets().filter(t=>t.hp>0),other=targets[Math.floor(this.random()*targets.length)];if(other){this.activate('randomSlash');const a={x:other.x-45,y:other.y+35},b={x:other.x+45,y:other.y-35};this.hit(other,base*this.stats('randomSlash').damage,{proc:false,kind:'randomSlash',triggerMask:triggerMask|TRIGGER_CHASE,angle:Math.atan2(b.y-a.y,b.x-a.x),impact:{a,b,width:0}});this.addVisual(a,b,'#efc17d',.25,'slash','randomSlash');}}
      this.host.settle(p);return true;
    }
    area(center,radius,damage,options={}) { let hits=0;for(const p of [...this.host.targets()])if(Math.hypot(p.x-center.x,p.y-center.y)<=radius+Math.min(p.w,p.h)/2){const before=p.hp;this.hit(p,damage,options);if(p.hp<before)hits++;}return hits; }
    line(a,b,damage,options={}) {
      const width=this.host.size().short*config(this.save).width+(options.width||0),direct=[],targets=[...this.host.targets()];
      const channel=options.channel||'blade',angle=Math.atan2(b.y-a.y,b.x-a.x);
      for(const p of targets){
        const contact=this.host.contact?.(p,a,b,width),touching=this.host.contact?!!contact:this.host.intersects(p,a,b,width),impact={a:{...a},b:{...b},width,...(contact?{contact}:{})};
        let allowed=true;
        if(options.cooldown){
          const channels=p.attackChannels||=(Object.create(null)),saved=channels[channel],previous=saved?.epoch===this.contactEpoch?saved:null;
          const startsOutside=!this.host.intersects(p,a,a,width);
          allowed=(!previous?.inside||startsOutside)&&this.age-(previous?.at??-10)>.12;
          channels[channel]={epoch:this.contactEpoch,at:previous?.at??-10,inside:this.host.intersects(p,b,b,width)};
        }
        if(p.hp>0&&touching){if(allowed){direct.push({p,impact});if(options.cooldown){p.attackChannels[channel].at=this.age;if(channel==='blade')p.attackAt=this.age;}}else if(options.manual)this.host.trace?.(p,impact);}
      }
      for(const {p,impact}of direct)this.hit(p,damage,{...options,angle,impact});
      if(options.manual&&this.host.cleave()>0)for(const {p}of direct)for(const near of [...this.host.targets()])if(!direct.some(v=>v.p===near)&&Math.hypot(near.x-p.x,near.y-p.y)<=140)this.hit(near,Math.max(1,Math.round(damage*this.host.cleave())),{proc:false,angle});
      this.host.disarm(a,b,width);
    }
    bladePaths(a,b){
      const paths=[[a,b]],{w,h,short}=this.host.size();
      if(this.has('triple')){const angle=Math.atan2(b.y-a.y,b.x-a.x),dx=-Math.sin(angle)*short*.035,dy=Math.cos(angle)*short*.035;paths.push([{x:a.x+dx,y:a.y+dy},{x:b.x+dx,y:b.y+dy}],[{x:a.x-dx,y:a.y-dy},{x:b.x-dx,y:b.y-dy}]);}
      if(this.has('mirror'))paths.push([{x:w-a.x,y:h-a.y},{x:w-b.x,y:h-b.y}]);
      return paths.map((path,i)=>{const mirror=i>0&&this.has('mirror')&&i===paths.length-1;return {path,channel:i,scale:i===0?1:mirror?this.stats('mirror').bladeDamage:this.stats('triple').bladeDamage,effectId:i===0?this.bladeIdentity():mirror?'mirror':'triple'};});
    }
    attack(a,b,multiplier=1,options={}) {
      const damage=this.damage()*multiplier,paths=this.bladePaths(a,b).map(v=>v.path),{short}=this.host.size();
      paths.forEach(([start,end],i)=>{const mirrored=this.has('mirror')&&i===paths.length-1,effectId=i===0?this.bladeIdentity():mirrored?'mirror':'triple',scale=i===0?1:mirrored?this.stats('mirror').bladeDamage:this.stats('triple').bladeDamage;this.line(start,end,damage*scale,{manual:true,cooldown:true,channel:i===0?'blade':'blade-'+i,sourceEffect:i===0?this.weapon():effectId,...options});if(i>0||['katana','finisher'].includes(this.weapon()))this.addVisual(start,end,'#c5d9db',options.weaponFx?.weapon==='finisher'?.34:.24,'slash',effectId,multiplier,short*config(this.save).width,options.weaponFx||null);});
      if(this.has('shadow'))this.shadows.push({at:this.age+2,damage:damage*this.stats('shadow').damage,pathScales:paths.map((_,i)=>i===0?1:this.has('mirror')&&i===paths.length-1?this.stats('mirror').bladeDamage:this.stats('triple').bladeDamage),paths:paths.map(([start,end])=>[{...start},{...end}]),options:{...options,execute:false}});
      if(this.shadows.length>512)this.shadows.shift();
    }
    beginGesture(){
      this.cancelGesture();const weapon=this.weapon();if(!['reverse','silk'].includes(weapon)||!this.host.active())return false;
      this.gesture={weapon,contacts:new Map(),paths:[]};return true;
    }
    cancelGesture(){
      this.marked.clear();this.silk=[];this.silkMarks=new WeakMap();
      this.gesture=null;
    }
    endGesture(point){
      const gesture=this.gesture;if(!gesture)return false;
      if(gesture.weapon!==this.weapon()||!this.host.active()){this.cancelGesture();return false;}
      this.gesture=null;
      if(gesture.weapon==='silk'){const result=this.click(point);this.marked.clear();this.silk=[];this.silkMarks=new WeakMap();return result;}
      // One contact per target and blade channel, independent of pointer event frequency.
      const contacts=[...gesture.contacts.values()].flatMap(channels=>[...channels.values()]),cleaves=new Map();let hit=false;
      for(const {target:p,mark,path:fallback,width,damage,effectId,channel,power}of contacts){
        const path=this.contactPath(p,mark)||fallback;
        if(!this.hit(p,damage,{manual:true,sourceEffect:effectId,angle:Math.atan2(path[1].y-path[0].y,path[1].x-path[0].x),impact:{a:path[0],b:path[1],width}}))continue;
        hit=true;this.addVisual(path[0],path[1],'#fff0cd',.32,'slash',effectId,1,width,{weapon:'reverse',power:power??1,target:p,mark});
        if(this.host.cleave()>0)for(const near of this.host.targets())if(!gesture.contacts.has(near)&&Math.hypot(near.x-p.x,near.y-p.y)<=140){let channels=cleaves.get(near);if(!channels){channels=new Map();cleaves.set(near,channels);}channels.set(channel,Math.max(channels.get(channel)||0,Math.max(1,Math.round(damage*this.host.cleave()))));}
      }
      for(const [p,channels]of cleaves)for(const damage of channels.values())this.hit(p,damage,{proc:false});
      for(const {path,width}of gesture.paths)this.host.disarm(path[0],path[1],width);
      if(this.has('shadow')&&contacts.length)this.shadows.push({at:this.age+2,damage:1,contacts:contacts.map(v=>({...v,scale:v.damage*this.stats('shadow').damage}))});
      if(this.shadows.length>512)this.shadows.splice(0,this.shadows.length-512);
      if(hit){this.activate('reverse');this.lastClick=this.age;}return hit;
    }
    move(a,b,strength,{previewOnly=false,payment=null}={}) {
      if(Math.hypot(b.x-a.x,b.y-a.y)<1e-8)return;
      this.idle=0;this.lastDirection={x:b.x-a.x,y:b.y-a.y};
      if(previewOnly)return;
      const weapon=this.weapon();
      if(!this.path.length||Math.hypot(this.path.at(-1).x-a.x,this.path.at(-1).y-a.y)>.5)this.path.push({...a,at:this.age,break:true});
      const retained=this.has('longTrail');
      if(retained&&this.path.some((p,i,old)=>{
        if(!i||p.break||!segmentsCross(a,b,old[i-1],p))return false;
        if(i!==old.length-1||Math.hypot(a.x-p.x,a.y-p.y)>.5)return true;
        const dx=p.x-old[i-1].x,dy=p.y-old[i-1].y,nx=b.x-a.x,ny=b.y-a.y;
        return Math.abs(dx*ny-dy*nx)<1e-8&&dx*nx+dy*ny<0;
      }))this.path=[];
      const prev=this.path.at(-2),end=this.path.at(-1);
      if(retained&&weapon!=='snake'&&prev&&end&&!end.break&&Math.abs((end.x-prev.x)*(b.y-end.y)-(end.y-prev.y)*(b.x-end.x))<1e-8&&(end.x-prev.x)*(b.x-end.x)+(end.y-prev.y)*(b.y-end.y)>0){Object.assign(end,{...b,at:this.age});}
      else this.path.push({...b,at:this.age});
      if(!retained&&this.path.length>1600)this.path.shift();
      if(weapon==='snake') {
        if(!this.apple)this.placeApple();
        if(distanceToSegment(this.apple,a,b)<this.host.size().short*.04){this.apples++;this.host.blade.energy=Math.min(this.capacity(),this.host.blade.energy+this.stats('snake').recharge);this.activate('snake');this.emit('poison',b,10,48,'snake');this.placeApple();}
      }
      if(weapon==='silk') {
        const width=this.host.size().short*config(this.save).width;
        for(const v of this.bladePaths(a,b)){
          const path=v.path.map(p=>({...p}));path.effectId=v.effectId;this.silk.push(path);
          for(const p of this.host.targets())if(p.hp>0&&this.host.intersects(p,path[0],path[1],width)){
            this.marked.add(p);let channels=this.silkMarks.get(p);if(!channels){channels=new Map();this.silkMarks.set(p,channels);}
            channels.set(v.channel,this.mergeContact(p,channels.get(v.channel),{target:p,mark:this.captureContact(p,path[0],path[1],width),path,width,scale:v.scale,effectId:v.effectId}));
          }
        }
        if(this.silk.length>1000)this.silk.splice(0,this.silk.length-1000);
        return;
      }
      if(weapon==='reverse'&&this.gesture?.weapon==='reverse'){
        const width=this.host.size().short*config(this.save).width;
        for(const v of this.bladePaths(a,b)){
          const path=v.path.map(p=>({...p}));this.gesture.paths.push({path,width,channel:v.channel});
          for(const p of this.host.targets())if(p.hp>0&&this.host.intersects(p,path[0],path[1],width)){
            let channels=this.gesture.contacts.get(p);if(!channels){channels=new Map();this.gesture.contacts.set(p,channels);}
            const mark=this.captureContact(p,path[0],path[1],width),contact=this.contactPath(p,mark)?.[0]||path[1],dx=path[1].x-path[0].x,dy=path[1].y-path[0].y;
            const entry=Math.max(0,Math.min(1,((contact.x-path[0].x)*dx+(contact.y-path[0].y)*dy)/(dx*dx+dy*dy||1)));
            // Resolve energy at the contact's distance, rather than after an entire
            // pointer event; coarse and fine sampling of the same stroke must agree.
            const power=payment?(payment.infinite||!payment.exhausted&&payment.before>0&&payment.before+1e-8>=payment.amount*entry?1:.1):strength;
            const damage=this.damage()*power*v.scale,previous=channels.get(v.channel);
            channels.set(v.channel,this.mergeContact(p,previous,{target:p,mark,path,width,damage,power,effectId:v.effectId,channel:v.channel}));
          }
        }
        if(this.gesture.paths.length>4096)this.gesture.paths.splice(0,this.gesture.paths.length-4096);
        return;
      }
      if(['jump','katana','finisher'].includes(weapon)||strength<=0)return;
      this.attack(a,b,strength);
    }
    click(point) {
      const weapon=this.weapon(),{w,h,short}=this.host.size();
      if(!this.weaponReady())return false;
      if(weapon==='silk'){
        if(!this.marked.size)return false;
        const strength=this.spend(this.stats('silk').cost);
        const damage=this.damage()*this.stats('silk').damage*strength,contacts=[...this.marked].flatMap(p=>[...(this.silkMarks.get(p)?.values()||[])]);
        for(const {target:p,mark,path:fallback,width,scale,effectId}of contacts){const path=this.contactPath(p,mark)||fallback;this.hit(p,damage*scale,{manual:true,sourceEffect:effectId,...(path?{angle:Math.atan2(path[1].y-path[0].y,path[1].x-path[0].x),impact:{a:path[0],b:path[1],width}}:{})});if(path)this.addVisual(path[0],path[1],'#f8f8ed',.38,'silk',effectId,1,width,{weapon:'silk',power:strength,target:p,mark});}
        if(this.has('shadow'))this.shadows.push({at:this.age+2,damage:damage*this.stats('shadow').damage,targets:[...this.marked],contacts,paths:this.silk.map(([a,b])=>[{...a},{...b}])});
        this.marked.clear();this.silk=[];this.silkMarks=new WeakMap();
      }else if(weapon==='jump'){
        const look=this.bladeVisual();
        const strength=this.spend(this.stats('jump').cost);
        const origin=this.jumpOrigin(this.side++),dx=point.x-origin.x,dy=point.y-origin.y,length=Math.hypot(dx,dy)||1;
        const shot={x:origin.x,y:origin.y,vx:dx/length*short*2,vy:dy/length*short*2,life:3,damage:this.damage()*this.stats('jump').damage*strength,hit:new Set(),manual:true,effectId:'jump',originWeapon:'jump',power:strength,bladeLook:{...look,energy:strength===1?1:0,exhausted:strength<1,charging:false,infinite:false}};
        const shots=[shot];
        if(this.has('triple')){const offset=short*.035;for(const sign of [-1,1])shots.push({...shot,effectId:'triple',damage:shot.damage*this.stats('triple').bladeDamage,x:shot.x-dy/length*offset*sign,y:shot.y+dx/length*offset*sign,hit:new Set()});}
        if(this.has('mirror'))shots.push({...shot,effectId:'mirror',damage:shot.damage*this.stats('mirror').bladeDamage,x:w-shot.x,y:h-shot.y,vx:-shot.vx,vy:-shot.vy,hit:new Set()});
        this.projectiles.push(...shots);this.addVisual(origin,{x:origin.x+dx/length*19,y:origin.y+dy/length*19},'#f7e4b5',.18,'dagger','jump',1,1,{weapon:'jumpLaunch',power:strength});
        if(this.has('shadow'))for(const projectile of shots)this.shadows.push({at:this.age+2,projectile:{...projectile,effectId:'shadow',damage:projectile.damage*this.stats('shadow').damage,hit:new Set(),manual:false,proc:false}});
      }else if(weapon==='katana'||weapon==='finisher'){
        const strength=this.spend(this.stats(weapon).cost);
        if(weapon==='finisher')this.combat.finisherCooldown=this.stats('finisher').cooldown;
        const boost=weapon==='katana'?Math.min(this.stats('katana').cap,1+Math.max(0,this.age-this.lastClick))*this.stats('katana').damage:this.stats('finisher').damage;
        this.attack({x:point.x-short*.13,y:point.y+short*.10},{x:point.x+short*.13,y:point.y-short*.10},boost*strength,{execute:weapon==='finisher'&&strength===1,cooldown:false,weaponFx:{weapon,power:strength,charge:this.weaponCharge()}});
      }else return false;
      if(this.shadows.length>512)this.shadows.splice(0,this.shadows.length-512);
      if(weapon!=='silk')this.activate(weapon);
      this.lastClick=this.age;if(weapon==='finisher')this.host.combatChanged?.();return true;
    }
    placeApple(){const {w,h}=this.host.size();this.apple={x:w*(.12+this.random()*.76),y:h*(.24+this.random()*.55)};}
    status(p){return p.effects ||= {burn:0,poison:0,marks:0,burnIn:0,poisonIn:0,frozen:0,slow:0};}
    speed(p){const s=p.effects;return s?.frozen>0?0:s?.slow>0?1-(s.slowStrength??this.stats('slow').slow):1;}
    periodic(id,interval,dt,fn){if(!this.has(id))return;interval=this.stats(id).interval??interval;this.clock[id]=(this.clock[id]||0)+dt;while(this.clock[id]+1e-8>=interval){this.clock[id]-=interval;const used=fn();if(used!==false&&id!=='idleDamage'&&this.idle>=.35&&this.has('idleHaste'))this.activate('idleHaste');}}
    step(dt,point) {
      if(!this.host.active()||!Number.isFinite(dt)||dt<=0)return;
      let left=dt;
      while(left>1e-8&&this.host.active()){const part=Math.min(.05,left);this.simulate(part,point);left-=part;}
    }
    simulate(dt,point) {
      this.combat.finisherCooldown=Math.max(0,this.combat.finisherCooldown-dt);this.combat.emptySlashCooldown=Math.max(0,this.combat.emptySlashCooldown-dt);this.observeEmptyCharge();
      const previousIdle=this.idle;this.age+=dt;this.idle+=dt;this.infinite=Math.max(0,this.infinite-dt);
      const idleElapsed=Math.max(0,this.idle-.35)-Math.max(0,previousIdle-.35);
      const still=!!point&&this.idle>=.35,center=point||{x:this.host.size().w/2,y:this.host.size().h/2},short=this.host.size().short;
      
      if(this.has('infinite')){if(still&&this.infinite<=0){this.charge+=idleElapsed;if(this.charge>=this.stats('infinite').charge){this.infinite=this.stats('infinite').duration;this.charge=0;this.emit('gold',center,7,34,'infinite');this.cast('infinite',center);}}else if(!still)this.charge=0;}
      if(this.infinite>0||this.host.infinite?.()){this.host.blade.energy=this.capacity();this.host.blade.exhausted=false;}
      if(this.has('idleRecharge')&&still){const b=this.host.blade,before=b.energy;if(b.energy<this.capacity()&&this.age-this.lastChargeFx>.4){this.emit('spark',center,2,12,'idleRecharge');this.lastChargeFx=this.age;}b.energy=Math.min(this.capacity(),b.energy+this.stats('idleRecharge').energyPerSecond*idleElapsed);if(b.energy>before)this.activate('idleRecharge');if(b.energy>=Math.min(30,this.capacity()))b.exhausted=false;}
      for(const p of [...this.host.targets()]){
        const s=this.status(p);s.frozen=Math.max(0,s.frozen-dt);s.slow=Math.max(0,s.slow-dt);
        if(s.burn>0){s.burnIn+=dt;while(s.burnIn+1e-8>=.5&&s.burn>0&&p.hp>0){s.burnIn-=.5;this.hit(p,this.damage()*(this.has('burn')?this.stats('burn').damage:(this.has('flame')?this.stats('flame').burnDamage:.08))*Math.sqrt(s.burn),{proc:false,kind:'burn',sourceEffect:this.has('burn')?'burn':'flame'});this.emit('fire',p,5,22,'burn');s.burn--;}}else s.burnIn=0;
        if(s.poison>0){s.poisonIn+=dt;while(s.poisonIn+1e-8>=1&&p.hp>0){s.poisonIn--;this.hit(p,this.damage()*this.stats('poison').damage*Math.sqrt(s.poison),{proc:false,kind:'poison',sourceEffect:'poison'});this.emit('poison',p,8,35);s.poison++;}}
      }
      this.periodic('idleDamage',.5,still?idleElapsed:0,()=>{const hits=this.area(center,short*.025,this.damage()*this.stats('idleDamage').damage,{manual:false,sourceEffect:'idleDamage'});this.pulse(center,short*.045,'#c5d9db','idleDamage');return hits>0;});
      const clock=dt+(this.has('idleHaste')?idleElapsed*(this.stats('idleHaste').clock-1):0);
      this.periodic('laser',4,clock,()=>{this.cast('laser',center);for(let i=0;i<8;i++){const a=i*Math.PI/4,end={x:center.x+Math.cos(a)*short*4,y:center.y+Math.sin(a)*short*4};this.line(center,end,this.damage()*this.stats('laser').damage,{manual:false,kind:'laser'});this.addVisual(center,end,'#7ec4db',.35,'laser','laser',1,short*config(this.save).width);this.emit('spark',center,2,30,'laser');}});
      this.periodic('flame',3,clock,()=>{this.cast('flame',center);const d=this.lastDirection||{x:1,y:0},angle=Math.atan2(d.y,d.x),end={x:center.x+Math.cos(angle)*short*.6,y:center.y+Math.sin(angle)*short*.6};this.line(center,end,this.damage()*this.stats('flame').damage,{width:short*.08,burn:true,kind:'flame'});this.addVisual(center,end,'#fe7860',.45,'flame','flame',1,short*(.08+config(this.save).width));for(let i=0;i<8;i++)this.emit('fire',{x:center.x+(end.x-center.x)*i/8,y:center.y+(end.y-center.y)*i/8},4,30,'flame');});
      this.periodic('daggers',5,clock,()=>{this.cast('daggers',center);const {w,h}=this.host.size();for(const origin of [{x:0,y:0},{x:w,y:0},{x:0,y:h},{x:w,y:h}]){const dx=center.x-origin.x,dy=center.y-origin.y,l=Math.hypot(dx,dy)||1;this.projectiles.push({...origin,vx:dx/l*short*1.5,vy:dy/l*short*1.5,damage:this.damage()*this.stats('daggers').damage,life:4,hit:new Set(),effectId:'daggers'});}});
      this.periodic('slow',7,clock,()=>{const targets=this.host.targets();if(!targets.length)return false;for(const p of targets){const status=this.status(p);status.slow=this.stats('slow').duration;status.slowStrength=this.stats('slow').slow;}this.pulse(center,this.globalRadius(center,.72),'#7ec4db','slow');this.cast('slow',center);});
      this.periodic('freeze',10,clock,()=>{const targets=this.host.targets();if(!targets.length)return false;for(const p of targets)this.status(p).frozen=this.stats('freeze').duration;for(const p of this.host.targets())this.emit('ice',p,10,50,'freeze');this.flash={color:'#7ec4db',life:.22,max:.22,effectId:'freeze'};this.pulse(center,this.globalRadius(center),'#7ec4db','freeze');this.cast('freeze',center);});
      this.periodic('frostRing',4,clock,()=>{const targets=this.host.targets().filter(p=>Math.hypot(p.x-center.x,p.y-center.y)<=short*this.stats('frostRing').radius);if(!targets.length)return false;for(const p of targets)this.status(p).frozen=this.stats('frostRing').duration;this.pulse(center,short*this.stats('frostRing').radius,'#7ec4db','frostRing');this.emit('ice',center,16,70,'frostRing');this.cast('frostRing',center);});
      for(const shot of this.shadows.filter(s=>s.at<=this.age)){
        if(shot.projectile)this.projectiles.push(shot.projectile);
        else if(shot.contacts){for(const {target:p,mark,path:fallback,width=0,scale=1}of shot.contacts){const path=this.contactPath(p,mark)||fallback;this.hit(p,shot.damage*scale,{proc:false,kind:'shadow',sourceEffect:'shadow',...(path?{angle:Math.atan2(path[1].y-path[0].y,path[1].x-path[0].x),impact:{a:path[0],b:path[1],width}}:{})});if(path)this.addVisual(path[0],path[1],'#ba9dc8',.4,'shadow','shadow',1,width);}}
        else if(shot.targets){for(const p of shot.targets){const path=shot.paths?.find(([a,b])=>this.host.intersects(p,a,b,0));this.hit(p,shot.damage,{proc:false,sourceEffect:'shadow',...(path?{angle:Math.atan2(path[1].y-path[0].y,path[1].x-path[0].x),impact:{a:path[0],b:path[1],width:0}}:{})});}for(const [a,b]of shot.paths||[])this.addVisual(a,b,'#ba9dc8',.4,'shadow');}
        else shot.paths.forEach(([a,b],i)=>{this.line(a,b,shot.damage*(shot.pathScales?.[i]??1),{proc:false,cooldown:true,...shot.options,channel:'shadow-'+i,sourceEffect:'shadow'});this.addVisual(a,b,'#ba9dc8',.4,'shadow','shadow',1,short*config(this.save).width+(shot.options?.width||0));this.emit('shadow',b,4,25);});
      }
      this.shadows=this.shadows.filter(s=>s.at>this.age);
      for(const shot of this.projectiles){const a={x:shot.x,y:shot.y},b={x:shot.x+shot.vx*dt,y:shot.y+shot.vy*dt},width=short*(.008+config(this.save).width);for(const p of this.host.targets())if(!shot.hit.has(p)&&this.host.intersects(p,a,b,width)){shot.hit.add(p);this.hit(p,shot.damage,{manual:!!shot.manual,proc:shot.proc!==false,kind:'dagger',sourceEffect:shot.effectId||(shot.proc===false?'shadow':shot.manual?'jump':'daggers'),angle:Math.atan2(shot.vy,shot.vx),impact:{a,b,width}});}this.host.disarm(a,b,width);this.addVisual(a,b,shot.proc===false?'#ba9dc8':'#c5d9db',.15,'dagger',shot.effectId||(shot.proc===false?'shadow':shot.manual?'jump':'daggers'),1,width,shot.originWeapon==='jump'?{weapon:'jumpTrail',power:shot.power??1}:null);shot.x=b.x;shot.y=b.y;shot.life-=dt;}
      this.projectiles=this.projectiles.filter(s=>s.life>0);
      this.marked=new Set([...this.marked].filter(p=>p.hp>0));
      if(this.weapon()==='snake'){
        if(!this.apple)this.placeApple();
        const tailWidth=short*(.012+config(this.save).width),tail=this.path.filter(p=>this.age-p.at<1.2+this.appleGrowth()*this.stats('snake').tailPerApple);
        if(!this.has('longTrail'))this.path=tail;
        this.clock.snake=(this.clock.snake||0)+dt;
        if(this.clock.snake>=this.stats('snake').interval){this.clock.snake=0;const hit=new Set();for(let i=1;i<tail.length;i++)for(const p of this.host.targets())if(!tail[i].break&&!hit.has(p)&&this.host.intersects(p,tail[i-1],tail[i],tailWidth)){hit.add(p);this.hit(p,this.damage()*this.stats('snake').damage,{manual:false,sourceEffect:'snake',angle:Math.atan2(tail[i].y-tail[i-1].y,tail[i].x-tail[i-1].x),impact:{a:tail[i-1],b:tail[i],width:tailWidth}});}}
      }else if(!this.has('longTrail'))this.path=this.path.filter(p=>this.age-p.at<.25);
      this.updateSnowEmitters(dt);this.advanceVisuals(dt);
    }
    updateSnowEmitters(dt){
      if(!Number.isFinite(dt)||dt<=0)return;
      const reduced=this.host.reducedMotion?.()||false,rate=reduced?5:14;
      for(const p of this.host.targets()){
        if(!(p.hp>0&&p.effects?.frozen>0&&p.w>0&&p.h>0)){this.snowEmitters.delete(p);continue;}
        let emitter=this.snowEmitters.get(p);if(!emitter){emitter={carry:reduced?.4:.5};this.snowEmitters.set(p,emitter);}
        emitter.carry+=dt;const count=Math.min(16,Math.floor(emitter.carry*rate));emitter.carry=Math.min(.2,Math.max(0,emitter.carry-count/rate));
        for(let i=0;i<count&&this.snow.length<120;i++){
          const sizeScale=Math.min(p.w/88,p.h/128),large=this.snowSerial++%2===0,life=1.25+this.visualRandom()*.65;
          // Only the birth position uses the emitter. There is no target or local-space anchor.
          this.snow.push({x:p.x+(this.visualRandom()-.5)*p.w*1.9,y:p.y-p.h*(.25+this.visualRandom()*.65),vx:-7+this.visualRandom()*14,vy:reduced?14:28+this.visualRandom()*22,size:(large?4.4+this.visualRandom()*1.8:1.4+this.visualRandom())*sizeScale,large,rotation:this.visualRandom()*Math.PI/3,spin:reduced?0:(this.visualRandom()-.5)*1.4,phase:this.visualRandom()*Math.PI*2,age:0,life,max:life});
        }
      }
    }
    drawImpacts(ctx){
      for(const v of this.impacts){const phase=1-v.life/v.max,spread=(v.critical?21:14)*phase;ctx.save();ctx.translate(v.x,v.y);ctx.rotate(v.angle);ctx.globalAlpha=(1-phase)*.8;ctx.lineCap='round';
        const path=()=>{ctx.beginPath();for(const angle of[-.75,.5,2.65,3.5]){const start=3+spread*.65,end=start+(v.critical?12:8)*(1-phase);ctx.moveTo(Math.cos(angle)*start,Math.sin(angle)*start);ctx.lineTo(Math.cos(angle)*end,Math.sin(angle)*end);}};
        ctx.strokeStyle=v.critical?'#d79746':'#7da8ae';ctx.lineWidth=2.5;path();ctx.stroke();ctx.strokeStyle=v.critical?'#fff1b2':'#f2faf3';ctx.lineWidth=1;path();ctx.stroke();ctx.restore();
      }
    }
    drawSnow(ctx){
      const view=this.host.size();
      for(const flake of this.snow){if(flake.x < -12||flake.y < -12||flake.x>view.w+12||flake.y>view.h+12)continue;
        const fade=Math.min(1,flake.age*8)*Math.min(1,flake.life*3.5);if(fade<=0)continue;
        ctx.save();ctx.translate(flake.x,flake.y);ctx.rotate(flake.rotation);ctx.lineCap='round';ctx.lineJoin='round';
        if(flake.large){const r=flake.size;ctx.beginPath();for(let arm=0;arm<6;arm++){const angle=arm*Math.PI/3,c=Math.cos(angle),s=Math.sin(angle);ctx.moveTo(0,0);ctx.lineTo(c*r,s*r);for(const side of[-1,1]){const branch=angle+side*Math.PI/3,x=c*r*.60,y=s*r*.60;ctx.moveTo(x+Math.cos(branch)*r*.30,y+Math.sin(branch)*r*.30);ctx.lineTo(x,y);}}
          ctx.globalAlpha=fade*.30;ctx.strokeStyle='#4d9cbd';ctx.lineWidth=Math.max(1.6,r*.40);ctx.stroke();ctx.globalAlpha=fade*.96;ctx.strokeStyle='#effdff';ctx.lineWidth=Math.max(.85,r*.20);ctx.stroke();
        }else{ctx.globalAlpha=fade*.78;ctx.fillStyle='#cceffb';ctx.fillRect(-flake.size*.5,-flake.size*.5,flake.size,flake.size);}
        ctx.restore();
      }
    }
    advanceVisuals(dt,animateProjectiles=false) {
      if(!Number.isFinite(dt)||dt<=0)return;
      for(const v of this.petWatermarks)v.life-=dt;
      this.petWatermarks=this.petWatermarks.filter(v=>v.life>0);
      this.petQueue.length=0;
      if(animateProjectiles){for(const shot of this.projectiles){shot.x+=shot.vx*dt;shot.y+=shot.vy*dt;shot.life-=dt;}this.projectiles=this.projectiles.filter(shot=>shot.life>0);}
      for(const v of this.vfx){
        if(v.followPointer){const point=this.host.pointer?.();if(point)v.to={x:point.x,y:point.y};else delete v.to;}
        if(v.anchor){const a=v.anchor,p=a.target;if(p.hp<=0||v.to)delete v.anchor;else{const root=PackSurface.world(p,{x:a.x*p.w,y:a.y*p.h},this.surfaceTime());v.x+=root.x-a.lastX;v.y+=root.y-a.lastY;a.lastX=root.x;a.lastY=root.y;}}
        const gravity=v.kind==='fire'?-35:v.kind==='poison'?-15:70;v.life-=dt;v.x+=v.vx*dt;v.y+=v.vy*dt+.5*gravity*dt*dt;v.vy+=gravity*dt;v.rotation=(v.rotation||0)+(v.spin||0)*dt;if(v.to){const k=1-Math.exp(-8*dt);v.x+=(v.to.x-v.x)*k;v.y+=(v.to.y-v.y)*k;}}
      for(const v of this.impacts)v.life-=dt;this.impacts=this.impacts.filter(v=>v.life>0);
      for(const v of this.snow){v.life-=dt;v.age+=dt;v.x+=(v.vx+Math.sin(v.phase+v.age*1.8)*9)*dt;v.y+=v.vy*dt;v.rotation+=v.spin*dt;}this.snow=this.snow.filter(v=>v.life>0);
      for(const v of this.castVisuals)v.life-=dt;this.castVisuals=this.castVisuals.filter(v=>v.life>0);
      this.vfx=this.vfx.filter(v=>v.life>0);
      if(this.flash){this.flash.life-=dt;if(this.flash.life<=0)this.flash=null;}
      for(const v of this.visuals)v.life-=dt;this.visuals=this.visuals.filter(v=>v.life>0);
    }
    particlePoint(v){const a=v.anchor;if(!a||a.target.hp<=0)return v;const p=a.target,root=PackSurface.world(p,{x:a.x*p.w,y:a.y*p.h},this.surfaceTime());return{x:v.x+root.x-a.lastX,y:v.y+root.y-a.lastY};}
    drawBackground(ctx) {
      const identity=globalThis.KaikaIdentity;if(!identity?.drawPetWatermark)return;
      const view=this.host.size(),insets=this.host.hudInsets?.()||{top:78,bottom:64},height=Math.max(0,view.h-insets.top-insets.bottom);
      if(view.w<=0||height<=0)return;
      const count=this.petWatermarks.length;
      ctx.save();ctx.beginPath();ctx.rect(0,insets.top,view.w,height);ctx.clip();
      for(const [i,v]of this.petWatermarks.entries()){
        const elapsed=v.max-v.life,alpha=Math.min(1,elapsed/.12)*Math.pow(Math.max(0,v.life/v.max),1.35)*(count>1?.15:.21);
        const x=view.w*(count===1?.52:i===0?.33:i===1?.69:.5),y=insets.top+height*(count===1?.53:i===0?.33:i===1?.62:.82),size=Math.min(340,view.short*(count===1?.78:.62),height*.65);
        ctx.globalAlpha=alpha;identity.drawPetWatermark(ctx,this.save,v.effectId,x,y,size);
      }
      ctx.restore();
    }
    draw(ctx) {
      const view=this.host.size();if(view.w<=0||view.h<=0)return;
      const cfg=config(this.save),reduced=this.host.reducedMotion?.()||false;
      const snap=n=>Math.round(n/2)*2,pixel=(x,y,size,color)=>{ctx.fillStyle=color;ctx.fillRect(snap(x),snap(y),size,size);};
      // Clip before stepping pixels: long laser rays and offscreen daggers have no draw cost.
      const clip=(a,b,margin=8)=>{
        let near=0,far=1;const dx=b.x-a.x,dy=b.y-a.y;
        for(const [start,delta,max]of [[a.x,dx,view.w],[a.y,dy,view.h]]){
          if(Math.abs(delta)<1e-8){if(start < -margin||start>max+margin)return null;}
          else {let t1=(-margin-start)/delta,t2=(max+margin-start)/delta;if(t1>t2)[t1,t2]=[t2,t1];near=Math.max(near,t1);far=Math.min(far,t2);if(near>far)return null;}
        }
        return [{x:a.x+dx*near,y:a.y+dy*near},{x:a.x+dx*far,y:a.y+dy*far}];
      };
      const path=(a,b,color,width=4,core=true,dashed=false)=>{
        const clipped=clip(a,b,width);if(!clipped)return;
        const [start,end]=clipped,dx=end.x-start.x,dy=end.y-start.y,count=Math.max(1,Math.ceil(Math.hypot(dx,dy)/3));
        ctx.fillStyle=color;ctx.beginPath();
        for(let i=0;i<=count;i++){if(dashed&&i%5>2)continue;ctx.rect(snap(start.x+dx*i/count-width/2),snap(start.y+dy*i/count-width/2),width,width);}ctx.fill();
        if(core){ctx.fillStyle=dashed?'#ede0e9':'#fff0c5';ctx.beginPath();for(let i=0;i<=count;i++){if(dashed&&i%5>2)continue;ctx.rect(snap(start.x+dx*i/count),snap(start.y+dy*i/count),2,2);}ctx.fill();}
      };
      ctx.save();ctx.beginPath();ctx.rect(0,0,view.w,view.h);ctx.clip();
      const identity=globalThis.KaikaIdentity,weaponFx=globalThis.KaikaWeaponFX;
      if(this.flash&&!globalThis.KaikaRuntime?.safeCanvas){ctx.globalAlpha=1;if(identity?.drawField)identity.drawField(ctx,view,this.visualIdentity('',this.flash.effectId||'freeze'),this.flash.life/this.flash.max,reduced);else{ctx.globalAlpha=this.flash.life/this.flash.max*(reduced?.025:.07);ctx.fillStyle=this.flash.color;ctx.fillRect(0,0,view.w,view.h);}}
      for(const v of this.visuals){
        const progress=Math.max(0,v.life/v.max);ctx.globalAlpha=v.ring?progress:Math.pow(progress,.55);
        if(identity&&v.profile){
          const weak=v.weaponFx&&(v.weaponFx.power??1)<.99;
          const profile=v.blade?this.bladeProfile(v.profile,v.weaponFx?{energy:weak?0:1,exhausted:!!weak,charging:false,infinite:false}:{}):v.profile;
          if(v.weaponFx&&weaponFx){const anchor=v.weaponFx.target,segment=anchor?.hp>0?this.contactPath(anchor,v.weaponFx.mark):null;weaponFx.drawStrike(ctx,segment?.[0]||v.a,segment?.[1]||v.b,profile,progress,{...v.weaponFx,halfWidth:v.halfWidth,reduced});continue;}
          if(v.ring&&identity.drawPulse){identity.drawPulse(ctx,v.a,v.b.x,profile,progress,reduced);continue;}
          if(v.ring){const radius=v.b.x*(1-progress),c=profile.colors,marks=profile.effectId==='marks';ctx.save();ctx.translate(v.a.x,v.a.y);ctx.globalAlpha=progress*.16;ctx.strokeStyle=c.base;ctx.lineWidth=marks?8:5;ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=progress*.85;ctx.strokeStyle=c.light;ctx.lineWidth=1.4;ctx.beginPath();for(let i=0;i<4;i++){const start=i*Math.PI/2+(1-progress)*.18;ctx.moveTo(Math.cos(start)*radius,Math.sin(start)*radius);ctx.arc(0,0,radius,start,start+1.05);}ctx.stroke();if(marks){ctx.globalAlpha=progress*.75;ctx.strokeStyle=c.accent;ctx.lineWidth=1.2;ctx.beginPath();for(let i=0;i<10;i++){const angle=i*Math.PI/5,inner=radius*.82,outer=radius+8*progress;ctx.moveTo(Math.cos(angle)*inner,Math.sin(angle)*inner);ctx.lineTo(Math.cos(angle)*outer,Math.sin(angle)*outer);}ctx.stroke();}ctx.restore();continue;}
          const clipped=clip(v.a,v.b,35);if(!clipped)continue;
          const kind=v.kind==='flame'?'flame':v.kind==='laser'?'laser':v.kind==='dagger'?'projectile':v.kind==='shadow'?'shadow':v.kind==='silk'?'ribbon':'blade';

          identity.drawSweep(ctx,clipped[0],clipped[1],kind==='flame'?view.short*.10:kind==='laser'?9:kind==='shadow'?9:Math.max(8,cfg.width*view.short*1.1),profile,progress,kind,reduced?0:this.surfaceTime(),{reduced,strength:v.strength,halfWidth:v.halfWidth});continue;
        }
        if(v.ring){const radius=v.b.x*(1-progress);ctx.fillStyle=v.color;ctx.beginPath();for(let i=0;i<48;i++){const angle=i*Math.PI/24;ctx.rect(snap(v.a.x+Math.cos(angle)*radius),snap(v.a.y+Math.sin(angle)*radius),3,3);}ctx.fill();continue;}
        const shadow=v.kind==='shadow',flame=v.kind==='flame',laser=v.kind==='laser';
        const width=flame?Math.max(10,Math.round(view.short*.10/2)*2):laser?6:shadow?4:Math.max(4,Math.round((4+cfg.width*view.short*2)/2)*2);
        if(flame)ctx.globalAlpha=progress*.25;
        else if(laser)ctx.globalAlpha=Math.min(1,progress*1.5)*.8;
        if(!flame&&!laser&&!shadow&&cfg.width>0){ctx.globalAlpha=progress*.12;path(v.a,v.b,v.color,width,false);ctx.globalAlpha=progress;path(v.a,v.b,v.color,4,true);}else path(v.a,v.b,v.color,width,!flame,shadow);
      }
      if(identity){
        const visible=this.visibleParticles;visible.length=0;for(const v of this.vfx){const p=this.particlePoint(v);if(p.x>=-12&&p.y>=-12&&p.x<=view.w+12&&p.y<=view.h+12){const point=v.drawPoint??={x:0,y:0};point.x=p.x;point.y=p.y;visible.push(v);}}const stride=Math.max(1,Math.ceil(visible.length/(reduced?48:120)));
        visible.forEach((v,i)=>{if(i%stride)return;const point=v.drawPoint;ctx.globalAlpha=Math.min(.95,v.life/v.max*1.4);const profile=v.profile||this.visualIdentity(v.kind),elemental=v.kind!=='gold'||profile?.motif!=='coin';
          if(identity.drawParticle){identity.drawParticle(ctx,v,point,profile);return;}
          if(elemental){const c=profile?.colors||{base:v.color,light:'#fff0ce'},length=Math.min(12,Math.max(3,Math.hypot(v.vx,v.vy)*.045));ctx.save();ctx.translate(point.x,point.y);ctx.rotate(Math.atan2(v.vy,v.vx));ctx.fillStyle=c.base;ctx.fillRect(-length/2,-1.5,length,3);ctx.fillStyle=c.light;ctx.fillRect(-length/2,-.5,length*.6,1);ctx.restore();}
          else identity.drawGlyph(ctx,profile?.motif||'spark',point.x,point.y,v.glyphSize||8,profile?.colors,v.rotation||0);});
      }else {
      // Group tiny particles by color and opacity; a burst costs a few fills instead of hundreds.
      const batches=new Map();
      this.vfx.forEach((v,i)=>{
        const point=this.particlePoint(v);if((reduced&&i%2)||point.x < -8||point.y < -8||point.x>view.w+8||point.y>view.h+8)return;
        const alpha=Math.ceil(Math.max(0,v.life/v.max)*7)/7,key=v.color+':'+alpha;
        if(!batches.has(key))batches.set(key,{color:v.color,alpha,rects:[]});
        const group=batches.get(key);group.rects.push([snap(point.x),snap(point.y),v.size,v.size]);
        if(v.kind==='ice')group.rects.push([snap(point.x+v.size/2),snap(point.y-2),2,2],[snap(point.x-2),snap(point.y+v.size/2),2,2]);
      });
      for(const group of batches.values()){ctx.globalAlpha=group.alpha;ctx.fillStyle=group.color;ctx.beginPath();for(const rect of group.rects)ctx.rect(...rect);ctx.fill();}
      }
      for(const shot of this.projectiles){
        if(shot.x < -20||shot.y < -20||shot.x>view.w+20||shot.y>view.h+20)continue;
        if(identity){const source=this.visualIdentity('',shot.effectId||(shot.proc===false?'shadow':shot.manual?'jump':'daggers')),profile=shot.manual?this.bladeProfile(source):source,c=profile.colors;if(shot.originWeapon==='jump'&&identity.drawWeapon){ctx.globalAlpha=shot.proc===false?.5:1;identity.drawWeapon(ctx,shot,'jump',{...(shot.bladeLook||this.bladeVisual()),angle:Math.atan2(shot.vy,shot.vx),scale:.65});continue;}ctx.save();ctx.translate(shot.x,shot.y);ctx.rotate(Math.atan2(shot.vy,shot.vx));ctx.globalAlpha=.20;ctx.fillStyle=c.base;ctx.beginPath();ctx.moveTo(-34,-3);ctx.lineTo(6,0);ctx.lineTo(-34,3);ctx.fill();ctx.globalAlpha=.95;ctx.fillStyle=c.base;ctx.beginPath();ctx.moveTo(-10,-2.4);ctx.lineTo(12,0);ctx.lineTo(-10,2.4);ctx.lineTo(-6,0);ctx.closePath();ctx.fill();ctx.strokeStyle=c.light;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-7,0);ctx.lineTo(10,0);ctx.stroke();ctx.restore();continue;}
        ctx.save();ctx.translate(snap(shot.x),snap(shot.y));ctx.rotate(Math.atan2(shot.vy,shot.vx));ctx.globalAlpha=1;ctx.fillStyle='#1f2a2e';ctx.fillRect(-14,-4,27,8);ctx.fillStyle=shot.proc===false?'#ba9dc8':'#c5d9db';ctx.fillRect(-7,-2,18,4);ctx.fillStyle='#fff0c5';ctx.fillRect(-5,-2,14,1);ctx.fillStyle=shot.proc===false?'#7a678c':'#f3b958';ctx.fillRect(-10,-5,3,10);ctx.restore();
      }
      const pointer=this.host.pointer?.();
      const b=this.host.blade,canReceive=b&&b.energy<this.capacity(),extraRecharge=canReceive&&this.has('idleRecharge')&&this.idle>=.35,baseRecharge=canReceive&&this.has('smallBattery')&&b.idle>=(globalThis.PackProgression?.BLADE.rechargeDelay??.65);
      if(pointer&&identity?.drawBladeAura){ctx.globalAlpha=1;identity.drawBladeAura(ctx,pointer,{bladeCursor:!!identity.drawCursor,infinite:this.infinite>0||!!this.host.infinite?.(),exhausted:b.exhausted,charge:this.has('infinite')?this.charge/this.stats('infinite').charge:0,recharge:!!(extraRecharge||baseRecharge),small:!!baseRecharge,haste:this.has('idleHaste')&&this.idle>=.35&&['laser','flame','daggers','slow','freeze','frostRing'].some(id=>this.has(id)),overdrive:this.has('overdrive'),combo:this.has('comboDamage')?Math.min(this.stats('comboDamage').cap,this.host.combo()*this.stats('comboDamage').perCombo)/this.stats('comboDamage').cap:0,weapon:this.weapon(),ready:this.fullStrike(),weaponFx:!!weaponFx,wait:this.weaponCharge()},this.surfaceTime(),reduced);}
      else if(this.infinite>0){const p=this.host.pointer?.();if(p){ctx.globalAlpha=.9;for(let i=0;i<4;i++){const angle=i*Math.PI/2+this.age*.7,x=Math.cos(angle)*23,y=Math.sin(angle)*17;if(identity)identity.drawGlyph(ctx,'star',p.x+x,p.y+y,10,this.visualIdentity('','infinite').colors,angle*.15);else{pixel(p.x+x,p.y+y,4,'#f3b958');pixel(p.x+x+(x>0?-4:4),p.y+y,4,'#fff0c5');}}}}
      const weapon=this.weapon();
      if(pointer&&weaponFx){ctx.globalAlpha=1;weaponFx.drawCue(ctx,pointer,this.bladeProfile(this.visualIdentity('',weapon)),{weapon,charge:this.weaponCharge(),full:this.fullStrike(),dragging:!!this.gesture,marked:this.marked.size,reduced});}
      if(weapon==='reverse'&&this.gesture&&weaponFx){const profile=this.bladeProfile(this.visualIdentity('','reverse'));ctx.globalAlpha=1;for(const [p,channels]of this.gesture.contacts)for(const contact of channels.values())weaponFx.drawStored(ctx,p,contact.mark,profile,this.surfaceTime(),reduced);}
      if(weapon==='silk'){
        ctx.globalAlpha=.7;const profile=this.bladeProfile(this.visualIdentity('silk'));
        if(weaponFx){if(pointer)for(const p of this.marked){const knot=globalThis.PackSurface?PackSurface.world(p,{x:p.w*.43,y:p.h*.12},this.surfaceTime()):{x:p.x+p.w*.43,y:p.y+p.h*.12};weaponFx.drawTether(ctx,knot,pointer,profile,this.surfaceTime(),reduced);}}
        else for(const silkPath of this.silk){const [a,b]=silkPath,look=silkPath.effectId?this.bladeProfile(this.visualIdentity('silk',silkPath.effectId)):profile;if(identity)identity.drawSweep(ctx,a,b,2,look,.7,'ribbon',reduced?0:this.surfaceTime());else path(a,b,'#eee9dd',2,false);}
      }else if((this.has('longTrail')||weapon==='snake')&&identity?.drawTrail){
        ctx.globalAlpha=.85;
        if(weapon==='snake'&&this.has('longTrail'))identity.drawTrail(ctx,this.path,this.bladeProfile(this.visualIdentity('','longTrail')),{snake:false,time:this.surfaceTime(),reduced,head:false,blade:this.bladeVisual()});
        const visibleTrail=weapon==='snake'?this.path.filter(p=>this.age-p.at<1.2+this.appleGrowth()*this.stats('snake').tailPerApple):this.path;
        identity.drawTrail(ctx,visibleTrail,this.bladeProfile(this.visualIdentity('',weapon==='snake'?'snake':'longTrail')),{snake:weapon==='snake',time:this.surfaceTime(),reduced,head:!pointer||this.trailAt(pointer),blade:{...this.bladeVisual(),angle:pointer?.angle}});
      }else if(this.has('longTrail')||weapon==='snake'){
        ctx.globalAlpha=.75;ctx.strokeStyle=identity?this.bladeProfile(this.visualIdentity('',weapon==='snake'?'snake':'longTrail')).colors.shadow:'#427d80';ctx.lineWidth=weapon==='snake'?9:4;ctx.beginPath();
        for(let i=0;i<this.path.length;i++){const p=this.path[i];if(i&&!p.break)ctx.lineTo(snap(p.x),snap(p.y));else ctx.moveTo(snap(p.x),snap(p.y));}ctx.stroke();
        if(identity){const profile=this.bladeProfile(this.visualIdentity('',weapon==='snake'?'snake':'longTrail'));ctx.strokeStyle=profile.colors.base;ctx.lineWidth=weapon==='snake'?5:2;ctx.stroke();}
      }
      if(identity?.drawFruit&&weapon==='snake'&&this.apple){ctx.globalAlpha=1;identity.drawFruit(ctx,this.apple,this.visualIdentity('','snake'),this.surfaceTime(),reduced);}
      else if(identity&&weapon==='snake'&&this.apple){ctx.globalAlpha=1;identity.drawGlyph(ctx,'apple',this.apple.x,this.apple.y,20,this.visualIdentity('','snake').colors);}
      else if(weapon==='snake'&&this.apple){ctx.globalAlpha=1;ctx.fillStyle='#e5a37d';ctx.beginPath();ctx.rect(snap(this.apple.x)-6,snap(this.apple.y)-4,12,10);ctx.rect(snap(this.apple.x)-4,snap(this.apple.y)-6,8,14);ctx.fill();ctx.fillStyle='#a6c16f';ctx.fillRect(snap(this.apple.x),snap(this.apple.y)-12,3,7);}
      if(identity?.drawDock&&weapon==='jump'){ctx.globalAlpha=this.weaponReady()?1:.3;const profile=this.bladeProfile(this.visualIdentity('','jump')),recoil=Math.max(0,1-(this.age-this.lastClick)/.25);identity.drawDock(ctx,7,view.h*.5,profile,1,this.side%2?recoil:0,{...this.bladeVisual(),next:this.side%2===0});identity.drawDock(ctx,view.w-7,view.h*.5,profile,-1,this.side%2?0:recoil,{...this.bladeVisual(),next:this.side%2===1});}
      else if(identity&&weapon==='jump'){ctx.globalAlpha=1;const profile=this.visualIdentity('','jump');for(const x of [10,view.w-10])identity.drawGlyph(ctx,'leaf',x,view.h*.5,25,profile.colors,-.5);}
      else if(weapon==='jump'){ctx.globalAlpha=1;for(const x of [2,view.w-8]){pixel(x,view.h*.5-19,4,'#c5d9db');ctx.fillRect(snap(x),snap(view.h*.5-15),4,30);pixel(x-2,view.h*.5+15,8,'#f3b958');}}
      const surfaceTime=this.surfaceTime(),statusColors={};for(const [key,id]of Object.entries({ice:this.has('freeze')?'freeze':'frostRing',burn:'burn',poison:'poison',marks:'marks',slow:'slow',silk:'silk'})){const profile=this.visualIdentity('',id);if(profile){statusColors[key]=profile.colors;if(key==='silk'){const c=this.bladeProfile(profile).colors;statusColors[key]={...profile.colors,base:c.accent,light:c.light,shadow:c.shadow};}}}
      this.statusBoxes=[];
      for(const p of this.host.targets())if(globalThis.PackSurface)PackSurface.status(ctx,p,surfaceTime,{identity,colors:statusColors,silk:this.marked.has(p),reduced});
      this.drawImpacts(ctx);this.drawSnow(ctx);ctx.restore();
    }

  }
  globalThis.PackEffects={CARDS,level,activeLevel,config,Runtime,distanceToSegment,segmentsCross,QUALITY_NAMES,QUALITY_POWER,qualityOf,cardStats,parameters,describe,GROWTH,stageOf,cleanCombatState};
})();
