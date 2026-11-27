// Both panels report the level bonuses captured before traits and combat modifiers.
export function growthInfo(){
 const anchor=document.createElement('span');anchor.className='absorb-growth-info';
 anchor.tabIndex=0;anchor.setAttribute('aria-label','等级成长');
 const icon=new Image();icon.alt='';icon.src='../original/src/sprites/icons/sloticons/statinfo.png';
 const tip=document.createElement('span');tip.className='growth-values';tip.setAttribute('role','tooltip');
 for(const label of ['血量','攻击与防御','攻速']){
   const row=document.createElement('span'),value=document.createElement('b');
   row.append(label,value);tip.append(row);
 }
 anchor.append(icon,tip);
 let last;
 return {anchor,show(growth){
   anchor.hidden=!growth;
   if(!growth||growth===last)return;
   last=growth;
   tip.querySelectorAll('b').forEach((el,i)=>{el.textContent='+'+Number(growth[i].toFixed(1))+'%'});
 }};
}
