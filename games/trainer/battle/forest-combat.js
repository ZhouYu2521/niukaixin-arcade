import {pursuitFactor} from './forest-late-equipment.js';
import {aimPressureBasic} from './forest-mewtwo-pressure.js';
import {branchRecord,branchMove} from './forest-branch-catalog.js';
import {branchSelectTarget,branchPrepareWave,branchAttackRate,branchReach} from './forest-branch-rules.js';
import {planBranchSkill,branchActionMultiplier,branchActionRate,branchContactPower} from './forest-branch-actions.js';
import {defenseDamageFraction,moveDamage} from './forest-damage.js?v=move-category-1';
export {enemyReferenceDefense,moveDamage} from './forest-damage.js?v=move-category-1';
import {advancedStrikeBonus,clearSleep} from './forest-family-advanced.js?v=move-category-1';
import {recordItemDamage,effectiveAttack,attackInterval,raiseSpeed,rapidReloadUntil} from './forest-stats.js?v=move-category-1';
import {skills} from './forest-skill-area.js';
import {hasEnteredCombat,chooseSkillAim,skillDirection,skillTargetable,withinSkillShape} from './forest-skill-targets.js?v=equipment-1';
import {moveAnchors} from './kanto/choreography.js?v=move-category-1';
import {families,speciesTypes} from './kanto/families.js';
import {imprintValue,applyBattleDamage,emit,isBasicHit,familyDelayEvents,resolveFamilyDelay,directFamilyBonuses,watchNewTarget,canPreventDeath,familyEvasion,familyAttackRate,strongest,immuneToType,weatherAt} from './forest-family-imprints.js?v=move-category-1';
import {evolvedSpecies} from './forest-absorb.js?v=move-category-1';
import {attackTraitMultiplier,traitValue} from './forest-traits.js?v=move-category-1';
import {forestCombatProfiles} from './forest-enemy-profiles.js';
import {battleMoves,enemyTurnOffset} from './forest-enemies.js?v=move-category-1';
// Forest-specific starting HP and color.
const profiles = {
  1: [33, '#78ca64'],
  4: [27, '#ff885a'],
  7: [42, '#59cbff'],
  16: [24, '#a3ebe6'],
  63: [22, '#dd9aff'],
  147: [36, '#86a0ff'],
  132: [32, '#ec9acb'],
  77: [32, '#ff9855'],
  25: [26, '#ffdc59'],
  29: [30, '#a5b8f1']
};
export function attacksPerSecond(speed){
  // Fit ordinary Slotbound rank 1–3 class rates before applying level bonuses.
  return 1.8-1.34*Math.exp(-speed/69);
}
export function partner(id, level=1, evolution) {
  const base=id;
  id=evolvedSpecies(base,level,evolution);
  const {name,stats}=families[id], initial=families[base].stats;
  const [baseHp,color]=profiles[base]??[Math.round(initial[0]*.6),'#b9c1a1'];
  const hp=Math.round(baseHp*stats[0]/initial[0]);
  // Slotbound grants 1% attack per level through Lv.30, then half that rate.
  const statGrowth=1+.01*(Math.min(level,30)-1)+.005*Math.max(0,level-30);
  // Species sets the base cadence. Preserve Slotbound's level gain on the resulting attack rate.
  const effectiveSpeedLevels=Math.min(level,30)-1
    +.5*Math.max(0,Math.min(level,200)-30)+.1*Math.max(0,level-200);
  const speedGrowth=1+.005*effectiveSpeedLevels;
  const speed=stats[5]*speedGrowth;
  const attackRate=attacksPerSecond(stats[5])*speedGrowth;
  const delay=10/attackRate;
  const max=hp+6*(level-1);
  const levelGrowth=[100*(max/hp-1),100*(statGrowth-1),100*(speedGrowth-1)];
  return {baseSpecies:base,levelGrowth,defense:(stats[2]+stats[4])*statGrowth,speed,id,name,level,max,hp:max,attack:(stats[1]+stats[3])*statGrowth,delay,color,
    next:0,hits:0,normal:0,special:0,item:0,imprintDamage:0,taken:0,absorbed:0,heal:0,kills:0};
}
export const bossWave=wave=>wave%5===0;
export const waveName=wave=>wave%10===5?'审判':wave%10===0?'首领':'';
export function enemyDamageFraction({defense}){
 return defenseDamageFraction(defense);
}
import {campaignGrowth,campaignArmor} from './campaign-balance.js';
const opening=forestCombatProfiles.Goblin;
const openingAttack=100;
const forestEnemyDefense=70;

// Keep the opening forest light. Most durability growth falls between the two ordinary-mode bosses.
export function forestWaveStats(wave){
 const progress=Math.max(0,Math.min(30,wave)-1);
 const early=Math.min(progress,9);
 const middle=Math.min(Math.max(0,progress-9),10);
 const late=Math.max(0,progress-19);
 return {
   attackScale:1+early*.19+middle*.11+late*.05,
   healthScale:1+early*.005+middle*.015+late*.004,
   defense:forestEnemyDefense+Math.round(early*.5+middle*1.4+late*.5),
 };
}

