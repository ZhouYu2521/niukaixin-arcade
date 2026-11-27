import {originalCampaignBackgroundLayers,originalCampaignTumbleweed} from './campaign-scenery-rules.js';

export function campaignScenery(arena,stage,read){
 const area={x:0,y:0,w:380,h:260},world={stage,_stage6SplitStartedAt:0};
 const root=document.createElement('div'),panes=new Map(),still=matchMedia('(prefers-reduced-motion: reduce)');
 root.className='campaign-scenery';root.ariaHidden='true';arena.prepend(root);
 const weed=new Image();weed.className='campaign-tumbleweed';weed.hidden=true;
 if(stage===3){weed.src='../original/src/sprites/background/battlefield3/tumbleweed.png';root.append(weed)}
 let last=performance.now(),time=0,progress=0;
 function draw(now){
   const state=read(),delta=Math.min(.1,(now-last)/1000);last=now;
   if(!document.hidden&&!state.paused){
     if(!still.matches)time+=delta;
     const goal=state.judgement?1:0;
     progress+=Math.sign(goal-progress)*Math.min(Math.abs(goal-progress),still.matches?1:delta*.9);
   }
   world.judgement={active:progress>0,strength:progress};world.judgeTransition={active:progress>0,progress};
   const layers=originalCampaignBackgroundLayers(world,area,still.matches?3:time);
   const present=new Set();
   for(const [z,layer] of layers.entries()){
     const {id,path,x,y,scaleX,scaleY,frame}=layer;present.add(id);
     let pane=panes.get(id);
     if(!pane){
       pane=document.createElement('div');pane.className='campaign-pane';
       const image=new Image();image.alt='';pane.append(image);root.append(pane);panes.set(id,pane);
     }
     pane.style.zIndex=z;const image=pane.firstChild;
     if(pane.dataset.path!==path){image.src='../original/'+path;pane.dataset.path=path}
     if(frame){pane.style.width=frame.w+'px';pane.style.height=frame.h+'px'}
     pane.style.transform='translate('+x+'px,'+y+'px) scale('+scaleX+','+scaleY+')';
   }
   for(const [id,pane] of panes)if(!present.has(id)){pane.remove();panes.delete(id)}
   root.style.filter='saturate('+(0.65+progress*.27)+') contrast(.95) brightness('+(0.78-progress*.08)+') sepia('+progress*.25+')';
   if(stage===3&&!state.paused&&!still.matches){
     const roll=originalCampaignTumbleweed(world,area,delta,1,Math.random);
     weed.hidden=!roll;if(roll)weed.style.transform='translate('+roll.x+'px,'+roll.y+'px) rotate('+roll.rotation+'rad) scale('+roll.scale+')';
   }
 }
 draw(last);const timer=setInterval(()=>{if(!document.hidden)draw(performance.now())},80);
 window.addEventListener('pagehide',()=>clearInterval(timer),{once:true});
}
