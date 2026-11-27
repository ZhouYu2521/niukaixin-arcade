import {imprintPreview} from './kanto/imprint-preview.js?v=move-category-1';
import {speciesTypes} from './kanto/families.js';
import {healBattleUnit} from './forest-shields.js?v=move-category-1';
import {effectiveAttack} from './forest-stats.js?v=move-category-1';

export const punches=new Set(['连续拳','碎岩','音速拳','火焰拳','雷电拳','冰冻拳','吸取拳','子弹拳','百万吨重拳','真气拳','爆裂拳','增强拳','彗星拳','臂锤']);

export function imprintRank(unit,id){
 const key='kanto:'+id;
 return Object.values(unit.imprints??{}).find(item=>item?.id===key)?.level??0;
}
export function imprintValue(unit,id){
 if(unit.imprintSealUntil>(unit.imprintClock??0))return 0;
 return imprintPreview['kanto:'+id]?.values[imprintRank(unit,id)-1]??0;
}
const value=imprintValue;
export const emit=(id,owner,affected=owner,phase='boost',trigger=affected)=>owner.onImprintFx?.(id,owner,affected,trigger,phase);
const typeOf=unit=>speciesTypes[unit.form??unit.id]??[];
export const allied=(a,b)=>Boolean(a.enemy)===Boolean(b.enemy);
export const isBasicHit=hit=>hit.basicAttack!==false&&!hit.skill&&!hit.selfHit&&!hit.imprint&&!hit.bloomHit&&hit.move.category!=='变化';
export const usable=unit=>unit.hp>0&&!unit.statue;
export const percent=n=>n/100;

