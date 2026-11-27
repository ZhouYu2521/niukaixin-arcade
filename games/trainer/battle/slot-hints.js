import {gradeNames} from './forest-recruitment.js?v=move-category-1';
import {face} from './forest-motion.js';
import {hitCoreIcon} from './forest-core-hit.js';

const grades=['normal','advanced','rare','legendary','prism'];
const percent=new Intl.NumberFormat('zh-CN',{maximumFractionDigits:2});
export function createSlotHints(board,{book,scroll,spins,reels,emblem,coreSlots,state,types,jokerChance,symbolWeight,stoneOdds,recruitNames,canInspectSymbol}){
 const tip=document.createElement('aside');
 tip.id='slot-hint';tip.hidden=true;tip.setAttribute('role','tooltip');board.append(tip);
 let current;
 function hide(){
   current?.el.removeAttribute('aria-describedby');current=null;tip.hidden=true;
 }
 function row(label,value,grade,image){
   const line=document.createElement('div');line.className='odds-row';
   const name=document.createElement('span');name.className=grade||'';
   if(image){const img=document.createElement('img');img.src=image;img.alt=label;name.append(img)}else name.textContent=label;
   line.append(name);
   if(value>0)line.append(percent.format(value)+'%');
   else{const lock=document.createElement('img');lock.src='../original/src/sprites/icons/sloticons/slotlock.png';lock.alt='锁定';line.append(lock)}
   tip.append(line);
 }
 function refresh(){
   if(!current)return;
   const {el,kind,index}=current;
   if(document.querySelector('dialog[open]')||el.disabled||el.hidden||(kind==='cell'&&!canInspectSymbol())){hide();return}
   tip.replaceChildren();tip.hidden=false;
   tip.dataset.kind=kind;
   if(kind==='core'){
     const title=document.createElement('strong');
     title.textContent=el.ariaLabel;
     title.dataset.rarity=el.dataset.rarity;
     const effect=document.createElement('div');
     effect.textContent=el.dataset.coreEffect;
     tip.append(title,effect);
     if(el.dataset.coreNote){
       const note=document.createElement('p');
       note.textContent=el.dataset.coreNote;
       tip.append(note);
     }
   }else if(kind==='cell'){
     const symbol=state.grid[index],name=types[symbol][0];
     const title=document.createElement('strong');
     title.textContent=symbol==='ditto'?name:name+'符号';
     tip.append(title);
     const rule=document.createElement('div');
     tip.append(rule);
     if(symbol==='ditto')rule.textContent='可代替其他符号连线';
     else{
       const names=recruitNames(symbol,stoneOdds?.()?.weights??state.recruitWeights);
       if(!names.length)rule.textContent='指定品质奖励从对应品质的候选中招募';
       else if(names.length===1)rule.textContent='当前候选：'+names[0];
       else{
         rule.textContent='连线后随机招募';
         const examples=document.createElement('p');
         examples.textContent=names.slice(0,3).join('、')+(names.length>3?'等 '+names.length+' 种':'');
         tip.append(examples);
       }
     }
   }else if(kind==='rarity'||kind==='symbols'){
     const header=document.createElement('strong');header.textContent=kind==='rarity'?'稀有度':'符号';tip.append(header);
     if(kind==='rarity'){
       const stone=stoneOdds?.(),weights=stone?.weights??state.recruitWeights;
       const total=grades.reduce((n,g)=>n+(weights[g]??0),stone?.special??0);
       for(const g of grades){
         row(gradeNames[g],100*(weights[g]??0)/total,g);
         if(g==='advanced'&&stone?.special)row(gradeNames.special,100*stone.special/total,'special');
       }
       if(!stone){const foot=document.createElement('p');foot.textContent='常规连线按本属性可招募的品质分配概率。没有已解锁档位时，招募该属性最低档的宝可梦。九格大奖必出棱彩，百变怪可代替连线符号。';tip.append(foot)}
     }else{
       const stone=stoneOdds?.(),joker=stone?0:jokerChance();
       for(const [key,[name,weight]] of Object.entries(types))row(name,key==='ditto'?100*joker:(stone?weight:symbolWeight(key))*(1-joker),null,face(key));
       if(state.cores.includes('BlackNote')&&!state.waveSpins||state.cores.includes('TornNote')&&(state.noteCount||0)%6===5){
         const note=document.createElement('p');note.textContent='本次核心效果保证出现百变怪';tip.append(note);
       }
     }
   }else tip.textContent=kind==='spins'?'剩余旋转：'+state.spins:state.turns?'距离下个核心的旋转数：'+state.turns:'核心三选一可领取';
   const b=board.getBoundingClientRect(),r=el.getBoundingClientRect(),scale=b.width/board.offsetWidth;
   const left=(r.left-b.left)/scale,right=(r.right-b.left)/scale;
   const top=(r.top-b.top)/scale,bottom=(r.bottom-b.top)/scale;
   const above=kind==='spins'||kind==='scroll'||kind==='core';
   const x=kind==='cell'?(right+8+tip.offsetWidth<=board.offsetWidth-4?right+8:left-tip.offsetWidth-8):left;
   const y=kind==='cell'?top:above&&top>tip.offsetHeight+8?top-tip.offsetHeight-8:bottom+6;
   tip.style.left=Math.max(4,Math.min(board.offsetWidth-tip.offsetWidth-4,x))+'px';
   tip.style.top=Math.max(4,Math.min(board.offsetHeight-tip.offsetHeight-4,y))+'px';
 }
 const cells=Array.from(reels.children,(el,index)=>[el,'cell',index]);
 for(const [el,kind,index] of [[book,'rarity'],[scroll,'scroll'],[spins,'spins'],[emblem,'symbols'],...cells,...coreSlots.map(el=>[el,'core'])]){
   el.removeAttribute('title');
   const show=()=>{hide();current={el,kind,index};el.setAttribute('aria-describedby',tip.id);refresh()};
   const pointer=e=>{
     if(e.pointerType==='touch')return;
     if(kind==='core'&&!hitCoreIcon(el,e)){
       if(current?.el===el)hide();
     }else if(current?.el!==el)show();
   };
   el.addEventListener('pointerenter',pointer);
   if(kind==='core')el.addEventListener('pointermove',pointer);
   el.addEventListener('focus',()=>{if(kind!=='core'||el.matches(':focus-visible'))show()});
   for(const event of ['pointerleave','blur','pointerdown'])el.addEventListener(event,()=>{if(current?.el===el)hide()});
 }
 window.addEventListener('blur',hide);
 return {refresh,hide};
}
