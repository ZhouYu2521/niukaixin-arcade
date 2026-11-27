import {originalItemTotalPrice} from './OriginalShop.js';
import {originalShopFundsCounter,originalShopFundsPriceColor,originalShopFundsLabel} from './original-shop-funds.js';
import {icon,description,richDescription} from './forest-rewards.js?v=move-category-1';
import {paintStoreSlot,bindStoreSlotHover} from './store-slot.js?v=shop-frame-1';
import {storeDescription} from './store-description.js?v=shop-counter-2';
export function showStore(root,{state,balance,shop,teamCap,total,phase,atlas,item,activateOnPress,close,commit}){
 const make=(tag,cls,text)=>{
   const el=document.createElement(tag);
   if(cls)el.className=cls;
   if(text!==undefined)el.textContent=text;
   return el;
 };
 const button=(label,cls,action)=>{
   const el=make('button',cls);
   el.type='button';el.title=label;el.setAttribute('aria-label',label);el.onclick=action;
   return el;
 };
 const picture=(src)=>{const img=make('img');img.src='forest/'+src;img.alt='';return img};
 const scene=make('div','shop-scene');scene.tabIndex=-1;scene.autofocus=true;
 root.append(scene);
 const hud=make('div','shop-hud');
 const stats=['金币','生命','队伍','水晶','波次','首领'];
 const values=stats.map((label,i)=>{
   const el=make('span','resource r'+i);
   const caption=make('small','mobile-caption',label);
   const value=make('b');el.append(caption,value);hud.append(el);return value;
 });
 const title=make('h2','shop-name'),info=make('div','shop-info');
 const descriptionNode=make('p'), status=make('small','shop-status');
 status.setAttribute('role','status');
 info.append(descriptionNode,status);
 const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
 const inventory=make('div','shop-inventory');inventory.setAttribute('role','group');inventory.setAttribute('aria-label','已持有装备');
 const shelf=make('div','shop-shelf');
 scene.append(hud,title,info,shelf,inventory);
 const effects=storeDescription(scene,descriptionNode);
 const touchLayout=matchMedia('(pointer:coarse), (max-width:650px) and (orientation:portrait)');
 let selected=touchLayout.matches?-1:shop.offers.findIndex((def,i)=>def&&!shop.shopPurchased.has(i+1));
 let bagOpen=false,previewOnly=false;
 const confirmBuy=button('确认购买','buy',()=>purchase());
 function clearPreview(){previewOnly=false;confirmBuy.remove()}
 const slots=Array.from({length:3},(_,i)=>{
   const inspect=()=>{if(!shop.deleteMode&&!shop.shopPurchased.has(i+1)&&(selected!==i||bagOpen||title.textContent!==shop.offers[i]?.zhName)){selected=i;bagOpen=false;refresh()}};
   const card=button('商品','stock slot',event=>{
     if(shop.deleteMode)return;
     selected=i;bagOpen=false;
     previewOnly=event.pointerType==='touch'||event.pointerType==='pen'||touchLayout.matches;
     if(previewOnly)refresh();else purchase();
   });
   function leave(){
     if(selected!==i||previewOnly)return;
     selected=-1;card.setAttribute('aria-pressed','false');drawInfo();
   }
   bindStoreSlotHover(card,inspect,leave);
   card.addEventListener('pointerdown',e=>{previewOnly=e.pointerType==='touch'||e.pointerType==='pen'},{capture:true});
   card.onfocus=()=>{if(matchMedia('(pointer:coarse)').matches)previewOnly=true;inspect()};
   activateOnPress(card);
   shelf.append(card);return card;
 });
 const control=(label,file,act)=>{
   const b=button(label,'stock slot',act),caption=make('b','slot-label',label);
   const face=make('span','stock-face');face.append(picture(file),caption);b.append(face);
   b.dataset.slotKind=label==='回收'?'delete':'reroll';
   bindStoreSlotHover(b);paintStoreSlot(b);activateOnPress(b);shelf.append(b);return caption;
 };
 const recycle=control('回收','../../original/src/sprites/icons/relics icon/item icons/00 delete.png',()=>{
   clearPreview();selected=-1;shop.toggleDelete();bagOpen=false;refresh();
 });
 const reroll=control('刷新','../../original/src/sprites/icons/relics icon/item icons/00 reroll.png',()=>{
   clearPreview();selected=-1;const result=shop.reroll();commit();refresh(result.ok?'货架已刷新':shop.deleteMode?'请先退出回收':'水晶不足');
   if(result.reason==='funds')deny(reroll.closest('button'),'水晶不足');
 });
 reroll.closest('button').dataset.shopReroll='';
 const side=make('div','shop-tools');
 for(const [label,icon,action] of [['进化图鉴','book',atlas],['查看背包','bag',()=>{clearPreview();selected=-1;bagOpen=!bagOpen;shop.deleteMode=false;refresh()}],['关闭商店','close',close]]){
   const el=button(label,'tool '+icon,action);
   if(icon==='close'){
     const cross=make('i','report-cross');cross.setAttribute('aria-hidden','true');el.append(cross);
   }else{
     const glyph=make('img');glyph.alt='';
     glyph.src='../atlas/item-icons/'+(icon==='book'?'pal-pad':'loot-sack')+'.png';el.append(glyph);
   }
   side.append(el);
 }
 const badge=make('b','bag-badge');side.children[1].append(badge);scene.append(side);
 function purchase(){
   if(bagOpen)return;
   const def=shop.offers[selected];if(!def)return;
   const denied=unavailable(def);if(denied){refresh(denied);deny(slots[selected],denied);return}
   const fresh=!shop.owned(def);
   const result=shop.buy(selected+1);commit();
   refresh(result.ok?(fresh?'已购入':'已升级')+def.zhName:'当前无法购买');
   if(result.ok&&fresh&&motion()){
     const face=inventory.lastElementChild.firstElementChild;
     face.animate([{translate:'0 -8.04cqw'},{translate:'0 0'}],{duration:700,easing:'cubic-bezier(.3333,1,.6667,1)'});
   }
 }
 function unavailable(def){
   if(shop.shopPurchased.has(selected+1))return '已售罄';
   if(!shop.owned(def)&&shop.inventory.length+state.bag.length>=shop.capacity)return '背包已满';
   if(shop.maxed(def))return '已满级';
   return state.crystals<shop.price(def).price?'水晶不足':'';
 }
 let denialFrame,previousPrice;
 const fundsLabel=make('span','shop-funds-label','水晶不足');
 fundsLabel.hidden=true;scene.append(fundsLabel);
 function deny(slot,reason){
   const funds=reason==='水晶不足',shake=slots.includes(slot)&&['水晶不足','背包已满','已满级'].includes(reason);
   if(!funds&&!shake)return;
   const pixel=slot.offsetWidth/52;
   if(shake&&motion()){
     const frames=Array.from({length:49},(_,i)=>{
       const t=i/120;return {translate:(Math.sin(t*13*Math.PI*2)*2*(1-t/.4)*pixel)+'px 0'};
     });
     for(const face of slot.children)face.animate(frames,400);
   }
   if(!funds)return;
   cancelAnimationFrame(denialFrame);previousPrice?.style.removeProperty('color');
   const price=slot.querySelector('.slot-label'),counter=values[3],start=performance.now()/1000;
   previousPrice=price;
   const key=slot.dataset.shopReroll===undefined?'sell'+(selected+1):'reroll1',denial={key,t0:start};
   const cost=key==='reroll1'?shop.currentRerollCost:shop.price(shop.offers[selected]).price;
   const heart=[1,.45,.5],base=[.65,.91,1],rgb=v=>'rgb('+v.map(x=>Math.round(255*x)).join(',')+')';
   fundsLabel.style.left=(shelf.offsetLeft+slot.offsetLeft+slot.offsetWidth/2)+'px';
   fundsLabel.style.bottom=(scene.offsetHeight-shelf.offsetTop+pixel)+'px';fundsLabel.hidden=false;
   function tick(){
     if(!scene.isConnected)return;
     const now=performance.now()/1000,label=originalShopFundsLabel(now,denial);
     if(!label){fundsLabel.hidden=true;price.style.removeProperty('color');counter.style.removeProperty('color');counter.style.removeProperty('translate');return}
     const plan=originalShopFundsCounter(base,heart,now,denial);
     price.style.color=rgb(originalShopFundsPriceColor(state.crystals,cost,key,now,denial,base,heart));
     counter.style.color=rgb(plan.color);counter.style.translate=(motion()?plan.offsetX*pixel:0)+'px 0';
     fundsLabel.style.opacity=motion()?label.alpha:1;fundsLabel.style.translate='-50% '+(motion()?-label.lift*pixel:0)+'px';
     denialFrame=requestAnimationFrame(tick);
   }
   tick();
 }
 function refund(def){
   return Math.floor(originalItemTotalPrice(def,def.level)*shop.host.refundRate());
 }
 function inspectEquipment(def){
   clearPreview();selected=-1;
   title.dataset.rarity=def.rarity;title.textContent=def.zhName+' Lv.'+def.level;
   effects.show(def,def.zhEffects[def.level-1],def.effectTermColors?.zh);
   status.textContent=shop.deleteMode?'回收返还 '+refund(def)+' 水晶':'';
   info.replaceChildren(descriptionNode,status);
 }
 function refreshInventory(){
   const current=[...inventory.children];
   if(current.length===shop.inventory.length&&current.every((tile,i)=>tile.dataset.panelKey===shop.inventory[i].panelKey&&Number(tile.dataset.level)===shop.inventory[i].level))return;
   const focused=document.activeElement?.closest('.owned-item')?.dataset.panelKey;
   const next=shop.inventory.map(def=>{
     const tile=button(def.zhName+' Lv.'+def.level,'owned-item',()=>{
       if(!shop.deleteMode){inspectEquipment(def);return}
       const index=shop.inventory.findIndex(entry=>entry.panelKey===def.panelKey);
       if(index<0)return;
       const x=tile.offsetLeft,y=tile.offsetTop;
       const step=tile.offsetWidth+parseFloat(getComputedStyle(inventory).columnGap);
       const amount=refund(def),result=shop.deleteItem(index+1);
       if(!result.ok)return;
       commit();refresh('已回收'+def.zhName+' · 水晶 +'+amount);
       if(motion()){
         const ghost=tile.firstElementChild.cloneNode(true);ghost.classList.add('recycled-face');
         ghost.setAttribute('aria-hidden','true');
         Object.assign(ghost.style,{left:(inventory.offsetLeft+x)+'px',top:(inventory.offsetTop+y)+'px'});
         scene.append(ghost);
         const lift=ghost.animate([{translate:'0 0'},{translate:'0 -7cqw'}],{duration:500,easing:'cubic-bezier(.215,.61,.355,1)'});
         lift.onfinish=()=>ghost.remove();
         for(const remaining of [...inventory.children].slice(index)){
           remaining.firstElementChild.animate([{translate:step+'px 0'},{translate:'0 0'}],
             {delay:500,duration:300,fill:'backwards',easing:'cubic-bezier(.215,.61,.355,1)'});
         }
       }
       if(document.activeElement===document.body||!scene.contains(document.activeElement))
         (inventory.children[index]??inventory.lastElementChild??recycle.closest('button')).focus({preventScroll:true});
     });
     tile.dataset.panelKey=def.panelKey;tile.dataset.level=def.level;
     const face=make('span','owned-face');face.dataset.rarity=def.rarity;
     const image=make('img');image.src=icon(def);image.alt='';
     face.append(image,make('b','owned-level',String(def.level)));tile.append(face);
     activateOnPress(tile);
     tile.onpointerenter=()=>inspectEquipment(def);
     tile.onpointerleave=()=>{if(document.activeElement!==tile)drawInfo()};
     tile.onblur=()=>{if(!tile.matches(':hover'))drawInfo()};
     tile.onfocus=()=>inspectEquipment(def);
     return tile;
   });
   inventory.replaceChildren(...next);
   if(focused)next.find(tile=>tile.dataset.panelKey===focused)?.focus({preventScroll:true});
 }
 function refresh(message=''){
   const resources=[balance('gold'),state.hp,state.team.length+'/'+teamCap,balance('essence'),state.round+'/'+(state.endless?'∞':total),phase];
   resources.forEach((v,i)=>{values[i].textContent=v;values[i].parentElement.setAttribute('aria-label',stats[i]+' '+v)});
   badge.textContent=shop.inventory.length+state.bag.length;
   scene.classList.toggle('recycling',shop.deleteMode);
   recycle.closest('button').setAttribute('aria-pressed',String(shop.deleteMode));
   reroll.closest('button').disabled=shop.deleteMode;
   refreshInventory();
   reroll.textContent='刷新 '+shop.currentRerollCost;
   reroll.closest('button').setAttribute('aria-description',shop.currentRerollCost+' 水晶');
   reroll.classList.toggle('free',shop.freeRerollPending);
   reroll.classList.toggle('short',state.crystals<shop.currentRerollCost);
   slots.forEach((card,i)=>{
     const def=shop.offers[i];card.disabled=shop.deleteMode||shop.shopPurchased.has(i+1);card.hidden=!def;if(!def)return;
     paintStoreSlot(card,def.rarity);
     const face=make('span','stock-face');card.replaceChildren(face);
     const sold=shop.shopPurchased.has(i+1);
     if(sold){face.append(make('span','stock-name',def.zhName),make('b','slot-label','售罄'));card.removeAttribute('aria-description');card.setAttribute('aria-label',def.zhName+'，已售罄');card.removeAttribute('title');card.setAttribute('aria-pressed','false');return}
     const image=make('img');image.src=icon(def);image.alt='';
     const price=shop.price(def).price;
     face.append(image,make('span','stock-name',def.zhName),make('b','slot-label',String(price)));
     card.setAttribute('aria-description',price+' 水晶');
     face.lastElementChild.classList.toggle('short',state.crystals<price);
     card.title=def.zhName;card.setAttribute('aria-label',def.zhName);
     card.setAttribute('aria-pressed',!bagOpen&&i===selected);
   });
   drawInfo(message);
 }
 function drawInfo(message=''){
   effects.clear();info.replaceChildren();delete title.dataset.rarity;
   if(shop.deleteMode){
     title.textContent='回收装备';
     descriptionNode.textContent=shop.inventory.length?'选择下方装备回收':'当前没有可回收的装备';
     status.textContent=message;info.append(descriptionNode,status);return;
   }
   if(bagOpen){
     title.textContent='背包';
     shop.inventory.forEach(def=>{
       const el=button(def.zhName,'bag-row',()=>inspectEquipment(def));
       el.textContent=def.zhName+' Lv.'+def.level;el.title=description(def.zhEffects[def.level-1]);
       const effect=make('small','bag-effect');effect.append(richDescription(def.zhEffects[def.level-1],false,def.effectTermColors?.zh));el.append(effect);
       info.append(el);
     });
     state.bag.forEach((id,i)=>{const el=button('查看道具','bag-row',()=>item(i));el.textContent=({scroll:'抽取卷轴',tonic:'力量强化',potion:'伤药'})[id];info.append(el)});
     if(!info.children.length)info.append(make('p','','背包为空'));return;
   }
   const def=shop.offers[selected];
   if(!def||shop.shopPurchased.has(selected+1)){
     title.textContent='商品详情';
     descriptionNode.textContent=touchLayout.matches?'轻点商品查看效果和售价。':'移到商品上查看效果，点击购买。';
     status.textContent=message;info.append(descriptionNode,status);return;
   }
   const {price,level}=shop.price(def);
   title.dataset.rarity=def.rarity;title.textContent=def.zhName;effects.show(slots[selected],def.zhEffects[Math.min(level,def.maxLevel)-1],def.effectTermColors?.zh);
   status.textContent=message||unavailable(def)||((level>1?'升级':'购买')+' · '+price+' 水晶');
   info.append(descriptionNode,status);
   if(previewOnly){
     confirmBuy.textContent=(level>1?'确认升级':'确认购买')+' · '+price+' 水晶';
     confirmBuy.setAttribute('aria-label',confirmBuy.textContent);
     confirmBuy.disabled=!!unavailable(def);info.append(confirmBuy);
   }
 }
 refresh();
}