export function nearestUnits(owner,team,distance){
 return team.filter(unit=>unit!==owner&&usable(unit)).sort((a,b)=>distance(owner,a)-distance(owner,b));
}
export function healImprint(id,owner,unit,amount,clock,cause=unit){
 if(healBattleUnit(unit,Math.round(amount),clock,owner,imprintPreview['kanto:'+id]?.name)>0){emit(id,owner,unit,'heal',cause);return true}
 return false;
}
function weatherDuration(ticks,participants){
 const holder=strongest(participants,54);
 return ticks*(1-percent(holder?value(holder,54):0));
}
export function startFamilyEffects(team,foes,distance,lowerAttack){
 for(const owner of team){
   for(const enemy of nearestUnits(owner,foes,distance).slice(0,value(owner,129))){
     lowerAttack(enemy,0,owner);emit(129,owner,enemy,'control');
   }
   const seal=value(owner,109),[enemy]=nearestUnits(owner,foes,distance);
   if(seal&&enemy){
     enemy.imprintSealUntil=Math.max(enemy.imprintSealUntil??0,seal*10);
     enemy.imprintClock=0;
     emit(109,owner,enemy,'control');
   }
 }

 const participants=[...team,...foes];
 const weatherSources=[[37,'sun'],[144,'snow'],[145,'rain']];
 let weather;
 for(const [id,kind] of weatherSources){
   const owner=strongest(participants,id);
   if(!owner)continue;
   const duration=id===37?value(owner,37):8;
   if(!weather||duration>weather.until/10)weather={kind,until:duration*10,id,owner};
 }
 if(weather){
   weather.participants=()=>[...team,...foes];
   weather.until=weatherDuration(weather.until,participants);
   for(const unit of participants)unit.familyWeather=weather;
   emit(weather.id,weather.owner,weather.owner,'weather');
 }

 for(const unit of team){
   delete unit.alertTarget;
   unit.alertStacks=0;unit.alertUntil=0;
   unit.regenReady=10;
   unit.stationarySince=0;
   unit.snackReady=0;
   const leaves=value(unit,43);
   if(leaves){
     unit.next/=1+percent(leaves);
     unit.leavesActive=true;
     emit(43,unit,unit,'boost');
   }
 }
 const origin=strongest(team,151);
 if(origin){
   const resonance={owner:origin,types:new Set()};
   for(const unit of team){
     unit.familyResonance=resonance;
     unit.originWard={pool:Math.round(unit.max*.10),until:40};
     emit(151,origin,unit,'shield');
   }
 }
 let owner;
 for(const unit of team)if(value(unit,146)>(owner?value(owner,146):0))owner=unit;
 if(!owner)return;
 const ember={owner,waveRescue:false};
 for(const unit of team){
   unit.ember=ember;
   emit(146,owner,unit,'shield');
 }
}
function canUseSturdy(unit,previousHp){
 return value(unit,74)&&!unit.sturdyUsed&&previousHp>=unit.max;
}
export function canPreventDeath(unit,previousHp){
 return canUseSturdy(unit,previousHp)||(unit.ember&&!unit.ember.waveRescue);
}
export function saveWithImprint(hit,previousHp){
 const {target,clock}=hit;
 if(!hit.selfHit&&target.hp<=0&&target.ember&&!target.ember.waveRescue){recoverFromEmber(target,clock);return}
 const sturdy=value(target,74);
 if(canUseSturdy(target,previousHp)&&target.hp<=0&&!hit.selfHit&&!hit.conditionTick&&!hit.seedTick){
   target.sturdyUsed=true;
   target.hp=1;
   healBattleUnit(target,Math.round(target.max*percent(sturdy)),clock,target,imprintPreview['kanto:74'].name);
   emit(74,target,target,'shield');
 }
 recoverFromEmber(target,clock);
}
export function recoverFromEmber(unit,clock){
 const ember=unit.ember;
 if(!ember||unit.hp>=unit.max*.5||(unit.hp<=0&&ember.waveRescue))return;
 delete unit.ember;
 if(unit.hp<=0){unit.hp=1;ember.waveRescue=true}
 healBattleUnit(unit,Math.round(unit.max*percent(value(ember.owner,146))),clock,ember.owner,imprintPreview['kanto:146'].name);
 emit(146,ember.owner,unit,'heal');
}
export function directImprintDefense(hit,team,power,distance){
 const {actor,target,clock,move}=hit;
 if(!actor||allied(actor,target)||!move||power<=0)return power;
 if(hit.breaksImprints){emit(127,actor,target,'break');return power}
 const filter=Math.max(value(target,122),clock<(target.filterShared?.until??0)?target.filterShared.bonus:0);
 if(filter&&isSuperEffective(move.type,target)){
   power=Math.round(power*(1-percent(filter)));
   emit(122,target,target,'shield',actor);
   if(value(target,122)&&!target.filterUsed){
     target.filterUsed=true;
     const [friend]=nearestUnits(target,team,distance);
     if(friend){friend.filterShared={until:clock+30,bonus:value(target,122)};emit(122,target,friend,'shield')}
   }
 }
 if(!hit.pierceShield&&clock<(target.waveWard?.until??0)&&target.waveWard.pool>0){
   const ward=target.waveWard,absorbed=Math.min(power,ward.pool);
   ward.pool-=absorbed;power-=absorbed;hit.absorbed=(hit.absorbed??0)+absorbed;
   if(absorbed)emit(ward.id,ward.owner,target,'break',actor);
 }

 if(value(target,111)&&move.type==='电'){
   hit.immune=true;
   lightningWard(target,team,distance,clock,actor);
   emit(111,target,target,'shield',actor);
   return 0;
 }
 if(value(target,60)&&move.type==='水'){
   hit.immune=true;
   restoreWater(target,team,clock,distance,actor);
   return 0;
 }
 if(value(target,125)&&move.type==='电'){
   hit.immune=true;
   chargeElectric(target,clock,actor);
   return 0;
 }
 if(value(target,136)&&move.type==='火'){
   hit.immune=true;
   startFlashFire(target,team,clock,distance,actor);
   return 0;
 }
 if(!hit.pierceShield&&target.liveSharedShield?.until>clock&&target.liveSharedShield.pool>0){
   const ward=target.liveSharedShield,spent=Math.min(power,ward.pool);
   ward.pool-=spent;power-=spent;
   hit.absorbed=(hit.absorbed??0)+spent;
   emit(95,ward.owner,target,'break',actor);
 }
 if(!hit.pierceShield&&target.originWard?.until>clock&&target.originWard.pool>0){
   const ward=target.originWard,spent=Math.min(power,ward.pool);
   ward.pool-=spent;power-=spent;
   hit.absorbed=(hit.absorbed??0)+spent;
   emit(151,target.familyResonance.owner,target,'break',actor);
 }
 if(!hit.pierceShield&&target.dreamWard?.until>clock&&target.dreamWard.pool>0){
   const ward=target.dreamWard,spent=Math.min(power,ward.pool);
   ward.pool-=spent;power-=spent;
   hit.absorbed=(hit.absorbed??0)+spent;
   if(!ward.pool){actor.dreamSlowUntil=clock+20;emit(124,target,target,'break',actor)}
 }

 let guard=0,owner;
 for(const unit of team){
   const bonus=value(unit,35);
   if(bonus<=guard||!usable(unit)||unit===target)continue;
   const [first,second]=nearestUnits(unit,team,distance);
   if(first===target||second===target&&first.hp<first.max*.5){guard=bonus;owner=unit}
 }
 if(owner){power=Math.round(power*(1-percent(guard)));emit(35,owner,target,'shield',actor)}
 const fat=Math.max(value(target,143),clock<(target.sharedFat?.until??0)?target.sharedFat.bonus:0);
 if(fat&&['火','冰'].includes(move.type)){
   power=Math.round(power*(1-percent(fat)));emit(143,target,target,'shield',actor);
 }
 if(!hit.pierceShield&&clock<(target.shellUntil??0)&&target.shellPool>0){
   const absorbed=Math.min(power,target.shellPool);
   target.shellPool-=absorbed;power-=absorbed;
   hit.absorbed=(hit.absorbed??0)+absorbed;
   if(absorbed)emit(138,target,target,'break',actor);
 }
 return power;
}
export function familyDefenseAfterHit(hit,previousHp,team,distance){
 const {actor,target,clock}=hit;
 if(!usable(target)||hit.immune||hit.redirected&&hit.amount<=0||allied(actor,target)||hit.selfHit||hit.dustBlocked||hit.move.category==='变化')return;
 if(value(target,27)&&!target.sandStart&&target.hp<previousHp){
   target.sandStart=true;
   target.sandUntil=clock+30;
   emit(27,target,target,'boost',actor);
 }
 if(value(target,95)&&!target.sharedShieldUsed){
   target.sharedShieldUsed=true;
   const ward={owner:target,pool:Math.round(target.max*percent(value(target,95))),until:clock+30};
   target.liveSharedShield=ward;
   emit(95,target,target,'shield',actor);
   const [friend]=nearestUnits(target,team,distance);
   if(friend){friend.liveSharedShield=ward;emit(95,target,friend,'shield',actor)}
 }
 if(hit.skill&&!hit.imprint&&value(target,92)&&clock>=(target.skillLocks?.get(actor)??0)){
   (target.skillLocks??=new Map()).set(actor,clock+80);
   actor.skillLock=Math.max(actor.skillLock??0,clock+value(target,92)*10);
   actor.skillLockOwner=target;
   emit(92,target,actor,'control');
 }
 const value138=value(target,138);
 if(value138){
   target.shellHits=((target.shellHits??0)+1)%3;
   if(!target.shellHits){
     target.shellPool=Math.round(target.max*percent(value138));
     target.shellUntil=clock+30;
     emit(138,target,target,'shield',actor);
   }
 }

}
export function familyHealthThresholds(target,previousHp,team,clock,distance,cause=target){
 if(!usable(target))return;
 const transition=value(target,134);
 if(transition&&!target.meltUsed&&previousHp>target.max*.4&&target.hp<=target.max*.4){
   target.meltUsed=true;target.meltUntil=clock+10;
   target.next=Math.max(target.next,target.meltUntil);
   target.view?.el.classList.add('imprint-melt');
   emit(134,target,target,'control',cause);
 }
 const fat=value(target,143);
 if(fat&&!target.ateReserve&&previousHp>target.max*.5&&target.hp<=target.max*.5){
   target.ateReserve=true;
   healImprint(143,target,target,target.max*.15,clock);
   const [friend]=nearestUnits(target,team,distance);
   if(friend){friend.sharedFat={until:clock+40,bonus:fat};emit(143,target,friend,'shield')}
 }
}
export function applyBattleDamage(target,damage,clock){
 target.hp-=damage;
 if(damage>0)target.regenReady=clock+10;
}
export function familyDelayEvents(unit,due){
 if(usable(unit)&&unit.hp<=unit.max*.4&&value(unit,69))due(unit.snackReady??0,'familySnack',unit);
 if(usable(unit)&&value(unit,79)&&unit.hp<unit.max){
   due(unit.regenReady??10,'familyRegen',unit);
 }
 if(unit.shellPool>0)due(unit.shellUntil,'familyShell',unit);
 if(unit.skillLock)due(unit.skillLock,'familyUnlocked',unit);
 if(value(unit,86)){
   const last=unit.cleanseAt??0;
   const rain=unit.familyWeather?.kind==='rain'&&unit.familyWeather.until>last+30;
   due(last+(rain?30:60),'familyCleanse',unit);
 }
 if(value(unit,120))due(unit.friendCleanseDue??50,'familyFriendCleanse',unit);
 if(value(unit,144))due(unit.snowDue??40,'familySnow',unit);
 if(value(unit,41))due(unit.echoDue??40,'familyEcho',unit);
 if(value(unit,142))due(unit.huntDue??60,'familyHunt',unit);
 if(unit.meltUntil)due(unit.meltUntil,'familyMelt',unit);
 if(value(unit,58))due(unit.guardDue??60,'familyGuard',unit);
 if(value(unit,114))due(unit.vineDue??0,'familyVine',unit);
 if(value(unit,81))due(unit.magnetDue??60,'familyMagnet',unit);
 if(value(unit,131))due(unit.surfDue??60,'familySurf',unit);

}
export function resolveFamilyDelay({kind,unit,clock},team,foes,distance,cleanse,flinch,inReach,shift,lowerDefense){
 if(kind==='familySnack'){
   unit.snackReady=clock+100;
   healImprint(69,unit,unit,unit.max*percent(value(unit,69)),clock);
   if(value(unit,102)){
     const [friend]=nearestUnits(unit,team,distance);
     if(friend)healImprint(102,unit,friend,friend.max*.08,clock);
   }
 }else if(kind==='familyRegen'){
   healImprint(79,unit,unit,unit.max*percent(value(unit,79)),clock);
   unit.regenReady=clock+10;
 }else if(kind==='familyShell'){
   const pool=unit.shellPool;
   unit.shellPool=0;
   healImprint(138,unit,unit,pool/2,clock);
 }else if(kind==='familyUnlocked'){
   delete unit.skillLock;
   slowUnit(unit,clock,.2);
   emit(92,unit.skillLockOwner,unit,'control');
 }else if(kind==='familyCleanse'){
   unit.cleanseAt=clock;
   if(cleanse(unit,clock)){healImprint(86,unit,unit,unit.max*percent(value(unit,86)),clock);emit(86,unit,unit,'cleanse')}
 }else if(kind==='familyFriendCleanse'){
   const friend=team.filter(usable).filter(ally=>ally.ailment?.until>clock||ally.confusedUntil>clock||ally.flinchUntil>clock||ally.sleepUntil>clock)
     .sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];
   if(!friend){unit.friendCleanseDue=clock+2;return}
   unit.friendCleanseDue=clock+50;
   if(cleanse(friend,clock)){healImprint(120,unit,friend,friend.max*percent(value(unit,120)),clock);emit(120,unit,friend,'cleanse')}
 }else if(kind==='familyMelt'){
   delete unit.meltUntil;unit.view?.el.classList.remove('imprint-melt');
   const [friend]=nearestUnits(unit,team,distance),bonus=percent(value(unit,134));
   if(friend){shift(unit,friend,Math.max(0,distance(unit,friend)-24),{voluntary:true});healImprint(134,unit,friend,friend.max*bonus,clock)}
   healImprint(134,unit,unit,unit.max*bonus,clock);
 }else if(kind==='familyHunt'){
   unit.huntDue=clock+60;unit.huntUntil=clock+30;
   unit.ancientTarget=foes.filter(target=>usableTarget(target)&&inReach(unit,target)).sort((a,b)=>a.hp-b.hp)[0];
   if(unit.ancientTarget)emit(142,unit,unit.ancientTarget,'mark');
 }else if(kind==='familyGuard'){
   unit.guardDue=clock+60;
   const friend=team.filter(ally=>ally!==unit&&usable(ally)).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];
   if(friend){
     if(!friend.bodyGuard||friend.bodyGuard.until<=clock||value(unit,58)>friend.bodyGuard.ratio*100)friend.bodyGuard={owner:unit,until:clock+30,ratio:percent(value(unit,58))};
     emit(58,unit,friend,'shield');
   }
 }else if(kind==='familyVine'){
   const [friend]=nearestUnits(unit,team,distance);
   let stops=0;
   if(friend&&friend.hp<=friend.max*.5){
     for(const enemy of nearestUnits(friend,foes,distance).filter(foe=>distance(friend,foe)<=65)){
       if(rootUnit(enemy,value(unit,114),clock)){
         emit(114,unit,enemy,'control');
         if(++stops===2)break;
       }
     }
   }
   if(stops)healImprint(114,unit,friend,friend.max*.06*stops,clock);
   unit.vineDue=clock+(stops?80:5);
 }else if(kind==='familyMagnet'){
   unit.magnetDue=clock+60;
   const [main]=nearestUnits(unit,foes,distance).filter(foe=>inReach(unit,foe));
   if(main){
     const [neighbor]=nearestUnits(main,foes,distance).filter(foe=>distance(main,foe)<=50);
     shift(main,unit,value(unit,81));emit(81,unit,main,'control');
     if(neighbor){shift(neighbor,main,value(unit,81));emit(81,unit,neighbor,'control')}
     if((typeOf(main).includes('钢')||main.condition==='paralysis')&&!main.magnetDefDown){
       main.magnetDefDown=true;lowerDefense(main,clock,unit);
     }
   }
 }else if(kind==='familySurf'){
   unit.surfDue=clock+60;
   const friend=team.filter(usable).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];
   if(friend){
     for(const foe of nearestUnits(friend,foes,distance).filter(foe=>distance(friend,foe)<=65).slice(0,3)){
       shift(foe,friend,-25);emit(131,unit,foe,'control');
     }
     for(const ally of [...team].filter(ally=>usable(ally)&&distance(friend,ally)<=65).sort((a,b)=>distance(friend,a)-distance(friend,b)).slice(0,2)){
       waveWard(131,unit,ally,value(unit,131),clock,30);
     }
   }
 }else if(kind==='familyEcho'){
   unit.echoDue=clock+40;
   const foe=foes.filter(target=>inReach(unit,target)).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];
   if(foe){
     foe.echoMark={owner:unit,until:clock+30};
     emit(41,unit,foe,'mark');
   }
 }else if(kind==='familySnow'){
   unit.snowDue=clock+40;
   if(strongest(team,144)!==unit)return;
   for(const enemy of foes){slowUnit(enemy,clock,percent(value(unit,144)));emit(144,unit,enemy,'control')}
   if(!unit.snowFrozen){
     unit.snowFrozen=true;
     let frozen=0;
     for(const enemy of nearestUnits(unit,foes,distance)){
       if(!enemy.boss&&!typeOf(enemy).includes('冰')&&flinch(enemy,clock,10)){
         emit(144,unit,enemy,'freeze');
         if(++frozen===2)break;
       }
     }
   }
 }
}
export function downloadStats(actor){
 const interval=value(actor,137);
 if(!interval)return;
 if(actor.downloaded&&actor.downloadHits<interval)return;
 const current=actor.attackStage??0;
 actor.downloaded=true;actor.downloadHits=0;
 if(current<6){
   actor.attackStage=current+1;emit(137,actor,actor,'boost');
 }
}
export function familyOffenseAfterHit(hit,damage,previousHp){
 const {actor,target,clock,move}=hit;
 if(!usable(actor)||allied(actor,target)||hit.selfHit||hit.imprint||hit.dustBlocked||move.category==='变化')return;
 const basic=isBasicHit(hit);
 if(basic&&damage>0){
   if(value(actor,21))actor.peck={target,count:actor.peck?.target===target?(actor.peck.count+1)%2:1};
   if(value(actor,98)){
     actor.shellBreak={target,count:actor.shellBreak?.target===target?(actor.shellBreak.count+1)%3:1};
     if(!actor.shellBreak.count){target.shellMark={owner:actor,until:clock+30,bonus:value(actor,98)};emit(98,actor,target,'mark')}
   }
   if(value(actor,115))actor.parentHits=((actor.parentHits??0)+1)%3;
 }
 if(value(actor,137)&&damage>0){
   if(basic&&actor.downloaded)actor.downloadHits=(actor.downloadHits??0)+1;
   downloadStats(actor);
 }
 if(value(actor,133)&&typeOf(actor).includes(move.type)&&damage>0){
   if(hit.skill)actor.adaptBasicUntil=clock+30;
   if(basic){
     actor.adaptSkillUntil=clock+30;
     actor.adaptHits=((actor.adaptHits??0)+1)%3;
     if(!actor.adaptHits)actor.adaptSoloUntil=clock+30;
   }
 }
 if(basic&&damage>0&&value(actor,140)){
   if(previousHp<target.max*.5||actor.fossilUntil>clock){

     healImprint(140,actor,actor,damage*percent(value(actor,140)),clock,target);
   }
   if(!target.hp&&previousHp<target.max*.5)actor.fossilUntil=clock+30;
 }
}
export function directFamilyBonuses(actor,target,move,clock,skill,hasSkill,randomSecondary){
 let boost=1;
 const triggers=[];
 const add=(id,bonus)=>{boost*=1+percent(bonus);triggers.push(id)};
 const force=value(actor,32);
 if(force&&randomSecondary)add(32,force);
 const noGuard=value(actor,66);
 if(noGuard&&move.category==='伤害')add(66,noGuard);
 if(!skill&&actor.peck?.target===target&&actor.peck.count) add(21,value(actor,21));
 const shell=target.shellMark;
 if(shell&&allied(shell.owner,actor)&&shell.until>clock&&move.category==='伤害')add(98,shell.bonus);
 const echo=target.echoMark;
 const echoHit=echo?.until>clock&&allied(echo.owner,actor);
 const fire=Math.max(actor.flashFire??0,actor.sharedFire?.until>clock?actor.sharedFire.bonus:0);
 if(move.type==='火'&&fire)add(136,fire);
 if(!skill&&actor.huntUntil>clock&&actor.ancientTarget===target&&value(actor,142))add(142,value(actor,142));
 if((!skill&&move.category!=='变化'||punches.has(move.name))&&value(actor,107))add(107,value(actor,107));
 if(value(actor,133)&&typeOf(actor).includes(move.type)&&
    (hasSkill?(skill?actor.adaptSkillUntil:actor.adaptBasicUntil)>clock:!skill&&actor.adaptSoloUntil>clock))add(133,value(actor,133));
 return {boost,triggers,ignoreAccuracy:!!(noGuard||value(target,66)||echoHit),shell:triggers.includes(98)?shell:undefined};
}
function alertSpeed(unit,clock){
 return unit.alertUntil>clock?1+unit.alertStacks*percent(value(unit,84)):1;
}
export function watchNewTarget(actor,target,clock){
 if(!value(actor,84))return;
 const oldSpeed=alertSpeed(actor,clock);
 if(target!==actor.alertTarget){
   actor.alertTarget=target;
   actor.alertStacks=Math.min(2,(actor.alertUntil>clock?actor.alertStacks:0)+1);
   actor.alertUntil=clock+40;
   emit(84,actor,actor,'boost');
 }
 // 将本次普攻的间隔按实际剩余加速时间折算，跨过到期点后按原速完成。
 const speed=alertSpeed(actor,clock);
 const work=(actor.next-clock)*oldSpeed;
 actor.next=clock+work-Math.min(work/speed,Math.max(0,(actor.alertUntil??clock)-clock))*(speed-1);
}
export function sweepContactImprints(hit,contact,applyRoot){
 const {actor,target,clock}=hit;
 if(!usable(actor)||!usable(target)||allied(actor,target)||hit.imprint||hit.dustBlocked||hit.selfHit)return;
 const coil=value(target,23);
 if(coil&&contact&&clock>=(target.coilReady??0)&&applyRoot(actor,coil,clock)){
   target.coilReady=clock+60;
   emit(23,target,actor,'control');
 }
 const trap=value(actor,50);
 if(trap&&isBasicHit(hit)&&clock>=(actor.trapReady??0)&&applyRoot(target,trap,clock)){
   actor.trapReady=clock+60;emit(50,actor,target,'control');
 }
}
export function pickupGold(team){
 let owner;
 for(const unit of team)if(value(unit,52)>(owner?value(owner,52):0))owner=unit;
 if(!owner)return 0;
 emit(52,owner,owner,'reward');
 return value(owner,52);
}


