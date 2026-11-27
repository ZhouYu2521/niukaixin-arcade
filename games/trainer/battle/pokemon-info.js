import {pursuitFactor} from './forest-late-equipment.js';
import {branchMove,branchRecord,recruitBranches} from './forest-branch-catalog.js';
import {defenseDamageFraction,moveDamage} from './forest-damage.js?v=move-category-1';
import {loadMask} from './sprite-alpha.js';
import {showSlotDetail,imprintDescription} from './imprint-detail.js?v=move-category-1';
import {growthInfo} from './absorb-growth-info.js?v=attack-labels-1';
import {setImprintSlot} from './imprint-slot.js';
import {imprintPortrait} from './forest-absorb.js?v=move-category-1';
import {families} from './kanto/families.js';
import {imprintPreview} from './kanto/imprint-preview.js?v=dragon-recruit-grade-1';
import {currentFamilyAttackRate} from './forest-family-imprints.js?v=move-category-1';
import {effectiveAttack,effectiveDefense,stageRatio,attackInterval,rapidReloadUntil} from './forest-stats.js?v=move-category-1';
import {gradeNames} from './forest-recruitment.js?v=dragon-recruit-grade-1';
import {imprintSlotCapacity,speciesSpeed} from './pokemon-panel-data.js?v=dragon-recruit-grade-1';
import {battleMoves,fighterPortrait} from './forest-enemies.js?v=move-category-1';
import {traitText,traitValue} from './forest-traits.js?v=move-category-1';

