import {effectiveAttack,effectiveDefense} from './forest-stats.js?v=move-category-1';

export const enemyReferenceDefense=100;
const powerToDamage=.15; // 40 power, 100 attack and 100 defense produce a 3 HP hit.
export const defenseDamageFraction=defense=>enemyReferenceDefense/(enemyReferenceDefense+defense);

export function moveDamage(move,actor,target,multiplier=1,segments){
  if(move.category==='变化')return 0;
  if(move.power==='使用者等级')return actor.level??1;
  if(move.power==='当前生命的 ½')return Math.max(1,Math.floor(target.boss?Math.min(target.hp/2,target.max*.06):target.hp/2));
  if(move.power==='固定 40')return 40;
  if(move.power==='所受伤害 × 2')return Math.round(actor.counter.stored*2*multiplier);
  if(move.power==='等级浮动'){
    const level=actor.level??1;
    return Math.max(1,Math.round(Math.floor(level*(50+Math.floor(Math.random()*101))/100)*multiplier));
  }
  const attack=move.name==='扑击'?effectiveDefense(actor):effectiveAttack(actor);
  const defense=effectiveDefense(target);
  const power=segments?Number(String(move.power).split(' ')[0])*segments:Number(move.power);
  if(!Number.isFinite(power))return 0;
  return Math.max(1,Math.round(power*attack/(enemyReferenceDefense+defense)*powerToDamage*multiplier));
}