export function rootUnit(target,seconds,clock){
 if(target.boss||typeOf(target).includes('飞行')||clock<(target.controlReady??0))return false;
 target.rootedUntil=Math.max(target.rootedUntil??0,clock+seconds*10);
 target.controlReady=target.rootedUntil+8;
 return true;
}

export function scaledImprintStrike(imprintId,actor,target,move,amount,clock){
 const power=Math.max(1,Math.round(amount));
 return {actor,target,id:actor.form??actor.id,move,skill:false,allied:!actor.enemy,
   base:0,item:power,moveDamage:0,amount:power,bonus:power,clock,imprint:true,imprintId};
}

export function standingCritBonus(unit,clock){
 return unit.hp>0&&clock-(unit.stationarySince??0)>=20?value(unit,83):0;
}
export function standingCrit(hit){
 const {actor,target,clock}=hit,chance=standingCritBonus(actor,clock);
 if(!chance||!isBasicHit(hit)||hit.fixedDamage||Math.random()*100>=chance)return;
 hit.standingCritical=true;
 emit(83,actor,target,'boost');
}


export function strongest(team,id){
 return team.reduce((owner,unit)=>usable(unit)&&value(unit,id)>(owner?value(owner,id):0)?unit:owner,null);
}

export function weatherAt(unit,clock){
 return unit?.familyWeather?.until>clock?unit.familyWeather.kind:null;
}

