// A storyboard may show the same move against several example opponents. Only the
// selected move's combat contract, never its sample damage or setup, runs here.
import {pressureBasicImpact,releasePsystrike} from './forest-mewtwo-pressure.js';
import {chooseSkillAim,skillStatusEligible,offsetSkillPoint,positionDistance,skillDirection,skillTargetable,withinSkillShape} from './forest-skill-targets.js?v=move-category-1';
import {addTerrainTrail} from './forest-branch-terrain.js';
import {safeRetreatPoint,resolveSpecialBranch} from './forest-branch-special.js';
import {clearSleep} from './forest-family-advanced.js?v=move-category-1';
import {branchMove,branchCooldownSeconds} from './forest-branch-catalog.js';
import {battleMoves} from './forest-enemies.js';
import {branchCountTail,branchHeal,branchSelectTarget} from './forest-branch-rules.js';

const list=s=>new Set(s.split(' '));
const sleep=list('61a 103b 12a 39a 47a 94b 97a 124a');
const disable=list('14b 17b 24a 30b 36b 55b 64a 70a 122b');
const healing=list('113a 121a 131a 134b 149a 35a 36a 45b 80a 80b 97b');
const drain=list('42a 40b 45a 68b 93b 141b');
const push=list('8b 18b 99b');
const haste=list('12b 75b 77a 78b 139b');
const slow=list('62b 112b 36b 76a 87b 128b');
const reducedAttack=list('30b 55b 71a 89a');
const reducedSpeed=list('82a 14b 106b');
const root=list('73a 114a 24b 68a 70a 122b');
const weakenDefense=list('44a 99a');
const lowerAccuracy=list('117b 17b 64a');
const poison=list('73b 15a 47b');
const paralyze=list('145b 24a 49a');
const buffDefense=list('8a 91a 11a 14a 39b 101b');
const boostAttack=list('12b 65a 123a');
const speedAlly=list('125a 30a 35b');
const ground=list('11b 33b 38b 77b 110a 124b');
const repeated=new Map([['9a',3],['57a',3],['125b',3],['22a',3],['68a',2],['93a',2],['139a',3],['141a',2]]);
const leap=list('57b 59b 62a 130b 134a 142a 124a 18a 20b 22b 25a 28a 28b 33a 51a 53a 55a 75a 77a 77b 78a 85a 85b 101a 106a 119a 128a 141a');
const frontalCone=list('6b 59a 130a 49b 70b 87b 106b');
const corridor=list('9b 112a 136a 146a 25a 28b 75a 119a 128a');
const onlyOne=list('14b 18a 20a 20b 22a 22b 24b 26a 26b 28a 34a 39a 40b 45a 47a 51a 53a 55a 55b 64a 64b 67a 67b 68b 70a 71a 78a 85a 85b 89b 93b 94a 94b 97a 99a 99b 101a 105b 106a 107a 107b 110b 115a 115b 119b 122b 124a 127a 128b 139a');

const short=move=>move.key.split('-').slice(0,2).join('').slice(1);
const living=units=>units.filter(skillTargetable);
const active=(unit,key,clock)=>unit[key]>clock;
const clampStage=(unit,field,delta)=>{unit[field]=Math.max(-6,Math.min(6,(unit[field]??0)+delta));};

