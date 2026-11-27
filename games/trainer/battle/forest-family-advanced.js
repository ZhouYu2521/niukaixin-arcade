import {healBattleUnit} from './forest-shields.js?v=move-category-1';
import {punches,imprintValue as value,emit,healImprint,weatherAt,allied,isBasicHit,usable,nearestUnits,percent,scaledImprintStrike,immuneToType,slowUnit} from './forest-family-imprints.js?v=move-category-1';


const contacts=new Set(['body','dash','reach']);
const asleep=(target,clock)=>target.sleepUntil>clock;
const available=target=>usable(target)&&!target.meltUntil;
function count(unit,key,limit){
  unit[key]=((unit[key]??0)+1)%limit;
  return unit[key];
}
export function sleep(target,seconds,clock){
  if(!available(target)||target.boss||asleep(target,clock)||clock<(target.controlReady??0))return false;
  target.beforeSleep=target.next;
  target.sleepUntil=clock+seconds*10;
  target.sleepOrder=(target.statusOrder??0)+1;
  target.statusOrder=target.sleepOrder;
  target.next=Math.max(target.next,target.sleepUntil);
  target.controlReady=target.sleepUntil+8;
  target.onBerryStatus?.('sleep',clock);
  return true;
}
function wake(target,clock){
  if(target.next===target.sleepUntil)target.next=Math.max(clock,target.beforeSleep);
  delete target.sleepUntil;
  delete target.restSleep;
}
export function clearSleep(target,clock){
  wake(target,clock);
}

export function advancedStrikeBonus(hit){
  const {actor,target,clock,move,skill}=hit;
  if(move.category==='变化')return;
  let multiplier=1;
  const marks=[];
  const boost=(id,ratio,owner=actor)=>{
    multiplier*=1+ratio;marks.push({id,owner});
  };
  const weakness=target.eyeMark;
  if(weakness?.until>clock&&allied(weakness.owner,actor)&&!immuneToType(move.type,target)){
    hit.ignoreEvasion=true;
    hit.family??={};
    hit.family.ignoreAccuracy=true;
    hit.weakness=weakness;
    hit.forcedCritical=true;
    boost(48,percent(weakness.bonus),weakness.owner);
  }
  if(isBasicHit(hit)){
    if(target.sniperMark?.until>clock&&target.sniperMark.owner!==actor&&allied(target.sniperMark.owner,actor)){
      hit.sniperMark=target.sniperMark;
      hit.extraCrit=.25;
    }
    if(value(actor,118)&&(actor.currentUntil>clock||(clock>=60&&clock%60<30))){
      hit.currentDash=contacts.has(move.rangeMode);
      boost(118,percent(value(actor,118)));
    }
    if(value(actor,106)&&actor.springUntil>clock){
      hit.springKick=true;boost(106,.2);
    }
  }
  if(multiplier!==1){
    hit.moveDamage=Math.round(hit.moveDamage*multiplier);
    hit.amount=hit.moveDamage+hit.bonus;
  }
  hit.advancedBoosts=marks;
}

export function beforeAdvancedImpact(hit){
 const {actor,target,clock}=hit;
 if(!hit.imprint&&!hit.selfHit&&!allied(actor,target)&&hit.move.category!=='变化'&&value(actor,96)&&asleep(target,clock)){
   hit.dreamTargetHp=target.hp;
 }
 if(hit.imprint||!hit.amount)return;
 if(hit.currentDash){
   emit(118,actor,target,'control');
 }
}

export function performAdvancedDash(hit,shift){
 if(!hit.currentDash)return;

 shift(hit.actor,hit.target,50,hit.clock,{voluntary:true,gap:18});
}

export function settleAdvancedCritical(hit){
 const {actor,target}=hit;
 if(!hit.amount||hit.fixedDamage||hit.imprint||hit.selfHit||hit.move.category==='变化')return;
 let critical=hit.forcedCritical||hit.standingCritical||hit.naturalCritical;
 if(hit.extraCrit&&Math.random()<hit.extraCrit)critical=true;

 if(!critical)return;
 hit.critical=true;
 const baseMultiple=hit.naturalCritical?1:1.5;
 hit.moveDamage=Math.floor(hit.moveDamage*baseMultiple*(1+percent(value(actor,116))));
 hit.amount=hit.moveDamage+hit.bonus;
}