const statNames={atk:'攻击',hp:'生命',aspd:'攻速',dist:'射程',essence:'水晶',gold:'金币'};
const traitRarities={common:'普通',rare:'稀有',legend:'传说'};
function displayKit(unit){
 if(!branchRecord(unit))return battleMoves(unit.form??unit.id);
 if(unit.branchCopy?.enemy)return [battleMoves(unit.branchCopy.id)[0],branchMove(unit,'skill')];
 if(unit.id===132&&unit.branchMimicReady&&!unit.branchCopy)return [];
 return [branchMove(unit,'basic'),branchMove(unit,'skill')];
}
function basicDamagePreview(move,unit){
 if(move.category==='变化')return '无直接伤害';
 if(move.power==='等级浮动'){
   const level=unit.level??1;
   const min=Math.max(1,Math.floor(level*.5)),max=Math.floor(level*1.5);
   return min===max?String(min):min+'–'+max;
 }
 const segments=String(move.power).match(/^(\d+) × (\d+)(?:[–-](\d+))?击?$/);
 const target={defense:0};
 const min=moveDamage(move,unit,target,1,segments?Number(segments[2]):undefined);
 const max=segments?.[3]?moveDamage(move,unit,target,1,Number(segments[3])):min;
 return min===max?String(min):min+'–'+max;
}
function traitEffect(text){
 const content=document.createDocumentFragment();
 for(const part of text.split(/(\{\w+\.png\})/)){
   const key=part.match(/^\{(\w+)\.png\}$/)?.[1];
   if(!statNames[key]){content.append(part);continue}
   const icon=document.createElement('img');
   icon.src='../original/src/sprites/icons/tooltip/'+key+'.png';
   icon.alt=statNames[key];content.append(icon);
 }
 return content;
}
// The drawer and field tooltip share the same inspected fighter.
export function createPokemonInfo(board,{imprints,options,protection,toggleProtection,onRosterHover,battleClock=()=>0,absorbEnabled=()=>false}){
 const drawer=document.createElement('aside');
 drawer.id='pokemon-info';
 drawer.setAttribute('aria-label','宝可梦信息');
 drawer.innerHTML=`<h2><img alt=""><span></span></h2>
   <div class="info-evolution" hidden><progress aria-label="进化进度"></progress><span></span></div>
   <b class="info-level"></b><b class="info-capacity"></b>
   <button type="button" class="info-protection" aria-label="吞噬保护"><img alt=""></button>
   <div class="info-hp"><span></span><progress aria-label="生命"></progress></div>
   <div class="info-moves">${['普攻','技能','专属特性'].map(label=>
     `<article><header><small>${label}</small><span></span></header><h3></h3><p></p><footer><span>威力</span> <strong></strong></footer></article>`).join('')}</div>
   <ol class="info-slots" aria-label="刻印槽">${'<li><img hidden alt=""><span></span></li>'.repeat(5)}</ol>
   <section class="info-trait" aria-label="招募特性" hidden>
     <div class="info-trait-strip"></div>
     <div id="info-trait-detail" class="info-trait-detail" tabindex="0" aria-label="特性效果" hidden>
       <header><strong></strong><small></small></header><p></p>
     </div>
   </section>`;
 const tip=document.createElement('aside');
 tip.id='pokemon-summary';
 const groups=[
   [['hp','血量','tooltip/hp'],['speed','速度','tooltip/spd'],['rate','攻速','tooltip/aspd','次/分'],['range','射程','tooltip/dist','单位']],
   [['attack','攻击','tooltip/atk'],['defense','防御','imprinticons/shortsicons/shield'],
    ['mitigation','防御减伤','imprinticons/shortsicons/shield']],
 ];
 tip.setAttribute('aria-label','宝可梦数值');
 tip.innerHTML='<header><img alt=""><b></b></header><div class="summary-stats">'+groups.map(rows=>
   '<dl>'+rows.map(([key,label,icon,unit])=>`<dt><img alt="" src="../original/src/sprites/icons/${icon}.png">${label}</dt><dd data-stat="${key}"><span></span>${unit?`<small class="stat-unit">${unit}</small>`:''}</dd>`).join('')+'</dl>').join('')+'</div>'+
   '<footer class="summary-combat"><div><span data-summary-move></span><b data-summary-power></b></div></footer>';
 const statRows=[...tip.querySelectorAll('dd')];
 const rangeUnit=tip.querySelector('[data-stat="range"] .stat-unit');
 const combatRows=Array.from(tip.querySelectorAll('.summary-combat [data-summary-move],.summary-combat b'));
 const signature=document.createElement('aside');
 signature.className='signature-preview';
 signature.setAttribute('aria-label','固有刻印');
 signature.innerHTML='<small>刻印</small><section><img alt=""><b></b><span class="signature-effect"></span></section>';
 const drawerTrack=document.createElement('div');
 drawerTrack.className='info-drawer-track';
 drawerTrack.append(drawer);
 board.append(drawerTrack,tip,signature);
 let signatureId,held=null,previewing=false;
 function showSignature(unit){
   const id=absorbEnabled()&&unit?.id,imprint=families[id]?.imprint;
   signature.classList.toggle('visible',!!imprint);
   signature.setAttribute('aria-hidden',String(!imprint));
   setImprintSlot(signature.querySelector('section'),imprint?(imprintPreview[imprint.id]?.rarity??unit.grade):null);
   if(!imprint||id===signatureId)return;
   signatureId=id;
   const data=imprintPreview[imprint.id];
   signature.querySelector('img').src='../atlas/sprites/'+id+'.png';
   signature.querySelector('b').textContent=imprint.name+' I';
   const rule=signature.querySelector('.signature-effect');
   rule.hidden=!data?.description;
   rule.textContent=imprintDescription(data);
 }
 let current=null,locked=null,automatic=false,result,feedbackFrame;
 let hoverTimer,pendingHover,fade,tipSide,tipAbove;
 function clearHover(){
   clearTimeout(hoverTimer);pendingHover?.classList.remove('hover-candidate');pendingHover=null;fade?.cancel();fade=null;
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const panelHidden=-646,panelScale=board.offsetWidth/640;
 let panelX=panelHidden,panelTarget=panelHidden,panelSpeed=0,panelFrame=0,panelTime=0;
 function drawPanelPosition(){
   drawer.style.translate=Math.round(panelX*panelScale)+'px 0';
   drawer.hidden=panelX===panelHidden&&panelTarget===panelHidden;
 }
 function stepPanel(now){
   panelFrame=0;
   const dt=Math.max(0,Math.min(.05,(now-panelTime)/1000));
   panelTime=now;
   panelSpeed=Math.max(-2000,Math.min(2000,panelSpeed+((panelTarget-panelX)*85-15*panelSpeed)*dt));
   panelX+=panelSpeed*dt;
   if(Math.abs(panelTarget-panelX)<.5&&Math.abs(panelSpeed)<5){
     panelX=panelTarget;panelSpeed=0;
   }else panelFrame=requestAnimationFrame(stepPanel);
   drawPanelPosition();
 }
 function setDrawerOpen(visible){
   drawer.classList.toggle('visible',visible);
   drawer.setAttribute('aria-hidden',String(!visible));
   panelTarget=visible?0:panelHidden;
   if(reduced.matches){
     cancelAnimationFrame(panelFrame);panelFrame=0;
     panelX=panelTarget;panelSpeed=0;drawPanelPosition();
   }else if(!panelFrame&&(panelX!==panelTarget||panelSpeed)){
     panelTime=performance.now();
     panelFrame=requestAnimationFrame(stepPanel);
   }
 }
 drawPanelPosition();
 reduced.addEventListener('change',()=>setDrawerOpen(panelTarget===0));
 function clearResult(){
   cancelAnimationFrame(feedbackFrame);
   if(result?.row){
     result.row.classList.remove('absorb-impact');
     for(const prop of ['--slot-rise','--slot-scale','--slot-glow'])result.row.style.removeProperty(prop);
   }
   result=null;
 }
 function notifyAbsorb(unit,el,slot){
   clearResult();
   if(!el)return;
   if(!locked)open(unit,el,true);
   const row=slot?drawer.querySelectorAll('.info-slots li')[slot-1]:null;
   result={row,recipient:unit.imprints};
   let age=0,last=performance.now();
   function tick(now){
     age+=Math.min(100,Math.max(0,now-last));last=now;
     if(age>=1300){
       clearResult();if(automatic)hide();
       return;
     }
     if(row){
       const show=age<1000&&current?.unit.imprints===result.recipient;
       row.classList.toggle('absorb-impact',show);
       if(show){
         const impact=Math.max(0,1-age*.003);
         row.style.setProperty('--slot-scale',reduced.matches?1:1+.1*impact);
         row.style.setProperty('--slot-rise',(reduced.matches?0:-20*Math.exp(-age*.01))+'px');
         row.style.setProperty('--slot-glow',reduced.matches?.28:Math.min(1,.8*impact+.25*(1+Math.sin(now*.015))));
       }
     }
     feedbackFrame=requestAnimationFrame(tick);
   }
   tick(last);
 }
 const text=(selector,value)=>drawer.querySelector(selector).textContent=value;
 const info=growthInfo();drawer.append(info.anchor);
 const lock=drawer.querySelector('.info-protection');
 lock.onclick=()=>{if(current){toggleProtection(current.unit);refresh()}};
 const evolution=drawer.querySelector('.info-evolution');
 const evolutionBar=evolution.querySelector('progress');
 const evolutionText=evolution.querySelector('span');
 const traitCard=drawer.querySelector('.info-trait');
 const traitStrip=traitCard.querySelector('.info-trait-strip');
 const traitDetail=traitCard.querySelector('.info-trait-detail');
 let traitKey,shownTrait,pinnedTrait,shownEffect,displayedTraits=[];
 function updateTraitEffect(trait,definition){
   const effect=traitText(trait,definition);
   if(effect===shownEffect)return;
   shownEffect=effect;
   traitDetail.querySelector('p').replaceChildren(traitEffect(effect));
 }
 function showTrait(entry){
   if(shownTrait===entry)return;
   shownTrait?.button.setAttribute('aria-expanded','false');
   shownTrait=entry;
   traitDetail.hidden=!entry;
   traitDetail.scrollTop=0;
   if(!entry)return;
   const {button,definition,index}=entry;
   button.setAttribute('aria-expanded','true');
   traitDetail.querySelector('strong').textContent=definition.name;
   traitDetail.querySelector('small').textContent=traitRarities[definition.rarity]+'特性';
   updateTraitEffect(displayedTraits[index],definition);
 }
 function closeTraits(){
   pinnedTrait=undefined;
   showTrait();
 }
 function renderTraits(unit){
   const traits=displayedTraits=(unit.traits??[unit.trait]).filter(trait=>options[trait?.id]);
   const key=JSON.stringify(traits.map(({id,variant})=>[id,variant]));
   if(key===traitKey){
     if(shownTrait)updateTraitEffect(traits[shownTrait.index],shownTrait.definition);
     return;
   }
   traitKey=key;
   closeTraits();
   traitCard.hidden=!traits.length;
   traitStrip.replaceChildren(...traits.map((trait,index)=>{
     const definition=options[trait.id];
     const button=document.createElement('button');
     button.type='button';
     button.dataset.rarity=definition.rarity;
     button.setAttribute('aria-label',definition.name+'，'+traitRarities[definition.rarity]+'特性');
     button.setAttribute('aria-expanded','false');
     button.setAttribute('aria-controls',traitDetail.id);
     const icon=document.createElement('img');
     icon.alt='';icon.src='../original/'+definition.icon;button.append(icon);
     const entry={button,definition,index};
     button.onpointerenter=e=>{if(e.pointerType==='mouse')showTrait(entry)};
     button.onpointerleave=()=>showTrait(pinnedTrait);
     button.onfocus=()=>showTrait(entry);
     button.onblur=e=>{if(!traitDetail.contains(e.relatedTarget))showTrait(pinnedTrait)};
     button.onclick=()=>{
       if(!locked&&current)pin(current.unit,current.el);
       pinnedTrait=pinnedTrait===entry?undefined:entry;
       showTrait(pinnedTrait);
     };
     return button;
   }));
   traitStrip.scrollLeft=0;
 }
 function showEvolution(unit){
   const species=unit.enemy?null:families[unit.id];
   const next=species?.next;
   evolution.hidden=!next;
   if(!next)return;
   evolutionBar.hidden=false;
   const [targetLevel,...targets]=next;
   let start=1;
   for(let id=unit.baseSpecies;id&&id!==unit.id;){
     const step=families[id]?.next;
     if(!step)break;
     [start,id]=step;
   }
   evolutionBar.max=targetLevel-start;
   evolutionBar.value=unit.level-start;
   evolutionBar.setAttribute('aria-valuetext',unit.level+' / '+targetLevel+' 级，下一形态 '+targets.map(id=>families[id].name).join('／'));
   evolutionText.textContent='进化 Lv.'+unit.level+'/'+targetLevel;
 }
 function refresh(){
   if(!current)return;
   const {unit:u}=current;
   drawer.setAttribute('aria-label',u.enemy?'怪物信息':'宝可梦信息');
   tip.setAttribute('aria-label',u.enemy?'怪物数值':'宝可梦数值');
   info.show(u.levelGrowth);
   const protectedUnit=protection(u);
   lock.hidden=protectedUnit===undefined;
   if(!lock.hidden){
     lock.setAttribute('aria-pressed',String(protectedUnit));
     lock.title=protectedUnit?'解除吞噬保护':'保护此队员免于被吞噬';
     const src='../original/src/sprites/icons/sloticons/'+(protectedUnit?'absorblock':'absorbunlock')+'.png';
     if(lock.firstChild.getAttribute('src')!==src)lock.firstChild.src=src;
   }
   text('h2 span',u.name);text('.info-level',u.enemy?(u.boss?'敌方首领':'敌方怪物'):(gradeNames[u.grade]??'普通')+' · Lv. '+u.level);
   showEvolution(u);
   text('.info-hp span',Math.ceil(u.hp)+' / '+u.max);
   const hp=drawer.querySelector('.info-hp progress');hp.max=u.max;hp.value=u.hp;
   drawer.querySelector('h2 img').src=fighterPortrait(u.id);
   const kit=displayKit(u);
   const route=branchRecord(u)&&recruitBranches[u.id]?.[u.recruitBranch];
   drawer.querySelectorAll('.info-moves article').forEach((card,i)=>{
     if(i===2){
       card.hidden=!route; if(!route)return;
       card.querySelector('header small').textContent='专属特性';
       card.querySelector('header span').textContent=route.name;
       card.querySelector('h3').textContent=route.trait[0];
       card.querySelector('p').textContent=route.trait[1];
       card.querySelector('footer').hidden=true;return;
     }
     const move=kit?.[i];card.hidden=!move;
     if(!move)return;
     card.querySelector('header span').textContent=[move.type==='无属性'?'':move.type,move.category==='变化'?'变化':''].filter(Boolean).join('／');
     card.querySelector('header small').textContent=i?'技能':'普攻 · '+move.reach;
     card.querySelector('h3').textContent=move.name;
     card.querySelector('p').textContent=move.effect;
     const levelDamage=move.power==='等级浮动';
     card.querySelector('footer span').textContent=levelDamage?'基础伤害':'威力';
     card.querySelector('strong').textContent=levelDamage?basicDamagePreview(move,u):move.power;
     if(!i&&u.stringBonus)card.querySelector('p').append(' 紧绷弓弦使普攻伤害提高 '+Math.round(u.stringBonus*100)+'%。');
   });
   const capacity=imprintSlotCapacity(u);
   const capacityLabel=drawer.querySelector('.info-capacity');
   capacityLabel.hidden=Boolean(u.enemy);
   capacityLabel.textContent='刻印槽 '+capacity;
   drawer.querySelector('.info-slots').hidden=Boolean(u.enemy);
   drawer.querySelectorAll('.info-slots li').forEach((row,i)=>{
     const available=i<capacity,imprint=available&&u.imprints?.[i+1];
     const def=imprint&&imprints[imprint.id];
     row.dataset.available=String(available);
     if(imprint)row.dataset.imprintGrade=imprintPreview[imprint.id]?.rarity??imprint.rarity??'normal';
     else delete row.dataset.imprintGrade;
     row.querySelector('span').textContent=imprint?(def?.name||imprint.name||imprint.id)+' '+(['I','II','III','IV','V'][Math.max(1,imprint.level||1)-1]||imprint.level):available?'空':'锁定';
     const image=row.firstChild,path=def?.icon||imprint?.icon;
     const src=path?'../original/'+path:imprint&&imprintPortrait(imprint);
     image.hidden=!src;if(src)image.src=src;
     showSlotDetail(row,imprint,def);
   });
   renderTraits(u);
   tip.querySelector('b').textContent=u.name;
   tip.querySelector('header img').src=drawer.querySelector('h2 img').src;
   updateStats(u,kit[0]);
   position();
 }
 function updateStats(u,basic){
   const speed=(u.speed??speciesSpeed[u.id])*(u.previewMount?.speed??1);
   const clock=battleClock();
   const haste=u.hasteUntil>clock?1+traitValue(u.trait,options)/100:1;
   const rapid=u.rapidStart!==undefined&&rapidReloadUntil(u,clock)===clock?u.rapidBonus:0;
   const familyRate=currentFamilyAttackRate(u,clock);
   const pursuit=pursuitFactor(u,u.combatTarget,clock);
   const rate=10*familyRate*pursuit/attackInterval(u,haste+rapid);
   const attack=effectiveAttack(u)*(u.previewMount?.attack??1),defense=effectiveDefense(u);
   const values={hp:Math.ceil(u.hp),speed:Math.round(speed*stageRatio(u.speedStage)),rate:Math.round(rate*60),
     range:basic?.castRange?Math.round(basic.castRange+(u.equipmentMount?.range??u.previewMount?.range??0)):basic?.reach??'—',
     attack:Math.round(attack),defense:Math.round(defense),
     mitigation:Math.round(100*(1-defenseDamageFraction(defense)))+'%'};
   const raised={hp:u.trainingHp,rate:u.trainingSpeed||rapid||pursuit>1,
     attack:u.trainingAttack||u.equipmentMount?.kind==='camel',speed:u.equipmentMount?.kind==='camel'||u.previewMount?.kind==='camel',
     range:u.equipmentMount?.kind==='tower'||u.previewMount?.kind==='tower'};
   const stages={speed:u.speedStage,defense:u.defenseStage,mitigation:u.defenseStage,
     attack:attack-u.attack,rate:rate-10/u.delay};
   for(const dd of statRows){
     const key=dd.dataset.stat;
     const label=String(values[key]);
     if(dd.firstElementChild.textContent!==label)dd.firstElementChild.textContent=label;
     const change=stages[key]??0;
     dd.classList.toggle('stat-raised',change>0||change===0&&Boolean(raised[key]));
     dd.classList.toggle('stat-reduced',change<0);
   }
   rangeUnit.hidden=!basic?.castRange;
   const combatValues=basic?[[basic.name,basic.type==='无属性'?'':basic.type,basic.category==='变化'?'变化':''].filter(Boolean).join(' · '),basic.power==='—'?'':'威力 '+basic.power]:['',''];
   combatRows.forEach((row,i)=>{if(row.textContent!==combatValues[i])row.textContent=combatValues[i]});
 }
 function available(unit,el){
   return el.isConnected&&!el.hidden&&(!unit.enemy||unit.hp>0);
 }
 function position(){
   if(current&&!available(current.unit,current.el)){hide();return}
   const el=current?.el,actors=el?.parentElement;
   if(!actors||tip.hidden)return;
   const w=tip.offsetWidth,h=tip.offsetHeight,gap=8;
   let x,top,minTop,maxTop;
   if(el.tagName==='BUTTON'){
     const anchorX=actors.offsetLeft+el.offsetLeft+el.offsetWidth/2;
     const anchorY=actors.offsetTop+el.offsetTop+el.offsetHeight/2;
     const offset=25;
     tipSide??=anchorX+w+offset<=board.offsetWidth;
     tipAbove??=anchorY-h-offset>=0;
     x=Math.round(Math.max(0,Math.min(board.offsetWidth-w,tipSide?anchorX+offset:anchorX-w-offset)));
     minTop=0;maxTop=board.offsetHeight-h;
     top=Math.round(Math.max(minTop,Math.min(maxTop,tipAbove?anchorY-h-offset:anchorY+offset)));
   }else{
     const right=el.offsetLeft+el.offsetWidth+gap,left=el.offsetLeft-w-gap;
     const fitsRight=right+w+gap<=actors.offsetWidth,fitsLeft=left>=gap;
     if(fitsRight!==fitsLeft||tipSide==null)tipSide=fitsRight||!fitsLeft;
     x=actors.offsetLeft+Math.max(gap,Math.min(actors.offsetWidth-w-gap,tipSide?right:left));
     minTop=actors.offsetTop+gap;maxTop=actors.offsetTop+actors.offsetHeight-h-gap;
     top=Math.max(minTop,Math.min(maxTop,actors.offsetTop+el.offsetTop+(el.offsetHeight-h)/2));
   }
   tip.style.left=x+'px';
   if(signature.classList.contains('visible')&&x<signature.offsetLeft+signature.offsetWidth&&
      x+w>signature.offsetLeft&&top<signature.offsetTop+signature.offsetHeight&&top+h>signature.offsetTop){
     const below=signature.offsetTop+signature.offsetHeight+gap,above=signature.offsetTop-h-gap;
     if(below<=maxTop)top=below;
     else if(above>=minTop)top=above;
   }
   tip.style.top=top+'px';
 }
 function hide(){
   pinRequest++;
   clearHover();clearResult();automatic=false;
   closeTraits();
   current?.el.classList.remove('inspected');
   battleHover?.el.classList.remove('hover-candidate','roster-hover');
   battleHover=undefined;
   current=null;locked=null;showSignature(held?.unit);
   drawer.classList.remove('locked');tip.classList.remove('locked');tip.hidden=true;setDrawerOpen(false);
 }
 function showUnit(unit,el,auto,summary){
   automatic=auto;
   if(current?.el!==el){
     current?.el.classList.remove('inspected');tipSide=tipAbove=undefined;closeTraits();traitStrip.scrollLeft=0;
   }
   el.classList.toggle('inspected',!auto);
   current={unit,el};tip.hidden=!summary;refresh();setDrawerOpen(true);
 }
 function open(unit,el,auto=false){
   clearHover();showUnit(unit,el,auto,!auto);
 }
 function pin(unit,el){
   if(!available(unit,el))return;
   locked={unit,el};drawer.classList.add('locked');tip.classList.add('locked');showSignature(held?.unit??unit);open(unit,el)
 }
 const actors=board.querySelector('#actors'),fighters=new WeakMap(),alphaSheets=new Map();
 let pointer,battleHover,lastBattleSelection,lastRosterSelection,pinRequest=0;
 function sheetFor(pic){
   const style=getComputedStyle(pic),path=style.backgroundImage.match(/^url\("(.*)"\)$/)?.[1];
   if(!path)return {};
   if(!alphaSheets.has(path)){
     const record={};
     alphaSheets.set(path,record);
     record.ready=loadMask(path).then(mask=>{record.mask=mask},()=>{alphaSheets.delete(path)});
   }
   return {style,...alphaSheets.get(path)};
 }
 function rosterAt(x,y,source){
   const hits=document.elementsFromPoint(x,y);
   const native=source?.closest('.roster-hit')?.closest('button.fighter');
   if(!native&&!hits[0]?.closest('#actors button.fighter:not(:disabled)'))return;
   const candidates=new Set(hits.filter(hit=>hit.classList.contains('roster-hit')).map(hit=>hit.closest('button')));
   // Native mouse targeting retains fractional pixels that contextmenu can round away.
   if(native)candidates.add(native);
   let best,distance=Infinity,depth=-Infinity;
   for(const el of actors.children){
     if(!candidates.has(el)||el.disabled)continue;
     const body=el.getBoundingClientRect(),foot=body.bottom;
     const d=(x-body.left-body.width/2)**2+(y-foot)**2;
     const entry=fighters.get(el);
     if(!entry)continue;
     if(d<distance||d===distance&&(foot>depth||foot===depth&&entry.unit.imprints===lastRosterSelection)){
       best=entry;distance=d;depth=foot;
     }
   }
   return best;
 }
 function meterMember(memberId){
   if(!memberId)return;
   for(const el of actors.children){
     const entry=fighters.get(el);
     if(entry?.unit.killRecord?.memberId===memberId&&available(entry.unit,el))return entry;
   }
 }
 function battleTarget(point,loading){
   const surface=document.elementFromPoint(point.x,point.y);
   if(surface?.closest('#actors button.fighter'))return rosterAt(point.x,point.y);
   const portrait=surface?.closest('.meter-open #battle-meter .meter-portrait[data-member-id]');
   if(portrait)return meterMember(portrait.dataset.memberId);
   if(!surface||!(actors.contains(surface)||surface.id==='arena'||surface===board))return;
   let best,bestDistance=Infinity,bestDepth=-Infinity;
   for(const el of actors.children){
     const entry=fighters.get(el);
     if(!entry||el.tagName==='BUTTON'||!available(entry.unit,el))continue;
     const pic=entry.pic,rect=pic.getBoundingClientRect();
     if(point.x<rect.left||point.x>=rect.right||point.y<rect.top||point.y>=rect.bottom)continue;
     const {style,mask,ready}=sheetFor(pic);
     if(!style||style.visibility!=='visible')continue;
     if(!mask){if(ready)loading?.push(ready);continue}
     const width=parseFloat(style.width),height=parseFloat(style.height);
     const pixel=parseFloat(style.backgroundSize)/mask.width;
     const x=(point.x-rect.left)/rect.width*width,y=(point.y-rect.top)/rect.height*height;
     const col=Math.floor(-parseFloat(style.backgroundPositionX)/pixel)+
       (parseFloat(style.scale)<0?Math.round(width/pixel)-1-Math.floor(x/pixel):Math.floor(x/pixel));
     const row=Math.floor((y-parseFloat(style.backgroundPositionY))/pixel);
     if(!(mask.alpha[row*mask.width+col]>2))continue;
     const body=el.getBoundingClientRect(),depth=body.bottom;
     const distance=(point.x-body.left-body.width/2)**2+(point.y-depth)**2;
     if(distance<bestDistance||distance===bestDistance&&(depth>bestDepth||depth===bestDepth&&lastBattleSelection===entry.unit)){
       best=entry;bestDistance=distance;bestDepth=depth;
     }
   }
   return best;
 }
 function trackBattleHover(){
   const next=pointer?battleTarget(pointer):undefined;
   if(next===battleHover)return;
   battleHover?.el.classList.remove('hover-candidate','roster-hover');
   // Moving directly between two opaque bodies preserves the original hover delay.
   const waiting=next&&!locked&&battleHover&&pendingHover===battleHover.el;
   if(!waiting)battleHover?.leave();
   battleHover=next;
   if(!next)return;
   if(next.el.tagName==='BUTTON'){
     next.el.classList.add('roster-hover');
     lastRosterSelection=next.unit.imprints;
     onRosterHover?.();
   }else lastBattleSelection=next.unit;
   if(locked||waiting){
     next.el.classList.add('hover-candidate');
     if(waiting){
       pendingHover=next.el;
       if(next.el.tagName==='BUTTON')showUnit(next.unit,next.el,false,false);
     }
   }else next.enter({pointerType:'mouse',buttons:0});
 }
 let rosterHoverFrame=0;
 function followRosterPose(){
   rosterHoverFrame=0;
   if(!pointer||!actors.firstElementChild?.matches('button.fighter')||actors.querySelector('.placing'))return;
   const surface=document.elementFromPoint(pointer.x,pointer.y);
   if(!surface||!(actors.contains(surface)||surface.id==='arena'))return;
   trackBattleHover();
   rosterHoverFrame=requestAnimationFrame(followRosterPose);
 }
 function movePointer(e){
   if(e.buttons&&actors.querySelector('.placing'))return;
   pointer=e.pointerType==='mouse'&&!e.buttons?{x:e.clientX,y:e.clientY}:undefined;
   trackBattleHover();
   if(pointer&&!rosterHoverFrame&&actors.contains(e.target))rosterHoverFrame=requestAnimationFrame(followRosterPose);
 }
 board.addEventListener('pointermove',movePointer);
 board.addEventListener('pointerover',movePointer);
 board.addEventListener('pointerleave',()=>{pointer=undefined;trackBattleHover()});
 let rosterPress;
 board.addEventListener('pointerdown',e=>{
   rosterPress=null;
   if(e.button!==2||e.pointerType!=='mouse')return;
   const entry=rosterAt(e.clientX,e.clientY,e.target);
   if(entry)rosterPress={entry,x:e.clientX,y:e.clientY};
 },true);
 function pinBattle(e){
   const request=++pinRequest;
   const point={x:e.clientX,y:e.clientY},loading=[];
   const roster=e.target.closest('#actors button.fighter');
   const press=rosterPress;
   rosterPress=null;
   const samePress=e.type==='contextmenu'&&press&&Math.abs(press.x-point.x)<1&&Math.abs(press.y-point.y)<1&&
     available(press.entry.unit,press.entry.el);
   const target=samePress?press.entry:roster?rosterAt(point.x,point.y,e.target):battleTarget(point,loading);
   if(target||loading.length)e.preventDefault();
   if(!loading.length){if(target&&locked?.el!==target.el)pin(target.unit,target.el);return}
   Promise.all(loading).then(()=>{
     if(request!==pinRequest)return;
     const entry=battleTarget(point);
     if(entry)pin(entry.unit,entry.el);
   });
 }
 board.addEventListener('contextmenu',pinBattle);
 board.addEventListener('click',e=>{if(e.pointerType==='touch')pinBattle(e)});
 function bind(el,unit){
   if((locked||result)&&current&&!current.el.isConnected&&
       (current.unit===unit||unit.imprints&&current.unit.imprints===unit.imprints)){
     if(locked){locked={unit,el};showSignature(unit)}
     open(unit,el,automatic);
   }
   const inBattle=el.tagName!=='BUTTON';
   el.onpointerenter=e=>{
     if(locked||e.pointerType!=='mouse'||e.buttons||!available(unit,el))return;
     if(!tip.hidden||inBattle&&current){open(unit,el);return}
     clearHover();pendingHover=el;el.classList.add('hover-candidate');
     if(!inBattle)showUnit(unit,el,false,false);
     hoverTimer=setTimeout(()=>{
       const candidate=fighters.get(pendingHover);
       if(locked||!candidate||!available(candidate.unit,candidate.el)){clearHover();return}
       open(candidate.unit,candidate.el);
       if(!reduced.matches)fade=tip.animate([{opacity:0},{opacity:1}],{duration:150});
     },120);
   };
   el.onpointerleave=()=>{
     if(pendingHover===el)clearHover();
     if(held||locked||current?.el!==el)return;
     if(!inBattle){
       if(result){open(unit,el,true);return}
       if(tip.hidden){hide();return}
       setDrawerOpen(false);
     }
     clearHover();
     hoverTimer=setTimeout(()=>{
       if(!reduced.matches)fade=tip.animate([{opacity:1},{opacity:0}],{duration:150,fill:'forwards'});
       hoverTimer=setTimeout(hide,150);
     },250);
   };
   const pic=el.querySelector('.pokemon-sprite');
   fighters.set(el,{unit,el,pic,enter:el.onpointerenter,leave:el.onpointerleave});
   if(inBattle)sheetFor(pic);
   el.onpointerenter=el.onpointerleave=null;
 }
 board.addEventListener('contextmenu',e=>{if(locked)e.preventDefault()});
 const outside=e=>!drawer.contains(e.target)&&!tip.contains(e.target)&&!signature.contains(e.target);
 // Consume the dismissal click even when it lands on a lever or a fighter.
 document.addEventListener('pointerdown',e=>{
   if(locked&&e.button===0&&outside(e)){e.preventDefault();e.stopImmediatePropagation()}
 },true);
 document.addEventListener('click',e=>{
   if(locked&&e.button===0&&e.detail>0&&outside(e)){e.preventDefault();e.stopImmediatePropagation();pointer=undefined;hide()}
 },true);
 hide();
 return {bind,refresh,pinMember(memberId){const entry=meterMember(memberId);if(entry)pin(entry.unit,entry.el)},rosterAt:e=>rosterAt(e.clientX,e.clientY,e.target)?.el,syncHover:trackBattleHover,position(){trackBattleHover();if(current&&!tip.hidden)updateStats(current.unit,displayKit(current.unit)[0]);position()},pin,notifyAbsorb,dismiss:hide,
   hold(unit,el){held={unit,el};showSignature(unit);refresh()},
   preview(unit,el,active){
     if(!held||!active&&!previewing)return;
     previewing=active;
     const target=!active&&locked?locked:{unit,el};
     if(current?.el!==target.el)open(target.unit,target.el);
   },
   release(){
     if(!held)return;
     held=null;showSignature(locked?.unit);
     if(locked&&current?.el!==locked.el)open(locked.unit,locked.el);
     else if(previewing&&!locked)hide();
     previewing=false;
   },
   detach(){if(!locked&&!result)hide()},
   finishBinding(){if(current&&!current.el.isConnected)hide()}
 };
}
