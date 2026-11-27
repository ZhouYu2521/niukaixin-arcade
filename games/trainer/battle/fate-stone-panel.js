import {stoneCard,stoneEffect} from '../fate-stones.js?v=move-category-1';
import {gradeNames} from './forest-recruitment.js?v=move-category-1';

function element(tag,text,style){
 const node=document.createElement(tag);
 if(text!==undefined)node.textContent=text;
 if(style)node.className=style;
 return node;
}
function button(label,action,{disabled=false,secondary=false}={}){
 const node=element('button',label,secondary?'secondary':undefined);
 node.type='button';node.disabled=disabled;node.onclick=action;
 return node;
}

function bindStoneOdds(tile,stone,index){
 const icon=tile.querySelector('.fate-card-head > img'),tip=element('aside',undefined,'stone-odds-tip');
 icon.tabIndex=0;icon.alt=stone.name+'招募概率';
 tip.id='stone-odds-'+index;tip.popover='manual';tip.setAttribute('role','tooltip');
 tip.append(element('strong',stoneEffect(stone)));
 const grades=['normal','advanced',...(stone.special?['special']:[]),'rare','legendary','prism'];
 for(const grade of grades){
   const row=element('div'),label=element('span',gradeNames[grade]);
   label.dataset.grade=grade;row.append(label);
   const chance=100*(grade==='special'?stone.special:stone.weights[grade]??0);
   if(chance>0){
     row.append(element('b',(Math.abs(chance-Math.round(chance))<1e-6?Math.round(chance):chance.toFixed(1))+'%'));
   }else{
     const value=element('span'),lock=new Image();lock.alt='锁定';lock.src='../original/src/sprites/icons/sloticons/slotlock.png';
     value.append(lock);if(grade==='prism'&&stone.prismLocked)value.append('需要升级');row.append(value);
   }
   tip.append(row);
 }
 tile.append(tip);
 let frame,hover=false;
 function hide(){
   cancelAnimationFrame(frame);
   if(tip.matches(':popover-open'))tip.hidePopover();
   icon.removeAttribute('aria-describedby');
 }
 function position(){
   if(!tip.isConnected||!tip.matches(':popover-open'))return;
   const pane=tile.closest('dialog'),box=icon.getBoundingClientRect(),bounds=pane.getBoundingClientRect();
   if(!pane.open||!pane.matches(':modal')||box.bottom<=bounds.top||box.top>=bounds.bottom){hide();return}
   tip.style.left=Math.max(2,Math.min(innerWidth-tip.offsetWidth-2,box.left+(box.width-tip.offsetWidth)/2))+'px';
   tip.style.top=Math.max(2,Math.min(innerHeight-tip.offsetHeight-2,box.bottom+10))+'px';
   frame=requestAnimationFrame(position);
 }
 function update(){
   if(!hover&&!icon.matches(':focus-visible')){hide();return}
   if(tip.matches(':popover-open'))return;
   tip.showPopover();icon.setAttribute('aria-describedby',tip.id);position();
 }
 icon.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;update()}});
 icon.addEventListener('pointerleave',()=>{hover=false;update()});
 icon.addEventListener('focus',update);icon.addEventListener('blur',update);
}

function bindClaimHover(tile){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let hover=0,over=false,frame=0,last;
 function draw(now){
   frame=0;
   if(!tile.isConnected)return;
   const active=over||tile.matches(':has(:focus-visible)');
   const goal=Number(active);
   hover+=(goal-hover)*Math.min((now-last)*.012,1);
   last=now;
   const pixels=reduced.matches?0:Math.round(6*hover);
   tile.style.setProperty('--claim-lift',(-pixels*tile.offsetWidth/120)+'px');
   tile.toggleAttribute('data-claim-highlight',active);
   if(!reduced.matches&&Math.abs(goal-hover)>.003)frame=requestAnimationFrame(draw);
 }
 function update(){
   cancelAnimationFrame(frame);last=performance.now();frame=requestAnimationFrame(draw);
 }
 tile.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){over=true;update()}});
 tile.addEventListener('pointerleave',()=>{over=false;update()});
 tile.addEventListener('focusin',update);tile.addEventListener('focusout',update);
}

