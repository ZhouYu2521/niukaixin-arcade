// Forest clocks use tenths of a second. Samples are immutable snapshots,
// independent of the source's health, later stage changes and reinforcement waves.
import {branchMove} from './forest-branch-catalog.js';
import {battleMoves} from './forest-enemies.js?v=move-category-1';
import {effectiveAttack} from './forest-stats.js?v=move-category-1';
import {skillTargetable} from './forest-skill-targets.js?v=move-category-1';

export function recordCloneSamples(team,enemies){
 const owners=team.filter(u=>!u.mewtwoSample&&u.hp>0&&branchMove(u,'trait')?.key==='p150-b-trait');
 if(!owners.length)return;
 let best;
 for(const unit of enemies){
   if(unit.hp<=0||unit.statue)continue;
   const id=unit.form??unit.id,move=branchMove(unit,'basic')??battleMoves(id)?.[0];
   if(!move)continue;
   const attack=effectiveAttack(unit);
   if(!best||attack>best.attack)best={id,name:unit.name,attack,
     move:Object.freeze({...move}),level:unit.level??1};
 }
 if(best)for(const owner of owners)owner.mewtwoSample=Object.freeze(best);
}

export function createCloneLab(world,{position,spawn,follow,attack,land,remove,impact,advanceFx,clearFx}){
 const projections=new Map();
 const observed=new WeakSet();
 function point(owner){
   const base=position(owner),facing=owner.view?.facing??1;
   return {x:base.x-facing*44,y:base.y-5};
 }
 function open(clock=0){
   for(const owner of world.team){
     if(projections.has(owner)||!owner.mewtwoSample||!skillTargetable(owner))continue;
     const sample=owner.mewtwoSample;
     const shadow={...sample,owner,attack:.8*sample.attack,position:point(owner),hp:1,max:1,normal:0,special:0,item:0,kills:0,
       killRecord:owner.killRecord,enemy:false,clone:true,swings:new Set()};
     projections.set(owner,shadow);spawn(shadow,owner,clock);
   }
 }
 function basicLanded(hit){
   const c=projections.get(hit.actor);
   if(!c||!skillTargetable(c.owner)||observed.has(hit)||hit.skill||hit.imprint||hit.branchSecondary||hit.selfHit||
     hit.missed||hit.immune||hit.dustBlocked||hit.branchBlocked||hit.move?.key!=='p150-b-basic'||!world.foes.includes(hit.target))return;
   observed.add(hit);
   const native=attack(c,hit.target,hit.clock),delay=hit.sampleFollowMs;
   let animation=native;
   if(delay>0){
     const duration=delay+native.duration*(1-native.contact),contact=delay/duration;
     animation={duration,contact,finish:native.finish,draw(p){
       const nativeProgress=p<=contact?p/contact*native.contact:native.contact+(p-contact)/(1-contact)*(1-native.contact);
       native.draw(nativeProgress);
     }};
   }
   c.swings.add({target:hit.target,at:hit.clock,animation,settled:false});animation.draw(0);
 }
 function dispose(owner,c){for(const action of c.swings)action.animation.finish();remove(c);projections.delete(owner);}
 function advance(clock){
   for(const [owner,c] of projections){
     if(owner.hp<=0){dispose(owner,c);continue;}
     c.position=point(owner);follow(c,owner,clock);
     for(const action of c.swings){
       const {animation,target,at}=action,p=Math.min(1,Math.max(0,(clock-at)*100/animation.duration));
       animation.draw(p);
       if(!action.settled&&p+1e-9>=animation.contact){
         action.settled=true;
         if(skillTargetable(target)){
           const atImpact=at+animation.duration*animation.contact/100;
           const recipient=land(c,target,atImpact);
           if(recipient)impact?.(recipient,atImpact);
         }
       }
       if(p>=1){animation.finish();c.swings.delete(action);}
     }
   }
   advanceFx?.(clock);
 }
 function clear(){for(const [owner,c] of projections)dispose(owner,c);clearFx?.();}
 return {open,basicLanded,advance,clear};
}
