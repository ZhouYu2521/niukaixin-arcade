import {branchMove} from './forest-branch-catalog.js';
import {positionDistance,skillTargetable} from './forest-skill-targets.js';
import {effectiveAttack} from './forest-stats.js';

export function resetPressure(actor){
 delete actor.pressureTarget;
 delete actor.pressureComboTarget;
 actor.pressureHits=0;
 actor.pressurePrimed=false;
}
export function pressureTarget(actor,enemies,position){
 const eligible=unit=>skillTargetable(unit)&&positionDistance(position(actor),position(unit))<=145;
 if(enemies.includes(actor.pressureTarget)&&eligible(actor.pressureTarget))return actor.pressureTarget;
 let best;
 for(const unit of enemies){
   if(!eligible(unit))continue;
   if(!best||effectiveAttack(unit)>effectiveAttack(best))best=unit;
 }
 actor.pressureTarget=best;
 if(best!==actor.pressureComboTarget){actor.pressureComboTarget=undefined;actor.pressureHits=0;}
 return best;
}
// Query on release, so an interrupted windup neither spends nor extends a cooldown.
export function pressureCastFactor(caster,allies,opponents,position){
 for(const owner of opponents){
   if(skillTargetable(owner)&&branchMove(owner,'trait')?.key==='p150-a-trait'&&pressureTarget(owner,allies,position)===caster){
     owner.onPressureCooldown?.(caster);
     return 1.3;
   }
 }
 return 1;
}
export function aimPressureBasic(actor,target){
 if(actor.pressureComboTarget===target)return;
 actor.pressureComboTarget=target;
 actor.pressureHits=0;
}
export function pressureBasicImpact(actor,target){
 aimPressureBasic(actor,target);
 actor.pressureHits++;
 if(actor.pressureHits<3&&!actor.pressurePrimed)return false;
 actor.pressureHits=0;
 actor.pressurePrimed=false;
 return true;
}
export function releasePsystrike(hit,clock,pulse,schedule){
 const {actor,target}=hit;
 const cut=(time,power,final=false)=>{
   if(!skillTargetable(actor)||!skillTargetable(target))return;
   const part=pulse(hit,target,time,{power,pierceShield:true});
   if(final&&part?.damageDealt>0&&target.hp<=0)actor.pressurePrimed=true;
 };
 cut(clock,25);
 schedule(clock,2,time=>cut(time,30),actor);
 schedule(clock,4,time=>cut(time,45,true),actor);
 actor.skillSequenceUntil=Math.max(actor.skillSequenceUntil??0,clock+4);
}
