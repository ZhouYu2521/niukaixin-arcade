// Chapter one teaches one new threat at a time before mixing familiar roles.
// One additional street-entry pipe per wave: 4 / 4 / 4 / 5 / 5 / 5; Boss remains extra.
export const CHAPTER_ONE_ENCOUNTERS=[
 [
  ['pipe','pipe','pipe'],['pipe','pipe','dual'],['pipe','gunner','pipe'],
  ['shield','pipe','dual','pipe'],['charger','pipe','pipe','pipe'],['shield','dual','gunner','pipe'],
 ],[
  ['pipe','gunner','pipe'],['drone','pipe','dual'],['bomber','pipe','pipe'],
  ['shield','bomber','dual','pipe'],['drone','gunner','pipe','dual'],['bomber','drone','shield','pipe'],
 ],[
  ['hook','pipe','pipe'],['hammer','pipe','shield'],['hook','gunner','dual'],
  ['hammer','bomber','pipe','dual'],['shield','hook','drone','pipe'],['hammer','hook','gunner','dual'],
 ],[
  ['repair','shield','pipe'],['repair','hammer','dual'],['hook','drone','shield'],
  ['repair','bomber','pipe','dual'],['charger','hammer','shield','gunner'],['shield','gunner','pipe','pipe'],
 ],
].map(waves=>waves.map(types=>[...types,'pipe']));

// Text is for the encounter HUD; type lists also support previews and AI policy.
// "introduced" marks the first encounter with a role, not a new art/clip approval.
export const CHAPTER_ONE_WAVE_BRIEFS=[
 [
  {theme:'街巷试刀',objective:'观察钢管起手，纵向错开后反击。',priority:'先处理靠近自己的打手，保留身后退路。',priorityTypes:['pipe'],introduced:['pipe']},
  {theme:'侧翼来客',objective:'识别双刀切入与连续追斩。',priority:'留意绕到上下侧的双刀，避开第一段后再反击。',priorityTypes:['dual'],introduced:['dual']},
  {theme:'第一条火线',objective:'看清枪手锁线，换纵深接近后排。',priority:'避开瞄准线，优先压制枪手。',priorityTypes:['gunner'],introduced:['gunner']},
  {theme:'盾后破绽',objective:'避开盾牌正面，利用出招后的空当。',priority:'先防双刀切入，再绕开盾卫处理打手。',priorityTypes:['dual','pipe'],introduced:['shield']},
  {theme:'冲撞试炼',objective:'识别壮汉冲撞预警，换纵深让开路线。',priority:'先离开冲撞路线，等冲势结束再追击。',priorityTypes:['charger'],introduced:['charger']},
  {theme:'巷口封锁',objective:'在盾卫与双刀压力下拆解熟悉的枪线。',priority:'错开双刀切入时机，切入后排压制枪手。',priorityTypes:['gunner','dual'],introduced:[]},
 ],[
  {theme:'穿过橱窗火线',objective:'复习换纵深接近枪手。',priority:'先压制枪手，再清理近身打手。',priorityTypes:['gunner'],introduced:[]},
  {theme:'巡航散射',objective:'观察无人机侧移与扇形弹道间隙。',priority:'避开散射后接近无人机，同时留意双刀。',priorityTypes:['drone','dual'],introduced:['drone']},
  {theme:'落点教学',objective:'观察手雷弧线、落点与爆炸延迟。',priority:'先离开落点，再追击投弹手。',priorityTypes:['bomber'],introduced:['bomber']},
  {theme:'盾后投弹',objective:'绕开前排，避免在盾前被手雷封住。',priority:'优先压制投弹手，双刀切入时及时让位。',priorityTypes:['bomber','dual'],introduced:[]},
  {theme:'双线火力',objective:'分别识别枪手锁线和无人机散射。',priority:'逐个压制后排，不在两条火线之间停留。',priorityTypes:['gunner','drone'],introduced:[]},
  {theme:'橱窗清场',objective:'在区域封锁与巡航火力之间选择进攻路线。',priority:'先清投弹手，再处理无人机与盾卫。',priorityTypes:['bomber','drone'],introduced:[]},
 ],[
  {theme:'链条警戒线',objective:'观察抛钩方向，错开纵深避免被拉近。',priority:'先躲钩，再趁链钩回收时接近。',priorityTypes:['hook'],introduced:['hook']},
  {theme:'重锤落点',objective:'区分横扫范围与延迟震地。',priority:'离开落点后反击重锤，不在盾前停留。',priorityTypes:['hammer'],introduced:['hammer']},
  {theme:'牵制与追击',objective:'避开抛钩后再处理枪线与双刀。',priority:'链钩起手时先避让，空当中压制枪手。',priorityTypes:['hook','gunner'],introduced:[]},
  {theme:'交错落点',objective:'分辨重锤近身范围与手雷远程落点。',priority:'优先压制投弹手，保持与重锤的距离。',priorityTypes:['bomber','hammer'],introduced:[]},
  {theme:'盾阵中的链条',objective:'在盾牌保护与无人机火线中识别控制威胁。',priority:'先避开链钩，再找无人机的侧面空当。',priorityTypes:['hook','drone'],introduced:[]},
  {theme:'路口破围',objective:'逐次化解拉人、重击与后排射击。',priority:'优先解除链钩控制，利用重锤收势压制枪手。',priorityTypes:['hook','gunner'],introduced:[]},
 ],[
  {theme:'维修链路',objective:'识别维修光束，理解支援单位的作用。',priority:'绕开盾卫优先打断维修，减少反复消耗。',priorityTypes:['repair'],introduced:['repair']},
  {theme:'重装续航',objective:'在双刀干扰下切断重锤的治疗。',priority:'先处理维修，重锤起手时离开范围。',priorityTypes:['repair','dual'],introduced:[]},
  {theme:'门岗控制',objective:'避开拉人后，找准穿过盾阵的时机。',priority:'先压制链钩，再切入无人机。',priorityTypes:['hook','drone'],introduced:[]},
  {theme:'后勤火网',objective:'辨认治疗与投弹的不同支援效果。',priority:'抓住空当切断维修，再压制投弹手。',priorityTypes:['repair','bomber'],introduced:[]},
  {theme:'重装门禁',objective:'逐次避开冲撞和震地，利用重装收势。',priority:'冲撞先让路，再趁重锤收势压制枪手。',priorityTypes:['gunner','charger'],introduced:[]},
  {theme:'铁拳的护卫',objective:'清理护卫，为铁拳战留出走位空间。',priority:'优先处理枪手与打手，观察铁拳起手后再进攻。',priorityTypes:['gunner','pipe'],introduced:[]},
 ],
];

