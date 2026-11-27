import {artLayer,artFrame} from './forest-art-layer.js';
import {OriginalMagicLampEffects,updateReelHit} from './original-lamp-fx.js';
import {originalMagicLampSlideOffset,originalMagicLampTiming as timing} from './original-reels.js';
import {slotSound} from './forest-slot-audio.js';

export function playLamp(images,after,column,up,core,lines,clock,face){
 const board=core.closest('#board'),grid=board.querySelector('#reels'),inst={key:'MagicLamp'};
 const live=[0,1,2].map(row=>images[row*3+column]),first=live[0].parentElement;
 const w=first.offsetWidth,h=first.offsetHeight,dir=up?-1:1;
 // The reference draws in logical pixels. Our cabinet uses double-size artwork.
 const ui={_equippedCoreRects:[{inst,cx:(core.offsetLeft+core.offsetWidth/2)/2,cy:(core.offsetTop+core.offsetHeight/2)/2}]};
 const layout={grid:{x:(grid.offsetLeft+first.offsetLeft-column*w)/2,y:(grid.offsetTop+first.offsetTop)/2,w:3*w/2,h:3*h/2},offsetY:0};
 const layer=artLayer(board,'lamp-glow',{inset:'0'});
 const strip=document.createElement('div');strip.className='lamp-slide';strip.setAttribute('aria-hidden','true');
 Object.assign(strip.style,{left:first.offsetLeft+'px',top:first.offsetTop+'px',width:w+'px',height:3*h+'px'});grid.append(strip);
 for(let row=up?0:-1;row<=(up?3:2);row++){
   const img=live[0].cloneNode();img.alt='';img.classList.toggle('gold-symbol',!!live[row]?.classList.contains('gold-symbol'));img.src=row<0||row===3?face(after[(up?6:0)+column]):live[row].src;
   img.style.top=(row+.5)*h+'px';img.width=live[0].offsetWidth;img.height=live[0].offsetHeight;strip.append(img);
 }
 live.forEach(img=>img.style.visibility='hidden');
 const reels=[{},{},{}],reel=reels[column];
 const nudge={...timing,active:true,kind:'magic_lamp',t:-timing.lead,dur:timing.slide,direction:dir};
 reel.nudge=nudge;
 const fx=new OriginalMagicLampEffects({ui,reels:()=>reels,now:()=>clock.now()/1000,playSound:key=>slotSound(key.toLowerCase())});
 fx.begin({inst});
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 let last=clock.now(),elapsed=0;
 return new Promise(resolve=>{
   function tick(){
     const now=clock.now(),dt=Math.max(0,(now-last)/1000);last=now;
     if(clock.active()||document.hidden){requestAnimationFrame(tick);return}
     elapsed+=dt;nudge.t=elapsed-timing.lead;
     if(nudge.active&&nudge.t>=nudge.dur){
       nudge.active=false;strip.remove();layout.winningLines=lines;
       const movingGold=live.findIndex(img=>img.classList.contains('gold-symbol'));
       live.forEach((img,r)=>{img.classList.toggle('gold-symbol',movingGold>=0&&r===movingGold+dir);img.src=face(after[3*r+column]);img.style.removeProperty('visibility')});
       reel.hit={active:true,t:0,offset:0,squashX:1,squashY:1,amp:timing.knockAmp*dir,dur:timing.knockDur};
       resolve();
     }
     fx.update(dt);

     if(!reduced.matches){
       if(nudge.active){
         const slide=originalMagicLampSlideOffset(nudge,h,dir);
         strip.style.setProperty('--slide',Math.round(slide)+'px');
       }else if(reel.hit.active){
         updateReelHit(reel,dt);
         for(const img of live){
           img.style.translate='0 '+Math.round(reel.hit.offset*h)+'px';
           img.style.scale=reel.hit.squashX+' '+reel.hit.squashY;
         }
       }
       artFrame(layer,p=>{
         for(const g of fx.sample(layout,8)){
           const smoke=g.rx<10;
           if(smoke&&g.blend==='add')continue;
           p.draw('lamp-wisp',g.x*2,g.y*2,elapsed,{scale:Math.max(.5,g.rx/5),
             opacity:smoke?Math.min(1,g.alpha*4):g.alpha,loop:true});
         }
       });
     }
     if(ui._magicLampFX){requestAnimationFrame(tick);return}
     for(const img of live){img.style.removeProperty('translate');img.style.removeProperty('scale')}
     layer.remove();
   }
   tick();
 });
}
