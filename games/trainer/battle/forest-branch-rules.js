import {pressureTarget,resetPressure} from './forest-mewtwo-pressure.js';
import {addTerrainTrail,advanceTerrainZones,branchTerrainTick,branchTerrainHit,branchProjectileBlocked} from './forest-branch-terrain.js';
export {branchTerrainSpeed,branchPushScale} from './forest-branch-terrain.js';
import {moveDamage} from './forest-damage.js';
import {branchMove,branchRecord,branchCooldownSeconds} from './forest-branch-catalog.js';
import {battleMoves} from './forest-enemies.js';
import {applyBattleDamage,weatherAt} from './forest-family-imprints.js';
import {positionDistance,skillTargetable} from './forest-skill-targets.js';
import {healBattleUnit} from './forest-shields.js';
import {inflict} from './forest-combat.js';
import {speciesTypes} from './kanto/families.js';

const state=new WeakMap();
const hp=u=>u.hp/Math.max(1,u.max);
const alive=skillTargetable;
const remaining=units=>(units??[]).filter(alive);
const getTrait=u=>branchRecord(u)?.trait?.name;
const notify=(u,v)=>u.onBranchEffect?.(u,v,'trait');
const d=(a,b,pos)=>positionDistance(pos(a),pos(b));
const facing=u=>u.view?.facing??(u.enemy?-1:1);
const ahead=(a,b,pos)=>(pos(b).x-pos(a).x)*facing(a)>=0;
const near=(u,units,pos,r=60)=>remaining(units).filter(v=>v!==u&&d(u,v,pos)<=r).sort((a,b)=>d(u,a,pos)-d(u,b,pos));
const shield=u=>u.branchShield??0;
const ranged=u=>(branchMove(u,'basic')?.geometry?.cast??battleMoves(u.form??u.id)?.[0]?.castRange??0)>=100;
const rank=(units,score)=>units.reduce((best,u)=>!best||score(u)>score(best)?u:best,null);
const status=(u,clock)=>u.skillMudUntil>clock||u.rootedUntil>clock;
const slowMovement=(u,clock,duration=20)=>{u.skillMudUntil=Math.max(u.skillMudUntil||0,clock+duration);};
const sides=(u,team,foes)=>u.enemy?[foes,team]:[team,foes];
function memory(u){
  if(!state.has(u))state.set(u,{contacts:new Set(),struck:new Set(),inside:new Set(),cooldowns:new Map(),count:0,streak:0});
  return state.get(u);
}
function changeStage(u,key,delta,max=6){u[key]=Math.max(-6,Math.min(max,(u[key]??0)+delta));}
function hurt(source,target,amount,clock){
  if(!alive(target)||!(amount>0))return 0;
  const actual=Math.min(target.hp,Math.max(1,Math.round(amount)));
  if(source.onBranchStrike){source.onBranchStrike(source,target,actual,clock);notify(source,target);return actual;}
  applyBattleDamage(target,actual,clock);
  notify(source,target);
  source.onBranchDamage?.(target,actual,clock);
  return actual;
}
// Contact and aura attacks use move power against defense, like other attacks.
function contactDamage(owner,target,power,clock){
  hurt(owner,target,moveDamage({power,category:'伤害'},owner,target),clock);
}
function pulse(owner,key,clock,cooldown){
  const timers=memory(owner).cooldowns;
  if((timers.get(key)??-Infinity)>clock)return false;
  timers.set(key,clock+cooldown);
  return true;
}
function moving(u,clock){return u&&(memory(u).movingUntil??-Infinity)>clock;}
export function branchReach(unit,target,base,clock){
  const name=getTrait(unit);
  if(name==='长藤')return Math.max(base,75);
  if(name==='专注'&&clock>=(memory(unit).settleAt??2)&&!moving(unit,clock))return Math.max(base,180);
  if(name==='月面漫步'&&target&&status(target,clock))return Math.max(base,180);
  return base;
}
function baseAttack(u){return u.baseAttack??u.attack??0;}
function boosted(u){return ['attackStage','defenseStage','critStage','accuracyStage','speedStage'].some(k=>u[k]>0);}
const needsRemote=new Set(['锐眼','回声定位','低空掠过','鳞翼']);
const rearThreat=new Set(['长耳侦听','感应危机','引人注目','巡哨']);
const basicPolicies=new Map(Object.entries({'尾灯':'burn','复眼':'lowest','群鼠嗅觉':'lowest','盯梢':'lowest','额珠感应':'attack','读心':'attack','长颈':'second','长腿':'second','月面漫步':'slow','伏沙':'fresh','斜角':'cluster','梦乡':'moving','地听':'moving','追猎':'injured','冲锋角':'lowest'}));
export function branchSelectTarget(actor,slot,enemies,friends,fallback,clock,position,range,moveOverride){
  const move=moveOverride??branchMove(actor,slot);
  if(!move)return fallback;
  const g=move.geometry??{},trait=getTrait(actor),s=memory(actor);
  const offensive=g.team!=='友方',basic=slot==='basic',pals=remaining(friends).filter(v=>v!==actor);
  if(g.self||g.rule==='self')return actor;
  if(trait==='压迫感'&&offensive)return pressureTarget(actor,enemies,position)??(basic?fallback:null);
  const reach=g.global?Infinity:range??(g.cast||g.area||Infinity);
  const pool=(offensive?remaining(enemies):pals).filter(v=>d(actor,v,position)<=(basic?branchReach(actor,v,reach,clock):reach)&&(!g.behind||!ahead(actor,v,position))).sort((a,b)=>d(actor,a,position)-d(actor,b,position));
  if(basic&&['锐眼','低空掠过'].includes(trait)){
    const remote=near(actor,enemies,position,Infinity).filter(u=>ranged(u)&&(trait==='锐眼'||u.combatTarget||u.activeSkill));
    if(remote.length)return trait==='锐眼'?remote.at(-1):remote[0];
  }
  if(!pool.length)return g.selfFallback&&!pals.length?actor:basic&&offensive?fallback:null;
  let rule=g.rule;
  if(basic&&offensive){
    if(trait==='催眠目光'){const slept=pool.find(unit=>memory(unit).sleepOwner===actor&&unit.sleepUntil>clock);if(slept)return slept;}
    if(trait==='振翅追击'&&pool.includes(s.pursue))return s.pursue;
    if(basicPolicies.has(trait))rule=basicPolicies.get(trait);
    if(needsRemote.has(trait))rule=['锐眼','回声定位'].includes(trait)?'farRanged':'ranged';
    if(rearThreat.has(trait))rule=trait==='巡哨'?'behindAlly':'threat';
    if(trait==='各看一边'||trait==='三处探头')rule='split';
    if(trait==='同调'&&pool.includes(s.partner?.combatTarget))return s.partner.combatTarget;
  }
  const bound=pool.includes(fallback)?fallback:pool[0];
  switch(rule){
    case 'team':return basic&&offensive?fallback:bound;
    case 'partner':return offensive?bound:pool.includes(s.partner)?s.partner:null;
    case 'burn':return pool.find(u=>u.condition==='burn')??bound;
    case 'lowest':return rank(pool,u=>/剩余生命|血量最低/.test(move.aim?.target||'')&&!/比例/.test(move.aim?.target||'')?-u.hp:-hp(u));
    case 'highest':return rank(pool,u=>u.hp);
    case 'maxHp':return rank(pool,u=>u.baseMax??u.max);
    case 'attack':{const aim=rank(pool,baseAttack);if(trait==='读心')s.mark=aim;return aim;}
    case 'fresh':return pool.find(u=>!s.struck.has(u))??bound;
    case 'injured':return pool.find(u=>hp(u)<.5)??bound;
    case 'ranged':return pool.find(ranged)??bound;
    case 'farRanged':return pool.filter(ranged).at(-1)??bound;
    case 'far':return pool.at(-1);
    case 'second':return pool[1]??pool[0];
    case 'recent':return rank(pool.filter(u=>Number.isFinite(u.lastSkillAt)),u=>u.lastSkillAt)??pool[0];
    case 'shield':return pool.find(u=>shield(u)>0||u.flexibleShield>0||u.shellPool>0)??bound;
    case 'buff':return pool.find(boosted)??bound;
    case 'slow':return pool.find(u=>status(u,clock))??bound;
    case 'poison':return pool.find(u=>u.condition==='poison')??bound;
    case 'sleep':return pool.find(u=>u.sleepUntil>clock)??null;
    case 'unseeded':return rank(pool.filter(u=>!u.seed&&!u.branchSeed),u=>u.hp);
    case 'moving':return pool.find(u=>moving(u,clock)&&friends.includes(u.combatTarget))??bound;
    case 'rescue':return rank(pool.filter(u=>enemies.some(e=>e.combatTarget===u||e.detectedTarget===u)||memory(u).hurtAt>=clock-10),u=>-hp(u));
    case 'behindAlly':return pool.find(e=>pals.some(f=>!ahead(f,e,position)))??bound;
    case 'threat':{
      const back=pals.filter(v=>v.backRow||ranged(v));
      return back.length?rank(pool,u=>-Math.min(...back.map(v=>d(u,v,position)))):bound;
    }
    case 'alone':return pool.find(u=>!near(u,enemies,position,55).length)??bound;
    case 'cluster':return trait==='斜角'?rank(pool,u=>-Math.min(...near(u,enemies,position,Infinity).map(v=>d(u,v,position)))):rank(pool,u=>near(u,enemies,position,g.area||55).length);
    case 'apart':return fallback?rank(pool,u=>d(u,fallback,position)):pool[0];
    case 'split':return bound;
    case 'source':return pool.includes(s.lastSource)?s.lastSource:null;
    default:return pool[0];
  }
}
function healRaw(target,amount,clock,source,label){
  if(!alive(target))return 0;
  const requested=Math.max(0,Math.round(amount));
  if(source.onBranchHeal)return source.onBranchHeal(source,target,requested,clock,label);
  return healBattleUnit(target,requested,clock,source,label);
}
export function branchHeal(source,target,amount,friends,clock,position){
  if(!source||!alive(target)||amount<=0)return 0;
  if(getTrait(source)==='应急护理'&&hp(target)<.3)amount*=1.5;
  return healRaw(target,amount,clock,source,branchMove(source,'skill')?.name??getTrait(source)??'回复');
}
function afterHeal(target,source,actual,overflow,label,clock,friends,position){
  const nearby=near(target,friends,position,75);
  const distributor=nearby.find(u=>getTrait(u)==='分蛋');
  if(overflow>0&&(getTrait(target)==='贪吃鬼'&&source!==target||distributor)){
    const added=Math.min(Math.max(0,Math.round(target.max*.2)-(target.branchOverflowShield||0)),overflow);
    target.branchOverflowShield=(target.branchOverflowShield||0)+added;
    target.branchOverflowUntil=clock+40;
    if(added)notify(distributor??target,target);
  }
  if(actual<=0||['回声','月辉','安眠摆锤'].includes(label))return;
  const echo=['回声','月辉'].includes(getTrait(source))?source:nearby.find(u=>getTrait(u)==='回声');
  const second=rank(nearby.filter(u=>u.hp<u.max&&u!==source),u=>-hp(u));
  if(echo&&second){healRaw(second,actual*.5,clock,echo,getTrait(echo));notify(echo,second);}
  if(label==='祈愿'&&getTrait(source)==='储水囊'&&target.hp===target.max)memory(source).water=true;
}
export function branchCountTail(unit){
  if(getTrait(unit)!=='三尾蓄劲')return;
  const s=memory(unit);s.tailHits=(s.tailHits||0)+1;
  if(s.tailHits%3===0&&(s.tailStacks||0)<2){s.tailStacks=(s.tailStacks||0)+1;changeStage(unit,'attackStage',1);notify(unit,unit);}
}
export function branchShieldFactor(hit){return !hit.skill&&!hit.imprint&&!hit.conditionTick&&['重拳','硬岩角'].includes(getTrait(hit.actor))?2:1;}
function basicDamage(hit){return !hit.imprint&&!hit.conditionTick&&!hit.seedTick&&(!hit.skill||hit.basicAttack===true);}
function inFront(target,source,position){return ahead(target,source,position);}
export function branchModifyHit(hit,team,foes,position){
  if((hit.branchSecondary&&!hit.pressureContinuation)||hit.branchModified||hit.missed||hit.immune||!(hit.amount>0)||!hit.actor||!hit.target)return hit;
  if(![...team,...foes].some(unit=>branchRecord(unit)))return hit;
  hit.branchModified=true;
  if(branchProjectileBlocked(hit,hit.clock,position)){hit.branchBlocked=true;hit.dustBlocked=true;hit.amount=0;return hit;}
  const {actor:a,target:t,clock}=hit,at=getTrait(a),tt=getTrait(t),basic=basicDamage(hit),s=memory(a);
  const [friends,enemies]=sides(a,team,foes),defenders=remaining(enemies),close=d(a,t,position)<=75;
  const mode=hit.move?.rangeMode;
  const remote=['projectile','beam'].includes(mode)||(!close&&!['body','dash','reach'].includes(mode));
  const ratio=hp(t),full=t.hp>=t.max;
  let value=hit.amount;
  if(!hit.conditionTick&&!hit.seedTick){
    if(basic){
      if(at==='尾灯'&&t.condition==='burn')value*=1.25;
      if(at==='毒尖'&&t.condition==='poison'||at==='磨牙'&&ratio>.5||at==='燃尾'&&hp(a)<.5&&close)value*=1.25;
      if(at==='重钳'&&t.defenseStage<0)value*=2;
      if(at==='冲锋角')value*=1+(1-ratio)*.45;
      if(at==='伏沙'&&!s.struck.has(t))value*=1.5;
      if(at==='狙击手')value*=1+.4*Math.min(1,d(a,t,position)/(branchMove(a,'basic')?.geometry?.cast||150));
      if(at==='蛮横'&&rank(near(a,enemies,position),u=>u.hp)===t)value*=1.25;
      if(at==='连斩'&&s.lastTarget===t)value*=1+.18*Math.min(2,s.streak);
      if(at==='电容'&&(s.chargeAt??0)<=clock){value*=1.5;s.chargeAt=clock+55;}
      if(['冲势','蓄热皮毛','颊囊放电'].includes(at)&&s.charged){value*=1.35;s.charged=false;}
      if(at==='蓄电肌肉'&&s.charge){value*=1.4;s.charge=false;}
      if(tt==='甲缘'&&inFront(t,a,position)||tt==='硬壳'&&remote||tt==='扎马'&&!moving(t,clock)||tt==='拦路蟹壳'&&close||tt==='紧护下颌'&&t.combatTarget===a&&inFront(t,a,position))value*=.75;
      if(tt==='硬岩')value*=Math.max(.6,1-.1*near(t,friends,position).length);
      if(tt==='厚皮'&&near(t,friends,position).length===1&&d(t,a,position)<=60)value*=.75;
        if(tt==='岩甲'&&close&&!inFront(t,a,position))value*=.65;
      if(near(t,defenders,position).some(u=>getTrait(u)==='编藤')&&remote)value*=.75;
      if(near(a,defenders,position).some(u=>getTrait(u)==='恐吓花纹'&&ahead(u,a,position)))value*=.8;
    }
    if(t.branchExposedUntil>clock)value*=1.35;
    if(tt==='多重鳞片'&&full)value*=.5;
    if(hit.move?.key==='p57-a-basic')value*=1+(1-hp(a));
    if(tt==='翼障'&&remote&&inFront(t,a,position))value*=.7;
    if(hit.move?.type==='火'&&weatherAt(a,clock)==='sun'&&a.familyWeather?.owner&&getTrait(a.familyWeather.owner)==='圣火接力'&&Boolean(a.enemy)===Boolean(a.familyWeather.owner.enemy))value*=1.25;
    if(at==='猛火'&&hp(a)<1/3&&hit.move?.type==='火')value*=1.5;
    if(at==='不屈'&&hp(a)<.5)value*=1.25;
    if(at==='捕食者'&&!near(t,enemies,position,35).length)value*=1.35;
    if(at==='踏冰'&&hit.move?.type==='冰'&&moving(t,clock))value*=1.35;
    if(tt==='气囊'&&!memory(t).usedAir&&value>=t.max*.15){value*=.45;memory(t).usedAir=true;}
    if(tt==='凶相'&&near(t,friends,position).length>=2||tt==='尾部接地'&&!moving(t,clock)||tt==='护犊'&&near(t,defenders,position,60).some(u=>hp(u)<.5))value*=.75;
    if(close&&near(t,defenders,position,100).concat(t).some(u=>getTrait(u)==='环身鳞'&&(t===u||t===u.branchPartner)&&memory(u).origin&&positionDistance(position(u),memory(u).origin)<=40))value*=.75;
    if(tt==='厚脂肪'&&['火','冰'].includes(hit.move?.type))value*=.5;
    if(tt==='化学吸附'&&(boosted(a)||a.branchBoostUntil>clock||a.branchGuardUntil>clock||a.branchHasteUntil>clock||a.branchBuffClearedUntil>clock))value*=.65;
    if(tt==='守穴'&&memory(t).origin&&positionDistance(position(t),memory(t).origin)<=35)value*=.65;
    if(near(t,defenders,position).some(u=>getTrait(u)==='友情防守'))value*=.85;
    if(remote&&near(t,defenders,position).some(u=>getTrait(u)==='雪幕'&&!ahead(u,t,position)))value*=.7;
    if(near(a,defenders,position).some(u=>getTrait(u)==='威吓'))value*=.85;
    if(memory(a).rageUntil>clock)value*=1.25;
    if(t.branchMeleeGuardUntil>clock&&!remote&&!hit.imprint&&!hit.seedTick&&(close||['body','dash','reach'].includes(mode)))value*=.65;
    
  }
  if(t.branchOverflowShield>0&&t.branchOverflowUntil>clock&&!hit.pierceShield){
    const blocked=Math.min(value,t.branchOverflowShield);t.branchOverflowShield-=blocked;value-=blocked;
  }
  if(shield(t)>0&&!hit.pierceShield&&!hit.branchPiercesShield&&!/精神击破/.test(hit.move?.name??'')){
    const factor=basic&&['硬岩角','重拳'].includes(at)?2:1;
    const blocked=Math.min(shield(t),Math.ceil(value*factor));
    t.branchShield-=blocked;value=Math.max(0,value-blocked/factor);
  }
  if(tt==='结实'&&full&&value>=t.hp)value=t.hp-1;
  const guard=near(t,defenders,position).find(u=>{
    if(getTrait(u)==='护翼')return true;
    if(getTrait(u)==='贴壳')return basic&&near(u,defenders,position,60)[0]===t;
    if(getTrait(u)==='护幼')return rank(near(u,defenders,position),v=>-hp(v))===t;
    return getTrait(u)==='柔软身躯'&&remote&&!ahead(u,t,position)&&ahead(u,a,position);
  });
  if(guard&&value>0){
    const share=Math.min(guard.hp,Math.round(Math.min(value,t.hp)*.3));
    if(share){const taken=getTrait(guard)==='贴壳'?Math.max(1,Math.round(share*100/(100+(guard.defense||0)))):share;applyBattleDamage(guard,taken,clock);value-=share;notify(guard,t);}
  }
  hit.amount=Math.max(0,Math.round(value));
  return hit;
}
export function branchAttackRate(actor,team,foes,clock,position){
  const [allies,enemies]=sides(actor,team,foes),t=getTrait(actor),s=memory(actor);
  let rate=1;
  if(t==='叶绿素'&&weatherAt(actor,clock)==='sun'||t==='悠游自如'&&weatherAt(actor,clock)==='rain')rate*=1.3;
  if(t==='合拍'&&s.partner?.combatTarget&&s.partner.combatTarget===actor.combatTarget)rate*=1.2;
  if(t==='疾旋'&&near(actor,enemies,position,55).length>=2)rate*=1.5;
  if(t==='连拳'&&s.lastTarget===actor.combatTarget)rate*=1+.12*Math.min(3,s.streak);
  if(t==='护群'&&near(actor,allies,position).some(u=>actor.combatTarget===memory(u).lastSource&&memory(u).hurtAt>clock-12))rate*=1.35;
  if(remaining(allies).some(u=>getTrait(u)==='配电'&&memory(u).partner===actor))rate*=1+Math.min(.45,Math.max(.12,(actor.delay||12)/60));
  if(s.fungusUntil>clock)rate*=.75;
  return rate;
}
export function branchAfterHit(hit,actual,team,foes,position){
  if(hit.branchSettled||hit.branchBlocked||hit.branchSecondary||hit.missed||hit.immune||hit.dustBlocked||hit.selfHit||hit.actor===hit.target||!hit.actor||!hit.target)return;
  if(![...team,...foes].some(unit=>branchRecord(unit)))return;
  hit.branchSettled=true;
  const {actor:a,target:t,clock}=hit,at=getTrait(a),tt=getTrait(t);
  const [friends,enemies]=sides(a,team,foes),s=memory(a),z=memory(t);
  branchTerrainHit(hit,actual,friends,enemies,position);
  const allies=near(a,friends,position),adjacent=near(t,enemies,position,35);
  const basic=basicDamage(hit)&&!hit.imprint&&!hit.conditionTick,close=d(a,t,position)<=75;
  const dead=t.hp<=0,direct=!hit.imprint&&!hit.conditionTick;
  if(actual>0){
    z.lastSource=a;z.hurtAt=clock;z.lastLoss=actual;t.branchLastHurt={actor:a,amount:actual,clock};
    if(tt==='愤怒穴位'&&(actual>=t.max*.1||hit.naturalCritical))z.rageUntil=clock+30;
    for(const keeper of near(t,enemies,position,60)){
      const bag=memory(keeper);if(getTrait(keeper)==='蜜囊'&&bag.nectar&&alive(t)){bag.nectar=false;healRaw(t,t.max*.06,clock,keeper,'蜜囊');notify(keeper,t);}
    }
    if(z.sleepSeal){const owner=z.sleepSeal;delete z.sleepSeal;healRaw(t,t.max*.08,clock,owner,'安眠摆锤');notify(owner,t);}
    if(tt==='黏泥'&&close)slowMovement(a,clock);
    if(tt==='静电'&&basic&&close&&Math.random()<.3)inflict(t,a,'paralysis',clock,false);
    if(['孢子','毒刺','火焰之躯'].includes(tt)&&basic&&close&&Math.random()<.3)inflict(t,a,tt==='火焰之躯'?'burn':'poison',clock,false);
    if(tt==='蓄电肌肉'&&basic&&close)z.charge=true;
    if(tt==='暴怒'&&basic){z.anger=z.angryAt===a?(z.anger||0)+1:1;z.angryAt=a;if(z.anger>=2){z.angry=true;z.anger=0;}}
    if(basic&&((tt==='反射棘甲'&&pulse(t,'retort',clock,15))||tt==='倒竖针毛'&&close))hurt(t,a,actual*.35,clock);
    if(basic&&close)for(const friend of near(t,enemies,position,35))if(getTrait(friend)==='排刺'&&d(friend,a,position)<=45)hurt(friend,a,actual*.2,clock);
  }
  if(dead){
    if(at==='灼热呼吸'&&hit.move?.type==='火')addTerrainTrail(a,'hoof',position(t),position(t),clock,25,30);
    if(at==='拾财'&&!s.paid){s.paid=true;a.onBranchGold?.(a,1);notify(a,a);}
    if(at==='自信过度'&&(s.kills||0)<3){s.kills=(s.kills||0)+1;changeStage(a,'attackStage',1);notify(a,a);}
    if(at==='振翅追击'){const next=near(a,enemies,position,Infinity)[0];if(next){a.combatTarget=next;a.detectedTarget=next;s.pursue=next;a.next=Math.min(a.next??clock,clock);}}
    if(tt==='引爆阀')for(const u of near(t,friends,position,60))hurt(t,u,t.max*.2,clock);
    const nextBurn=near(t,enemies,position,60)[0];
    if(getTrait(t.ailment?.source)==='传火'&&t.condition==='burn'&&nextBurn)inflict(t.ailment.source,nextBurn,'burn',clock,false);
  }
  if(!direct)return;
  if(actual>0&&hit.move?.type==='水'&&z.chargedBy&&adjacent[0]){hurt(z.chargedBy,adjacent[0],actual*.35,clock);delete z.chargedBy;}
  if(hit.skill&&at==='折射'&&adjacent[0])hurt(a,adjacent[0],actual*.5,clock);
  if(!basic)return;
  s.count++;s.streak=s.lastTarget===t?s.streak+1:1;s.lastTarget=t;
  const first=!s.struck.has(t);s.struck.add(t);
  const scaled=scale=>actual*scale;
  const splash=(factor=.45)=>{if(adjacent[0])hurt(a,adjacent[0],scaled(factor),clock);};
  const echo=(factor=.45)=>hurt(a,t,scaled(factor),clock);
  if(actual>0){
    if(['饮血','汲液镰'].includes(at)||at==='菌寄生'&&t.condition==='poison')branchHeal(a,a,actual*.25,friends,clock,position);
    if(at==='传根'){const wounded=rank(allies.filter(u=>u.hp<u.max),u=>-hp(u));if(wounded)branchHeal(a,wounded,actual*.5,friends,clock,position);}
    if(at==='雨珠'&&weatherAt(a,clock)==='rain'){const wounded=rank(allies.filter(u=>u.hp<u.max),u=>-hp(u));if(wounded)branchHeal(a,wounded,wounded.max*.05,friends,clock,position);}
    if(['双炮管','扩音','裂土','岩砾四溅','水波共鸣','暗影飞溅','左右开弓','长触手','折射'].includes(at))splash();
    if((at==='掠翼'||at==='舞步')&&s.charged){splash(.65);s.charged=false;}
    if(at==='蓄雨腹纹'&&(weatherAt(a,clock)==='rain'||a.branchWetUntil>clock))splash();
    if(at==='滚动起电'&&s.charged){for(const v of near(a,enemies,position,60))hurt(a,v,scaled(.4),clock);s.charged=false;}
    if(at==='长角'||at==='贯穿冲锋'){const behind=adjacent.find(u=>ahead(t,u,position)!==ahead(t,a,position)&&Math.abs(position(u).y-position(t).y)<=18);if(behind)hurt(a,behind,scaled(.5),clock);}
    if(at==='各看一边'||at==='三处探头'){const pool=near(a,enemies,position,branchMove(a,'basic')?.geometry?.cast||100).filter(v=>v!==t);for(let j=0;j<2;j++)hurt(a,pool[j]??t,scaled(.6),clock);}
    if(at==='多孔喷射'){const pool=near(a,enemies,position,150).filter(u=>u!==t);const ys=pos=>position(pos).y-position(t).y;for(const sign of [-1,1]){const enemy=pool.find(u=>Math.sign(ys(u))===sign);if(enemy)hurt(a,enemy,scaled(.5),clock);}}
    if(at==='亲子爱')echo(.4);
    if(at==='日照叶囊'&&weatherAt(a,clock)==='sun')echo(.8);
    if(at==='连续攻击'&&s.streak>=3){echo(.33);echo(.33);}
    if((at==='三首同心'&&s.streak%3===0)||(at==='拳路'&&s.streak%3===0)||(at==='识梦'&&s.dreamReady)) {echo(.65);s.dreamReady=false;}
    if(at==='梦魇'){const n=near(a,enemies,position,60).filter(u=>u.sleepUntil>clock).length;for(let j=0;j<Math.min(2,n);j++)echo(.45);}
    if(at==='暴怒'&&s.angry){echo(.65);s.angry=false;}
    if(at==='毒腺'&&t.condition==='poison')echo(.2);
    if(at==='积雨云'&&weatherAt(a,clock)==='rain')z.chargedBy=a;
    if(at==='三尾蓄劲'&&close)branchCountTail(a);
    for(const friend of allies){
      const ft=getTrait(friend),fs=memory(friend);
      if(ft==='圣火接力'&&fs.partner===a)hurt(friend,t,scaled(weatherAt(a,clock)==='sun'?.4:.25),clock);
      if(ft==='感应雷'&&ranged(a)){fs.arrows=(fs.arrows||0)+1;if(fs.arrows%5===0)hurt(friend,t,scaled(.75),clock);}
      if(ft==='同步磁极'&&(speciesTypes[a.form??a.id]??[]).includes('电')&&pulse(friend,'magnet',clock,12))hurt(friend,t,scaled(.35),clock);
    }
  }
  if(!alive(t))return;
  if(['拖丝','鳞粉','沉重步伐','寒气','压步'].includes(at)||at==='涡尾'&&friends.includes(t.combatTarget)&&moving(t,clock)){
    slowMovement(t,clock,at==='压步'&&moving(t,clock)?35:20);
  }
  if(at==='菌丝')z.fungusUntil=clock+30;
  if(['残针','毒手'].includes(at)&&Math.random()<.3)inflict(a,t,'poison',clock,false);
  if(at==='毒牙渗透'&&t.condition==='poison'&&t.ailment?.source===a)t.ailment.until+=5;
  if(at==='掘爪'&&s.count%3===0||at==='缠脚'&&s.streak%2===0||at==='钳牢'&&pulse(a,t,clock,35))t.rootedUntil=Math.max(t.rootedUntil||0,clock+8);
  if(at==='催眠目光'&&first&&!t.boss&&!(t.controlReady>clock)){t.sleepUntil=clock+18;t.controlReady=clock+50;z.sleepOwner=a;}
  if(at==='钻孔'&&s.streak<=2||at==='酸蚀'&&s.streak%2===0)changeStage(t,'defenseStage',-1);
}
// The caller supplies the same wave id throughout one wave, including mid-wave arrivals.
export function branchPrepareWave(team,foes,wave,clock,position){
  const all=[...team,...foes];
  for(const unit of all)advanceTerrainZones(unit,unit.enemy?team:foes,clock,position,wave);
  if(!all.some(unit=>branchRecord(unit)))return;
  const live=remaining(all);
  for(const u of live){
    const s=memory(u),p=position(u);
    if(s.wave!==wave){
      const route=branchRecord(u);
      if(u.id===132){
        const pool=(u.recruitBranch===1?foes:team).filter(v=>v!==u&&v.hp>0&&(v.id!==132||v.branchCopy));
        const closest=rank(pool,v=>-d(u,v,position));
        const source=closest?.branchCopy??closest;
        u.branchMimicReady=true;u.branchCopy=source?{id:source.form??source.id,enemy:source.enemy,recruitBranch:source.recruitBranch}:null;
        if(source){u.form=u.branchCopy.id;notify(u,closest);}else delete u.form;
      }
      if(route?.skill)u.skillReady=Math.max(u.skillReady??0,clock+10*branchCooldownSeconds(route.skill));
      if(getTrait(u)==='压迫感')resetPressure(u);
      s.settleAt=clock+2;
      Object.assign(s,{wave,origin:{...p},previous:{...p},lastTick:-Infinity,movingUntil:-Infinity,waveStart:clock,paid:false,inside:new Set()});
      s.initialized=false;
    }
  }
  for(const u of live){
    const s=memory(u),p=position(u),trait=getTrait(u),[allies,opponents]=sides(u,team,foes);
    if(!s.initialized){
      const candidates=near(u,allies,position,Infinity);
      s.partner=candidates[0];u.branchPartner=s.partner;s.initialPartnerStages={};
      if(trait==='日照')for(const unit of live)unit.familyWeather={kind:'sun',until:clock+80,owner:u,id:u.id};
      if(trait==='无形墙'){
        const dir={x:facing(u),y:0};
        u.skillWall={point:{x:p.x+dir.x*30,y:p.y},direction:dir,until:Infinity};
        notify(u,u);
      }
      s.water=trait==='储水囊';s.initialized=true;
    }
    if(s.lastTick===clock)continue;
    const travelled=positionDistance(s.previous,p);
    if(travelled>.5){
      s.movingUntil=clock+4;s.travel=(s.travel||0)+travelled;
      if(s.travel>=18){s.charged=true;s.travel=0;}
      s.previous={...p};
    }
    s.lastTick=clock;
    if(u.branchOverflowUntil<=clock)u.branchOverflowShield=0;
    if(trait==='压迫感')pressureTarget(u,opponents,position);
    branchTerrainTick(u,allies,opponents,clock,position);
    const nearby=near(u,opponents,position,60),friends=near(u,allies,position);
    if(s.healRoster!==allies){
      s.healRoster=allies;
      u.onBranchActualHeal=(source,amount,label,overflow,time)=>{
        afterHeal(u,source,amount,overflow,label,time,s.healRoster,position);
        if(amount<=0||label==='安眠摆锤')return;
        const keeper=near(u,s.healRoster,position,60).find(v=>getTrait(v)==='安眠摆锤');
        if(keeper)s.sleepSeal=keeper;
      };
    }
    if(trait==='水幕潜伏'&&!s.vanished&&opponents.filter(v=>v.combatTarget===u||v.detectedTarget===u).length>=2){
      s.vanished=true;u.meltUntil=clock+12;u.view?.el.classList.add('imprint-melt');
      for(const v of opponents){if(v.combatTarget===u)delete v.combatTarget;if(v.detectedTarget===u)delete v.detectedTarget;}
    }
    if(trait==='储水囊'&&s.water){
      const hurt=rank(friends.filter(v=>hp(v)<.5),v=>-hp(v));
      if(hurt){s.water=false;branchHeal(u,hurt,hurt.max*.25,allies,clock,position);notify(u,hurt);}
    }
    if(trait==='同调'&&alive(s.partner)){
      for(const field of ['attackStage','defenseStage','speedStage','accuracyStage','critStage']){
        const current=s.partner[field]||0,previous=s.initialPartnerStages[field]??0;
        if(!u.branchPassedBoosts&&current>previous)changeStage(u,field,current-previous);
        s.initialPartnerStages[field]=current;
      }
      delete u.branchPassedBoosts;
    }
    if(trait==='合拍')s.partner=near(u,allies,position,Infinity)[0];
    if(trait==='我行我素'&&u.confusedUntil>clock)u.confusedUntil=clock;
    if(trait==='识梦'&&nearby.some(v=>v.sleepUntil>clock&&!s.sleepers?.has(v)))s.dreamReady=true;
    if(trait==='识梦')s.sleepers=new Set(nearby.filter(v=>v.sleepUntil>clock));
    const current=new Set(nearby);
    for(const v of nearby){
      if(trait==='恶臭'||trait==='磁圈'||trait==='旋纹迷目'&&ahead(v,u,position)&&moving(v,clock))slowMovement(v,clock);
      if(s.inside.has(v))continue;
      if(trait==='甜液'&&!s.contacts.has(v)){v.rootedUntil=Math.max(v.rootedUntil||0,clock+8);s.contacts.add(v);}
      if(trait==='竖棘'&&!s.contacts.has(v)){s.contacts.add(v);contactDamage(u,v,25,clock);slowMovement(v,clock);}
      if(trait==='悬勺'&&pulse(u,'spoon',clock,20)||trait==='预感'&&!s.contacts.has(v)){s.contacts.add(v);contactDamage(u,v,trait==='预感'?branchMove(u,'basic').power:30,clock);}
      if(trait==='悬藤'&&Math.abs(p.x-position(v).x)/2.5<35)contactDamage(u,v,30,clock);
      if(trait==='伏壳'&&!moving(u,clock)&&pulse(u,'tentacles',clock,25)){v.rootedUntil=clock+12;notify(u,v);}
    }
    s.inside=current;
    if(pulse(u,'heartbeat',clock,12)){
      if(trait==='扎地'&&!moving(u,clock))u.branchShield=Math.min(u.max*.16,shield(u)+Math.max(1,Math.round(u.max*.04)));
      if(trait==='根系蔓延'&&!moving(u,clock))for(const v of friends)if(v.hp<v.max)branchHeal(u,v,v.max*.025,allies,clock,position);
      if(trait==='蜜囊'&&!moving(u,clock))s.nectar=true;
      if(trait==='花蜜'){
        const v=rank(friends.filter(x=>x.hp<x.max),x=>-hp(x));if(v)branchHeal(u,v,v.max*.04,allies,clock,position);
      }
      if(trait==='暖绒'&&friends.includes(s.partner)&&s.partner.hp<s.partner.max)branchHeal(u,s.partner,s.partner.max*.04,allies,clock,position);
      if(trait==='冰冻之躯'&&weatherAt(u,clock)==='snow'||trait==='毒囊回流'&&nearby.some(v=>v.condition==='poison'))branchHeal(u,u,u.max*.035,allies,clock,position);
      if(trait==='烈鬃')for(const v of nearby)contactDamage(u,v,15,clock);
    }
  }
}