// These attacks have multiple contacts in one basic action. The catalog's
// explicit N×M power applies to each contact; other moves share their total.
const contacts=new Map(Object.entries({'3a':2,'5a':2,'57b':2,'91b':3,'114a':2,'126b':2,'15a':2,'15b':3,'30a':2,'40b':3,'53a':2,'55a':3,'67b':2,'75b':2,'85a':3,'85b':3,'105a':2,'110b':2,'128b':3}));
export function branchBasicContacts(move){return move?.key?contacts.get(short(move))||1:1;}
export function branchContactPower(move){
 const count=branchBasicContacts(move);
 if(count===1)return;
 return String(move.power).includes('×')?parseFloat(move.power):Number(move.power)/count;
}
function rangeOf(move){
 const g=move.geometry;
 return g.global?Infinity:g.selfArea?g.area:g.contact?move.castRange:g.cast??move.castRange;
}
export function planBranchSkill(actor,move,enemies,friends,fallback,clock,position,replay=false){
 if(!move||clock<(actor.interruptedUntil??0)||!replay&&clock<(actor.skillReady??0))return;
 const key=short(move),g=move.geometry,range=rangeOf(move);
 if(key==='143b'&&(actor.hp<=actor.max/2||actor.branchDrummed))return;
 if(actor.branchRestUntil>clock||key==='143a'&&actor.hp>=actor.max)return;
 if(key==='61a')enemies=enemies.filter(u=>(position(actor).x-position(u).x)*(u.view?.facing??(u.enemy?-1:1))>=0);
 if(key==='151a'&&!skillTargetable(actor.branchPartner))return;
 if(sleep.has(key))enemies=enemies.filter(u=>!u.boss&&!(u.sleepUntil>clock||u.controlReady>clock)&&(!['12a','47a'].includes(key)||skillStatusEligible(u,move.speciesId,clock)));
 if(healing.has(key)&&g.self&&actor.hp>=actor.max)return;
 if(key==='65b'&&!safeRetreatPoint(actor,enemies,position))return;
 if(key==='24a'){
   const spec={shape:{kind:'cone',length:range,angleDegrees:g.degrees},maxAffectedEnemies:2,castRange:range,accuracyPercent:100,cooldownSeconds:branchCooldownSeconds(move),windupSeconds:.45};
   const aim=chooseSkillAim(24,spec,actor,enemies,friends,fallback,clock,position,()=>false);
   if(!aim)return;
   if(!replay)actor.skillReady=clock+spec.cooldownSeconds*10;
   return {...aim,spec,castSpec:spec,skillId:24,branchMove:move};
 }
 let target;
 if(key==='65b'||g.self||['113b','144b','148b','82a','73b','9a','112b'].includes(key))target=actor;
 else if(key==='93b'){const asleep=enemies.filter(u=>skillTargetable(u)&&u.sleepUntil>clock&&positionDistance(position(actor),position(u))<=range);target=asleep.find(u=>actor.branchClawed?.has(u))??asleep[0];}
 else if(key==='107b')target=actor.branchLastHurt?.actor;
 else target=branchSelectTarget(actor,'skill',enemies,friends,fallback,clock,position,range,move);

 if(key==='151b'&&actor.branchMemory&&!replay){
   const copied=planBranchSkill(actor,actor.branchMemory,enemies,friends,fallback,clock,position,true);
   if(copied){actor.skillReady=clock+10*branchCooldownSeconds(move);return {...copied,replayed:true};}
 }
 if(!skillTargetable(target)||positionDistance(position(actor),position(target))>range+1)return;
 if(key==='93b'&&!(target.sleepUntil>clock))return;
 if(healing.has(key)&&target.hp>=target.max&&!(key==='97b'&&target.sleepUntil>clock))return;
 const origin=position(actor),aim=position(target),direction=skillDirection(origin,aim,actor.view?.facing??1);
 const shape=['9a','73b','82a','112b'].includes(key)?{kind:'ring',radius:g.area||move.castRange||55}:frontalCone.has(key)?{kind:'cone',length:range,angleDegrees:g.degrees||70}:corridor.has(key)?{kind:'line',length:positionDistance(origin,aim),width:32}:g.self?{kind:'self'}:g.team==='友方'||onlyOne.has(key)?{kind:'unit'}:
   g.degrees?{kind:'cone',length:g.length||range,angleDegrees:g.degrees}:
   g.width||g.length&&!g.area?{kind:'line',length:g.length||range,width:g.width||28}:
   g.selfArea?{kind:'ring',radius:g.area||range}:g.area?{kind:'circle',radius:g.area}:{kind:'unit'};
 const spec={shape,castRange:range,accuracyPercent:100,cooldownSeconds:branchCooldownSeconds(move),windupSeconds:key==='38a'?(actor.familyWeather?.kind==='sun'&&actor.familyWeather.until>clock?.25:1):.4};
 if(!replay)actor.skillReady=clock+spec.cooldownSeconds*10;
 return {target,origin,aim,direction,spec,castSpec:spec,skillId:actor.form??actor.id,branchMove:move};
}
function interceptingMelee(source,enemy,friends,position){
 return friends.some(unit=>{
   const basic=branchMove(unit,'basic')??battleMoves(unit.form??unit.id)?.[0];
   return unit!==source&&skillTargetable(unit)&&['body','reach','dash'].includes(basic?.rangeMode)&&
     (unit.combatTarget===enemy||unit.branchLastBasicTarget===enemy||unit.detectedTarget===enemy)&&
     positionDistance(position(unit),position(enemy))<=(basic.castRange||50)+1;
 });
}
export function branchActionRate(unit,clock){
 return (unit.branchCopy?.id==='Howl Orc'?unit.howlSpeed??1:1)*(active(unit,'branchHasteUntil',clock)?1.35:1)*(active(unit,'branchSlowAttackUntil',clock)?.7:1);
}
export function branchActionMultiplier(actor,target,clock,basic,move){
 const offense=active(actor,'branchBoostUntil',clock)?1.35:1;
 const guard=active(target,'branchGuardUntil',clock)&&(!target.branchGuardBasic||basic)?.65:1;
 const afflicted=target.condition||target.confusedUntil>clock||target.sleepUntil>clock;
 return offense*guard*(basic&&move?.key==='p94-a-basic'&&afflicted?1.5:1);
}
export function createBranchActions(world,ops,strike,schedule){
 const fields=new Set();
 const friends=u=>u.enemy?world.foes:world.team;
 const foes=u=>u.enemy?world.team:world.foes;
 const {position,relocate,pushAt}=ops;
 const between=(a,b)=>positionDistance(position(a),position(b));
 const near=(origin,units,r)=>living(units).filter(u=>positionDistance(origin,position(u))<=r);
 function linger(owner,center,radius,start,clock){
   const affected=new Set();
   for(let j=0;j<20;j++)schedule(clock,start-clock+j,time=>{
     for(const unit of near(center,foes(owner),radius))if(!affected.has(unit)){
       if(ops.inflict(owner,unit,'poison',time,true)){
         affected.add(unit);
         if(unit.ailment)unit.ailment.until=Math.min(unit.ailment.until,time+20);
       }
     }
   });
 }
 const heal=(a,t,n,now)=>branchHeal(a,t,Math.round(n),friends(a),now,position);
 function preview(hit){
   const {actor,target,fieldCast:p}=hit,shape=p.spec.shape;
   if(shape.kind==='self')return [actor];
   if(shape.kind==='unit')return skillTargetable(target)?[target]:[];
   return living(foes(actor)).filter(u=>withinSkillShape(position(u),shape.kind==='ring'?position(actor):p.origin,p.aim,p.direction,shape));
 }
 function status(hit,t,clock){
   if(!skillTargetable(t))return;
   const key=short(hit.move),a=hit.actor;
   if(sleep.has(key)&&(!['12a','47a'].includes(key)||skillStatusEligible(t,hit.move.speciesId,clock)))ops.sleep(t,2,clock,null,a);
   if(slow.has(key)&&!t.boss)t.skillMudUntil=clock+25;
   if(reducedSpeed.has(key))t.branchSlowAttackUntil=clock+30;
   if(root.has(key)&&!t.boss)t.rootedUntil=clock+20;
   if(reducedAttack.has(key))clampStage(t,'attackStage',-1);
   if(weakenDefense.has(key))clampStage(t,'defenseStage',-1);
   if(lowerAccuracy.has(key))clampStage(t,'accuracyStage',-1);
   if(poison.has(key))ops.inflict(a,t,'poison',clock,true);
   if(paralyze.has(key)||(key==='26a'&&Math.random()<.3))ops.inflict(a,t,'paralysis',clock,true);
   if(['5a','5b'].includes(key))ops.inflict(a,t,'burn',clock,true);
   if(key==='59a'&&!t.boss){
     pushAt(t,a,50,position(a),clock);t.flinchUntil=Math.max(t.flinchUntil||0,clock+10);
   }
   if(key==='57a')a.branchExposedUntil=clock+25;
   if(key==='94a'||key==='42b')ops.confuse(t,clock,a);
   if(push.has(key)&&!(key==='99b'&&interceptingMelee(a,t,friends(a),position)))pushAt(t,a,30,position(a),clock);
   if(key==='115b')relocate(t,offsetSkillPoint(position(a),hit.fieldCast.direction,18),clock,true);
 }
 function pulse(hit,target,time,options={}){
   if(hit.actor.hp<=0||!skillTargetable(target))return;
   const part=strike(hit,target,time,{...options,noSecondary:true});
   if(!part)return;
   if(drain.has(short(hit.move)))heal(hit.actor,hit.actor,(part.damageDealt??0)*.5,time);
   status(hit,target,time);
   return part;
 }
 function release(hit,clock){
   const {actor:a,target:t,move,fieldCast:p}=hit,key=short(move),point=p.aim,dir=p.direction;
   hit.areaHits=[];
   if(!skillTargetable(a))return;
   if(move.enemyAction){
     if(move.enemyAction==='Grimwolf Orc'){ops.summonWolves?.(a,clock);return;}
     const rune=move.enemyAction==='Orc Arch Shaman',center=rune?point:position(a);
     const targets=near(center,foes(a),rune?38:move.castRange).sort((u,v)=>between(a,u)-between(a,v));
     for(const victim of targets.slice(0,move.copyLimit||targets.length)){
       pulse(hit,victim,clock);if(!rune)pushAt(victim,a,24,center,clock);
     }
     if(move.enemyAction==='Howl Orc')a.howlSpeed=Math.min(1.5,(a.howlSpeed||1)*1.08);
     return;
   }
   const basicStrike=(unit,time)=>{
     const basic=branchMove(a,'basic');
     if(!basic||!skillTargetable(unit))return;
     return strike(hit,unit,time,{move:basic,basic:true,noSecondary:true});
   };
   if(key==='150a'){releasePsystrike(hit,clock,pulse,schedule);return;}
   if(key==='150b'){pulse(hit,t,clock,{power:110});return;}
   if(resolveSpecialBranch({key,hit,actor:a,target:t,clock,world,ops,schedule,pulse,heal,position,targets:preview(hit),basicStrike}))return;
   if(key==='107a'){basicStrike(t,clock);return;}
   if(healing.has(key)){
     if(!skillTargetable(t))return;
     const fraction=['80a','121a','149a'].includes(key)?.5:key==='35a'&&a.familyWeather?.kind==='sun'&&a.familyWeather.until>clock?.4:.28;
     const apply=time=>{if(skillTargetable(t)){if(key==='97b'&&t.sleepUntil>time)clearSleep(t,time);heal(a,t,t.max*fraction,time);}};
     if(key==='36a'||key==='134b')schedule(clock,4,apply,a);else apply(clock);
     return;
   }
   if(key==='6a'&&!t.boss){t.flinchUntil=clock+4;pulse(hit,t,clock);return;}
   if(key==='87a'){const w={kind:'snow',until:clock+80,owner:a,id:a.id};for(const u of [...world.team,...world.foes])u.familyWeather=w;return;}
   if(speedAlly.has(key)){if(t!==a&&skillTargetable(t)){if(key==='30a')t.branchResumeNext??=t.next;t.next=Math.min(t.next,clock+(key==='30a'?0:1));t.branchBonusBasic=true;}return;}
   if(key==='44b'){a.rootedUntil=clock+30;for(let i=1;i<=3;i++)schedule(clock,i*10,time=>heal(a,a,a.max*.12,time),a);return;}
   if(buffDefense.has(key)||boostAttack.has(key)||haste.has(key)){
     if(buffDefense.has(key)){a.branchGuardUntil=clock+35;a.branchGuardBasic=key==='91a';}
     if(boostAttack.has(key))a.branchBoostUntil=clock+35;
     if(haste.has(key))a.branchHasteUntil=clock+35;
     if(key==='77a'){relocate(a,offsetSkillPoint(point,dir,-15),clock);pulse(hit,t,clock);}
     return;
   }
   if(ground.has(key)){
     const centers=key==='110a'?[-1,1].map(sign=>offsetSkillPoint(position(a),dir,sign*50)):[point];
     const radius=key==='110a'?50:move.geometry.area||45;
     const statusName={'11b':'slow','33b':'poison','38b':'burn','124b':'ice','110a':'poison'}[key];
     for(const center of centers){
       const shape={kind:'circle',radius},seen=new Set();
       const zone={cast:hit,began:clock,origin:center,aim:center,direction:dir,shape,rule:{status:statusName}};
       const view=ops.drawZone?.(zone);
       if(view)fields.add(view);
       const expiry=clock+30;
       for(let i=0;i<30;i++){
         const step=time=>{
           view?.move(center,time);
           for(const u of near(center,foes(a),radius)){
             if(key==='11b'){if(!u.boss)u.skillMudUntil=time+2;continue;}
             if(key==='33b'){if(!seen.has(u)){ops.inflict(a,u,'poison',time,true);seen.add(u);}continue;}
             if(i%10===0){pulse(hit,u,time,{scale:.4});seen.add(u);}
           }
         };
         if(i)schedule(clock,i,step);else step(clock);
       }
       schedule(clock,30,()=>{view?.remove();fields.delete(view);});
       if(key==='110a')linger(a,center,radius,expiry,clock);
     }
     return;
   }
   if(key==='3a'&&a.familyWeather?.kind==='sun'&&a.familyWeather.until>clock&&p.spec.shape.kind==='circle')p.spec.shape.radius*=1.4;
   const recipients=preview(hit);
   if(leap.has(key)&&skillTargetable(t))relocate(a,offsetSkillPoint(point,dir,['18a','25a','28b','75a','128a'].includes(key)?12:-15),clock);
   const targets=recipients.filter(u=>u!==a&&Boolean(u.enemy)!==Boolean(a.enemy));
   if(!targets.length)return;
   for(const u of targets){
     if(hit.move.category==='变化'){status(hit,u,clock);continue;}
     const opt=key==='105a'?{power:parseFloat(move.power)}:key==='20a'?{fixed:Math.ceil(u.boss?Math.min(u.hp/2,u.max*.06):u.hp/2)}:{};
     const first=pulse(hit,u,clock,opt);
     if(!first)continue;
     if(key==='15b'&&u.hp===0)clampStage(a,'attackStage',1);
     if(key==='71a')heal(a,a,a.max*.20,clock);
     const count=repeated.get(key)||1;
     for(let i=1;i<count;i++)schedule(clock,2*i,time=>pulse(hit,u,time,opt),a);
   }
   if(key==='105a')schedule(clock,4,time=>{for(const u of preview(hit))pulse(hit,u,time,{power:parseFloat(move.power)});},a);
   if(key==='26b'&&hit.areaHits.length){
     const next=near(point,foes(a),move.geometry.area||75).filter(u=>u!==t).sort((u,v)=>between(t,u)-between(t,v))[0];
     if(next)pulse(hit,next,clock,{scale:.5});
   }
 }
 function basicImpact(hit,clock){
   const {actor:a,target:t,move}=hit;
   if(!move.key||hit.branchSecondary||hit.skill||hit.selfHit||hit.imprint||hit.missed||hit.dustBlocked||hit.immune||hit.branchBasicSettled)return;
   hit.branchBasicSettled=true;a.branchLastBasicTarget=t;
   const key=short(move);
   const extra=(unit,time,scale=1)=>{
     if(!hit.makeBranchBasicPart||!skillTargetable(unit)||!skillTargetable(a))return;
     const part=hit.makeBranchBasicPart(unit,time,scale);
     if(key==='150a')part.pressureContinuation=true;
     if(!part.missed&&!part.immune){
       ops.land(part);
       if(key==='128b'&&part.damageDealt>0&&between(a,unit)<=move.castRange+1)branchCountTail(a);
     }
   };
   if(key==='113b'){heal(a,t,t.max*.10,clock);return;}
   if(key==='144a')addTerrainTrail(a,'ice',position(a),position(t),clock,35,16);
   if(key==='150a'&&pressureBasicImpact(a,t)){
     hit.pressureCompression=true;
     schedule(clock,2,time=>extra(t,time),a);
   }
   for(let j=1;j<branchBasicContacts(move);j++)schedule(clock,1.5*j,time=>extra(t,time,key==='85a'&&j===2?1.6:1),a);
   if(['45a','87b','99b','117b','121a','130a','131a','134b','145b'].includes(key)){
     const direction=skillDirection(position(a),position(t),a.view?.facing??1);
     const shape={kind:'cone',length:move.castRange||55,angleDegrees:move.geometry.degrees||70};
     for(const unit of living(foes(a)))if(unit!==t&&withinSkillShape(position(unit),position(a),position(t),direction,shape))extra(unit,clock);
   }
   if(key==='110a'){
     const center={...position(t)},radius=30;
     linger(a,center,radius,clock+18,clock);
     for(const offset of [8,16])schedule(clock,offset,time=>{for(const u of near(center,foes(a),radius))extra(u,time,.5);},a);
   }
   if(t.hp>0){
     if(key==='24b'||key==='33b'&&Math.random()<.3)ops.inflict(a,t,'poison',clock,false);
     if(key==='149b'&&!interceptingMelee(a,t,friends(a),position))pushAt(t,a,28,position(a),clock);
     if(key==='130b'&&!t.boss)t.skillMudUntil=clock+15;
     if(key==='59a'&&Math.random()<.3)ops.inflict(a,t,'burn',clock,false);
     if(key==='38b')ops.inflict(a,t,'burn',clock,false);
     if(key==='93a'&&Math.random()<.3)ops.inflict(a,t,'paralysis',clock,false);
   }
   if(key==='93b')(a.branchClawed??=new WeakSet()).add(t);
   if(/吸取生命|吸取单个敌人|吸取一敌/.test(move.effect)&&hit.damageDealt>0)heal(a,a,hit.damageDealt*.5,clock);
 }
 return {release,preview,basicImpact,clear(){for(const view of fields)view.remove();fields.clear();}};
}