export function familyEvasion(unit,clock){
 const active=unit.sandUntil>clock||weatherAt(unit,clock)==='sand';
 return (unit.extraEvasion??0)+(active?value(unit,27):0);
}

export function leafSpeed(unit,clock){
 const leaves=value(unit,43);
 return leaves&&(clock<30||weatherAt(unit,clock)==='sun')?1+percent(leaves):1;
}
export function currentFamilyAttackRate(unit,clock,speed=leafSpeed(unit,clock)){
 const slowed=unit.familySlow?.until>clock?1-unit.familySlow.ratio:1;
 return speed*slowed*alertSpeed(unit,clock)*(unit.dreamSlowUntil>clock?.75:1);
}
export function familyAttackRate(unit,clock){
 const speed=leafSpeed(unit,clock);
 if(speed>1&&!unit.leavesActive)emit(43,unit,unit,'boost');
 unit.leavesActive=speed>1;
 return currentFamilyAttackRate(unit,clock,speed);
}

export function slowUnit(unit,clock,ratio){
 if(unit.familySlow?.until>clock&&unit.familySlow.ratio>ratio)return;
 const applies=!(unit.familySlow?.until>clock);
 unit.familySlow={until:clock+20,ratio};
 if(applies&&unit.next>clock)unit.next=clock+(unit.next-clock)/(1-ratio);
}

