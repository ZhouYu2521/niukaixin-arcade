import {sampleOriginalCoreIconCounter,originalCoreIconCounter} from './original-core-counter.js';

const glyphs={"0":[553,661,9,14],"1":[476,661,6,14],"2":[483,661,9,14],"3":[493,661,9,14],"4":[703,16,10,14],"5":[503,661,9,14],"6":[513,661,9,14],"7":[523,661,9,14],"8":[533,661,9,14],"9":[543,661,9,14]};
import {uiArt} from './ui-pixel-fx.js';
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
export function ordinaryCounter(key,state){
  return originalCoreIconCounter({key,_tornNoteSpinCount:state.noteCount,_goldenLeverSpinCount:state.goldSpinCount},state.waveSpins);
}
export function paintCoreCounter(button,side,value){
  let el=button.querySelector('.counter-'+side);
  if(value==null){if(el){cancelAnimationFrame(el.frame);el.remove()}return}
  if(!el){
    el=document.createElement('span');el.className='core-counter counter-'+side;
    el.setAttribute('aria-hidden','true');el.motion={};button.append(el);
  }
  if(el.amount===value)return;
  el.amount=value;cancelAnimationFrame(el.frame);
  function draw(now){
    if(!el.isConnected)return;
    const [amount,scale,jitter,y,light]=sampleOriginalCoreIconCounter(el.motion,value,now/1000);
    const digits=String(reduced.matches?value:amount);
    if(el.dataset.count!==digits){
      el.replaceChildren();el.dataset.count=digits;
      let w=0;
      for(const d of digits){
        const width=glyphs[d][2],im=new Image();im.src=uiArt('count-'+d);im.alt='';
        im.style.cssText='width:'+width*2+'px;height:28px;vertical-align:top';w+=width;el.append(im);
      }
      el.style.width=w*2+'px';el.style.height='28px';
    }
    el.style.filter=(side==='savings'?'sepia(.9) saturate(3)':side==='echo'?'sepia(1) saturate(4)':'sepia(.3)')+' brightness('+(1+light*.45)+')';
    if(!reduced.matches)el.style.transform='translate('+2*jitter+'px,'+2*y+'px) scale('+scale+')';
    if(!reduced.matches&&el.motion.started!==undefined)el.frame=requestAnimationFrame(draw);
  }
  draw(performance.now());
}
