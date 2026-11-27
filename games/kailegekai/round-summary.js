/* Completed-round view: reads the saved receipt and never replays reward settlement. */
(() => {
  'use strict';
  const G=PackGame,P=PackProgression,FX=KaikaFX;
  const root=document.createElement('section');root.className='round-summary';root.hidden=true;root.setAttribute('role','region');root.setAttribute('aria-labelledby','roundSummaryTitle');root.tabIndex=-1;
  root.innerHTML='<div class="round-summary-stamp" aria-hidden="true">时间到！</div><header class="round-summary-heading"><h2 id="roundSummaryTitle">本局收获</h2><span>收获已保存</span></header><div class="round-summary-totals"><div><span id="roundSummaryCoinLabel">本局金币</span><strong id="roundSummaryCoins">+0</strong></div><div><span>获得卡牌</span><strong id="roundSummaryCount">0 <small>张</small></strong></div></div><dl class="round-summary-stats"><div><dt>打开卡包</dt><dd id="roundSummaryOpened">0</dd></div><div><dt>最高连击</dt><dd id="roundSummaryCombo">0</dd></div><div><dt>本局用时</dt><dd id="roundSummarySeconds">0 秒</dd></div></dl><div id="roundSummaryQualities" class="round-summary-qualities"></div><div class="round-summary-list-heading"><h3 id="roundSummaryListTitle">本局掉落</h3><button id="roundSummaryReveal" type="button">翻开全部</button></div><div id="roundSummaryGrid" class="round-summary-grid" tabindex="0" role="group" aria-label="本局掉落卡牌，可上下滚动"></div><p id="roundSummaryNote" class="round-summary-note" hidden></p><footer class="round-summary-actions"><div id="roundSummaryPurchases" class="round-summary-purchases" hidden><button id="roundSummaryAgainTen" type="button"></button><button id="roundSummaryAgainHundred" type="button"></button></div><p id="roundSummaryWallet" class="round-summary-wallet" hidden></p><button id="roundSummaryNext" class="start-button" type="button">再开一局 ↗</button><div><button id="roundSummaryDeck" type="button">查看卡组</button><button id="roundSummarySkills" type="button">升级天赋</button></div></footer>';
  document.body.append(root);
  const $=id=>root.querySelector('#'+id),grid=$('roundSummaryGrid'),qualities=$('roundSummaryQualities'),cards=new Map(),timers=new Set(),visible=new Set(),scheduled=new Set();
  let observer=null,recapReady=false,lastRun=null,sequence=null,activePurchase=null;
  function later(fn,ms){const id=setTimeout(()=>{timers.delete(id);fn();},ms);timers.add(id);}
  function release(){observer?.disconnect();observer=null;for(const id of timers)clearTimeout(id);timers.clear();for(const card of cards.values()){card.front.destroy();card.back.destroy();}cards.clear();visible.clear();scheduled.clear();grid.replaceChildren();}
  function flip(button,immediate=false){
    if(button.dataset.animate!=='1'||button.dataset.revealed==='1'||!cards.has(button)||!recapReady||document.hidden)return;
    button.dataset.revealed='1';button.setAttribute('aria-label',button.dataset.faceLabel+'，单击查看');
    if(immediate||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const q=Number(button.dataset.quality);globalThis.PackHaptics?.play('reveal',{quality:q});FX.Sound.play('flip_r'+q,-7,1+Number(button.dataset.index)%3*.035);
    later(()=>{if(root.hidden||!button.isConnected)return;button.classList.add('is-reveal-glint');later(()=>button.classList.remove('is-reveal-glint'),350);},Number(button.dataset.flipDuration)*.48);
  }
  function scheduleFlip(button){
    if(button.dataset.animate!=='1'||!recapReady||document.hidden||!visible.has(button)||button.dataset.revealed==='1'||scheduled.has(button))return;
    scheduled.add(button);later(()=>{scheduled.delete(button);if(!root.hidden&&visible.has(button))flip(button);},280+(Number(button.dataset.index)%6)*115);
  }
  function revealRecap(){
    recapReady=true;for(const button of visible)scheduleFlip(button);
  }
  function mount(button,row,index){
    if(cards.has(button)||root.hidden||!button.isConnected)return;
    const model=FX.dropPops.model(row);if(!model)return;
    const front=new FX.Card(button.querySelector('.round-summary-card-front'),{...model,canvasOnly:true,materialTime:0}),back=new FX.Card(button.querySelector('.round-summary-card-back'),{name:'开了个开',rarity:0,canvasOnly:true,materialTime:0});
    back.state.faceDown=true;back.refresh();cards.set(button,{front,back});
  }
  function hide(){sequence?.cancel();sequence=null;activePurchase=null;root.hidden=true;root.classList.remove('is-entering','is-cinematic');release();}
  function show(options={}){
    const purchase=options.purchase===true,h=purchase?G.save.cardPurchase:G.save.runHarvest;
    if(purchase?(!h||h.dismissed):(G.state!=='round-result'||!h.completed||(globalThis.PackPages&&PackPages.current!=='arena')))return;
    hide();activePurchase=purchase?h:null;recapReady=false;root.dataset.mode=purchase?'purchase':'round';FX.dropPops.clear();const total=P.sum(h.qualities),rows=(h.loot||[]).map(v=>({...v})).sort((a,b)=>b.quality-a.quality||Number(b.shiny)-Number(a.shiny)||a.id.localeCompare(b.id)),revealRows=purchase?rows:P.runRevealRows(h),revealKeys=new Set(revealRows.map(v=>v.id+':'+v.quality+':'+Number(v.shiny)));
    $('roundSummaryTitle').textContent=purchase?(h.count===100?'100连抽结算':'10连抽结算'):'本局收获';$('roundSummaryCoinLabel').textContent=purchase?'本次消耗':'本局金币';$('roundSummaryListTitle').textContent=purchase?'本次抽卡':'本局掉落';root.querySelector('.round-summary-stats').hidden=purchase;$('roundSummaryNext').hidden=purchase;$('roundSummarySkills').textContent=purchase?'返回技能树':'升级天赋';grid.setAttribute('aria-label',purchase?'本次抽卡结果，可上下滚动':'本局掉落卡牌，可上下滚动');refreshPurchaseActions();
    $('roundSummaryCoins').textContent=(purchase?'−':'+')+P.format(purchase?h.spent:h.coins);$('roundSummaryCount').innerHTML=P.format(total)+' <small>张</small>';
    $('roundSummaryOpened').textContent=h.tracking?P.format(h.opened):'—';$('roundSummaryCombo').textContent=h.tracking?P.format(h.bestCombo):'—';$('roundSummarySeconds').textContent=h.tracking?P.format(Math.round(h.seconds))+' 秒':'—';
    qualities.innerHTML=P.QUALITIES.map((q,i)=>h.qualities[i]?'<span style="color:'+q.color+'">'+q.name+' <b>×'+P.format(h.qualities[i])+'</b></span>':'').join('');grid.append(qualities);
    const known=rows.reduce((n,v)=>n+v.count,0);$('roundSummaryNote').hidden=purchase?!h.coins:known>=total;$('roundSummaryNote').textContent=purchase?'重复卡兑换返还 '+P.format(h.coins)+' 金币':P.format(total-known)+' 张已计入上方品质统计';
    $('roundSummaryReveal').hidden=!revealRows.length;$('roundSummaryReveal').textContent=purchase?'重看本次抽卡':'重看新卡／进化';
    root.hidden=false;const intro=revealRows.length&&((lastRun!==h&&!h.presented)||options.replay);lastRun=h;
    if(!rows.length){const empty=document.createElement('div');empty.className='round-summary-empty';const title=document.createElement('strong'),text=document.createElement('p');title.textContent=total?'本局共获得 '+P.format(total)+' 张卡牌':'这局没有开出卡牌';text.textContent=total?'收获已记入品质统计。':'下局继续划包，收集新的卡牌。';empty.append(title,text);grid.append(empty);}
    else{
      observer=new IntersectionObserver(entries=>{for(const entry of entries){const button=entry.target,index=Number(button.dataset.index);if(entry.isIntersecting){visible.add(button);mount(button,rows[index],index);scheduleFlip(button);}else{visible.delete(button);const card=cards.get(button);if(card){card.front.destroy();card.back.destroy();cards.delete(button);}}}},{root:grid,threshold:.12});
      rows.forEach((row,index)=>{const data=FX.dropPops.model(row),button=document.createElement('button'),animate=revealKeys.has(row.id+':'+row.quality+':'+Number(row.shiny));button.type='button';button.className='round-summary-card';button.dataset.index=index;button.dataset.cardId=row.id;button.dataset.quality=row.quality;button.dataset.animate=animate?'1':'0';button.dataset.revealed=animate?'0':'1';button.dataset.faceLabel=data.name+'，'+P.QUALITIES[row.quality].name+'，'+row.count+' 张';button.setAttribute('aria-label',animate?'待翻开的卡牌，单击翻开':button.dataset.faceLabel+'，单击查看');
        const duration=480+row.quality*40;button.dataset.flipDuration=duration;button.style.setProperty('--flip-duration',duration+'ms');button.style.setProperty('--reveal-color',FX.config.colors[row.quality]);
        const turn=document.createElement('div');turn.className='round-summary-card-turn';for(const side of ['front','back']){const face=document.createElement('div');face.className='round-summary-card-face round-summary-card-'+side;face.setAttribute('aria-hidden','true');turn.append(face);}const count=document.createElement('span');count.className='round-summary-card-count';count.textContent='×'+P.format(row.count);turn.append(count);button.append(turn);
        button.onclick=()=>{mount(button,row,index);if(button.dataset.revealed!=='1'){flip(button);return;}FX.play('inspect',data,{confirm:purchase?'返回抽卡结算':'返回本局收获',note:''});};grid.append(button);observer.observe(button);
      });
    }
    grid.scrollTop=0;root.focus({preventScroll:true});
    if(intro&&globalThis.PackSettlement){root.classList.add('is-cinematic');sequence=PackSettlement.play(root,h,revealRows,()=>{sequence=null;if(root.hidden)return;root.classList.remove('is-cinematic');markViewed();if(!purchase)FX.UI.rollNumber($('roundSummaryCoins'),0,h.coins,.45,n=>'+'+P.format(n));for(const el of [root.querySelector('.round-summary-heading'),root.querySelector('.round-summary-totals'),grid,root.querySelector('.round-summary-actions')])el.animate?.([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],{duration:260,easing:'cubic-bezier(.2,.7,.3,1)'});revealRecap();FX.Sound.play('reveal_done',-3);},{purchase,title:purchase?(h.count===100?'100连抽！':'10连抽！'):'时间到！',allCards:purchase});}else{markViewed();revealRecap();}
    function markViewed(){if(purchase)G.markCardPurchaseViewed(h);else G.markSettlementViewed();}
  }
  $('roundSummaryReveal').onclick=()=>show({purchase:!!activePurchase,replay:true});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!root.hidden)for(const button of visible)scheduleFlip(button);});
  $('roundSummaryNext').onclick=()=>G.startNextRound();
  function leave(page){if(activePurchase)G.dismissCardPurchase();hide();PackPages.show(page);}
  $('roundSummaryDeck').onclick=()=>leave('deck');$('roundSummarySkills').onclick=()=>leave('skills');
  function refreshPurchaseActions(){
    const purchase=!!activePurchase;$('roundSummaryPurchases').hidden=!purchase;$('roundSummaryWallet').hidden=!purchase;if(!purchase)return;
    for(const [id,button,label]of [['tenPull','roundSummaryAgainTen','再次10连'],['hundredPull','roundSummaryAgainHundred','再次100连']]){const el=$(button),allowed=P.unlocked(G.save,id),cost=P.cost(G.save,id);el.hidden=id==='hundredPull'&&!allowed;el.disabled=G.blocked||!allowed||G.save.coins<cost;el.innerHTML='<span>'+label+'</span><small>'+P.format(cost)+' 金币</small>';}
    $('roundSummaryWallet').textContent=G.blocked?'存档已更新，请刷新后再购买':'可用金币 '+P.format(G.save.coins);
  }
  $('roundSummaryAgainTen').onclick=()=>{if(recapReady&&!G.buyCards('tenPull'))refreshPurchaseActions();};$('roundSummaryAgainHundred').onclick=()=>{if(recapReady&&!G.buyCards('hundredPull'))refreshPurchaseActions();};
  globalThis.PackRoundSummary={show,showPurchase:options=>show({...options,purchase:true}),hide,get visible(){return!root.hidden;},get phase(){return sequence?.phase||'recap';}};
  if(G.save.cardPurchase&&!G.save.cardPurchase.dismissed)queueMicrotask(()=>show({purchase:true}));else if(G.state==='round-result')queueMicrotask(show);
})();