export function waveBrief(stage,wave){return CHAPTER_ONE_WAVE_BRIEFS[stage]?.[wave]??null;}
export function waveEnemies(stage,wave){
 if(stage<4)return CHAPTER_ONE_ENCOUNTERS[stage][wave];
 const chapter=Math.floor(stage/4),types=[[],['gunner','hammer','bomber','repair'],['drone','hook','dual','gunner'],['shield','hammer','hook','charger']][chapter];
 return Array.from({length:3+Math.min(3,chapter)+(wave>2?1:0)},(_,i)=>types[(i+wave+stage)%types.length]);
}
export function enemySpawnPoint(type,index,base){
 const back=['gunner','drone','bomber','repair'].includes(type);
 // Front ranks leave room for players to enter the sector; rear ranks remain
 // inside this sector's 1720px combat boundary, including the final map sector.
 const localX=Math.min(1580,(back?1110:type==='hook'?850:640)+index*(back?120:140));
 const lanes=back?[550,620,585]:[585,550,620];
 return {x:Math.max(base+500,Math.min(base+localX,base+1580,12000)),y:lanes[index%lanes.length]};
}
export function encounterActors(stage,existing=[]){
 const types=Array.from({length:6},(_,wave)=>waveEnemies(stage,wave)).flat();
 const boss={3:'tiequan',7:'kuangju',11:'hammer',15:'shield'}[stage];
 return [...new Set([...types,...existing,...(boss?[boss]:[])])];
}