export function startFlashFire(owner,team,clock,distance,trigger){
 const bonus=value(owner,136);
 if(owner.flashFire||!bonus)return;
 owner.flashFire=bonus;
 emit(136,owner,owner,'shield',trigger);
 const [friend]=nearestUnits(owner,team,distance);
 if(friend){friend.sharedFire={bonus,until:clock+40};emit(136,owner,friend,'boost')}
}

export function familySkillTarget(hit){
 const {actor,target,skill,clock}=hit;
 if(!skill||!usable(target)||allied(actor,target)||!value(target,124)||target.dreamUsed)return;
 target.dreamUsed=true;
 target.dreamWard={pool:Math.round(target.max*percent(value(target,124))),until:clock+30};
 emit(124,target,target,'shield',actor);
}

export function familySkillCast(hit){
 const {move,actor,clock,skill}=hit,weather=actor.familyWeather;
 if(skill&&move.type==='火'&&weatherAt(actor,clock)==='sun'&&!weather.extended&&allied(actor,weather.owner)){
   weather.until+=weatherDuration(30,weather.participants());weather.extended=true;
   emit(37,weather.owner,weather.owner,'extend',actor);
 }
}


export function restoreWater(owner,team,clock,distance,trigger){
 if(clock<(owner.waterReady??0))return;
 owner.waterReady=clock+40;
 const healing=owner.max*percent(value(owner,60));
 const [friend]=nearestUnits(owner,team,distance);
 healImprint(60,owner,owner,healing,clock);
 if(friend)healImprint(60,owner,friend,healing,clock);
 if(trigger)emit(60,owner,owner,'shield',trigger);
}