export function campaignAttackValue(wave,damage){
 const stats=campaignGrowth[Math.floor((Math.min(30,Math.max(1,wave))-1)/2)];
 return stats.attackOverrides[damage]??damage*stats.atk;
}
export function opponent(kind='Goblin',wave=1,stage=1){
 const {name,hp,damage,interval,speed,boss,noBasicAttack,passThrough}=forestCombatProfiles[kind];
 let max,offense,defense;
 if(stage===1){
   const stats=forestWaveStats(wave);
   max=Math.round(16*hp/opening.hp*stats.healthScale);
   offense=openingAttack*damage/opening.damage*stats.attackScale;
   defense=stats.defense;
 }else{
   const stats=campaignGrowth[Math.floor((Math.min(30,Math.max(1,wave))-1)/2)];
   defense=campaignArmor[kind]??70;
   max=Math.max(1,Math.round(hp*stats.hpByDefense[defense]));
   offense=campaignAttackValue(wave,damage);
 }
 const delay=10*interval;
 return {id:kind,enemy:true,boss,name,max,hp:max,speed,noBasicAttack,passThrough,
   attack:offense,defense,
   delay,next:0,spawnRamp:.15+Math.random()*.1,hits:0,normal:0,special:0,item:0,imprintDamage:0,color:'#ffbe7e'};
}
export function combatPosition(u){
 if(u.view)return {x:u.view.el.offsetLeft+56,y:u.view.el.offsetTop+111};
 return u.position??{x:0,y:0};
}
function offset(a,b){
 const p=combatPosition(a),q=combatPosition(b);
 return {x:(q.x-p.x)/2.5,y:(q.y-p.y)/1.0};
}
export function distance(a,b){
 const d=offset(a,b);return Math.hypot(d.x,d.y);
}
function frameBounds(unit,index,pose){
 const id=unit.form??unit.id,frames=moveAnchors[id][1];
 const frame=pose??frames[index]??frames[0];
 const [left,top,right,bottom]=frame,foot=combatPosition(unit);
 const facing=unit.view?.facing??(unit.enemy?-1:1);
 const origin=foot.x+2.5*enemyTurnOffset(id,facing);
 return {left:origin+2.5*(facing<0?-right:left),right:origin+2.5*(facing<0?-left:right),
   top:foot.y+2.5*(top-frames[0][3]),bottom:foot.y+2.5*(bottom-frames[0][3])};
}
function towerBounds(unit,body=false){
 const at=combatPosition(unit);
 return {left:at.x-55,right:at.x+55,top:at.y-(body?75:150),bottom:at.y-17.5};
}
export function impactBounds(unit){
 if(unit.equipmentMount?.kind==='tower')return towerBounds(unit);
 return frameBounds(unit,unit.view?.pic?.dataset.frame,unit.deathGeometry);
}
export function enemyBoundaryX(unit,x){
 const previous=combatPosition(unit).x,box=impactBounds(unit);
 const limit=unit.view.el.parentElement.clientWidth-12*2.5;
 const rightOffset=box.right-previous;
 if(unit.entering&&unit.boss&&!unit.bossInField){
   const centerOffset=(box.left+box.right)/2-previous;
   if(Math.min(previous,x)+centerOffset<=limit)unit.bossInField=true;
 }
 if(unit.entering&&(previous+rightOffset<=limit||x+rightOffset<=limit))unit.entering=false;
 if(!unit.entering)return Math.min(x,Math.floor(limit-rightOffset));
 return box.left<=limit?Math.min(previous,x):x;
}
export function combatBody(unit){
 if(unit.equipmentMount?.kind==='tower')return towerBounds(unit,true);
 return frameBounds(unit,0);
}
export function currentBasic(unit){
 return branchMove(unit,'basic')??battleMoves(unit.form??unit.id)[0];
}
function enemyContact(unit,target){
 const basic=currentBasic(unit);
 if(unit.guardSeeking)return false;
 if(unit.guardSettled)return distance(unit,target)<=basic.castRange;
 if(basic.rangeMode==='direct')return distance(unit,target)<=basic.castRange;
 if(basic.rangeMode==='projectile')return distance(unit,target)<=basic.castRange+1;
 return enemyBodyContact(unit,target);
}
export function enemyBodyContact(unit,target){
 const a=combatBody(unit),b=combatBody(target),margin=2.5;
 return Math.abs(combatPosition(unit).y-combatPosition(target).y)<=2.5*(64+64)*.35&&
   a.left<=b.right+margin&&b.left<=a.right+margin&&a.top<=b.bottom+margin&&b.top<=a.bottom+margin;
}
export function campaignTargetAllowed(actor,target){
 if(!actor.riftBank||!target.riftBank||actor.riftBank==='center'||target.riftBank==='center')return true;
 const bank=u=>u.riftFlying&&u.view?(combatPosition(u).y<505?'upper':'lower'):u.riftBank;
 if(bank(actor)===bank(target))return true;
 return !actor.enemy&&(currentBasic(actor).rangeMode==='projectile'||speciesTypes[actor.form??actor.id]?.includes('飞行'));
}
export function nearestEnemyBasicTarget(actor,opponents){
 if(actor.enemy){
   const ground=opponents.filter(u=>u.equipmentMount?.kind!=='tower'&&skillTargetable(u)&&campaignTargetAllowed(actor,u));
   if(ground.length)opponents=ground;
   const dummy=opponents.find(u=>u.equipmentDecoy&&skillTargetable(u)&&campaignTargetAllowed(actor,u));
   if(dummy)return dummy;
 }
 let nearest,best=Infinity;
 for(const unit of opponents){
   if(!skillTargetable(unit)||!campaignTargetAllowed(actor,unit))continue;
   const gap=distance(actor,unit);
   if(gap<best){best=gap;nearest=unit}
 }
 return nearest;
}
export function basicDeltaX(unit,target){
 if(!unit.enemy&&currentBasic(unit).rangeMode==='projectile')
   return combatPosition(target).x-combatPosition(unit).x;
 const a=combatBody(unit),b=combatBody(target);
 return (b.left+b.right-a.left-a.right)/2;
}
export function basicPursuit(units,opponents,clock,banner,onFace,enteringBosses=[]){
 const targets=opponents.filter(skillTargetable);
 if(!targets.length&&!enteringBosses.length)return [];
 const moves=[];
 for(const unit of units){
   if(!unit.view||unit.guardSeeking||unit.guardSettled||unit.campaignCasting||unit.equipmentMount?.kind==='tower'||unit.passThrough||unit.equipmentDecoy||unit.equipmentTransit||unit.archCasting||unit.summoning||unit.howling||unit.performingAction&&!(unit.activeSkill?.id===45&&unit.activeSkill.released)||unit.statue||unit.meltUntil||unit.retreatMotion||unit.escapeMotion||
      unit.stunUntil>clock||unit.sleepUntil>clock||unit.flinchUntil>clock||unit.rootedUntil>clock)continue;
   const target=(unit.devourTarget?.hp>0&&unit.devourTarget)||(targets.length&&basicTarget(unit,targets,banner,clock,units))||enteringBosses.find(boss=>campaignTargetAllowed(unit,boss));
   if(!target)continue;
   const dx=basicDeltaX(unit,target);
   onFace?.(unit,dx);
   if(unit.devourTarget===target?distance(unit,target)<=54:inBasicReach(unit,target))continue;
   if(!unit.enemy&&(clock<unit.basicGraceUntil||unit.meleeRecovery&&clock<unit.next))continue;
   if(!target.entering&&!branchRecord(unit)&&[59,85,128,130].includes(unit.form??unit.id)&&waterfallReady(unit,target,clock))continue;
   const start=combatPosition(unit),end=combatPosition(target);
   const dy=end.y-start.y,length=Math.hypot(dx,dy);
   if(length>0)moves.push({unit,target,start,clock,dx:dx/length,dy:dy/length,length});
 }
 return moves;
}
export function inBasicReach(unit,target){
 if(unit.enemy)return enemyContact(unit,target);
 const move=currentBasic(unit);
 if(unit.gravityRangeUntil>unit.imprintClock&&move.castRange>55&&distance(unit,target)>55)return false;
 if(move.rangeMode==='self')return true;
 if(move.rangeMode==='body')return basicBodyContact(unit,target);
 return distance(unit,target)<=branchReach(unit,target,move.castRange+(unit.equipmentMount?.range??0),unit.imprintClock??0)+(['dash','copy'].includes(move.rangeMode)?0:1)||
   move.rangeMode==='dash'&&basicBodyContact(unit,target);
}
export function basicBodyContact(unit,target,point=combatPosition(unit)){
 const a=combatBody(unit),b=combatBody(target);
 const origin=combatPosition(unit),dx=point.x-origin.x,dy=point.y-origin.y;
 return a.left+dx<=b.right+5&&b.left<=a.right+dx+5&&a.top+dy<=b.bottom&&b.top<=a.bottom+dy;
}
export function recoveryAlly(actor,team){
 const x=combatPosition(actor).x,forward=actor.enemy?-1:1;
 let nearest=null,best=Infinity;
 for(const ally of team){
   if(ally.hp<=0||Boolean(ally.enemy)!==Boolean(actor.enemy)||(combatPosition(ally).x-x)*forward<=0)continue;
   const gap=distance(actor,ally);
   if(gap<=120&&gap<best){nearest=ally;best=gap}
 }
 return nearest;
}
function areaTargets(actor,aim,enemies,shape){
 const origin=combatPosition(actor),point=combatPosition(aim);
 const direction=skillDirection(origin,point,actor.view?.facing??1);
 return enemies.filter(unit=>withinSkillShape(combatPosition(unit),origin,point,direction,shape));
}
function waterfallReady(actor,target,clock){
 const spec=skills[actor.form??actor.id];
 return spec&&skillTargetable(target)&&!(actor.skillLock>clock)&&
   clock>=(actor.skillReady??0)&&clock>=(actor.interruptedUntil??0)&&distance(actor,target)<=spec.castRange;
}
function waterfallPath(actor,target,shape){
 const origin=combatPosition(actor),dir=offset(actor,target);
 const distance=Math.hypot(dir.x,dir.y);
 const x=distance?dir.x/distance:actor.view?.facing??1,y=distance?dir.y/distance:0;
 const edge=actor.view?.el.parentElement.offsetWidth;
 const limitX=edge&&x?(x>0?edge-20-origin.x:20-origin.x)/(2.5*x):Infinity;
 const limitY=edge&&y?(y>0?574-origin.y:407-origin.y)/y:Infinity;
 return {origin,x,y,length:Math.max(0,Math.min(shape.length,limitX,limitY)),width:shape.width};
}
// Sweep the wave's rectangle against each enemy's current animation bounds.
function waterfallContact(unit,path,previous,front){
 const body=impactBounds(unit),halfWidth=path.width/2;
 const left=(body.left-path.origin.x)/2.5,right=(body.right-path.origin.x)/2.5;
 const top=body.top-path.origin.y,bottom=body.bottom-path.origin.y;
 const x=(left+right)/2,y=(top+bottom)/2,rx=(right-left)/2,ry=(bottom-top)/2;
 const along=x*path.x+y*path.y,alongRadius=rx*Math.abs(path.x)+ry*Math.abs(path.y);
 const across=x*path.y-y*path.x,acrossRadius=rx*Math.abs(path.y)+ry*Math.abs(path.x);
 if(along+alongRadius<previous||along-alongRadius>front||Math.abs(across)>halfWidth+acrossRadius)return;
 const middle=(previous+front)/2,halfLength=(front-previous)/2;
 if(Math.abs(x-middle*path.x)>rx+halfLength*Math.abs(path.x)+halfWidth*Math.abs(path.y)||
    Math.abs(y-middle*path.y)>ry+halfLength*Math.abs(path.y)+halfWidth*Math.abs(path.x))return;
 return Math.max(previous,along-alongRadius);
}
function planSkill(actor,enemies,friends,id,clock,currentTarget,opponents=enemies){
 const spec=skills[id];
 if(!spec||clock<(actor.skillReady??0)||clock<(actor.interruptedUntil??0))return;
 const planFor=(skillId,rule=skills[skillId])=>chooseSkillAim(skillId,rule,actor,enemies,friends,currentTarget,clock,combatPosition,inBasicReach);
 if(id===130){
   const target=waterfallReady(actor,currentTarget,clock)?currentTarget:planFor(id)?.target;
   if(!target)return;
   const dash=waterfallPath(actor,target,spec.shape);
   actor.skillReady=clock+spec.cooldownSeconds*10;
   dash.windupSeconds=spec.windupSeconds;
   return {target,spec,dash};
 }
 if(id===95){
   const counter=actor.counter;
   if(!counter||clock<counter.ready)return;
   delete actor.counter;
   if(!counter.stored)return;
   const origin=combatPosition(actor),aim=combatPosition(counter.target);
   return {target:counter.target,origin,aim,direction:skillDirection(origin,aim),spec,skillId:id,stored:counter.stored,castSpec:spec};
 }
 let chosen,skillId=id;
 if(id===22||id===151){
   if(id===151&&!planFor(id))return;
   const candidates=id===151?spec.movePoolSpeciesIds:opponents.map(unit=>unit.lastReleasedSkill)
     .filter(record=>record&&clock-record.clock<=60).sort((a,b)=>b.clock-a.clock).map(record=>record.id);
   const plans=[];
   for(const candidate of new Set(candidates)){
     const rule=skills[candidate],move=battleMoves(candidate)?.[1];
     if(!rule||move?.category==='变化'||[22,95,101,110,151].includes(candidate))continue;
     if(id===22&&move.skillRank>3)continue;
     const aim=planFor(candidate,rule);
     if(aim)plans.push({candidate,aim});
   }
   if(!plans.length)return;
   ({candidate:skillId,aim:chosen}=plans[id===151?Math.floor(Math.random()*plans.length):0]);
 }else chosen=planFor(id);
 if(!chosen)return;
 const castSpec=skills[skillId];
 actor.skillReady=clock+spec.cooldownSeconds*10;
 return {...chosen,spec,castSpec,skillId};
}

