import {imprintPreview,formatImprintText} from './kanto/imprint-preview.js?v=move-category-1';

let serial=0;
export function imprintDescription(data,level=1){
 return data?formatImprintText(data.description,data.values[level-1],level):'';
}

export function showSlotDetail(row,imprint,legacy){
 const level=imprint?.level??1,data=imprintPreview[imprint?.id];
 const rule=data?.description??legacy?.levels?.[level];
 let detail=row.querySelector('.slot-detail');
 if(!rule){
   if(detail){detail.remove();row.removeAttribute('aria-describedby');row.removeAttribute('tabindex')}
   return;
 }
 if(!detail){
   detail=document.createElement('span');detail.className='slot-detail';
   detail.id='imprint-detail-'+(++serial);detail.setAttribute('role','tooltip');
   row.tabIndex=0;row.setAttribute('aria-describedby',detail.id);row.append(detail);
 }
 const description=data?imprintDescription(data,level):rule;
 if(detail.textContent!==description)detail.textContent=description;
}
