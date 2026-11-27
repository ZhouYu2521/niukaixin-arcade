import {healBattleUnit} from './forest-shields.js?v=move-category-1';
// Recruit traits use the original catalog. The forest has no promotion roll.
const rarityWeights={common:70,rare:25,legend:5};

function weighted(entries,weight,random){
 let roll=random()*entries.reduce((sum,entry)=>sum+weight(entry),0);
 for(const entry of entries){
   roll-=weight(entry);
   if(roll<=0)return entry;
 }
 return entries.at(-1);
}

export function createTraitPool(catalog,upgrades){
 const recruit=Object.values(catalog).filter(def=>
   def.source!=='Promotion'&&
   (def.initiallyUnlocked!==false||upgrades.isUnlockNodeOwned('trait',def.id)));
 return function rollTrait(grade,random=Math.random,excluded){
   const pool=recruit.filter(def=>(!excluded||!excluded.has(def.id))&&(!def.permittedGrades||def.permittedGrades[grade]));
   const rarities=Object.keys(rarityWeights).filter(rarity=>pool.some(def=>def.rarity===rarity));
   const rarity=weighted(rarities,key=>rarityWeights[key],random);
   const bucket=pool.filter(def=>def.rarity===rarity);
   const def=bucket[Math.floor(random()*bucket.length)];
   if(!def)return null;
   const variant=weighted(Object.keys(def.variants),key=>def.variants[key].chance??def.variants[key].weight??1,random);
   return {id:def.id,variant};
 };
}

// Older units get one stable roll. Their slot only participates in the first migration.
export function legacyTraitRandom(runId,slot){
 let seed=2166136261;
 for(const char of runId+':'+slot)seed=Math.imul(seed^char.charCodeAt(0),16777619);
 return ()=>{
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   return seed/4294967296;
 };
}

export function traitValue(trait,definitions,field='value'){
 const raw=definitions[trait?.id]?.variants[trait.variant]?.[field];
 return Number(String(raw).match(/[+-]?\d+(?:\.\d+)?/)?.[0]??0);
}

export function traitText(trait,definition){
 const effect=definition.variantEffects[trait.variant]??definition.effect;
 if(trait.id==='23'){
   const count=trait.adjustments??0;
   return effect.split('\n')[0]+'\n累计 {atk.png} +'+Math.floor(count/2)+'% · '+count%2+' / 2';
 }
 if(trait.id==='24'){
   const count=trait.kills??0;
   return effect.split('\n')[0]+'\n普通攻击伤害 +'+Math.floor(count/10)+'% · '+count%10+' / 10';
 }
 return effect;
}

export function traitBase(unit,definitions){
 const {trait}=unit;
 const value=traitValue(trait,definitions)/100;
 if(trait?.id==='02')unit.max=unit.hp=Math.round(unit.max*(1+value));
 if(trait?.id==='03')unit.delay/=1+value;
 if(trait?.id==='08')unit.incomingTraitMultiplier=1+traitValue(trait,definitions,'dmgTaken')/100;
}

export function attackTraitMultiplier(actor,target,{wave,clock,skill,living,team,definitions,enemies}){
 const {trait}=actor;
 const value=traitValue(trait,definitions)/100;
 switch(trait?.id){
   case '01':
   case '08': return 1+value;
   case '04': return actor.firstHitUsed?1:1+value;
   case '05': return enemies?.length===1?1+value:1;
   case '09': return 1+value*(1-actor.hp/actor.max);
   case '10': return 1+value*Math.min(5,Math.floor(clock/20));
   case '11': return 1+value*(team.length-living.length);
   case '20': return wave%10===5?1+value:1;
   case '21': return wave%10===0?1+value:1;
   case '23': return 1+Math.floor((trait.adjustments??0)/2)/100;
   case '24': return skill?1:1+Math.floor((trait.kills??0)/10)/100;
   case '27': return !skill&&target.condition?1+value:1;
   default: return 1;
 }
}

export function recordTraitKill(actor,clock,definitions){
 const {trait}=actor;
 const value=traitValue(trait,definitions);
 switch(trait?.id){
   case '06':
     actor.hasteUntil=clock+50;
     break;
   case '16': {
     if((actor.recoveryUses??0)>=3)break;
     actor.recoveryUses=(actor.recoveryUses??0)+1;
     const healed=healBattleUnit(actor,Math.max(1,Math.round(actor.max*value/100)),clock,actor,'击杀回复');
     return {healed};
   }
   case '24': trait.kills=(trait.kills??0)+1;break;
   case '31': return {coins:value};
 }
 return {};
}
