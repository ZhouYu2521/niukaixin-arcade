import {OriginalManualCoreFeedback} from './machine-core-models.js';
import {face} from './forest-motion.js';
import {slotSound} from './forest-slot-audio.js';

export async function playBoardChange(key,index,before,after,result,images,oldGold,clock,reduced){
 const reels=images[0].parentElement.parentElement;
 const rect={x:0,y:1,w:reels.clientWidth,h:reels.clientHeight-2},cw=rect.w/3,ch=rect.h/3;
 const layers=[],hidden=new Set(),draw=[];
 const duration=key==='Blast'?(result.event.fuseDur+result.event.vanishDur+.66)*1000:{WitchTorch:1380,DoubleLedger:960,CrookedFang:300,TricksterCube:500}[key];
 const layer=(i,symbol)=>{
   const el=document.createElement(symbol?'img':'span');el.className='core-moving-symbol';
   if(symbol){el.src=face(symbol);el.alt=''}
   el.style.left=((i%3+.5)*cw-36)+'px';
   el.style.top=(rect.y+(Math.floor(i/3)+.5)*ch-36)+'px';
   reels.append(el);layers.push(el);
   return el;
 };
 function hide(i){images[i].style.visibility='hidden';hidden.add(i)}
 if(key==='WitchTorch'){
   slotSound('witchtorchrub');slotSound('witchtorchburn');
   for(const i of result.changed){
     const burning=layer(i),incoming=layer(i,after[i]);hide(i);
     burning.style.backgroundImage='url(forest/ui-fx/torch-'+before[i]+'.png)';
     burning.style.backgroundSize='500% 500%';
     draw.push(ms=>{
       const frame=Math.min(24,Math.floor(ms/50));
       burning.style.backgroundPosition=(frame%5*25)+'% '+(Math.floor(frame/5)*25)+'%';
       incoming.style.opacity=String(Math.max(0,Math.min(1,(ms-1080)/240)));
     });
   }
 }else if(key==='DoubleLedger'||key==='Blast'){
   const event=result.event,dropAt=event?(event.fuseDur+event.vanishDur)*1000:300;
   if(event)slotSound('blastpick');
   let burstPlayed=false;
   for(let i=0;i<9;i++){
     const row=Math.floor(i/3)+1,col=i%3+1,drop=result.motion[col]?.[row];
     if(!drop)continue;
     const old=layer(i,before[i]),incoming=layer(i,after[i]);hide(i);
     const removed=result.removed[row+':'+col];
     // Reuse the exported pixel blast from the atlas without redrawing its frames.
     const spark=event&&removed?layer(i):null;
     if(spark){
       spark.style.backgroundImage='url(kanto/imprints/100-blast.png)';
       spark.style.backgroundSize='400% 500%';spark.style.width='102px';spark.style.height='72px';
       spark.style.marginLeft='-15px';spark.hidden=true;
     }
     draw.push(ms=>{
       const popAt=event?(event.fuseDur+(event.popDelay[row+':'+col]??0))*1000:0;
       if(spark){
         const elapsed=reduced.matches?160:ms-popAt;
         spark.hidden=elapsed<0||elapsed>=550;
         const frame=Math.min(16,Math.max(0,Math.floor(elapsed/32)));
         spark.style.backgroundPosition=(frame%4*100/3)+'% '+Math.floor(frame/4)*25+'%';
       }
       if(event&&!burstPlayed&&ms>=event.fuseDur*1000){slotSound('blastburst');burstPlayed=true}
       old.style.opacity=ms>=dropAt?'0':removed?String(Math.max(0,1-Math.max(0,ms-popAt)/300)):'1';
       incoming.hidden=ms<dropAt;
       const p=Math.min(1,Math.max(0,(ms-dropAt-(col-1)*75)/420));
       incoming.style.translate='0 '+((drop.fromRow-row)*ch*(1-p*p))+'px';
     });
   }
 }else{
   const row=1+Math.floor(index/(key==='CrookedFang'?3:2)),col=1+index%(key==='CrookedFang'?3:2);
   const plan={active:true,t:0,dur:duration/1000,row,col};
   const ui={slot:{}};
   if(key==='CrookedFang'){
     Object.assign(plan,{centerSymbol:before[4],targetSymbol:before[index]});
     ui.slot.crookedFangSwap=plan;
   }else{
     const i=(row-1)*3+col-1;
     plan.symbols=[[before[i],before[i+1]],[before[i+3],before[i+4]]];
     ui.slot.tricksterCubeTurn=plan;
   }
   const feedback=new OriginalManualCoreFeedback({ui});
   const nodes=feedback.movingSymbols(rect).map(item=>{
     const i=(item.source.row-1)*3+item.source.col-1;
     hide(i);const el=layer(i,item.symbol);el.classList.toggle('gold-symbol',i===oldGold);return el;
   });
   draw.push(ms=>{
     plan.t=ms/1000;
     feedback.movingSymbols(rect).forEach((item,i)=>{
       const el=nodes[i];el.style.left=(item.centerX-36)+'px';el.style.top=(item.centerY-36)+'px';
       el.style.scale=String(item.size/Math.floor(ch*.72));
     });
   });
 }
 try{
   const start=clock.now();
   do{
     const ms=reduced.matches?(key==='WitchTorch'?580:duration):Math.min(duration,clock.now()-start);
     for(const paint of draw)paint(ms);
     if(clock.now()-start>=(reduced.matches?120:duration))break;
     await new Promise(requestAnimationFrame);
   }while(true);
 }finally{
   for(const el of layers)el.remove();
   for(const i of hidden)images[i].style.removeProperty('visibility');
 }
}
