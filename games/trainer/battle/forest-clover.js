import {originalCloverStampIcon,originalCloverStampPasses} from './original-clover-stamp.js';
import {artLayer,artFrame} from './forest-art-layer.js';
import {slotSound} from './forest-slot-audio.js';
export const coreLead=250+1000/60;
const icon=new Image();icon.src=new URL('../original/'+originalCloverStampIcon,import.meta.url).href;
export function cloverPlan(start,cell,origin,lead=coreLead){
  return {start,lead,origin,cell:{row:1+Math.floor(cell/3),col:1+cell%3},release:[start+lead+440,start+lead+780],end:start+lead+1280,sounds:0};
}
function face(root,cls,image,x,y,sx=1,sy=1,rotation=0,alpha=1){
  let node=root.querySelector('.'+cls);
  if(!node){node=artLayer(root,cls);node.style.background='center/contain no-repeat'}
  const w=image.naturalWidth,h=image.naturalHeight;
  Object.assign(node.style,{width:w+'px',height:h+'px',backgroundImage:'url("'+image.src+'")',
    left:x-w/2+'px',top:y-h/2+'px',transform:'rotate('+rotation+'rad) scale('+sx+','+sy+')',opacity:alpha});
}
export function drawClover(root,plan,elapsed,reelRect){
  if(elapsed<plan.start)return;
  const lead=plan.lead,cues=[plan.start+lead+240,...plan.release];
  while(plan.sounds<cues.length&&elapsed>=cues[plan.sounds]){
    const i=plan.sounds++;slotSound(i?'win':'stamp',[1,1.3,1.42][i]);
  }
  const layer=plan.art??=artLayer(root,'clover-stamp',{inset:'0'});
  if(elapsed>=plan.end){layer.remove();return}
  if(!icon.naturalWidth)return;
  if(lead)drawCoreTravel(layer,icon,plan.origin,elapsed-plan.start,reelRect);
  const clover={cell:plan.cell,lead:lead/1000,t:(elapsed-plan.start)/1000};
  const passes=originalCloverStampPasses({clover},{reelRect,rightmostColOffsetPx:0},icon.width,icon.height);
  const stamp=passes.find(p=>!p.glow);
  if(stamp)face(layer,'clover-face',icon,stamp.x,stamp.y,stamp.sx,stamp.sy,stamp.rotation,stamp.alpha);
  else layer.querySelector('.clover-face')?.remove();
  artFrame(layer,player=>{
    for(const p of passes.filter(p=>p.glow))player.draw('1-leaf',p.x,p.y,clover.t,{loop:true,scale:p.sx,opacity:p.alpha});
  });
}
export function drawCoreTravel(root,icon,origin,age,reelRect){
  const holdEnd=1130;
  if(!origin||age<0||age>=holdEnd+250){root.querySelector('.core-travel')?.remove();return}
  const p=Math.min(1,age/250,(holdEnd+250-age)/250);
  const shake=age>250&&age<holdEnd?Math.round(2*Math.sin((age-250)*.009*Math.PI*2)):0;
  face(root,'core-travel',icon,origin.x+(reelRect.x+reelRect.w/2+10-origin.x)*p+shake,origin.y+(reelRect.y+reelRect.h-21-origin.y)*p);
}
