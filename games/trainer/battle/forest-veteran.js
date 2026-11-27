import {artLayer,artFrame,phaseSprite} from './forest-art-layer.js';
import {impactBounds,onBattleDebuff} from './forest-combat.js?v=move-category-1';

const pixel=2.5;

// The successful roll starts a real-time cooldown on this particular attacker.
export function tryVeteranStun(source,target,clock){
 if(source?.id!=='Orc Veteran'||!source.enemy||source.hp<=0||target.enemy||target.hp<=0)return false;
 const now=performance.now();
 if(now<source.veteranStunReady||Math.random()>=.1)return false;
 source.veteranStunReady=now+3000;
 target.stunUntil=Math.max(clock,target.stunUntil??0)+10;
 onBattleDebuff(target,clock);
 return true;
}

export function veteranBash(root,target){
 const box=impactBounds(target),x=Math.round((box.left+box.right)/(2*pixel));
 const y=Math.round((box.top+.72*(box.bottom-box.top))/pixel);
 const element=artLayer(root,'veteran-bash',{left:x*pixel+'px',top:y*pixel+'px',zIndex:'651'});
 let elapsed=0;
 function advance(ms){
   elapsed+=ms;
   if(elapsed>=300){element.remove();return false}
   artFrame(element,p=>phaseSprite(p,'66-hit',0,0,elapsed/300,2.3));return true;
 }
 advance(0);return {advance,element};
}
