import {moves} from './pokemon-panel-data.js?v=dragon-recruit-grade-1';
import {traitText} from './forest-traits.js?v=move-category-1';
import {effectiveAttack,attackInterval} from './forest-stats.js?v=move-category-1';

function image(src){
 const img=document.createElement('img');img.alt='';img.src=src;return img;
}
export function stoneCandidateFace(button,unit,grade,trait,index){
 const card=document.createElement('span');card.className='stone-face';
 button.style.setProperty('--entry-delay',index*400+'ms');button.append(card);
 const portrait=document.createElement('span');portrait.className='stone-portrait';
 portrait.dataset.grade=unit.grade;portrait.style.backgroundImage='url(kanto/'+unit.id+'.png)';
 const name=document.createElement('b');name.textContent=unit.name;
 const rarity=document.createElement('small');rarity.textContent=grade;
 const stats=document.createElement('span');stats.className='stone-preview';
 const basic=moves[unit.id][0];
 const values=[['hp','血量',Math.round(unit.max)],['atk','攻击',Math.round(effectiveAttack(unit))],
   ['aspd','攻速',Math.round(600/attackInterval(unit))+' 次/分'],
   ['dist','射程',basic.castRange?Math.round(basic.castRange):basic.reach]];
 for(const [key,label,value] of values){
   const icon=image('../original/src/sprites/icons/tooltip/'+key+'.png');
   icon.alt=label;const number=document.createElement('span');number.textContent=value;
   stats.append(icon,number);
 }
 card.append(portrait,name,rarity,stats);
 if(trait){
   const mark=document.createElement('span');mark.className='stone-trait';
   const tip=document.createElement('span');tip.className='stone-trait-tip';
   tip.textContent=trait.name+'\n'+traitText(unit.trait,trait).replace(/\{(\w+)\.png\}/g,(_,key)=>({atk:'攻击',aspd:'攻速',hp:'血量',dist:'射程',gold:'金币',essence:'水晶'}[key]??key));
   mark.append(image('../original/'+trait.icon),tip);card.append(mark);
 }
}
