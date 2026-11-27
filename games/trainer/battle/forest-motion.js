import {originalCopycapCellLook,OriginalSlotCopycap} from './original-copycap-look.js';
import {playLamp} from './forest-lamp.js';
import {slotSound,stopSlotSound} from './forest-slot-audio.js';
import {playStopSparks} from './forest-slot-fx.js';
// Positions are measured in symbols, so all three reel windows stay in phase.
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function shakeEnabled(){
  try{return localStorage.getItem('dugou.shake')!=='false'}catch{return true}
}
function nudgeMotion(column,before,after,pick){
  const strip=new Map();
  for(let row=0;row<3;row++)strip.set(row,before[row*3+column]);
  for(let row=0;row<3;row++)strip.set(row-1,after[row*3+column]);
  return {
    end:.18,impact:Infinity,
    at:t=>1-(1-Math.min(1,t/.18))**3,
    symbol(index){
      if(!strip.has(index))strip.set(index,pick());
      return strip.get(index);
    }
  };
}
export function face(symbol){return symbol==='ditto'?'forest/ditto.svg':'forest/'+symbol+'.png'}
export async function moveReels(images,before,after,column,pick,clock,up=false,frame,baseMotion) {
  if(frame?.lamp)return playLamp(images,after,column,up,frame.core,frame.lines,clock,face);
  const markers=frame??baseMotion??{};
  const finalGold=markers.goldAfter,priorGold=markers.goldBefore;
  if(column===undefined&&!frame)images.forEach(img=>img.classList.remove('gold-symbol'));
  if(frame?.cell!==undefined){
    const i=frame.cell,img=images[i],row=Math.floor(i/3)+1,col=i%3+1;
    slotSound('copycap');
    if(reduced.matches){img.src=face(after[i]);return}
    const slot={grid:[0,3,6].map(start=>before.slice(start,start+3)),rows:3,cols:3,reels:[{},{},{}],result:{},spin:{},
      generator:{baseSymbol:pick},resolveGoldenLeverCell(){},replacePayoutToken(){},evaluateWin(){}};
    const motion=new OriginalSlotCopycap(slot,{blocksAssists:()=>false,onCopycapImpact:()=>impact(img.parentElement)});
    motion.start(row,col,after[i],{cycleInterval:.045,duration:.18,windupDur:.34,slamDur:.18,impactDur:.22,settleDelay:.22});
    await new Promise(resolve=>{
      let last=clock.now(),symbol;
      function tick(){
        const now=clock.now(),dt=Math.min(.065,(now-last)/1000);last=now;
        if(!clock.active()&&!document.hidden){
          motion.beforeMotion(dt);
          const morph=slot.reels[col-1].cellMorph;
          const current=slot.grid[row-1][col-1];
          if(symbol!==current){img.src=face(current);symbol=current}
          if(morph){
            const {sizeScale,sx,sy,dy}=originalCopycapCellLook(morph);
            img.style.transform='translateY('+dy+'px) scale('+sizeScale*sx+','+sizeScale*sy+')';
          }
          if(!slot.spin.active||reduced.matches){img.src=face(after[i]);img.style.removeProperty('transform');resolve();return}
        }
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
    return;
  }
  if(reduced.matches){images.forEach((img,i)=>{img.src=face(after[i]);img.classList.toggle('gold-symbol',i===finalGold)});return}
  const greedy=frame?.key==='GreedyTail',loop=greedy||markers.stone?'rollingfast':'rolling';
  if(column===undefined)slotSound(loop,loop==='rollingfast'?1:.85,true);
  const active=frame?.columns??(column===undefined?[0,1,2]:[column]);
  const windows=active.map(c=>{
    const flipped=grid=>[...grid.slice(6),...grid.slice(3,6),...grid.slice(0,3)];
    const motion=(baseMotion??frame?.motion)?.[c]??nudgeMotion(c,up?flipped(before):before,up?flipped(after):after,pick);
    const finalRow=Math.floor(finalGold/3),sourceRow=up?2-finalRow:finalRow;
    const goldIndex=finalGold%3===c?sourceRow-Math.round(motion.at(motion.end)):NaN;
    const outgoing=column!==undefined&&priorGold===c+(up?0:6);
    const rows=[0,1,2].map(r=>{
      const img=images[r*3+c], incoming=img.cloneNode();
      incoming.alt='';incoming.setAttribute('aria-hidden','true');
      img.parentElement.append(incoming);
      return {img,incoming,height:img.parentElement.offsetHeight,index:null};
    });
    return {c,motion,rows,goldIndex,outgoing,hit:false};
  });
  const start=clock.now(), duration=Math.max(...windows.map(w=>w.motion.end));
  const board=images[0].closest('#board');
  const lastStop=Math.max(...windows.map(w=>w.motion.impact).filter(Number.isFinite));
  const bob=windows.length===3&&shakeEnabled();
  let cabinetHit;
  function clearCabinetHit(){
    board.style.removeProperty('--cabinet-impact-x');
    board.style.removeProperty('--cabinet-impact-y');
    cabinetHit=undefined;
  }
  try{
    await new Promise(resolve=>{
      function frame(){
        if(clock.active()){requestAnimationFrame(frame);return}
        if(reduced.matches)return resolve();
        const t=(clock.now()-start)/1000;
        if(bob)board.style.setProperty('--cabinet-bob',Math.round(2*Math.sin(t*4.5))+'px');
        for(const w of windows){
          const offset=w.motion.at(t), step=Math.floor(offset), fraction=offset-step;
          if(!w.hit&&t>=w.motion.impact){
            w.hit=true;slotSound(greedy?'greedytailstop':'reelstop',greedy?1:markers.stone?1.2:1.35,false,greedy?1.3:markers.stone?1.25:1);
            const final=windows.length===3&&w.motion.impact===lastStop;
            playStopSparks(board,w.c,clock);
            if(markers.stone)slotSound('stamp',w.c===2?1.05:1.15,false,w.c===2?.5:.38,'stone-stamp-'+w.c);
            document.getElementById('brake'+w.c).firstElementChild.animate(
              [{translate:'0 0'},{translate:'0 6px',offset:.3},{translate:'0 -2px',offset:.65},{translate:'0 0'}],
              {duration:180,composite:'add'});
            if(!cabinetHit||w.motion.impact>=cabinetHit.at){
              cabinetHit={at:w.motion.impact,length:Math.min(final?0.2:0.15,duration-w.motion.impact),
                depth:final?14:5,sway:(w.c===1?-1:1)*(final?6:4)};
            }
          }
          const hit=Math.min(1,Math.max(0,(t-w.motion.impact)/.2));
          const squash=Math.sin(hit*Math.PI*2)*(1-hit)*.22;
          w.rows.forEach(({img,incoming,height},r)=>{
            const row=w.rows[r];
            if(row.index!==step){
              const index=(up?2-r:r)-step;
              img.classList.toggle('gold-symbol',index===w.goldIndex||w.outgoing&&index===2);
              incoming.classList.toggle('gold-symbol',index-1===w.goldIndex||w.outgoing&&index-1===2);
              img.src=face(w.motion.symbol(index));
              incoming.src=face(w.motion.symbol((up?2-r:r)-step-1));row.index=step;
            }
            img.style.transform='translateY('+Math.round((up?-1:1)*(fraction*height+squash*height*.55))+'px) scale('+(1+squash*.5)+','+(1-squash)+')';
            incoming.style.transform='translateY('+Math.round((up?-1:1)*(fraction-1)*height)+'px)';
          });
        }
        if(cabinetHit){
          const {at,length,depth,sway}=cabinetHit;
          if(t>=at+length||!shakeEnabled())clearCabinetHit();
          else{
            const p=(t-at)/length;
            const x=sway*Math.sin(4*Math.PI*p)*(1-p)**2;
            const y=p<.55?depth*Math.sin(Math.PI*p/.55):-.22*depth*Math.sin(Math.PI*(p-.55)/.45);
            board.style.setProperty('--cabinet-impact-x',Math.round(x)+'px');
            board.style.setProperty('--cabinet-impact-y',Math.round(y)+'px');
          }
        }
        if(t>=duration)resolve();else requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    });
  }finally{
    if(bob)board.style.removeProperty('--cabinet-bob');
    if(cabinetHit)clearCabinetHit();
    if(column===undefined)stopSlotSound(loop);
    for(const {rows,c} of windows)rows.forEach(({img,incoming},r)=>{
      img.src=face(after[r*3+c]);img.classList.toggle('gold-symbol',finalGold===r*3+c);img.style.removeProperty('transform');incoming.remove();
    });
  }
}
export function impact(board){
  if(shakeEnabled()&&!reduced.matches)board.animate([{translate:'0 0'},{translate:'-3px 2px'},{translate:'3px -2px'},{translate:'-1px 1px'},{translate:'0 0'}],180);
}
