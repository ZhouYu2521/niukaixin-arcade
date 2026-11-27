import {speciesTypes} from './kanto/families.js';
import {imprintValue,immuneToType} from './forest-family-imprints.js?v=move-category-1';
import {effectiveDefense,effectiveAttack} from './forest-stats.js?v=move-category-1';

export const hasEnteredCombat = unit => !unit.entering||unit.bossInField===true;
export const skillTargetable = unit => unit?.hp>0&&hasEnteredCombat(unit)&&!unit.statue&&!unit.meltUntil&&!unit.skillHidden&&!unit.equipmentTransit;
export const positionDistance = (a,b) => Math.hypot((a.x-b.x)/2.5,a.y-b.y);
export function skillDirection(a,b,facing=1){
 const x=(b.x-a.x)/2.5,y=b.y-a.y,length=Math.hypot(x,y);
 return length?{x:x/length,y:y/length}:{x:facing,y:0};
}
export function offsetSkillPoint(point,direction,length){
 return {x:point.x+direction.x*length*2.5,y:point.y+direction.y*length};
}
export function withinSkillShape(point,origin,aim,direction,shape){
 if(shape.kind==='circle'||shape.kind==='ring')return positionDistance(point,shape.kind==='ring'?origin:aim)<=shape.radius;
 const x=(point.x-origin.x)/2.5,y=point.y-origin.y,along=x*direction.x+y*direction.y;
 if(shape.kind==='cone'){
   const radius=Math.hypot(x,y);
   return radius<=shape.length&&along>=radius*Math.cos(shape.angleDegrees*Math.PI/360);
 }
 if(shape.kind==='rays'){
   return [-25,0,25].some(angle=>{
     const theta=angle*Math.PI/180,c=Math.cos(theta),s=Math.sin(theta);
     return withinSkillShape(point,origin,aim,{x:direction.x*c-direction.y*s,y:direction.x*s+direction.y*c},
       {kind:'line',length:shape.length,width:21});
   });
 }
 return along>=0&&along<=shape.length&&Math.abs(x*direction.y-y*direction.x)<=shape.width/2;
}

const hardSleep=new Set([12,40,47,61,71,93,94,103,124,131]);
const powder=new Set([12,44,47,49,71,114]);
const voice=new Set([40,131]);
export function skillStatusEligible(unit,id,clock){
 if(!skillTargetable(unit))return false;
 const types=speciesTypes[unit.form??unit.id]??[];
 if(powder.has(id)&&(types.includes('草')||unit.powderImmune))return false;
 if(voice.has(id)&&unit.soundproof)return false;
 if(hardSleep.has(id))return !unit.boss&&!(unit.controlReady>clock||unit.sleepUntil>clock||unit.flinchUntil>clock);
 if([24,44,82,114].includes(id))return !unit.condition&&!types.includes('电')&&!imprintValue(unit,7)&&(id!==82||!immuneToType('电',unit));
 if(id===49)return !unit.condition&&!types.some(type=>type==='毒'||type==='钢');
 if(id===38)return !(unit.confusedUntil>clock||unit.sleepUntil>clock);
 return true;
}

const densest=new Set([3,9,12,18,24,28,44,49,51,59,101,103,117,121,128,139,141,144,146]);
const backRow=new Set([18,42,51,106,117,142]);
const current=new Set([5,6,15,24,30,68,85,87,94,99,105,107,115,123,125,126,130,135,136,137]);
const needsContact=new Set([33,75,78,80,83,89,122,151]);
const alwaysRearFirst=units=>units.some(u=>u.backRow)?units.filter(u=>u.backRow):units;
const ratio=unit=>unit.hp/unit.max;
export function skillTargets(id,spec,target,enemies,origin,aim,direction,position,clock,applyLimit=true){
 let shape=spec.shape;
 const available=enemies.filter(u=>skillTargetable(u)&&skillStatusEligible(u,id,clock));
 if(['self','team'].includes(shape.kind))return [target];
 if(['unit','chain'].includes(shape.kind)||shape.kind==='dash'&&(!shape.width||[15,42,106,119].includes(id)))
   return available.includes(target)?[target]:[];
 if(id===121)shape={...shape,kind:'rays'};
 if(id===107){
   if(!available.includes(target))return [];
   const cone=available.filter(u=>u!==target&&withinSkillShape(position(u),aim,aim,direction,shape));
   return [target,...cone.sort((a,b)=>positionDistance(aim,position(a))-positionDistance(aim,position(b)))].slice(0,spec.maxAffectedEnemies);
 }
 let hits=available.filter(u=>withinSkillShape(position(u),origin,aim,direction,shape));
 if(id===76||id===112)hits=hits.filter(u=>!immuneToType('地面',u));
 if(id===24)hits=hits.filter(u=>((u.view?.facing??(u.enemy?-1:1))*(origin.x-position(u).x))>=0);
 if(id===103||id===73)hits.sort((a,b)=>positionDistance(origin,position(a))-positionDistance(origin,position(b)));
 else hits.sort((a,b)=>Number(b===target)-Number(a===target)||positionDistance(origin,position(a))-positionDistance(origin,position(b)));
 return applyLimit?hits.slice(0,spec.maxAffectedEnemies??Infinity):hits;
}

