import {originalShopDescriptionPlan,originalShopDescriptionWheel,originalShopWrapText} from './original-shop-description.js';
import {richDescription,description} from './forest-rewards.js?v=move-category-1';

export function storeDescription(scene,viewport){
 const ctx=document.createElement('canvas').getContext('2d');
 const states=new WeakMap();
 let entry,options,frame,lastPaint;
 function clear(){
   cancelAnimationFrame(frame);entry=options=lastPaint=undefined;
   viewport.removeAttribute('aria-label');viewport.style.removeProperty('opacity');viewport.replaceChildren();
 }
 function draw(){
   if(!entry||!viewport.isConnected||!scene.closest('dialog[open]'))return;
   const now=performance.now()/1000;
   const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
   if(!options.width){
     const box=getComputedStyle(viewport);
     options.width=Math.max(1,viewport.clientWidth*10/parseFloat(box.fontSize));
   }
   const plan=originalShopDescriptionPlan(states.get(entry),{...options,now,typeCharsPerSec:reduced?0:70});
   const state=plan.state;states.set(entry,state);
   if(reduced&&state.manualOffset===undefined)originalShopDescriptionWheel(state,1);
   const signature=JSON.stringify(plan.lines);
   if(signature!==lastPaint){
     viewport.replaceChildren(...plan.lines.map(line=>{
       const row=document.createElement('span');row.className='shop-effect-line';
       row.style.top=line.y/10+'em';row.append(richDescription(line.text,true,options.termColors));return row;
     }));
     lastPaint=signature;
   }
   viewport.style.opacity=plan.alpha;
   if(!reduced&&(state.overflow?state.manualOffset===undefined:now-state.started<state.revealDelay+.06))frame=requestAnimationFrame(draw);
 }
 scene.addEventListener('wheel',event=>{
   if(entry&&originalShopDescriptionWheel(states.get(entry),-Math.sign(event.deltaY))){
     event.preventDefault();cancelAnimationFrame(frame);draw();
   }
 },{passive:false});
 return {clear,show(record,raw,termColors){
   clear();
   if(matchMedia('(max-width:650px) and (orientation:portrait)').matches){
     viewport.append(richDescription(raw,true,termColors));return;
   }
   entry=record;
   const style=getComputedStyle(scene);ctx.font='650 10px '+style.fontFamily;
   const measure=s=>s.split(/(\{\w+\.png\})/).reduce((w,p)=>w+(p.startsWith('{')?10:ctx.measureText(p).width),0);
   options={termColors,key:raw,text:raw,font:ctx.font,fontHeight:10,height:60,lineGapPx:5,
     wrap:(s,w)=>originalShopWrapText(s,w,measure,true)};
   viewport.style.opacity=1;viewport.setAttribute('aria-label',description(raw));frame=requestAnimationFrame(draw);
 }};
}