export function chargeElectric(owner,clock,trigger){
 if(clock<(owner.electricReady??0))return;
 owner.electricReady=clock+10;
 owner.electricCharge=((owner.electricCharge??0)+1)%2;
 if(!owner.electricCharge)owner.dischargeUntil=clock+30;
 emit(125,owner,owner,'boost',trigger);
}

export function applyFamilyOnHit(hit,damage,team,foes,queue,createStrike,distance,positions,flinch,inflict,inReach){
 const {actor,target,clock,move}=hit;
 if(damage<=0||hit.imprint||hit.selfHit||hit.bloomHit||allied(actor,target)||move.category==='变化')return;
 const basic=isBasicHit(hit);
 const extra=(id,owner,enemy,type,category,power,name,status,chance)=>
   queue(createStrike(id,owner,enemy,type,category,power,clock,name,status,chance),target);

 const echo=target.echoMark;
 if(echo?.until>clock&&allied(echo.owner,actor)){

   if(echo.owner===actor){

     healImprint(41,actor,actor,damage*percent(value(actor,41)),clock);
   }
 }
 if(basic&&value(actor,111)&&!actor.rodFirst){
   actor.rodFirst=true;
   lightningWard(actor,team,distance,clock,target);
 }
 if(basic&&value(actor,60)){
   actor.waterHits=((actor.waterHits??0)+1)%4;
   if(!actor.waterHits)restoreWater(actor,team,clock,distance);
 }
 if(basic&&value(actor,88)&&usable(target)&&Math.random()*100<value(actor,88)&&flinch(target,clock,5)){
   emit(88,actor,target,'control');
   if(clock>=(actor.stenchReady??0)){
     const neighbors=nearestUnits(target,foes,distance).filter(enemy=>distance(target,enemy)<=45).slice(0,2);
     for(const enemy of neighbors){slowUnit(enemy,clock,.2);emit(88,actor,enemy,'control')}
     if(neighbors.length)actor.stenchReady=clock+40;
   }
 }
 if(basic&&actor.huntUntil>clock&&actor.ancientTarget===target){

   if(!usable(target)){
     const [next]=nearestUnits(actor,foes,distance).filter(foe=>inReach(actor,foe));
     if(next)extra(142,actor,next,move.type,move.category,Number(move.power)||40,'远古俯猎');
   }
 }
 if(basic&&value(actor,123)){
   const current=actor.sideBlade;
   const count=current?.target===target?(current.count+1)%2:1;
   actor.sideBlade={target,count};
   if(!count)actor.sideBladeUntil=clock+30;
   if(actor.sideBladeUntil>clock){
     const pivot=positions(target),source=positions(actor),x=(pivot.x-source.x)/2.5,y=pivot.y-source.y;
     const candidates=nearestUnits(target,foes,distance).filter(foe=>distance(target,foe)<=50);
     const flank=foe=>{const p=positions(foe);return Math.sign(x*(p.y-pivot.y)-y*(p.x-pivot.x)/2.5)};
     for(const side of [-1,1]){
       const enemy=candidates.find(foe=>flank(foe)===side);
       if(enemy)queue(scaledImprintStrike(123,actor,enemy,{...move,name:'疾风双刃'},hit.moveDamage*percent(value(actor,123)),clock),target);
     }
   }
 }
 if(basic&&value(actor,104)){
   actor.boneHits=((actor.boneHits??0)+1)%3;
   if(!actor.boneHits){
     const [from,to]=[target,actor].map(positions);
     const dx=(to.x-from.x)/2.5,dy=to.y-from.y,span=dx*dx+dy*dy;
     const returning=foes.filter(enemy=>enemy!==target&&usable(enemy)).map(enemy=>{
       const p=positions(enemy),x=(p.x-from.x)/2.5,y=p.y-from.y;
       const f=(x*dx+y*dy)/(span||1);
       return {enemy,f,width:Math.hypot(x-dx*f,y-dy*f)};
     }).filter(path=>path.f>0&&path.f<1&&path.width<=12).sort((a,b)=>a.f-b.f)[0];
     const victim=returning?.enemy??target;
     if(usable(victim)&&!typeOf(victim).includes('飞行')){
       const move={name:'骨棒回旋',type:'地面',category:'伤害',power:'—'};
       queue(scaledImprintStrike(104,actor,victim,move,effectiveAttack(actor)*percent(value(actor,104))/20,clock),target);
     }else emit(104,actor,target,'return-only',target);
   }
 }
 if(basic&&actor.dischargeUntil>clock){
   const partner=nearestUnits(target,foes,distance)[0];
   for(const enemy of [target,partner].filter(usableTarget))extra(125,actor,enemy,'电','伤害',value(actor,125),'蓄电');
 }
 const resonance=actor.familyResonance;
 if(resonance&&resonance.types.size<3&&!resonance.types.has(move.type)){
   resonance.types.add(move.type);
   for(const friend of team.filter(usable)){
     if(!healImprint(151,resonance.owner,friend,friend.max*.05,clock))emit(151,resonance.owner,friend,'boost');
   }
   if(resonance.types.size===3){
     for(const enemy of foes.filter(usable))extra(151,resonance.owner,enemy,move.type,'伤害',value(resonance.owner,151),'起源共鸣');
   }
 }
}
const usableTarget=unit=>unit&&usable(unit)&&!unit.meltUntil;

