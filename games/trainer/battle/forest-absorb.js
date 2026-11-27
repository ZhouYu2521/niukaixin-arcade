import {families} from './kanto/families.js';
import {imprintPreview} from './kanto/imprint-preview.js?v=dragon-recruit-grade-1';
import {imprintSlotCapacity} from './pokemon-panel-data.js?v=dragon-recruit-grade-1';

export const absorbGradeBonuses=Object.freeze({normal:4,advanced:8,rare:12,special:12,legendary:16,prism:20});

export function evolvedSpecies(base,level,chosenForm){
 let species=base;
 while(true){
   const next=families[species].next;
   if(!next||level<next[0])return species;
   const targets=next.slice(1);
   species=targets.includes(chosenForm)?chosenForm:targets[0];
 }
}

const legacySources={7:132,9:25,28:63,39:149,50:77,51:16,61:147,65:1,66:4,67:7};
const legacyNames={7:'柔软',9:'静电',28:'同步',39:'精神力',50:'逃跑',51:'锐利目光',61:'蜕皮',65:'茂盛',66:'猛火',67:'激流'};
export function migrateImprints(slots){
 for(const [slot,imprint] of Object.entries(slots)){
   if(!imprint)continue;
   const current=imprintPreview[imprint.id];
   if(current){
     if(imprint.rarity!==current.rarity)slots[slot]={...imprint,rarity:current.rarity};
     continue;
   }
   if(!legacySources[imprint.id])continue;
   if(!imprint.sourceSpecies&&imprint.name!==legacyNames[imprint.id])continue;
   const sourceSpecies=imprint.sourceSpecies??legacySources[imprint.id];
   const signature=families[sourceSpecies]?.imprint;
   if(signature)slots[slot]={...imprint,...signature,sourceSpecies,rarity:imprintPreview[signature.id].rarity};
 }
 return slots;
}

export function imprintPortrait(imprint){
 const species=imprint.sourceSpecies??Object.keys(families).find(id=>String(families[id].imprint.id)===String(imprint.id));
 return species?'../atlas/sprites/'+species+'.png':null;
}

export function absorbChoices(recipient,offering,traitBonus){
 const signature=families[offering.id].imprint;
 const imprint={...signature,sourceSpecies:offering.id,level:1,rarity:imprintPreview[signature.id].rarity};
 const capacity=imprintSlotCapacity(recipient);
 const slots=recipient.imprints;
 const inheritedLevels=Math.max(0,offering.level-1);
 const levels=inheritedLevels+(absorbGradeBonuses[offering.grade]??absorbGradeBonuses.normal)+traitBonus;
 const same=Object.keys(slots).find(i=>slots[i]&&String(slots[i].id)===String(imprint.id));
 const choices=[];
 const set=(action,slot,value,label)=>choices.push({action,slot,label,levels,levelAfter:recipient.level+levels,slots:{...slots,[slot]:value}});
 if(same && (slots[same].level??1)<(slots[same].maxLevel??5)){
   const upgraded={...slots[same],id:imprint.id,level:Number(slots[same].level??1)+1};
   set('upgrade',Number(same),upgraded,`升级「${imprint.name}」至 Lv.${upgraded.level}`);
   return choices;
 }
 if(!same){
   for(let i=1;i<=capacity;i++){
     if(!slots[i]){
       set('insert',i,imprint,`装入第 ${i} 槽 · ${imprint.name} Lv.1`);
     }
   }
   if(choices.length)return choices;
   for(let i=1;i<=capacity;i++)set('replace',i,imprint,`用「${imprint.name}」替换第 ${i} 槽的「${slots[i].name}」`);
 }
 const bonus={normal:1,advanced:2,rare:3,special:3,legendary:5,prism:8}[imprint.rarity];
 choices.push({action:'convert',label:`转化「${imprint.name}」额外 +${bonus} 级`,levels:levels+bonus,levelAfter:recipient.level+levels+bonus,slots});
 return choices;
}