export function drawStonePanel(body,run,{wave,room,teamCap,units,reroll,use}){
 const available=run.rerollAvailable();
 const intro=element('p','队伍余位 '+room+' / '+teamCap+(available?'　·　可重掷 1 次':'') ,'fate-intro');
 const grid=element('div',undefined,'fate-grid');
 for(const card of run.cards){
  const {stone,task,target}=run.read(card);
  if(!stone)continue;
  const tile=stoneCard(stone,'../'),actions=element('div',undefined,'fate-actions');
  const counter=element('small',card.phase==='used'?'1/1':'0/1','fate-slot-count');
  counter.setAttribute('aria-label','已使用 '+counter.textContent);
  tile.dataset.phase=card.phase;
  tile.oncontextmenu=e=>e.preventDefault();
  tile.onpointerdown=e=>{
    if(e.pointerType!=='mouse')return;
    if(e.button===2&&available&&card.phase==='quest'){
      e.preventDefault();reroll(card);
    }else if(e.button===0&&(card.phase==='ready'||card.phase==='held')){
      e.preventDefault();use(card);
    }
  };
  if(card.phase==='used'){
   const lock=new Image();lock.alt='';lock.className='fate-lock';
   lock.src='../original/src/sprites/icons/stoneicon/000lock.png';
   const status=element('span','已锁定');
   const result=card.results?.map(unit=>gradeNames[unit.grade]+'·'+units[unit.symbol][1]).join('、');
   if(result)tile.title='已招募 '+result;
   tile.replaceChildren(lock,status,counter);grid.append(tile);continue;
  }
  if(card.phase==='ready'||card.phase==='held'){
    tile.style.setProperty('--stone-light',(stone.glowColor??[242,224,191]).join(' '));
    bindClaimHover(tile);
    tile.onclick=e=>{if(!e.target.closest('button')&&e.pointerType!=='mouse')use(card)};
  }
  bindStoneOdds(tile,stone,grid.children.length);
  const gradeBadge=tile.querySelector('.fate-grade'),img=new Image();img.alt=stone.grade;
  img.src='../original/src/sprites/icons/stoneicon/00'+stone.grade+'grade.png';gradeBadge.replaceChildren(img);
  if(['quest','ready','failed'].includes(card.phase)){
   const progress=element('div',undefined,'fate-progress'),label=task.label+' '+card.count+' / '+target+' '+task.unit;
   const bar=element('progress');bar.max=target;bar.value=card.count;bar.setAttribute('aria-label',label);
   const desc=element('span');
   for(const part of task.label.split(/(\{(?:hp|gold|pwr)\.png\})/)){
    if(!part.startsWith('{')){desc.append(part);continue}
    const icon=new Image();icon.className='quest-inline-icon';const name=part.slice(1,-5);
    icon.src='../original/src/sprites/icons/tooltip/'+name+'.png';
    icon.alt={hp:'生命',gold:'金币',pwr:'星级'}[name];desc.append(icon);
   }
   progress.append(desc,element('span',card.count+' / '+target+' '+task.unit),bar);tile.append(progress);
   if(card.phase==='ready')actions.append(button('激活命运石',()=>use(card)));
   if(card.phase==='failed')actions.append(element('small','任务失败'));
   else if(card.phase==='quest'){
    const left=card.quest?.deadline-wave+1;
    actions.append(element('small',left>=1?'剩余'+left+'波':'未完成'));
   }
   if(available&&card.phase==='quest'){
    const action=button('重掷',()=>reroll(card),{secondary:true});
    action.setAttribute('aria-label','重掷任务');action.classList.add('fate-reroll');
    const icon=new Image();icon.alt='';icon.src='../original/src/sprites/icons/tooltip/mouserightsmall.png';
    action.prepend(icon);tile.dataset.reroll='';actions.append(action);
   }
  }else if(card.phase==='held'){
   actions.append(button(card.candidates?'选择宝可梦':'激活命运石',()=>use(card)));
  }else{
   const recruits=card.results?.map(candidate=>gradeNames[candidate.grade]+'·'+units[candidate.symbol][1]);
   actions.append(element('small',recruits?.length?'已招募 '+recruits.join('、'):'已使用'));
  }
  tile.append(actions,counter);grid.append(tile);
 }
 body.append(intro,grid);
}