export function afterFamilySkill(hit,team,foes,queue,createStrike,distance){
 const {actor,clock}=hit;
 const thunder=strongest(team,145);
 if(thunder){
   thunder.thunderCasts=Math.min(3,(thunder.thunderCasts??0)+1);
   if(thunder.thunderCasts===3&&clock>=(thunder.thunderReady??0)){
     const main=foes.filter(usable).sort((a,b)=>b.hp/b.max-a.hp/a.max)[0];
     if(main){
       thunder.thunderCasts=0;
       thunder.thunderReady=clock+30;
       for(const enemy of [main,...nearestUnits(main,foes,distance).slice(0,2)]){
         queue(createStrike(145,thunder,enemy,'电','伤害',value(thunder,145),clock,'雷暴核心',enemy===main?'paralysis':null,30),main);
       }
     }
   }
 }
 const psychic=strongest(foes,150);
 if(psychic&&usable(actor)&&clock>=(actor.geneReady??0)){
   actor.geneReady=clock+40;
   queue(createStrike(150,psychic,actor,'超能力','伤害',4*value(psychic,150),clock,'基因念场'),actor);
 }
}


const weaknesses={
 一般:[],火:['草','冰','虫','钢'],水:['火','地面','岩石'],电:['水','飞行'],草:['水','地面','岩石'],
 冰:['草','地面','飞行','龙'],格斗:['一般','冰','岩石','恶','钢'],毒:['草','妖精'],
 地面:['火','电','毒','岩石','钢'],飞行:['草','格斗','虫'],超能力:['格斗','毒'],
 虫:['草','超能力','恶'],岩石:['火','冰','飞行','虫'],幽灵:['超能力','幽灵'],龙:['龙'],恶:['超能力','幽灵'],
 钢:['冰','岩石','妖精'],妖精:['格斗','龙','恶']
};
export function immuneToType(type,target){
 const types=typeOf(target);
 return ({一般:['幽灵'],格斗:['幽灵'],电:['地面'],地面:['飞行'],毒:['钢'],超能力:['恶'],幽灵:['一般'],龙:['妖精']}[type]??[]).some(name=>types.includes(name));
}
function isSuperEffective(type,target){
 const types=typeOf(target);
 const resistant=types.some(name=>(resistances[type]??[]).includes(name));
 return !resistant&&types.some(name=>(weaknesses[type]??[]).includes(name));
}
const resistances={
 火:['火','水','岩石','龙'],水:['水','草','龙'],电:['电','草','龙'],草:['火','草','毒','飞行','虫','龙','钢'],
 冰:['火','水','冰','钢'],格斗:['毒','飞行','超能力','虫','妖精'],毒:['毒','地面','岩石','幽灵'],
 地面:['草','虫'],飞行:['电','岩石','钢'],超能力:['超能力','钢'],虫:['火','格斗','毒','飞行','幽灵','钢','妖精'],
 岩石:['格斗','地面','钢'],幽灵:['恶'],龙:['钢'],恶:['格斗','恶','妖精'],钢:['火','水','电','钢'],妖精:['火','毒','钢']
};
export function waveWard(id,owner,target,bonus,clock,duration){
 const pool=Math.round(target.max*percent(bonus));
 if(pool>0&&(target.waveWard?.until<=clock||pool>(target.waveWard?.pool??0))){
   target.waveWard={owner,id,pool,until:clock+duration};
   emit(id,owner,target,'shield');
 }
}


