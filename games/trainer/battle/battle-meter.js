import {fighterPortrait} from './forest-enemies.js?v=move-category-1';

import {setMeterSlot} from './imprint-slot.js';

import {totalBattleDamage} from './forest-stats.js?v=move-category-1';
export {totalBattleDamage,recordItemDamage} from './forest-stats.js?v=move-category-1';
const pages={damage:'伤害',taken:'承伤',heal:'治疗',kills:'击杀'};
const art='../original/src/sprites/';
const itemHeals=['急救包','治愈之泉','文柚果','誓约头盔'];
function values(unit,page){
 const rounded=value=>Math.max(0,Math.round(value??0));
 if(page==='damage'){
   const total=rounded(totalBattleDamage(unit));
   const skill=Math.min(total,rounded(unit.special));
   const item=Math.min(total-skill,rounded(unit.item));
   const imprint=Math.min(total-skill-item,rounded(unit.imprintDamage));
   return [total-skill-item-imprint,item,skill,imprint];
 }
 if(page==='taken')return [rounded(unit.taken),0,rounded(unit.absorbed)];
 if(page==='heal'){
   const total=rounded(unit.heal);
   const items=Math.min(total,rounded(itemHeals.reduce((sum,key)=>sum+(unit.healSources?.[key]??0),0)));
   return [total-items,items];
 }
 return [rounded(unit.kills),0,0];
}
export function healingTargets(unit){
 if(!unit.healRecipients)return unit.healTargets??[];
 return Array.from(unit.healRecipients,([target,amount])=>({name:target.name,amount,self:target===unit}));
}
function healingTip(unit){
 const total=Math.round(unit.heal??0),detail={label:'治疗量',total,sections:[]};
 if(total<=0)return detail;
 function section(rows,limit,title){
   rows.sort((a,b)=>b.amount-a.amount||(a.name<b.name?-1:Number(a.name>b.name)));
   if(limit&&rows.length>limit){
     const rest=rows.splice(limit-1);
     rows.push({name:'其他',amount:rest.reduce((sum,row)=>sum+row.amount,0)});
   }
   function roundedParts(values,target){
     const parts=values.map(Math.floor);
     const order=values.map((_,i)=>i).sort((a,b)=>(values[b]-parts[b])-(values[a]-parts[a]));
     const remainder=target-parts.reduce((sum,n)=>sum+n,0);
     if(order.length&&remainder>0){
       const each=Math.floor(remainder/order.length),extra=remainder%order.length;
       order.forEach((i,rank)=>{parts[i]+=each+Number(rank<extra)});
     }
     return parts;
   }
   const amounts=roundedParts(rows.map(row=>row.amount),total);
   const percents=roundedParts(amounts.map(amount=>amount*100/total),100);
   detail.sections.push({title,rows:rows.flatMap(({name},i)=>amounts[i]?[{name,amount:amounts[i],percent:percents[i]}]:[])});
 }
 const sources=Object.entries(unit.healSources??{}).filter(([,amount])=>amount>0);
 section(sources.length?sources.map(([name,amount])=>({name,amount})):[{name:'其他',amount:total}]);
 const targets=healingTargets(unit).filter(target=>target.amount>0);
 if(targets.some(target=>!target.self))section(targets,6,'治疗目标');
 return detail;
}
export function createBattleMeter(board,trigger,report,syncHover=()=>{},pinMember=()=>{}){
 const panel=document.createElement('aside');
 panel.id='battle-meter';panel.inert=true;panel.setAttribute('aria-labelledby','meter-title');
 panel.innerHTML='<header><span class="report-bars" aria-hidden="true"></span><h2 id="meter-title"></h2></header><div class="meter-empty" hidden><img src="../atlas/item-icons/vs-recorder.png" alt=""><div><strong></strong><small></small></div></div><div class="meter-list" role="listbox" tabindex="-1" aria-label="战报队员"></div><nav aria-label="战斗统计分类"></nav>';
 board.append(panel);
 const title=panel.querySelector('h2'),list=panel.querySelector('.meter-list'),tabs=panel.querySelector('nav');
 const empty=panel.querySelector('.meter-empty');
 let page='damage',open=false,pointer,savedScroll=0,scrollTarget=0,scrollFrame=0;
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const motion=new WeakMap(),rowDetails=new WeakMap();
 let shownTip;
 let views=[],animationFrame=0,lastFrame=0;
 let selectedMember;
 function selectRow(view,reveal){
   for(const item of views)item.row.setAttribute('aria-selected',String(item===view));
   selectedMember=view?.member;
   if(!view){list.removeAttribute('aria-activedescendant');return}
   list.setAttribute('aria-activedescendant',view.row.id);
   if(reveal){
     cancelAnimationFrame(scrollFrame);scrollFrame=0;
     const top=view.row.offsetTop,bottom=top+view.row.offsetHeight;
     if(top<list.scrollTop)list.scrollTop=top;
     else if(bottom>list.scrollTop+list.clientHeight)list.scrollTop=bottom-list.clientHeight;
   }
 }
 function navigateRows(event){
   if(!open||tabs.inert)return;
   if(tabs.contains(event.target)&&['ArrowLeft','ArrowRight'].includes(event.key)){
     event.preventDefault();
     const buttons=Array.from(tabs.children),step=event.key==='ArrowRight'?1:-1;
     const button=buttons[(buttons.indexOf(event.target.closest('button'))+step+buttons.length)%buttons.length];
     button.focus();button.click();return;
   }
   if(!views.length)return;
   const inList=document.activeElement===list,index=views.findIndex(v=>v.member===selectedMember);
   if(event.key==='ArrowDown'||event.key==='ArrowUp'){
     event.preventDefault();
     const step=event.key==='ArrowDown'?1:-1;
     const next=inList?Math.max(0,Math.min(views.length-1,index+step)):step>0?0:views.length-1;
     list.focus({preventScroll:true});selectRow(views[next],true);
   }else if(inList&&['ArrowRight','ArrowLeft'].includes(event.key)){
     event.preventDefault();tabs.querySelector('[aria-pressed="true"]').focus();
   }else if(inList&&(event.key==='Enter'||event.key===' '||event.key==='ContextMenu'||event.shiftKey&&event.key==='F10')){
     event.preventDefault();
     if(!event.repeat)pinMember(views[index]?.memberId);
   }
 }
 panel.addEventListener('keydown',navigateRows);
 trigger.addEventListener('keydown',navigateRows);
 function follow(value,target,rate,dt,epsilon){
   const next=target+(value-target)*Math.exp(-rate*dt);
   return Math.abs(next-target)<epsilon?target:next;
 }
 function drawRows(now){
   animationFrame=0;
   const dt=Math.max(0,Math.min(.1,(now-lastFrame)/1000));lastFrame=now;
   let moving=false;
   for(const view of views){
     const {state,row,number,track,widths,index,target,live}=view;
     const snap=reduced.matches||(!live&&!state.tabReplay);
     state.time=Math.min(.65,state.time+dt);
     if(snap||target<=state.value||state.time===.65)state.value=target;
     else state.value=state.start+(target-state.start)*state.time/.65;
     number.textContent=Math.floor(state.value+.0001);
     state.index=snap?index:follow(state.index,index,8,dt,.001);
     row.style.transform=state.index===index?'':'translateY('+((state.index-index)*100)+'%)';
     moving||=state.value!==target||state.index!==index;
     widths.forEach((width,i)=>{
       const value=snap?width:follow(state.widths[i]??0,width,9,dt,.0005);
       state.widths[i]=value;track.children[i].style.width=100*value+'%';
       moving||=value!==width;
     });
   }
   updateTip();
   if(moving)animationFrame=requestAnimationFrame(drawRows);
 }
 const tip=document.createElement('aside');tip.className='meter-tip';tip.hidden=true;
 tip.setAttribute('role','tooltip');board.append(tip);
 function updateTip(){
   syncHover();
   const hit=pointer&&document.elementFromPoint(pointer.x,pointer.y);
   if((!open&&progress<=.01)||!hit||!panel.contains(hit)){tip.hidden=true;return}
   const track=hit.closest('.meter-track');
   let message=hit.closest('[data-meter-tip]')?.dataset.meterTip;
   if(track&&(page==='damage'||page==='taken')){
     // Original p15 probes the settled bar lengths even during the count-up.
     const rect=track.getBoundingClientRect(),fraction=(pointer.x-rect.left)/rect.width;
     message=Array.from(track.children).find(segment=>
       segment.dataset.meterTip&&fraction<Number(segment.dataset.end)
     )?.dataset.meterTip;
   }
   const detail=rowDetails.get(hit.closest('.meter-row'));
   if(!message&&!detail){tip.hidden=true;return}
   if(shownTip!==(detail??message)){
     shownTip=detail??message;
     tip.classList.toggle('meter-columns',!!detail);
     if(detail){
       const fragment=document.createDocumentFragment();
       function cell(text,kind){
         const span=document.createElement('span');
         span.className=kind;span.textContent=text;fragment.append(span);
       }
       cell(detail.label,'meter-label');cell(detail.total,'meter-total');
       for(const section of detail.sections){
         if(section.title)cell(section.title,'meter-section');
         for(const entry of section.rows){
           cell(entry.name,'meter-source');cell(entry.percent+'%','meter-percent');cell(entry.amount,'meter-amount');
         }
       }
       tip.replaceChildren(fragment);
     }else tip.textContent=message;
   }
   tip.hidden=false;
   const rect=board.getBoundingClientRect(),scale=rect.width/board.offsetWidth;
   const x=(pointer.x-rect.left)/scale,y=(pointer.y-rect.top)/scale;
   const gap=10,w=tip.offsetWidth,h=tip.offsetHeight;
   const left=x+gap+w>board.offsetWidth?x-w-gap:x+gap;
   const top=y-h-gap<0?y+gap:y-h-gap;
   tip.style.left=Math.max(0,Math.min(board.offsetWidth-w,left))+'px';
   tip.style.top=Math.max(0,Math.min(board.offsetHeight-h,top))+'px';
 }
 board.addEventListener('pointermove',e=>{
   if(e.pointerType!=='mouse')return;
   pointer={x:e.clientX,y:e.clientY};
   if(open||progress>.01)updateTip();
 });
 board.addEventListener('pointerleave',()=>{pointer=null;tip.hidden=true});
 list.addEventListener('wheel',e=>{
   if(!open&&progress<=.01)return;
   const limit=list.scrollHeight-list.clientHeight,delta=e.deltaY;
   if(limit<=0||!delta)return;
   e.preventDefault();
   scrollTarget=Math.max(0,Math.min(limit,(scrollFrame?scrollTarget:list.scrollTop)+18*Math.sign(delta)));
   if(scrollFrame)return;
   let last=performance.now(),position=list.scrollTop;
   function advance(now){
     position+=(scrollTarget-position)*Math.min(1,(now-last)*.014);last=now;
     const done=Math.abs(position-scrollTarget)<.5||matchMedia('(prefers-reduced-motion:reduce)').matches;
     list.scrollTop=done?scrollTarget:position;updateTip();
     scrollFrame=done?0:requestAnimationFrame(advance);
   }
   scrollFrame=requestAnimationFrame(advance);
 },{passive:false});
 for(const [id,name] of Object.entries(pages)){
   const button=document.createElement('button'),img=document.createElement('img');
   button.type='button';button.dataset.meterTip=name;button.setAttribute('aria-label',name);
   img.src=art+'icons/dpstab/'+id+'.png';img.alt='';button.append(img,document.createTextNode(name));tabs.append(button);
   function selectPage(){
     if(!open||tabs.inert||page===id)return;
     page=id;
     for(const {state} of views){
       state.value=state.start=state.time=0;
       state.target=undefined;state.widths=[];state.tabReplay=true;
     }
     refresh();
   }
   button.onpointerdown=e=>{if(e.pointerType==='mouse'&&e.button===0)selectPage()};
   button.onclick=e=>{if(e.pointerType!=='mouse')selectPage()};
   button.dataset.page=id;
 }
 function refresh(){
   if(!open&&progress<=.01)return;
   const {current,team}=report();
   title.textContent=(current?'当前':'上次')+pages[page];
   for(const b of tabs.children)b.setAttribute('aria-pressed',b.dataset.page===page);
   const rows=team.map(u=>{
     const parts=values(u,page);
     return {u,parts,total:parts.reduce((a,b)=>a+b,0)};
   }).sort((a,b)=>b.total-a.total
     ||Math.round(totalBattleDamage(b.u))-Math.round(totalBattleDamage(a.u))
     ||(a.u.name<b.u.name?-1:Number(a.u.name>b.u.name)));
   const fragment=document.createDocumentFragment(),max=Math.max(0,...rows.map(row=>row.total))||1;
   views=[];
   for(const [index,{u,parts,total}] of rows.entries()){
     const row=document.createElement('div');row.className='meter-row';row.id='meter-row-'+index;row.setAttribute('role','option');
     const portrait=document.createElement('span');portrait.className='meter-portrait';
     if(u.killRecord?.memberId)portrait.dataset.memberId=u.killRecord.memberId;
     if(u.id){const img=document.createElement('img');img.src=fighterPortrait(u.id);img.alt='';portrait.append(img)}
     setMeterSlot(portrait,u.grade);
     const name=document.createElement('span');name.className='meter-unit';name.textContent=u.name;
     const track=document.createElement('span');track.className='meter-track';
     const breakdown=page==='damage'?['普攻伤害','道具伤害','技能伤害','刻印伤害']:['生命承伤','','护盾抵挡'];
     let cumulative=0;
     parts.forEach((n,i)=>{const segment=document.createElement('i');
       cumulative+=n;
       if(n>0&&(page==='damage'||page==='taken')){
         segment.dataset.end=cumulative/max;
         segment.dataset.meterTip=breakdown[i];
       }
       if(page==='damage'&&i===1&&n>0&&u.itemDamageBy){
         const entries=Object.entries(u.itemDamageBy).sort(([a,x],[b,y])=>Math.round(y)-Math.round(x)||(a<b?-1:Number(a>b)));
         for(const [label,amount] of entries)segment.dataset.meterTip+='\n'+label+'　'+Math.round(amount);
       }
       track.append(segment)});
     const number=document.createElement('b');number.textContent=Math.round(total);
     if(page==='heal')rowDetails.set(row,healingTip(u));
     if(page==='kills'){
       const record=u.killRecord;
       const hasCount=Number.isFinite(record?.count);
       rowDetails.set(row,{label:hasCount?(record.partial?'已记录击杀':'总击杀'):'本波击杀',
         total:hasCount?record.count:Math.round(total),sections:[]});
     }
     row.append(portrait,name,track,number);fragment.append(row);
     const target=Math.round(total),widths=parts.map(n=>n/max);
     let state=motion.get(u);
     if(!state){
       state={value:current?0:target,time:0,index,widths:[]};
       motion.set(u,state);
     }
     if(state.target!==target){
       state.target=target;state.start=state.value;state.time=0;
     }
     const memberId=u.killRecord?.memberId;
     views.push({state,row,number,track,widths,index,target,live:current,memberId,member:memberId??u});
   }
   empty.hidden=rows.length>0;
   list.hidden=!rows.length;
   if(!rows.length){
     empty.querySelector('strong').textContent='暂无'+pages[page]+'记录';
     empty.querySelector('small').textContent=current?'等待队员的战斗数据':'队员参战后可查看统计';
   }
   list.dataset.page=page;list.replaceChildren(fragment);
   if(document.activeElement===list){
     const selected=views.find(v=>v.member===selectedMember)??views[0];
     selectRow(selected,selected?.row.id!==list.getAttribute('aria-activedescendant'));
   }
   if(!animationFrame)lastFrame=performance.now();
   cancelAnimationFrame(animationFrame);drawRows(performance.now());
 }
 // The original opens in 0.52 seconds; reversing keeps its linear progress.
 const face=document.createElement('span');
 face.className='report-key-face';
 face.setAttribute('aria-hidden','true');
 face.innerHTML='<i class="report-bars"></i><i class="report-cross"></i><span class="report-key-label"></span>';
 trigger.append(face);
 const keyLabel=face.querySelector('.report-key-label');
 function labelTrigger(){
   keyLabel.textContent=open?'收起':'战报';
   trigger.title=open?'收起战斗统计':'战斗统计';
   trigger.setAttribute('aria-label',trigger.title);
   trigger.setAttribute('aria-expanded',String(open));
 }
 labelTrigger();
 let progress=0,slideFrame=0,slideTime=performance.now();
 function paintSlide(now){
   const target=Number(open),step=reduced.matches?1:Math.max(0,now-slideTime)/520;
   slideTime=now;
   progress=open?Math.min(1,progress+step):Math.max(0,progress-step);
   board.style.setProperty('--meter-slide',String(1-(1-progress)**3));
   board.classList.toggle('meter-sliding',progress!==target);
   panel.inert=!open&&progress<=.01;
   tabs.inert=!open||progress<=.98;
   updateTip();
   if(!open&&progress===0&&list.childElementCount){
     savedScroll=scrollFrame?scrollTarget:list.scrollTop;
     cancelAnimationFrame(scrollFrame);scrollFrame=0;
     list.replaceChildren();
     cancelAnimationFrame(animationFrame);animationFrame=0;views=[];
   }
   slideFrame=progress!==target?requestAnimationFrame(paintSlide):0;
 }
 function toggle(){
   cancelAnimationFrame(slideFrame);
   open=!open;
   if(!open&&panel.contains(document.activeElement))trigger.focus({preventScroll:true});
   slideTime=performance.now();
   const restoreScroll=open&&!list.childElementCount;
   board.classList.toggle('meter-open',open);
   labelTrigger();
   paintSlide(slideTime);refresh();
   if(restoreScroll)list.scrollTop=savedScroll;
 }
 // The original reserves the strip swept by the side tab for half a second.
 let holdUntil=0,heldPointer;
 function consumeRepeat(event){
   if(event.type==='pointerdown')heldPointer=undefined;
   if(event.type==='click'&&event.detail>0&&event.pointerId===heldPointer&&heldPointer!==undefined){
     heldPointer=undefined;event.preventDefault();event.stopImmediatePropagation();return;
   }
   if((!tabs.inert&&tabs.contains(event.target))||performance.now()>=holdUntil||event.button!==0||
      (event.type==='click'&&event.detail===0))return;
   const rect=trigger.getBoundingClientRect(),scale=rect.width/trigger.offsetWidth;
   const travel=parseFloat(getComputedStyle(trigger).getPropertyValue('--meter-travel'))*scale;
   const closedTop=rect.top+travel*(1-(1-progress)**3);
   if(!travel||event.clientX<rect.left||event.clientX>rect.right||
      event.clientY<closedTop-travel||event.clientY>closedTop+rect.height)return;
   if(event.type==='pointerdown')heldPointer=event.pointerId;
   event.preventDefault();event.stopImmediatePropagation();
 }
 board.addEventListener('pointerdown',consumeRepeat,true);
 board.addEventListener('click',consumeRepeat,true);
 trigger.setAttribute('aria-controls',panel.id);
 trigger.onclick=event=>{
   if(event.type==='pointerdown'||event.detail>0)holdUntil=performance.now()+500;
   toggle();
 };
 return {refresh,close(){if(!open)return false;toggle();trigger.focus();return true}};
}
