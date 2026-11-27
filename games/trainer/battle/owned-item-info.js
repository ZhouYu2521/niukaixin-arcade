import {richDescription} from './forest-rewards.js?v=move-category-1';
import {originalShopDescriptionPlan,originalShopDescriptionWheel,originalShopWrapText} from './original-shop-description.js';

export function createOwnedItemInfo(board){
 const clip=document.createElement('aside'),sheet=document.createElement('div');
 const name=document.createElement('b'),body=document.createElement('div'),text=document.createElement('div');
 clip.id='owned-item-info';clip.setAttribute('role','tooltip');clip.hidden=true;
 sheet.className='owned-info-sheet';name.className='owned-info-name';body.className='owned-info-body';
 body.append(text);sheet.append(name,body);clip.append(sheet);board.append(clip);
 let y=-360,v=0,frame=0,last=0,owner,key,scroll,options;
 const ctx=document.createElement('canvas').getContext('2d');
 function measure(str){
   return str.split(/(\{\w+\.png\})/).reduce((w,part)=>w+(part.startsWith('{')?10:ctx.measureText(part).width),0);
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function draw(now){
   const target=owner?0:-360;
   const dt=Math.min(1/30,(now-last)/1000);last=now;
   v=Math.max(-2000,Math.min(2000,v+((target-y)*90-14*v)*dt));y+=v*dt;
   if(reduced.matches||(Math.abs(v)<.02&&Math.abs(target-y)<.5)){y=target;v=0}
   sheet.style.transform='translateY('+Math.round(y)+'px)';
   if(options){
     const plan=originalShopDescriptionPlan(scroll,{...options,now:now/1000});
     scroll=plan.state;
     text.style.transform='translateY(-'+scroll.offset+'px)';
     text.style.opacity=scroll.alpha;
   }
   const autoScroll=owner&&scroll?.overflow&&!reduced.matches&&scroll.manualOffset===undefined;
   frame=(y!==target||v||autoScroll)?requestAnimationFrame(draw):0;
   if(!frame&&!owner){clip.hidden=true;key=undefined}
 }
 function animate(){if(!frame){last=performance.now();draw(last)}}
 function hide(immediate=false){
   owner?.removeAttribute('aria-describedby');owner=undefined;
   if(immediate){cancelAnimationFrame(frame);frame=0;y=-360;v=0;clip.hidden=true;key=undefined}
   else if(!clip.hidden)animate();
 }
 board.addEventListener('wheel',event=>{
   if(owner&&originalShopDescriptionWheel(scroll,-Math.sign(event.deltaY))){
     event.preventDefault();animate();
   }
 },{passive:false});
 return {hide,show(button,def){
   if(owner!==button)owner?.removeAttribute('aria-describedby');
   owner=button;button.setAttribute('aria-describedby',clip.id);
   const identity=def.id+':'+def.level;
   clip.hidden=false;
   if(identity!==key){
     key=identity;name.textContent=def.zhName;name.dataset.rarity=def.rarity;
     const font=getComputedStyle(body);ctx.font=font.fontWeight+' '+font.fontSize+' '+font.fontFamily;
     options={key,text:def.zhEffects[def.level-1],font:ctx.font,fontHeight:10,width:95,height:80,
       lineGapPx:5,scale:1,wrap:(str,width)=>originalShopWrapText(str,width,measure,true)};
     scroll=originalShopDescriptionPlan(undefined,{...options,now:performance.now()/1000}).state;
     if(reduced.matches)scroll.manualOffset=0;
     text.replaceChildren(...scroll.lines.map(line=>{
       const row=document.createElement('div');
       row.append(richDescription(line,true,def.effectTermColors?.zh));return row;
     }));
   }
   animate();
 }};
}