export function redirectFamilyHit(hit,team,distance){
 const {actor,target,clock}=hit;
 if(hit.selfHit||hit.imprint||hit.areaAttack||hit.move.category==='变化'||allied(actor,target)||hit.amount<=0||hit.breaksImprints)return;
 const rod=hit.move.type==='电'?team.filter(unit=>unit!==target&&usable(unit)&&value(unit,111)&&distance(unit,target)<=90)
   .sort((a,b)=>distance(a,target)-distance(b,target))[0]:null;
 if(rod){
   hit.redirected=true;
   hit.target=rod;
   hit.amount=hit.moveDamage=hit.bonus=0;
   lightningWard(rod,team,distance,clock,target);
   emit(111,rod,rod,'shield',actor);
   return;
 }
 const guard=target.bodyGuard;
 if(!guard||!usable(guard.owner)||guard.until<=clock)return;

 hit.redirected=true;
 hit.target=guard.owner;
 hit.moveDamage=Math.round(hit.moveDamage*(1-guard.ratio));
 hit.bonus=Math.round(hit.bonus*(1-guard.ratio));
 hit.amount=hit.moveDamage+hit.bonus;
 emit(58,guard.owner,target,'shield',actor);
}

export function lightningWard(owner,team,distance,clock,trigger){
 if(clock<(owner.rodReady??0))return;
 const [friend]=nearestUnits(owner,team,distance);
 if(friend){owner.rodReady=clock+40;waveWard(111,owner,friend,value(owner,111),clock,50)}
}
