/* Portrait equipment board: one blade, five passives; tap to inspect, double tap to equip. */
(() => {
  'use strict';
  const G=PackGame,R=PackLoadout.rules,$=id=>document.getElementById(id),page=$('page-loadout');
  let cards=[],inspectTimer=null,reusable=null,warmupRevision=0;
  const flights=new Set();
  page.innerHTML='<h1 class="sr-only">我的卡组</h1><div class="deck-toolbar"><div class="deck-range"><span class="deck-owned-label">我的卡组 <small id="deckOwnedCount">0</small></span></div><canvas id="equippedBladePreview" class="equipped-blade-preview" width="128" height="56" role="img" aria-label="普通刀刀身预览"></canvas></div><div id="equipmentSlots" class="equipment-board" aria-label="装备区：一格刀卡、五格其他卡"></div><div id="loadoutGrid" class="deck-card-grid" tabindex="0" role="region" aria-label="上下滚动卡牌列表，单击查看，双击装备或卸下"></div><p id="deckMessage" class="sr-only" role="status" aria-live="polite"></p>';
  const grid=$('loadoutGrid'),slots=$('equipmentSlots');
  const equipped=(d,id)=>d.weapon===id||d.equipped.includes(id);
  function model(i,appearance){
    const d=G.save.loadout,c=R.CARDS[i],data=PackCardArt.loadoutModel(d,i,{shiny:appearance}),held=R.owns(d,i,appearance?1:0);
    return {...data,canvasOnly:true,accessibleLabel:c.name+(held?' · '+PackEffects.QUALITY_NAMES[data.rarity]:' · 未获得')+'，'+data.description+'，单击查看，双击装备或卸下'};
  }
  function face(button,i,appearance){
    const data=model(i,appearance),previous=reusable?.get(i);let card;
    if(previous){reusable.delete(i);card=previous;const host=card.host;host.className=button.className;host.classList.add('kk-card-view');if(button.hasAttribute('data-slot'))host.dataset.slot='1';else delete host.dataset.slot;button.replaceWith(host);card.set(data);card.resize();}
    else{card=new KaikaFX.Card(button,data);card.deckIndex=i;}
    cards.push(card);
  }
  const observer=new IntersectionObserver(entries=>{for(const e of entries){if(!e.isIntersecting||e.target.dataset.ready)continue;e.target.dataset.ready='1';face(e.target.querySelector('button'),Number(e.target.dataset.deckIndex),!!(G.save.loadout.cardAppearance[Number(e.target.dataset.deckIndex)]&1));}},{root:grid,rootMargin:'100px 0px'});
  function finishFlights(){for(const flight of [...flights])flight.finish(false);}
  function snapshot(button){
    const source=button?.querySelector('canvas'),rect=button?.getBoundingClientRect();if(!source?.width||!rect?.width)return null;
    const image=document.createElement('canvas');image.width=source.width;image.height=source.height;const ctx=image.getContext('2d');ctx.drawImage(source,0,0);const art=button.querySelector('.kk-creature-life');if(art?.width)ctx.drawImage(art,0,0,art.width,art.height,image.width*24/552,image.height*80/756,image.width*504/552,image.height*420/756);return{image,rect};
  }
  function inventoryButton(i){return grid.querySelector('button[data-card="'+i+'"]');}
  function slotButton(i){return slots.querySelector('button[data-card="'+i+'"]');}
  function showInventoryCard(i){const button=inventoryButton(i);if(!button)return;const item=button.getBoundingClientRect(),area=grid.getBoundingClientRect();if(item.top<area.top)grid.scrollTop-=area.top-item.top+5;else if(item.bottom>area.bottom)grid.scrollTop+=item.bottom-area.bottom+5;}
  function fly(copy,target,kind='equip'){
    if(!copy||!target)return;
    const from=copy.rect,to=target.getBoundingClientRect(),area=grid.getBoundingClientRect(),offscreen=kind==='unequip'&&(to.top<area.top||to.bottom>area.bottom);
    if(!to.width)return;
    const end={left:to.left,top:offscreen?Math.max(area.top,Math.min(area.bottom-to.height,to.top)):to.top,width:to.width,height:to.height};
    const ghost=document.createElement('div');ghost.className='deck-flying-card';ghost.dataset.direction=kind;ghost.setAttribute('aria-hidden','true');ghost.style.width=from.width+'px';ghost.style.height=from.height+'px';ghost.append(copy.image);document.body.append(ghost);
    target.classList.add('deck-flight-target');
    const duration=kind==='shift'?220:kind==='unequip'?440:400,dx=end.left-from.left,dy=end.top-from.top,sx=end.width/from.width,sy=end.height/from.height,arc=kind==='shift'?0:Math.min(65,Math.max(24,Math.hypot(dx,dy)*.16)),sign=dx<0?-1:1;
    const move=(x,y,xs,ys,angle=0)=>`translate(${x}px,${y}px) scale(${xs},${ys}) rotate(${angle}rad)`;
    const animation=ghost.animate([{transform:move(from.left,from.top,1,1),opacity:1},{offset:.5,transform:move(from.left+dx*.48+sign*arc*.4,from.top+dy*.48-arc,1+(sx-1)*.48,1+(sy-1)*.48,kind==='shift'?0:sign*.045),opacity:1},{transform:move(end.left,end.top,sx,sy),opacity:offscreen?0:1}],{duration,easing:'cubic-bezier(.22,.65,.25,1)',fill:'forwards'});
    const flight={finish(landed){if(!flights.delete(flight))return;animation.cancel();target.classList.remove('deck-flight-target');ghost.remove();copy.image.width=copy.image.height=0;if(landed&&kind!=='shift')KaikaFX.Sound.play('card_land',-7,kind==='equip'?1.1:1);}};flights.add(flight);animation.finished.then(()=>flight.finish(true),()=>flight.finish(false));
  }
  function changeWithFlight(button,i,active){
    finishFlights();const d=G.save.loadout,c=R.CARDS[i],oldSlots=new Map([...slots.querySelectorAll('button[data-card]')].map(el=>[Number(el.dataset.card),snapshot(el)])),incoming=active?oldSlots.get(i):snapshot(button),oldBlade=!active&&c.kind==='weapon'&&d.weapon!=='normal'?R.CARDS.findIndex(v=>v.id===d.weapon):-1;
    try{
    if(!G.changeCard(active?'unequip':'equip',c.id))return;
    globalThis.PackHaptics?.play('button',{variant:'confirm'});
    $('deckMessage').textContent=active?'已卸下'+c.name:'已装备'+c.name;render();
    if(active)showInventoryCard(i);
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){const target=active?inventoryButton(i):slotButton(i);target?.animate([{opacity:.4},{opacity:1}],{duration:120});return;}
    KaikaFX.Sound.play('card_fly',-6,active?1:1.1);
    fly(incoming,active?inventoryButton(i):slotButton(i),active?'unequip':'equip');
    if(oldBlade>=0&&oldBlade!==i)fly(oldSlots.get(oldBlade),inventoryButton(oldBlade),'unequip');
    for(const [index,copy]of oldSlots){if(index===i||index===oldBlade||!copy)continue;const target=slotButton(index),rect=target?.getBoundingClientRect();if(rect&&Math.hypot(rect.left-copy.rect.left,rect.top-copy.rect.top)>1)fly(copy,target,'shift');}
    }finally{for(const copy of new Set([incoming,...oldSlots.values()]))if(copy&&!copy.image.isConnected)copy.image.width=copy.image.height=0;}
  }
  function destroy(){warmupRevision++;clearTimeout(inspectTimer);finishFlights();observer.disconnect();for(const c of cards)c.destroy();cards=[];}
  function render(){
    if(PackPages.current!=='deck')return;const scroll=grid.scrollTop;clearTimeout(inspectTimer);finishFlights();observer.disconnect();reusable=new Map(cards.map(card=>[card.deckIndex,card]));cards=[];const d=G.save.loadout;
    const id=R.owns(d,d.weapon)?d.weapon:'normal',preview=$('equippedBladePreview'),identity=globalThis.KaikaIdentity;
    if(preview&&identity?.drawWeapon){
      const ctx=preview.getContext('2d'),index=R.CARDS.findIndex(c=>c.id===id),paletteId=index>=0?PackCardArt.loadoutModel(d,index)?.paletteId:null,blade={weapon:id,paletteId,energy:1,reduced:true};
      ctx.clearRect(0,0,preview.width,preview.height);ctx.globalAlpha=1;preview.dataset.weapon=id;preview.dataset.palette=paletteId||'original';preview.setAttribute('aria-label',(R.CARDS.find(c=>c.id===id)?.effectName||'普通刀')+'刀身预览');
      if(id==='jump'){for(const [x,angle]of[[48,0],[80,Math.PI]])identity.drawWeapon(ctx,{x,y:28},id,{...blade,angle,scale:.55});}
      else if(id==='snake')identity.drawTrail(ctx,[{x:30,y:33},{x:43,y:40},{x:58,y:37},{x:73,y:25},{x:89,y:29}],identity.bladeState(blade),{snake:true,reduced:true,blade});
      else identity.drawWeapon(ctx,{x:100,y:29},id,{...blade,angle:-.2});
    }
    const positions=[{id:d.weapon==='normal'||!R.owns(d,d.weapon)?null:d.weapon,blade:true},...Array.from({length:R.DECK_LIMIT},(_,i)=>({id:R.owns(d,d.equipped[i])?d.equipped[i]:null,blade:false}))];
    slots.innerHTML=positions.map(({id,blade},n)=>{
      const i=id?R.CARDS.findIndex(c=>c.id===id):-1;
      return '<div class="equip-position '+(blade?'blade-position':'passive-position')+(id?' filled':'')+'" '+(id?'data-deck-index="'+i+'"':'')+'><button type="button" class="equipment-face '+(id?'':'empty-position')+'" '+(id?'data-card="'+i+'" data-slot="1" aria-label="'+R.CARDS[i].name+'，已装备，单击查看，双击卸下"':'disabled aria-label="'+(blade?'刀卡槽':'其他卡槽 '+n)+'，空槽"')+'>'+(id?'':blade?'<svg viewBox="0 0 40 40" aria-hidden="true"><path d="m8 31 20-22 6-3-2 7-21 21M8 26l7 7M6 34l4-4"/></svg><strong>刀卡</strong>':'<span class="slot-plus" aria-hidden="true">＋</span>')+'</button>'+(blade?'<span class="blade-slot-label"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 13 8-10 3-1-1 4-9 8M3 10l3 3"/></svg>刀卡</span>':'')+'</div>';
    }).join('');
    for(const el of slots.querySelectorAll('[data-deck-index]')){const i=Number(el.dataset.deckIndex);face(el.querySelector('button'),i,!!(d.cardAppearance[i]&1));}
    const owned=R.CARDS.map((c,i)=>({c,i})).filter(({i})=>R.owns(d,i)),list=owned.filter(({c})=>!equipped(d,c.id));
    $('deckOwnedCount').textContent=owned.length;
    grid.innerHTML=list.map(({c,i})=>'<article class="deck-card" data-deck-index="'+i+'"><button type="button" data-card="'+i+'" class="deck-card-face" aria-label="'+c.name+'，单击查看，双击装备"></button></article>').join('')||(owned.length?'<div class="deck-empty"><p>所有卡牌已装备</p></div>':'<div class="deck-empty"><p>还没有卡牌</p><button data-arena>去开包 ↗</button></div>');
    for(const el of grid.querySelectorAll('[data-deck-index]')){
      const i=Number(el.dataset.deckIndex);if(reusable.has(i)){el.dataset.ready='1';face(el.querySelector('button'),i,!!(d.cardAppearance[i]&1));}observer.observe(el);
    }
    for(const card of reusable.values())card.destroy();reusable=null;grid.scrollTop=scroll;
    const revision=++warmupRevision,sources=list.slice(0,18).map(({i})=>model(i,!!(d.cardAppearance[i]&1)).art);
    const active=()=>revision===warmupRevision&&PackPages.current==='deck'&&!document.hidden;
    KaikaFX.Card.preloadArt?.(sources,active);globalThis.KaikaIdentity?.preloadPets?.(d,active);
  }
  function inspect(i){if(PackPages.current!=='deck')return;finishFlights();const d=G.save.loadout,appearance=!!(d.cardAppearance[i]&1),data=model(i,appearance);KaikaFX.play('inspect',{...data,canvasOnly:false},{confirm:'返回卡组',note:''});}
  page.addEventListener('click',event=>{
    const b=event.target.closest('button');if(!b||b.disabled)return;
    if(b.hasAttribute('data-arena')){PackPages.show('arena');return;}
    if(b.hasAttribute('data-card')){clearTimeout(inspectTimer);const i=Number(b.dataset.card);inspectTimer=setTimeout(()=>inspect(i),300);}
  });
  page.addEventListener('dblclick',event=>{
    const b=event.target.closest('button[data-card]');if(!b)return;event.preventDefault();clearTimeout(inspectTimer);
    const i=Number(b.dataset.card),d=G.save.loadout,c=R.CARDS[i];if(G.blocked)return;
    if(!R.owns(d,i,d.cardAppearance[i])){$('deckMessage').textContent='尚未获得这张卡';return;}
    const active=equipped(d,c.id);
    if(!active){if(c.kind!=='weapon'&&d.equipped.length>=R.DECK_LIMIT){$('deckMessage').textContent='五个其他卡槽已满，请先卸下一张卡';return;}}
    changeWithFlight(b,i,active);
  });
  addEventListener('resize',finishFlights);addEventListener('pagehide',finishFlights);document.addEventListener('visibilitychange',()=>{if(document.hidden)finishFlights();});
  globalThis.PackDeckUI={render,release:destroy,get animating(){return flights.size;}};render();
})();
