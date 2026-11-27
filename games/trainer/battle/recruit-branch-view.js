const entryDuration=400;
const resolve={exit:180,moveStart:360,impact:710,settled:1160,continueAt:1860,autoClose:4360};

function element(tag,className,text){
 const node=document.createElement(tag);
 if(className)node.className=className;
 if(text)node.textContent=text;
 return node;
}
function button(className,text){
 const node=element('button',className,text);
 node.type='button';
 return node;
}

export function drawRecruitBranchChoice(root,unit,quality,routes,commit){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const heading=element('p','recruit-branch-heading',unit.name+' · '+quality+'品质');
 heading.tabIndex=-1;
 const cards=element('div','recruit-branch-cards');
 const rays=element('div','recruit-branch-rays');
 rays.setAttribute('aria-hidden','true');
 const detail=element('div','recruit-branch-detail');
 const detailTitle=element('strong');
 const detailText=element('p');
 detail.append(detailTitle,detailText);
 detail.id='recruit-branch-detail';
 detail.hidden=true;
 detail.setAttribute('role','tooltip');
 const feedback=element('p','recruit-branch-feedback');
 feedback.setAttribute('role','status');
 let entered=false,chosen=false,pinned,described;

 function describe(control){
   if(chosen)control=undefined;
   if(described===control)return;
   described?.removeAttribute('aria-describedby');
   described=control;
   detail.hidden=!control;
   if(!control)return;
   detailTitle.textContent=control.dataset.title;
   detailText.textContent=control.dataset.description;
   control.setAttribute('aria-describedby',detail.id);
   placeDetail();
   detail.getAnimations().forEach(animation=>{animation.currentTime=0});
 }
 function placeDetail(){
   if(!described)return;
   const control=described;
   const origin=root.getBoundingClientRect(),target=control.getBoundingClientRect();
   const width=detail.offsetWidth,height=detail.offsetHeight;
   const desiredLeft=target.left+target.width*.45;
   const left=Math.max(8,Math.min(document.documentElement.clientWidth-width-8,desiredLeft));
   const top=target.top-height-1;
   detail.style.left=left-origin.left+'px';
   detail.style.top=(top<8?target.bottom+8:top)-origin.top+'px';
   detail.style.setProperty('--tip-arrow',Math.max(9,Math.min(width-18,target.left+target.width/2-left))+'px');
   detail.classList.toggle('recruit-detail-below',top<8);
 }
 function makeDetail(kind,icon,[title,description]){
   const control=button('recruit-branch-info recruit-icon-'+icon);
   const glyph=element('span','recruit-branch-glyph');
   glyph.setAttribute('aria-hidden','true');
   control.append(glyph);
   control.dataset.title=title;
   control.dataset.description=description??title;
   control.setAttribute('aria-label',kind+' · '+title);
   control.setAttribute('aria-controls',detail.id);
   control.setAttribute('aria-pressed','false');
   control.onpointerenter=event=>{if(event.pointerType==='mouse')describe(control)};
   control.onpointerleave=()=>{
     if(described===control&&!control.matches(':focus-visible'))describe(pinned);
   };
   control.onfocus=()=>{if(control.matches(':focus-visible'))describe(control)};
   control.onblur=()=>{if(described===control&&!control.matches(':hover'))describe(pinned)};
   control.onclick=event=>{
     if(event.pointerType==='mouse')return;
     pinned?.setAttribute('aria-pressed','false');
     pinned=pinned===control?undefined:control;
     pinned?.setAttribute('aria-pressed','true');
     describe(pinned);
   };
   return control;
 }
 function portrait(){
   const plate=element('span','recruit-branch-art');
   const sprite=element('span','recruit-branch-portrait');
   sprite.style.backgroundImage='url(kanto/'+unit.id+'.png)';
   plate.append(sprite);
   plate.setAttribute('aria-hidden','true');
   return plate;
 }
 function animateChoice(card,index){
   const shift=index===0?'calc(50% + var(--branch-gap) / 2)':'calc(-50% - var(--branch-gap) / 2)';
   const mover=card.querySelector('.recruit-branch-mover');
   const surface=card.querySelector('.recruit-branch-surface');
   mover.animate([{translate:'0'},{translate:shift+' 0'}],{
     delay:resolve.moveStart,duration:resolve.impact-resolve.moveStart,
     easing:'cubic-bezier(.22,.61,.36,1)',fill:'forwards'
   });
   surface.animate([
     {scale:.94,offset:0},{scale:1.04,offset:.12/1.16},{scale:1.12,offset:.70/1.16},
     {scale:1.30,offset:.71/1.16},{scale:.75,offset:.7775/1.16},
     {scale:1.30,offset:.9125/1.16},{scale:.95,offset:1.0475/1.16},{scale:1,offset:1}
   ],{duration:resolve.settled});
   surface.animate([
     {translate:'0',offset:0},{translate:'1px -1px',offset:.43},{translate:'-2px 1px',offset:.54},
     {translate:'2px -2px',offset:.60},{translate:'-8px 5px',offset:.62},{translate:'6px -4px',offset:.66},
     {translate:'-4px 3px',offset:.69},{translate:'3px -2px',offset:.73},{translate:'0',offset:.85},{translate:'0',offset:1}
   ],{duration:resolve.settled});
   const other=[...cards.children].find(candidate=>candidate!==card);
   other?.animate([{opacity:1,translate:'0'},{opacity:0,translate:'0 24px'}],{
     duration:resolve.exit,easing:'ease-in-out',fill:'forwards'
   });
 }
 function reveal(card,index){
   if(!entered||chosen)return;
   chosen=true;
   describe();
   for(const control of cards.querySelectorAll('button'))control.disabled=true;
   cards.classList.add('recruit-branch-resolving');
   card.classList.add('recruit-branch-chosen');
   const reveal=element('div','recruit-branch-result');
   const continueButton=button('recruit-branch-continue','继续');
   const dialog=root.closest('dialog');
   const interactions=new AbortController();
   let auto,saveFailed=false;
   const apply=()=>{
     if(!reveal.isConnected)return;
     clearTimeout(auto);
     interactions.abort();
     if(!commit(index)){
       saveFailed=true;
       feedback.textContent='分支未保存，请重试。';
       continueButton.textContent='重试保存';
     }
   };
   const finishOnClick=event=>{if(!saveFailed&&event.button===0)apply()};
   reveal.append(element('strong','','已选定'),continueButton);
   card.querySelector('.recruit-branch-surface').append(reveal);
   continueButton.hidden=true;
   continueButton.onclick=event=>{event.stopPropagation();apply()};
   if(reduced){
     for(const other of cards.children)if(other!==card)other.hidden=true;
   }else{
     animateChoice(card,index);
     rays.classList.add('recruit-rays-active');
   }
   setTimeout(()=>{
     if(!reveal.isConnected)return;
     continueButton.hidden=false;
     continueButton.focus({preventScroll:true});
     dialog.addEventListener('click',finishOnClick,{signal:interactions.signal});
   },reduced?0:resolve.continueAt);
   auto=setTimeout(apply,reduced?3000:resolve.autoClose);
   dialog.addEventListener('close',()=>{
     clearTimeout(auto);
     interactions.abort();
   },{once:true,signal:interactions.signal});
 }
 routes.forEach((route,index)=>{
   const card=element('article','recruit-branch-card');
   const mover=element('div','recruit-branch-mover');
   const surface=element('div','recruit-branch-surface');
   surface.ontransitionend=event=>{if(event.target===surface&&event.propertyName==='translate')placeDetail()};
   card.style.setProperty('--branch-entry-delay',index*entryDuration+'ms');
   const select=button('recruit-branch-pick');
   select.append(portrait(),element('strong','',route.name),
     element('small','',route.roles.join(' · ')));
   select.onclick=()=>reveal(card,index);
   card.onpointerenter=event=>{
     if(event.pointerType==='mouse')card.classList.add('recruit-branch-pointed');
   };
   card.onpointerleave=()=>card.classList.remove('recruit-branch-pointed');
   // Leave the card hitbox fixed while the visible face lifts.
   card.onclick=event=>{if(!event.target.closest('button'))reveal(card,index)};
   const icons=element('div','recruit-branch-icons');
   const [trait,rule]=route.trait;
   const skillIcon=route.skill[0]==='生命水滴'?'water':'skill';
   icons.append(makeDetail('普攻','basic',route.basic),makeDetail('主动',skillIcon,route.skill),
     makeDetail(route.opening?'开局':'特性','trait',route.opening?[trait,route.opening[1]]:[trait,rule]));
   surface.append(element('span','recruit-branch-frame'),select,icons);
   mover.append(surface);
   card.append(mover);
   cards.append(card);
 });
 root.append(heading,rays,cards,detail,feedback);
 if(reduced)entered=true;
 else setTimeout(()=>{entered=true},(routes.length-1)*entryDuration+entryDuration+150);
}
