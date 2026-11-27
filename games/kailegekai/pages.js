/* Fixed skill page and internally scrolling quality collection. Combat stays paused. */
(() => {
  'use strict';
  const $=id=>document.getElementById(id),main=document.querySelector('.app>main');
  const oldInventory=$('collectionNav').onclick,nav=document.querySelector('.header nav');
  let page='arena',shiny='0';
  const skillNav=document.createElement('button');skillNav.id='skillsNav';skillNav.className='nav active';skillNav.textContent='技能树';
  nav.prepend(skillNav);nav.setAttribute('role','tablist');nav.setAttribute('aria-label','游戏分页');
  $('arenaNav').hidden=false;$('bossNav').hidden=true;
  const deckNav=document.createElement('button');deckNav.id='deckNav';deckNav.className='nav';deckNav.textContent='我的卡组';nav.insertBefore(deckNav,$('collectionNav'));nav.prepend($('arenaNav'));
  const heading=document.querySelector('.page-heading');heading.querySelector('h1').textContent='技能树';heading.querySelector('p')?.remove();
  const wallet=document.querySelector('.resource.coins');wallet.classList.add('page-wallet');wallet.querySelector('span').textContent='金币';document.querySelector('.header-end').prepend(wallet);
  const legacy=document.createElement('div');legacy.id='legacyGameUI';legacy.hidden=true;
  const deck=document.createElement('div');deck.className='page-deck';main.prepend(deck);
  const skillPage=document.createElement('section');skillPage.id='page-skills';skillPage.className='app-page';skillPage.setAttribute('role','tabpanel');skillPage.setAttribute('aria-labelledby','skillsNav');
  const tree=$('skillTree'),board=document.createElement('div');board.className='tree-board';
  for(const el of [tree.querySelector('.tree-legend'),$('skillNodes'),tree.querySelector('.branch-labels')])board.append(el);
  tree.insertBefore(board,tree.querySelector('.skill-detail'));tree.querySelector('.workshop-heading h2').textContent='技能树';skillPage.append(tree);
  const dialog=$('collectionDialog'),collection=document.createElement('section');collection.id='collectionDialog';collection.className='app-page collection-page';collection.setAttribute('role','tabpanel');collection.setAttribute('aria-labelledby','collectionNav');
  while(dialog.firstChild)collection.append(dialog.firstChild);dialog.replaceWith(collection);
  const arenaPage=document.createElement('section');arenaPage.id='page-arena';arenaPage.className='app-page arena-page';arenaPage.setAttribute('role','tabpanel');arenaPage.setAttribute('aria-labelledby','arenaNav');
  const arenaBody=document.createElement('div');arenaBody.className='arena-page-body';
  const resourceStrip=document.querySelector('.resource-strip');
  for(const el of [...resourceStrip.children])legacy.append(el);
  resourceStrip.classList.add('harvest-strip');resourceStrip.setAttribute('aria-label','本局收获');
  resourceStrip.innerHTML='<section class="harvest-cards"><span class="harvest-label">本局卡牌</span><div id="harvestQualities" class="harvest-qualities"></div></section><section class="harvest-gold"><span class="harvest-label">本局金币</span><strong id="harvestGold">0</strong></section>';
  const meters=document.createElement('div');meters.className='knife-meters';resourceStrip.append(meters);
  const knifeEnergy=document.createElement('div');knifeEnergy.id='knifeEnergyTrack';knifeEnergy.className='knife-energy-track';knifeEnergy.setAttribute('role','progressbar');knifeEnergy.setAttribute('aria-label','刀的能量');knifeEnergy.setAttribute('aria-valuemin','0');knifeEnergy.innerHTML='<div id="knifeEnergyFill" class="knife-energy-fill"></div>';meters.append(knifeEnergy);
  const momentum=document.createElement('div');momentum.id='knifeMomentum';momentum.className='knife-momentum';momentum.innerHTML='<div id="knifeMomentumTrack" class="knife-momentum-track" role="progressbar" aria-label="无限能量刀势" aria-valuemin="0"><div id="knifeMomentumFill" class="knife-momentum-fill"></div></div>';meters.append(momentum);
  for(const el of document.querySelectorAll('.play-column > :not(.arena)'))legacy.append(el);
  arenaBody.append($('arena'));arenaPage.append(document.querySelector('.resource-strip'),arenaBody);deck.append(arenaPage);
  const deckPage=document.createElement('section');deckPage.id='page-loadout';deckPage.className='app-page loadout-page';deckPage.setAttribute('role','tabpanel');deckPage.setAttribute('aria-labelledby','deckNav');deck.append(deckPage);
  const toolbar=document.createElement('div');toolbar.className='gallery-toolbar';
  const skillTitle=heading.querySelector('h1');skillTitle.classList.add('sr-only');skillPage.prepend(skillTitle);
  for(const id of ['collectionTotal','discoveredCount','cardsSummary'])legacy.append($(id));
  collection.prepend(toolbar);collection.querySelector('.dialog-heading')?.remove();
  const collectionNew=document.createElement('i');collectionNew.className='collection-new-indicator';collectionNew.textContent='!';collectionNew.hidden=true;collectionNew.setAttribute('aria-hidden','true');$('collectionNav').append(collectionNew);
  const makeNewDot=button=>{const dot=document.createElement('i');dot.className='filter-new-dot';dot.hidden=true;dot.setAttribute('aria-hidden','true');button.append(dot);};
  const status=document.createElement('p');status.id='galleryFilterStatus';status.className='sr-only';status.setAttribute('aria-live','polite');const appearances=document.createElement('div');appearances.className='appearance-tabs';appearances.setAttribute('role','group');appearances.setAttribute('aria-label','精灵外观');
  appearances.innerHTML='<div class="appearance-switch" data-shiny="0"><button type="button" data-shiny="0" aria-pressed="true">普通</button><button type="button" data-shiny="1" aria-pressed="false">异色</button></div>';
  for(const button of appearances.querySelectorAll('button'))makeNewDot(button);
  const options=document.createElement('div');options.className='gallery-options';options.append(appearances);
  toolbar.append(options,status);deck.append(skillPage,collection);
  const grid=$('cardsGrid');grid.tabIndex=0;grid.setAttribute('role','region');grid.setAttribute('aria-label','滚动浏览精灵卡牌');
  const empty=document.createElement('p');empty.className='catalog-empty';empty.textContent='无匹配结果';empty.hidden=true;
  // Keep existing save counters and combat DOM available to the engine without displaying a play screen.
  for(const el of [...main.children])if(el!==deck)legacy.append(el);
  for(const el of [$('quickUpgrades'),$('viewCollection')])if(el)legacy.append(el);
  document.body.append(legacy);document.body.classList.add('paged-app','gallery-layout');
  function pauseCombat(){if($('arena').classList.contains('is-playing'))$('pauseBtn').onclick?.();}
  function refreshNewIndicators(){
    const unread=globalThis.PackCollection?.newEntries()||[],entries=[...new Map(unread.map(e=>[e.index+':'+Number(e.shiny),e])).values()];
    collectionNew.hidden=!entries.length||page==='collection';
    $('collectionNav').setAttribute('aria-label',entries.length?'收藏图鉴，'+entries.length+'种新卡待查看':'收藏图鉴');
    for(const button of appearances.querySelectorAll('button')){const count=entries.filter(e=>String(Number(e.shiny))===button.dataset.shiny).length;button.querySelector('.filter-new-dot').hidden=!count;button.title=count?count+'种新卡待查看':'';}
  }
  function filterCollection(resetScroll=false){
    const articles=[...grid.querySelectorAll('.collection-card')];let visible=0,owned=0;
    for(const article of articles){const shown=article.dataset.shiny===shiny;article.hidden=!shown;if(shown){visible++;if(Number(article.dataset.count)>0)owned++;}}
    if(!grid.contains(empty))grid.append(empty);empty.hidden=visible>0;
    status.textContent=(shiny==='1'?'异色':'普通')+' · 已收集 '+owned+' / '+visible+' 种';
    refreshNewIndicators();
    if(resetScroll)grid.scrollTop=0;
  }
  const appearanceSwitch=appearances.querySelector('.appearance-switch');let appearanceDrag=null;
  function selectAppearance(value){shiny=String(value);appearanceSwitch.dataset.shiny=shiny;for(const b of appearances.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.shiny===shiny));filterCollection(true);}
  appearances.onclick=event=>{const button=event.target.closest('button');if(button)selectAppearance(button.dataset.shiny);};
  appearanceSwitch.onkeydown=event=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();selectAppearance(event.key==='ArrowRight'||event.key==='End'?'1':'0');appearanceSwitch.querySelector('[data-shiny="'+shiny+'"]').focus();};
  appearanceSwitch.onpointerdown=event=>{if(event.pointerType==='mouse'&&event.button!==0)return;appearanceDrag={id:event.pointerId,x:event.clientX,y:event.clientY,start:Number(shiny),position:Number(shiny),moving:false};};
  appearanceSwitch.onpointermove=event=>{
    const drag=appearanceDrag;if(!drag||drag.id!==event.pointerId)return;
    const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
    if(!drag.moving){if(Math.abs(dy)>6&&Math.abs(dy)>Math.abs(dx)){appearanceDrag=null;return;}if(Math.abs(dx)<6)return;drag.moving=true;appearanceSwitch.setPointerCapture(event.pointerId);appearanceSwitch.classList.add('is-dragging');}
    event.preventDefault();drag.position=Math.max(0,Math.min(1,drag.start+dx/((appearanceSwitch.clientWidth-6)/2)));appearanceSwitch.style.setProperty('--appearance-offset',drag.position*100+'%');
  };
  function finishAppearanceDrag(event,cancelled=false){
    const drag=appearanceDrag;if(!drag||drag.id!==event.pointerId)return;appearanceDrag=null;
    if(drag.moving){if(appearanceSwitch.hasPointerCapture(event.pointerId))appearanceSwitch.releasePointerCapture(event.pointerId);appearanceSwitch.classList.remove('is-dragging');appearanceSwitch.style.removeProperty('--appearance-offset');if(!cancelled)selectAppearance(drag.position>=.5?'1':'0');}
  }
  appearanceSwitch.onpointerup=event=>finishAppearanceDrag(event);appearanceSwitch.onpointercancel=event=>finishAppearanceDrag(event,true);
  function show(next){
    if(!['arena','skills','deck','collection'].includes(next))return;
    if(next!=='arena')pauseCombat();page=next;document.title='开了个开 · '+({arena:'开包工坊',skills:'技能树',deck:'我的卡组',collection:'收藏图鉴'}[page]);history.replaceState(null,'','#'+page);skillPage.hidden=page!=='skills';collection.hidden=page!=='collection';arenaPage.hidden=page!=='arena';deckPage.hidden=page!=='deck';
    for(const [button,name]of [[$('arenaNav'),'arena'],[skillNav,'skills'],[deckNav,'deck'],[$('collectionNav'),'collection']]){
      button.classList.toggle('active',page===name);button.setAttribute('role','tab');button.setAttribute('aria-selected',String(page===name));button.setAttribute('aria-controls',name==='skills'?'page-skills':'collectionDialog');button.tabIndex=page===name?0:-1;
    }
    document.body.classList.toggle('is-collection',page==='collection');
    if(page==='collection')filterCollection();else refreshNewIndicators();
    document.body.dataset.page=page;globalThis.PackGame?.pageChanged(page==='arena');if(page==='deck')globalThis.PackDeckUI?.render();else globalThis.PackDeckUI?.release();if(page==='skills')globalThis.PackGame?.refreshUI?.();if(page==='arena')arenaPage.scrollTop=0;
  }
  $('arenaNav').onclick=()=>show('arena');deckNav.onclick=()=>show('deck');skillNav.onclick=()=>show('skills');$('collectionNav').onclick=()=>oldInventory();
  nav.addEventListener('keydown',event=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();const routes=['arena','skills','deck','collection'],index=routes.indexOf(page),target=event.key==='Home'?'arena':event.key==='End'?'collection':routes[(index+(event.key==='ArrowRight'?1:3))%4];if(target==='collection')oldInventory();else show(target);$(target==='arena'?'arenaNav':target==='deck'?'deckNav':target==='skills'?'skillsNav':'collectionNav').focus();});
  $('helpBtn').hidden=true;
  window.addEventListener('resize',()=>{if(page==='collection')filterCollection();else refreshNewIndicators();});
  let harvestHTML='';
  function renderHarvest(){
    const harvest=PackGame.save.runHarvest,qualities=PackProgression.QUALITIES;
    if(globalThis.PackTreasure?.syncGold)PackTreasure.syncGold(harvest?.coins||0);else $('harvestGold').textContent=PackProgression.format(harvest?.coins||0);
    const html=qualities.map((q,i)=>harvest?.qualities[i]>0?'<span class="harvest-quality" data-quality="'+i+'" style="color:'+q.color+'">'+q.name+' <b>×'+PackProgression.format(harvest.qualities[i])+'</b></span>':'').join('')||'<span class="harvest-empty">暂无</span>';if(html!==harvestHTML){$('harvestQualities').innerHTML=html;harvestHTML=html;}
  }
  globalThis.PackPages={show,filterCollection,refreshNewIndicators,renderHarvest,get current(){return page;},get filters(){return {shiny};}};renderHarvest();
  function fromHash(){const route=location.hash.slice(1);if(route==='collection')oldInventory();else show(['skills','deck'].includes(route)?route:'arena');}
  window.addEventListener('hashchange',fromHash);window.addEventListener('load',()=>{if(page==='arena')arenaPage.scrollTop=0;});fromHash();globalThis.PackGame?.refreshBladeEnergy?.();
})();