export function advancedEffects(hit,damage,team,foes,ops){
 const {actor,target,clock,move}=hit,{distance,positions,queue,createStrike,inflict,contact,shift,lowerAttack,interrupt,addZone}=ops;
 if(damage>0&&hit.dreamTargetHp>0){
   healImprint(96,actor,actor,Math.min(damage,hit.dreamTargetHp)*percent(value(actor,96)),clock,target);
 }
 if(hit.imprint||hit.selfHit||hit.bloomHit||hit.dustBlocked||allied(actor,target)||move.category==='变化')return;
 const positive=damage>0;
 const basic=isBasicHit(hit);
 const extra=(id,owner,enemy,type,category,power,name,status,chance)=>
   queue(createStrike(id,owner,enemy,type,category,power,clock,name,status,chance),target);
 const wasAsleep=asleep(target,clock);
 if(positive){
   for(const {id,owner} of hit.advancedBoosts??[])emit(id,owner,target,'boost',actor);

   if(target.hp>0&&asleep(target,clock)&&!target.restSleep){
     clearSleep(target,clock);
   }
   if(target.tongueMark?.until>clock&&target.tongueMark.friend===actor){
     const {owner}=target.tongueMark;

     healImprint(108,owner,actor,actor.max*percent(value(owner,108)),clock);
   }
 }
 if(basic&&positive&&value(actor,96)&&available(target)&&!wasAsleep){
   const old=actor.dreamChain;
   const n=old?.target===target?old.n+1:1;
   actor.dreamChain={target,n:n%3};
   if(n===3&&clock>=(actor.sleepByEnemy?.get(target)??0)&&sleep(target,1,clock)){
     (actor.sleepByEnemy??=new Map()).set(target,clock+80);
     emit(96,actor,target,'control');
   }
 }
 if(contact&&available(actor)&&available(target)&&value(target,46)&&clock>=(target.sporeReady?.get(actor)??0)){
   (target.sporeReady??=new Map()).set(actor,clock+40);
   if(Math.random()*100<value(target,46)){
     const kind=['poison','paralysis','sleep'][Math.floor(Math.random()*3)];
     const success=kind==='sleep'?sleep(actor,1,clock):inflict(target,actor,kind,clock,false,true,false,46);
     if(success)emit(46,target,actor,kind==='poison'?'poison':'control');
   }
 }
 if(contact&&available(target)&&value(target,126)&&Math.random()*100<value(target,126)&&inflict(target,actor,'burn',clock,false,true,false,126)){
   emit(126,target,actor,'burn');
 }
 if(positive&&hit.springKick){

   shift(target,actor,-value(actor,106),clock);emit(106,actor,target,'control');
 }
 if(basic&&positive&&value(actor,128)&&actor.bullUntil>clock){

   const from=positions(target);
   shift(target,actor,-25,clock);emit(128,actor,target,'control');
   const to=positions(target),dx=(to.x-from.x)/2.5,dy=to.y-from.y,sq=dx*dx+dy*dy;
   if(sq>0){
     const collision=foes.filter(foe=>foe!==target&&available(foe)).map(foe=>{
       const p=positions(foe),x=(p.x-from.x)/2.5,y=p.y-from.y;
       const f=Math.max(0,Math.min(1,(x*dx+y*dy)/sq));
       return {foe,f,gap:Math.hypot(x-f*dx,y-f*dy)};
     }).filter(path=>path.gap<=12).sort((a,b)=>a.f-b.f)[0];
     if(collision){
       for(const foe of [target,collision.foe])extra(128,actor,foe,'一般','伤害',value(actor,128),'怒牛冲阵');
     }
   }
 }
 if(basic&&positive&&value(actor,108)&&!count(actor,'tongueHits',3)&&available(target)){
   const pull=()=>{
     if(!available(target)||!usable(actor))return;
     shift(target,actor,50,clock,{gap:21});
     const [friend]=nearestUnits(actor,team,distance);
     if(friend)target.tongueMark={owner:actor,friend,until:clock+40};
   };
   if(actor.onImprintFx)actor.onImprintFx(108,actor,target,target,'control',pull);
   else pull();
 }
 if(basic&&positive&&actor.defiantUntil>clock){

   if(interrupt(target,clock))emit(56,actor,target,'control');
 }
 if(hit.punchInterrupt&&positive&&interrupt(target,clock))emit(107,actor,target,'control');
 if(hit.critical&&positive&&value(actor,116)){
   emit(116,actor,target,'boost');
   const from=positions(actor),to=positions(target);
   const behind=nearestUnits(target,foes,distance).find(foe=>{
     const p=positions(foe);
     return distance(target,foe)<=60&&(p.x-to.x)*(to.x-from.x)/(2.5*2.5)+(p.y-to.y)*(to.y-from.y)>0;
   });
   if(behind){behind.sniperMark={owner:actor,until:clock+30};emit(116,actor,behind,'mark')}
 }
 if(positive&&value(actor,72)&&(basic&&!count(actor,'mistHits',3)||hit.skill)&&clock>=(actor.mistReady??0)){
   actor.mistReady=clock+60;
   addZone({kind:'poison',actor,position:positions(target),until:clock+30,seen:new Set()});
 }
 if(basic&&hit.relayCharge){
   const {power}=hit.relayCharge;
   if(available(target))extra(135,actor,target,'电','伤害',power,'电荷接力');
   if(target.condition==='paralysis'){
     const [next]=nearestUnits(target,foes,distance).filter(foe=>distance(target,foe)<=45);
     if(next)extra(135,actor,next,'电','伤害',power/2,'电荷接力');
   }
 }
 if(positive&&value(actor,90)&&!hit.secondarySegment){
   const old=actor.multiChain;
   const n=hit.segments>1?hit.segments:basic?(old?.target===target?old.n:0)+1:0;
   actor.multiChain=hit.segments>1?null:{target,n:n%3};
   if(n>=3){
     const [neighbor]=nearestUnits(target,foes,distance);
     if(neighbor)extra(90,actor,neighbor,'冰','伤害',value(actor,90),'连续攻击');
   }
 }
 if(available(target)&&target.flinchUntil>clock&&target.flinchStarted===clock&&value(actor,129)){
   const rank=value(actor,129)-2,limit=rank>=4?3:1;
   const affected=actor.intimidatedByFlinch??=new Set();
   if(affected.size<limit&&!affected.has(target)){
     affected.add(target);lowerAttack(target,clock,actor);emit(129,actor,target,'control');
     if(rank>=2)slowUnit(target,clock,.2);
   }
 }
}

