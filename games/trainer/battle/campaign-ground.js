import {originalMarsh} from './campaign-marsh.js';
export function installCampaignMarsh(layer,runId){
 let seed=1;
 for(const char of runId)seed=(seed*31+char.charCodeAt(0))%2147483646;
 const canvas=document.createElement('canvas');
 canvas.width=190;canvas.height=130;
 canvas.setAttribute('aria-hidden','true');
 Object.assign(canvas.style,{position:'absolute',inset:'0',width:'100%',height:'100%',imageRendering:'pixelated',pointerEvents:'none'});
 layer.prepend(canvas);
 const ctx=canvas.getContext('2d');
 const pools=originalMarsh(seed).map(p=>({...p,contains:point=>p.contains(Math.floor(point.x*190/layer.clientWidth),Math.floor(point.y*130/layer.clientHeight))}));
 let previous;
 function draw(clock){
   const mask=pools.map(p=>p.boilingUntil>clock?'1':'0').join('');
   if(mask===previous)return;
   previous=mask;ctx.clearRect(0,0,190,130);
   for(const p of pools){
     ctx.fillStyle=p.boilingUntil>clock?'#7f4c26':'#313829';
     for(const r of p.rows)ctx.fillRect(p.cx+r.shift-r.half,r.y,r.half*2+1,1);
     ctx.fillStyle=p.boilingUntil>clock?'#ffae53':'#4d523d';
     for(const row of p.border)for(const span of row.spans)ctx.fillRect(span.x,row.y,span.width,1);
   }
 }
 draw(0);
 return {pools,draw,close:()=>canvas.remove()};
}
