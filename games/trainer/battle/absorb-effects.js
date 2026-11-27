import {uiFilm} from './ui-pixel-fx.js';
import {moveAnchors} from './kanto/choreography.js?v=move-category-1';
import {faintFrames,faintSheetWidth} from './kanto/faint.js?v=defeat-tumble-1';

const pixel=2.5;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
export function absorbFeedback(root,offering,from,to,findReceiver,now){
 const id=offering.form??offering.id,death=faintFrames[id];
 const started=now(),fall=death&&from.y<to.y?150:0;
 const fallDistance=fall?to.y-from.y:0;
 let ghost,end=0;
 if(death&&!reduced.matches){
   const [row,w,h,ticks]=death;
   end=fall+ticks.reduce((a,b)=>a+b,0)*1000/60;
   ghost=document.createElement('i');ghost.className='absorb-faint';ghost.setAttribute('aria-hidden','true');
   ghost.style.cssText='width:'+w*pixel+'px;height:'+h*pixel+'px;left:'+(from.x-w*pixel/2)+'px;top:'+(from.y-(moveAnchors[id][1][0][3]+h/2)*pixel)+'px;background-size:'+faintSheetWidth*pixel+'px auto';
   // Size to the native atlas, including space to the right of shorter rows.
   ghost.style.backgroundPositionY=-row*pixel+'px';root.append(ghost);
 }
 const glow=document.createElement('i'),paint=uiFilm(glow,'absorb');glow.className='absorb-sweep';glow.setAttribute('aria-hidden','true');
 let sprite,superseded=false;
 function clearSprite(){if(sprite&&glow.parentElement===sprite)sprite.style.removeProperty('--absorb-jitter');glow.remove()}
 function draw(){
   const target=findReceiver(),next=target?.querySelector('.pokemon-sprite');
   if(!next){clearSprite();ghost?.remove();return}
   const age=now()-started;
   if(ghost){
     if(age>=end){ghost.remove();ghost=null}
     else{
       const [,w,,ticks]=death;
       const elapsed=Math.max(0,age-fall)*60/1000;
       let frame=0,limit=ticks[0];
       while(frame<ticks.length-1&&elapsed>=limit)limit+=ticks[++frame];
       if(!ghost.isConnected)root.append(ghost);
       ghost.style.backgroundPositionX=-frame*w*pixel+'px';
       const dy=fall?fallDistance*Math.min(1,age/fall):0;
       ghost.style.translate='0 '+dy+'px';ghost.style.zIndex=Math.round(from.y+dy)+1;
     }
   }
   const t=age-fall;
   if(sprite===next&&glow.parentElement!==sprite)superseded=true;
   if(t>=900||superseded){clearSprite();if(ghost)requestAnimationFrame(draw);return}
   if(t>=0){
     if(sprite!==next){
       clearSprite();sprite=next;sprite.querySelector('.absorb-sweep')?.remove();sprite.append(glow);
     }
     const style=getComputedStyle(sprite);
     glow.style.maskImage=style.backgroundImage;glow.style.maskSize=style.backgroundSize;
     glow.style.maskPosition=style.backgroundPosition;glow.style.maskRepeat='no-repeat';
     paint(reduced.matches?.42:t/1000);
     const shakes=!reduced.matches&&t<800&&Math.sin(Math.PI*t/800)>.94&&localStorage.getItem('dugou.shake')!=='false';
     sprite.style.setProperty('--absorb-jitter',(shakes?(Math.floor(t*.06)%2?-pixel:pixel):0)+'px');
   }
   requestAnimationFrame(draw);
 }
 draw();
}