export function advancedAttackCast(hit,team,distance){
 const {actor,target,clock,skill,move}=hit;
 if((isBasicHit(hit)||punches.has(move.name))&&value(actor,107))hit.punchInterrupt=!count(actor,'punches',3);
 if(skill||move.category==='变化')return;
 if(value(actor,48)&&!count(actor,'eyesHits',3)){
   target.eyeMark={owner:actor,bonus:value(actor,48),until:clock+40};
   emit(48,actor,target,'mark');
 }
 if(value(actor,135)&&!count(actor,'relayHits',3)){
   const [friend]=nearestUnits(actor,team,distance);
   if(friend){friend.relayCharge={owner:actor,power:value(actor,135),until:clock+30};emit(135,actor,friend,'boost')}
 }
}

export function advancedAttackEnded(hit,team,foes,distance,inReach){
 const {actor,clock,skill,move}=hit;
 if(skill||move.category==='变化'||!usable(actor))return;
 if(value(actor,39)){
   actor.songHits=Math.min(4,(actor.songHits??0)+1);
   if(actor.songHits===4){
     const listener=nearestUnits(actor,foes,distance).filter(enemy=>inReach(actor,enemy))
       .find(enemy=>sleep(enemy,value(actor,39),clock));
     if(listener){actor.songHits=0;emit(39,actor,listener,'control')}
   }
 }
}

export function statusFamilyEffects(actor,target,kind,clock,team,foes,distance,queue,createStrike,charge){
 if(kind==='paralysis'){
   for(const unit of team.filter(unit=>usable(unit)&&value(unit,125)))charge(unit,clock,actor);
 }
 if(kind==='burn'){
   const owner=team.find(unit=>usable(unit)&&value(unit,126)&&clock>=(unit.flameReady??0));
   if(target.flameImprintBurned)return;
   target.flameImprintBurned=true;
   if(!owner)return;
   owner.flameReady=clock+50;
   const targets=[target,...nearestUnits(target,foes,distance).filter(foe=>distance(target,foe)<=50)].slice(0,3);
   for(const enemy of targets){
     if(available(enemy))queue(createStrike(126,owner,enemy,'火','伤害',50,clock,'火焰之躯'),target);
   }
 }
}

export function tryHeldBerry(unit,team,clock,distance,status){
 const kind=unit.heldBerry;
 if(!kind||!usable(unit))return false;
 if(kind==='sitrus-berry'){
   if(status||unit.hp/unit.max>.35)return false;
 }else if(kind==='lum-berry'){
   if(status==='sleep'&&unit.sleepUntil>clock)clearSleep(unit,clock);
   else if(status==='confusion'&&unit.confusedUntil>clock)delete unit.confusedUntil;
   else if(['burn','poison','paralysis'].includes(status)&&unit.condition===status){
     delete unit.condition;
     delete unit.ailment;
   }else return false;
 }else return false;
 unit.heldBerry=null;
 unit.berryEaten=kind;
 if(kind==='sitrus-berry')healBattleUnit(unit,Math.round(unit.max*.2),clock,unit,'文柚果');
 if(value(unit,102)){
   const [friend]=nearestUnits(unit,team,distance);
   if(friend)healImprint(102,unit,friend,friend.max*.08,clock);
 }
 return true;
}

export function finishHeldBerry(unit,clock){
 if(!unit.berryEaten||!value(unit,102)||unit.heldBerry)return;
 const chance=Math.min(100,value(unit,102)+(weatherAt(unit,clock)==='sun'?20:0));
 if(Math.random()*100<chance){
   unit.heldBerry=unit.berryEaten;
   emit(102,unit,unit,'reward');
 }
}