export function howlStrike(actor,target,clock){
 const move={...battleMoves(actor.id)[0],name:'咆哮',power:'80',castRange:44,rangeMode:'area'};
 const amount=target.survivesUntil?0:moveDamage(move,actor,target,target.incomingTraitMultiplier??1);
 return {actor,target,id:actor.id,move,clock,allied:false,skill:true,basicAttack:false,areaAttack:true,
   base:Math.min(amount,target.hp),moveDamage:amount,amount,bonus:0,item:0};
}
function imprintLevel(unit,id){
  return Object.values(unit.imprints??{}).find(it=>it.id===id)?.level??0;
}
export const familyImprint=imprintValue;
function sharpMark(target,actor,clock){
  let best=null;
  for(const mark of target.sharpMarks??[]){
    if(mark.owner!==actor&&Boolean(mark.owner.enemy)===Boolean(actor.enemy)&&mark.until>clock&&mark.bonus>(best?.bonus??0))best=mark;
  }
  return best;
}
const lowLife=unit=>unit.hp*3<=unit.max;
const surges={'草':1,'火':4,'水':7};
function hasSurge(unit,type,clock){
  return lowLife(unit)||(type==='草'&&unit.overgrowUntil>clock);
}
export function recordImprintLife(unit,clock){
  if(lowLife(unit)&&unit.hp>0){
    if(familyImprint(unit,1))unit.overgrowLow=true;
    if(!unit.blazeUsed&&familyImprint(unit,4)){unit.blazeUsed=true;unit.blazeUntil=clock+30;}
    if(!unit.torrentUsed&&familyImprint(unit,7)){unit.torrentUsed=true;unit.torrentUntil=clock+30;}
  }else if(unit.overgrowLow){
    unit.overgrowLow=false;unit.overgrowUntil=clock+40;
  }
}
function nearestFriend(unit,team,justHit){
  return team.filter(u=>u!==unit&&(u.hp>0||u===justHit)&&!u.statue)
    .sort((a,b)=>distance(unit,a)-distance(unit,b))[0];
}
export function imprintStrike(imprintId,actor,target,type,category,power,clock,name,status,chance,chain){
  const move={name,type,category,power:String(power)};
  const immune=immuneToType(type,target);
  const mark=sharpMark(target,actor,clock);
  const amount=immune||target.survivesUntil||target.statue?0:moveDamage(move,actor,target,
    (1+(mark?.bonus??0)/100)*(target.incomingTraitMultiplier??1));
  return {actor,target,id:actor.form??actor.id,move,clock,allied:!actor.enemy,
    base:0,item:Math.min(target.hp,amount),bonus:amount,amount,moveDamage:0,imprint:true,imprintId,status,chance,chain,markedBy:mark?.owner};
}
export function igniteImprintHit(actor,target,power,clock){
  return imprintStrike(77,actor,target,'火','伤害',power,clock,'踏焰','burn',30);
}
export function takeFireTrail(hit){
  const {actor,clock,move}=hit,power=familyImprint(actor,77);
  if(!power||hit.skill||move.category==='变化'||!(actor.fireTrailUntil>clock))return null;

  const position=combatPosition(actor),facing=actor.view?.facing??1;
  return {actor,position,facing,power,seen:new Set(),until:clock+20};
}
const contacts=new Set(['body','dash','reach']);
const contactSkills=new Set([
  '劈开','燕返','逆鳞','二连踢','飞翔','攀瀑','毒击','汲取','愤怒门牙','大闹一番','闪焰冲锋',
  '深渊翻滚','地球上投','爆裂拳','紧束','啄钻','贝壳夹击','蟹钳锤','飞膝踢','冰冻拳','迷昏拳',
  '雷电拳','火焰拳','舍身冲撞'
]);
export function nestContact(hit){
  return !hit.imprint&&!hit.bloomHit&&!hit.selfHit&&!hit.missed&&!hit.dustBlocked&&
    hit.move.category!=='变化'&&(hit.skill?contactSkills.has(hit.move.name):contacts.has(hit.move.rangeMode));
}
// Capture the protected ally on contact, before knockback, escape or defeat.
export function captureNestDefenders(hit,team){
  hit.nestDefenders=nestContact(hit)?team.filter(owner=>owner.hp>0&&!owner.statue&&
    familyImprint(owner,29)&&(owner===hit.target||nearestFriend(owner,team,hit.target)===hit.target)):[];
}
export function imprintReactions(hit,team,previousHp){
  const {actor,target,clock,move}=hit;
  if(hit.selfHit||hit.dustBlocked||hit.missed||move.category==='变化')return [];
  const out=[];
  const chain=hit.chain??new Set();
  if(!hit.imprint&&actor.hp>0&&target.hp>0){
    const shock=familyImprint(actor,25);
    if(shock&&!hit.skill&&!hit.bloomHit){
      actor.staticHits=(actor.staticHits??0)+1;
      if(actor.staticHits>=(imprintLevel(actor,'kanto:25')>=5?3:4)){
        actor.staticHits=0;
        out.push(imprintStrike(25,actor,target,'电','伤害',40,clock,'静电','paralysis',shock,chain));
      }
    }
    if(hit.sharpEyes&&!hit.skill&&!hit.bloomHit){
      actor.sharpHits=actor.sharpTarget===target?(actor.sharpHits??0)+1:1;
      actor.sharpTarget=target;
      if(actor.sharpHits>=3){
        actor.sharpHits=0;
        target.sharpMarks=(target.sharpMarks??[]).filter(mark=>mark.owner!==actor&&mark.until>clock);
        target.sharpMarks.push({owner:actor,until:clock+30,bonus:hit.sharpEyes});
        actor.onImprintFx?.(16,actor,target,actor,'mark');
      }
    }
  }
  if(previousHp>0&&actor.hp>0&&nestContact(hit)){
    if(!hit.nestDefenders)captureNestDefenders(hit,team);
    for(const owner of hit.nestDefenders){
      const power=familyImprint(owner,29);
      if(!power||owner.hp<=0||owner.statue||chain.has(owner)||clock<(owner.nestReady??0))continue;
      owner.nestReady=clock+30;chain.add(owner);
      out.push(imprintStrike(29,owner,actor,'毒','伤害',power,clock,'护巢毒刺','poison',30,chain));
    }
  }
  return out;
}
export function mimicImprintStrike({actor,target,clock,mimic}){
  if(!mimic||actor.hp<=0||target.hp<=0)return null;
  const move=actor.mimicMove;
  return imprintStrike(132,actor,target,move.type,move.category,Number(move.power)*familyImprint(actor,132)/100,
    clock,'变身者',null,0);
}
export function overgrowRecovery(hit,team,heal){
  const {actor,clock}=hit;
  if(!hit.overgrow||hit.amount<=0||clock<(actor.overgrowHealReady??0))return null;
  const ally=team.filter(unit=>unit!==actor&&unit.hp>0&&!unit.statue)
    .sort((a,b)=>a.hp/a.max-b.hp/b.max||distance(a,actor)-distance(b,actor))[0];
  if(!ally||ally.hp>=ally.max||!heal(ally,actor.max*.03,clock))return null;
  actor.overgrowHealReady=clock+20;
  return ally;
}
export function applyImprintStatus(hit){
  if(hit.status&&hit.amount>0&&hit.target.hp>0&&Math.random()*100<hit.chance)
    return inflict(hit.actor,hit.target,hit.status,hit.clock,false,true,false,hit.imprintId);
  return false;
}
export function igniteImprintTarget(actor,target,clock){
  return target.hp>0&&inflict(actor,target,'burn',clock,false,true,false,4);
}

export function consumeElementalImprints(hit,parts){
  const {actor,move,clock}=hit;
  if(move.category==='变化')return {};
  const out={};
  if(move.type==='火'&&actor.blazeUntil>clock){
    out.blaze={actor,position:hit.groundAim??combatPosition(hit.target),seen:new Set(),until:clock+30};
  }
  if(move.type==='水'&&actor.torrentUntil>clock){
    out.torrent=parts.filter(part=>part.target.hp>0).slice(0,3).map(part=>part.target);
  }
  return out;
}

export function openImprintWave(team){
  function grantScale(unit,phase,clock){
    let owner=null,value=0;
    for(const holder of team){
      if(holder.hp<=0||holder.statue)continue;
      const bonus=familyImprint(holder,147);
      if(bonus>value){owner=holder;value=bonus;}
    }
    unit.dragonScale=value;unit.dragonScaleUntil=clock+30;
    unit.dragonScaleOwner=owner;
    if(owner)owner.onImprintFx?.(147,owner,unit,owner,phase);
  }
  for(const unit of team){
    grantScale(unit,'grant',0);
    unit.onHeal=clock=>recordImprintLife(unit,clock);
    unit.onHealToFull=clock=>{
      if(clock<(unit.dragonScaleReady??0))return;
      grantScale(unit,'restore',clock);
      if(unit.dragonScale)unit.dragonScaleReady=clock+50;
    };
  }
}

