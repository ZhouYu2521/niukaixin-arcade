import {playCountSound,prepareCountSound} from './forest-slot-audio.js';
import {setHudNumber} from './number-stamp.js';
import {OriginalMoneyPopups,originalMoneyPopupDraw,originalMoneyPopupText} from './original-money-popups.js';

const reduced=matchMedia('(prefers-reduced-motion:reduce)');
export function moneyFeedback(state,fields,now){
 const model=new OriginalMoneyPopups({},state.coins,state.crystals),nodes=new Map();
 let frame,last,heldCrystals=0;
 const balance=kind=>kind==='gold'?model.ui.goldBalance:model.ui.jungsuBalance;
 function sync(){
   const target=state.crystals-heldCrystals;
   if(model.coinAnim.target!==state.coins||model.jungsuAnim.target!==target){
     prepareCountSound();
     if(frame===undefined)draw();
   }
 }
 function advance(){
   const time=now();
   model.ui.jungsuBalanceTarget=state.crystals-heldCrystals;
   model.update(last===undefined?0:(time-last)/1000,state.coins,state.crystals);last=time;
 }
 function draw(){
   frame=undefined;advance();
   const shop=document.querySelector('#panel.store[open] .shop-scene');
   const impacts=model.trackCountImpacts(now()/1000,1,playCountSound);
   const live=new Set();
   for(const [kind,rows,anchor] of [
     ['gold',model.coinPopups,shop?.querySelector('.resource.r0')??fields.coins],
     ['essence',model.jungsuPopups,shop?.querySelector('.resource.r3')??fields.crystals]
   ]){
     const value=balance(kind),field=kind==='gold'?fields.coins:fields.crystals;
     const shift=reduced.matches?0:kind==='gold'?impacts.goldX:impacts.essenceX;
     const paint=(el,pixel)=>{
       if(el.textContent!==String(value))el.textContent=value;
       el.style.transform=shift?'translateX('+shift*pixel+'px)':'';
     };
     paint(field,2.5);
     if(shop){
       paint(anchor.querySelector('b'),shop.clientWidth/430);
       anchor.setAttribute('aria-label',(kind==='gold'?'金币 ':'水晶 ')+value);
     }
     rows.forEach((row,index)=>{
       live.add(row);
       let node=nodes.get(row);
       if(!node){node=document.createElement('span');node.className='money-popup';nodes.set(row,node)}
       const text=originalMoneyPopupText(row.amt),display={x:0,y:0,align:'center',scale:1};
       const plan=originalMoneyPopupDraw(row,index+1,kind,display,8,0),parent=anchor.offsetParent;
       if(!parent){node.remove();return}
       if(node.parentElement!==parent)parent.append(node);
       const pixel=shop?shop.clientWidth/430:2.5;
       const width=setHudNumber(node,text,'rgb('+plan.color.map(v=>Math.round(v*255)).join(' ')+')',pixel);
       const x=anchor.offsetLeft+(kind==='gold'?anchor.offsetWidth:anchor.offsetWidth/2);
       node.style.left=(x-width*(kind==='gold'?1:.5))+'px';
       const dy=reduced.matches?(kind==='gold'?4:6)+index*9:plan.y-8;
       node.style.top=(anchor.offsetTop+anchor.offsetHeight+dy*pixel)+'px';
       node.style.opacity=reduced.matches?1:plan.alpha;
     });
   }
   for(const [row,node] of nodes)if(!live.has(row)){node.remove();nodes.delete(row)}
   if(nodes.size||model.coinAnim.active||model.jungsuAnim.active||impacts.goldX||impacts.essenceX||model.ui.goldBalance!==state.coins)frame=requestAnimationFrame(draw);else last=undefined;
 }
 function add(kind,amount){
   if(!amount)return;
   prepareCountSound();advance();
   if(kind==='gold')model.addCoinPopup(amount);else model.addJungsuPopup(amount);
   if(frame===undefined)draw();
 }
 function syncEssence(value){
   model.displayJungsu=value;
   Object.assign(model.ui,{jungsuBalance:value,jungsuBalanceTarget:value});
   Object.assign(model.jungsuAnim,{active:false,t:0,start:value,target:value});
   fields.crystals.textContent=value;
 }
 return {add,sync,balance,syncEssence,holdCrystals:amount=>{heldCrystals+=amount},hasGold:()=>model.coinPopups.length>0};
}
