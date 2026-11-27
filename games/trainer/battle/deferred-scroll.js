import {uiArt,uiFilm} from './ui-pixel-fx.js';
import {scrollRows} from './forest/ui-fx/scroll-hits.js';
// The cartridge and its hit mask share the same 23 × 28 source.
export function createDeferredScroll(button,readyFace,now,reduced){
 const width=23,height=28;
 const face=document.createElement('span');face.className='deferred-scroll';face.hidden=true;
 face.style.cssText='position:relative;display:inline-block;aspect-ratio:23/28;background:url("'+uiArt('scroll-ready')+'") center/100% 100% no-repeat';
 const rim=document.createElement('i');rim.style.cssText='position:absolute;inset:0;mask:url("'+uiArt('scroll-rim')+'") center/100% 100% no-repeat';
 const light=document.createElement('i');light.style.cssText='position:absolute;inset:0';const paint=uiFilm(light,'reminder');face.append(rim,light);button.append(face);face.style.display='none';
 let pointer,hover=0,start=0,denied=-Infinity,request;
 function hit(event){
   const r=button.getBoundingClientRect(),w=r.height*width/height;
   const x=Math.floor((event.clientX-r.left-(r.width-w)/2)*width/w),y=Math.floor((event.clientY-r.top)*height/r.height);
   return x>=0&&x<width&&y>=0&&y<height&&Boolean(scrollRows[y]&(1<<x));
 }
 button.addEventListener('pointermove',event=>{pointer=event.pointerType==='touch'?undefined:event});
 button.addEventListener('pointerleave',()=>{pointer=undefined});
 function draw(){
   const time=now()/1000,age=time-denied;
   const active=!button.disabled&&!document.querySelector('dialog[open]')&&
     (button.matches(':focus-visible')||pointer&&button.matches(':hover')&&hit(pointer));
   button.classList.toggle('scroll-lit',Boolean(active));
   hover+=((active?1:0)-hover)*(reduced.matches?1:.25);
   const pulse=reduced.matches?0:(1-Math.cos((time-start)*2*Math.PI*.6))/2;
   const reminder=age<1.4?(1-age/1.4)*(.35+.65*(1-Math.cos(age*2.5*2*Math.PI))/2):0;
   face.style.scale=reduced.matches?'1':String(Math.max(1+.08*pulse,1+.18*reminder));
   const shake=!reduced.matches&&age<.36?Math.round(3*(1-age/.36)*Math.sin(age*12*2*Math.PI)):0;
   readyFace.style.translate=shake?shake*2.5+'px':'';
   rim.style.backgroundColor='rgb('+[255-18*hover,173+57*hover,56+187*hover].map(Math.round).join(' ')+')';
   rim.style.opacity=Math.min(1,.28+.32*Math.max(pulse,reminder)+.4*hover);
   paint(reduced.matches?.42:time-start);
   request=requestAnimationFrame(draw);
 }
 return {hit,deny(){denied=now()/1000},show(visible){
   if(visible===!face.hidden)return;
   face.hidden=!visible;face.style.display=visible?'inline-block':'none';
   if(visible){start=now()/1000;draw()}
   else{cancelAnimationFrame(request);hover=0;denied=-Infinity;readyFace.style.translate='';button.classList.remove('scroll-lit')}
 }};
}


// The counter reacts when a pull is accepted. It can finish moving while the reels are still turning.
export function animateCoreCount(label,count,stamp,reduced){
 label.getAnimations().forEach(animation=>animation.cancel());
 label.textContent=count||'领取';
 if(reduced.matches||label.hidden)return;
 const urgent=!stamp&&count>0&&count<=2;
 const duration=stamp?1.15:urgent?3/1.6:.85;
 const steps=Math.ceil(duration*60),frames=[];
 const normal=getComputedStyle(label).color;
 for(let i=0;i<=steps;i++){
   const time=duration*i/steps;
   const bounceTime=time-(stamp ? .3 : 0);
   const sy=bounceTime>=0&&bounceTime<.85?1-.15*Math.exp(-3.5*bounceTime)*Math.cos(2.8*Math.PI*bounceTime):1;
   const pulse=urgent?(1-Math.cos(time*1.6*2*Math.PI))/2:0;
   let size=1+.22*pulse;
   if(stamp&&time<.3)size=time<.12?1+.7*time/.12:1+.7*((.3-time)/.18)**2;
   frames.push({scale:size/sy+' '+size*sy,color:'color-mix(in srgb, '+normal+', #cc852e '+pulse*100+'%)'});
 }
 label.animate(frames,{duration:duration*1000});
}
