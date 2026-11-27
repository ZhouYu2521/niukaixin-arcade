/* UI feedback layer. Delegation covers controls added later by the game. */
(() => {
  'use strict';
  const FX=KaikaFX,C=FX.config,reduce=matchMedia('(prefers-reduced-motion: reduce)');
  // Reference crt.gdshader: alpha = smoothstep(.45,1.1,length(d))*.4 + alternating .06 scanlines.
  const crt=document.createElement('canvas');crt.className='kk-crt-overlay';crt.setAttribute('aria-hidden','true');document.body.append(crt);
  function crtResize(){const w=innerWidth,h=innerHeight;crt.width=Math.ceil(w/3);crt.height=Math.ceil(h/3);const ctx=crt.getContext('2d'),img=ctx.createImageData(crt.width,crt.height);for(let y=0;y<crt.height;y++)for(let x=0;x<crt.width;x++){const dx=(x/crt.width-.5)*w/h,dy=y/crt.height-.5,q=Math.min(1,Math.max(0,(Math.hypot(dx,dy)-.45)/.65));img.data[(y*crt.width+x)*4+3]=Math.round((q*q*(3-2*q)*.4+(y%2)*.06)*255);}ctx.putImageData(img,0,0);}
  addEventListener('resize',crtResize);crtResize();
  const animations=new WeakMap();
  function animate(el,frames,options={}){if(!el||reduce.matches||!el.animate)return null;animations.get(el)?.cancel();const a=el.animate(frames,{duration:180,easing:'cubic-bezier(.2,.7,.3,1)',...options});animations.set(el,a);a.finished.catch(()=>{});return a;}
  function spring(el,amount=.06){return animate(el,[{scale:'1'},{scale:String(1+amount),offset:.22},{scale:String(1-amount*.35),offset:.52},{scale:String(1+amount*.12),offset:.75},{scale:'1'}],{duration:400});}
  function deny(el){animate(el,[{translate:'0px'},{translate:'-5px',offset:.2},{translate:'5px',offset:.4},{translate:'-3px',offset:.6},{translate:'2px',offset:.8},{translate:'0px'}],{duration:250});FX.Sound.play('ui_deny',-3);}
  let hoverAt=0,denyAt=0,hoverLast=null,hoverLastAt=0;
  const classify=el=>el.matches('[data-fx-kind]')?el.dataset.fxKind:/清空|出售|卖出|结束|删除/.test(el.textContent)?'danger':el.matches('.kk-primary,.start-button,.skill-buy,.upgrade-buy')?'main':el.matches('[role=tab],.nav,.collection-tabs button,[aria-pressed]')?'toggle':'tap';
  document.addEventListener('pointerover',e=>{const b=e.target.closest('button,a,[role=button]');if(!b||e.pointerType==='touch'||b.disabled||b.contains(e.relatedTarget))return;const now=performance.now()/1000;if(now-hoverAt<.07||(hoverLast===b&&now-hoverLastAt<.4))return;hoverAt=now;hoverLast=b;hoverLastAt=now;FX.Sound.play('ui_hover',0,classify(b)==='main'?1.08:1);},true);
  document.addEventListener('pointerdown',e=>{const b=e.target.closest('button,[role=button]');if(!b)return;if(b.disabled||b.getAttribute('aria-disabled')==='true'){const now=performance.now();if(now-denyAt>=250){denyAt=now;deny(b);}return;}animate(b,[{scale:'1',translate:'0 0'},{scale:'.96',translate:'0 3px'}],{duration:70,fill:'forwards'});},true);
  function release(e){const b=e.target.closest('button,[role=button]');if(b&&!b.disabled)spring(b,.025);}
  document.addEventListener('pointerup',release,true);document.addEventListener('pointercancel',release,true);document.addEventListener('pointerout',e=>{if(e.buttons)release(e);},true);
  document.addEventListener('click',e=>{const b=e.target.closest('button,a,[role=button]');if(!b||b.disabled||b.id==='soundBtn'||b.matches('.kk-launch-start'))return;FX.Sound.play('ui_'+classify(b),classify(b)==='tap'?-3:-2);},true);
  document.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)&&e.target.matches('button:not(:disabled)'))spring(e.target,.03);},true);
  const dialogs=new WeakSet();
  function bindDialog(dialog){if(dialogs.has(dialog)||dialog.classList.contains('kk-stage'))return;dialogs.add(dialog);const show=dialog.showModal.bind(dialog),close=dialog.close.bind(dialog);let closing=false;
    dialog.showModal=function(){if(dialog.open){animate(dialog,[{opacity:1},{opacity:1}]);return;}closing=false;show();animate(dialog,[{opacity:0,scale:'.92',translate:'0 16px'},{opacity:1,scale:'1.025',translate:'0 -2px',offset:.7},{opacity:1,scale:'1',translate:'0 0'}],{duration:220});FX.Sound.play('ui_swoosh',-4);};
    dialog.close=function(value){if(!dialog.open||closing)return;closing=true;const a=animate(dialog,[{opacity:1,scale:'1'},{opacity:0,scale:'.96',translate:'0 8px'}],{duration:120});if(a)a.finished.then(()=>{closing=false;close(value);}).catch(()=>{closing=false;close(value);});else{closing=false;close(value);}};
    dialog.addEventListener('cancel',e=>{e.preventDefault();dialog.close();});
  }
  let tip,timer,held=false;
  const clearTip=()=>{clearTimeout(timer);if(tip){tip.remove();tip=null;}held=false;};
  function tooltip(el){clearTip();const text=el.dataset.fxTooltip;if(!text)return;timer=setTimeout(()=>{tip=document.createElement('div');tip.className='kk-tooltip';tip.setAttribute('role','tooltip');tip.textContent=text;document.body.append(tip);const r=el.getBoundingClientRect(),tr=tip.getBoundingClientRect();tip.style.left=Math.min(innerWidth-tr.width-12,Math.max(12,r.left+r.width/2-tr.width/2))+'px';tip.style.top=Math.max(12,r.top-tr.height-10)+'px';animate(tip,[{opacity:0,translate:'0 4px'},{opacity:1,translate:'0 0'}],{duration:100});},150);}
  document.addEventListener('pointerover',e=>{const el=e.target.closest('[data-fx-tooltip]');if(el&&e.pointerType!=='touch')tooltip(el);});
  document.addEventListener('pointerout',e=>{if(e.target.closest('[data-fx-tooltip]'))clearTip();});
  document.addEventListener('focusin',e=>{if(e.target.matches('[data-fx-tooltip]'))tooltip(e.target);});document.addEventListener('focusout',clearTip);document.addEventListener('scroll',clearTip,true);
  document.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&e.target.closest('[data-fx-tooltip]')){const el=e.target.closest('[data-fx-tooltip]');timer=setTimeout(()=>{tooltip(el);held=true;},400);}},true);
  document.addEventListener('pointerup',()=>{if(!held)clearTimeout(timer);},true);document.addEventListener('pointercancel',clearTip,true);
  function toast(text){let el=document.querySelector('.kk-toast');if(!el){el=document.createElement('div');el.className='kk-toast';el.setAttribute('role','status');}(document.querySelector('dialog[open]')||document.body).append(el);el.textContent=text;el.hidden=false;clearTimeout(el._timer);spring(el,.025);el._timer=setTimeout(()=>{const a=animate(el,[{opacity:1},{opacity:0}],{duration:400});if(a)a.finished.then(()=>{el.hidden=true;}).catch(()=>{});else el.hidden=true;},2600);}
  function rollNumber(el,a,b,duration=.5,formatter=n=>String(Math.round(n))){let start;const step=t=>{start??=t;const k=reduce.matches?1:Math.min(1,(t-start)/(duration*1000));el.textContent=formatter(a+(b-a)*(1-(1-k)**3));if(k<1)requestAnimationFrame(step);else spring(el,.035);};requestAnimationFrame(step);}
  const cached=new WeakMap();
  function watch(root=document){root.querySelectorAll?.('dialog').forEach(bindDialog);}
  const observer=new MutationObserver(list=>{let scan=false;for(const m of list){if(m.type==='childList'){for(const n of m.addedNodes)if(n.nodeType===1){if(n.matches('dialog'))bindDialog(n);if(n.querySelector('dialog'))scan=true;}}
    const el=m.target.nodeType===3?m.target.parentElement:m.target;if(!(el instanceof HTMLElement)||el.closest('.kk-stage'))continue;
    if(el.matches('.resource strong,#totalBadge,#energyValue,#skillCount,#lifetimePacks')){const val=el.textContent,old=cached.get(el);if(val!==old){cached.set(el,val);if(old!==undefined)spring(el,el.id==='totalBadge'?.14:.035);}}
    if(m.type==='attributes'&&m.attributeName==='hidden'&&!el.hidden&&el.matches('.pause-overlay,.boss-result,.frenzy-banner,.reveal-area'))animate(el,[{opacity:0,scale:'.96'},{opacity:1,scale:'1'}],{duration:180});
  }if(scan)watch();});observer.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['hidden']});watch();
  Object.assign(FX,{UI:{animate,spring,deny,toast,rollNumber,bindDialog,destroy(){observer.disconnect();clearTip();}}});
})();