export function psychicImprintGuard(hit,team){
  const {target,clock}=hit,power=familyImprint(target,63);
  if(!hit.skill||hit.recoveryAlly||target===hit.actor||target.foretold||!power)return null;
  target.foretold=true;
  const ally=nearestFriend(target,team);
  for(const unit of [target,ally].filter(Boolean)){
    unit.foresightShield=Math.max(clock<(unit.foresightUntil??0)?unit.foresightShield:0,Math.round(unit.max*power/100));
    unit.foresightUntil=clock+30;
    unit.healthHint=1200;
  }
  return {target,ally};
}
export function retainGroundAim(hit){
  const area=hit.castArea;
  if(!area||!['circle','cone','line'].includes(area.kind))return;
  const part=hit.areaHits?.find(part=>part.target===hit.target);
  if(!part)return;
  hit.groundLocked=true;
  const aim={position:hit.groundAim};
  if(!areaTargets(hit.actor,aim,[hit.target],area).length)part.missed=true;
}
export function onBattleDebuff(unit,clock,source,stage=false){
  if(stage&&source&&Boolean(source.enemy)!==Boolean(unit.enemy)&&familyImprint(unit,56)&&clock>=(unit.defiantReady??0)){
    unit.attackStage=Math.min(6,(unit.attackStage??0)+2);
    unit.defiantReady=clock+familyImprint(unit,56)*10;
    unit.defiantUntil=clock+30;
    emit(56,unit,unit,'boost',source);
  }
  if(!unit.spiteBonus||unit.hp<=0||clock<(unit.spiteReady??0))return;
  unit.spiteCharge=unit.spiteBonus;
  unit.spiteReady=clock+unit.spiteInterval;
}
export function lowerAttack(unit,clock,source){
  if(familyImprint(unit,98)){emit(98,unit,unit,'shield');return}
  const cutter=imprintLevel(unit,52),clear=imprintLevel(unit,29);
  if(cutter)unit.cutterBonus=(5+5*cutter)/100;
  if(clear&&clock>=(unit.clearReady??0)){
    unit.clearShield=Math.round(unit.max*(2+clear)/100);
    unit.clearUntil=clock+30;
    unit.clearReady=clock+80;
  }
  if(!cutter&&!clear&&(unit.attackStage||0)>-6){
    if(unit.onEquipmentDebuff?.(clock,'attack'))return;
    unit.attackStage=(unit.attackStage||0)-1;
    onBattleDebuff(unit,clock,source,true);
  }
}
export function triggerRetreat(unit,previousHp,clock){
  const level=imprintLevel(unit,50);
  const run=familyImprint(unit,19);
  if(!(run||level)||unit.retreatUntil!==undefined||unit.hp<=0||
     previousHp<=unit.max*.3||unit.hp>unit.max*.3)return false;
  unit.retreatUntil=clock+20;
  unit.retreatReduction=run?run/100:[.15,.2,.25,.3,.35][level-1];
  if(run)emit(19,unit,unit,'control');
  return true;
}
export function inflict(actor,target,condition,clock,skill,reflect=true,crossfire=false,imprintId=0){
  const types=speciesTypes[target.form??target.id]??[];
  if(condition==='burn'&&types.includes('火'))return false;
  if(condition==='poison'&&(types.includes('毒')||types.includes('钢')))return false;
  if(condition==='paralysis'&&types.includes('电'))return false;
  const lick=!skill&&!imprintId&&condition==='paralysis'&&branchMove(actor,'basic')?.name==='舌舔';
  const until=clock+(lick?25:40);
  const first=!target.condition;
  if(target.condition){
    if(target.condition!==condition||target.ailment?.source!==actor)return false;
    Object.assign(target.ailment,{until,crossfire,skill,imprintId,imprint:Boolean(imprintId)});onBattleDebuff(target,clock);
    if(condition==='poison')target.onEquipmentDebuff?.(clock,'poison');
    return true;
  }
  const flexible=imprintLevel(target,7);
  if(flexible && condition==='paralysis'){
    if(clock>=(target.flexibleReady??0)){
      target.flexibleShield=Math.round(target.max*(2+flexible)/100);
      target.flexibleUntil=clock+30;target.flexibleReady=clock+80;
    }
    return false;
  }
  target.condition=condition;
  onBattleDebuff(target,clock);
  target.ailmentOrder=nextStatusOrder(target);
  target.ailment={source:actor,skill,crossfire,imprintId,imprint:Boolean(imprintId),until,nextTick:condition==='paralysis'?Infinity:clock+10};
  if(condition==='poison'&&target.onEquipmentDebuff?.(clock,'poison'))return true;
  const sync=imprintLevel(target,28);
  if(reflect && sync && Math.random()*100<[40,55,70,85,100][sync-1]){
    inflict(target,actor,condition,clock,skill,false,crossfire,imprintId);
  }
  if(first)target.onFamilyStatus?.(actor,target,condition,clock);
  target.onBerryStatus?.(condition,clock);
  return true;
}
function nextStatusOrder(unit){
  unit.statusOrder=(unit.statusOrder??0)+1;
  return unit.statusOrder;
}
export function confuse(unit,clock,source=unit){
  if(!(unit.confusedUntil>clock))unit.confusionOrder=nextStatusOrder(unit);
  unit.confusedUntil=clock+30;
  onBattleDebuff(unit,clock);
  unit.onFamilyStatus?.(source,unit,'confusion',clock);
}
export function clearNamedStatus(unit,clock,status){
  if(status==='sleep'&&unit.sleepUntil>clock)clearSleep(unit,clock);
  else if(status==='confusion'&&unit.confusedUntil>clock)delete unit.confusedUntil;
  else if(status==='flinch'&&unit.flinchUntil>clock){
    if(unit.next===unit.flinchUntil)unit.next=Math.max(clock,unit.beforeFlinch);
    delete unit.flinchUntil;
    unit.controlReady=clock+8;
  }else if(unit.condition===status){
    delete unit.condition;
    delete unit.ailment;
  }else return false;
  return true;
}
export function shedStatus(unit,clock,guaranteed=false){
  const active=[];
  if(unit.ailment?.until>clock)active.push([unit.ailmentOrder,unit.condition]);
  if(unit.confusedUntil>clock)active.push([unit.confusionOrder,'confusion']);
  if(unit.sleepUntil>clock)active.push([unit.sleepOrder,'sleep']);
  if(unit.flinchUntil>clock)active.push([unit.flinchOrder,'flinch']);
  if(!active.length||!guaranteed&&Math.random()*100>=[25,35,45,55,65][imprintLevel(unit,61)-1])return;
  const [,oldest]=active.sort((a,b)=>a[0]-b[0])[0];
  clearNamedStatus(unit,clock,oldest);
  return oldest;
}
export function flinch(target,clock,duration=4){
  const focus=imprintLevel(target,39);
  if(focus){
    target.focusBonus=[.1,.15,.2,.25,.3][focus-1];
    return;
  }
  if(clock<(target.controlReady??0)||target.sleepUntil>clock||target.flinchUntil>clock)return;
  const until=clock+duration;
  target.flinchStarted=clock;
  target.flinchOrder=nextStatusOrder(target);
  target.beforeFlinch=target.next;
  target.flinchUntil=until;
  onBattleDebuff(target,clock);
  target.controlReady=until+8;
  target.next=Math.max(target.next,until);
  return true;
}
const secondaryEffects={
  热风:[.1,'burn'],三重攻击:[.2,'tri'],打雷:[.3,'paralysis'],冰冻光束:[.1,'freeze'],暴风雪:[.1,'freeze'],
  冰冻拳:[.1,'freeze'],火焰拳:[.1,'burn'],雷电拳:[.1,'paralysis'],
  舌舔:[.3,'paralysis'],咬住:[.3,'flinch'],攀瀑:[.2,'flinch'],头锤:[.3,'flinch'],
  惊吓:[.3,'flinch'],精神强念:[.1,'defense'],念力:[.1,'confusion'],幻象光线:[.1,'confusion'],
  火花:[.1,'burn'],火焰轮:[.1,'burn'],喷射火焰:[.1,'burn'],毒针:[.3,'poison'],毒击:[.3,'poison'],闪焰冲锋:[.1,'burn'],岩崩:[.3,'flinch'],大地之力:[.1,'defense'],泡沫光线:[.1,'speed'],
  电击:[.1,'paralysis'],十万伏特:[.1,'paralysis'],龙息:[.3,'paralysis'],
  火焰牙:[.1,'burn'],双针:[.36,'poison'],污泥攻击:[.3,'poison'],水之波动:[.2,'confusion'],
  骨棒:[.1,'flinch'],暗影球:[.2,'defense'],重踏:[1,'speed']
};
function applyCondition(actor,target,move,clock,skill,crossfire,hardControl){
  const luck=familyImprint(actor,113);
  const [chance,effect]=secondaryEffects[move.name]??[];
  const id=target.form??target.id;
  const powder=familyImprint(target,10);
  if(chance&&!familyImprint(actor,32)&&Math.random()<chance*(luck||1)&&
     (effect!=='paralysis'||move.name==='龙息'||![74,95].includes(id))){
    if(powder&&Math.random()*100<powder)emit(10,target,target,'shield',actor);
    else{
      const result=effect==='tri'?['burn','freeze','paralysis'][Math.floor(Math.random()*3)]:effect;
      const controlAllowed=()=>!hardControl||hardControl.has(target)||hardControl.size<3;
      if(result==='freeze'){
        if(controlAllowed()&&!(speciesTypes[id]??[]).includes('冰')&&!target.boss&&flinch(target,clock,15)){
          target.visualFreezeEnd=target.flinchUntil;hardControl?.add(target);
        }
      }else if(result==='flinch'){if(controlAllowed()&&flinch(target,clock))hardControl?.add(target)}
      else if(effect==='defense'){target.defenseStage=Math.max(-6,(target.defenseStage??0)-1);onBattleDebuff(target,clock,actor,true)}
      else if(effect==='speed'){raiseSpeed(target,-1,clock);onBattleDebuff(target,clock,actor,true)}
      else if(effect==='confusion')confuse(target,clock,actor);
      else inflict(actor,target,result,clock,skill,true,crossfire);
      if(luck)emit(113,actor,target,'boost');
    }
  }else if(!chance&&!skill&&luck&&Math.random()<.1*luck&&flinch(target,clock,5)){
    emit(113,actor,target,'control');
  }
  const charge=imprintLevel(target,9);
  if(charge && ['body','dash','reach'].includes(move.rangeMode) && clock>=(target.staticReady??0)){
    target.staticReady=clock+30;
    if(Math.random()*100<5+5*charge)inflict(target,actor,'paralysis',clock,false);
  }
}
export function periodicDamage(unit,ratio){
  return Math.max(1,Math.round(unit.max*ratio*(unit.boss ? .25 : 1)));
}
export function cutWithRustyBlade(hit,ratio){
 const {actor,target,clock}=hit;
 if(!ratio||!hit.allied||hit.skill||hit.bloomHit||!hit.base||!target.enemy||target.rustyCut||actor.hp<=0||actor.statue)return false;
 if(battleMoves(hit.id)[0].castRange>=100)return false;
 const damage=Math.max(1,Math.round(effectiveAttack(actor)*ratio/20));
 target.rustyCut=true;
 target.rustyBleed={owner:actor,ticks:[1,2,3].map(second=>({at:clock+second*10,damage}))};
 return true;
}
// Each captured schedule has exactly one holder. Moving it preserves absolute deadlines.
export function transferMushroom(dead,duel,clock){
 if(!duel.mushroomRatio||!dead.enemy||dead.hp>0)return false;
 const schedules=dead.mushroomDots??[];
 delete dead.mushroomDots;
 if(dead.rustyBleed){schedules.push({kind:"bleed",ticks:dead.rustyBleed.ticks});delete dead.rustyBleed}
 if(dead.ailment&&['poison','burn'].includes(dead.condition)){
   const {nextTick,until}=dead.ailment,ticks=[];
   const damage=periodicDamage(dead,dead.condition==='burn'?.01:.02);
   for(let at=nextTick;at<=until+1e-7;at+=10)ticks.push({at,damage});
   schedules.push({kind:dead.condition,ticks});
 }
 if(!schedules.length)return false;
 const pos=combatPosition(dead);
 let target,best=Infinity;
 for(const foe of duel.foes){
   if(foe===dead||foe.hp<=0)continue;
   const p=combatPosition(foe);
   const gap=Math.hypot(p.x-pos.x,p.y-pos.y)/2.5;
   if(gap<=duel.mushroomRadius&&gap<best){target=foe;best=gap}
 }
 if(!target)return false;
 let transferred=false;
 for(const schedule of schedules){
   let raw=0,total=0;
   const ticks=[];
   for(const tick of schedule.ticks){
     if(tick.at<clock-1e-7)continue;
     raw+=tick.damage;
     const rounded=Math.round(raw*duel.mushroomRatio);
     if(rounded>total)ticks.push({at:tick.at,damage:rounded-total});
     total=rounded;
   }
   if(ticks.length){
     (target.mushroomDots??=[]).push({kind:schedule.kind,ticks});
     transferred=true;
   }
 }
 return transferred;
}
export function transferSeed(target,others,clock){
 const seed=target.seed;
 if(!seed||target.hp>0||seed.transferred)return;
 const next=others.filter(u=>u.hp>0&&!u.seed&&![1,2,3].includes(u.form??u.id)&&distance(target,u)<=60)
   .sort((a,b)=>distance(target,a)-distance(target,b))[0];
 delete target.seed;
 if(next){next.seed={...seed,transferred:true};onBattleDebuff(next,clock)}
}
export function queueCrossfire(flare,hit){
 if(!flare||flare.pending||hit.clock<flare.ready||hit.crossfire||hit.bloomHit||!hit.allied)return;
 const killer=flare.members.find(m=>m.unit===hit.actor);
 if(!killer)return;
 if(flare.members.some(m=>m.ranged!==killer.ranged&&m.unit.hp>0))
   flare.pending={ranged:!killer.ranged,clock:hit.clock};
}
function crossfirePartner(flare){
 if(!flare?.pending)return;
 let best;
 for(const m of flare.members){
   if(m.ranged===flare.pending.ranged&&m.unit.hp>0&&(!best||m.attack>best.attack))best=m;
 }
 if(!best)delete flare.pending;
 return best?.unit;
}
// The first ally to acquire an enemy supplies the ordinary target for the wave
// until that enemy becomes invalid. Each ally observes the current lock in order.
export function detectBattleTargets(duel,allies,enemies,width){
 const line=width*.8;
 if(enemies.some(enemy=>skillTargetable(enemy)&&(enemy.boss||combatPosition(enemy).x<=line)))duel.detectUnlocked=true;
 const available=enemies.filter(skillTargetable);
 if(!available.includes(duel.aggroTarget))delete duel.aggroTarget;
 for(const ally of allies){
   if(ally.equipmentDecoy)continue;
   ally.basicGraceUntil=duel.detectUnlocked?0:(ally.spawnClock??0)+2.5;
   if(!duel.aggroTarget&&!ally.statue&&!ally.meltUntil&&!ally.escapeMotion&&
      !(ally.stunUntil>duel.clock||ally.sleepUntil>duel.clock||ally.flinchUntil>duel.clock)){
     const reach=currentBasic(ally).castRange+(ally.equipmentMount?.range??0);
     const candidates=duel.detectUnlocked?available:available.filter(enemy=>
       distance(ally,enemy)<=Math.max(140,branchReach(ally,enemy,reach,duel.clock),battleMoves(enemy.id)[0].castRange));
     duel.aggroTarget=nearestEnemyBasicTarget(ally,candidates);
   }
   ally.detectedTarget=duel.aggroTarget&&campaignTargetAllowed(ally,duel.aggroTarget)?duel.aggroTarget:
     ally.riftBank?nearestEnemyBasicTarget(ally,available):null;
 }
}
function basicTarget(actor,enemies,banner,clock,friends=[]){
  if(actor.enemy&&enemies.some(u=>u.equipmentMount?.kind!=='tower'))enemies=enemies.filter(u=>u.equipmentMount?.kind!=='tower');
  if(actor.riftBank){enemies=enemies.filter(u=>campaignTargetAllowed(actor,u));if(!enemies.length)return null;}
  if(actor.id==='Blood Assassin'&&!enemies.some(u=>u.equipmentDecoy))return [...enemies].sort((a,b)=>a.hp-b.hp||a.hp/a.max-b.hp/b.max||distance(actor,a)-distance(actor,b))[0];
  let target=actor.detectedTarget;
  if(target===undefined)target=nearestEnemyBasicTarget(actor,enemies);
  else if(!enemies.includes(target))target=null;
  if(enemies.includes(actor.counter?.target))target=actor.counter.target;
  const reach=currentBasic(actor).castRange;
  if(banner?.until>clock){
    const front=enemies.reduce((a,b)=>combatPosition(b).x<combatPosition(a).x?b:a);
    if(distance(actor,front)<=reach)target=front;
  }
  if(actor.huntBonus){
    let prey,nearest=Infinity;
    for(const foe of enemies){
      const gap=distance(actor,foe);
      if(gap>reach)continue;
      if(!prey||foe.max>prey.max||(foe.max===prey.max&&gap<nearest)){
        prey=foe;nearest=gap;
      }
    }
    actor.huntTarget=prey;
    if(prey)target=prey;
  }
  return branchMove(actor,'basic')?branchSelectTarget(actor,'basic',enemies,friends,target,clock,combatPosition,reach):target;
}
export function insideMagicCircle(unit,spot){
 if(!spot||unit.reelFamily!=='psychic'||unit.hp<=0||unit.statue||unit.enemy)return false;
 const foot=combatPosition(unit);
 return ((foot.x-spot.x)/70)**2+((foot.y-spot.y)/28)**2<=1;
}
// A deterministic timeline keeps combat results independent of playback speed.
export function nextStrike(team,opponents,boost,wave=1,definitions={},banner,flare,previousClock=0,spring,circle,shift=()=>{},deadline=Infinity){
  const living=team.filter(unit=>unit.hp>0);
  const waveEnemies=Array.isArray(opponents)?opponents:[opponents];
  const foes=waveEnemies.filter(unit=>unit.hp>0&&hasEnteredCombat(unit));
  if(deadline===Infinity&&(!living.length||!foes.length))return null;
  branchPrepareWave(team,waveEnemies,wave,previousClock,combatPosition);
 const combatants=[...living,...foes];
  for(const unit of combatants){
    unit.imprintClock=previousClock;
    unit.next=Math.max(unit.next,unit.flinchUntil??0,unit.branchRestUntil>previousClock&&unit.branchRestUntil===unit.sleepUntil?0:unit.sleepUntil??0,unit.stunUntil??0,unit.skillSequenceUntil??0);
  }
  let actor=foes.length&&living.length?combatants.filter(u=>!u.campaignBlackout&&!u.campaignCasting&&!u.noBasicAttack&&!u.equipmentDecoy&&!u.equipmentTransit&&!u.statue&&!u.archCasting&&!u.howling&&!u.performingAction&&!u.escapeMotion).reduce((a,b)=>!a||b.next<a.next?b:a,null):null;
  let clock=actor?Math.max(previousClock,actor.next):Infinity,crossfire=false;
  const partner=crossfirePartner(flare);
  if(partner&&!partner.campaignBlackout&&living.includes(partner)&&!partner.equipmentTransit&&!partner.performingAction&&!partner.statue&&!partner.escapeMotion&&!(partner.skillSequenceUntil>previousClock)){
    const ready=rapidReloadUntil(partner,Math.max(previousClock,flare.pending.clock,partner.flinchUntil||0,partner.stunUntil||0));
    const reach=currentBasic(partner).castRange;
    const canReach=foes.some(foe=>distance(partner,foe)<=reach);
    if(ready<=clock&&(canReach||partner===actor&&rapidReloadUntil(partner,clock)===clock)){
      clock=canReach?ready:clock;actor=partner;crossfire=true;
    }
  }
  // Deliver due events in simulation time before the next actor takes a turn.
  let event;
  function due(time,kind,unit){
    if(time<=clock&&(!event||Math.max(time,previousClock)<event.clock))event={clock:Math.max(time,previousClock),kind,unit};
  }
  if(spring)due(spring.next,'spring');
  const summoners=waveEnemies.filter(unit=>unit.id==='Grimwolf Orc'&&unit.hp>0);
  const summonResume=unit=>Math.max(previousClock,unit.sleepUntil??0,unit.flinchUntil??0,unit.stunUntil??0);
  for(const unit of summoners){
    if(!unit.summoning)due(summonResume(unit)+(unit.summonRemaining??50),'summon',unit);
  }
  for(const unit of combatants){
    if(unit.sleepUntil)due(unit.sleepUntil,'sleepEnd',unit);
    if(unit.survivesUntil!==undefined)due(unit.survivesUntil,'expired',unit);
    if(unit.chaliceShield>0)due(unit.chaliceUntil,'chaliceExpiry',unit);
    if(unit.rustyBleed)due(unit.rustyBleed.ticks[0].at,'rustyBleed',unit);
    if(unit.seed)due(unit.seed.next,'seed',unit);
    for(const dot of unit.mushroomDots??[])due(dot.ticks[0].at,'mushroom',unit);
    if(unit.ailment){
      due(unit.ailment.nextTick,'ailment',unit);
      due(unit.ailment.until,'recover',unit);
    }
    familyDelayEvents(unit,due);
    if(imprintLevel(unit,61))due(unit.nextShed??40,'shed',unit);
  }
  const dueAt=Math.min(event?.clock??clock,deadline);
  const pursuit=deadline===Infinity&&dueAt>previousClock?[...basicPursuit(foes,living,previousClock),...basicPursuit(living,foes,previousClock,banner)]:[];
  const now=pursuit.length?Math.min(previousClock+1,dueAt):dueAt,elapsed=Math.max(0,now-previousClock);
  for(const unit of summoners){
    const resume=summonResume(unit);
    unit.summonRemaining=Math.max(0,(unit.summonRemaining??50)-Math.max(0,now-resume));
  }
  for(const [side,enemySide] of [[living,foes],[foes,living]]){
    const psychic=strongest(enemySide,150);
    if(psychic&&elapsed>0){
      for(const unit of side)if(unit.skillReady>previousClock)unit.skillReady+=elapsed*familyImprint(psychic,150)/100;
    }
  }
  if(circle){
    for(const unit of living){
      if(unit.skillReady>previousClock&&insideMagicCircle(unit,circle))
        unit.skillReady=Math.max(now,unit.skillReady-elapsed*circle.cut/(1-circle.cut));
    }
  }
  if(pursuit.length)return {clock:now,pursuit,seconds:elapsed/10};
  if((event?.clock??clock)>deadline||(!event&&!actor))return {advance:true,clock:deadline};
  if(event){
    const {unit,clock:t,kind}=event;
    if(kind.startsWith('family')){resolveFamilyDelay(event,living.includes(unit)?living:foes,living.includes(unit)?foes:living,distance,(target,t)=>shedStatus(target,t,true),flinch,inBasicReach,(unit,source,amount,options)=>shift(unit,source,amount,t,options),(unit,clock,source)=>{
      const before=unit.defenseStage??0;
      if(before>-6){unit.defenseStage=before-1;onBattleDebuff(unit,clock,source,true)}
    });return {clock:t,wait:true}}
    if(kind==='summon'){unit.summonRemaining=50;return {clock:t,summoner:unit}}
    if(kind==='spring'){spring.next+=10;return {clock:t,spring:true}}
    if(kind==='rustyBleed'){
      const {owner,ticks}=unit.rustyBleed,tick=ticks.shift();
      if(!ticks.length)delete unit.rustyBleed;
      return {clock:t,conditionTick:true,bleedOwner:owner,target:unit,allied:true,amount:tick.damage};
    }
    if(kind==='mushroom'){
      const dots=unit.mushroomDots,index=dots.findIndex(dot=>dot.ticks[0].at<=t);
      const dot=dots[index],tick=dot.ticks.shift();
      if(!dot.ticks.length)dots.splice(index,1);
      return {clock:t,conditionTick:true,mushroom:dot.kind,target:unit,allied:true,skill:true,amount:tick.damage};
    }
    if(kind==='expired')return {expired:unit,clock:t};
    if(kind==='chaliceExpiry'){unit.chaliceShield=0;return {wait:true,clock:t}}
    if(kind==='shed'){
      unit.nextShed=t+40;
      return {wait:true,clock:t,cleansed:shedStatus(unit,t),unit};
    }
    if(kind==='sleepEnd'){clearSleep(unit,t);return {clock:t,wait:true}}
    if(kind==='recover'){delete unit.condition;delete unit.ailment;return {wait:true,clock:t}}
    if(kind==='seed'){
      const seed=unit.seed;seed.next+=10;if(--seed.remaining===0)delete unit.seed;
      return {clock:t,seedTick:true,actor:seed.actor,target:unit,allied:seed.allied};
    }
    const effect=unit.ailment;effect.nextTick+=10;
    return {clock:t,conditionTick:true,actor:effect.source,target:unit,allied:foes.includes(unit),skill:effect.skill,crossfire:effect.crossfire,imprint:effect.imprint,imprintId:effect.imprintId,condition:unit.condition,
      amount:unit.survivesUntil?0:periodicDamage(unit,unit.condition==='burn' ? .01 : .02)};
  }
  const allied=living.includes(actor), enemies=(allied?foes:living).filter(u=>skillTargetable(u)&&campaignTargetAllowed(actor,u));
  actor.imprintClock=clock;
  actor.meleeRecovery=false;
  const retryContact=clock+1/6;
  if(!enemies.length||actor.meltUntil){
    actor.next=Math.max(retryContact,actor.meltUntil??0);
    return {wait:true,clock};
  }
  recordImprintLife(actor,clock);
  const haste=actor.hasteUntil>clock?1+traitValue(actor.trait,definitions)/100:1;
  actor.next=clock+attackInterval(actor,haste)*1/familyAttackRate(actor,clock);
  if(crossfire){delete flare.pending;flare.ready=clock+flare.interval}
  if(actor.id===132&&actor.branchMimicReady&&!actor.branchCopy){
    actor.next=clock+10;return {wait:true,clock};
  }
  const id=actor.form??actor.id,route=branchRecord(actor);
  const kit=route?[currentBasic(actor),branchMove(actor,'skill')]:battleMoves(id);
  const friends=allied?living:foes;
  const actionRate=branchActionRate(actor,clock)*branchAttackRate(actor,team,waveEnemies,clock,combatPosition);
  actor.next=clock+(actor.next-clock)/actionRate;
  if(banner&&foes.length>=2&&clock>=banner.next){
    const start=banner.next+Math.floor((clock-banner.next)/60)*60;
    banner.next=start+60;banner.until=start+banner.duration;banner.triggered=true;
  }
  const targetBanner=allied?banner:null;
  if(allied&&actor.unityTeam){
    for(const ally of living){
      if(ally!==actor&&!foes.includes(ally.combatTarget))ally.combatTarget=basicTarget(ally,foes,banner,clock,living);
    }
  }
  let target=basicTarget(actor,enemies,targetBanner,clock,friends);
  if(actor.enemy&&actor.view&&(!target||!enemyContact(actor,target))){
    actor.next=retryContact;
    return {clock,wait:true};
  }
  if(actor.huntUntil>clock&&actor.ancientTarget&&enemies.includes(actor.ancientTarget)&&inBasicReach(actor,actor.ancientTarget))target=actor.ancientTarget;
  let cast;
  if(!(actor.marshSkillLock>clock)&&!(actor.skillLock>clock)&&!crossfire&&!actor.branchBonusBasic&&kit[1]){
    const extra=actor.retaliationPending>0&&clock>=(actor.interruptedUntil??0);
    const original=actor.skillReady;
    if(extra)actor.skillReady=clock;
    cast=route?planBranchSkill(actor,kit[1],enemies,friends,target,clock,combatPosition):planSkill(actor,enemies,allied?living:foes,id,clock,target,allied?waveEnemies:team);
    if(extra){
      actor.skillReady=original;
      if(cast){cast.retaliation=true;actor.retaliationPending--}
      else{actor.next=retryContact;return {clock,wait:true}}
    }
  }
  const spinReady=actor.nextSpin??(actor.spawnClock??0)+50;
  const spin=actor.enemy&&id==='Orc Berserker'&&clock>=spinReady&&distance(actor,target)<=60;
  const skill=Boolean(cast||spin);
  if(!target&&crossfire)target=nearestEnemyBasicTarget(actor,enemies);
  if(allied&&!skill&&actor.view&&(clock<actor.basicGraceUntil||!target||!inBasicReach(actor,target))){
    actor.next=retryContact;
    return {clock,wait:true};
  }
  if(cast)target=cast.target;
  if(!target)target=nearestEnemyBasicTarget(actor,enemies)??enemies[0];
  let move=spin?{...kit[0],name:'旋转挥斧',rangeMode:'body',castRange:60,power:'32'}:(cast?.replayed?cast.branchMove:kit[skill?1:0]);
  if(!skill&&!actor.mimicMove&&familyImprint(actor,132)){
    const remembered=battleMoves(target.form??target.id)[0];
    if(remembered.category!=='变化'&&Number(remembered.power)>0){
      actor.mimicMove=remembered;
      actor.onImprintFx?.(132,actor,target,actor,'memory');
    }
  }
  if(!skill&&actor.rapidBonus){
    const until=rapidReloadUntil(actor,clock);
    if(until>clock){
      actor.next=actor.skillReady>clock?Math.min(until,actor.skillReady):until;
      return {wait:true,clock};
    }
  }
  if(!skill&&move.geometry?.team!=='友方'&&actor.confusedUntil>clock&&Math.random()<.25){
    const selfMove={name:'混乱自伤',type:'一般',category:'伤害',power:'40'};
    const amount=actor.survivesUntil?0:moveDamage(selfMove,actor,actor,1);
    return {actor,target:actor,id,move:selfMove,skill:false,selfHit:true,allied:false,
      crossfire,base:Math.min(actor.hp,amount),item:0,moveDamage:amount,bonus:0,amount,clock};
  }
  if(!skill&&actor.rapidBonus){
    actor.rapidStart??=clock;
    actor.next=clock+attackInterval(actor,haste+actor.rapidBonus)/familyAttackRate(actor,clock);
  }
  let switched=false;
  if(allied&&!skill&&actor.scatterBonus){
    const eligible=enemies.filter(u=>inBasicReach(actor,u));
    if(eligible.length){
      actor.visited??=new Set();
      let choices=eligible.filter(u=>u!==actor.lastTarget&&!actor.visited.has(u));
      if(!choices.length){
        actor.visited.clear();choices=eligible.filter(u=>u!==actor.lastTarget);
      }
      target=choices.includes(target)?target:choices[0]??eligible[0];
      switched=eligible.length>1&&actor.lastTarget&&actor.lastTarget!==target;
      actor.lastTarget=target;actor.visited.add(target);
    }
  }
  const cutterBonus=!skill&&move.category!=='变化'?actor.cutterBonus||0:0;
  if(cutterBonus)delete actor.cutterBonus;
  const focusBonus=skill?0:actor.focusBonus||0;
  if(focusBonus)delete actor.focusBonus;
  if(!skill&&actor.skillBasicAim?.until<=clock)delete actor.skillBasicAim;
  if(!skill&&actor.skillBasicAim){
    const preference=actor.skillBasicAim;
    const eligible=enemies.filter(u=>inBasicReach(actor,u)&&
      (preference.kind==='hurt'?u.hp<u.max:preference.kind==='status'?u.condition:
       preference.kind==='trap'?distance({position:preference.point},u)<=preference.radius:true));
    if(preference.kind==='hurt'||preference.kind==='weak')eligible.sort((a,b)=>a.hp/a.max-b.hp/b.max);
    target=eligible[0]??target;
    if(preference.kind!=='trap'||preference.until<=clock)delete actor.skillBasicAim;
    actor.focusedBasic=preference.kind==='weak';
  }
  const transform=!route&&id===132&&target.id!==132;
  const sharpEyes=familyImprint(actor,16);
  if(!skill&&actor.rootedUntil>clock&&!inBasicReach(actor,target)){
    target=enemies.find(unit=>inBasicReach(actor,unit));
    if(!target){actor.next=Math.min(actor.next,actor.rootedUntil);return {clock,wait:true}}
  }

  if(!skill)actor.next=clock+(actor.next-clock)/pursuitFactor(actor,target,clock);

  const shortSpear=!skill&&id==='Lizard Hunter'&&distance(actor,target)<=60;
  if(shortSpear)move={...move,power:'32',rangeMode:'direct',castRange:60,name:'近身枪刺'};
  const alternate=!skill&&(id==='Orc War Chief'||id==='Howl Orc'||id==='Crescent Raider');
  const enemyClip=alternate&&actor.lastEnemyClip==='attack'?'attack2':'attack';
  const brace=id==='Orc War Chief'&&enemyClip==='attack2';
  if(alternate){
    actor.lastEnemyClip=enemyClip;
    if(id==='Orc War Chief'&&!brace)actor.next=clock+2.5;
  }
  function strike(target,bloomHit=false,impactClock=clock,damageScale=1,options={}){
    const attackMove=options.move??move,skillHit=skill&&!options.basic;
    const fixedDamage=options.fixed!==undefined||['固定 40','使用者等级','当前生命的 ½'].includes(attackMove.power);
    const attack=allied?attackTraitMultiplier(actor,target,{wave,clock:impactClock,skill:skillHit,living,team,definitions,enemies}):1;
    const surge=familyImprint(actor,surges[attackMove.type]);
    const lowHp=hasSurge(actor,attackMove.type,impactClock)?1+surge/100:1;
    const marked=sharpMark(target,actor,impactClock);
    const markedBy=marked?.owner,mark=marked?.bonus??0;
    const strikeMove=options.power===undefined?attackMove:{...attackMove,power:String(options.power)};
    const multi=String(strikeMove.power).match(/^(\d+) × (\d+)(?:[–-](\d+))?击?$/);
    const segments=multi?(multi[3]?familyImprint(actor,90)?Number(multi[3]):Number(multi[2])+Math.floor(Math.random()*(Number(multi[3])-Number(multi[2])+1)):Number(multi[2])):undefined;
    const family=directFamilyBonuses(actor,target,attackMove,impactClock,skillHit,Boolean(skills[id]),Boolean(secondaryEffects[attackMove.name]));
    const rawPower=options.fixed??(target.survivesUntil||(family.ignoreAccuracy||familyImprint(actor,127))&&immuneToType(attackMove.type,target)?0:moveDamage(strikeMove,actor,target,(options.scale===undefined?damageScale:1)*family.boost*(brace?1.6:1)*(1+mark/100)*(1+focusBonus)*(1+cutterBonus)*lowHp*attack*(switched?1+actor.scatterBonus:1)*(target.incomingTraitMultiplier??1),segments));
    const power=Math.round((options.scale===undefined?rawPower:Math.floor(rawPower*options.scale))*(fixedDamage?1:branchActionMultiplier(actor,target,impactClock,!skillHit,attackMove)));
    const critStage=(actor.critStage??0)+(options.crit??0)+(attackMove.name==='直冲钻'?1:0);
    const critical=!fixedDamage&&Number.isFinite(Number(strikeMove.power))&&Number(strikeMove.power)>0&&strikeMove.power!=='固定 40'&&
      !target.criticalImmune&&(options.burnCrit&&target.condition==='burn'||
      (critStage>0&&Math.random()<[.04,.125,.5,1][Math.min(3,critStage)]));
    const finalPower=critical?Math.floor(power*1.5):power;
    const imprintBaseDamage=familyImprint(actor,115)&&!skillHit?moveDamage(strikeMove,actor,target,1,segments):finalPower;
    if(bloomHit){
      const amount=Math.round(finalPower*actor.bloomRatio);
      return {actor,target,id,move:attackMove,skill:skillHit,bloomHit,base:0,item:Math.min(amount,target.hp),moveDamage:0,bonus:amount,amount,allied,clock:impactClock,markedBy};
    }
    const bonus=!fixedDamage&&boost&&allied&&power>0?2:0;
    const base=Math.min(target.hp,finalPower),item=Math.min(target.hp-base,bonus);
    return {actor,target,id,move:attackMove,skill:skillHit,transform,crossfire,base,item,moveDamage:finalPower,bonus,amount:finalPower+bonus,allied,clock:impactClock,segments,imprintBaseDamage,naturalCritical:critical,fixedDamage,focusedBasic:!skill&&actor.focusedBasic,
      family,markedBy,surgeId:lowHp>1?surges[attackMove.type]:undefined,ignoreEvasion:family.ignoreAccuracy||(!skill&&sharpEyes>0)||mark>0,overgrow:attackMove.type==='草'&&surge>0&&hasSurge(actor,'草',impactClock),sharpEyes};
  }
  if(crossfire&&distance(actor,target)>kit[0].castRange){
    const inRange=enemies.find(u=>distance(actor,u)<=kit[0].castRange);
    if(inRange)target=inRange;
  }
  if(!skill&&target?.enemy!==actor.enemy)actor.combatTarget=target;
  if(!skill){
    if(move.key==='p150-a-basic')aimPressureBasic(actor,target);
    actor.branchLastBasicTarget=target;delete actor.branchBonusBasic;
    if(actor.branchResumeNext!==undefined){actor.next=Math.max(clock,actor.branchResumeNext);delete actor.branchResumeNext;}
    watchNewTarget(actor,target,clock);
    if(allied&&['body','dash','reach'].includes(kit[0].rangeMode))actor.meleeRecovery=true;
  }
  if(spin){
    actor.nextSpin=spinReady+50;
    return {actor,clock,spinHits(opponents,now){
      return opponents.filter(u=>u.hp>0&&!u.meltUntil&&distance(actor,u)<=60)
        .sort((a,b)=>distance(actor,a)-distance(actor,b)).slice(0,2).map(unit=>{
          const part=strike(unit,false,now);
          part.areaAttack=true;
          rollContact(part);
          return part;
        });
    }};
  }
  const contactPower=!skill?branchContactPower(move):undefined;
  const hit=cast?.skillId?{actor,target,id,move,skill,allied,clock,amount:0,base:0,item:0}:strike(target,false,clock,1,{power:contactPower});
  if(!skill&&move.key){
    hit.makeBranchBasicPart=(unit,time,scale=1)=>{
      const part=strike(unit,false,time,scale,{power:contactPower});
      part.branchSecondary=true;part.noSecondary=true;
      part.immune=immuneToType(move.type,unit);
      rollContact(part);
      return part;
    };
  }
  if(!skill)delete actor.focusedBasic;
  if(alternate)hit.enemyClip=enemyClip;
  if(id==='Crescent Raider')hit.enemyContactFrame=enemyClip==='attack2'?4:3;
  if(shortSpear){hit.enemyClip='attack';hit.enemyContactFrame=3}
  if(id==='Blood Assassin'&&!actor.bloodScentUsed)hit.enemyClip='attack2';
  if(!skill&&move.category!=='变化'&&actor.relayCharge?.until>clock){
    hit.relayCharge=actor.relayCharge;

  }
  if(!skill&&actor.mimicMove&&move.category!=='变化'){
    actor.mimicHits=((actor.mimicHits??0)+1)%3;
    hit.mimic=actor.mimicHits===0;
  }
  hit.groundAim=combatPosition(target);
  if(skill&&!route&&id===64)hit.recoveryAlly=recoveryAlly(actor,allied?living:foes);
  if(cast){
    hit.retaliation=cast.retaliation;
    hit.castArea=cast.spec.shape;
    if(cast.dash){
      hit.waterfall=cast.dash;
      hit.areaAttack=true;
    }else{
      hit.fieldCast=cast;
      if(!route&&[59,85,128,130].includes(cast.skillId)){
        hit.fieldDash=waterfallPath(actor,target,cast.castSpec.shape);
        hit.fieldDash.windupSeconds=cast.spec.windupSeconds;
      }
      hit.groundAim=cast.aim;
      hit.groundLocked=['circle','cone','line','dash'].includes(cast.castSpec.shape.kind);
      hit.areaAttack=!['self','unit','team'].includes(cast.castSpec.shape.kind);
      hit.makeSkillPart=(unit,now,options={})=>{
        const move=options.move??cast.branchMove??battleMoves(cast.skillId)[1];
        const part=strike(unit,false,now,options.scale??1,{...options,move});
        if(!options.basic){part.skillId=cast.skillId;part.retaliation=cast.retaliation}
        part.areaAttack=!options.basic&&(hit.areaAttack||options.splash===true);
        part.noSecondary=options.noSecondary;
        part.pierceShield=options.pierceShield;
        if(unit===target&&hit.punchInterrupt)part.punchInterrupt=true;
        part.hardControl=hit.hardControl??=new Set();
        part.immune=move.category!=='变化'&&immuneToType(move.type,unit);
        if(part.immune||unit.survivesUntil)part.amount=part.moveDamage=part.base=part.item=part.bonus=0;
        rollContact(part,options.accuracy??cast.castSpec.accuracyPercent,cast.skillId);
        return part;
      };
    }
  }
  function rollContact(part,accuracy=cast?.spec.accuracyPercent,skillId=id){
    if(part.amount>0&&!part.fixedDamage)advancedStrikeBonus(part);
    const noGuard=part.family?.ignoreAccuracy||(skill&&skillId===145&&weatherAt(actor,part.clock)==='rain');
    const stage=actor.accuracyStage??0;
    const chanceCap=(accuracy??100)*(stage>=0?(3+stage)/3:3/(3-stage));
    part.missed=!noGuard&&accuracy!==null&&chanceCap<100&&Math.random()*100>=chanceCap;
    const bypass=familyImprint(actor,127);
    part.breaksImprints=!!(bypass&&part.amount>0&&Math.random()*100<bypass);
    const chance=familyEvasion(part.target,part.clock);
    if(!part.missed&&!noGuard&&!part.ignoreEvasion&&chance>0)
      part.missed=Math.random()*100<chance;
  }
  if(hit.waterfall||hit.fieldDash){
    const path=hit.waterfall??hit.fieldDash,passed=new Set();
    let previous=0;
    function sweep(units,fraction){
      const front=path.length*fraction,reached=[];
      for(const unit of units){
        if(!skillTargetable(unit)||passed.has(unit))continue;
        const contact=waterfallContact(unit,path,previous,front);
        if(contact!==undefined)reached.push({unit,contact});
      }
      previous=front;
      return reached.sort((a,b)=>a.contact-b.contact).map(({unit})=>{passed.add(unit);return unit});
    }
    if(hit.fieldDash)hit.sweepSkillDash=sweep;
    else hit.sweepWaterfall=(units,fraction,now)=>sweep(units,fraction).map(unit=>{
      const part=strike(unit,false,now);
      part.areaAttack=true;
      part.waterfall=path;
      part.hardControl=hit.hardControl??=new Set();
      rollContact(part);
      return part;
    });
  }else if(!hit.fieldCast)rollContact(hit);
  if(actor.enemy&&!skill&&(move.rangeMode==='body'||id==='Orc Berserker'||id==='Orc Axe Raider'||id==='Orc Arch Shaman')){
    hit.retargetEnemyBasic=(nearest,now,damageScale=1)=>{
      const replacement=strike(nearest,false,now,damageScale);
      replacement.enemyClip=hit.enemyClip;
      replacement.retargetEnemyBasic=hit.retargetEnemyBasic;
      rollContact(replacement);
      return replacement;
    };
  }
  if(hit.areaHits?.[0]?.currentDash)hit.currentDash=true;
  if(!skill&&hit.missed&&sharpEyes)actor.sharpHits=0;
  return hit;
}
// Only successful rolls can consume a guard or count as a direct hit on it.
export function guardLine(hits,defenders,clock,redirect){
  const direct=new Set(hits.filter(part=>!part.missed).map(part=>part.target));
  for(const part of hits){
    if(part.missed)continue;
    const guard=defenders.find(unit=>unit.hp>0&&unit.guarding===part.target&&clock<unit.guardUntil);
    if(!guard)continue;
    delete guard.guarding;
    part.intercepted=true;
    if(direct.has(guard))continue;
    part.guardHit=redirect(guard,part.bloomHit);
    direct.add(guard);
  }
}
export function resolveStrike({actor,target,skill,base,item,amount,bonus,outgoingDamage,allied,transform,selfHit,dustBlocked,bloomHit,crossfire,clock,move,markedBy,imprint,noSecondary,hardControl,focusedBasic,fixedDamage}){
  if(transform)actor.form=target.form??target.id;
  const damage=base+item;
  applyBattleDamage(target,damage,clock);
  if(damage>0&&!selfHit&&!dustBlocked&&markedBy)markedBy.onImprintFx?.(16,markedBy,target,actor,'assist');
  if(!selfHit&&!dustBlocked&&!move.key){
    if(move.name==='蓄能焰袭')raiseSpeed(actor,1,clock);
    if(move.name==='高速移动')raiseSpeed(actor,2,clock);
    if(move.name==='泼冷水'&&target.hp>0)lowerAttack(target,clock,actor);
  }
  if(damage>0&&!selfHit&&!imprint){
    target.lastHit=clock;
    target.receivedDirectHit=true;
    if(focusedBasic&&target.hp===0)actor.skillReady=Math.max(clock,(actor.skillReady??0)-20);
  }
  if(!noSecondary&&!bloomHit&&!selfHit&&damage>0&&target.hp>0&&(!move.key||!branchRecord(actor)?.skill)){
    applyCondition(actor,target,move,clock,skill,crossfire,hardControl);
  }
  if(!imprint&&!bloomHit&&!selfHit&&damage>0&&actor.trait?.id==='04')actor.firstHitUsed=true;
  if(!selfHit&&!dustBlocked&&!imprint&&target.hp>0&&damage>0&&isBasicHit({skill,move,bloomHit})){
    const barbs=familyImprint(actor,13);
    if(barbs&&clock>=(actor.barbsReady??0)&&Math.random()*100<barbs&&inflict(actor,target,'poison',clock,false,true,false,13)){
      actor.barbsReady=clock+30;emit(13,actor,target,'poison');
    }
  }
  if(target.hp===0&&(selfHit||!canPreventDeath(target,damage))&&target.trait?.id==='07'&&!target.survivalUsed&&!target.survivesUntil){
    target.hp=1;
    target.survivalUsed=true;target.survivesUntil=clock+10;
  }
  if(!selfHit&&!imprint&&!fixedDamage&&damage>0&&target.hp>0&&(target.form??target.id)===95&&!branchRecord(target)&&move.power!=='所受伤害 × 2'&&move.power!=='等级浮动'){
    if(!target.counter&&clock>=(target.counterCooldown??0)){
      target.counter={stored:0,ready:clock+20,target:actor};
      target.counterCooldown=clock+10*skills[95].cooldownSeconds;
      target.next=target.counter.ready;
    }
    else if(target.counter&&clock<target.counter.ready){
      target.counter.stored=Math.min(Math.floor(target.max*.25),target.counter.stored+damage);
      target.counter.target=actor;
    }
  }
  if(allied){
    const outgoing=outgoingDamage??amount??damage;
    if(imprint)actor.imprintDamage=(actor.imprintDamage??0)+outgoing;
    else if(bloomHit)recordItemDamage(actor,'分枝花',outgoing);
    else{
      const itemDamage=Math.min(outgoing,bonus??item);
      actor[skill?'special':'normal']+=outgoing-itemDamage;
      recordItemDamage(actor,'力量强化',itemDamage);
    }
  }
  return damage;
}

export function interruptFamilyCast(target,clock){
 if(!target.activeSkill||target.activeSkill.released)return false;
 target.activeSkill.cancelled=true;
 target.interruptedUntil=clock+10;
 if(!target.activeSkill.retaliation)target.skillReady=target.interruptedUntil;
 return true;
}
