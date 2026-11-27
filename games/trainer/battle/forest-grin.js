import {artFrame} from './forest-art-layer.js';
import {coreLead,drawCoreTravel} from './forest-clover.js';
import {originalSpecialSpawnSymbolPasses,originalSpecialSpawnCellScale} from './original-special-symbol.js';
import {winLines} from './forest-win-lines.js';
import {slotSound} from './forest-slot-audio.js';

export const grinBeats=[0,360,760];
export function drawGrin(root,plan,elapsed,line,icon,origin,rect){
  const age=elapsed-plan.start;
  if(icon?.naturalWidth)drawCoreTravel(root,icon,origin,age,rect);
  const t=age-coreLead;
  while(plan.beat<grinBeats.length&&t>=grinBeats[plan.beat]){
    const i=plan.beat++,grade=plan.grades[i];
    if(grade==='normal'||grade==='advanced')slotSound('custom_win',grade==='advanced'?1.15:1);
    slotSound('win',[1,1.12,1.26][i]);
  }
  if(!plan.beat)return;
  return {beat:plan.beat,t:age/1000,lead:coreLead/1000,lineId:winLines.findIndex(cells=>cells.every((cell,i)=>cell===line[i]))+1,grades:plan.grades};
}
export function drawRewardSymbols(root,state,cells,images,points){
  artFrame(root,player=>{
    for(const cell of cells){
      const img=images[cell];if(!img.naturalWidth)continue;
      const row=Math.floor(cell/3)+1,col=cell%3+1,scale=originalSpecialSpawnCellScale(state,row,col);
      const {x,y}=points[cell];
      const passes=originalSpecialSpawnSymbolPasses(state,row,col,{x:x-18*scale,y:y-18*scale,scaleX:scale},36,36);
      img.style.scale=scale===1?'':String(scale);
      for(const pass of passes.back)player.draw('52-collect',x,y,state.grin?.t??state.clover?.t??0,{loop:true,opacity:pass.alpha,scale:pass.sx*1.8});
    }
  });
}
