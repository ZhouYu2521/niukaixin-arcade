// Enemy actions executed by the battlefield outside the Pokémon move catalog.
const actions={
 'Howl Orc':['咆哮',80,44,3,3],
 'Orc Berserker':['旋转挥斧',32,60,2,5],
 'Orc Arch Shaman':['落地符文',56,160,0,6],
 'Grimwolf Orc':['召唤灰狼',0,0,0,5],
};
export function copiedEnemySkill(id,template){
 const row=actions[id];
 if(!row||!template)return;
 const [name,power,reach,limit,cooldownSeconds]=row;
 const summon=id==='Grimwolf Orc',rune=id==='Orc Arch Shaman';
 return {...template,name,enemyAction:id,copyLimit:limit,cooldownSeconds,power:power?String(power):'—',
   category:power?'伤害':'变化',type:'无属性',reach:summon?'自身':rune?'远程':'近身范围',rangeMode:summon?'self':rune?'projectile':'area',castRange:reach,
   geometry:{self:summon,rule:summon?'self':'nearest',team:'敌方',cast:reach,area:rune?38:undefined}};
}
