/* Composite cached card faces; never repaint the card material on pointer movement. */
(() => {
  'use strict';
  const root=document.getElementById('collectionDialog');if(!root)return;
  const selector='button.kk-collection-face',cards=new Set(),entered=new WeakSet(),entrances=new Map();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover: hover) and (pointer: fine)');
  let active=null,pressed=null,bounds=null,position=null,frame=0;
  const cardAt=target=>target instanceof Element?target.closest(selector):null;
  function resetTilt(){
    if(frame)cancelAnimationFrame(frame);frame=0;
    if(active){active.classList.remove('is-tilting');for(const key of ['--card-rx','--card-ry','--card-light'])active.style.removeProperty(key);}
    active=null;bounds=null;position=null;
  }
  function resetPress(){pressed?.classList.remove('is-pressed');pressed=null;}
  function reveal(card){
    if(entered.has(card)||!card.classList.contains('is-card-visible')||card.dataset.thumbnailReady!=='true'||root.classList.contains('gallery-motion-paused'))return;
    entered.add(card);const canvas=card.querySelector('canvas');if(!canvas||reduced.matches||!canvas.animate)return;
    const animation=canvas.animate([{opacity:.45,transform:'translateY(7px) scale(.985)'},{opacity:1,transform:'none'}],{duration:240,delay:Number(card.dataset.motionOrder)%7*16,easing:'cubic-bezier(.16,1,.3,1)'});
    entrances.set(card,animation);const clear=()=>entrances.delete(card);animation.finished.then(clear,clear);
  }
  const visible=new IntersectionObserver(entries=>{
    for(const entry of entries){entry.target.classList.toggle('is-card-visible',entry.isIntersecting);if(entry.isIntersecting)reveal(entry.target);else if(active===entry.target)resetTilt();}
  },{threshold:.08});
  function register(card){
    if(cards.has(card))return;cards.add(card);
    const article=card.closest('.collection-card'),index=Number(article?.dataset.familyIndex??article?.dataset.cardIndex??0),quality=Number(article?.dataset.quality)||0;
    card.classList.add('gallery-motion-card');card.dataset.motionOrder=String(index);card.dataset.galleryQuality=String(quality);
    card.dataset.galleryUnknown=String(article?.dataset.count==='0'||article?.classList.contains('unknown'));
    card.style.setProperty('--card-sheen-delay',(-((index*1.37+quality*.71)%8)).toFixed(2)+'s');
    const light=document.createElement('span');light.className='gallery-card-light';light.setAttribute('aria-hidden','true');card.append(light);visible.observe(card);
  }
  function scan(node){if(!(node instanceof Element))return;if(node.matches(selector))register(node);node.querySelectorAll(selector).forEach(register);}
  const mutations=new MutationObserver(changes=>{
    let removed=false;
    for(const change of changes){if(change.type==='attributes'){if(cards.has(change.target))reveal(change.target);}else{change.addedNodes.forEach(scan);removed||=change.removedNodes.length>0;}}
    if(removed)for(const card of cards)if(!root.contains(card)){visible.unobserve(card);entrances.get(card)?.cancel();entrances.delete(card);cards.delete(card);if(active===card)resetTilt();if(pressed===card)resetPress();}
  });
  mutations.observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['data-thumbnail-ready']});root.querySelectorAll(selector).forEach(register);
  function hover(event){
    const card=cardAt(event.target);if(!card||!root.contains(card))return;
    const touch=event.pointerType==='touch'&&pressed===card;
    if(reduced.matches||(!touch&&(!fine.matches||event.pointerType==='touch'))||root.classList.contains('gallery-motion-paused'))return;
    if(active!==card){resetTilt();active=card;bounds=card.getBoundingClientRect();card.classList.add('is-tilting');}
    position={x:event.clientX,y:event.clientY};if(frame)return;
    frame=requestAnimationFrame(()=>{frame=0;if(!active||!bounds||!position)return;const x=Math.max(-1,Math.min(1,(position.x-bounds.left)/bounds.width*2-1)),y=Math.max(-1,Math.min(1,(position.y-bounds.top)/bounds.height*2-1));active.style.setProperty('--card-rx',(-y*6).toFixed(2)+'deg');active.style.setProperty('--card-ry',(x*8).toFixed(2)+'deg');active.style.setProperty('--card-light',((x+1)*70).toFixed(1)+'%');});
  }
  root.addEventListener('pointerover',hover);root.addEventListener('pointermove',hover);
  root.addEventListener('pointerout',event=>{if(active&&!active.contains(event.relatedTarget))resetTilt();});
  root.addEventListener('pointerdown',event=>{const card=cardAt(event.target);if(!card||event.button>0)return;resetPress();pressed=card;card.classList.add('is-pressed');if(event.pointerType==='touch')hover(event);});
  window.addEventListener('pointerup',event=>{resetPress();if(event.pointerType==='touch')resetTilt();});window.addEventListener('pointercancel',()=>{resetTilt();resetPress();});window.addEventListener('blur',()=>{resetTilt();resetPress();});
  root.addEventListener('scroll',()=>{resetTilt();resetPress();},{capture:true,passive:true});
  window.addEventListener('resize',resetTilt,{passive:true});
  let lastPaused;
  function pause(){
    const paused=root.hidden||document.hidden||reduced.matches||!!document.querySelector('.kk-stage[open]');if(paused===lastPaused)return;lastPaused=paused;root.classList.toggle('gallery-motion-paused',paused);
    if(paused){resetTilt();resetPress();for(const animation of entrances.values())animation.cancel();entrances.clear();}
    else for(const card of cards)reveal(card);
  }
  document.addEventListener('visibilitychange',pause);reduced.addEventListener('change',pause);
  new MutationObserver(changes=>{if(changes.some(change=>[...change.addedNodes,...change.removedNodes].some(node=>node instanceof Element&&node.matches('.kk-stage'))))pause();}).observe(document.body,{childList:true});
  new MutationObserver(pause).observe(root,{attributes:true,attributeFilter:['hidden']});pause();
})();
