/* Card presentation and read acknowledgements; currency and drops stay in progression. */
(() => {
  'use strict';
  const FX=KaikaFX,P=window.PackProgression;if(!P)return;
  document.body.classList.add('kk-theme');
  const renderers=new Map(),watched=new Set();
  function model(i,count,rarity=i,shiny=false,experience=count){return globalThis.PackGame?.save.loadout?PackCardArt.loadoutModel(PackGame.save.loadout,i,{collection:true,quality:rarity,shiny}):PackCardArt.collection(i,count,rarity,shiny,experience);}
  function removeCard(article){const card=renderers.get(article);if(!card)return;card.destroy();article.querySelector('.kk-collection-face')?.remove();article.classList.remove('kk-has-card');article.onpointerenter=null;renderers.delete(article);}
  function showCard(article){
    if(!article.isConnected||article.hidden)return;
    if(renderers.has(article)){renderers.get(article).refresh();return;}
    const i=Number(article.dataset.cardIndex),quality=Number(article.dataset.quality),count=Number(article.dataset.count)||0,total=Number(article.dataset.totalCount)||0,isUnknown=count===0,shiny=article.dataset.shiny==='1',data={...model(i,total,quality,shiny,Number(article.dataset.experience)||total),silhouette:isUnknown,silhouetteColor:'#101719',materialTime:0};
    const definition=globalThis.PackGame?.save.loadout?PackDeckRules.CARDS[i]:P.CARDS[i];if(!definition||!P.QUALITIES[quality])return;
    const button=document.createElement('button');button.type='button';button.className='kk-collection-face';
    const baseLabel=(isUnknown?'预览':'查看')+definition.name+' · '+P.QUALITIES[quality].name+(shiny?' · 异色':' · 普通外观')+' · '+count+'张';
    const accessibleLabel=baseLabel+(article.dataset.new==='1'?'，NEW，新获得':'');
    const card=new FX.Card(button,{...data,accessibleLabel,canvasOnly:true,ambient:false,interactive:false});
    button.setAttribute('aria-label',accessibleLabel);
    const acknowledge=()=>{if(globalThis.PackCollection?.acknowledge(i,article.dataset.aggregate==='1'?null:quality,shiny)){card.model.accessibleLabel=baseLabel;button.setAttribute('aria-label',baseLabel);}};
    // Desktop mirrors the reference hover-to-read; touch clears only on a deliberate tap.
    article.onpointerenter=event=>{if(event.pointerType==='mouse')acknowledge();};
    button.onclick=()=>{acknowledge();FX.play('inspect',data,{confirm:'返回图鉴',note:''});};
    article.querySelector('.collection-art-slot').append(button);article.classList.add('kk-has-card');renderers.set(article,card);
  }
  const grid=document.getElementById('cardsGrid');
  // Static faces retain only their final raster; scrolling back does not rebuild GPU layers.
  const visible=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting)showCard(entry.target);},{root:grid,rootMargin:'100px 0px'});
  function enhance(){
    for(const article of [...watched])if(!article.isConnected){visible.unobserve(article);watched.delete(article);removeCard(article);}
    for(const article of grid.querySelectorAll(':scope>.collection-card'))if(!watched.has(article)){watched.add(article);visible.observe(article);}
    const badge=document.getElementById('totalBadge');if(badge)badge.classList.toggle('kk-badge',Number(badge.textContent.replaceAll(',',''))>0);
  }
  let scheduled=false;const schedule=()=>{if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;enhance();});};
  new MutationObserver(schedule).observe(grid,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
  const oldOpen=P.openPacks;P.openPacks=function(save,type,limit,random){const before=[...save.cards],experienceBefore=save.cards.map((_,i)=>P.cardExperience(save,i));const result=oldOpen.call(this,save,type,limit,random);if(!result.count)return result;const jobs=[];
    result.cards.forEach((n,i)=>{if(!n)return;const a=model(i,before[i],i,false,experienceBefore[i]),b=model(i,save.cards[i],i,false,P.cardExperience(save,i));jobs.push({kind:'reveal',model:b,options:{fast:result.count>10,confirm:n>1?`收下 ×${n}`:'收下'}});if(before[i]>0&&b.level>a.level){if(b.stage>a.stage)jobs.push({kind:'evolve',model:a,options:{next:b,confirm:'进化完成'}});else jobs.push({kind:'upgrade',model:a,options:{next:b,confirm:'升级完成'}});}});
    // The game's synchronous save and inventory update complete before presentation starts.
    queueMicrotask(()=>FX.enqueue(jobs));return result;
  };
  const sound=document.getElementById('soundBtn');if(sound)FX.Sound.set(FX.Sound.enabled);
  document.addEventListener('keydown',e=>{if(FX.active&&e.code==='Space')e.preventDefault();});
  enhance();
})();
