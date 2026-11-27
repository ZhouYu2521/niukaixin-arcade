import {coreAvailable,coreUsed,refundCopy} from './forest-echo.js';
import {SlotGenerator,OriginalCoreRerolls,evaluateGrid,planOriginalNudge} from './original-reels.js';

import {codes,faces} from './forest-symbols.js?v=move-category-1';
export {codes,faces};
function random(a,b){
 const roll=Math.random();
 if(a===undefined)return roll;
 if(b===undefined){b=a;a=1}
 return a+Math.floor(roll*(b-a+1));
}
export const generator=new SlotGenerator(random);
export const drawBase=()=>faces[generator.baseSymbol()];
function shuffledCells(){
 const cells=Array.from({length:9},(_,i)=>i);
 for(let n=cells.length;n>=2;n--){
   const j=random(1,n)-1;[cells[n-1],cells[j]]=[cells[j],cells[n-1]];
 }
 return cells;
}
// CoreRuntime.prepareSpin samples coordinates before the machine draws its nine cells.
export function prepareCells(state){
 delete state.goldCell;
 const jokers=[],sealed=[];
 for(const key of state.cores){
   if(key==='GoldenLever'){
     state.goldSpinCount=(state.goldSpinCount||0)+1;
     if(state.goldSpinCount%5===0)state.goldCell=(random(1,3)-1)*3+random(1,3)-1;
   }
   if(key==='TornNote')state.noteCount=(state.noteCount||0)+1;
   if(key==='TornNote'&&state.noteCount%6===0||key==='BlackNote'&&!state.waveSpins){
     jokers.push({i:(random(1,3)-1)*3+random(1,3)-1,face:'ditto'});
   }
   if(key==='BloodlineSeal'&&state.sealSymbol){
     for(const i of shuffledCells().slice(0,3))sealed.push({i,face:state.sealSymbol});
     delete state.sealSymbol;
   }
 }
 const pool=shuffledCells(),forced=new Map();
 for(const {i,face} of [...jokers,...sealed]){
   const cell=forced.has(i)?pool.find(at=>!forced.has(at)):i;
   forced.set(cell,face);
 }
 return forced;
}
export function buildReels(forceWinOnce,jokerChance,forced){
 const grid=generator.buildResultGrid({rows:3,cols:3,forceWinOnce,_coreSpinMods:{jokerChance}}).flat().map(code=>faces[code]);
 for(const [i,face] of forced)grid[i]=face;
 return grid;
}
export function resolveGold(state,grid,reroll){
 const i=state.goldCell;
 if(i==null||grid[i]!=='ditto')return;
 const choices=reroll?grid.flatMap((symbol,index)=>symbol==='ditto'?[]:[index]):[];
 if(choices.length)state.goldCell=choices[random(1,choices.length)-1];
 else delete state.goldCell;
}
export function shiftGold(state,column,up,cycle){
 const i=state.goldCell;
 if(i==null||i%3!==column)return;
 const row=Math.floor(i/3)+(up?-1:1);
 if(!cycle&&(row<0||row>2))delete state.goldCell;
 else state.goldCell=((row+3)%3)*3+column;
}
export const nativeGold=i=>i==null?undefined:{row:Math.floor(i/3)+1,col:i%3+1};

export function applyReelCores(state,grid,chance,forced,spinIndex=state.waveSpins+1){
 const supported=['TwistedBell','TwinCherries','Copycap','GreedyTail','MagicLamp','LuckyNail'];
 const cores=state.cores.filter(key=>supported.includes(key)).map(key=>({key}));
 const flags=state.reelCoreWaves??={};
 const rerolls=new OriginalCoreRerolls({
   runtime:()=>cores,drawSymbol:c=>generator.symbol(c),randomInteger:random,
   available:core=>coreAvailable(state,core.key,flags[core.key]),
   record:core=>{flags[core.key]=coreUsed(state,core.key)}
 });
 for(const c of cores){
   if(c.key==='TwistedBell')c._twistedBellUsedWave=flags[c.key];
   if(c.key==='TwinCherries')c._twinCherriesUsedWave=flags[c.key];
   if(c.key==='GreedyTail')c._greedyTailUsedWave=flags[c.key];
 }
 const rows=[0,3,6].map(i=>grid.slice(i,i+3).map(face=>codes[face]));
 const ctx={waveId:state.round,grid:rows,spinIndexInWave:spinIndex,isFirstSpin:spinIndex===1,jokerChance:chance,
   goldenCell:nativeGold(state.goldCell),deferAnimation:true,forceCells:[...forced].map(([i,face])=>({row:Math.floor(i/3)+1,col:i%3+1,symbol:codes[face]}))};
 const frames=[],result={checked:true,won:false};
 let plan=rerolls.apply(result,ctx);
 while(plan&&typeof plan==='object'){
   const frame={key:plan.key,grid:[...grid],goldBefore:state.goldCell};frames.push(frame);flags[plan.key]=state.round;
   if(plan.key==='LuckyNail'){frame.candidates=plan.candidates;break}
   if(plan.reels){
     frame.phase=plan.respinPhase;frame.activate=!plan.skipCoreAnimation;frame.columns=plan.reels.map(reel=>reel.col-1);
     for(const reel of plan.reels)for(let r=0;r<3;r++)rows[r][reel.col-1]=reel.targetFinalSymbols[r];
   }else if(plan.key==='MagicLamp'){
     const shift=planOriginalNudge(rows,plan.col,()=>generator.baseSymbol(),{direction:plan.direction});
     rows.splice(0,3,...shift.finalGrid);
     shiftGold(state,plan.col-1,plan.direction===-1,false);
     frame.lines=evaluateGrid(rows).winningLines;frame.lamp=true;frame.columns=[plan.col-1];frame.up=plan.direction===-1;
   }else{
     rows[plan.row-1][plan.col-1]=plan.newSymbol;frame.columns=[plan.col-1];frame.cell=(plan.row-1)*3+plan.col-1;
   }
   grid.splice(0,9,...rows.flat().map(code=>faces[code]));
   resolveGold(state,grid,false);frame.goldAfter=state.goldCell;ctx.goldenCell=nativeGold(state.goldCell);
   result.won=evaluateGrid(rows).winningLines.length>0;
   if(result.won)break;
   if(plan.key==='GreedyTail'&&plan.respinPhase===1)plan=rerolls.greedyRetry(result,ctx,1);
   else if(plan.allowPostEvaluateChain)plan=rerolls.apply(result,ctx);
   else break;
 }
 return frames;
}

export function refreshCopyCell(state,pending){
 const inst={key:'Copycap',_copycapUsedWave:state.round};
 const rerolls=new OriginalCoreRerolls({randomInteger:random,
   refund:()=>{state.reelCoreWaves.Copycap=refundCopy(state)},record:()=>{state.reelCoreWaves.Copycap=coreUsed(state,'Copycap')}});
 const grid=[0,3,6].map(i=>state.grid.slice(i,i+3).map(symbol=>codes[symbol]));
 const plan=rerolls.refreshCopycapPlan({key:'Copycap',inst,row:2,col:pending.cell%3+1,newSymbol:codes[pending.symbol]},grid,state.round);
 if(plan)return 3+plan.col-1;
}
