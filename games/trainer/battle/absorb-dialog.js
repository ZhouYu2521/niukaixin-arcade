import {showSlotDetail,imprintDescription} from './imprint-detail.js?v=move-category-1';
import {growthInfo} from './absorb-growth-info.js?v=attack-labels-1';
import {setImprintSlot} from './imprint-slot.js';
import {imprintPortrait} from './forest-absorb.js?v=move-category-1';
import {imprintSlotCapacity} from './pokemon-panel-data.js?v=dragon-recruit-grade-1';
import {families} from './kanto/families.js';
import {imprintPreview} from './kanto/imprint-preview.js?v=dragon-recruit-grade-1';

export function drawAbsorbDialog(body,recipient,offering,protectedUnit,options,definitions,reward,apply,cancel){
 const create=(tag,parent,text)=>{
   const el=document.createElement(tag);parent.append(el);
   if(text)el.textContent=text;
   return el;
 };
 let pending=false;
 function button(parent,label,action){
   const el=create('button',parent,label);el.type='button';
   el.onclick=()=>{
     if(pending)return;
     pending=true;el.classList.add('chosen');
     setTimeout(()=>{if(el.isConnected&&el.closest('dialog')?.open)action()},150);
   };
   return el;
 }
 const summary=create('div',body);summary.className='absorb-recipient';
 const title=create('h2',summary,recipient.name);
 title.prepend(Object.assign(document.createElement('img'),{src:'../atlas/sprites/'+recipient.id+'.png',alt:''}));
 const growth=create('strong',summary);
 const preview=option=>{
   growth.textContent='Lv.'+recipient.level+' → '+option.levelAfter;
   growth.title='本次成长 +'+option.levels+' 级';
 };
 preview(options[0]);
 const info=growthInfo();info.show(recipient.levelGrowth);summary.append(info.anchor);
 const lock=create('img',summary);lock.className='absorb-protection-status';
 lock.alt=lock.title=protectedUnit?'已开启吞噬保护':'未开启吞噬保护';
 lock.src='../original/src/sprites/icons/sloticons/'+(protectedUnit?'absorblock':'absorbunlock')+'.png';
 const list=create('ol',body);
 const capacity=imprintSlotCapacity(recipient);
 list.setAttribute('aria-label','刻印槽，'+capacity+' 槽');
 const iconDir='../original/src/sprites/background/button/';
 for(let slot=1;slot<=5;slot++){
   const row=create('li',list),it=recipient.imprints[slot],available=slot<=capacity;
   const option=options.find(o=>o.slot===slot);
   row.dataset.available=String(available);
   if(available&&it){
     setImprintSlot(row,it.rarity);
     const src=it.icon?'../original/'+it.icon:imprintPortrait(it);
     if(src){const image=create('img',row);image.alt='';image.src=src}
     showSlotDetail(row,it,definitions[it.id]);
   }
   create('span',row,it?it.name+' '+(['I','II','III','IV','V'][(it.level??1)-1]??it.level):available?'空':'锁定');
   if(option){
     const art={insert:'imprintconfirm',upgrade:'imprintupgrade',replace:'imprintchange'}[option.action];
     const el=button(row,'',()=>apply(option));el.title=option.label;el.setAttribute('aria-label',option.label);
     el.style.backgroundImage='url("'+iconDir+art+'.png")';
   }
 }
 const side=create('section',body),signature=families[offering.id].imprint;
 const data=imprintPreview[signature.id];
 const card=create('article',side);
 setImprintSlot(card,data?.rarity??offering.grade);
 create('small',card,'刻印');
 const face=create('img',card);face.alt='';face.src='../atlas/sprites/'+offering.id+'.png';
 create('b',card,signature.name+' I');
 if(data){
   create('p',side,imprintDescription(data)).className='absorb-imprint-rule';
 }
 if(reward)create('p',side,reward);
 const convert=options.find(o=>o.action==='convert');
 if(convert){
   const el=button(side,'转换为成长 · Lv. '+convert.levelAfter,()=>apply(convert));
   el.title=convert.label;
   for(const event of ['pointerenter','focus'])el.addEventListener(event,()=>preview(convert));
   for(const event of ['pointerleave','blur'])el.addEventListener(event,()=>preview(options[0]));
 }
 button(side,'取消',cancel);
}