export function chooseSkillAim(id,spec,actor,enemies,friends,currentTarget,clock,position,inBasicReach){
 const shape=spec.shape,origin=position(actor);
 const distance=u=>positionDistance(origin,position(u));
 const legal=enemies.filter(skillTargetable).sort((a,b)=>distance(a)-distance(b));
 const allies=friends.filter(u=>u!==actor&&skillTargetable(u));
 const front=actor.view?.facing??(actor.enemy?-1:1);
 const engaged=legal.some(u=>inBasicReach(actor,u));
 if(needsContact.has(id)&&!engaged)return;
 if(id===33&&(actor.critStage??0)>=3||id===80&&(actor.defenseStage??0)>=6&&!(actor.confusedUntil>clock)||
    id===83&&(actor.attackStage??0)>=6)return;
 if(id===8&&!allies.some(u=>(position(u).x-origin.x)*front<0)&&clock-(actor.lastHit??-Infinity)>10)return;
 if([11,14].includes(id)&&(!actor.receivedDirectHit||(actor.defenseStage??0)>=6))return;
 if(id===36&&((actor.lightScreenUntil??0)>clock||![actor,...allies].some(u=>clock-(u.lastHit??-Infinity)<=30)))return;
 if(id===64&&ratio(actor)>=.5||[101,110].includes(id)&&ratio(actor)>=.25||
    id===143&&(ratio(actor)>=.35||actor.restUsed))return;
 if(id===134&&(actor.defenseStage??0)>=6&&!allies.some(u=>u.hp<u.max&&distance(u)<=150))return;
 if(id===113){
   const ally=allies.filter(u=>ratio(u)<=.65&&distance(u)<=spec.castRange).sort((a,b)=>ratio(a)-ratio(b)||distance(a)-distance(b))[0];
   if(ally)return {target:ally,origin,aim:position(ally),direction:skillDirection(origin,position(ally),front)};
   return;
 }
 let aims=legal.filter(u=>(shape.kind==='self'||shape.kind==='team'||id===151?distance(u)<=(id===123?75:Infinity):
   distance(u)<=(shape.kind==='ring'?shape.radius:spec.castRange))&&skillStatusEligible(u,id,clock));
 if(id===2)aims=aims.filter(u=>!u.seed&&![1,2,3].includes(u.form??u.id)).sort((a,b)=>b.hp-a.hp);
 if(id===17){
   const rear=allies.filter(u=>(position(u).x-origin.x)*front<0);
   if(!rear.length)return;
   const gap=u=>Math.min(...rear.map(a=>positionDistance(position(a),position(u))));
   aims=aims.filter(u=>gap(u)<=75).sort((a,b)=>gap(a)-gap(b));
 }
 if(id===20)aims=aims.filter(u=>ratio(u)>.5).sort((a,b)=>b.hp-a.hp);
 if(id===42){
   const injuredRear=aims.filter(u=>u.backRow&&u.hp<u.max);
   if(injuredRear.length)aims=injuredRear;
 }else if(backRow.has(id))aims=alwaysRearFirst(aims);
 if(id===53){
   const strongestTarget=[actor,...allies].sort((a,b)=>effectiveAttack(b)-effectiveAttack(a))[0]?.combatTarget;
   aims.sort((a,b)=>Number(b===strongestTarget)-Number(a===strongestTarget));
 }
 if(id===55)aims=aims.filter(u=>!(u.skillLock>clock)&&(u.activeSkill&&!u.activeSkill.released||clock-(u.lastSkillAt??-Infinity)<=80&&u.skillReady-clock<=10));
 if(id===65)aims.sort((a,b)=>(a.defenseStage??0)-(b.defenseStage??0));
 if(id===71)aims=aims.filter(u=>(position(u).x-origin.x)*front>=0);
 if(id===82)aims.sort((a,b)=>b.speed-a.speed);
 if([93,108,119].includes(id))aims.reverse();
 if(id===97)aims=aims.filter(u=>u.sleepUntil>clock).sort((a,b)=>b.hp-a.hp);
 if(id===124)aims.sort((a,b)=>Number(Boolean(b.activeSkill))-Number(Boolean(a.activeSkill)));
 if(id===142)aims.sort((a,b)=>ratio(a)-ratio(b));
 if(id===150)aims.sort((a,b)=>effectiveDefense(b)-effectiveDefense(a));
 if(current.has(id))aims.sort((a,b)=>Number(b===currentTarget)-Number(a===currentTarget));
 if(!aims.length)return;
 const result=target=>{
   const aim=position(target),direction=skillDirection(origin,aim,front);
   return {target,origin,aim,direction};
 };
 if(!densest.has(id))return result(aims[0]);
 let best,bestCount=0;
 for(const target of aims){
   const plan=result(target);
   const count=skillTargets(id,spec,target,legal,origin,plan.aim,plan.direction,position,clock,false).length;
   if(count>bestCount){best=plan;bestCount=count}
 }
 return best;
}
