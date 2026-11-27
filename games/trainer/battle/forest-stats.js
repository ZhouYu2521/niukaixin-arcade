// Battle stages run from -6 to +6. Negative stages use the reciprocal scale.
export function stageRatio(stage=0){
  return stage>=0?(2+stage)/2:2/(2-stage);
}
export function effectiveAttack(unit){
  return unit.attack*stageRatio(unit.attackStage)*(unit.condition==='burn' ? .5 : 1);
}
export function effectiveDefense(unit){
  return unit.defense*stageRatio(unit.defenseStage);
}
export function attackInterval(unit,haste=1){
  return unit.delay*(unit.stringInterval||1)/(unit.campaignMarsh?.85:1)/(stageRatio(unit.speedStage)*haste*(unit.condition==='paralysis' ? .75 : 1));
}
export function raiseSpeed(unit,levels,clock){
  const before=stageRatio(unit.speedStage);
  unit.speedStage=Math.max(-6,Math.min(6,(unit.speedStage||0)+levels));
  if(unit.next>clock)unit.next=clock+(unit.next-clock)*before/stageRatio(unit.speedStage);
}

// Clock units are tenths of a second. The burst cycle starts with the first basic attack.
export function rapidReloadUntil(unit,clock){
  if(unit.rapidStart===undefined)return clock;
  const cycle=unit.rapidBurst+unit.rapidReload;
  const elapsed=Math.max(0,clock-unit.rapidStart);
  const lap=Math.floor((elapsed+1e-8)/cycle);
  return elapsed-lap*cycle+1e-8>=unit.rapidBurst?unit.rapidStart+(lap+1)*cycle:clock;
}

export const damageKeys=['normal','item','special','imprintDamage'];
export function recordItemDamage(unit,label,amount){
 if(!(amount>0))return;
 unit.item=(unit.item??0)+amount;
 const sources=unit.itemDamageBy??={};
 sources[label]=(sources[label]??0)+amount;
}
export function totalBattleDamage(unit){
 return damageKeys.reduce((sum,key)=>sum+(unit[key]??0),0);
}
